"""Small validation helpers shared by every API blueprint."""
from __future__ import annotations

from typing import Any


class ValidationError(ValueError):
    """Raised when a client sends invalid input (HTTP 400)."""


def get_body(data: Any) -> dict:
    if not isinstance(data, dict):
        raise ValidationError("Request body must be a JSON object.")
    return data


def require_string(
    data: dict,
    field: str,
    *,
    max_length: int,
    min_length: int = 1,
    label: str | None = None,
) -> str:
    value = data.get(field)
    name = label or field.replace("_", " ").title()
    if not isinstance(value, str):
        raise ValidationError(f"{name} is required and must be text.")
    value = value.strip()
    if len(value) < min_length:
        raise ValidationError(f"{name} must contain at least {min_length} characters.")
    if len(value) > max_length:
        raise ValidationError(f"{name} must be {max_length} characters or fewer.")
    return value


def optional_string(
    data: dict,
    field: str,
    *,
    max_length: int,
    default: str = "",
) -> str:
    value = data.get(field, default)
    if value is None:
        return default
    if not isinstance(value, str):
        raise ValidationError(f"{field.replace('_', ' ').title()} must be text.")
    value = value.strip()
    if len(value) > max_length:
        raise ValidationError(f"{field.replace('_', ' ').title()} is too long.")
    return value


def require_choice(data: dict, field: str, choices: set[str], default: str) -> str:
    value = data.get(field, default)
    if value not in choices:
        allowed = ", ".join(sorted(choices))
        raise ValidationError(f"{field.replace('_', ' ').title()} must be one of: {allowed}.")
    return value


def positive_integer(data: dict, field: str, *, default: int, maximum: int) -> int:
    value = data.get(field, default)
    if isinstance(value, bool):
        raise ValidationError(f"{field.replace('_', ' ').title()} must be a number.")
    try:
        number = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field.replace('_', ' ').title()} must be a number.") from exc
    if number < 1 or number > maximum:
        raise ValidationError(
            f"{field.replace('_', ' ').title()} must be between 1 and {maximum}."
        )
    return number
