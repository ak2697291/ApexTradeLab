window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.learn = function (el, nav, activeId) {
  const state = TA_STORE.get();
  const currentId = activeId && TA_CURRICULUM.some(m => m.id === activeId) ? activeId : TA_CURRICULUM[0].id;
  const idx = TA_CURRICULUM.findIndex(m => m.id === currentId);
  const mod = TA_CURRICULUM[idx];
  const isDone = !!state.completedLessons[mod.id];
  const relatedEx = TA_EXERCISES.filter(e => e.moduleId === mod.id);

  // Inject inline textbook SVG diagrams wherever {{visual:fnName}} appears
  const injectVisuals = (html) => html.replace(/\{\{visual:([a-zA-Z0-9_]+)\}\}/g, (_, name) => {
    let svg = '';
    if (window.TA_LESSON_VISUALS && typeof window.TA_LESSON_VISUALS[name] === 'function') svg = window.TA_LESSON_VISUALS[name]();
    else if (window.TA_VISUALS && typeof window.TA_VISUALS[name] === 'function') svg = window.TA_VISUALS[name]();
    return svg ? `<div class="chart-box" style="margin:14px 0">${svg}</div>` : '';
  });

  const WISDOM = [
    { who: 'Ed Thorp', quote: 'Risk too much on even a winning edge and ruin is guaranteed. Size small!' },
    { who: 'Mark Douglas', quote: 'You do NOT need to know what happens next to make money over 100 trades.' },
    { who: 'Tom Hougaard', quote: 'The best loser wins. Take small cuts like business rent!' },
    { who: 'Bulkowski Stats', quote: 'Breakouts throw back 45–60% of the time — patience pays better R:R.' },
    { who: 'William O’Neil', quote: 'Cut losses at 7–8% every time. Never argue with the tape.' },
    { who: 'tastytrade Research', quote: 'Manage 45-DTE condors early at 50% profit to dodge late Gamma spikes.' }
  ];
  let wIdx = Math.floor(Math.random() * WISDOM.length);

  const SHORT_LABELS = {
    'm0-microstructure': 'Basics',
    'm1-trading-types': 'Participants',
    'm2-risk-math': 'Risk Math',
    'm3-price-action': 'Price Action',
    'm4-indicators': 'Indicators',
    'm5-fundamentals-macro': 'Macro',
    'm6-futures-margin': 'Futures',
    'm7-options': 'Options',
    'm8-quant-engineering': 'Quant',
    'm9-psychology-playbook': 'Psychology'
  };
  let gridExpanded = false;

  const doneCount = TA_CURRICULUM.filter(m => !!state.completedLessons[m.id]).length;
  const pctPath = Math.round((doneCount / TA_CURRICULUM.length) * 100);

  const MODE_KEY = 'apex_tradelab_learn_mode';
  let viewMode = localStorage.getItem(MODE_KEY) || 'deck'; // 'deck' (modern bite-sized!) | 'scroll' (full textbook)
  let deckStep = 0;

  // Build ordered bite-sized cards for the active module
  const deckCards = mod.sections.map((sec, si) => ({ kind: 'section', si, label: sec.heading.replace(/^\d+\.\s*/, '') }));
  deckCards.push({ kind: 'lab', label: 'Interactive Lab' });
  if ((mod.quickChecks || []).length) deckCards.push({ kind: 'flashcards', label: 'Quick Flip Quiz' });
  deckCards.push({ kind: 'finish', label: 'Complete!' });

  // Clean keydown handler for ← / → navigation in Deck Mode
  if (window._taDeckKeyHandler) document.removeEventListener('keydown', window._taDeckKeyHandler);
  window._taDeckKeyHandler = (e) => {
    if (viewMode !== 'deck') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement || {}).tagName)) return;
    if (e.key === 'ArrowRight' && deckStep < deckCards.length - 1) {
      deckStep++;
      if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
      renderDeckOnly();
    } else if (e.key === 'ArrowLeft' && deckStep > 0) {
      deckStep--;
      renderDeckOnly();
    }
  };
  document.addEventListener('keydown', window._taDeckKeyHandler);

  const renderSectionCard = (si) => {
    const sec = mod.sections[si];
    const cleanTitle = sec.heading.replace(/^\d+\.\s*/, '');
    const num = String(si + 1).padStart(2, '0');
    const ex = (window.TA_REAL_EXAMPLES || {})[`${mod.id}:${si}`];
    const readSec = Math.max(1, Math.round(sec.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 180));
    return `<section id="sec-${si}" class="theory-section-block" style="scroll-margin-top:84px">
      <h2>
        <span class="sec-num-badge sec-num-${si % 4}">${num}</span>
        <span style="flex:1;min-width:180px">${cleanTitle}</span>
        <span class="badge mono xs">⏱ ~${readSec}m</span>
        <span class="sec-ai-tools">
          <button class="mini-ai-btn" data-ai-sec="${si}" data-ai-mode="eli5" title="Explain simply with AI">✨ ELI5</button>
          <button class="mini-ai-btn" data-ai-sec="${si}" data-ai-mode="swe" title="Explain using software engineering analogy">💻 SWE</button>
          <button class="mini-ai-btn" data-ai-sec="${si}" data-ai-mode="example" title="Show a concrete ₹/$ example">🎯 Example</button>
        </span>
      </h2>
      ${ex ? `<div class="deck-tldr"><span>⚡</span><span><strong>TL;DR:</strong> ${ex.lesson}</span></div>` : ''}
      ${injectVisuals(sec.html)}
      ${ex ? `<div class="real-ex-wrap" id="re-wrap-${si}">
        <button type="button" class="real-ex-toggle" data-re-toggle="${si}">
          <span>🌍 Real-Life Example: <span class="muted" style="font-weight:500">${ex.title}</span></span>
          <span class="badge badge-bull mono xs" id="re-chev-${si}">Expand ▼</span>
        </button>
        <div class="real-ex-body hidden" id="re-body-${si}">
          <div class="row" style="gap:6px;margin:10px 0 6px"><span class="badge badge-accent xs">${ex.tag}</span></div>
          <p style="margin:0 0 8px;color:var(--text)">${ex.story}</p>
          <div class="callout callout-tip" style="margin:8px 0"><strong>💡 Key Takeaway</strong>${ex.lesson}</div>
          <div class="row" style="gap:6px;margin-top:10px">
            <button type="button" class="btn btn-primary btn-sm" data-re-ai="${si}" data-re-vibe="creative">✨ Generate Creative AI Story</button>
            <button type="button" class="btn btn-sm" data-re-ai="${si}" data-re-vibe="coffee">☕ Everyday Coffee-Shop Version</button>
            <button type="button" class="btn btn-sm" data-re-ai="${si}" data-re-vibe="india">🇮🇳 Fresh Indian Market Case</button>
          </div>
          <div id="re-ai-out-${si}" class="real-ex-ai-out hidden"></div>
        </div>
      </div>` : ''}
    </section>`;
  };

  const renderFlashcardsBlock = () => `
    <div id="self-checks-anchor" style="scroll-margin-top:80px">
      <h2 class="section-title">💡 Quick Flip Self-Checks (Tap to Reveal!)</h2>
      <div class="stack" style="gap:8px">
        ${(mod.quickChecks || []).map((qc, qi) => `
          <div class="card card-compact" style="background:var(--surface-2)">
            <button class="row-between" data-qc="${qi}" style="width:100%;background:none;border:none;color:var(--text);cursor:pointer;text-align:left;padding:0;font-family:inherit;font-size:14px;font-weight:700">
              <span>Q${qi + 1}: ${qc.q}</span>
              <span class="badge badge-accent xs" id="qc-lbl-${qi}">Tap to Flip</span>
            </button>
            <div id="qc-ans-${qi}" class="small text-bull hidden" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border)">
              <div>${qc.a}</div>
              <button class="mini-ai-btn" style="margin-top:8px" data-ai-qc="${qi}">🤖 Still confused? Ask Apex AI</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;

  const wireContentInteractions = (scope) => {
    // Wire active-recall flashcards
    scope.querySelectorAll('[data-qc]').forEach(b => b.addEventListener('click', () => {
      const qi = b.dataset.qc;
      const ans = scope.querySelector('#qc-ans-' + qi);
      const lbl = scope.querySelector('#qc-lbl-' + qi);
      const hidden = ans.classList.toggle('hidden');
      lbl.textContent = hidden ? 'Tap to Flip' : 'Hide Answer';
      if (!hidden && window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
    }));
    // Wire inline AI Mentor explainer buttons
    scope.querySelectorAll('[data-ai-sec]').forEach(b => b.addEventListener('click', () => {
      const sec = mod.sections[+b.dataset.aiSec];
      const mode = b.dataset.aiMode;
      const prompt = mode === 'eli5'
        ? `In ${mod.code} (${mod.title}), explain "${sec.heading}" like I'm a complete beginner / ELI5 with a super fun, zero-jargon analogy!`
        : mode === 'swe'
        ? `In ${mod.code} (${mod.title}), explain "${sec.heading}" to a Senior Software Engineer using crisp programming/system-design analogies!`
        : `In ${mod.code} (${mod.title}), walk me through a concrete numerical example (₹ Indian NSE or $) for "${sec.heading}" step by step!`;
      if (window.TA_AI) TA_AI.open(prompt);
    }));
    scope.querySelectorAll('[data-ai-qc]').forEach(b => b.addEventListener('click', () => {
      const qc = mod.quickChecks[+b.dataset.aiQc];
      if (window.TA_AI) TA_AI.open(`I'm studying ${mod.code} (${mod.title}) and still slightly confused about this question: "${qc.q}". Break it down super simply with an analogy and a quick example!`);
    }));
    // Wire expandable Real-Life Example drawers + Live Structured AI Story Generator
    scope.querySelectorAll('[data-re-toggle]').forEach(b => b.addEventListener('click', () => {
      const si = b.dataset.reToggle;
      const body = scope.querySelector('#re-body-' + si);
      const wrap = scope.querySelector('#re-wrap-' + si);
      const chev = scope.querySelector('#re-chev-' + si);
      const isHidden = body.classList.toggle('hidden');
      wrap.classList.toggle('open', !isHidden);
      chev.textContent = isHidden ? 'Expand ▼' : 'Hide ▲';
      if (!isHidden && window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
    }));
    scope.querySelectorAll('[data-re-ai]').forEach(b => b.addEventListener('click', async () => {
      const si = +b.dataset.reAi;
      const vibe = b.dataset.reVibe;
      const sec = mod.sections[si];
      const out = scope.querySelector('#re-ai-out-' + si);
      out.classList.remove('hidden');
      out.innerHTML = `<div class="row xs muted"><div class="ai-typing"><span></span><span></span><span></span></div><span>Crafting a fresh story with Apex AI…</span></div>`;
      const vibePrompt = vibe === 'coffee'
        ? `Invent a super memorable, funny everyday coffee-shop / startup / cricket analogy that makes "${sec.heading}" from "${mod.title}" click INSTANTLY!`
        : vibe === 'india'
        ? `Give a vivid, realistic Indian stock market (NSE/NIFTY/Bank Nifty/popular stock) numerical example illustrating "${sec.heading}" from "${mod.title}" with exact ₹ numbers!`
        : `Create a super creative, unforgettable mini-story with humor and clarity illustrating "${sec.heading}" from "${mod.title}" so a beginner software engineer remembers it forever!`;
      const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const renderRichStory = (raw, modelName) => {
        let parsed = null;
        try {
          const cleaned = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
          parsed = JSON.parse(cleaned);
        } catch { parsed = null; }
        if (parsed && parsed.title && parsed.story) {
          const points = Array.isArray(parsed.points) ? parsed.points : [];
          return `<div class="row-between" style="margin-bottom:6px"><span class="badge badge-violet xs">✨ ${esc(parsed.tag || 'Fresh AI Story')}</span><span class="xs dim mono">${esc(modelName || 'gpt-5')}</span></div>
            <div class="ai-story-title">${esc(parsed.title)}</div>
            <p class="ai-story-lead">${esc(parsed.story)}</p>
            ${parsed.numbers ? `<div class="formula-box" style="margin:8px 0;padding:10px 14px;font-size:12.8px">${esc(parsed.numbers)}</div>` : ''}
            ${points.length ? `<div class="ai-story-points">${points.map(pt => `<div class="ai-story-pill"><strong>${esc(pt.label || 'Point')}</strong>${esc(pt.detail || '')}</div>`).join('')}</div>` : ''}
            ${parsed.takeaway ? `<div class="callout callout-tip" style="margin:10px 0 0"><strong>💡 Golden Takeaway</strong>${esc(parsed.takeaway)}</div>` : ''}`;
        }
        const lines = esc(raw).split('\n');
        let html = `<div class="row-between" style="margin-bottom:6px"><span class="badge badge-violet xs">✨ Fresh AI Story</span><span class="xs dim mono">${esc(modelName || 'gpt-5')}</span></div>`;
        let inList = false;
        const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };
        for (const rawLine of lines) {
          const l = rawLine.trim();
          if (!l) { closeList(); continue; }
          const fmt = s => s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>');
          if (/^#{1,3}\s+/.test(l)) { closeList(); html += `<div class="ai-story-title">${fmt(l.replace(/^#{1,3}\s+/, ''))}</div>`; }
          else if (/^[-*•]\s+/.test(l)) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${fmt(l.replace(/^[-*•]\s+/, ''))}</li>`; }
          else if (/^(takeaway|lesson|moral):/i.test(l)) { closeList(); html += `<div class="callout callout-tip" style="margin:10px 0 0"><strong>💡 Golden Takeaway</strong>${fmt(l.replace(/^(takeaway|lesson|moral):\s*/i, ''))}</div>`; }
          else { closeList(); html += `<p>${fmt(l)}</p>`; }
        }
        closeList();
        return html;
      };
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: 'You are Apex AI, a vibrant trading storyteller. Respond ONLY with valid raw JSON (no markdown fences, no extra prose) matching this exact schema: {"tag":"short label like Cricket Café Analogy","title":"Catchy title with 1 emoji","story":"2-3 punchy sentences setting the vivid scene","numbers":"optional 1-line compact math/₹ summary or empty string","points":[{"label":"Short Key Concept","detail":"1 concise sentence"}],"takeaway":"1 crisp golden rule"}. Max 4 items in points.' },
              { role: 'user', content: vibePrompt }
            ],
            max_completion_tokens: 2500
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        out.innerHTML = renderRichStory(data.reply, data.model);
        if (window.TA_PLAYFUL) { TA_PLAYFUL.playChime('success'); TA_PLAYFUL.floatXP('✨ +10 XP', '#c084fc'); }
        if (window.TA_STORE && TA_STORE.recordArcade) TA_STORE.recordArcade(10, 0);
      } catch (err) {
        out.innerHTML = `<div class="xs text-bear">Could not generate AI story: <code>${err.message}</code>. Make sure <code>python3 server.py</code> is running!</div>`;
      }
    }));
  };

  function renderDeckOnly() {
    const mount = el.querySelector('#learn-mode-root');
    if (!mount) return;
    if (viewMode === 'deck') {
      const card = deckCards[deckStep];
      let inner = '';
      if (card.kind === 'section') inner = renderSectionCard(card.si);
      else if (card.kind === 'lab') inner = `<div id="module-lab-anchor">
        <div class="row-between" style="margin-bottom:10px">
          <h2 class="section-title" style="margin:0;color:var(--accent)">⚡ Hands-On Interactive Lab (${mod.code})</h2>
          ${mod.id === 'm7-options' ? `<button class="btn btn-sm btn-primary" data-go-lab="options">Open Full 12-Strategy Options Lab →</button>` : ''}
          ${mod.id === 'm2-risk-math' ? `<button class="btn btn-sm btn-primary" data-go-lab="quant">Open 500-Run Monte Carlo Lab →</button>` : ''}
          ${mod.id === 'm3-price-action' ? `<button class="btn btn-sm btn-primary" data-go-lab="charts">Open Full Graph Reading Lab →</button>` : ''}
        </div>
        <div id="module-lab-mount"></div>
      </div>`;
      else if (card.kind === 'flashcards') inner = renderFlashcardsBlock();
      else {
        const doneNow = !!TA_STORE.get().completedLessons[mod.id];
        inner = `<div class="deck-complete-hero">
          <div class="deck-complete-emoji">${doneNow ? '🏆' : '🎉'}</div>
          <h2 style="font-family:var(--font-display);margin:0 0 8px;font-size:24px">${doneNow ? `${mod.code} Mastered!` : `You Finished Every Card in ${mod.code}!`}</h2>
          <p class="muted small" style="max-width:52ch;margin:0 auto 16px">${doneNow ? 'Awesome momentum! Lock it in with the graded test or jump straight to the next module.' : 'Claim your +120 XP & confetti celebration, then test your recall!'}</p>
          <div class="row" style="justify-content:center;gap:10px">
            <button id="deck-claim-done" class="btn ${doneNow ? 'btn-bull' : 'btn-primary'}">${doneNow ? '✓ Completed (+120 XP Claimed)' : 'Mark Complete (+120 XP) 🎉'}</button>
            ${relatedEx.length ? `<button class="btn" data-go-ex="${relatedEx[0].id}">Take ${relatedEx[0].id.toUpperCase()} Test →</button>` : ''}
            ${idx < TA_CURRICULUM.length - 1 ? `<button class="btn btn-bull" data-mod-next="${TA_CURRICULUM[idx + 1].id}">Next: ${TA_CURRICULUM[idx + 1].code} →</button>` : ''}
          </div>
        </div>`;
      }

      mount.innerHTML = `
        <div class="row-between xs muted" style="margin-bottom:4px">
          <span><strong>Card ${deckStep + 1} of ${deckCards.length}</strong> · ${card.label}</span>
          <span class="mono dim">Use ← / → keys</span>
        </div>
        <div class="story-segments" role="tablist" aria-label="Bite-sized lesson progress">
          ${deckCards.map((c, ci) => `<button type="button" class="story-seg ${ci < deckStep ? 'done' : ci === deckStep ? 'active' : ''}" data-dstep="${ci}" title="Jump to: ${c.label}"></button>`).join('')}
        </div>
        <div class="deck-stage theory-body">${inner}</div>
        <div class="deck-footer-bar">
          <button type="button" class="btn" id="deck-prev" ${deckStep === 0 ? 'disabled' : ''}>← Back</button>
          <span class="deck-counter">${Math.round(((deckStep + 1) / deckCards.length) * 100)}% through ${mod.code}</span>
          ${deckStep < deckCards.length - 1
            ? `<button type="button" class="btn btn-primary" id="deck-next">Got It · Next →</button>`
            : `<button type="button" class="btn btn-bull" id="deck-restart">↻ Replay Deck</button>`}
        </div>
      `;

      mount.querySelectorAll('[data-dstep]').forEach(b => b.addEventListener('click', () => { deckStep = +b.dataset.dstep; renderDeckOnly(); }));
      const dp = mount.querySelector('#deck-prev'); if (dp) dp.addEventListener('click', () => { deckStep = Math.max(0, deckStep - 1); renderDeckOnly(); });
      const dn = mount.querySelector('#deck-next'); if (dn) dn.addEventListener('click', () => { deckStep = Math.min(deckCards.length - 1, deckStep + 1); if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click'); renderDeckOnly(); });
      const dr = mount.querySelector('#deck-restart'); if (dr) dr.addEventListener('click', () => { deckStep = 0; renderDeckOnly(); });
      const dc = mount.querySelector('#deck-claim-done');
      if (dc) dc.addEventListener('click', () => {
        if (!TA_STORE.get().completedLessons[mod.id]) {
          TA_STORE.toggleLesson(mod.id);
          if (window.TA_PLAYFUL) TA_PLAYFUL.celebrate('+120 XP', true);
          window.TA_TOAST(`🎉 Marked ${mod.code} complete! +120 XP`);
          window.TA_VIEWS.learn(el, nav, currentId);
        }
      });
      mount.querySelectorAll('[data-go-ex]').forEach(b => b.addEventListener('click', () => nav('exercises', b.dataset.goEx)));
      mount.querySelectorAll('[data-go-lab]').forEach(b => b.addEventListener('click', () => nav(b.dataset.goLab)));
      mount.querySelectorAll('[data-mod-next]').forEach(b => b.addEventListener('click', () => nav('learn', b.dataset.modNext)));
      if (card.kind === 'lab' && window.TA_LESSON_LABS) window.TA_LESSON_LABS.mount(mount.querySelector('#module-lab-mount'), mod.id);
      wireContentInteractions(mount);
    } else {
      // Classic Full Scroll View
      mount.innerHTML = `
        <div class="jump-grid">
          ${mod.sections.map((sec, si) => `<button class="pill-filter" data-jump="sec-${si}">${sec.heading.split('(')[0].trim()}</button>`).join('')}
          <button class="pill-filter active" data-jump="module-lab-anchor">⚡ Interactive Lab</button>
          ${(mod.quickChecks || []).length ? `<button class="pill-filter" data-jump="self-checks-anchor">💡 Self-Checks</button>` : ''}
        </div>
        <div class="theory-body">${mod.sections.map((_, si) => renderSectionCard(si)).join('')}</div>
        <hr class="sep"/>
        <div id="module-lab-anchor" style="scroll-margin-top:80px">
          <div class="row-between" style="margin-bottom:10px">
            <h2 class="section-title" style="margin:0;color:var(--accent)">⚡ Hands-On Interactive Lab (${mod.code})</h2>
            ${mod.id === 'm7-options' ? `<button class="btn btn-sm btn-primary" data-go-lab="options">Open Full 12-Strategy Options Lab →</button>` : ''}
            ${mod.id === 'm2-risk-math' ? `<button class="btn btn-sm btn-primary" data-go-lab="quant">Open 500-Run Monte Carlo Lab →</button>` : ''}
            ${mod.id === 'm3-price-action' ? `<button class="btn btn-sm btn-primary" data-go-lab="charts">Open Full Graph Reading Lab →</button>` : ''}
          </div>
          <div id="module-lab-mount"></div>
        </div>
        ${(mod.quickChecks || []).length ? `<hr class="sep"/>${renderFlashcardsBlock()}` : ''}
      `;
      if (window.TA_LESSON_LABS) window.TA_LESSON_LABS.mount(mount.querySelector('#module-lab-mount'), mod.id);
      mount.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
        const target = mount.querySelector('#' + b.dataset.jump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
      mount.querySelectorAll('[data-go-lab]').forEach(b => b.addEventListener('click', () => nav(b.dataset.goLab)));
      wireContentInteractions(mount);
    }
  }

  el.innerHTML = `
    <!-- Full-Width Visual Learning Path (Zero Truncation!) -->
    <div class="course-path-card">
      <div class="row-between" style="margin-bottom:8px">
        <div class="row" style="gap:8px">
          <span style="font-family:var(--font-display);font-weight:700;font-size:14.5px">🗺 Your Learning Path</span>
          <span class="badge badge-bull mono">${doneCount} / ${TA_CURRICULUM.length} Done (${pctPath}%)</span>
        </div>
        <div class="row" style="gap:8px">
          <div class="mode-switch" role="group" aria-label="Learning mode">
            <button type="button" class="mode-btn ${viewMode === 'deck' ? 'active' : ''}" data-lmode="deck">⚡ Bite-Sized Deck</button>
            <button type="button" class="mode-btn ${viewMode === 'scroll' ? 'active' : ''}" data-lmode="scroll">📖 Full Read</button>
          </div>
          <button type="button" class="btn btn-sm" id="toggle-course-grid">View Full Syllabus ▼</button>
        </div>
      </div>

      <div class="course-path-rail" role="tablist" aria-label="Theory modules learning path">
        ${TA_CURRICULUM.map(m => {
          const d = !!state.completedLessons[m.id];
          const short = SHORT_LABELS[m.id] || m.title.split(' ')[0];
          return `<button type="button" class="path-node ${m.id === currentId ? 'active' : ''} ${d ? 'done' : ''}" data-mod="${m.id}" title="${m.code}: ${m.title} (${m.duration})">
            ${d ? `<span class="path-node-check">✓</span>` : ''}
            <span class="path-node-icon">${m.icon}</span>
            <span class="path-node-code">${m.code}</span>
            <span class="path-node-label">${short}</span>
          </button>`;
        }).join('')}
      </div>

      <div id="course-grid-drawer" class="course-grid-drawer hidden">
        ${TA_CURRICULUM.map(m => {
          const d = !!state.completedLessons[m.id];
          return `<div class="card card-compact card-interactive ${m.id === currentId ? 'selected' : ''}" data-mod="${m.id}" style="padding:11px 13px">
            <div class="row-between" style="margin-bottom:4px">
              <div class="row" style="gap:6px">
                <span class="badge ${d ? 'badge-bull' : 'badge-accent'} mono">${m.code}</span>
                <span class="xs dim">${m.level} · ${m.duration}</span>
              </div>
              ${d ? '<span class="badge badge-bull xs">✓ Done</span>' : ''}
            </div>
            <div style="font-weight:700;font-size:13.5px;margin-bottom:3px">${m.icon} ${m.title}</div>
            <div class="xs muted" style="line-height:1.4">${m.summary}</div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Full-Width Distraction-Free Lesson Article -->
    <article class="card" style="max-width:1060px;margin:0 auto">
        <div class="row-between" style="margin-bottom:10px">
          <div class="row" style="gap:8px">
            <span class="badge badge-accent mono">${mod.code}</span>
            <span class="badge">${mod.level}</span>
            <span class="badge">⏱ ${mod.duration}</span>
            <span class="badge badge-violet">${deckCards.length} Quick Cards</span>
          </div>
          <button id="toggle-lesson-done" class="btn ${isDone ? 'btn-bull' : 'btn-primary'} btn-sm">
            ${isDone ? '✓ Completed' : 'Mark Module Complete (+120 XP)'}
          </button>
        </div>

        <h1 style="font-family:var(--font-display);margin:0 0 8px;font-size:28px;font-weight:700;letter-spacing:-0.03em;line-height:1.18"><span style="margin-right:8px">${mod.icon}</span><span style="background:var(--grad-text);-webkit-background-clip:text;background-clip:text;color:transparent">${mod.title}</span></h1>

        <button type="button" class="wisdom-strip" id="wisdom-card" title="Click for next pro nugget!">
          <div style="font-size:13px;line-height:1.45">
            <span class="badge badge-violet xs" style="margin-right:6px">💡 Pro Nugget</span>
            <span id="wisdom-text" style="font-weight:600">“${WISDOM[wIdx].quote}”</span>
            <span id="wisdom-who" class="xs muted" style="margin-left:6px">— ${WISDOM[wIdx].who}</span>
          </div>
          <span class="xs dim mono" style="flex-shrink:0">Tap ↻</span>
        </button>

        <div id="learn-mode-root"></div>

        <hr class="sep"/>
        <div class="xs muted" style="margin-bottom:10px"><strong>Sources:</strong> ${mod.sources.join(' · ')}</div>

        <div class="row-between" style="margin-top:12px">
          <button class="btn" ${idx === 0 ? 'disabled' : ''} data-mod="${idx > 0 ? TA_CURRICULUM[idx - 1].id : ''}">← Prev Module</button>
          <button class="btn btn-primary" ${idx === TA_CURRICULUM.length - 1 ? 'disabled' : ''} data-mod="${idx < TA_CURRICULUM.length - 1 ? TA_CURRICULUM[idx + 1].id : ''}">Next Module →</button>
        </div>
      </article>
  `;

  renderDeckOnly();

  el.querySelectorAll('[data-lmode]').forEach(b => b.addEventListener('click', () => {
    viewMode = b.dataset.lmode;
    localStorage.setItem(MODE_KEY, viewMode);
    el.querySelectorAll('[data-lmode]').forEach(x => x.classList.toggle('active', x.dataset.lmode === viewMode));
    renderDeckOnly();
  }));

  // Wire Full Syllabus expandable drawer
  const tcg = el.querySelector('#toggle-course-grid');
  const drawer = el.querySelector('#course-grid-drawer');
  if (tcg && drawer) {
    tcg.addEventListener('click', () => {
      const hidden = drawer.classList.toggle('hidden');
      tcg.textContent = hidden ? 'View Full Syllabus ▼' : 'Hide Full Syllabus ▲';
    });
  }

  // Rotating Pro Wisdom card
  const wc = el.querySelector('#wisdom-card');
  if (wc) wc.addEventListener('click', () => {
    wIdx = (wIdx + 1) % WISDOM.length;
    el.querySelector('#wisdom-text').textContent = `“${WISDOM[wIdx].quote}”`;
    el.querySelector('#wisdom-who').textContent = `— ${WISDOM[wIdx].who}`;
    if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
  });

  el.querySelectorAll('[data-mod]').forEach(b => {
    if (b.dataset.mod) b.addEventListener('click', () => nav('learn', b.dataset.mod));
  });
  el.querySelector('#toggle-lesson-done').addEventListener('click', () => {
    TA_STORE.toggleLesson(mod.id);
    const done = !!TA_STORE.get().completedLessons[mod.id];
    if (done && window.TA_PLAYFUL) TA_PLAYFUL.celebrate('+120 XP', true);
    window.TA_TOAST(done ? `🎉 Marked ${mod.code} complete! +120 XP` : `Unmarked ${mod.code}`);
    window.TA_VIEWS.learn(el, nav, currentId);
  });
};
