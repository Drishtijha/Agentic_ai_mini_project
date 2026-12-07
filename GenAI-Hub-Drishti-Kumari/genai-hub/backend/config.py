"""Environment-based configuration for GenAI Hub.

API keys are read only by the backend. Never copy them into frontend files.
"""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Config:
    """Central configuration values loaded from environment variables."""

    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-for-production")
    DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
    ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "").strip()

    # Current defaults as of December 2026. Every value is overridable in .env
    # because hosted providers retire model aliases over time.
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna").strip()
    ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-haiku-5-5").strip()

    AI_TIMEOUT_SECONDS = int(os.getenv("AI_TIMEOUT_SECONDS", "45"))
    MAX_PROMPT_LENGTH = int(os.getenv("MAX_PROMPT_LENGTH", "4000"))
    MAX_DOCUMENT_LENGTH = int(os.getenv("MAX_DOCUMENT_LENGTH", "20000"))

    SENTENCE_TRANSFORMER_MODEL = os.getenv(
        "SENTENCE_TRANSFORMER_MODEL", "sentence-transformers/all-MiniLM-L6-v2"
    )
    EMBEDDING_FALLBACK_DIMENSIONS = 256

    DATA_DIR = BASE_DIR / "data"
    FRONTEND_DIR = BASE_DIR / "frontend"
    DOCS_DIR = BASE_DIR / "docs"
    SQLITE_PATH = Path(os.getenv("SQLITE_PATH", str(BASE_DIR / "data" / "genai_hub.db")))

    MAX_CONTENT_LENGTH = 2 * 1024 * 1024  # 2 MB request-body limit
