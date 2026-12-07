"""Document embeddings, SQLite persistence, and cosine-similarity search.

Preferred: sentence-transformers/all-MiniLM-L6-v2.
Offline fallback: deterministic hashed token vectors, clearly labelled as
non-neural. The fallback keeps the mini-project demonstrable on modest laptops.
"""
from __future__ import annotations

import hashlib
from contextlib import contextmanager
import importlib.util
import json
import logging
import math
import re
import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from backend.config import Config

logger = logging.getLogger(__name__)

_model: Any = None
_model_lock = threading.Lock()
_model_failed = False
_model_error = ""
_active_model_name = "hashed-token-v1"
_active_dimension = Config.EMBEDDING_FALLBACK_DIMENSIONS
_active_neural = False

SAMPLE_DOCUMENTS = [
    {
        "title": "What is Generative AI?",
        "content": "Generative AI creates new content such as text, images, code, or audio from patterns learned during training. Large language models generate text by predicting likely tokens based on a prompt and context.",
    },
    {
        "title": "Prompt Engineering Basics",
        "content": "Prompt engineering is the practice of writing clear instructions, context, constraints, and examples for a language model. A good prompt states the task, audience, desired format, and important boundaries.",
    },
    {
        "title": "Zero, One, and Few-Shot Prompting",
        "content": "Zero-shot prompting gives no example. One-shot prompting includes one example. Few-shot prompting provides multiple examples so the model can imitate the pattern, format, and reasoning style.",
    },
    {
        "title": "Embeddings Explained",
        "content": "An embedding is a numeric vector that represents text meaning. Texts with similar meanings usually have similar vectors. Embeddings support semantic search, clustering, recommendations, and retrieval-augmented generation.",
    },
    {
        "title": "Cosine Similarity",
        "content": "Cosine similarity measures the cosine of the angle between two vectors. A score near 1 means the vectors point in a similar direction, while a score near 0 means little directional similarity. It is commonly used to rank documents against a search query.",
    },
    {
        "title": "Responsible Use of AI",
        "content": "Students should verify AI-generated facts, avoid sharing personal or confidential information, cite sources where appropriate, and follow university academic-integrity rules. AI should support learning rather than replace understanding.",
    },
]


def _connect() -> sqlite3.Connection:
    Config.SQLITE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(Config.SQLITE_PATH, timeout=20)
    connection.row_factory = sqlite3.Row
    return connection


@contextmanager
def _connection():
    """Yield a connection and always close it after commit/rollback."""
    connection = _connect()
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def init_db() -> None:
    """Create the document table if it does not exist."""
    with _connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                embedding TEXT NOT NULL,
                model TEXT NOT NULL,
                dimension INTEGER NOT NULL,
                is_sample INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute("CREATE INDEX IF NOT EXISTS idx_documents_model ON documents(model)")


def _sentence_transformers_available() -> bool:
    try:
        return importlib.util.find_spec("sentence_transformers") is not None
    except (ImportError, ModuleNotFoundError, ValueError):
        return False


def model_info() -> dict[str, Any]:
    """Describe the embedding backend without forcing a model download."""
    global _active_model_name, _active_dimension, _active_neural
    if _model is not None:
        return {
            "name": Config.SENTENCE_TRANSFORMER_MODEL,
            "label": f"Neural embeddings · {Config.SENTENCE_TRANSFORMER_MODEL.split('/')[-1]}",
            "neural": True,
            "dimension": _active_dimension,
            "available": True,
            "fallback_reason": "",
        }
    if _model_failed:
        return {
            "name": _active_model_name,
            "label": "Local fallback · hashed token vectors (not neural)",
            "neural": False,
            "dimension": _active_dimension,
            "available": False,
            "fallback_reason": _model_error,
        }
    available = _sentence_transformers_available()
    return {
        "name": Config.SENTENCE_TRANSFORMER_MODEL if available else _active_model_name,
        "label": (
            f"Neural model ready · {Config.SENTENCE_TRANSFORMER_MODEL.split('/')[-1]}"
            if available
            else "Local fallback · hashed token vectors (not neural)"
        ),
        "neural": False,
        "dimension": Config.EMBEDDING_FALLBACK_DIMENSIONS,
        "available": available,
        "fallback_reason": "" if available else "Install requirements-ai.txt to enable neural embeddings.",
    }


