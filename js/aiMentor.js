// Agentic Parallel AI Trading Mentor (Live Web Knowledge + Academy Context + Parallel Mentor/Risk Coach Agents)
window.TA_AI = (function () {
  const HIST_KEY = 'apex_tradelab_ai_history_v1';
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch { history = []; }
  let busy = false;
  let activeMode = 'deep'; // 'deep' | 'quick' | 'code'
  let pendingImage = null; // { dataUrl, name, sizeKB, w, h }
  let sessionImages = {}; // msgIdx -> dataUrl (in-memory only so localStorage stays lean!)
  let statusInfo = { configured: false, deployment: 'gpt-5-chat-himanshuL', agentic: true, webSearch: true, vision: true };
  let drawerEl = null, backdropEl = null, msgEl = null, inputEl = null, subEl = null, attachBarEl = null, fileInputEl = null;

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type || '')) {
        reject(new Error('Please choose a PNG, JPEG, WebP, or GIF image.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Could not decode image.'));
        img.onload = () => {
          const maxEdge = 1280;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxEdge || h > maxEdge) {
            const scale = maxEdge / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          // Keep PNG for crisp chart screenshots under 1.2MB; otherwise use high-quality JPEG
          let dataUrl = canvas.toDataURL('image/png');
          if (dataUrl.length > 1_600_000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.84);
          }
          const sizeKB = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({
            dataUrl,
            name: file.name || 'screenshot.png',
            sizeKB,
            w,
            h
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderAttachmentPreview() {
    if (!attachBarEl) return;
    if (!pendingImage) {
      attachBarEl.classList.add('hidden');
      attachBarEl.innerHTML = '';
      return;
    }
    attachBarEl.classList.remove('hidden');
    attachBarEl.innerHTML = `
      <div class="ai-attach-chip">
        <img src="${pendingImage.dataUrl}" alt="Screenshot preview" />
        <div class="ai-attach-meta">
          <div class="ai-attach-name">${escapeHTML(pendingImage.name)}</div>
          <div class="ai-attach-size">${pendingImage.w}×${pendingImage.h} · ${pendingImage.sizeKB} KB · Ready for Vision analysis</div>
        </div>
        <button type="button" id="ai-attach-rm" class="ai-attach-rm" aria-label="Remove screenshot">✕</button>
      </div>
    `;
    attachBarEl.querySelector('#ai-attach-rm').addEventListener('click', () => {
      pendingImage = null;
      if (fileInputEl) fileInputEl.value = '';
      renderAttachmentPreview();
    });
  }

  async function handleImageFile(file) {
    try {
      const img = await compressImageFile(file);
      pendingImage = img;
      renderAttachmentPreview();
      if (inputEl) inputEl.focus();
      if (window.TA_TOAST) TA_TOAST('Screenshot attached! Press Ask to analyze.');
    } catch (err) {
      if (window.TA_TOAST) TA_TOAST(err.message || 'Could not attach image.');
    }
  }

  function openLightbox(src, title) {
    let modal = document.getElementById('ai-vis-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ai-vis-modal';
      modal.className = 'ai-vis-modal hidden';
      modal.innerHTML = `<div class="ai-vis-modal-box">
        <div class="row-between" style="margin-bottom:10px">
          <strong id="ai-vis-m-title" style="font-family:var(--font-display);font-size:17px"></strong>
          <button type="button" id="ai-vis-m-close" class="icon-btn" aria-label="Close">✕</button>
        </div>
        <div id="ai-vis-m-body" class="ai-visual-body"></div>
        <div id="ai-vis-m-cap" class="ai-visual-cap"></div>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
      modal.querySelector('#ai-vis-m-close').addEventListener('click', () => modal.classList.add('hidden'));
    }
    modal.querySelector('#ai-vis-m-title').textContent = title || 'Uploaded Screenshot';
    modal.querySelector('#ai-vis-m-body').innerHTML = `<img src="${src}" alt="Screenshot" style="max-width:100%;height:auto;border-radius:12px;display:block;margin:0 auto" />`;
    modal.querySelector('#ai-vis-m-cap').textContent = '';
    modal.classList.remove('hidden');
  }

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
        if (t.length <= 2) return;
        if (it.title.toLowerCase().includes(t)) score += 3;
        else if (new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(hay)) score += 1;
      });
      return { it, score };
    }).filter(x => x.score >= 3).sort((a, b) => b.score - a.score);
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
    const visualHtml = (agentData.visual && window.TA_AI_VISUALS)
      ? TA_AI_VISUALS.render(agentData.visual, `${msgIdx}-${Math.floor(Math.random() * 999)}`)
      : '';

    const lq = agentData.liveQuote;
    const lqPill = lq && lq.price != null
      ? `<span class="ai-tel-pill ${lq.changePct >= 0 ? 'bull' : ''}">💹 ${escapeHTML(lq.symbol)} ${escapeHTML(lq.currency)} ${lq.price} (${lq.changePct >= 0 ? '+' : ''}${lq.changePct}%)</span>`
      : '';

    return `<div class="ai-agent-card">
      <div class="ai-telemetry">
        <span class="ai-tel-pill">⚡ Parallel · ${(tel.agents || []).length || 6} Agents</span>
        ${lqPill}
        ${tel.hasImage ? `<span class="ai-tel-pill">📷 Vision Analyzed</span>` : ''}
        ${visualHtml ? `<span class="ai-tel-pill">🎨 Live Visual</span>` : ''}
        ${sources.length ? `<span class="ai-tel-pill bull">🌐 ${sources.length} Source${sources.length > 1 ? 's' : ''}${tel.pagesRead ? ` · ${tel.pagesRead} Read` : ''}</span>` : ''}
        ${tel.academyMatchCount ? `<span class="ai-tel-pill">📚 ${tel.academyMatchCount} Lab Match${tel.academyMatchCount > 1 ? 'es' : ''}</span>` : ''}
        ${sec ? `<span>${escapeHTML(sec)}</span>` : ''}
      </div>

      ${m.headline ? `<h3 class="ai-card-headline">${escapeHTML(m.headline)}</h3>` : ''}
      ${m.tldr ? `<div class="ai-card-tldr">${escapeHTML(m.tldr)}</div>` : ''}

      ${visualHtml}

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
          <span class="ai-tel-pill">⚡ 5-Agent Parallel Mode</span>
          <span class="ai-tel-pill">📷 Screenshot Vision</span>
          <span class="ai-tel-pill">🎨 Live Code Diagrams</span>
          <span class="ai-tel-pill bull">🌐 Live Web Search</span>
        </div>
        <h3 class="ai-card-headline">Your Visual Agentic Mentor</h3>
        <div class="ai-card-tldr">Ask anything — or <strong>paste (⌘V / Ctrl+V), drag-drop, or attach a chart screenshot</strong>! Parallel agents inspect your image, search live web knowledge, critique risks, and build interactive diagrams.</div>
        <div class="ai-kp-grid">
          <div class="ai-kp-item"><div class="ai-kp-title">📷 Screenshot Analysis</div><div class="ai-kp-detail">Drop or paste TradingView charts, option chains, or broker P&amp;L.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🎨 Live Diagrams</div><div class="ai-kp-detail">Candles, payoff curves, risk gauges, flow charts &amp; custom SVG art.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🌐 Live Web Knowledge</div><div class="ai-kp-detail">Verified references with clickable source citations.</div></div>
          <div class="ai-kp-item"><div class="ai-kp-title">🛡 Pro Risk Coach</div><div class="ai-kp-detail">Real edge, visible traps, quiz check &amp; one-click lab shortcuts.</div></div>
        </div>
      </div>`;
      return;
    }

    msgEl.innerHTML = history.map((m, idx) => {
      if (m.role === 'user') {
        const liveSrc = sessionImages[m.msgKey] || '';
        const imgHtml = liveSrc
          ? `<img class="ai-msg-img" src="${liveSrc}" data-zoom-img="${escapeHTML(m.msgKey)}" alt="${escapeHTML((m.imageMeta && m.imageMeta.name) || 'Screenshot')}" title="Click to enlarge" />`
          : (m.imageMeta ? `<div class="ai-msg-img-note">📷 ${escapeHTML(m.imageMeta.name || 'Screenshot')} (${m.imageMeta.sizeKB || '?'} KB)</div>` : '');
        return `<div class="ai-msg ai-msg-user">${imgHtml}${m.content ? `<div>${escapeHTML(m.content)}</div>` : ''}</div>`;
      }
      if (m.agentData) return renderAgentCard(m.agentData, idx);
      return `<div class="ai-msg ai-msg-bot">${renderMD(m.content)}</div>`;
    }).join('');

    if (busy) {
      msgEl.innerHTML += `<div class="ai-pipeline">
        <div class="ai-pipe-head">⚡ Running agents in parallel…</div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot"></span><span>Web Research Agent searching live internet knowledge</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d2"></span><span>Academy Context Agent matching your modules &amp; progress</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d3"></span><span>Concept &amp; Math Mentor analyzing ${pendingImage || busy === 'vision' ? 'screenshot & drafting card' : 'structured card'}</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot d4"></span><span>Pro Risk Coach checking visible traps, edge &amp; quiz</span></div>
        <div class="ai-pipe-step"><span class="ai-pipe-dot"></span><span>Visual Designer generating live interactive diagram</span></div>
      </div>`;
    }

    msgEl.querySelectorAll('[data-zoom-img]').forEach(img => {
      img.addEventListener('click', () => {
        const src = sessionImages[img.dataset.zoomImg];
        if (src) openLightbox(src, img.alt || 'Screenshot');
      });
    });

    // Bind dynamic card actions & live visual controls
    if (window.TA_AI_VISUALS) TA_AI_VISUALS.bindAll(msgEl);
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

  function resizeInput() {
    if (!inputEl) return;
    inputEl.style.height = 'auto';
    const next = Math.min(180, Math.max(42, inputEl.scrollHeight));
    inputEl.style.height = `${next}px`;
    inputEl.style.overflowY = inputEl.scrollHeight > 180 ? 'auto' : 'hidden';
  }

  function open(autoPrompt = null) {
    if (!drawerEl) init();
    drawerEl.classList.add('open');
    if (backdropEl) backdropEl.classList.add('open');
    document.body.style.overflow = 'hidden';
    checkStatus();
    renderMessages();
    resizeInput();
    if (autoPrompt) send(autoPrompt);
    else setTimeout(() => inputEl && inputEl.focus(), 180);
  }

  function close() {
    if (drawerEl) drawerEl.classList.remove('open');
    if (backdropEl) backdropEl.classList.remove('open');
    document.body.style.overflow = '';
  }
  function toggle() { drawerEl && drawerEl.classList.contains('open') ? close() : open(); }

  async function send(text) {
    const clean = (text || '').trim();
    const imgObj = pendingImage;
    if ((!clean && !imgObj) || busy) return;

    const priorHistory = history.slice(-6).map(h => ({
      role: h.role,
      content: h.agentData ? `${h.agentData.mentor?.headline || ''}: ${h.agentData.mentor?.tldr || ''}` : (h.content || '')
    }));

    const displayPrompt = clean || 'Analyze this trading screenshot in detail.';
    const msgKey = `img_${Date.now()}_${Math.floor(Math.random() * 999)}`;
    const userEntry = { role: 'user', content: displayPrompt };
    if (imgObj) {
      userEntry.msgKey = msgKey;
      userEntry.imageMeta = { name: imgObj.name, sizeKB: imgObj.sizeKB, w: imgObj.w, h: imgObj.h };
      sessionImages[msgKey] = imgObj.dataUrl;
    }

    history.push(userEntry);
    saveHistory();
    pendingImage = null;
    if (fileInputEl) fileInputEl.value = '';
    renderAttachmentPreview();
    if (inputEl) { inputEl.value = ''; resizeInput(); }
    busy = imgObj ? 'vision' : true;
    renderMessages();

    try {
      const payload = {
        question: displayPrompt,
        mode: activeMode,
        context: buildContext(displayPrompt),
        history: priorHistory
      };
      if (imgObj) payload.image = { dataUrl: imgObj.dataUrl, name: imgObj.name };
      const res = await fetch('/api/ai/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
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

    backdropEl = document.createElement('div');
    backdropEl.id = 'ai-backdrop';
    backdropEl.className = 'ai-backdrop';
    backdropEl.addEventListener('click', close);
    document.body.appendChild(backdropEl);

    drawerEl = document.createElement('aside');
    drawerEl.id = 'ai-drawer';
    drawerEl.className = 'ai-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-modal', 'true');
    drawerEl.setAttribute('aria-label', 'Apex AI Trading Mentor');
    drawerEl.innerHTML = `
      <div class="ai-header">
        <div>
          <div class="ai-title">⚡ Apex AI · Agentic Mentor</div>
          <div id="ai-status-sub" class="ai-sub">Checking connection…</div>
        </div>
        <div class="row" style="gap:6px">
          <button id="ai-expand" class="icon-btn" title="Toggle full screen" aria-label="Toggle full screen">⤢</button>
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
        <button class="ai-chip" data-ap="Explain position sizing with a real ₹10,00,000 example and visualize the risk allocation!">📏 Size Gauge</button>
        <button class="ai-chip" data-ap="Show me a Bull Call Spread options payoff example with exact strike, debit, breakeven and profit curve!">📈 Payoff Curve</button>
        <button class="ai-chip" data-ap="Show a Double Bottom breakout with entry, stop-loss and target levels on a candlestick chart!">🕯 Chart Example</button>
      </div>
      <div id="ai-drop-overlay" class="ai-drop-overlay hidden">
        <div class="ai-drop-box">📷 Drop your chart or broker screenshot to analyze</div>
      </div>
      <div id="ai-messages" class="ai-messages"></div>
      <div id="ai-attach-bar" class="ai-attach-bar hidden"></div>
      <form id="ai-form" class="ai-input-bar">
        <input id="ai-file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none" />
        <button type="button" id="ai-attach-btn" class="icon-btn ai-attach-btn" title="Attach screenshot (or paste with ⌘V / Ctrl+V)" aria-label="Attach screenshot">📎</button>
        <textarea id="ai-input" rows="1" placeholder="Ask anything or paste/attach a chart screenshot… (Shift+Enter for newline)" autocomplete="off"></textarea>
        <button type="submit" class="btn btn-primary btn-sm ai-send-btn">Ask</button>
      </form>
    `;
    document.body.appendChild(drawerEl);

    msgEl = drawerEl.querySelector('#ai-messages');
    inputEl = drawerEl.querySelector('#ai-input');
    subEl = drawerEl.querySelector('#ai-status-sub');
    attachBarEl = drawerEl.querySelector('#ai-attach-bar');
    fileInputEl = drawerEl.querySelector('#ai-file-input');
    const dropOverlay = drawerEl.querySelector('#ai-drop-overlay');

    drawerEl.querySelector('#ai-attach-btn').addEventListener('click', () => fileInputEl && fileInputEl.click());
    fileInputEl.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (f) handleImageFile(f);
    });

    // Clipboard screenshot paste (Cmd+V / Ctrl+V) inside the AI popup
    drawerEl.addEventListener('paste', e => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) {
          const f = it.getAsFile();
          if (f) {
            e.preventDefault();
            handleImageFile(f);
            break;
          }
        }
      }
    });

    // Drag & drop image files onto the AI popup
    let dragDepth = 0;
    drawerEl.addEventListener('dragenter', e => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        e.preventDefault();
        dragDepth++;
        dropOverlay.classList.remove('hidden');
      }
    });
    drawerEl.addEventListener('dragover', e => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault();
    });
    drawerEl.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropOverlay.classList.add('hidden');
    });
    drawerEl.addEventListener('drop', e => {
      dragDepth = 0;
      dropOverlay.classList.add('hidden');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && f.type && f.type.startsWith('image/')) {
        e.preventDefault();
        handleImageFile(f);
      }
    });

    drawerEl.querySelector('#ai-close').addEventListener('click', close);
    const expBtn = drawerEl.querySelector('#ai-expand');
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        const fs = drawerEl.classList.toggle('fullscreen');
        expBtn.textContent = fs ? '⤡' : '⤢';
        expBtn.title = fs ? 'Exit full screen' : 'Toggle full screen';
      });
    }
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
    // Auto-grow textarea smoothly up to 180px + Enter to send / Shift+Enter for newline
    inputEl.addEventListener('input', resizeInput);
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send(inputEl.value);
      }
    });

    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === '/') { e.preventDefault(); toggle(); }
      else if (e.key === 'Escape' && drawerEl.classList.contains('open')) {
        const visModal = document.getElementById('ai-vis-modal');
        if (visModal && !visModal.classList.contains('hidden')) visModal.classList.add('hidden');
        else close();
      }
    });
    checkStatus();
    renderMessages();
  }

  return { init, open, close, toggle, send };
})();
