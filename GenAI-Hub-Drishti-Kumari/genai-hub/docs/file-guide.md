# GenAI Hub — File-by-File Guide

This guide explains what each project file does and which functions are important for the viva.

## 1. Backend entry and configuration

### `backend/app.py`

- Creates the Flask application with `create_app()`.
- Registers the AI, embeddings, and chat blueprints.
- Initializes the SQLite document table.
- Adds security headers and consistent JSON error handlers.
- Serves `index.html`, CSS, JavaScript, documentation, and screenshots.
- Can be run as `python -m backend.app` or `python backend/app.py`.

Important functions:

- `create_app(test_config=None)` — application factory used by the server and tests.
- `security_headers(response)` — adds basic browser security headers.
- `handle_validation_error()` — returns HTTP 400 for invalid input.
- `handle_unexpected_error()` — logs server failures without exposing stack traces.

### `backend/config.py`

- Loads environment variables from `.env`.
- Defines API keys, model names, timeout, input limits, paths, and SQLite location.
- Uses `python-dotenv` so keys never appear in frontend code.

Important values:

- `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`
- `GEMINI_MODEL`, `OPENAI_MODEL`, `ANTHROPIC_MODEL`
- `SENTENCE_TRANSFORMER_MODEL`
- `SQLITE_PATH`

### `backend/requirements.txt`

Core dependencies: Flask, python-dotenv, NumPy, scikit-learn, and gunicorn.

### `backend/requirements-ai.txt`

Optional neural embeddings: installs the core requirements plus Sentence Transformers.

## 2. API routes

### `backend/routes/ai.py`

Exposes:

- `GET /api/health` — service health.
- `GET /api/status` — provider connection state and embedding backend.
- `POST /api/tools/compare` — same prompt across selected tools.
- `POST /api/prompt-lab/compare` — all three prompting techniques.
- `POST /api/structured/generate` — table, JSON, or summary.

Important functions:

- `compare_tools()` — validates provider IDs and calls the comparison service.
- `prompt_lab()` — validates task/template/provider.
- `structured_output()` — validates source text and output format.

### `backend/routes/embeddings.py`

Exposes:

- `GET /api/embeddings/documents`
- `POST /api/embeddings/documents`
- `DELETE /api/embeddings/documents/<id>`
- `POST /api/embeddings/samples`
- `POST /api/embeddings/search`

Important functions:

- `add_document()` — validates title/content and creates a vector.
- `search()` — validates query and result count.
- `load_samples()` — adds the built-in corpus without duplicates.

### `backend/routes/chat.py`

Exposes:

- `GET /api/faqs` — public FAQ questions.
- `POST /api/chat` — chatbot answer.

Important function:

- `chat()` — validates the message and recent history, then calls the FAQ service.

## 3. Services

### `backend/services/llm.py`

Contains provider adapters and demo responses.

Important functions:

- `configured_providers()` — returns provider cards without exposing keys.
- `first_configured_provider()` — chooses the Auto provider.
- `generate_text()` — main generation entry point.
- `_call_gemini()` — Gemini REST request and response parsing.
- `_call_openai()` — OpenAI Responses API request and parsing.
- `_call_anthropic()` — Anthropic Messages API request and parsing.
- `_demo_answer()` — deterministic educational sample with an explicit disclaimer.
- `_post_json()` — shared HTTP helper with timeout and safe provider errors.

### `backend/services/tool_explorer.py`

- `compare_tools()` runs one prompt through selected tools.
- Configured tools make live calls; unconfigured tools and Copilot return labelled samples.
- Errors are isolated per provider.
- Generates an explanation of fair comparison and response-style differences.

### `backend/services/prompt_lab.py`

- `build_prompt()` constructs zero-shot, one-shot, and few-shot prompts.
- Custom templates replace `{task}` with the student's task.
- `compare_techniques()` runs all three and returns exact prompts, outputs, and explanations.

### `backend/services/structured.py`

- `_prompt_for()` creates format-specific instructions.
- `_demo_output()` produces deterministic sample tables, JSON, and summaries.
- `generate_structured()` calls the model and validates the result.
- Invalid JSON receives one strict repair attempt.
- JSON is normalised with `json.dumps()` before display.

### `backend/services/embeddings.py`

- `init_db()` creates the documents table.
- `_ensure_model()` lazily loads Sentence Transformers.
- `_fallback_embedding()` creates deterministic hashed token vectors.
- `embed_text()` returns a vector, model name, and dimension.
- `add_document()` stores text and vector in SQLite.
- `load_sample_documents()` adds six learning documents once.
- `search_documents()` embeds the query, calculates cosine similarity, and ranks results.
- `_cosine_scores()` uses scikit-learn when available and pure Python otherwise.
- `_connection()` ensures SQLite connections are always closed.

### `backend/services/faq.py`

- `load_faqs()` reads `data/faq.json`.
- `retrieve_faqs()` ranks FAQs using token overlap and phrase similarity.
- `_local_answer()` returns a confident bundled answer when no LLM is available.
- `answer_question()` grounds a live LLM with retrieved FAQ context.
- Provider failure falls back to the local FAQ with a visible warning.

## 4. Utilities

### `backend/utils/validation.py`

Reusable validators:

