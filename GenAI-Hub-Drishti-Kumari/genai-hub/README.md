# GenAI Hub — Smart AI Learning & Assistant Platform

A complete, responsive **MCA first-semester mini project** covering the five NSQF Beginner-Level (Level 1–3) Generative AI practical activities.

**Student:** Drishti Kumari  
**Roll Number:** 26MCAP101N035  
**Course:** MCA — 1st Semester  
**University:** Manav Rachna  
**Domain:** Generative AI, Prompt Engineering, LLM Applications, Embeddings, and Semantic Search

![GenAI Hub dashboard](screenshots/dashboard.png)

---

## 1. What is included

| Module | Syllabus activity | Working features |
|---|---|---|
| **AI Tool Explorer** | Explore and compare generative AI tools | One common prompt, multi-provider comparison, side-by-side output, response time, explanation, labelled samples |
| **Prompt Engineering Lab** | Test zero-shot, one-shot, and few-shot prompts | Three techniques, custom template editor, exact prompt inspection, examples, comparison explanation |
| **Structured Output Generator** | Generate tables, JSON, and summaries | Three formats, JSON validation and repair attempt, copy, JSON download, formatted table |
| **Embedding & Semantic Search** | Create vectors and search by meaning | Text upload/entry, SQLite vector storage, cosine similarity, ranked scores, sample corpus |
| **AI FAQ Chatbot** | Build an LLM-powered FAQ assistant | Chat UI, typing indicator, history, clear chat, FAQ grounding, graceful offline answers |

Additional features:

- Professional dashboard with progress charts and recent activity
- Student profile and syllabus checklist
- Project information and architecture page
- Responsive sidebar and mobile navigation
- Light/dark mode with saved preference
- Loading states, toasts, validation, and friendly errors
- Accessible labels, keyboard focus, skip link, and reduced-motion support
- REST API with separate Flask blueprints
- Secure server-side API-key handling

## 2. Demo mode versus live AI

GenAI Hub is honest about where every answer comes from.

| Mode | When it is used | What the UI shows |
|---|---|---|
| **Live AI** | A valid Gemini, OpenAI, or Anthropic key is configured | `Live AI` badge, provider/model name, response time |
| **Demo sample** | No provider key is configured, or Copilot is selected | `Demo sample · not AI-generated` badge |
| **Local FAQ** | Chatbot has no live provider | `Bundled FAQ · no LLM` badge |
| **Local embeddings** | Document/search operations | Model name and whether neural embeddings or the local fallback is active |

**No sample response is described as AI-generated.** Copilot is displayed as an educational comparison because Microsoft does not expose Copilot Chat as a general public text-generation API.

## 3. Architecture

```text
Browser: HTML + CSS + JavaScript
              |
              | Fetch API (JSON)
              v
Flask REST API
  ├── AI Blueprint ────── LLM provider adapters
  ├── Embeddings Blueprint ── SQLite + vectors
  └── Chat Blueprint ───── FAQ JSON + optional LLM
```

- The frontend is a static single-page application served by Flask.
- Each JavaScript module renders one workspace and calls a REST endpoint.
- The backend validates input, calls a service, and returns a consistent JSON envelope.
- API keys are read from `.env` by Python only.
- Document vectors are stored in SQLite; progress and chat history use browser LocalStorage.
- Sentence Transformers `all-MiniLM-L6-v2` is used when installed. A labelled hashed-token fallback keeps the project usable offline.

See [docs/architecture.md](docs/architecture.md) for the full design.

## 4. Folder structure

```text
genai-hub/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── requirements-ai.txt
│   ├── routes/          # ai.py, embeddings.py, chat.py
│   ├── services/        # llm, prompt_lab, structured, embeddings, faq, tool_explorer
│   └── utils/           # validation, responses, json_parser
├── frontend/
│   ├── index.html
│   ├── css/             # style.css, responsive.css
│   └── js/              # main, dashboard, explorer, promptlab, structured,
│                         # embeddings, chatbot, profile
├── data/faq.json
├── docs/
├── screenshots/
├── tests/test_api.py
├── .env.example
├── .gitignore
├── vercel.json
└── README.md
```

A file-by-file explanation is available in [docs/file-guide.md](docs/file-guide.md).

## 5. Requirements

- Python **3.10+** (tested with Python 3.13)
- pip and venv
- Modern browser (Chrome, Edge, Firefox, Safari)
- Internet connection only for live AI or the first neural-model download

Demo mode works completely offline after the core Python packages are installed.

## 6. Quick start

From the `genai-hub` folder:

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

# 2. Install core backend packages
pip install -r backend/requirements.txt

# 3. Create environment configuration (optional for demo mode)
cp .env.example .env               # Windows: copy .env.example .env

# 4. Run the application
python -m backend.app
```

Open **http://127.0.0.1:5000**.

You should see **Demo mode** in the top bar. All five modules are usable immediately.

### Optional: enable neural embeddings

```bash
pip install -r backend/requirements-ai.txt
```

The first document operation downloads `sentence-transformers/all-MiniLM-L6-v2`. Later operations load the model from cache. If installation or download fails, the interface clearly displays the local fallback.

## 7. Enable live AI

### Gemini

1. Create a key in Google AI Studio.
2. Add it to `.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

3. Restart Flask.

