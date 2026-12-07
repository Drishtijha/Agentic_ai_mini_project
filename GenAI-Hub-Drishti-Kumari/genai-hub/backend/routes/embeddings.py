"""REST routes for document embeddings and semantic search."""
from __future__ import annotations

from flask import Blueprint, jsonify, request

from backend.config import Config
from backend.services import embeddings
from backend.utils.responses import failure, success
from backend.utils.validation import (
    ValidationError,
    get_body,
    positive_integer,
    require_string,
)

bp = Blueprint("embeddings", __name__, url_prefix="/api/embeddings")


@bp.get("/documents")
def documents():
    return jsonify(
        success(
            {"documents": embeddings.list_documents(), "model": embeddings.model_info()},
            source="local_embeddings",
        )
    )


@bp.post("/documents")
def add_document():
    data = get_body(request.get_json(silent=True))
    title = require_string(data, "title", max_length=120, min_length=2, label="Title")
    content = require_string(
        data,
        "content",
        max_length=Config.MAX_DOCUMENT_LENGTH,
        min_length=10,
        label="Document text",
    )
    document = embeddings.add_document(title, content)
    return jsonify(success(document, source="local_embeddings")), 201


@bp.delete("/documents/<int:document_id>")
def delete_document(document_id: int):
    deleted = embeddings.delete_document(document_id)
    if not deleted:
        return jsonify(failure("Document not found.")), 404
    return jsonify(success({"id": document_id}, source="local_embeddings"))


@bp.post("/samples")
def load_samples():
    result = embeddings.load_sample_documents()
    return jsonify(success(result, source="local_embeddings"))


@bp.post("/search")
def search():
    data = get_body(request.get_json(silent=True))
    query = require_string(data, "query", max_length=1000, min_length=2, label="Search query")
    top_k = positive_integer(data, "top_k", default=5, maximum=10)
    result = embeddings.search_documents(query, top_k)
    return jsonify(success(result, source="local_embeddings"))
