/* GenAI Hub — shared application shell, API client, and UI helpers. */
(() => {
  "use strict";

  const STORAGE = {
    theme: "genaihub-theme",
    progress: "genaihub-progress",
    activities: "genaihub-activities",
    chat: "genaihub-chat-history",
  };

  const VIEW_META = {
    dashboard: { title: "Dashboard", breadcrumb: "Dashboard" },
    explorer: { title: "AI Tool Explorer", breadcrumb: "AI Tool Explorer" },
    "prompt-lab": { title: "Prompt Engineering Lab", breadcrumb: "Prompt Lab" },
    structured: { title: "Structured Output Generator", breadcrumb: "Structured Output" },
    embeddings: { title: "Embedding & Semantic Search", breadcrumb: "Semantic Search" },
    chatbot: { title: "AI FAQ Chatbot", breadcrumb: "FAQ Chatbot" },
    profile: { title: "Student Profile", breadcrumb: "Student Profile" },
    project: { title: "Project Information", breadcrumb: "Project Information" },
  };

  const MODULE_NAMES = {
    explorer: "AI Tool Explorer",
    "prompt-lab": "Prompt Engineering Lab",
    structured: "Structured Output Generator",
    embeddings: "Embedding & Semantic Search",
    chatbot: "AI FAQ Chatbot",
  };

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The app still works when storage is blocked or full.
    }
  }

  const state = {
    status: null,
    progress: readStorage(STORAGE.progress, {}),
    activities: readStorage(STORAGE.activities, []),
    currentView: "dashboard",
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function icon(name, className = "") {
    return `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${escapeHtml(name)}"></use></svg>`;
  }

  function sourceBadge(source) {
    const config = {
      live_ai: ["Live AI", "live", "sparkles"],
      demo_sample: ["Demo sample · not AI-generated", "demo", "info"],
      local_faq: ["Bundled FAQ · no LLM", "local", "book"],
      local_embeddings: ["Local embeddings", "local", "vector"],
      error: ["Unavailable", "danger", "alert"],
    }[source] || ["Result", "", "check"];
    return `<span class="badge badge-${config[1]}">${icon(config[2])}${config[0]}</span>`;
  }

  function relativeTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "Recently";
    const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  async function apiRequest(endpoint, options = {}) {
    const config = {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      ...options,
    };
    if (config.body && typeof config.body !== "string") {
      config.body = JSON.stringify(config.body);
    }
    let response;
    try {
      response = await fetch(endpoint, config);
    } catch {
      throw new Error("Could not connect to the Flask backend. Make sure the server is running.");
    }
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error("The server returned an unreadable response.");
    }
    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || "The request could not be completed.");
    }
    return payload;
  }

  function toast(message, type = "success") {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const element = document.createElement("div");
    element.className = `toast ${type}`;
    element.setAttribute("role", type === "error" ? "alert" : "status");
    element.innerHTML = `${icon(type === "error" ? "alert" : type === "info" ? "info" : "check")}<div>${escapeHtml(message)}</div><button aria-label="Dismiss notification">${icon("close")}</button>`;
    const remove = () => {
      element.style.opacity = "0";
      element.style.transform = "translateY(8px)";
      setTimeout(() => element.remove(), 180);
    };
    element.querySelector("button").addEventListener("click", remove);
    region.appendChild(element);
    setTimeout(remove, type === "error" ? 6500 : 4200);
  }

  function setButtonLoading(button, loading) {
    if (!button) return;
    if (loading) {
      button.dataset.originalHtml = button.innerHTML;
      button.disabled = true;
      button.classList.add("loading");
      button.setAttribute("aria-busy", "true");
    } else {
      button.disabled = false;
      button.classList.remove("loading");
      button.removeAttribute("aria-busy");
      if (button.dataset.originalHtml) {
        button.innerHTML = button.dataset.originalHtml;
        delete button.dataset.originalHtml;
      }
    }
  }

  function setProgress(module, status) {
    state.progress[module] = status;
    writeStorage(STORAGE.progress, state.progress);
    updateProgressShell();
    window.dispatchEvent(new CustomEvent("genai:progress"));
  }

  function getProgress(module) {
    return state.progress[module] || "not_started";
  }

  function completedCount() {
    return Object.values(state.progress).filter((status) => status === "completed").length;
  }

  function recordActivity(module, title) {
    state.activities.unshift({
      module,
      title,
      time: new Date().toISOString(),
    });
    state.activities = state.activities.slice(0, 30);
    writeStorage(STORAGE.activities, state.activities);
    window.dispatchEvent(new CustomEvent("genai:activity"));
  }

  function updateProgressShell() {
    const count = completedCount();
    const percent = Math.round((count / 5) * 100);
    const bar = document.getElementById("sidebar-progress");
    const label = document.getElementById("sidebar-progress-label");
    if (bar) bar.style.width = `${percent}%`;
    if (label) label.textContent = `${count} of 5 activities completed`;
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const button = document.getElementById("theme-toggle");
    if (button) {
      button.innerHTML = icon(theme === "dark" ? "sun" : "moon");
      button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#111018" : "#f7f5ff";
    try { localStorage.setItem(STORAGE.theme, theme); } catch { /* optional */ }
  }

  function closeNavigation() {
    document.body.classList.remove("nav-open");
    const button = document.getElementById("mobile-menu");
    if (button) button.setAttribute("aria-expanded", "false");
  }

  function navigate(view, updateHash = true) {
    if (!VIEW_META[view]) view = "dashboard";
    state.currentView = view;
    closeNavigation();
    document.querySelectorAll(".nav-item").forEach((item) => {
      const active = item.dataset.view === view;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    document.getElementById("page-title").textContent = VIEW_META[view].title;
    document.getElementById("breadcrumb-current").textContent = VIEW_META[view].breadcrumb;
    document.title = `${VIEW_META[view].title} · GenAI Hub`;
    if (updateHash && location.hash !== `#${view}`) history.pushState(null, "", `#${view}`);

    const main = document.getElementById("main-content");
    const module = window.GenAIHubModules?.[view];
    if (!module?.render) {
      main.innerHTML = `<div class="empty-state"><h3>Workspace not found</h3><p>Return to the dashboard to continue.</p><button class="btn btn-primary" data-view="dashboard">Open dashboard</button></div>`;
      return;
    }
    main.innerHTML = module.render();
    main.classList.remove("view-enter");
    void main.offsetWidth;
    main.classList.add("view-enter");
    if (module.init) module.init();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function providerOptions(selected = "auto") {
    const providers = state.status?.providers || [];
    const options = [`<option value="auto" ${selected === "auto" ? "selected" : ""}>Auto · first configured provider</option>`];
    providers.forEach((provider) => {
      const suffix = provider.configured ? "· connected" : provider.sample_only ? "· sample only" : "· demo if selected";
      options.push(`<option value="${provider.id}" ${selected === provider.id ? "selected" : ""}>${escapeHtml(provider.name)} ${suffix}</option>`);
    });
    return options.join("");
  }

  function renderMarkdown(text) {
    // Escape first: model output is untrusted and must never become raw HTML.
    let safe = escapeHtml(text);
    safe = safe.replace(/```([\s\S]*?)```/g, (_, code) => `<pre>${code.trim()}</pre>`);
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/`(.+?)`/g, "<code>$1</code>");
    safe = safe.replace(/^### (.+)$/gm, "<h4>$1</h4>");
    safe = safe.replace(/^## (.+)$/gm, "<h3>$1</h3>");
    safe = safe.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
    safe = safe.replace(/^\* (.+)$/gm, "<li>$1</li>");
    safe = safe.replace(/(?:<li>[\s\S]*?<\/li>)/g, (list) => `<ul>${list}</ul>`);
    return safe.split(/\n{2,}/).map((block) => {
      if (/^<(h[34]|blockquote|pre|ul)/.test(block.trim())) return block;
      return `<p>${block.replaceAll("\n", "<br>")}</p>`;
    }).join("");
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    toast("Copied to clipboard.");
  }

  function downloadText(filename, text, type = "text/plain") {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function refreshStatus() {
    try {
      const response = await apiRequest("/api/status");
      state.status = response.data;
      const pill = document.getElementById("api-status");
      const text = document.getElementById("api-status-text");
      const live = response.data.mode === "live";
      pill.innerHTML = `<span class="status-dot ${live ? "" : "demo"}"></span><span id="api-status-text">${live ? "Live AI connected" : "Demo mode"}</span>`;
      pill.title = live ? "Live hosted AI provider configured" : "No provider key configured; labelled samples are active";
      window.dispatchEvent(new CustomEvent("genai:status"));
    } catch (error) {
      const pill = document.getElementById("api-status");
      pill.innerHTML = `<span class="status-dot error"></span><span id="api-status-text">Backend offline</span>`;
      pill.title = error.message;
    }
  }

  function bindShell() {
    const savedTheme = readStorage(STORAGE.theme, null);
    const preferredDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    applyTheme(savedTheme || (preferredDark ? "dark" : "light"));

    document.getElementById("theme-toggle").addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });

    const menu = document.getElementById("mobile-menu");
    menu.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      menu.setAttribute("aria-expanded", String(open));
    });
    document.getElementById("sidebar-overlay").addEventListener("click", closeNavigation);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNavigation();
    });

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-view], [data-nav]");
      if (!trigger) return;
      event.preventDefault();
      navigate(trigger.dataset.view || trigger.dataset.nav);
    });

    window.addEventListener("popstate", () => {
      navigate(location.hash.slice(1) || "dashboard", false);
    });
    window.addEventListener("hashchange", () => {
      const view = location.hash.slice(1) || "dashboard";
      if (view !== state.currentView) navigate(view, false);
    });

    updateProgressShell();
    refreshStatus();
  }

  window.GenAIHub = {
    state,
    storage: STORAGE,
    moduleNames: MODULE_NAMES,
    readStorage,
    writeStorage,
    escapeHtml,
    icon,
    sourceBadge,
    relativeTime,
    apiRequest,
    toast,
    setButtonLoading,
    setProgress,
    getProgress,
    completedCount,
    recordActivity,
    providerOptions,
    renderMarkdown,
    copyText,
    downloadText,
    navigate,
    refreshStatus,
  };
  window.GenAIHubModules = {};

  // Deferred module scripts register themselves before DOMContentLoaded.
  // Waiting for that event guarantees every workspace is available.
  document.addEventListener("DOMContentLoaded", () => {
    bindShell();
    navigate(location.hash.slice(1) || "dashboard", false);
  });
})();
