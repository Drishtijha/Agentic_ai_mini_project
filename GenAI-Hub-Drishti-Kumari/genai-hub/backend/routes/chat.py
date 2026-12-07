"""REST route for the FAQ chatbot."""
from __future__ import annotations

from flask import Blueprint, jsonify, request

from backend.services import faq
from backend.services.llm import PROVIDER_META
from backend.utils.responses import success
from backend.utils.validation import (
    ValidationError,
    get_body,
    require_choice,
    require_string,
)

bp = Blueprint("chat", __name__, url_prefix="/api")


@bp.get("/faqs")
def faqs():
    return jsonify(success({"faqs": faq.public_faqs()}))


@bp.post("/chat")
def chat():
    data = get_body(request.get_json(silent=True))
    message = require_string(data, "message", max_length=2000, min_length=1, label="Message")
    provider = require_choice(data, "provider", {"auto", *PROVIDER_META.keys()}, "auto")
    history = data.get("history", [])
    if not isinstance(history, list):
        raise ValidationError("history must be a list of messages.")
    if len(history) > 12:
        history = history[-12:]
    cleaned_history = []
    for item in history:
        if not isinstance(item, dict) or item.get("role") not in {"user", "assistant"}:
            raise ValidationError("Each history item needs a user or assistant role.")
        content = item.get("content")
        if not isinstance(content, str) or len(content) > 4000:
            raise ValidationError("History messages must be text of 4000 characters or fewer.")
        cleaned_history.append({"role": item["role"], "content": content.strip()})
    result = faq.answer_question(message, provider=provider, history=cleaned_history)
    return jsonify(success(result, source=result["source"], message=result.pop("message", "")))
