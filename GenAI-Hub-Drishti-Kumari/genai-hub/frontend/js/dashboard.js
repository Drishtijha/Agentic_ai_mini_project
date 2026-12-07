/* Dashboard: learning progress, quick access, charts, and student summary. */
(() => {
  "use strict";
  const G = window.GenAIHub;

  const MODULES = [
    { id: "explorer", name: "AI Tool Explorer", description: "Compare generative AI tools with one prompt", icon: "compass", color: "" },
    { id: "prompt-lab", name: "Prompt Engineering Lab", description: "Test zero-shot, one-shot, and few-shot prompting", icon: "flask", color: "blue" },
    { id: "structured", name: "Structured Output", description: "Generate tables, JSON, and summaries", icon: "table", color: "orange" },
    { id: "embeddings", name: "Semantic Search", description: "Explore embeddings and cosine similarity", icon: "vector", color: "teal" },
    { id: "chatbot", name: "AI FAQ Chatbot", description: "Ask questions about GenAI and the project", icon: "chat", color: "" },
  ];

  function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }

  function statusLabel(status) {
    return { completed: "Completed", in_progress: "In progress", not_started: "Not started" }[status] || "Not started";
  }

  function moduleRow(module) {
    const status = G.getProgress(module.id);
    const width = status === "completed" ? 100 : status === "in_progress" ? 50 : 0;
    return `
      <div class="module-row">
        <div class="module-icon ${module.color}">${G.icon(module.icon)}</div>
        <div class="module-info"><strong>${module.name}</strong><p>${module.description}</p><div class="module-progress"><span style="width:${width}%"></span></div></div>
        <span class="module-status ${status}">${statusLabel(status)}</span>
        <button class="icon-button" data-view="${module.id}" aria-label="Open ${module.name}">${G.icon("arrow")}</button>
      </div>`;
  }

  function weeklyActivity() {
    const days = [];
    const counts = {};
    G.state.activities.forEach((item) => {
      const key = new Date(item.time).toDateString();
      counts[key] = (counts[key] || 0) + 1;
    });
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      days.push({ label: date.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 2), count: counts[date.toDateString()] || 0 });
    }
    const max = Math.max(...days.map((day) => day.count), 1);
    return days.map((day) => `
      <div class="chart-column" title="${day.count} activity${day.count === 1 ? "" : "ies"}">
        ${day.count ? `<span class="chart-value">${day.count}</span>` : ""}
        <div class="chart-bar ${day.count ? "" : "zero"}" style="height:${day.count ? Math.max(12, (day.count / max) * 100) : 3}%"></div>
        <span>${day.label}</span>
      </div>`).join("");
  }

  function recentActivities() {
    if (!G.state.activities.length) {
      return `<div class="empty-state" style="margin:8px 21px 21px;padding:25px 15px"><div class="empty-icon">${G.icon("activity")}</div><h3>Your activity starts here</h3><p>Run a prompt, compare tools, or search documents. Your recent work will appear here.</p></div>`;
    }
    return `<div class="activity-list">${G.state.activities.slice(0, 5).map((item) => {
      const module = MODULES.find((entry) => entry.id === item.module);
      return `<div class="activity-item"><div class="module-icon ${module?.color || ""}">${G.icon(module?.icon || "activity")}</div><div><strong>${G.escapeHtml(item.title)}</strong><span>${G.escapeHtml(module?.name || "Workspace")} · ${G.relativeTime(item.time)}</span></div></div>`;
    }).join("")}</div>`;
  }

  function render() {
    const completed = G.completedCount();
    const percent = Math.round((completed / 5) * 100);
    const connected = G.state.status?.providers?.filter((provider) => provider.configured).length || 0;
    const inProgress = Object.values(G.state.progress).filter((status) => status === "in_progress").length;
    return `
      <section class="hero-card">
        <div class="hero-content">
          <span class="hero-tag">${G.icon("sparkles")} Your Generative AI journey starts here</span>
          <h2>${greeting()}, <span>Drishti.</span></h2>
          <p>Explore how intelligent systems understand, generate, and retrieve information. Complete five hands-on activities for your NSQF Level 1–3 mini project.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" data-view="${completed ? "prompt-lab" : "explorer"}">${completed ? "Continue learning" : "Start exploring"} ${G.icon("arrow")}</button>
            <button class="btn" data-view="project">${G.icon("book")} View project</button>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="orbit"></div><div class="orbit"></div><div class="orbit"></div>
          <div class="hero-core">${G.icon("sparkles")}</div>
          <div class="float-node one">${G.icon("code")}</div><div class="float-node two">${G.icon("vector")}</div><div class="float-node three">${G.icon("chat")}</div>
        </div>
      </section>

      <section class="stats-grid" aria-label="Learning statistics">
        <article class="card stat-card"><div class="stat-icon">${G.icon("layers")}</div><div><strong>5</strong><span>AI learning modules</span><small>All syllabus activities</small></div></article>
        <article class="card stat-card"><div class="stat-icon blue">${G.icon("check")}</div><div><strong id="stat-completed">${completed}<span style="display:inline;font-size:13px;color:var(--muted)"> / 5</span></strong><span>Activities completed</span><small>${inProgress ? `${inProgress} currently in progress` : "Track your practical progress"}</small></div></article>
        <article class="card stat-card"><div class="stat-icon teal">${G.icon("sparkles")}</div><div><strong id="stat-providers">${connected}</strong><span>Connected AI providers</span><small id="stat-provider-note">${connected ? "Live model access ready" : "Demo mode available"}</small></div></article>
        <article class="card stat-card"><div class="stat-icon orange">${G.icon("file")}</div><div><strong id="stat-documents">—</strong><span>Saved documents</span><small>Local embedding collection</small></div></article>
      </section>

      <div class="dashboard-grid">
        <div class="stack">
          <section class="card">
            <div class="card-header"><div><h2>Your learning path</h2><p>Five practical workspaces mapped to the NSQF syllabus.</p></div><span class="badge badge-primary">${percent}% complete</span></div>
            <div class="module-list">${MODULES.map(moduleRow).join("")}</div>
          </section>
          <section class="card">
            <div class="card-header"><div><h2>Weekly activity</h2><p>Your actions in GenAI Hub over the last seven days.</p></div>${G.icon("activity", "muted")}</div>
            <div class="card-body"><div class="activity-chart">${weeklyActivity()}</div></div>
          </section>
        </div>
        <div class="stack dashboard-side">
          <section class="card">
            <div class="card-header"><div><h2>Project progress</h2><p>Practical activity completion.</p></div></div>
            <div class="progress-overview">
              <div class="donut" style="--progress:${percent * 3.6}deg"><div class="donut-content"><strong>${percent}%</strong><span>completed</span></div></div>
              <div class="progress-copy"><h3>${completed === 5 ? "Excellent work!" : completed ? "Keep going!" : "Ready to begin"}</h3><p>${completed === 5 ? "You have completed all five activities." : `${5 - completed} activities remaining. Open any module and run your first experiment.`}</p><button class="btn btn-soft btn-sm" data-view="profile">View checklist ${G.icon("arrow")}</button></div>
            </div>
          </section>
          <section class="card">
            <div class="student-mini"><div class="avatar-button">DK<span></span></div><div><strong>Drishti Kumari</strong><p>26MCAP101N035 · MCA I Semester</p></div></div>
            <dl class="detail-list"><div><dt>University</dt><dd>Manav Rachna</dd></div><div><dt>Project level</dt><dd>NSQF Level 1–3</dd></div><div><dt>Domain</dt><dd>Generative AI</dd></div></dl>
          </section>
          <section class="card">
            <div class="card-header"><div><h2>Recent activity</h2><p>Your latest learning actions.</p></div></div>
            ${recentActivities()}
          </section>
        </div>
      </div>`;
  }

  async function init() {
    try {
      const response = await G.apiRequest("/api/embeddings/documents");
      const element = document.getElementById("stat-documents");
      if (element) element.textContent = response.data.documents.length;
    } catch {
      const element = document.getElementById("stat-documents");
      if (element) element.textContent = "0";
    }
    const updateProviders = () => {
      const count = G.state.status?.providers?.filter((provider) => provider.configured).length || 0;
      const element = document.getElementById("stat-providers");
      const note = document.getElementById("stat-provider-note");
      if (element) element.textContent = count;
      if (note) note.textContent = count ? "Live model access ready" : "Demo mode available";
    };
    window.addEventListener("genai:status", updateProviders, { once: true });
  }

  window.GenAIHubModules.dashboard = { render, init };
})();
