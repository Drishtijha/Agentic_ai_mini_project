"""Orchestrate side-by-side AI tool comparisons."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from backend.services.llm import (
    PROVIDER_META,
    LLMError,
    configured_providers,
    demo_result,
    generate_text,
)


def compare_tools(prompt: str, providers: list[str]) -> dict[str, Any]:
    """Run the same prompt through selected tools.

    Configured providers make real API calls. Unconfigured providers and
    Copilot return clearly labelled educational samples. Provider errors are
    isolated so one failed integration does not hide successful results.
    """
    if not providers:
        connected = [item["id"] for item in configured_providers() if item["configured"]]
        providers = connected or ["gemini"]

    unique_providers = list(dict.fromkeys(providers))
    results = []
    for provider in unique_providers:
        meta = PROVIDER_META.get(provider)
        if not meta:
            continue
        configured = provider != "copilot" and any(
            item["id"] == provider and item["configured"]
            for item in configured_providers()
        )
        if not configured:
            result = demo_result(prompt, provider)
            result["display_name"] = meta["name"]
            result["company"] = meta["company"]
            result["note"] = (
                "Copilot has no general public generation API; this is an educational sample."
                if provider == "copilot"
                else "No API key configured; this is an educational sample."
            )
            results.append(result)
            continue
        try:
            result = generate_text(prompt, provider=provider, temperature=0.7, max_tokens=900)
            result["display_name"] = meta["name"]
            result["company"] = meta["company"]
            result["note"] = "Live response from the configured hosted model."
            results.append(result)
        except LLMError as exc:
            results.append(
                {
                    "text": "",
                    "provider": provider,
                    "provider_name": meta["name"],
                    "display_name": meta["name"],
                    "company": meta["company"],
                    "model": meta["model"],
                    "source": "error",
                    "elapsed_ms": 0,
                    "error": str(exc),
                    "note": "This provider could not complete the request.",
                }
            )

    live_count = sum(item["source"] == "live_ai" for item in results)
    sample_count = sum(item["source"] == "demo_sample" for item in results)
    if live_count and sample_count:
        explanation = (
            f"{live_count} response(s) came from live hosted models and {sample_count} are labelled "
            "samples. Compare clarity, structure, level of detail, and tone. Different model families "
            "use different training data and response styles, so identical prompts need not produce identical answers."
        )
    elif live_count:
        explanation = (
            "All selected responses came from live hosted models. Differences reflect model training, "
            "instruction tuning, decoding settings, and response-style preferences—not a guaranteed measure of accuracy."
        )
    else:
        explanation = (
            "These are educational demo samples, not AI-generated answers. They demonstrate how a comparison "
            "can emphasise practical structure (ChatGPT), concise takeaways (Gemini), nuance (Claude), or productivity (Copilot). "
            "Add a provider API key to run a real model comparison."
        )

    return {
        "prompt": prompt,
        "results": results,
        "explanation": explanation,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "live_count": live_count,
        "sample_count": sample_count,
    }
