# GenAI Hub — Viva Preparation Guide

**Student:** Drishti Kumari · **Roll No:** 26MCAP101N035 · **MCA I Semester**

## 1. Ten-minute demonstration script

1. **Dashboard (1 min):** Explain the five NSQF activities, progress cards, and student details.
2. **Tool Explorer (2 min):** Run one prompt across tools. Point out Live AI versus Demo sample badges.
3. **Prompt Lab (2 min):** Compare zero-shot, one-shot, and few-shot results. Open the exact prompt details.
4. **Structured Output (1.5 min):** Generate JSON, show validation, copy, and download it.
5. **Semantic Search (2 min):** Search the sample corpus and explain similarity scores.
6. **Chatbot (1 min):** Ask a question, show FAQ grounding, and clear history.
7. **Project page (0.5 min):** Show syllabus mapping, architecture, and documentation.

## 2. Likely viva questions

### Project and architecture

**Q: Why did you choose Flask?**  
Flask is lightweight, Pythonic, and easy for a first-semester student to understand. It exposes REST routes and serves the frontend from one application.

**Q: What architecture does the project use?**  
A modular monolith: one Flask app with separate blueprints, services, and utilities. The frontend is a static SPA.

**Q: How does the frontend communicate with the backend?**  
JavaScript uses the Fetch API to send JSON requests to Flask routes. The backend returns a consistent JSON envelope.

**Q: Where are API keys stored?**  
Only in backend environment variables loaded from `.env`. They are never included in frontend JavaScript or API status responses.

### Generative AI and prompting

**Q: What is generative AI?**  
AI that creates new content such as text, code, images, or audio from patterns learned during training.

**Q: What is an LLM?**  
A large language model is a generative model trained on large text collections to understand and generate language.

**Q: Zero-shot vs one-shot vs few-shot?**  
Zero-shot gives no example; one-shot gives one example; few-shot gives multiple examples to establish a pattern.

**Q: Why can the same prompt produce different answers?**  
Models differ in training data, instruction tuning, decoding, and response style. Live APIs can also be non-deterministic.

**Q: What is prompt engineering?**  
Designing clear instructions with task, context, audience, format, constraints, and useful examples.

### Structured output

**Q: Why validate JSON?**  
A language model may return malformed JSON or add Markdown fences. Validation ensures software can safely consume the result.

**Q: What happens if JSON is invalid?**  
The backend makes one strict repair request. If it still fails, the UI shows a validation error instead of marking the output valid.

### Embeddings and search

**Q: What is an embedding?**  
A numeric vector representing text meaning. Similar meanings often have similar vectors.

**Q: Which model do you use?**  
`sentence-transformers/all-MiniLM-L6-v2`, a lightweight 384-dimensional model, when optional dependencies are installed.

**Q: What is the fallback?**  
A deterministic hashed unigram/bigram vector. It is clearly labelled as non-neural and is only for offline demonstration.

**Q: What is cosine similarity?**  
The cosine of the angle between two vectors. A score near 1 indicates similar direction; it is used to rank documents against a query.

**Q: Where are vectors stored?**  
In SQLite as JSON arrays with document text, model name, dimension, and timestamp.

### Chatbot

**Q: How does the chatbot work?**  
It retrieves relevant FAQ entries. With a live provider, those entries ground the LLM answer; without one, it returns the best local FAQ answer.

**Q: Is it retrieval-augmented generation?**  
It demonstrates a simple RAG-like pattern using FAQ retrieval as context, but it does not use a vector database for the chatbot.

### Testing and limitations

**Q: What did you test?**  
Ten backend integration tests plus browser smoke tests for every module, dark mode, and mobile navigation.

**Q: What are the limitations?**  
Paid/rate-limited APIs, possible model errors, optional neural-model download, local-only progress, and ephemeral SQLite on serverless hosting.

**Q: What is future scope?**  
Authentication, teacher dashboards, PDF retrieval, managed databases, more providers, and automated UI tests.

## 3. Concepts to revise

- REST methods and JSON request/response flow.
- Environment variables and secret handling.
- Zero-shot, one-shot, and few-shot prompting.
- Tokens, context windows, temperature, and non-determinism.
- Embeddings, vector dimensions, and cosine similarity.
- SQLite tables and parameterized queries.
- HTML escaping and output validation.
- Responsive design and accessibility basics.

## 4. Honest answers for difficult questions

- If asked whether a demo answer came from AI: **No, it is a labelled educational sample.**
- If asked whether neural embeddings were used in the demo environment: **The fallback was used because the optional model was not installed; the neural path is implemented.**
- If asked about live API testing: **Adapters are implemented, but live calls require the student's own key.**
- If asked about Copilot API: **No general public Copilot generation API is used; its card is a labelled sample.**