def _ensure_model() -> Any:
    global _model, _model_failed, _model_error
    global _active_model_name, _active_dimension, _active_neural
    if _model is not None:
        return _model
    with _model_lock:
        if _model is not None:
            return _model
        if _model_failed:
            return None
        try:
            from sentence_transformers import SentenceTransformer

            _model = SentenceTransformer(Config.SENTENCE_TRANSFORMER_MODEL)
            _active_model_name = Config.SENTENCE_TRANSFORMER_MODEL
            _active_dimension = int(_model.get_sentence_embedding_dimension() or 384)
            _active_neural = True
            logger.info("Loaded Sentence Transformer model: %s", _active_model_name)
        except Exception as exc:
            _model_failed = True
            _model_error = f"The neural model could not load ({type(exc).__name__}); using the local fallback."
            _active_model_name = "hashed-token-v1"
            _active_dimension = Config.EMBEDDING_FALLBACK_DIMENSIONS
            _active_neural = False
            logger.warning("%s", _model_error)
    return _model


def _normalise(vector: list[float]) -> list[float]:
    length = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / length for value in vector]


def _fallback_embedding(text: str) -> list[float]:
    """Create deterministic hashed unigram/bigram vectors (offline fallback)."""
    tokens = re.findall(r"[a-z0-9][a-z0-9_+\-]*", text.lower())
    features = tokens + [f"{a}_{b}" for a, b in zip(tokens, tokens[1:])]
    vector = [0.0] * Config.EMBEDDING_FALLBACK_DIMENSIONS
    for feature in features:
        digest = hashlib.blake2b(feature.encode("utf-8"), digest_size=8).digest()
        index = int.from_bytes(digest, "little") % len(vector)
        vector[index] += 1.0
    return _normalise(vector)


def embed_text(text: str) -> dict[str, Any]:
    """Embed one text using the same backend for documents and queries."""
    global _active_model_name, _active_dimension, _active_neural
    model = _ensure_model()
    if model is not None:
        try:
            vector = model.encode(
                [text], convert_to_numpy=True, normalize_embeddings=True, show_progress_bar=False
            )[0]
            values = [float(value) for value in vector]
            return {"embedding": values, "model": _active_model_name, "dimension": len(values), "neural": True}
        except Exception as exc:
            logger.warning("Neural encoding failed; using fallback: %s", type(exc).__name__)
            global _model_failed, _model_error
            _model_failed = True
            _model_error = "Neural encoding failed; using the local hashed-token fallback."
            _active_neural = False
            _active_model_name = "hashed-token-v1"
            _active_dimension = Config.EMBEDDING_FALLBACK_DIMENSIONS
    values = _fallback_embedding(text)
    return {"embedding": values, "model": _active_model_name, "dimension": len(values), "neural": False}


def _document_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "title": row["title"],
        "preview": row["content"][:180] + ("..." if len(row["content"]) > 180 else ""),
        "model": row["model"],
        "dimension": row["dimension"],
        "is_sample": bool(row["is_sample"]),
        "created_at": row["created_at"],
    }


def add_document(title: str, content: str, *, is_sample: bool = False) -> dict[str, Any]:
    embedded = embed_text(content)
    created_at = datetime.now(timezone.utc).isoformat()
    with _connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO documents (title, content, embedding, model, dimension, is_sample, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                title,
                content,
                json.dumps(embedded["embedding"]),
                embedded["model"],
                embedded["dimension"],
                int(is_sample),
                created_at,
            ),
        )
        document_id = cursor.lastrowid
    return {
        "id": document_id,
        "title": title,
        "preview": content[:180] + ("..." if len(content) > 180 else ""),
        "model": embedded["model"],
        "dimension": embedded["dimension"],
        "is_sample": is_sample,
        "created_at": created_at,
    }


