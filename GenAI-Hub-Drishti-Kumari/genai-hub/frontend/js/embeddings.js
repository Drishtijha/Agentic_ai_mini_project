/* Module 4 — document embeddings and cosine-similarity search. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  let documents = [];
  let model = null;

  function modelBanner() {
    const label = model?.label || "Checking embedding backend…";
    const neural = model?.neural;
    return `<div class="model-banner"><div class="module-icon teal">${G.icon("vector")}</div><div><strong>${G.escapeHtml(label)}</strong><small>${neural ? "Neural sentence embeddings are active." : model?.available ? "The neural model will load on the first embedding request." : "Offline fallback active. Install requirements-ai.txt for neural semantic search."}</small></div><span class="badge ${neural ? "badge-live" : "badge-local"}">${model?.dimension || "—"} dimensions</span></div>`;
  }

  function documentItem(document) {
    return `<div class="document-item"><div class="module-icon ${document.is_sample ? "teal" : ""}">${G.icon("file")}</div><div><strong>${G.escapeHtml(document.title)}</strong><p>${G.escapeHtml(document.preview)}</p><small>${document.is_sample ? "Sample document" : "Your document"} · ${new Date(document.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></div><button class="icon-button" data-delete-document="${document.id}" aria-label="Delete ${G.escapeHtml(document.title)}">${G.icon("trash")}</button></div>`;
  }

  function renderDocuments() {
    const list = document.getElementById("document-list");
    const count = document.getElementById("document-count");
    if (!list) return;
    count.textContent = documents.length;
    list.innerHTML = documents.length
      ? documents.map(documentItem).join("")
      : `<div class="empty-state" style="padding:24px 12px"><div class="empty-icon">${G.icon("file")}</div><h3>No documents yet</h3><p>Add your own text or load the built-in learning corpus.</p><button class="btn btn-soft btn-sm" id="empty-load-samples">${G.icon("layers")} Load sample documents</button></div>`;
    const banner = document.getElementById("model-banner");
    if (banner) banner.innerHTML = modelBanner();
  }

  function emptyResults(message = "Search by meaning, not just exact keywords.") {
    return `<div class="empty-state"><div class="empty-icon">${G.icon("search")}</div><h3>Ready to search</h3><p>${G.escapeHtml(message)}</p></div>`;
  }

  function render() {
    return `
      <section class="page-intro">
        <div><span class="eyebrow">Module 04 · Vector intelligence</span><h2>Search by meaning, not just keywords.</h2><p>Turn documents into numerical vectors, store them locally, and rank the most relevant results using cosine similarity.</p></div>
        <div class="intro-actions"><button class="btn btn-soft" id="load-samples">${G.icon("layers")} Load sample set</button></div>
      </section>
      <div id="model-banner">${modelBanner()}</div>

      <div class="split-layout">
        <div class="stack">
          <section class="card card-pad">
            <div class="row-between mb-16"><div><h3 class="mb-0">Add a document</h3><p class="muted text-xs mb-0">Small text works best for this beginner project.</p></div><span class="badge badge-primary"><span id="document-count">0</span> saved</span></div>
            <form id="document-form">
              <div class="field"><label for="document-title">Document title</label><input type="text" id="document-title" maxlength="120" required placeholder="e.g. Introduction to Neural Networks"></div>
              <div class="field"><label for="document-content">Document text</label><textarea id="document-content" maxlength="20000" required placeholder="Paste a short paragraph or notes…"></textarea></div>
              <label class="upload-zone">${G.icon("upload")} Upload a .txt file<input type="file" id="document-upload" accept=".txt,text/plain"></label>
              <button type="submit" class="btn btn-primary btn-block" id="add-document">${G.icon("layers")} Create embedding & save</button>
            </form>
          </section>
          <section class="card">
            <div class="card-header"><div><h3>Document collection</h3><p>Vectors are stored in the local SQLite database.</p></div></div>
            <div class="card-body"><div class="document-list" id="document-list"></div></div>
          </section>
        </div>

        <div class="stack">
          <section class="card card-pad">
            <form id="search-form">
              <div class="field"><label for="semantic-query">Semantic search query</label><div class="input-action"><input type="search" id="semantic-query" maxlength="1000" required placeholder="e.g. How do I protect student data?"><button type="submit" class="icon-button" id="run-semantic-search" aria-label="Search documents">${G.icon("search")}</button></div></div>
              <div class="row-between"><span class="field-hint">Try a question with different wording from the document.</span><select id="top-k" style="width:90px" aria-label="Number of results"><option value="3">Top 3</option><option value="5" selected>Top 5</option><option value="10">Top 10</option></select></div>
            </form>
          </section>
          <section class="card">
            <div class="card-header"><div><h3>Ranked results</h3><p id="search-summary">Cosine similarity scores from 0 to 1.</p></div></div>
            <div class="card-body"><div class="search-results" id="search-results" aria-live="polite">${emptyResults()}</div></div>
          </section>
          <div class="notice">${G.icon("info")}<p><strong>Embeddings in simple words</strong><br>Imagine every document as a point on a map. Texts about similar ideas land close together. The search query becomes another point, and cosine similarity measures which documents point in a similar direction. A score near 1 means a closer match.</p></div>
        </div>
      </div>`;
  }

  async function loadDocuments() {
    const response = await G.apiRequest("/api/embeddings/documents");
    documents = response.data.documents;
    model = response.data.model;
    renderDocuments();
  }

  async function loadSamples() {
    const button = document.getElementById("load-samples");
    G.setButtonLoading(button, true);
    try {
      const response = await G.apiRequest("/api/embeddings/samples", { method: "POST", body: {} });
      await loadDocuments();
      G.writeStorage("genaihub-samples-loaded", true);
      G.toast(response.data.added ? `Added ${response.data.added} sample documents.` : "Sample documents are already loaded.");
      G.recordActivity("embeddings", "Loaded the sample document corpus");
      G.setProgress("embeddings", "in_progress");
    } catch (error) {
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  async function addDocument(event) {
    event.preventDefault();
    const title = document.getElementById("document-title").value.trim();
    const content = document.getElementById("document-content").value.trim();
    const button = document.getElementById("add-document");
    if (title.length < 2 || content.length < 10) return G.toast("Add a title and at least 10 characters of document text.", "error");
    G.setButtonLoading(button, true);
    try {
      await G.apiRequest("/api/embeddings/documents", { method: "POST", body: { title, content } });
      document.getElementById("document-form").reset();
      await loadDocuments();
      G.toast("Document embedded and saved.");
      G.recordActivity("embeddings", `Added “${title}”`);
      G.setProgress("embeddings", "completed");
    } catch (error) {
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  async function search(event) {
    event.preventDefault();
    const query = document.getElementById("semantic-query").value.trim();
    const topK = Number(document.getElementById("top-k").value);
    const container = document.getElementById("search-results");
    const button = document.getElementById("run-semantic-search");
    if (query.length < 2) return G.toast("Enter a search query of at least 2 characters.", "error");
    if (!documents.length) return G.toast("Add or load documents before searching.", "info");
    G.setButtonLoading(button, true);
    container.innerHTML = `<div class="loading-block"><span class="spinner"></span><span>Embedding query and ranking documents…</span></div>`;
    try {
      const response = await G.apiRequest("/api/embeddings/search", { method: "POST", body: { query, top_k: topK } });
      const data = response.data;
      model = data.model;
      renderDocuments();
      document.getElementById("search-summary").textContent = `${data.results.length} result(s) from ${data.total_documents} documents · ${model.label}`;
      container.innerHTML = data.results.length ? data.results.map((result, index) => `
        <article class="search-result">
          <div class="search-result-top"><h4>${index + 1}. ${G.escapeHtml(result.title)}</h4><span class="score-badge">${(result.score * 100).toFixed(1)}% match</span></div>
          <p>${G.escapeHtml(result.snippet)}</p>
          <div class="score-track" aria-label="Similarity ${(result.score * 100).toFixed(1)} percent"><span style="width:${result.score * 100}%"></span></div>
        </article>`).join("") : emptyResults("No matching documents were found.");
      G.recordActivity("embeddings", `Searched “${query.slice(0, 45)}${query.length > 45 ? "…" : ""}”`);
      G.setProgress("embeddings", "completed");
    } catch (error) {
      container.innerHTML = `<div class="error-block"><strong>Search failed</strong>${G.escapeHtml(error.message)}</div>`;
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  async function init() {
    document.getElementById("document-form").addEventListener("submit", addDocument);
    document.getElementById("search-form").addEventListener("submit", search);
    document.getElementById("load-samples").addEventListener("click", loadSamples);
    document.getElementById("document-upload").addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size > 1024 * 1024) return G.toast("Please choose a text file smaller than 1 MB.", "error");
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("document-title").value = file.name.replace(/\.txt$/i, "");
        document.getElementById("document-content").value = String(reader.result || "").slice(0, 20000);
        G.toast("Text file loaded. Review it, then create the embedding.", "info");
      };
      reader.onerror = () => G.toast("The text file could not be read.", "error");
      reader.readAsText(file);
    });
    document.getElementById("document-list").addEventListener("click", async (event) => {
      if (event.target.closest("#empty-load-samples")) return loadSamples();
      const button = event.target.closest("[data-delete-document]");
      if (!button) return;
      if (!window.confirm("Delete this document and its stored embedding?")) return;
      try {
        await G.apiRequest(`/api/embeddings/documents/${button.dataset.deleteDocument}`, { method: "DELETE" });
        await loadDocuments();
        G.toast("Document deleted.");
      } catch (error) {
        G.toast(error.message, "error");
      }
    });

    try {
      await loadDocuments();
      if (!documents.length && !G.readStorage("genaihub-samples-loaded", false)) await loadSamples();
    } catch (error) {
      G.toast(error.message, "error");
    }
  }

  window.GenAIHubModules.embeddings = { render, init };
})();
