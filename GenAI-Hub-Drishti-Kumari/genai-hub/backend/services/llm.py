"""Hosted LLM adapters and honest, clearly labelled demo responses.

Supported public APIs:
- Google Gemini: Generative Language REST API
- OpenAI: Responses REST API
- Anthropic: Messages REST API

No provider SDK is required; Python's standard-library HTTP client keeps the
beginner project lightweight. Copilot is intentionally sample-only because
Microsoft does not expose Copilot Chat as a general public text-generation API.
"""
from __future__ import annotations

import json
import logging
import os
import time
import urllib.error
import urllib.request
from typing import Any

from backend.config import Config

logger = logging.getLogger(__name__)


class LLMError(RuntimeError):
    """A safe, user-facing error from an LLM provider."""


PROVIDER_META: dict[str, dict[str, str]] = {
    "gemini": {
        "name": "Gemini",
        "company": "Google",
        "model": Config.GEMINI_MODEL,
        "accent": "violet",
    },
    "openai": {
        "name": "ChatGPT",
        "company": "OpenAI",
        "model": Config.OPENAI_MODEL,
        "accent": "blue",
    },
    "anthropic": {
        "name": "Claude",
        "company": "Anthropic",
        "model": Config.ANTHROPIC_MODEL,
        "accent": "orange",
    },
    "copilot": {
        "name": "Copilot",
        "company": "Microsoft",
        "model": "Sample comparison",
        "accent": "teal",
    },
}


def _key_for(provider: str) -> str:
    return {
        "gemini": Config.GEMINI_API_KEY,
        "openai": Config.OPENAI_API_KEY,
        "anthropic": Config.ANTHROPIC_API_KEY,
    }.get(provider, "")


def configured_providers() -> list[dict[str, Any]]:
    """Return provider cards and connection state without exposing keys."""
    result = []
    for provider_id, meta in PROVIDER_META.items():
        configured = provider_id != "copilot" and bool(_key_for(provider_id))
        result.append(
            {
                "id": provider_id,
                "name": meta["name"],
                "company": meta["company"],
                "model": meta["model"],
                "accent": meta["accent"],
                "configured": configured,
                "sample_only": provider_id == "copilot",
            }
        )
    return result


def first_configured_provider() -> str | None:
    for provider in ("gemini", "openai", "anthropic"):
        if _key_for(provider):
            return provider
    return None


def resolve_provider(provider: str = "auto") -> str:
    if provider == "auto":
        return first_configured_provider() or "gemini"
    if provider not in PROVIDER_META:
        raise LLMError("Unknown AI provider.")
    return provider


def _post_json(url: str, payload: dict, headers: dict[str, str]) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "GenAI-Hub/1.0", **headers},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=Config.AI_TIMEOUT_SECONDS) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        # Provider error bodies can be verbose. Return a concise, safe message.
        try:
            body = json.loads(exc.read().decode("utf-8"))
            provider_message = body.get("error", {}).get("message")
        except Exception:
            provider_message = None
        if exc.code in (401, 403):
            message = "The API key was rejected. Check the key and its permissions."
        elif exc.code == 429:
            message = "The AI provider's rate limit or quota was reached. Try again shortly."
        elif exc.code == 404:
            message = "The configured model was not found. Check the model name in .env."
        else:
            message = provider_message or f"The AI provider returned HTTP {exc.code}."
        raise LLMError(str(message)[:350]) from exc
    except urllib.error.URLError as exc:
        raise LLMError("Could not reach the AI provider. Check your internet connection.") from exc
    except TimeoutError as exc:
        raise LLMError("The AI provider took too long to respond. Please try again.") from exc
    except json.JSONDecodeError as exc:
        raise LLMError("The AI provider returned an unreadable response.") from exc


def _call_gemini(prompt: str, temperature: float, max_tokens: int, system: str | None) -> str:
    model = Config.GEMINI_MODEL
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model}:generateContent?key={Config.GEMINI_API_KEY}"
    )
    payload: dict[str, Any] = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        # New Gemini models have removed sampling parameters such as
        # temperature; maxOutputTokens remains widely supported.
        "generationConfig": {"maxOutputTokens": max_tokens},
    }
    if system:
        payload["systemInstruction"] = {"parts": [{"text": system}]}
    data = _post_json(url, payload, {})
    candidates = data.get("candidates") or []
    if not candidates:
        raise LLMError("Gemini did not return an answer. Try rephrasing the prompt.")
    parts = candidates[0].get("content", {}).get("parts", [])
    text = "".join(part.get("text", "") for part in parts).strip()
    if not text:
        raise LLMError("Gemini returned an empty answer. Try a different prompt.")
    return text


def _call_openai(prompt: str, temperature: float, max_tokens: int, system: str | None) -> str:
    # The Responses API is the current OpenAI interface. Sampling settings are
    # omitted because newer reasoning-oriented models do not all accept them.
    payload = {
        "model": Config.OPENAI_MODEL,
        "input": prompt,
        "max_output_tokens": max_tokens,
    }
    if system:
        payload["instructions"] = system
    data = _post_json(
        "https://api.openai.com/v1/responses",
        payload,
        {"Authorization": f"Bearer {Config.OPENAI_API_KEY}"},
    )
    text = data.get("output_text", "")
    if not text:
        parts = []
        for item in data.get("output", []):
            for content in item.get("content", []):
                if content.get("type") == "output_text":
                    parts.append(content.get("text", ""))
        text = "".join(parts)
    text = text.strip()
    if not text:
        raise LLMError("OpenAI returned an empty answer. Please try again.")
    return text