### OpenAI

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-6-luna
```

The adapter uses OpenAI's Responses API.

### Anthropic

```env
ANTHROPIC_API_KEY=your_key_here
ANTHROPIC_MODEL=claude-haiku-5-5
```

The adapter uses Anthropic's Messages API.

You can configure more than one provider. The first configured provider is used by **Auto** in the Prompt Lab, Structured Output, and Chatbot. Tool Explorer can compare all configured providers in one request.

> Model aliases change over time. The values above are current defaults as of December 2026; override them in `.env` with a model available to your account. Official references: [Gemini models](https://ai.google.dev/gemini-api/docs/models), [OpenAI models](https://platform.openai.com/docs/models), [Anthropic models](https://docs.anthropic.com/en/docs/about-claude/models).

## 8. How to demonstrate each module

### Module 1 — AI Tool Explorer

1. Open **AI Tool Explorer**.
2. Enter a common prompt or select an example.
3. Keep the tool checkboxes selected.
4. Click **Compare responses**.
5. Compare structure, tone, detail, source badges, and response time.

Without keys, four labelled educational samples appear automatically. With keys, configured providers make real API calls.

### Module 2 — Prompt Engineering Lab

1. Open **Prompt Lab**.
2. Enter a task.
3. Click **Run prompt comparison**.
4. Expand **View the exact prompt sent** under any result.
5. Optionally enable **Use my own prompt template** and include `{task}`.

### Module 3 — Structured Output Generator

1. Paste source text or load the sample.
2. Choose **Table**, **JSON**, or **Summary**.
3. Click **Generate output**.
4. For JSON, check the validation message.
5. Use **Copy** or **Download**.

### Module 4 — Embedding & Semantic Search

1. Open **Semantic Search**.
2. The built-in learning corpus loads automatically on first use.
3. Enter a query such as `How should students protect private information?`
4. Click the search button.
5. Explain the similarity scores and model banner.

You can also add a title and text, upload a `.txt` file, or delete documents.

### Module 5 — AI FAQ Chatbot

1. Open **FAQ Chatbot**.
2. Click a suggested question or type your own.
3. Observe the typing indicator, answer, source badge, and grounding note.
4. Use **Clear chat** to reset browser history.

## 9. How the frontend talks to the backend

All modules use the shared `apiRequest()` function in `frontend/js/main.js`:

```javascript
const response = await GenAIHub.apiRequest("/api/prompt-lab/compare", {
  method: "POST",
  body: { task: "Explain recursion", provider: "auto" }
});
```

The helper:

1. Converts the body to JSON.
2. Calls Flask with `fetch()`.
3. Parses the response.
4. Throws a friendly error when `ok` is false.
5. Returns the `data` object to the module.

Example backend envelope:

```json
{
  "ok": true,
  "data": { "results": [] },
  "source": "demo_sample",
  "message": "Sample mode active."
}
```

See [docs/api.md](docs/api.md) for every endpoint.

## 10. Testing

```bash
python -m unittest discover -s tests -v
```

The integration suite covers health, frontend serving, status, validation, tool comparison, all prompt techniques, structured JSON, embedding add/search/delete, sample de-duplication, chatbot grounding, and unknown routes.

See [docs/testing.md](docs/testing.md) for the recorded results and browser test checklist.

## 11. Production run

```bash
gunicorn backend.app:app --bind 0.0.0.0:5000
```

For Vercel, import the repository and configure the same environment variables. `vercel.json` routes API, static assets, documentation, and the root page to the Flask app.

**Important:** serverless filesystems such as Vercel are ephemeral. SQLite is ideal for this local academic project, but documents may not persist across deployments. Use a managed database for permanent multi-user storage.

## 12. Git and GitHub

```bash
git init
git add .
git commit -m "GenAI Hub - MCA mini project"
git branch -M main
git remote add origin https://github.com/your-username/genai-hub.git
git push -u origin main
```

`.env`, SQLite files, virtual environments, caches, and logs are excluded by `.gitignore`.

## 13. Documentation

- [Complete project report (Markdown)](docs/project-report.md)
- [Faculty submission report (Word)](GenAI_Hub_Project_Report.docx)
- [System architecture](docs/architecture.md)
- [File-by-file guide](docs/file-guide.md)
- [REST API reference](docs/api.md)
- [Testing and results](docs/testing.md)
- [Viva preparation](docs/viva.md)

The report includes the cover page, certificate placeholder, acknowledgement, abstract, introduction, problem statement, objectives, existing/proposed systems, requirements, architecture, module descriptions, data flow, implementation, screenshots, testing, advantages, limitations, future scope, conclusion, and references.

## 14. Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError: backend` | Run commands from the `genai-hub` project root. |
| Backend offline in the UI | Confirm Flask is running on port 5000. |
| Demo mode remains after adding a key | Restart Flask and check `.env` spelling. |
| Gemini/OpenAI/Anthropic error | Verify the key, quota, model name, and internet connection. |
| Neural model does not load | Reinstall `requirements-ai.txt`; the labelled fallback remains usable. |
| Port 5000 is busy | Run `PORT=5001 python -m backend.app` and open port 5001. |
| JSON generation is invalid | The backend retries once; simplify the source or instructions. |
| Progress seems reset | Progress is browser-local; clearing site data removes it. |

## 15. Responsible use

This project is a learning aid. Verify generated facts, do not submit personal/confidential data to providers, and follow Manav Rachna's academic-integrity rules. Use AI to support understanding—not to replace it.
