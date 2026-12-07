/* Module 1 — compare AI tools with the same prompt. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  const outputs = new Map();
  const DEFAULT_PROMPT = "Explain how artificial intelligence can help a first-year MCA student study more effectively.";
  const FALLBACK_PROVIDERS = [
    { id: "openai", name: "ChatGPT", company: "OpenAI", configured: false, sample_only: false, accent: "blue" },
    { id: "gemini", name: "Gemini", company: "Google", configured: false, sample_only: false, accent: "violet" },
    { id: "anthropic", name: "Claude", company: "Anthropic", configured: false, sample_only: false, accent: "orange" },
    { id: "copilot", name: "Copilot", company: "Microsoft", configured: false, sample_only: true, accent: "teal" },
  ];
  const SAMPLES = [
    "Explain embeddings to a first-year MCA student.",
    "Write a few-shot prompt to classify student feedback as positive, neutral, or negative.",
    "Compare zero-shot and one-shot prompting with a simple example.",
  ];

  function providers() {
    return G.state.status?.providers?.length ? G.state.status.providers : FALLBACK_PROVIDERS;
  }

  function providerCard(provider) {
    const state = provider.configured ? "Connected" : provider.sample_only ? "Sample only" : "Demo available";
    return `
      <label class="provider-card">
        <input type="checkbox" name="provider" value="${provider.id}" checked>
        <span class="provider-logo ${provider.accent}">${provider.name.slice(0, 1)}</span>
        <span><strong>${G.escapeHtml(provider.name)}</strong><small>${state} · ${G.escapeHtml(provider.company)}</small></span>
        <span class="provider-check">${G.icon("check")}</span>
      </label>`;
  }

  function resultCard(result, index) {
    outputs.set(`tool-${index}`, result.text || "");
    const output = result.source === "error"
      ? `<div class="error-block"><strong>${G.escapeHtml(result.display_name)} could not respond</strong>${G.escapeHtml(result.error)}</div>`
      : G.renderMarkdown(result.text);
    return `
      <article class="card tool-result">
        <div class="tool-result-header">
          <div class="provider-logo ${providers().find((item) => item.id === result.provider)?.accent || ""}">${G.escapeHtml((result.display_name || result.provider_name || "AI").slice(0, 1))}</div>
          <div class="tool-result-title"><strong>${G.escapeHtml(result.display_name || result.provider_name)}</strong><small>${G.escapeHtml(result.model || result.company || "")}</small></div>
          ${G.sourceBadge(result.source)}
        </div>
        <div class="tool-output">${output}</div>
        <div class="tool-result-footer"><span>${result.elapsed_ms ? `${result.elapsed_ms} ms response time` : G.escapeHtml(result.note || "Educational sample")}</span>${result.text ? `<button class="btn btn-ghost btn-sm" data-copy-tool="${index}">${G.icon("copy")} Copy</button>` : ""}</div>
      </article>`;
  }

  function emptyResults() {
    return `<div class="empty-state"><div class="empty-icon">${G.icon("compass")}</div><h3>One prompt. Multiple perspectives.</h3><p>Select the tools above and run a comparison. Live providers return real model output; unconfigured tools return clearly labelled samples.</p></div>`;
  }

  function render() {
    return `
      <section class="page-intro">
        <div><span class="eyebrow">Module 01 · Tool exploration</span><h2>Compare intelligence, side by side.</h2><p>Send the same prompt to popular generative AI tools and compare their clarity, structure, tone, and response time.</p></div>
        <div class="intro-actions"><span class="source-badge badge-demo" id="explorer-mode-note">${G.icon("info")} Honest demo mode supported</span></div>
      </section>

      <section class="card card-pad">
        <form id="tool-form">
          <div class="field">
            <label for="tool-prompt">Common prompt</label>
            <div class="input-action"><textarea id="tool-prompt" name="prompt" maxlength="4000" required placeholder="Enter one prompt to send to every selected tool…">${DEFAULT_PROMPT}</textarea><button type="button" class="icon-button" id="clear-tool-prompt" aria-label="Clear prompt">${G.icon("close")}</button></div>
            <div class="row-between wrap"><span class="field-hint">The exact same text is used for every selected tool.</span><span class="field-hint"><span id="prompt-count">${DEFAULT_PROMPT.length}</span> / 4000</span></div>
          </div>
          <div class="chip-row mb-16" aria-label="Example prompts">${SAMPLES.map((sample, index) => `<button type="button" class="chip" data-sample-prompt="${index}">${G.icon("sparkles")} ${G.escapeHtml(sample)}</button>`).join("")}</div>
          <span class="field-label">Tools to compare</span>
          <div class="provider-grid mt-16">${providers().map(providerCard).join("")}</div>
          <div class="row-between wrap"><p class="field-hint mb-0" style="max-width:620px">Copilot is shown as an educational sample because Microsoft does not provide a general public Copilot text-generation API. API keys stay on the server.</p><button type="submit" class="btn btn-primary" id="compare-tools">${G.icon("sparkles")} Compare responses</button></div>
        </form>
      </section>

      <div class="results-toolbar"><h3>Comparison results</h3><span id="comparison-summary">Run a comparison to see responses here.</span></div>
      <section id="tool-results" class="tool-results" aria-live="polite">${emptyResults()}</section>
      <section id="comparison-explanation" class="card card-body comparison-explanation" hidden></section>`;
  }

  async function runComparison() {
    const form = document.getElementById("tool-form");
    const prompt = document.getElementById("tool-prompt").value.trim();
    const selected = [...form.querySelectorAll('input[name="provider"]:checked')].map((input) => input.value);
    const resultsElement = document.getElementById("tool-results");
    const button = document.getElementById("compare-tools");
    const summary = document.getElementById("comparison-summary");

    if (prompt.length < 3) return G.toast("Enter a prompt of at least 3 characters.", "error");
    if (!selected.length) return G.toast("Select at least one AI tool.", "error");

    G.setButtonLoading(button, true);
    summary.textContent = "Contacting selected tools…";
    resultsElement.innerHTML = `<div class="loading-block" style="grid-column:1/-1"><span class="spinner"></span><span>Generating and comparing responses…</span></div>`;
    try {
      const response = await G.apiRequest("/api/tools/compare", { method: "POST", body: { prompt, providers: selected } });
      const data = response.data;
      resultsElement.innerHTML = data.results.map(resultCard).join("");
      summary.textContent = `${data.results.length} tools · ${data.live_count} live · ${data.sample_count} demo sample${data.sample_count === 1 ? "" : "s"}`;
      const explanation = document.getElementById("comparison-explanation");
      explanation.hidden = false;
      explanation.innerHTML = `<div class="notice">${G.icon("info")}<p><strong>How to read this comparison</strong><br>${G.escapeHtml(data.explanation)}</p></div>`;
      G.recordActivity("explorer", `Compared ${data.results.length} AI tools`);
      G.setProgress("explorer", "completed");
    } catch (error) {
      resultsElement.innerHTML = `<div class="error-block" style="grid-column:1/-1"><strong>Comparison failed</strong>${G.escapeHtml(error.message)}<div class="mt-16"><button class="btn btn-sm" id="retry-comparison">${G.icon("refresh")} Try again</button></div></div>`;
      summary.textContent = "No results available.";
      document.getElementById("retry-comparison").addEventListener("click", runComparison);
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  function init() {
    const prompt = document.getElementById("tool-prompt");
    const updateCount = () => { document.getElementById("prompt-count").textContent = prompt.value.length; };
    prompt.addEventListener("input", updateCount);
    document.getElementById("clear-tool-prompt").addEventListener("click", () => { prompt.value = ""; prompt.focus(); updateCount(); });
    document.querySelectorAll("[data-sample-prompt]").forEach((button) => {
      button.addEventListener("click", () => {
        prompt.value = SAMPLES[Number(button.dataset.samplePrompt)];
        updateCount();
        prompt.focus();
      });
    });
    document.getElementById("tool-form").addEventListener("submit", (event) => { event.preventDefault(); runComparison(); });
    document.getElementById("tool-results").addEventListener("click", (event) => {
      const button = event.target.closest("[data-copy-tool]");
      if (button) G.copyText(outputs.get(`tool-${button.dataset.copyTool}`) || "");
    });

    // Only auto-run when every selected tool is a sample. Never make an
    // unexpected paid API call simply because the user opened the page.
    const maybeAutoRun = async () => {
      if (!G.state.status) await G.refreshStatus();
      const note = document.getElementById("explorer-mode-note");
      const live = G.state.status?.providers?.some((provider) => provider.configured);
      if (note) note.outerHTML = `<span class="source-badge ${live ? "badge-live" : "badge-demo"}" id="explorer-mode-note">${G.icon(live ? "sparkles" : "info")} ${live ? "Live providers available" : "Honest demo mode supported"}</span>`;
      if (G.state.status && !live) runComparison();
    };
    maybeAutoRun();
  }

  window.GenAIHubModules.explorer = { render, init };
})();
