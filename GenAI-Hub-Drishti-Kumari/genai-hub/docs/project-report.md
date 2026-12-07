# GenAI Hub – Smart AI Learning & Assistant Platform

## Cover Page

**Submitted in partial fulfilment of the requirements for the Mini Project**  
**Course:** Master of Computer Applications (MCA) — 1st Semester  
**University:** Manav Rachna  
**Project Level:** NSQF Beginner Level 1–3  
**Domain:** Generative AI, Prompt Engineering, LLM Applications, Embeddings, and Semantic Search

**Submitted by:**  
**Drishti Kumari**  
**Roll Number:** 26MCAP101N035

**Academic Year:** 2026–2027

---

## Certificate Page Placeholder

This is to certify that **Drishti Kumari**, Roll Number **26MCAP101N035**, a student of MCA 1st Semester at **Manav Rachna**, has completed the mini project titled **“GenAI Hub – Smart AI Learning & Assistant Platform”** under my guidance.

The work is her original effort and is suitable for academic evaluation.

<br>

**Faculty Signature:** ____________________  
**Head of Department:** ____________________  
**Date:** ____________________  
**University Seal:** ____________________

---

## Acknowledgement

I express my sincere gratitude to my faculty and the Department of Computer Applications at Manav Rachna for providing the opportunity to develop this mini project. Their guidance helped me understand the fundamentals of Generative AI, prompt engineering, large language models, embeddings, and semantic search.

I am thankful to the open-source community behind Python, Flask, Sentence Transformers, scikit-learn, SQLite, and modern web technologies. Their tools made this project accessible to a first-semester MCA student.

I also thank my classmates and family for their support and feedback during development and testing.

**Drishti Kumari**  
26MCAP101N035

---

## Abstract

GenAI Hub is a web-based Generative AI learning and experimentation platform developed for the NSQF Beginner-Level MCA 1st Semester syllabus. The project demonstrates five practical activities through a single responsive dashboard: AI tool comparison, prompt engineering, structured output generation, embedding-based semantic search, and an FAQ chatbot.

The frontend is built with HTML5, CSS3, and JavaScript ES6+. The backend uses Python and Flask with separate REST routes, reusable services, input validation, and exception handling. Hosted AI providers are integrated through server-side REST adapters for Gemini, OpenAI, and Anthropic. API keys are stored only in environment variables and are never exposed to the browser.

The project includes an honest demo mode. When no provider key is configured, educational samples are clearly labelled as not AI-generated. Document embeddings use Sentence Transformers `all-MiniLM-L6-v2` when installed, with a labelled local fallback for offline demonstration. Cosine similarity is used to rank search results. SQLite stores document vectors, JSON stores the FAQ knowledge base, and browser LocalStorage stores learning progress and chat history.

The application was tested with ten backend integration tests and browser smoke tests covering all modules, dark mode, and mobile navigation.

**Keywords:** Generative AI, LLM, Prompt Engineering, Embeddings, Cosine Similarity, Flask, Semantic Search, Chatbot, NSQF.

---

## Introduction

Generative Artificial Intelligence is a branch of AI that creates new content such as text, code, images, and audio from patterns learned during training. Large language models are a widely used form of generative AI that understand and generate human-like text.

For beginner students, Generative AI can be difficult to understand only through theory. Practical experimentation helps students see how prompts affect outputs, how models represent meaning, and how intelligent applications are built.

GenAI Hub provides a structured learning environment in which students can explore these ideas without building five separate applications. A professional dashboard connects all syllabus activities, demonstrates frontend-backend communication, and introduces responsible AI practices.

The project is intentionally beginner-friendly: the folder structure is modular, the backend uses simple Flask routes, and every AI or local result is labelled with its source.

---

## Problem Statement

First-semester MCA students often study Generative AI concepts through isolated examples. Common problems include:

1. Lack of a single platform for all beginner practical activities.
2. Difficulty comparing how different models respond to the same prompt.
3. Limited understanding of zero-shot, one-shot, and few-shot prompting.
4. No hands-on exposure to structured output and JSON validation.
5. Abstract explanations of embeddings and cosine similarity.
6. API keys and provider setup creating barriers to demonstration.
7. Sample outputs sometimes being mistaken for real AI-generated content.