def _call_anthropic(prompt: str, temperature: float, max_tokens: int, system: str | None) -> str:
    payload: dict[str, Any] = {
        "model": Config.ANTHROPIC_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if system:
        payload["system"] = system
    data = _post_json(
        "https://api.anthropic.com/v1/messages",
        payload,
        {"x-api-key": Config.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01"},
    )
    text = "".join(
        block.get("text", "") for block in data.get("content", []) if block.get("type") == "text"
    ).strip()
    if not text:
        raise LLMError("Anthropic returned an empty answer. Please try again.")
    return text


def _demo_answer(prompt: str, provider: str) -> str:
    """Return an educational sample, never represented as model-generated."""
    lowered = prompt.lower()
    if "embedding" in lowered or "semantic" in lowered:
        core = (
            "An embedding is a list of numbers that represents the meaning of a piece of text. "
            "Similar ideas receive similar vectors. A semantic search converts both the documents "
            "and the search query into vectors, then uses cosine similarity to rank the closest matches."
        )
    elif "prompt" in lowered and any(word in lowered for word in ("shot", "engineering")):
        core = (
            "Zero-shot prompting asks the model to perform a task without examples. One-shot prompting "
            "adds one example. Few-shot prompting adds several examples so the model can infer the "
            "desired format, tone, and reasoning pattern."
        )
    elif "json" in lowered or "table" in lowered:
        core = (
            "Structured generation asks a language model to return information in a predictable format. "
            "A table is easy for people to scan, JSON is easy for software to validate and consume, "
            "and a summary highlights the most important ideas."
        )
    elif "recursion" in lowered:
        core = (
            "Recursion is a technique where a function solves a problem by calling itself on a smaller "
            "version of that problem. Every recursive function needs a base case to stop and a recursive "
            "step that moves closer to that base case."
        )
    elif any(word in lowered for word in ("student", "study", "mca", "learn")):
        core = (
            "AI can support a first-year MCA student by explaining difficult concepts, generating practice "
            "questions, reviewing code, and creating revision summaries. Treat the output as a study aid: "
            "verify important facts, protect personal information, and practise the concept yourself."
        )
    else:
        core = (
            "A strong answer should directly address the question, define the key idea, give a concrete "
            "example, and finish with a short actionable takeaway. A live language model would tailor "
            "this response to the exact wording of your prompt."
        )

    personas = {
        "openai": f"### Practical explanation\n{core}\n\n**Try this:** ask a follow-up question that requests one real-world example.",
        "gemini": f"**Quick take:** {core}\n\n**Remember:** clear prompts and verification lead to better results.",
        "anthropic": f"{core}\n\nA useful caveat: generated answers should be checked against course material, especially when accuracy matters.",
        "copilot": f"**Productivity-focused sample**\n{core}\n\n**Next action:** turn the main idea into a three-step study checklist.",
    }
    subject = " ".join(prompt.strip().split())[:140]
    return (
        "> **Demo sample — not generated by an AI model.**\n\n"
        f"**Prompt received:** {subject or '(empty prompt)'}\n\n"
        + personas.get(provider, personas["openai"])
    )


def demo_result(prompt: str, provider: str = "gemini") -> dict[str, Any]:
    meta = PROVIDER_META.get(provider, PROVIDER_META["gemini"])
    return {
        "text": _demo_answer(prompt, provider),
        "provider": provider,
        "provider_name": meta["name"],
        "model": "Educational sample",
        "source": "demo_sample",
        "elapsed_ms": 0,
    }


def generate_text(
    prompt: str,
    *,
    provider: str = "auto",
    temperature: float = 0.7,
    max_tokens: int = 1200,
    system: str | None = None,
    allow_demo: bool = False,
) -> dict[str, Any]:
    """Generate text with a hosted provider or an explicitly labelled sample."""
    started = time.perf_counter()
    provider = resolve_provider(provider)
    meta = PROVIDER_META[provider]

    if provider == "copilot":
        if allow_demo:
            return demo_result(prompt, provider)
        raise LLMError("Copilot is available as a labelled sample comparison only.")

    if not _key_for(provider):
        if allow_demo:
            return demo_result(prompt, provider)
        raise LLMError(
            f"{meta['name']} is not configured. Add its API key to .env or use demo mode."
        )

    try:
        if provider == "gemini":
            text = _call_gemini(prompt, temperature, max_tokens, system)
        elif provider == "openai":
            text = _call_openai(prompt, temperature, max_tokens, system)
        else:
            text = _call_anthropic(prompt, temperature, max_tokens, system)
    except LLMError:
        raise
    except Exception as exc:  # Defensive boundary: never leak secrets or stack traces.
        logger.exception("Unexpected LLM adapter failure")
        raise LLMError("The AI provider could not complete the request. Please try again.") from exc

    return {
        "text": text,
        "provider": provider,
        "provider_name": meta["name"],
        "model": meta["model"],
        "source": "live_ai",
        "elapsed_ms": round((time.perf_counter() - started) * 1000),
    }
