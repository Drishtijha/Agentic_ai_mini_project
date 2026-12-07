"""Parse and validate JSON that may be returned inside Markdown fences."""
from __future__ import annotations

import json
import re
from typing import Any


class JSONParseError(ValueError):
    """Raised when model output is not valid JSON."""


def parse_json_output(raw: str) -> Any:
    """Extract the first JSON object/array from a model response and parse it.

    Models sometimes wrap JSON in ```json fences despite instructions. This
    helper accepts that format but still rejects malformed JSON.
    """
    if not isinstance(raw, str) or not raw.strip():
        raise JSONParseError("The model returned an empty response.")

    text = raw.strip()
    fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, flags=re.IGNORECASE)
    if fenced:
        text = fenced.group(1).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Fall back to the outermost object/array if explanatory text surrounds it.
        starts = [index for index in (text.find("{"), text.find("[")) if index != -1]
        if not starts:
            raise JSONParseError("No JSON object or array was found in the response.")
        start = min(starts)
        opening = text[start]
        closing = "}" if opening == "{" else "]"
        end = text.rfind(closing)
        if end <= start:
            raise JSONParseError("The JSON response appears to be incomplete.")
        candidate = text[start : end + 1]
        try:
            return json.loads(candidate)
        except json.JSONDecodeError as exc:
            raise JSONParseError(f"Invalid JSON: {exc.msg} at line {exc.lineno}.") from exc


def is_valid_json(raw: str) -> bool:
    try:
        parse_json_output(raw)
        return True
    except JSONParseError:
        return False
