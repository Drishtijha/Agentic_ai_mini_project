"""Consistent JSON response envelopes used by all routes."""
from __future__ import annotations

from typing import Any


def success(data: Any, *, source: str | None = None, message: str = "") -> dict:
    response = {"ok": True, "data": data}
    if source:
        response["source"] = source
    if message:
        response["message"] = message
    return response


def failure(message: str, *, details: Any = None) -> dict:
    response = {"ok": False, "error": message}
    if details is not None:
        response["details"] = details
    return response
