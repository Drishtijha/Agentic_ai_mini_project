/* Module 5 — FAQ-grounded chatbot with graceful offline behaviour. */
(() => {
  "use strict";
  const G = window.GenAIHub;
  const SUGGESTIONS = [
    "What is prompt engineering?",
    "Explain embeddings simply.",
    "How do I enable live AI?",
    "What are the limitations?",
  ];
  let messages = G.readStorage(G.storage.chat, []);
  let busy = false;

  function welcomeMessage() {
    return {
      role: "assistant",
      content: "Hi Drishti! I'm your GenAI Hub learning assistant. Ask me about prompt engineering, embeddings, the project, setup, or responsible AI. In demo mode I answer from the bundled FAQ knowledge base.",
      source: "local_faq",
      time: new Date().toISOString(),
      sources: [],
      warning: "",
    };
  }

  if (!Array.isArray(messages) || !messages.length) messages = [welcomeMessage()];

  function saveHistory() {
    G.writeStorage(G.storage.chat, messages.slice(-40));
  }

  function messageElement(message) {
    const isUser = message.role === "user";
    const content = isUser
      ? G.escapeHtml(message.content).replaceAll("\n", "<br>")
      : G.renderMarkdown(message.content);
    const time = new Date(message.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    return `
      <div class="message ${isUser ? "user" : "assistant"}">
        <div class="message-avatar">${isUser ? "DK" : G.icon("sparkles")}</div>
        <div>
          <div class="message-bubble">${content}</div>
          <div class="message-meta"><span>${isUser ? "You" : "GenAI Assistant"}</span><span>·</span><span>${time}</span>${!isUser && message.source ? `· ${G.sourceBadge(message.source)}` : ""}</div>
          ${message.sources?.length ? `<div class="message-sources"><strong>Grounded in:</strong> ${message.sources.map((source) => G.escapeHtml(source.question)).join(" · ")}</div>` : ""}
          ${message.warning ? `<div class="message-warning">${G.icon("alert")} ${G.escapeHtml(message.warning)}</div>` : ""}
        </div>
      </div>`;
  }

  function renderMessages() {
    const container = document.getElementById("chat-messages");
    if (!container) return;
    container.innerHTML = messages.map(messageElement).join("");
    if (busy) {
      container.insertAdjacentHTML("beforeend", `<div class="message assistant" id="typing-indicator"><div class="message-avatar">${G.icon("sparkles")}</div><div class="message-bubble typing-bubble" aria-label="Assistant is typing"><span></span><span></span><span></span></div></div>`);
    }
    container.scrollTop = container.scrollHeight;
  }

  function render() {
    return `
      <section class="page-intro">
        <div><span class="eyebrow">Module 05 · Conversational AI</span><h2>A patient guide for every GenAI question.</h2><p>Ask beginner-friendly questions about the syllabus and project. Live mode uses a grounded hosted LLM; demo mode uses the bundled FAQ.</p></div>
        <div class="intro-actions"><button class="btn" id="clear-chat">${G.icon("trash")} Clear chat</button></div>
      </section>

      <div class="chat-layout" id="chat-layout">
        <section class="card chat-card">
          <div class="chat-header"><div class="chat-avatar">${G.icon("sparkles")}<span></span></div><div><strong>GenAI Learning Assistant</strong><small id="chat-mode">Checking connection…</small></div><span class="badge badge-primary">FAQ grounded</span></div>
          <div class="chat-messages" id="chat-messages" role="log" aria-live="polite" aria-label="Chat conversation"></div>
          <div class="chat-suggestions">${SUGGESTIONS.map((question) => `<button class="chip" data-question="${G.escapeHtml(question)}">${G.escapeHtml(question)}</button>`).join("")}</div>
          <form class="chat-form" id="chat-form"><textarea id="chat-input" rows="1" maxlength="2000" required placeholder="Ask about Generative AI…" aria-label="Message the assistant"></textarea><button type="submit" class="chat-send" id="chat-send" aria-label="Send message">${G.icon("send")}</button></form>
        </section>

        <aside class="chat-side stack">
          <section class="card"><div class="card-header"><div><h3>Popular questions</h3><p>From the project FAQ.</p></div>${G.icon("book")}</div><div class="faq-list" id="faq-list"><div class="loading-block" style="padding:20px"><span class="spinner spinner-sm"></span></div></div></section>
          <section class="card card-body"><h3>How this chatbot works</h3><p class="muted text-small">Your question is matched with relevant FAQ entries. If a live provider is configured, those entries become grounding context for the LLM. Otherwise, the best local FAQ answer is returned.</p><div class="divider"></div><div class="row"><span class="badge badge-live">${G.icon("shield")} Private by design</span></div><p class="muted text-xs mt-16 mb-0">Chat history stays in this browser. In live mode, your message and grounding context are sent to the selected AI provider.</p></section>
        </aside>
      </div>`;
  }

  async function sendMessage(text) {
    const question = String(text || "").trim();
    if (!question || busy) return;
    busy = true;
    messages.push({ role: "user", content: question, time: new Date().toISOString() });
    saveHistory();
    renderMessages();
    const input = document.getElementById("chat-input");
    input.value = "";
    input.style.height = "auto";
    document.getElementById("chat-send").disabled = true;

    const history = messages.slice(0, -1).slice(-12).map((item) => ({ role: item.role, content: item.content }));
    try {
      const response = await G.apiRequest("/api/chat", { method: "POST", body: { message: question, provider: "auto", history } });
      messages.push({
        role: "assistant",
        content: response.data.answer,
        source: response.data.source,
        time: new Date().toISOString(),
        sources: response.data.sources || [],
        warning: response.data.warning || "",
      });
      G.recordActivity("chatbot", `Asked “${question.slice(0, 42)}${question.length > 42 ? "…" : ""}”`);
      G.setProgress("chatbot", "completed");
    } catch (error) {
      messages.push({
        role: "assistant",
        content: "I'm having trouble reaching the backend right now. Please make sure Flask is running and try again. You can still explore the other modules in demo mode.",
        source: "error",
        time: new Date().toISOString(),
        sources: [],
        warning: error.message,
      });
      G.toast(error.message, "error");
    } finally {
      busy = false;
      saveHistory();
      renderMessages();
      const send = document.getElementById("chat-send");
      if (send) send.disabled = false;
      const currentInput = document.getElementById("chat-input");
      if (currentInput) currentInput.focus();
    }
  }

  async function loadFaqs() {
    try {
      const response = await G.apiRequest("/api/faqs");
      document.getElementById("faq-list").innerHTML = response.data.faqs.slice(0, 7).map((faq) => `<button class="faq-question" data-question="${G.escapeHtml(faq.question)}"><span>${G.escapeHtml(faq.question)}</span>${G.icon("chevron")}</button>`).join("");
    } catch {
      document.getElementById("faq-list").innerHTML = `<p class="muted text-small">FAQ list unavailable. You can still type a question.</p>`;
    }
  }

  function updateMode() {
    const element = document.getElementById("chat-mode");
    if (!element) return;
    const live = G.state.status?.providers?.some((provider) => provider.configured);
    element.textContent = live ? "Live AI connected · FAQ-grounded answers" : "Demo mode · bundled FAQ knowledge base";
  }

  async function init() {
    renderMessages();
    updateMode();
    window.addEventListener("genai:status", updateMode, { once: true });
    if (!G.state.status) G.refreshStatus();
    loadFaqs();

    document.getElementById("chat-form").addEventListener("submit", (event) => {
      event.preventDefault();
      sendMessage(document.getElementById("chat-input").value);
    });
    document.getElementById("chat-input").addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage(event.target.value);
      }
    });
    document.getElementById("chat-input").addEventListener("input", (event) => {
      event.target.style.height = "auto";
      event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
    });
    document.getElementById("clear-chat").addEventListener("click", () => {
      if (busy) return G.toast("Wait for the current answer before clearing the chat.", "info");
      messages = [welcomeMessage()];
      saveHistory();
      renderMessages();
      G.toast("Chat history cleared.", "info");
    });
    document.getElementById("chat-layout").addEventListener("click", (event) => {
      const button = event.target.closest("[data-question]");
      if (button) sendMessage(button.dataset.question);
    });
  }

  window.GenAIHubModules.chatbot = { render, init };
})();
