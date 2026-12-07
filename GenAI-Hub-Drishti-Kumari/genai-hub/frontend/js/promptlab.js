/* Module 2 — zero-shot, one-shot, and few-shot prompt comparison. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  const DEFAULT_TASK = "Explain recursion to a first-year MCA student.";
  const TECHNIQUES = [
    { id: "zero_shot", name: "Zero-shot", number: "00", description: "Direct instruction. No example is supplied." },
    { id: "one_shot", name: "One-shot", number: "01", description: "One worked example establishes the pattern." },
    { id: "few_shot", name: "Few-shot", number: "02", description: "Multiple examples demonstrate format and reasoning." },
  ];
  const EXAMPLES = [
    "Explain recursion to a first-year MCA student.",
    "Write a two-line motivational message for a student learning Python.",
    "Classify the sentence 'The project was useful and well organised' as positive, neutral, or negative.",
  ];
  const outputs = new Map();

  function resultCard(result) {
    outputs.set(result.technique, result.text || "");
    const content = result.source === "error"
      ? `<div class="error-block"><strong>Generation failed</strong>${G.escapeHtml(result.error)}</div>`
      : G.renderMarkdown(result.text);
    return `
      <article class="card prompt-result">
        <div class="prompt-result-header"><div class="row"><span class="technique-number" style="margin:0">${G.escapeHtml(result.technique_name.slice(0, 2).toUpperCase())}</span><div><h3>${G.escapeHtml(result.technique_name)} prompting</h3><p class="muted text-xs mb-0">${G.escapeHtml(result.explanation)}</p></div></div>${G.sourceBadge(result.source)}</div>
        <div class="prompt-result-body">
          <div class="tool-output">${content}</div>
          ${result.text ? `<div class="row" style="justify-content:flex-end;margin-top:9px"><button class="btn btn-ghost btn-sm" data-copy-prompt="${result.technique}">${G.icon("copy")} Copy answer</button></div>` : ""}
          <details class="prompt-details"><summary>View the exact prompt sent ${result.custom_template ? "(custom template)" : "to the model"}</summary><pre>${G.escapeHtml(result.prompt)}</pre></details>
        </div>
      </article>`;
  }

  function emptyResults() {
    return `<div class="empty-state"><div class="empty-icon">${G.icon("flask")}</div><h3>Your prompt experiment is ready</h3><p>Run the comparison to see how zero-shot, one-shot, and few-shot instructions change the structure and consistency of the answer.</p></div>`;
  }

  function render() {
    return `
      <section class="page-intro">
        <div><span class="eyebrow">Module 02 · Prompt engineering</span><h2>Small changes in prompts. Big changes in answers.</h2><p>Experiment with three foundational prompting techniques and inspect the exact instructions behind every response.</p></div>
        <div class="intro-actions"><span class="badge badge-primary">${G.icon("flask")} 3 techniques</span></div>
      </section>

      <div class="split-layout">
        <section class="card card-pad">
          <form id="prompt-form">
            <div class="field"><label for="prompt-task">Task or question</label><textarea id="prompt-task" maxlength="2500" required>${DEFAULT_TASK}</textarea><span class="field-hint">Be specific about the audience, task, and desired format.</span></div>
            <div class="chip-row mb-16">${EXAMPLES.map((example, index) => `<button type="button" class="chip" data-task-example="${index}">${G.icon("sparkles")} Example ${index + 1}</button>`).join("")}</div>
            <div class="technique-grid">${TECHNIQUES.map((technique) => `<div class="technique-card"><span class="technique-number">${technique.number}</span><strong>${technique.name}</strong><p>${technique.description}</p></div>`).join("")}</div>
            <div class="field"><label for="prompt-provider">AI provider</label><select id="prompt-provider">${G.providerOptions()}</select><span class="field-hint">Auto uses the first configured provider. Without a key, labelled samples are shown.</span></div>
            <label class="custom-toggle"><input type="checkbox" id="custom-toggle"> Use my own prompt template</label>
            <div class="field" id="custom-field" hidden><label for="custom-prompt">Custom template</label><textarea id="custom-prompt" class="code-input" maxlength="5000" placeholder="Explain {task} to a first-year MCA student. Use a definition, example, and takeaway."></textarea><span class="field-hint">Use <code>{task}</code> where your task should appear. The same custom template is applied to all three cards.</span></div>
            <button type="submit" class="btn btn-primary btn-block" id="run-prompt-lab">${G.icon("sparkles")} Run prompt comparison</button>
          </form>
        </section>

        <section>
          <div class="results-toolbar" style="margin-top:0"><h3>Technique results</h3><span id="prompt-summary">Three perspectives on one task.</span></div>
          <div id="prompt-results" class="prompt-results" aria-live="polite">${emptyResults()}</div>
          <div id="prompt-comparison" class="notice mt-16" hidden></div>
        </section>
      </div>`;
  }

  async function runComparison() {
    const task = document.getElementById("prompt-task").value.trim();
    const customEnabled = document.getElementById("custom-toggle").checked;
    const customPrompt = customEnabled ? document.getElementById("custom-prompt").value.trim() : "";
    const provider = document.getElementById("prompt-provider").value;
    const results = document.getElementById("prompt-results");
    const button = document.getElementById("run-prompt-lab");
    if (task.length < 3) return G.toast("Enter a task of at least 3 characters.", "error");
    if (customEnabled && !customPrompt) return G.toast("Enter a custom template or turn the option off.", "error");

    G.setButtonLoading(button, true);
    document.getElementById("prompt-summary").textContent = "Generating three prompt variations…";
    results.innerHTML = TECHNIQUES.map((technique) => `<div class="card prompt-result"><div class="loading-block"><span class="spinner"></span><span>Running ${technique.name.toLowerCase()} prompting…</span></div></div>`).join("");
    document.getElementById("prompt-comparison").hidden = true;
    try {
      const response = await G.apiRequest("/api/prompt-lab/compare", { method: "POST", body: { task, provider, custom_prompt: customPrompt } });
      const data = response.data;
      results.innerHTML = data.results.map(resultCard).join("");
      document.getElementById("prompt-summary").textContent = `${data.live_count} live response${data.live_count === 1 ? "" : "s"} · ${3 - data.live_count} sample${3 - data.live_count === 1 ? "" : "s"}`;
      const comparison = document.getElementById("prompt-comparison");
      comparison.hidden = false;
      comparison.innerHTML = `${G.icon("info")}<p><strong>What changed?</strong><br>${G.escapeHtml(data.comparison)}</p>`;
      G.recordActivity("prompt-lab", "Compared three prompting techniques");
      G.setProgress("prompt-lab", "completed");
    } catch (error) {
      results.innerHTML = `<div class="error-block"><strong>Prompt comparison failed</strong>${G.escapeHtml(error.message)}<div class="mt-16"><button class="btn btn-sm" id="retry-prompt-lab">${G.icon("refresh")} Try again</button></div></div>`;
      document.getElementById("prompt-summary").textContent = "No results available.";
      document.getElementById("retry-prompt-lab").addEventListener("click", runComparison);
      G.toast(error.message, "error");
    } finally {
      G.setButtonLoading(button, false);
    }
  }

  function init() {
    document.querySelectorAll("[data-task-example]").forEach((button) => button.addEventListener("click", () => {
      document.getElementById("prompt-task").value = EXAMPLES[Number(button.dataset.taskExample)];
    }));
    document.getElementById("custom-toggle").addEventListener("change", (event) => {
      document.getElementById("custom-field").hidden = !event.target.checked;
      if (event.target.checked) document.getElementById("custom-prompt").focus();
    });
    document.getElementById("prompt-form").addEventListener("submit", (event) => { event.preventDefault(); runComparison(); });
    document.getElementById("prompt-results").addEventListener("click", (event) => {
      const button = event.target.closest("[data-copy-prompt]");
      if (button) G.copyText(outputs.get(button.dataset.copyPrompt) || "");
    });

    const maybeAutoRun = async () => {
      if (!G.state.status) await G.refreshStatus();
      const select = document.getElementById("prompt-provider");
      if (select && G.state.status?.providers?.length) select.innerHTML = G.providerOptions(select.value);
      if (G.state.status && !G.state.status.providers.some((provider) => provider.configured)) runComparison();
    };
    maybeAutoRun();
  }

  window.GenAIHubModules["prompt-lab"] = { render, init };
})();
