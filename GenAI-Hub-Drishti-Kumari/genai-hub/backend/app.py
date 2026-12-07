"""GenAI Hub Flask application factory and static frontend server.

Run from the project root with:
    python -m backend.app
"""
from __future__ import annotations

import logging
import os
import sys
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException, RequestEntityTooLarge

# Allow both `python -m backend.app` and `python backend/app.py`.
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.config import Config  # noqa: E402
from backend.routes.ai import bp as ai_bp  # noqa: E402
from backend.routes.chat import bp as chat_bp  # noqa: E402
from backend.routes.embeddings import bp as embeddings_bp  # noqa: E402
from backend.services.embeddings import init_db  # noqa: E402
from backend.utils.responses import failure  # noqa: E402
from backend.utils.validation import ValidationError  # noqa: E402


def create_app(test_config: dict | None = None) -> Flask:
    """Application factory: configure, initialise storage, and register routes."""
    app = Flask(__name__, static_folder=None)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)
    app.json.ensure_ascii = False

    logging.basicConfig(
        level=logging.DEBUG if app.config["DEBUG"] else logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    # Tests may use a temporary database path.
    if test_config and "SQLITE_PATH" in test_config:
        app.config["SQLITE_PATH"] = Path(test_config["SQLITE_PATH"])
        Config.SQLITE_PATH = Path(test_config["SQLITE_PATH"])
    init_db()

    app.register_blueprint(ai_bp)
    app.register_blueprint(embeddings_bp)
    app.register_blueprint(chat_bp)

    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    @app.errorhandler(ValidationError)
    def handle_validation_error(exc):
        if request.path.startswith("/api/"):
            return jsonify(failure(str(exc))), 400
        return str(exc), 400

    @app.errorhandler(RequestEntityTooLarge)
    def handle_too_large(exc):
        return jsonify(failure("The request is too large. Please shorten the input.")), 413

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc):
        if request.path.startswith("/api/"):
            return jsonify(failure(exc.description)), exc.code
        return exc

    @app.errorhandler(Exception)
    def handle_unexpected_error(exc):
        app.logger.exception("Unhandled application error")
        if request.path.startswith("/api/"):
            return jsonify(failure("Something went wrong on the server. Please try again.")), 500
        return "Internal server error", 500

    @app.get("/docs/<path:filename>")
    def documentation(filename):
        return send_from_directory(app.config["DOCS_DIR"], filename)

    @app.get("/screenshots/<path:filename>")
    def screenshots(filename):
        return send_from_directory(PROJECT_ROOT / "screenshots", filename)

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path):
        if path.startswith("api/"):
            return jsonify(failure("API endpoint not found.")), 404
        frontend_dir = Path(app.config["FRONTEND_DIR"])
        requested = (frontend_dir / path).resolve()
        if path and requested.is_file() and frontend_dir.resolve() in requested.parents:
            return send_from_directory(frontend_dir, path)
        if not path:
            return send_from_directory(frontend_dir, "index.html")
        return jsonify(failure("File not found.")), 404

    return app


app = create_app()

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", "5000")),
        debug=app.config["DEBUG"],
    )