def list_documents() -> list[dict[str, Any]]:
    with _connection() as connection:
        rows = connection.execute("SELECT * FROM documents ORDER BY id DESC").fetchall()
    return [_document_dict(row) for row in rows]


def delete_document(document_id: int) -> bool:
    with _connection() as connection:
        cursor = connection.execute("DELETE FROM documents WHERE id = ?", (document_id,))
        return cursor.rowcount > 0


def load_sample_documents() -> dict[str, Any]:
    """Add the built-in learning corpus once, avoiding duplicate titles."""
    added = 0
    with _connection() as connection:
        existing = {
            row["title"].strip().lower()
            for row in connection.execute("SELECT title FROM documents WHERE is_sample = 1").fetchall()
        }
    for sample in SAMPLE_DOCUMENTS:
        if sample["title"].lower() not in existing:
            add_document(sample["title"], sample["content"], is_sample=True)
            existing.add(sample["title"].lower())
            added += 1
    return {"added": added, "total": len(list_documents()), "model": model_info()}


def _snippet(content: str, query: str) -> str:
    words = re.findall(r"[a-zA-Z][a-zA-Z0-9_+\-]*", query.lower())
    lowered = content.lower()
    positions = [lowered.find(word) for word in words if lowered.find(word) >= 0]
    start = max(0, min(positions) - 70) if positions else 0
    snippet = content[start : start + 240].strip()
    return ("..." if start else "") + snippet + ("..." if start + 240 < len(content) else "")


def _cosine_scores(query_vector: list[float], matrix: list[list[float]]) -> list[float]:
    try:
        import numpy as np
        from sklearn.metrics.pairwise import cosine_similarity

        return cosine_similarity(
            np.array([query_vector], dtype=float), np.array(matrix, dtype=float)
        )[0].tolist()
    except ImportError:
        # Pure-Python fallback keeps the core app usable without scientific packages.
        scores = []
        query_norm = math.sqrt(sum(value * value for value in query_vector)) or 1.0
        for vector in matrix:
            dot = sum(a * b for a, b in zip(query_vector, vector))
            vector_norm = math.sqrt(sum(value * value for value in vector)) or 1.0
            scores.append(dot / (query_norm * vector_norm))
        return scores


def search_documents(query: str, top_k: int = 5) -> dict[str, Any]:
    """Embed a query, rank stored documents, and return readable results."""
    query_embedding = embed_text(query)
    with _connection() as connection:
        rows = connection.execute("SELECT * FROM documents").fetchall()

    ranked = []
    matrix: list[list[float]] = []
    valid_rows: list[sqlite3.Row] = []
    for row in rows:
        try:
            vector = json.loads(row["embedding"])
        except (json.JSONDecodeError, TypeError):
            vector = []
        # Re-embed if the model changed or a stored vector is missing/corrupt.
        if (
            len(vector) != query_embedding["dimension"]
            or row["model"] != query_embedding["model"]
            or not vector
        ):
            refreshed = embed_text(row["content"])
            vector = refreshed["embedding"]
            with _connection() as connection:
                connection.execute(
                    "UPDATE documents SET embedding = ?, model = ?, dimension = ? WHERE id = ?",
                    (json.dumps(vector), refreshed["model"], refreshed["dimension"], row["id"]),
                )
        matrix.append(vector)
        valid_rows.append(row)

    if matrix:
        scores = _cosine_scores(query_embedding["embedding"], matrix)
        for row, score in zip(valid_rows, scores):
            ranked.append(
                {
                    "id": row["id"],
                    "title": row["title"],
                    "snippet": _snippet(row["content"], query),
                    "score": round(max(0.0, min(1.0, float(score))), 4),
                    "is_sample": bool(row["is_sample"]),
                }
            )
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return {
        "query": query,
        "results": ranked[:top_k],
        "total_documents": len(rows),
        "model": model_info(),
    }
