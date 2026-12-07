/* Student profile, progress checklist, and academic project information. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  const MODULES = [
    { id: "explorer", name: "AI Tool Explorer", activity: "Explore and compare generative AI tools", icon: "compass" },
    { id: "prompt-lab", name: "Prompt Engineering Lab", activity: "Test zero-shot, one-shot, and few-shot prompts", icon: "flask" },
    { id: "structured", name: "Structured Output Generator", activity: "Generate tables, JSON, and summaries", icon: "table" },
    { id: "embeddings", name: "Embedding & Semantic Search", activity: "Create vectors and perform cosine-similarity search", icon: "vector" },
    { id: "chatbot", name: "AI FAQ Chatbot", activity: "Build and interact with an FAQ chatbot", icon: "chat" },
  ];

  function checklist() {
    return MODULES.map((module) => {
      const status = G.getProgress(module.id);
      return `<div class="checklist-item"><input type="checkbox" id="progress-${module.id}" data-progress="${module.id}" ${status === "completed" ? "checked" : ""}><label for="progress-${module.id}">${module.name}<small>${module.activity}</small></label><span class="badge ${status === "completed" ? "badge-live" : status === "in_progress" ? "badge-demo" : ""}">${status === "completed" ? "Completed" : status === "in_progress" ? "In progress" : "Pending"}</span></div>`;
    }).join("");
  }

  function profileRender() {
    const completed = G.completedCount();
    return `
      <section class="page-intro"><div><span class="eyebrow">Student workspace</span><h2>Your profile and practical progress.</h2><p>Keep track of the five syllabus activities and revisit any module before your demonstration or viva.</p></div><button class="btn" id="reset-progress">${G.icon("refresh")} Reset progress</button></section>
      <section class="card profile-hero">
        <div class="profile-avatar">DK</div>
        <div class="profile-copy"><span class="badge badge-primary">${G.icon("graduation")} MCA · Semester I</span><h2 class="mt-16">Drishti Kumari</h2><p>Manav Rachna University · Roll Number 26MCAP101N035</p><div class="chip-row"><span class="chip">${G.icon("target")} NSQF Level 1–3</span><span class="chip">${G.icon("sparkles")} Generative AI</span><span class="chip">${G.icon("check")} ${completed}/5 activities complete</span></div></div>
      </section>
      <div class="grid-2 mt-24">
        <section class="card"><div class="card-header"><div><h2>Syllabus activity checklist</h2><p>Completion is saved locally in this browser.</p></div><span class="badge badge-primary">${Math.round(completed / 5 * 100)}%</span></div><div class="progress-checklist">${checklist()}</div></section>
        <div class="stack">
          <section class="card"><div class="card-header"><div><h2>Academic details</h2></div>${G.icon("user")}</div><dl class="detail-list"><div><dt>Student name</dt><dd>Drishti Kumari</dd></div><div><dt>Roll number</dt><dd>26MCAP101N035</dd></div><div><dt>Course</dt><dd>MCA — 1st Semester</dd></div><div><dt>University</dt><dd>Manav Rachna</dd></div><div><dt>Project level</dt><dd>NSQF Beginner Level 1–3</dd></div><div><dt>Project domain</dt><dd>Generative AI & LLM Applications</dd></div></dl></section>
          <section class="card card-body"><h3>Workspace preferences</h3><p class="muted text-small">Choose the appearance that is most comfortable for your study sessions.</p><button class="btn btn-soft" id="profile-theme-toggle">${G.icon("moon")} Toggle light / dark mode</button><div class="divider"></div><p class="muted text-xs mb-0">Progress and chat history are stored in your browser. Document embeddings are stored in the project's SQLite database.</p></section>
          <button class="btn btn-primary btn-block" data-view="project">${G.icon("book")} Open project information</button>
        </div>
      </div>`;
  }

  function projectRender() {
    const providers = G.state.status?.providers || [];
    const liveCount = providers.filter((provider) => provider.configured).length;
    return `
      <section class="project-cover">
        <span class="eyebrow">MCA mini project · NSQF Level 1–3</span>
        <h2>GenAI Hub — Smart AI Learning & Assistant Platform</h2>
        <p>A beginner-friendly platform for exploring generative AI tools, prompt engineering, structured generation, vector search, and conversational assistance.</p>
        <div class="cover-meta"><div><span>Developed by</span><strong>Drishti Kumari</strong></div><div><span>Roll number</span><strong>26MCAP101N035</strong></div><div><span>Course</span><strong>MCA · Semester I</strong></div><div><span>University</span><strong>Manav Rachna</strong></div></div>
      </section>

      <div class="stats-grid">
        <article class="card stat-card"><div class="stat-icon">${G.icon("layers")}</div><div><strong>5</strong><span>Syllabus modules</span></div></article>
        <article class="card stat-card"><div class="stat-icon blue">${G.icon("code")}</div><div><strong>7</strong><span>Frontend JS modules</span></div></article>
        <article class="card stat-card"><div class="stat-icon teal">${G.icon("sparkles")}</div><div><strong>${liveCount}</strong><span>Live AI providers</span></div></article>
        <article class="card stat-card"><div class="stat-icon orange">${G.icon("shield")}</div><div><strong>100%</strong><span>Server-side API keys</span></div></article>
      </div>

      <div class="grid-2">
        <section class="card"><div class="card-header"><div><h2>System architecture</h2><p>A modular monolith with a REST API and static SPA.</p></div></div><div class="architecture-flow"><div class="arch-node">${G.icon("grid")}Browser SPA</div><span class="arch-arrow">→</span><div class="arch-node">${G.icon("layers")}Flask API</div><span class="arch-arrow">→</span><div class="arch-node">${G.icon("sparkles")}AI / local services</div></div><div class="card-body pt-0"><div class="notice">${G.icon("shield")}<p>The browser communicates through Fetch API calls. Provider keys are read from backend environment variables and never exposed to JavaScript.</p></div></div></section>
        <section class="card"><div class="card-header"><div><h2>Technology stack</h2></div></div><dl class="detail-list"><div><dt>Frontend</dt><dd>HTML5 · CSS3 · JavaScript ES6+</dd></div><div><dt>Backend</dt><dd>Python · Flask · REST API</dd></div><div><dt>AI providers</dt><dd>Gemini · OpenAI · Anthropic</dd></div><div><dt>Embeddings</dt><dd>Sentence Transformers · MiniLM</dd></div><div><dt>Similarity</dt><dd>Scikit-learn cosine similarity</dd></div><div><dt>Storage</dt><dd>SQLite · JSON · LocalStorage</dd></div></dl></section>
      </div>

      <section class="card mt-24"><div class="card-header"><div><h2>Syllabus mapping</h2><p>Every beginner-level practical activity has a dedicated working module.</p></div></div><div class="card-body" style="overflow-x:auto"><table class="syllabus-table"><thead><tr><th>Activity</th><th>Project module</th><th>Demonstration outcome</th></tr></thead><tbody>${MODULES.map((module, index) => `<tr><td>0${index + 1}</td><td><strong>${module.name}</strong></td><td>${module.activity}</td></tr>`).join("")}</tbody></table></div></section>

      <div class="grid-2 mt-24">
        <section class="card"><div class="card-header"><div><h2>AI connection status</h2><p>Live keys are configured on the server only.</p></div></div><div class="card-body stack">${providers.length ? providers.map((provider) => `<div class="row-between"><div class="row"><span class="provider-logo ${provider.accent}">${provider.name.slice(0, 1)}</span><div><strong class="text-small">${G.escapeHtml(provider.name)}</strong><div class="muted text-xs">${G.escapeHtml(provider.model)}</div></div></div><span class="badge ${provider.configured ? "badge-live" : "badge-demo"}">${provider.configured ? "Connected" : provider.sample_only ? "Sample only" : "Not configured"}</span></div>`).join("") : `<p class="muted">Connection status is loading. Refresh the page if needed.</p>`}</div></section>
        <section class="card"><div class="card-header"><div><h2>Academic documentation</h2><p>Report, API reference, testing, and viva preparation.</p></div></div><div class="doc-links">${[
          ["project-report.md", "Complete project report"],
          ["architecture.md", "System architecture"],
          ["api.md", "REST API reference"],
          ["testing.md", "Testing and results"],
          ["viva.md", "Viva preparation guide"],
        ].map(([file, label]) => `<a class="doc-link" href="/docs/${file}" target="_blank" rel="noopener">${G.icon("file")}<span>${label}</span>${G.icon("arrow")}</a>`).join("")}</div></section>
      </div>`;
  }

  function profileInit() {
    document.querySelectorAll("[data-progress]").forEach((checkbox) => checkbox.addEventListener("change", (event) => {
      const module = event.target.dataset.progress;
      G.setProgress(module, event.target.checked ? "completed" : "not_started");
      G.toast(event.target.checked ? "Activity marked complete." : "Activity marked pending.", "info");
      G.navigate("profile", false);
    }));
    document.getElementById("reset-progress").addEventListener("click", () => {
      if (!window.confirm("Reset all five activity progress records?")) return;
      Object.keys(G.state.progress).forEach((key) => delete G.state.progress[key]);
      G.writeStorage(G.storage.progress, G.state.progress);
      G.navigate("profile", false);
      G.toast("Learning progress reset.", "info");
    });
    document.getElementById("profile-theme-toggle").addEventListener("click", () => document.getElementById("theme-toggle").click());
  }

  function projectInit() {
    // Content is static; this hook is intentionally available for future analytics.
  }

  window.GenAIHubModules.profile = { render: profileRender, init: profileInit };
  window.GenAIHubModules.project = { render: projectRender, init: projectInit };
})();