GenAI Hub addresses these problems by providing five working modules, clear source labels, an offline demo mode, secure backend integration, and academic documentation.

---

## Objectives

The main objectives of the project are:

1. To develop a responsive Generative AI learning dashboard for MCA students.
2. To implement AI tool exploration and side-by-side prompt comparison.
3. To demonstrate zero-shot, one-shot, and few-shot prompting.
4. To generate tables, JSON, and summaries with output validation.
5. To create document embeddings and perform cosine-similarity search.
6. To build an FAQ chatbot with optional hosted LLM integration.
7. To keep API keys secure on the server.
8. To provide a clearly labelled demo mode for users without API keys.
9. To include testing, documentation, screenshots, and viva support.
10. To encourage responsible and verifiable use of Generative AI.

---

## Existing System

Traditional classroom demonstrations often use separate tools or isolated code snippets. A teacher may open a chatbot in one tab, show a prompt in a document, and explain embeddings using slides.

### Limitations

- Activities are not connected in one application.
- Students cannot easily inspect the exact prompt behind an answer.
- Demo and live outputs may not be clearly distinguished.
- API setup can prevent practical demonstration.
- Progress is not tracked.
- Mobile access and consistent UI are limited.
- There is little exposure to REST API design, validation, and error handling.

GenAI Hub does not replace these tools; it combines their beginner learning purposes in one academic project.

---

## Proposed System

The proposed system is a modular Flask web application with a responsive JavaScript frontend.

### Main features

- A professional dashboard with student details, module progress, recent activity, and charts.
- Five dedicated workspaces mapped to the syllabus.
- Server-side adapters for Gemini, OpenAI, and Anthropic.
- Clearly labelled demo samples when live providers are unavailable.
- Sentence Transformer embeddings with a labelled local fallback.
- SQLite persistence for documents and vectors.
- FAQ-grounded chatbot with browser-local history.
- Input validation, safe output rendering, loading states, and friendly errors.
- Light/dark themes and mobile navigation.

### Advantages of the proposed design

- One command starts the complete project.
- The code is separated into routes, services, utilities, and frontend modules.
- The project is understandable for a first-semester student.
- It can be demonstrated with or without API keys.
- Live and sample outputs are visually distinct.

---

## Hardware and Software Requirements

### Hardware requirements

| Component | Minimum recommendation |
|---|---|
| Processor | Intel Core i3 / equivalent or better |
| RAM | 4 GB minimum; 8 GB recommended for neural embeddings |
| Storage | 2 GB free space; more for PyTorch/model cache |
| Display | 1366×768 or higher |
| Internet | Required for live AI and first neural-model download |

### Software requirements

| Component | Requirement |
|---|---|
| Operating System | Windows, Linux, or macOS |
| Python | 3.10 or higher |
| Package manager | pip |
| Browser | Modern Chrome, Edge, Firefox, or Safari |
| Editor | VS Code or any Python/JavaScript editor |
| Backend | Flask |
| Frontend | HTML5, CSS3, JavaScript ES6+ |
| Database | SQLite |
| AI integration | Gemini, OpenAI, or Anthropic API key for live mode |
| Embeddings | Sentence Transformers optional; scikit-learn for similarity |
| Version control | Git and GitHub recommended |

---

## System Architecture

GenAI Hub uses a **modular monolithic architecture**. One Flask application serves the frontend and exposes a REST API. Separate blueprints handle AI tools, embeddings, and chat, while service modules contain reusable business logic.

![System architecture](architecture-diagram.svg)

### Layers

1. **Presentation layer:** HTML, CSS, and JavaScript modules.
2. **API layer:** Flask blueprints and JSON routes.
3. **Service layer:** LLM adapters, prompt builders, structured generation, embeddings, and FAQ retrieval.
4. **Data layer:** SQLite, FAQ JSON, and browser LocalStorage.

### Request lifecycle

1. The user submits a form.
2. JavaScript performs basic validation.
3. `apiRequest()` sends JSON to Flask.
4. Flask validates fields and limits.
5. A service performs AI generation or local processing.
6. Flask returns a consistent JSON envelope.
7. JavaScript renders the result and records progress.

---

## Module Descriptions

### Module 1: AI Tool Explorer

**Syllabus activity:** Explore popular generative AI tools and compare outputs for the same prompt.

