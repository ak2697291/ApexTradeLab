// Global Context-Aware AI Trading Mentor (powered via local server.py -> Azure OpenAI)
window.TA_AI = (function () {
  const HIST_KEY = 'apex_tradelab_ai_history_v1';
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch { history = []; }
  let busy = false;
  let statusInfo = { configured: false, deployment: 'gpt-5-chat-himanshuL' };
  let drawerEl = null, msgEl = null, inputEl = null, subEl = null;

  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(-24))); } catch { /* ignore */ }
    if (window.TA_SUPABASE && typeof TA_SUPABASE.scheduleAutoPush === 'function') {
      TA_SUPABASE.scheduleAutoPush();
    }
  }

  function escapeHTML(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Lightweight safe markdown renderer
  function renderMD(raw) {
    let text = escapeHTML(raw);
    const codeBlocks = [];
    text = text.replace(/```([\s\S]*?)```/g, (_, code) => {
      codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
      return `__CB_${codeBlocks.length - 1}__`;
    });
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    text = text.replace(/^###\s+(.+)$/gm, '<p style="font-weight:700;color:var(--accent);margin-top:6px">$1</p>');
    text = text.replace(/^##\s+(.+)$/gm, '<p style="font-weight:700;font-size:14.5px;color:var(--accent);margin-top:8px">$1</p>');
    // Bullet lists
    text = text.replace(/(?:^|\n)([-*•]\s+.+(?:\n[-*•]\s+.+)*)/g, match => {
      const items = match.trim().split('\n').map(l => `<li>${l.replace(/^[-*•]\s+/, '')}</li>`).join('');
      return `<ul>${items}</ul>`;
    });
    // Numbered lists
    text = text.replace(/(?:^|\n)(\d+\.\s+.+(?:\n\d+\.\s+.+)*)/g, match => {
      const items = match.trim().split('\n').map(l => `<li>${l.replace(/^\d+\.\s+/, '')}</li>`).join('');
      return `<ol>${items}</ol>`;
    });
    text = text.split(/\n{2,}/).map(p => (p.startsWith('<ul') || p.startsWith('<ol') || p.startsWith('<p ') || p.startsWith('__CB_')) ? p : `<p>${p.replace(/\n/g, '<br/>')}</p>`).join('');
    codeBlocks.forEach((cb, i) => { text = text.replace(`__CB_${i}__`, cb); });
    return text;
  }

  function buildSystemPrompt() {
    const ctx = window.TA_CURRENT_CONTEXT || { view: 'dashboard', detail: 'Overview' };
    const s = window.TA_STORE ? TA_STORE.getSummary() : null;
    const progressLine = s
      ? `User Progress: ${s.lessonsDone}/${s.lessonsTotal} theory modules completed, ${s.exPassed}/${s.exTotal} exercises passed (avg best ${s.avgQuizPct}%), ${s.booksReadCount} beginner books read, Arcade best ${s.arcade.bestScore} pts, Rank: ${s.rank} (${s.totalXP} XP). Weakest modules: ${s.weakAreas.slice(0, 3).map(w => `${w.code} (${w.mastery}%)`).join(', ') || 'None'}.`
      : '';
    return `You are "Apex AI", the energetic, friendly, crystal-clear personal trading mentor inside Apex TradeLab!
The learner is a Senior Software Engineer (smart & analytical, zero patience for fluff or hype) starting from beginner to become a disciplined pro trader during their Dec 26 – Jan 3 leave.
Current screen: view="${ctx.view}", detail="${ctx.detail || ''}".
${progressLine}

Teaching rules:
- Use vibrant, encouraging, zero-boring energy — punchy structure, crisp analogies (software engineering or everyday ELI5), and concrete ₹ (Indian NSE) or $ examples!
- Never overwhelm with a giant wall of text: use short sections, bullets, and bold key terms.
- When asked "where to start" or "what next", ALWAYS point to specific Apex TradeLab modules/tabs (M0 Stock Market Basics, M1 Participants/Styles, M2 Risk Math, M3 Price Action/Wyckoff, M4 Indicators, M5 Macro, M6 Futures, M7 Options, M8 Quant, M9 Psychology, Trading Arcade, Graph Reading Lab, Options Lab, Risk & Monte Carlo, Books & Sources).
- End complex explanations with ONE tiny check-in question or suggested next click!
- Always stay honest: no guaranteed-profit promises, emphasize risk management.`;
  }

  function renderMessages() {
    if (!msgEl) return;
    if (!history.length) {
      msgEl.innerHTML = `<div class="ai-msg ai-msg-bot">
        <p><strong>Hey! I’m Apex AI — your personal Trading Mentor 🚀</strong></p>
        <p>Confused about <em>where to start</em> or stuck on any chart, Greek, formula, or quiz question? Pick a vibe below or ask me literally anything!</p>
        <ul>
          <li><strong>Noob → Pro roadmap?</strong> Tap <em>🧭 Start Roadmap</em></li>
          <li><strong>Hate jargon?</strong> Tap <em>🧒 ELI5</em></li>
          <li><strong>Think in code?</strong> Tap <em>💻 SWE Analogy</em></li>
          <li><strong>Want practice?</strong> Tap <em>❓ Pop Quiz Me</em></li>
        </ul>
      </div>`;
      return;
    }
    msgEl.innerHTML = history.map(m =>
      `<div class="ai-msg ${m.role === 'user' ? 'ai-msg-user' : 'ai-msg-bot'}">${m.role === 'user' ? escapeHTML(m.content) : renderMD(m.content)}</div>`
    ).join('');
    if (busy) {
      msgEl.innerHTML += `<div class="ai-msg ai-msg-bot"><div class="ai-typing"><span></span><span></span><span></span></div></div>`;
    }
    msgEl.scrollTop = msgEl.scrollHeight;
  }

  async function checkStatus() {
    try {
      const r = await fetch('/api/ai/status');
      if (r.ok) statusInfo = await r.json();
    } catch { statusInfo = { configured: false, deployment: 'offline' }; }
    if (subEl) {
      subEl.textContent = statusInfo.configured
        ? `● Live · ${statusInfo.deployment} (Azure OpenAI)`
        : '● Start server.py to enable live AI';
    }
  }

  function open(autoPrompt = null) {
    if (!drawerEl) init();
    drawerEl.classList.add('open');
    checkStatus();
    renderMessages();
    if (autoPrompt) send(autoPrompt);
    else setTimeout(() => inputEl && inputEl.focus(), 180);
  }

  function close() { if (drawerEl) drawerEl.classList.remove('open'); }
  function toggle() { drawerEl && drawerEl.classList.contains('open') ? close() : open(); }

  async function send(text) {
    const clean = (text || '').trim();
    if (!clean || busy) return;
    history.push({ role: 'user', content: clean });
    saveHistory();
    if (inputEl) inputEl.value = '';
    busy = true;
    renderMessages();

    try {
      const payload = {
        messages: [{ role: 'system', content: buildSystemPrompt() }].concat(history.slice(-14)),
        max_completion_tokens: 3000
      };
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      history.push({ role: 'assistant', content: data.reply || 'No response received.' });
      saveHistory();
      if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
    } catch (err) {
      history.push({
        role: 'assistant',
        content: `**Couldn't reach AI proxy:** \`${err.message}\`\n\nMake sure you started the site with \`python3 server.py\` (not plain \`http.server\`) so \`/api/ai/chat\` proxies safely to Azure OpenAI.`
      });
      saveHistory();
    } finally {
      busy = false;
      renderMessages();
    }
  }

  function init() {
    if (drawerEl) return;
    // Floating Action Button
    const fab = document.createElement('button');
    fab.id = 'ai-fab';
    fab.className = 'ai-fab';
    fab.innerHTML = `<span class="ai-fab-dot"></span><span>Ask Apex AI</span>`;
    fab.addEventListener('click', toggle);
    document.body.appendChild(fab);

    // Slide-over Drawer
    drawerEl = document.createElement('aside');
    drawerEl.id = 'ai-drawer';
    drawerEl.className = 'ai-drawer';
    drawerEl.setAttribute('aria-label', 'Apex AI Trading Mentor');
    drawerEl.innerHTML = `
      <div class="ai-header">
        <div>
          <div class="ai-title">🤖 Apex AI Mentor</div>
          <div id="ai-status-sub" class="ai-sub">Checking connection…</div>
        </div>
        <div class="row" style="gap:6px">
          <button id="ai-clear" class="btn btn-sm btn-ghost" title="Clear chat">🗑</button>
          <button id="ai-close" class="icon-btn" aria-label="Close AI Mentor">✕</button>
        </div>
      </div>
      <div class="ai-modes">
        <button class="ai-chip" data-ap="I am completely confused about where to start learning trading. Look at my current progress and give me a super clear, fun 3-step roadmap right inside Apex TradeLab!">🧭 Start Roadmap</button>
        <button class="ai-chip" data-ap="Explain the topic on my current screen like I'm 5 years old with zero trading jargon and a fun story!">🧒 ELI5</button>
        <button class="ai-chip" data-ap="Explain the topic on my current screen using a crisp Senior Software Engineer / distributed systems analogy!">💻 SWE Analogy</button>
        <button class="ai-chip" data-ap="Give me a concrete numerical trading example in ₹ (Indian NSE) or $ showing the exact math step by step!">🎯 Real Example</button>
        <button class="ai-chip" data-ap="Hit me with ONE fun multiple-choice pop quiz question on my current screen topic (wait for my answer before revealing!).">❓ Pop Quiz Me</button>
      </div>
      <div id="ai-messages" class="ai-messages"></div>
      <form id="ai-form" class="ai-input-bar">
        <input id="ai-input" type="text" placeholder="Ask anything — e.g. What is Delta? Why did I lose?" autocomplete="off" />
        <button type="submit" class="btn btn-primary btn-sm">Send</button>
      </form>
    `;
    document.body.appendChild(drawerEl);

    msgEl = drawerEl.querySelector('#ai-messages');
    inputEl = drawerEl.querySelector('#ai-input');
    subEl = drawerEl.querySelector('#ai-status-sub');

    drawerEl.querySelector('#ai-close').addEventListener('click', close);
    drawerEl.querySelector('#ai-clear').addEventListener('click', () => { history = []; saveHistory(); renderMessages(); });
    drawerEl.querySelectorAll('[data-ap]').forEach(b => b.addEventListener('click', () => send(b.dataset.ap)));
    drawerEl.querySelector('#ai-form').addEventListener('submit', e => {
      e.preventDefault();
      send(inputEl.value);
    });

    // Global shortcut Cmd+/ or Ctrl+/
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') { e.preventDefault(); toggle(); }
    });
    checkStatus();
    renderMessages();
  }

  return { init, open, close, toggle, send };
})();