- `get_body()`
- `require_string()`
- `optional_string()`
- `require_choice()`
- `positive_integer()`
- `ValidationError`

These prevent empty input, invalid provider names, excessive lengths, and invalid result counts.

### `backend/utils/responses.py`

- `success()` creates `{ok: true, data, source, message}`.
- `failure()` creates `{ok: false, error, details}`.

### `backend/utils/json_parser.py`

- `parse_json_output()` accepts plain JSON or fenced JSON and rejects malformed content.
- `is_valid_json()` provides a boolean validation helper.
- `JSONParseError` gives a safe validation message.

## 5. Frontend shell and shared code

### `frontend/index.html`

- Defines the accessible page shell, sidebar, top bar, main region, and toast area.
- Contains an inline SVG symbol library, so no external icon CDN is required.
- Loads CSS and JavaScript with `defer`.

### `frontend/css/style.css`

- Defines colour tokens for light/dark themes.
- Styles the sidebar, dashboard, cards, forms, outputs, tables, chat, profile, and project pages.
- Includes hover states, gradients, shadows, and reduced-motion support.

### `frontend/css/responsive.css`

- Adds tablet and mobile layouts.
- Converts the sidebar into an off-canvas menu below 900 px.
- Stacks cards and prevents horizontal page overflow.

### `frontend/js/main.js`

Shared application code:

- `apiRequest()` — Fetch API wrapper and friendly errors.
- `navigate()` — renders the selected workspace and updates navigation.
- `escapeHtml()` — prevents untrusted output from becoming HTML.
- `renderMarkdown()` — minimal safe Markdown rendering.
- `sourceBadge()` — visible Live/Demo/Local labels.
- `setProgress()` and `recordActivity()` — local progress tracking.
- `toast()` — accessible notifications.
- `copyText()` and `downloadText()` — export helpers.
- `refreshStatus()` — updates the connection pill.
- `applyTheme()` — light/dark mode.

## 6. Frontend modules

### `frontend/js/dashboard.js`

- `render()` builds the welcome hero, statistics, learning path, progress donut, activity chart, student card, and recent activity.
- `weeklyActivity()` derives a real seven-day chart from stored actions.
- `init()` loads the saved-document count.

### `frontend/js/explorer.js`

- `providerCard()` displays connection/sample status.
- `resultCard()` renders a safe side-by-side response.
- `runComparison()` calls `/api/tools/compare`.
- Demo comparisons auto-run only when no live provider is configured, avoiding unexpected paid calls.

### `frontend/js/promptlab.js`

- `resultCard()` displays answer, source, explanation, and exact prompt.
- `runComparison()` calls `/api/prompt-lab/compare`.
- Supports example tasks and custom `{task}` templates.

### `frontend/js/structured.js`

- `markdownTable()` converts safe Markdown table text into an HTML table.
- `outputBody()` selects the correct renderer.
- `generate()` calls `/api/structured/generate`.
- Copy and JSON download are enabled only for valid output.

### `frontend/js/embeddings.js`

- `loadDocuments()` fetches stored documents and model status.
- `loadSamples()` loads the built-in corpus once.
- `addDocument()` sends text for embedding.
- `search()` sends a query and renders ranked score bars.
- `.txt` files are read in the browser and sent as text.

### `frontend/js/chatbot.js`

- `messageElement()` safely renders user/assistant messages.
- `sendMessage()` calls `/api/chat` with recent history.
- `renderMessages()` displays the typing indicator and scrolls to the latest message.
- `loadFaqs()` populates popular questions.
- History is stored in LocalStorage; clear chat resets it.

### `frontend/js/profile.js`

- `profileRender()` builds the student profile and checklist.
- `projectRender()` builds project information, architecture, syllabus mapping, provider status, and documentation links.
- Checklist changes update saved progress immediately.

## 7. Data, documentation, and tests

### `data/faq.json`

Eighteen beginner-friendly FAQ entries with question, category, keywords, and answer. Used for local chatbot answers and live-model grounding.

### `docs/architecture.md`

System architecture, request lifecycle, provider strategy, embedding strategy, security, and demo-mode guarantee.

### `docs/api.md`

Endpoint methods, request fields, response examples, source labels, and error format.

### `docs/project-report.md` and `GenAI_Hub_Project_Report.docx`

Complete faculty-facing report with all twenty requested academic sections, diagrams, and screenshots. The Word version is ready for editing and submission.

### `docs/testing.md`

Recorded integration and browser tests, including what was and was not tested live.

### `docs/viva.md`

Demonstration script and likely viva questions with concise answers.

### `docs/architecture-diagram.svg` and `docs/data-flow-diagram.svg`

Portable vector diagrams for the report and presentation.

### `tests/test_api.py`

Ten integration tests using Flask's test client and temporary SQLite databases. No API key is required.

### `screenshots/`

Actual browser captures of the dashboard, all modules, profile, project page, dark mode, and mobile layouts.

### `.env.example`

Safe template for provider keys and model settings. Copy to `.env`; never commit the real file.

### `.gitignore`

Excludes secrets, databases, virtual environments, caches, logs, and build output.

### `vercel.json`

Routes the Flask app, API, static assets, documentation, and screenshots for optional deployment.