The module displays ChatGPT, Gemini, Claude, and Copilot. Users select tools and enter one common prompt. Configured providers return live responses; unconfigured tools and Copilot return clearly labelled educational samples. Results appear side by side with response time and a comparison explanation.

**Main endpoint:** `POST /api/tools/compare`

### Module 2: Prompt Engineering Lab

**Syllabus activity:** Write and test zero-shot, one-shot, and few-shot prompts.

The module constructs three prompt variants for the same task. Each result includes the exact prompt, an explanation of the technique, the answer, and its source. A custom template editor allows students to use `{task}` in their own instructions.

**Main endpoint:** `POST /api/prompt-lab/compare`

### Module 3: Structured Output Generator

**Syllabus activity:** Generate tables, JSON, and summaries from prompts.

Students provide source text and select a format. The backend sends format-specific instructions to the model. JSON output is parsed and validated; one repair attempt is made if necessary. The frontend supports copy and JSON download.

**Main endpoint:** `POST /api/structured/generate`

### Module 4: Embedding & Semantic Search

**Syllabus activity:** Create embeddings for small documents and perform semantic similarity search.

Students can enter text, upload a `.txt` file, or load the sample corpus. The backend creates vectors and stores them in SQLite. Search embeds the query and ranks documents with cosine similarity. Scores and model information are displayed.

**Main endpoints:** `/api/embeddings/documents`, `/api/embeddings/search`

### Module 5: AI FAQ Chatbot

**Syllabus activity:** Build a simple FAQ chatbot using a hosted LLM API.

The chatbot retrieves relevant FAQ entries. In live mode, these entries ground the LLM response. In demo mode, the best local FAQ answer is returned. The interface includes typing feedback, history, suggested questions, source badges, and clear-chat control.

**Main endpoint:** `POST /api/chat`

---

## Data Flow Diagram

![Data flow diagram](data-flow-diagram.svg)

The data flow shows how user input passes through frontend validation, Flask routing, service processing, and safe result rendering. AI, embedding, and FAQ paths remain distinct but return through the same JSON response pattern.

---

## Implementation Details

### Frontend

The frontend is a single-page application. `index.html` defines the shell and SVG icon library. `main.js` manages navigation, theme, API requests, progress, notifications, and safe rendering. Each module has its own JavaScript file.

Important frontend functions include:

- `apiRequest()` — Fetch API wrapper.
- `navigate()` — workspace rendering and navigation state.
- `escapeHtml()` and `renderMarkdown()` — safe output display.
- `setProgress()` — local activity tracking.
- `sourceBadge()` — Live/Demo/Local labels.
- `copyText()` and `downloadText()` — export actions.

### Backend

Flask blueprints expose REST routes. Services keep provider calls and data processing separate from HTTP code. Utilities provide validation, response envelopes, and JSON parsing.

Important backend functions include:

- `create_app()` — Flask application factory.
- `generate_text()` — hosted provider or labelled demo result.
- `build_prompt()` — prompting technique construction.
- `generate_structured()` — structured generation and validation.
- `embed_text()` and `search_documents()` — vector processing.
- `answer_question()` — FAQ retrieval and grounded generation.

### AI API integration

The backend uses Python's standard-library HTTP client. Gemini uses the Generative Language API, OpenAI uses the Responses API, and Anthropic uses the Messages API. Requests have timeouts and friendly error handling.

### Data storage

SQLite stores document title, content, embedding vector, model, dimension, sample flag, and timestamp. FAQ data is stored in `data/faq.json`. Browser LocalStorage stores theme, progress, activities, and chat history.

### Security

- Keys are read only from backend environment variables.
- Frontend code never contains provider keys.
- Inputs are validated for type, length, and allowed values.
- Model output is escaped before HTML rendering.
- SQLite queries use parameters.
- `.env` and database files are excluded from Git.

---

## Screenshots

### Dashboard

![Dashboard](../screenshots/dashboard.png)

### AI Tool Explorer

![AI Tool Explorer](../screenshots/tool-explorer.png)

### Prompt Engineering Lab

![Prompt Engineering Lab](../screenshots/prompt-lab.png)

### Structured Output Generator

![Structured Output Generator](../screenshots/structured-output.png)

### Embedding & Semantic Search

