"""FAQ knowledge-base retrieval and grounded chatbot answers."""
from __future__ import annotations

import json
import re
from difflib import SequenceMatcher
from typing import Any

from backend.config import Config
from backend.services.llm import LLMError, configured_providers, generate_text

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "can", "do", "does", "for", "from",
    "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "the", "this", "to",
    "what", "when", "where", "which", "who", "why", "with", "you", "your",
}


def load_faqs() -> list[dict[str, str]]:
    path = Config.DATA_DIR / "faq.json"
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def _tokens(text: str) -> set[str]:
    return {
        token
        for token in re.findall(r"[a-z0-9][a-z0-9_+\-]*", text.lower())
        if token not in STOP_WORDS and len(token) > 1
    }


def retrieve_faqs(question: str, limit: int = 3) -> list[dict[str, Any]]:
    """Rank FAQs using token overlap plus phrase similarity (explainable baseline)."""
    query_tokens = _tokens(question)
    ranked = []
    for index, faq in enumerate(load_faqs()):
        faq_tokens = _tokens(faq["question"] + " " + " ".join(faq.get("keywords", [])))
        overlap = len(query_tokens & faq_tokens)
        union = len(query_tokens | faq_tokens) or 1
        jaccard = overlap / union
        phrase = SequenceMatcher(None, question.lower(), faq["question"].lower()).ratio()
        score = (0.75 * jaccard) + (0.25 * phrase)
        ranked.append({**faq, "score": round(score, 4), "faq_id": index + 1})
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return ranked[:limit]


def _local_answer(question: str, warning: str = "") -> dict[str, Any]:
    matches = retrieve_faqs(question, 1)
    if matches and matches[0]["score"] >= 0.055:
        best = matches[0]
        return {
            "answer": best["answer"],
            "source": "local_faq",
            "provider_name": "Bundled FAQ",
            "model": "faq.json",
            "used_llm": False,
            "sources": [{"question": best["question"], "category": best["category"]}],
            "warning": warning,
        }
    return {
        "answer": (
            "I couldn't find a confident answer in the bundled FAQ. Try asking about the project, "
            "prompting, embeddings, setup, or responsible AI. A live provider key enables broader answers."
        ),
        "source": "local_faq",
        "provider_name": "Bundled FAQ",
        "model": "faq.json",
        "used_llm": False,
        "sources": [],
        "warning": warning,
    }


def answer_question(
    question: str, *, provider: str = "auto", history: list[dict[str, str]] | None = None
) -> dict[str, Any]:
    """Answer from retrieved FAQ context, using an LLM only when configured."""
    matches = retrieve_faqs(question, 3)
    has_live_provider = any(item["configured"] for item in configured_providers())

    if provider != "auto" and not any(
        item["id"] == provider and item["configured"] for item in configured_providers()
    ):
        has_live_provider = False

    if not has_live_provider:
        result = _local_answer(question)
        result["message"] = (
            "Live AI is not configured. This answer came from the bundled FAQ knowledge base."
        )
        return result

    context = "\n\n".join(
        f"Q: {item['question']}\nA: {item['answer']}" for item in matches
    )
    conversation = ""
    for item in (history or [])[-6:]:
        conversation += f"{item['role'].title()}: {item['content']}\n"

    prompt = (
        f"Student question: {question}\n\n"
        f"Recent conversation:\n{conversation or 'None'}\n\n"
        f"Relevant project FAQ context:\n{context}\n\n"
        "Answer as GenAI Hub's friendly learning assistant. Use the FAQ context for project-specific "
        "facts. For general beginner Generative AI questions, give a correct, concise explanation. "
        "If information is uncertain, say so. Do not invent project details or claim an API is connected "
        "when it is not. Keep the answer under 180 words."
    )
    system = (
        "You are the FAQ assistant inside a student Generative AI mini-project. Be accurate, clear, "
        "friendly, and concise. Never request or reveal API keys."
    )
    try:
        generated = generate_text(
            prompt,
            provider=provider,
            temperature=0.3,
            max_tokens=650,
            system=system,
        )
        return {
            "answer": generated["text"],
            "source": "live_ai",
            "provider_name": generated["provider_name"],
            "model": generated["model"],
            "used_llm": True,
            "sources": [
                {"question": item["question"], "category": item["category"]}
                for item in matches
                if item["score"] >= 0.04
            ],
            "warning": "",
        }
    except LLMError as exc:
        result = _local_answer(question, warning=f"Live AI was unavailable: {exc}")
        result["message"] = "The live provider failed, so a bundled FAQ answer is shown instead."
        return result


def public_faqs() -> list[dict[str, str]]:
    return [
        {"question": item["question"], "category": item["category"]}
        for item in load_faqs()
    ]
