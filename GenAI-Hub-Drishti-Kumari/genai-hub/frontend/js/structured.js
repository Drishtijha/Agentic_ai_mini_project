/* Module 3 — generate and validate tables, JSON, and summaries. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  const SAMPLE_TEXT = "Generative AI is a branch of artificial intelligence that creates new content from learned patterns. Large language models are trained on extensive text collections and generate responses by predicting tokens. Students can use these systems for explanations, brainstorming, coding practice, and revision. However, generated answers may contain errors and must be verified. Responsible use also requires protecting personal information and following academic integrity rules.";
  const FORMATS = [
    { id: "table", name: "Table", icon: "table" },
    { id: "json", name: "JSON", icon: "code" },
    { id: "summary", name: "Summary", icon: "file" },
  ];
  let currentFormat = "summary";
  let currentOutput = null;

  function markdownTable(markdown) {
    const lines = markdown.split("\n").map((line) => line.trim()).filter((line) => line.startsWith("|") && line.endsWith("|"));
    if (lines.length < 2) return `<pre>${G.escapeHtml(markdown)}</pre>`;
    const rows = lines.map((line) => line.slice(1, -1).split(/(?<!\\)\|/).map((cell) => cell.replaceAll("\\|", "|").trim()));
    const body = rows.filter((_, index) => index !== 1);
    return `<div class="markdown-table-wrap"><table><thead><tr>${body[0].map((cell) => `<th>${G.escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${body.slice(1).map((row) => `<tr>${row.map((cell) => `<td>${G.escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function outputBody(result) {
    if (result.format === "table") return markdownTable(result.output);
    if (result.format === "json" && result.valid) return `<pre>${G.escapeHtml(result.output)}</pre>`;
    return G.renderMarkdown(result.output);
  }

  function emptyOutput() {
    return `<div class="empty-state" style="margin:20px"><div class="empty-icon">${G.icon("sparkles")}</div><h3>Structured output appears here</h3><p>Add source text, choose a format, and generate. JSON is parsed and validated before it is marked valid.</p></div>`;
  }

  function render() {
    return `
      <section class="page-intro">
        <div><span class="eyebrow">Module 03 · Structured generation</span><h2>Turn unstructured text into useful formats.</h2><p>Generate readable tables, machine-valid JSON, or concise summaries—with clear validation and export controls.</p></div>
        <div class="intro-actions"><span class="badge badge-primary">${G.icon("shield")} JSON validated</span></div>
      </section>

      <div class="split-layout">
        <section class="card card-pad">
          <form id="structured-form">
            <div class="field"><label for="structured-text">Source text</label><textarea id="structured-text" maxlength="12000" required style="min-height:230px">${SAMPLE_TEXT}</textarea><div class="row-between"><span class="field-hint">Paste notes, an article, or any short text.</span><span class="field-hint"><span id="structured-count">${SAMPLE_TEXT.length}</span> / 12000</span></div></div>
            <div class="chip-row mb-16"><button type="button" class="chip" id="load-structured-sample">${G.icon("file")} Load sample text</button><button type="button" class="chip" id="clear-structured">${G.icon("close")} Clear</button></div>
            <span class="field-label">Output format</span>
            <div class="format-tabs mt-16" role="group" aria-label="Output format">${FORMATS.map((format) => `<button type="button" class="format-tab ${format.id === currentFormat ? "active" : ""}" data-format="${format.id}" aria-pressed="${format.id === currentFormat}">${G.icon(format.icon)} ${format.name}</button>`).join("")}</div>
            <div class="field mt-16"><label for="structured-provider">AI provider</label><select id="structured-provider">${G.providerOptions()}</select></div>
            <div class="field"><label for="structured-instructions">Additional instructions <span class="muted">(optional)</span></label><input type="text" id="structured-instructions" maxlength="1000" placeholder="e.g. Use exactly three rows and simple language"></div>
            <button type="submit" class="btn btn-primary btn-block" id="generate-structured">${G.icon("sparkles")} Generate output</button>
          </form>
        </section>

        <section class="card output-card" id="structured-output-card">
          <div class="card-header"><div><h3 id="output-title">Generated summary</h3><p id="output-subtitle">Your validated output will appear here.</p></div><div class="output-actions"><button class="btn btn-sm" id="copy-structured" disabled>${G.icon("copy")} Copy</button><button class="btn btn-sm" id="download-structured" disabled>${G.icon("download")} Download</button></div></div>
          <div class="output-content" id="structured-output" aria-live="polite">${emptyOutput()}</div>
          <div class="output-meta"><span id="output-source">Waiting for input</span><span class="validation-state" id="output-validation"></span></div>
        </section>
      </div>`;
  }

  async function generate() {
    const text = document.getElementById("structured-text").value.trim();
    const provider = document.getElementById("structured-provider").value;
    const instructions = document.getElementById("structured-instructions").value.trim();
    const button = document.getElementById("generate-structured");
    const output = document.getElementById("structured-output");
    if (text.length < 10) return G.toast("Enter at least 10 characters of source text.", "error");

    G.setButtonLoading(button, true);
    output.innerHTML = `<div class="loading-block"><span class="spinner"></span><span>Generating and validating your ${currentFormat}…</span></div>`;
    document.getElementById("output-source").textContent = "Processing…";
    document.getElementById("output-validation").innerHTML = "";
    try {
      const response = await G.apiRequest("/api/structured/generate", { method: "POST", body: { text, output_type: currentFormat, provider, instructions } });
      const result = response.data;
      currentOutput = result;
      output.innerHTML = outputBody(result);
      document.getElementById("output-title").textContent = `Generated ${result.format}`;
      document.getElementById("output-subtitle").textContent = result.source === "demo_sample" ? "Deterministic sample — not generated by an AI model." : `Generated by ${result.provider_name} · ${result.model}`;
      document.getElementById("output-source").innerHTML = `${G.sourceBadge(result.source)} ${result.elapsed_ms ? `<span class="muted">· ${result.elapsed_ms} ms</span>` : ""}`;
      const validation = document.getElementById("output-validation");
      validation.className = `validation-state ${result.valid ? "valid" : "invalid"}`;
      validation.innerHTML = `${G.icon(result.valid ? "check" : "alert")} ${G.escapeHtml(result.validation_message)}`;
      document.getElementById("copy-structured").disabled = false;
      document.getElementById("download-structured").disabled = result.format !== "json" || !result.valid;
      G.recordActivity("structured", `Generated a ${result.format}`);
      G.setProgress("structured", "completed");
    } catch (error) {
      currentOutput = null;
      output.innerHTML = `<div class="error-block"><strong>Generation failed</strong>${G.escapeHtml(error.message)}<div class="mt-16"><button class="btn btn-sm" id="retry-structured">${G.icon("refresh")} Try again</button></div></div>`;
      document.getElementById("output-source").textContent = "No output available";
      document.getElementById("output-validation").innerHTML = "";
      document.getElementById("copy-structured").disabled = true;
      document.getElementById("download-structured").disabled = true;
      document.getElementById("retry-structured").addEventListener("click", generate);
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  function init() {
    const text = document.getElementById("structured-text");
    text.addEventListener("input", () => { document.getElementById("structured-count").textContent = text.value.length; });
    document.getElementById("load-structured-sample").addEventListener("click", () => {
      text.value = SAMPLE_TEXT;
      document.getElementById("structured-count").textContent = text.value.length;
    });
    document.getElementById("clear-structured").addEventListener("click", () => {
      text.value = "";
      document.getElementById("structured-count").textContent = "0";
      text.focus();
    });
    document.querySelectorAll("[data-format]").forEach((button) => button.addEventListener("click", () => {
      currentFormat = button.dataset.format;
      document.querySelectorAll("[data-format]").forEach((item) => {
        const active = item.dataset.format === currentFormat;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      currentOutput = null;
      document.getElementById("structured-output").innerHTML = emptyOutput();
      document.getElementById("output-title").textContent = `Generated ${currentFormat}`;
      document.getElementById("output-subtitle").textContent = "Format changed. Generate a fresh result.";
      document.getElementById("output-source").textContent = "Waiting for input";
      document.getElementById("output-validation").innerHTML = "";
      document.getElementById("copy-structured").disabled = true;
      document.getElementById("download-structured").disabled = true;
    }));
    document.getElementById("structured-form").addEventListener("submit", (event) => { event.preventDefault(); generate(); });
    document.getElementById("copy-structured").addEventListener("click", () => { if (currentOutput) G.copyText(currentOutput.output); });
    document.getElementById("download-structured").addEventListener("click", () => {
      if (currentOutput?.format === "json" && currentOutput.valid) G.downloadText("genai-hub-output.json", currentOutput.output, "application/json");
    });
  }

  window.GenAIHubModules.structured = { render, init };
})();