![Semantic Search](../screenshots/semantic-search.png)

### AI FAQ Chatbot

![FAQ Chatbot](../screenshots/chatbot.png)

### Mobile dashboard

![Mobile dashboard](../screenshots/mobile-dashboard.png)

### Dark mode

![Dark mode](../screenshots/dashboard-dark.png)

---

## Testing and Results

### Backend testing

Ten integration tests were written using Flask's test client. All ten passed.

The tests cover:

- Health and frontend serving.
- Demo-mode status.
- Input validation.
- Tool comparison.
- Prompt Lab techniques.
- Structured JSON validation.
- Embedding add/search/delete.
- Sample de-duplication.
- Local FAQ chatbot.
- Unknown API route handling.

### Browser testing

Chromium was used to test desktop and mobile layouts. All five modules completed their demo workflows. JSON validation, semantic ranking, chatbot responses, dark mode, and mobile navigation worked without console errors or horizontal overflow.

### Live testing note

No user API keys were supplied, so live provider calls were not executed. The adapters are implemented and can be verified by adding a key to `.env`. The optional neural embedding model was not installed in the test environment; the labelled local fallback was exercised.

Full details are available in [testing.md](testing.md).

---

## Advantages and Limitations

### Advantages

1. Covers all five syllabus activities in one project.
2. Professional, responsive, and accessible interface.
3. Real REST API integration with multiple provider options.
4. Honest distinction between live, demo, and local results.
5. Works without API keys.
6. Modular and beginner-friendly code.
7. Persistent document vectors in SQLite.
8. JSON validation and safe rendering.
9. Includes tests, screenshots, report, and viva guide.
10. Easy to run with one command.

### Limitations

1. Hosted APIs may have cost, quota, or rate limits.
2. Language models can produce inaccurate or biased answers.
3. Demo samples are not real model outputs.
4. Neural embeddings require optional dependencies and a model download.
5. The fallback embedding method is not a neural semantic model.
6. Progress is stored per browser, not per user account.
7. SQLite is suitable for local use but not ideal for concurrent serverless deployment.
8. The chatbot uses simple FAQ retrieval rather than a full vector RAG pipeline.
9. There is no authentication or teacher dashboard.
10. Live integration requires the student's own API key.

---

## Future Scope

1. Add user authentication and role-based access.
2. Store progress and documents in a managed cloud database.
3. Add PDF upload and retrieval-augmented generation.
4. Integrate additional AI providers and model-selection controls.
5. Add teacher dashboards and assignment tracking.
6. Add automated end-to-end browser tests.
7. Improve FAQ retrieval using the same neural embeddings.
8. Add export of chat and activity reports.
9. Add multilingual support.
10. Add usage limits and cost estimates for live API calls.

---

## Conclusion

GenAI Hub successfully demonstrates the five NSQF Beginner-Level Generative AI practical activities through a complete web application. It combines a modern dashboard, real backend APIs, optional hosted LLM integration, local embeddings, semantic search, and an FAQ chatbot.

The project is designed for learning and viva demonstration. Its modular structure, clear documentation, honest source labels, and offline demo mode make it suitable for a first-semester MCA student. Testing confirmed that the core workflows function correctly across desktop and mobile layouts.

The project also highlights responsible AI use: outputs should be verified, secrets should remain on the server, and demo content should never be misrepresented as model-generated.

---

## References

1. Manav Rachna University — MCA 1st Semester NSQF Beginner-Level Generative AI syllabus.
2. Flask documentation — https://flask.palletsprojects.com/
3. MDN Web Docs: Fetch API — https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
4. MDN Web Docs: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
5. Google Gemini API documentation — https://ai.google.dev/gemini-api/docs
6. Gemini model documentation — https://ai.google.dev/gemini-api/docs/models
7. OpenAI API documentation — https://platform.openai.com/docs
8. OpenAI model documentation — https://platform.openai.com/docs/models
9. Anthropic Claude documentation — https://docs.anthropic.com/
10. Anthropic model overview — https://docs.anthropic.com/en/docs/about-claude/models
11. Sentence Transformers documentation — https://www.sbert.net/
12. Scikit-learn cosine similarity — https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html
13. SQLite documentation — https://www.sqlite.org/docs.html
14. OWASP Secure Coding Practices — https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/
