# GenAI Hub — Testing and Results

**Test date:** 7 December 2026  
**Environment:** Python 3.13, Flask test client, Chromium (Playwright), Linux  
**API mode during tests:** Demo mode (no provider keys)

## 1. Backend integration tests

Command:

```bash
python -m unittest discover -s tests -v
```

**Result: 10 tests passed.**

| Test | Result |
|---|---|
| Health endpoint and frontend serving | Passed |
| Honest demo-mode status | Passed |
| Missing-prompt validation | Passed |
| Tool comparison returns labelled samples | Passed |
| Prompt Lab returns all three techniques | Passed |
| Structured JSON is valid | Passed |
| Embedding add, search, and delete | Passed |
| Sample documents are not duplicated | Passed |
| Chatbot answers from local FAQ | Passed |
| Unknown API route returns JSON 404 | Passed |

Tests use temporary SQLite databases and mock empty provider keys, so they are repeatable and require no paid API.

## 2. Browser smoke test

A real Chromium browser was used at 1440×1000 and 390×844.

| Workspace/action | Result |
|---|---|
| Dashboard renders statistics and learning path | Passed |
| Tool Explorer automatically shows 4 labelled demo comparisons | Passed |
| Prompt Lab shows 3 technique results | Passed |
| Structured JSON generation and validation | Passed |
| Sample corpus loads 6 documents | Passed |
| Semantic search returns 5 ranked results | Passed |
| Chatbot answers a suggested question | Passed |
| Profile shows all 5 completed activities after smoke flow | Passed |
| Project information page renders | Passed |
| Dark mode toggle | Passed |
| Mobile menu opens and navigates | Passed |
| No horizontal page overflow on tested mobile pages | Passed |
| No browser console errors or page errors | Passed |

## 3. Screenshots

- `screenshots/dashboard.png`
- `screenshots/tool-explorer.png`
- `screenshots/prompt-lab.png`
- `screenshots/structured-output.png`
- `screenshots/semantic-search.png`
- `screenshots/chatbot.png`
- `screenshots/profile.png`
- `screenshots/project-info.png`
- `screenshots/dashboard-dark.png`
- `screenshots/mobile-dashboard.png`
- `screenshots/mobile-navigation.png`
- `screenshots/mobile-chatbot.png`

## 4. What was verified locally

- Input validation and length limits.
- Safe JSON parsing and normalisation.
- SQLite persistence and deletion.
- Hashed-token fallback embeddings and cosine ranking.
- FAQ retrieval without an LLM.
- Frontend escaping of model output.
- Copy/download controls.
- Progress and chat history in LocalStorage.
- Light/dark theme persistence.
- Responsive layouts.

## 5. Live-provider status

Live Gemini, OpenAI, and Anthropic calls were **not executed** because no user API keys were supplied. The adapters implement the documented REST request/response formats and handle authentication, quota, model-not-found, timeout, and empty-response errors. To verify live mode, add a key to `.env`, restart Flask, and confirm the top bar changes to **Live AI connected**.

## 6. Neural-embedding status

The preferred Sentence Transformers path is implemented but the optional package/model was not installed in the test environment. Browser tests therefore exercised the clearly labelled local fallback. Install `backend/requirements-ai.txt` to activate `all-MiniLM-L6-v2`; the model banner will change to **Neural embeddings**.

## 7. Manual acceptance checklist

Before submission:

1. Run the automated tests.
2. Open all five modules.
3. Confirm source badges are visible.
4. Generate and download JSON.
5. Add/search/delete a document.
6. Ask and clear a chatbot conversation.
7. Toggle dark mode.
8. Test the mobile menu.
9. If using a key, perform one live request per enabled provider.
10. Confirm `.env` is not committed to GitHub.
