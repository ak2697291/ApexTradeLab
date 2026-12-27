// Agentic Parallel AI Trading Mentor (Live Web Knowledge + Academy Context + Parallel Mentor/Risk Coach Agents)
window.TA_AI = (function () {
  const HIST_KEY = 'apex_tradelab_ai_history_v1';
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch { history = []; }
  let busy = false;
  let activeMode = 'deep'; // 'deep' | 'quick' | 'code'
  let statusInfo = { configured: false, deployment: 'gpt-5-chat-himanshuL', agentic: true, webSearch: true };
  let drawerEl = null, msgEl = null, inputEl = null, subEl = null;

  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(-20))); } catch { /* ignore */ }
    if (window.TA_SUPABASE && typeof TA_SUPABASE.scheduleAutoPush === 'function') {
      TA_SUPABASE.scheduleAutoPush();
    }
  }

  function escapeHTML(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Lightweight fallback markdown renderer for legacy plain-text messages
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
    text = text.replace(/(?:^|\n)([-*•]\s+.+(?:\n[-*•]\s+.+)*)/g, match => {
      const items = match.trim().split('\n').map(l => `<li>${l.replace(/^[-*•]\s+/, '')}</li>`).join('');
      return `<ul>${items}</ul>`;
    });
    text = text.replace(/(?:^|\n)(\d+\.\s+.+(?:\n\d+\.\s+.+)*)/g, match => {
      const items = match.trim().split('\n').map(l => `<li>${l.replace(/^\d+\.\s+/, '')}</li>`).join('');
      return `<ol>${items}</ol>`;
    });
    text = text.split(/\n{2,}/).map(p => (p.startsWith('<ul') || p.startsWith('<ol') || p.startsWith('<p ') || p.startsWith('__CB_')) ? p : `<p>${p.replace(/\n/g, '<br/>')}</p>`).join('');
    codeBlocks.forEach((cb, i) => { text = text.replace(`__CB_${i}__`, cb); });
    return text;
  }

  // Local Academy Knowledge Retrieval (instant context grounded in Apex TradeLab data)
  function findAcademyMatches(query) {
    const terms = (query || '').toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(w => w.length > 2);
    if (!terms.length) return [];
    const pool = [];
    (window.TA_CURRICULUM || []).forEach(m => {
      pool.push({ type: 'Module', title: `${m.code}: ${m.title}`, snippet: m.summary || '' });
    });
    (window.TA_STRATEGIES || []).forEach(s => {
      pool.push({ type: 'Strategy', title: s.name, snippet: `${s.category} · WR ${s.stats?.winRate}% · ${s.edgeWhy || ''}` });
    });
    (window.TA_CHART_PATTERNS || []).forEach(p => {
      pool.push({ type: 'Pattern', title: p.name, snippet: `${p.bias} · ${p.stats?.successRate || ''}` });
    });
    (window.TA_CANDLESTICKS || []).forEach(c => {
      pool.push({ type: 'Candle', title: c.name, snippet: `${c.type} · ${c.reversalRate}% reversal` });
    });
    (window.TA_BEGINNER_BOOKS || []).forEach(b => {
      pool.push({ type: 'Book', title: b.title, snippet: `${b.author} — ${b.bestFor || ''}` });
    });
    const scored = pool.map(it => {
      const hay = (it.title + ' ' + it.snippet).toLowerCase();
      let score = 0;
      terms.forEach(t => {
        if (it.title.toLowerCase().includes(t)) score += 3;
        else if (hay.includes(t)) score += 1;
      });
      return { it, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
    return scored.slice(0, 5).map(x => x.it);
  }

  function buildContext(query) {
    const ctx = window.TA_CURRENT_CONTEXT || { view: 'Dashboard', detail: '' };
    const s = window.TA_STORE ? TA_STORE.getSummary() : null;
    const progress = s
      ? `User progress: ${s.lessonsDone}/${s.lessonsTotal} modules completed, ${s.exPassed}/${s.exTotal} quizzes passed (avg ${s.avgQuizPct}%), ${s.booksReadCount} books read, Rank: ${s.rank} (${s.totalXP} XP). Weakest: ${s.weakAreas.slice(0, 3).map(w => `${w.code} (${w.mastery}%)`).join(', ') || 'None'}.`
      : '';
    return {
      view: ctx.view || 'Dashboard',
      detail: ctx.detail || '',
      progress,
      academyMatches: findAcademyMatches(query)
    };
  }

  function safeUrl(u) {
    try {
      const parsed = new URL(u);
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
    } catch { return ''; }
  }

  function renderAgentCard(agentData, msgIdx) {
    const m = agentData.mentor || {};
    const c = agentData.coach || {};
    const sources = Array.isArray(agentData.sources) ? agentData.sources : [];
    const tel = agentData.telemetry || {};
    const sec = tel.totalMs ? `${(tel.totalMs / 1000).toFixed(1)}s` : '';

    const kps = Array.isArray(m.keyPoints) ? m.keyPoints.filter(k => k && (k.label || k.detail)).slice(0, 4) : [];
    const traps = Array.isArray(c.traps) ? c.traps.filter(Boolean).slice(0, 3) : [];
    const followUps = Array.isArray(c.followUps) ? c.followUps.filter(Boolean).slice(0, 3) : [];

    return `<div class="ai-agent-card">
      <div class="ai-telemetry">
        <span class="ai-tel-pill">⚡ Parallel · ${(tel.agents || []).length || 4} Agents</span>
        ${sources.length ? `<span class="ai-tel-pill bull">🌐 ${sources.length} Web Source${sources.length > 1 ? 's' : ''}</span>` : ''}
        ${tel.academyMatchCount ? `<span class="ai-tel-pill">📚 ${tel.academyMatchCount} Lab Match${tel.academyMatchCount > 1 ? 'es' : ''}</span>` : ''}
        ${sec ? `<span>${escapeHTML(sec)}</span>` : ''}
      </div>

      ${m.headline ? `<h3 class="ai-card-headline">${escapeHTML(m.headline)}</h3>` : ''}
      ${m.tldr ? `<div class="ai-card-tldr">${escapeHTML(m.tldr)}</div>` : ''}

      ${m.analogy ? `<div class="ai-block analogy"><div class="ai-block-label">💡 Analogy</div>${escapeHTML(m.analogy)}</div>` : ''}

      ${m.formula ? `<div class="ai-formula">${escapeHTML(m.formula)}</div>` : ''}

      ${kps.length ? `<div class="ai-kp-grid">${kps.map(kp => `
        <div class="ai-kp-item">
          <div class="ai-kp-title">${escapeHTML(kp.label)}</div>
          <div class="ai-kp-detail">${escapeHTML(kp.detail)}</div>
        </div>
      `).join('')}</div>` : ''}

      ${m.workedExample ? `<div class="ai-block example"><div class="ai-block-label">🎯 Worked Example</div><div style="white-space:pre-line;color:var(--text)">${escapeHTML(m.workedExample)}</div></div>` : ''}

      ${c.proInsight ? `<div class="ai-block pro"><div class="ai-block-label">🧠 Pro Edge</div><div style="color:var(--text)">${escapeHTML(c.proInsight)}${c.webNote ? ` <span style="color:var(--text-muted)">(${escapeHTML(c.webNote)})</span>` : ''}</div></div>` : ''}

      ${traps.length ? `<div class="ai-block traps"><div class="ai-block-label">⚠ Avoid These Traps</div><ul>${traps.map(t => `<li>${escapeHTML(t)}</li>`).join('')}</ul></div>` : ''}

      ${c.quiz && c.quiz.q ? `
        <div class="ai-quiz">
          <div class="ai-block-label">❓ Quick Check</div>
          <div class="ai-quiz-q">${escapeHTML(c.quiz.q)}</div>
          <button type="button" class="ai-quiz-btn" data-quiz-toggle="${msgIdx}">Reveal Answer</button>
          <div class="ai-quiz-a hidden" id="ai-quiz-a-${msgIdx}">${escapeHTML(c.quiz.a || '')}</div>
        </div>
      ` : ''}

      ${m.takeaway ? `<div class="ai-takeaway">🏁 <strong>Takeaway:</strong> ${escapeHTML(m.takeaway)}</div>` : ''}

      ${sources.length ? `
        <div class="ai-sources">
          <div class="ai-block-label" style="margin-bottom:0">🌐 Live Web Knowledge Sources</div>
          <div class="ai-source-list">${sources.map(s => {
            const href = safeUrl(s.url);
            if (!href) return '';
            return `<a class="ai-source-chip" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer" title="${escapeHTML(s.snippet || s.title)}">↗ <span>${escapeHTML(s.title)}</span></a>`;
          }).join('')}</div>
        </div>
      ` : ''}

      ${c.nextAction && c.nextAction.view && window.TA_VIEWS && TA_VIEWS[c.nextAction.view] ? `
        <div class="ai-actions-row">
          <button type="button" class="ai-jump-btn" data-ai-nav="${escapeHTML(c.nextAction.view)}">${escapeHTML(c.nextAction.label || 'Open Lab')} →</button>
        </div>
      ` : ''}

      ${followUps.length ? `
        <div class="ai-followups">${followUps.map(f => `<button type="button" class="ai-followup-chip" data-ai-follow="${escapeHTML(f)}">→ ${escapeHTML(f)}</button>`).join('')}</div>
      ` : ''}
    </div>`;
  }

  function renderMessages() {
    if (!msgEl) return;
    if (!history.length) {
      msgEl.innerHTML = `<div class="ai-agent-card">
        <div class="ai-telemetry">
          <span class="ai-tel-pill">⚡ Multi-Agent Parallel Mode</span>
          <span class="ai-tel-pill bull">🌐 Live Web Search Ready</span>
        </div>
        <h3 class="ai-card-headline">Your Agentic Trading Mentor</h3>
        <div class="ai-card-tldr">Every question launches parallel agents — live web knowledge search, Academy context matching, Concept &amp; Math Mentor, and Pro Risk Coach — returned as a crisp, theme-matched briefing card.</div>
        <div class="ai-kp-grid">
          <div class="ai-kp-item"><div class="ai-kp-title">🌐 Live Web Knowledge</div><div class="ai-kp-detail">Pulls verified definitions &amp; references with clickable source links.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🎓 Concept + Math Agent</div><div class="ai-kp-detail">Analogy, exact formula, breakdown cards &amp; concrete ₹/$ example.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🛡 Pro Risk Coach</div><div class="ai-kp-detail">Real-world edge, beginner traps &amp; an instant active-recall quiz.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🧭 One-Click Actions</div><div class="ai-kp-detail">Jump straight to the matching lab or explore smart follow-ups.</div></div>
        </div>
      </div>`;
      return;
    }

    msgEl.innerHTML = history.map((m, idx) => {
      if (m.role === 'user') return `<div class="ai-msg ai-msg-user">${escapeHTML(m.content)}</div>`;
      if (m.agentData) return renderAgentCard(m.agentData, idx);
      return `<div class="ai-msg ai-msg-bot">${renderMD(m.content)}</div>`;
    }).join('');

    if (busy) {
      msgEl.innerHTML += `<div class="ai-pipeline">
        <div class="ai-pipe-head">⚡ Running 4 agents in parallel…</div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot"></span><span>Web Research Agent searching live internet knowledge</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d2"></span><span>Academy Context Agent matching your modules &amp; progress</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d3"></span><span>Concept &amp; Math Mentor drafting structured visual card</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d4"></span><span>Pro Risk Coach checking traps, edge &amp; quiz check</span></div>
      </div>`;
    }

    // Bind dynamic card actions
    msgEl.querySelectorAll('[data-quiz-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ans = document.getElementById(`ai-quiz-a-${btn.dataset.quizToggle}`);
        if (!ans) return;
        const hidden = ans.classList.toggle('hidden');
        btn.textContent = hidden ? 'Reveal Answer' : 'Hide Answer';
      });
    });
    msgEl.querySelectorAll('[data-ai-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.location.hash = `#${btn.dataset.aiNav}`;
        close();
      });
    });
    msgEl.querySelectorAll('[data-ai-follow]').forEach(btn => {
      btn.addEventListener('click', () => send(btn.dataset.aiFollow));
    });

    msgEl.scrollTop = msgEl.scrollHeight;
  }

  async function checkStatus() {
    try {
      const r = await fetch('/api/ai/status');
      if (r.ok) statusInfo = await r.json();
    } catch { statusInfo = { configured: false, deployment: 'offline' }; }
    if (subEl) {
      subEl.textContent = statusInfo.configured
        ? `● Parallel Agents · Live Web Knowledge${statusInfo.deepWeb ? ' (Deep)' : ''}`
        : '● Offline — server required for live AI';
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
    const priorHistory = history.slice(-6).map(h => ({
      role: h.role,
      content: h.agentData ? `${h.agentData.mentor?.headline || ''}: ${h.agentData.mentor?.tldr || ''}` : (h.content || '')
    }));
    history.push({ role: 'user', content: clean });
    saveHistory();
    if (inputEl) inputEl.value = '';
    busy = true;
    renderMessages();

    try {
      const res = await fetch('/api/ai/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          mode: activeMode,
          context: buildContext(clean),
          history: priorHistory
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      history.push({
        role: 'assistant',
        content: (data.mentor && data.mentor.tldr) || (data.mentor && data.mentor.headline) || '',
        agentData: data
      });
      saveHistory();
      if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
    } catch (err) {
      history.push({
        role: 'assistant',
        content: `**Couldn't reach Apex AI:** \`${err.message}\`\n\nPlease make sure the app server is running and try again.`
      });
      saveHistory();
    } finally {
      busy = false;
      renderMessages();
    }
  }

  function init() {
    if (drawerEl) return;
    const fab = document.createElement('button');
    fab.id = 'ai-fab';
    fab.className = 'ai-fab';
    fab.innerHTML = `<span class="ai-fab-dot"></span><span>Ask Apex AI</span>`;
    fab.addEventListener('click', toggle);
    document.body.appendChild(fab);

    drawerEl = document.createElement('aside');
    drawerEl.id = 'ai-drawer';
    drawerEl.className = 'ai-drawer';
    drawerEl.setAttribute('aria-label', 'Apex AI Trading Mentor');
    drawerEl.innerHTML = `
      <div class="ai-header">
        <div>
          <div class="ai-title">⚡ Apex AI · Agentic Mentor</div>
          <div id="ai-status-sub" class="ai-sub">Checking connection…</div>
        </div>
        <div class="row" style="gap:6px">
          <button id="ai-clear" class="btn btn-sm btn-ghost" title="Clear chat">🗑</button>
          <button id="ai-close" class="icon-btn" aria-label="Close AI Mentor">✕</button>
        </div>
      </div>
      <div class="ai-depth-bar">
        <div class="ai-depth-group" role="group" aria-label="Response depth">
          <button type="button" class="ai-depth-btn active" data-mode="deep">⚡ Deep Brief</button>
          <button type="button" class="ai-depth-btn" data-mode="quick">🎯 Quick</button>
          <button type="button" class="ai-depth-btn" data-mode="code">💻 Python</button>
        </div>
        <span class="ai-web-badge">🌐 Live Web KB</span>
      </div>
      <div class="ai-modes">
        <button class="ai-chip" data-ap="I am new to trading. Look at my progress and give me a crisp 3-step roadmap inside Apex TradeLab!">🧭 Start Roadmap</button>
        <button class="ai-chip" data-ap="Explain position sizing with a real ₹10,00,000 example and exact formula">📏 Position Sizing</button>
        <button class="ai-chip" data-ap="Explain the topic on my current screen using a crisp Senior Software Engineer analogy">💻 SWE Analogy</button>
        <button class="ai-chip" data-ap="Explain Implied Volatility Crush before earnings with exact Option Greeks numbers">⚡ IV Crush</button>
      </div>
      <div id="ai-messages" class="ai-messages"></div>
      <form id="ai-form" class="ai-input-bar">
        <input id="ai-input" type="text" placeholder="Ask anything — searches live web + runs 4 agents in parallel…" autocomplete="off" />
        <button type="submit" class="btn btn-primary btn-sm">Ask</button>
      </form>
    `;
    document.body.appendChild(drawerEl);

    msgEl = drawerEl.querySelector('#ai-messages');
    inputEl = drawerEl.querySelector('#ai-input');
    subEl = drawerEl.querySelector('#ai-status-sub');

    drawerEl.querySelector('#ai-close').addEventListener('click', close);
    drawerEl.querySelector('#ai-clear').addEventListener('click', () => { history = []; saveHistory(); renderMessages(); });
    drawerEl.querySelectorAll('[data-mode]').forEach(b => {
      b.addEventListener('click', () => {
        activeMode = b.dataset.mode;
        drawerEl.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('active', x.dataset.mode === activeMode));
      });
    });
    drawerEl.querySelectorAll('[data-ap]').forEach(b => b.addEventListener('click', () => send(b.dataset.ap)));
    drawerEl.querySelector('#ai-form').addEventListener('submit', e => {
      e.preventDefault();
      send(inputEl.value);
    });

    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') { e.preventDefault(); toggle(); }
    });
    checkStatus();
    renderMessages();
  }

  return { init, open, close, toggle, send };
})();
