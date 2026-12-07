"""REST routes for AI tools, prompt engineering, and structured generation."""
from __future__ import annotations

from flask import Blueprint, jsonify, request

from backend.services import structured, tool_explorer
from backend.services.embeddings import model_info
from backend.services.llm import PROVIDER_META, configured_providers
from backend.services.prompt_lab import compare_techniques
from backend.utils.responses import failure, success
from backend.utils.validation import (
    ValidationError,
    get_body,
    optional_string,
    require_choice,
    require_string,
)

bp = Blueprint("ai", __name__, url_prefix="/api")
PROVIDER_CHOICES = {"auto", *PROVIDER_META.keys()}


@bp.get("/health")
def health():
    return jsonify(success({"status": "healthy", "service": "GenAI Hub API", "version": "1.0.0"}))


@bp.get("/status")
def status():
    providers = configured_providers()
    live = any(item["configured"] for item in providers)
    return jsonify(
        success(
            {
                "mode": "live" if live else "demo",
                "providers": providers,
                "embedding_model": model_info(),
                "features": {
                    "tool_comparison": True,
                    "prompt_lab": True,
                    "structured_output": True,
                    "semantic_search": True,
                    "faq_chatbot": True,
                },
            },
            message=(
                f"{sum(item['configured'] for item in providers)} live provider(s) configured."
                if live
                else "Demo mode is active. Sample outputs are clearly labelled."
            ),
        )
    )


@bp.post("/tools/compare")
def compare_tools():
    data = get_body(request.get_json(silent=True))
    prompt = require_string(data, "prompt", max_length=4000, min_length=3)
    providers = data.get("providers", [])
    if not isinstance(providers, list):
        raise ValidationError("providers must be a list of provider IDs.")
    if len(providers) > 4:
        raise ValidationError("Select no more than four AI tools.")
    cleaned = []
    for provider in providers:
        if provider not in PROVIDER_META:
            raise ValidationError(f"Unsupported provider: {provider}")
        if provider not in cleaned:
            cleaned.append(provider)
    result = tool_explorer.compare_tools(prompt, cleaned)
    source = "live_ai" if result["live_count"] else "demo_sample"
    return jsonify(success(result, source=source))


@bp.post("/prompt-lab/compare")
def prompt_lab():
    data = get_body(request.get_json(silent=True))
    task = require_string(data, "task", max_length=2500, min_length=3, label="Task")
    custom_prompt = optional_string(data, "custom_prompt", max_length=5000)
    provider = require_choice(data, "provider", PROVIDER_CHOICES, "auto")
    result = compare_techniques(task, provider=provider, custom_prompt=custom_prompt)
    source = "live_ai" if result["live_count"] else "demo_sample"
    return jsonify(success(result, source=source))


@bp.post("/structured/generate")
def structured_output():
    data = get_body(request.get_json(silent=True))
    text = require_string(data, "text", max_length=12000, min_length=10, label="Source text")
    output_type = require_choice(data, "output_type", {"table", "json", "summary"}, "summary")
    instructions = optional_string(data, "instructions", max_length=1000)
    provider = require_choice(data, "provider", PROVIDER_CHOICES, "auto")
    try:
        result = structured.generate_structured(
            text, output_type, provider=provider, instructions=instructions
        )
    except structured.StructuredError as exc:
        return jsonify(failure(str(exc))), 502
    if not result["valid"]:
        return jsonify(failure(result["validation_message"], details=result)), 422
    return jsonify(success(result, source=result["source"]))
