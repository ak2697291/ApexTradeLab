window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.strategies = function (el, nav) {
  let cat = 'All';
  let selectedId = TA_STRATEGIES[0].id;
  const cats = ['All', 'Mean Reversion', 'Trend Following', 'Swing / Trend', 'Breakout / Momentum', 'Options', 'Quant'];

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const openGuideModal = (strat) => {
    const g = (window.TA_STRATEGY_GUIDES || {})[strat.id];
    const existing = document.getElementById('strat-guide-backdrop');
    if (existing) existing.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 'strat-guide-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.style.padding = '36px 16px 24px';
    backdrop.innerHTML = `
      <div class="modal strat-modal" role="dialog" aria-modal="true" aria-label="${esc(strat.name)} deep guide">
        <div class="ai-header">
          <div>
            <div class="row" style="gap:6px;margin-bottom:4px">
              <span class="badge badge-accent xs">${esc(strat.category)}</span>
              <span class="badge xs">${esc(strat.difficulty)}</span>
              <span class="badge badge-bull mono xs">+${strat.stats.expectancyR.toFixed(2)}R exp</span>
            </div>
            <div class="ai-title" style="font-size:19px">📖 ${esc(strat.name)} — Deep Guide</div>
          </div>
          <button type="button" class="icon-btn" id="sg-close" aria-label="Close guide">✕</button>
        </div>

        <div class="strat-modal-scroll">
          ${g ? `
            <div class="callout callout-info" style="margin-top:0">
              <strong>🧒 Plain-English Core Concept (Zero Jargon!)</strong>
              ${esc(g.plainEnglish)}
            </div>

            <h3 class="section-title" style="margin-top:16px">🧭 How It Works — Step by Step</h3>
            <div class="stack" style="gap:7px;margin-bottom:14px">
              ${g.howItWorks.map((step, i) => `<div class="step-row"><span class="step-num-dot">${i + 1}</span><span>${esc(step)}</span></div>`).join('')}
            </div>

            <h3 class="section-title">💰 Worked Real-World Trade Example</h3>
            <div class="formula-box" style="margin-top:6px;font-family:var(--font-sans);font-size:13.8px;line-height:1.62">${esc(g.workedExample)}</div>

            <div class="grid grid-2" style="gap:10px;margin-top:12px">
              <div class="callout callout-tip" style="margin:0">
                <strong>📊 Why the Odds Work</strong>
                ${esc(g.statsExplained)}
              </div>
              <div class="callout callout-danger" style="margin:0">
                <strong>⚠ Exact Kryptonite (When to Turn OFF)</strong>
                ${esc(g.kryptonite)}
              </div>
            </div>

            <p class="small muted" style="margin:12px 0"><strong>Best For:</strong> ${esc(g.whoFor)}</p>
          ` : `<p class="small muted">${esc(strat.edgeWhy)}</p>`}

          <hr class="sep"/>
          <div class="row" style="gap:8px;margin-bottom:10px">
            <button type="button" class="btn btn-primary btn-sm" id="sg-ai-eli5">✨ ELI5 Story with AI</button>
            <button type="button" class="btn btn-sm" id="sg-ai-code">💻 Python Skeleton (AI)</button>
            <button type="button" class="btn btn-sm" id="sg-ai-india">🇮🇳 Fresh NSE Trade Example</button>
            <button type="button" class="btn btn-bull btn-sm" id="sg-mc">🎲 Simulate in Monte Carlo →</button>
          </div>
          <div id="sg-ai-out" class="real-ex-ai-out hidden"></div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const close = () => backdrop.remove();
    backdrop.querySelector('#sg-close').addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    backdrop.querySelector('#sg-mc').addEventListener('click', () => { close(); nav('quant'); });

    const askInlineAI = async (mode) => {
      const out = backdrop.querySelector('#sg-ai-out');
      out.classList.remove('hidden');
      out.innerHTML = `<div class="row xs muted"><div class="ai-typing"><span></span><span></span><span></span></div><span>Generating with Apex AI…</span></div>`;
      const prompt = mode === 'code'
        ? `Write a super clean, commented Python pseudocode skeleton (pandas style, with +1 bar shift to avoid look-ahead bias!) implementing "${strat.name}". Entry rule: ${strat.rules.entry}. Stop: ${strat.rules.stop}. Exit: ${strat.rules.exit}. Respond as raw JSON {"tag":"Python Pseudocode","title":"${strat.name} Engine","story":"1-line explanation of key anti-bug detail","numbers":"compact Python code snippet","points":[{"label":"Key Rule","detail":"1 short line"}],"takeaway":"1 engineering tip"}`
        : mode === 'india'
        ? `Create a realistic Indian NSE/NIFTY/Bank Nifty trade walkthrough for "${strat.name}" with exact ₹ entry, stop, qty, exit & R-multiple. Respond ONLY as raw JSON {"tag":"NSE Walkthrough","title":"Catchy title","story":"2-3 sentences","numbers":"compact math line","points":[{"label":"Step","detail":"short line"}],"takeaway":"1 lesson"}`
        : `Explain the trading strategy "${strat.name}" like I'm 5 using a funny everyday analogy! Respond ONLY as raw JSON {"tag":"ELI5 Analogy","title":"Catchy title with emoji","story":"2-3 punchy sentences","numbers":"Win% ${strat.stats.winRate}% | Avg Win ${strat.stats.avgWinR}R | Loss -${strat.stats.avgLossR}R","points":[{"label":"Concept","detail":"1 short sentence"}],"takeaway":"1 golden rule"}`;

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: 'You are Apex AI, a clear trading teacher. Respond strictly with valid raw JSON (no fences).' },
              { role: 'user', content: prompt }
            ],
            max_completion_tokens: 2800
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        if (!String(data.reply || '').trim()) throw new Error('Model returned empty content — please click again.');
        let p = null;
        try { p = JSON.parse(String(data.reply || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); } catch { p = null; }
        if (p && p.title) {
          out.innerHTML = `<div class="row-between" style="margin-bottom:6px"><span class="badge badge-violet xs">✨ ${esc(p.tag || 'AI Coach')}</span><span class="xs dim mono">${esc(data.model || 'gpt-5')}</span></div>
            <div class="ai-story-title">${esc(p.title)}</div>
            <p class="ai-story-lead">${esc(p.story || '')}</p>
            ${p.numbers ? `<div class="formula-box" style="margin:8px 0;padding:10px 14px;font-size:12.4px;white-space:pre-wrap">${esc(p.numbers)}</div>` : ''}
            ${Array.isArray(p.points) ? `<div class="ai-story-points">${p.points.map(pt => `<div class="ai-story-pill"><strong>${esc(pt.label)}</strong>${esc(pt.detail)}</div>`).join('')}</div>` : ''}
            ${p.takeaway ? `<div class="callout callout-tip" style="margin:10px 0 0"><strong>💡 Golden Takeaway</strong>${esc(p.takeaway)}</div>` : ''}`;
        } else {
          out.innerHTML = `<p style="white-space:pre-wrap">${esc(data.reply)}</p>`;
        }
        if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('success');
      } catch (err) {
        out.innerHTML = `<div class="xs text-bear">AI error: ${esc(err.message)}</div>`;
      }
    };

    backdrop.querySelector('#sg-ai-eli5').addEventListener('click', () => askInlineAI('eli5'));
    backdrop.querySelector('#sg-ai-code').addEventListener('click', () => askInlineAI('code'));
    backdrop.querySelector('#sg-ai-india').addEventListener('click', () => askInlineAI('india'));
  };

  const render = () => {
    const filtered = TA_STRATEGIES.filter(s => cat === 'All' || s.category.includes(cat));
    const sel = TA_STRATEGIES.find(s => s.id === selectedId) || filtered[0];
    const selGuide = (window.TA_STRATEGY_GUIDES || {})[sel.id];

    el.innerHTML = `
      <div class="page-header">
        <h1>Strategy Playbook &amp; Empirical Profit Statistics</h1>
        <p>Don’t just stare at numbers — click <strong>📖 Learn in Detail</strong> on <em>any</em> strategy for a plain-English breakdown, step-by-step walkthrough, worked ₹/$ trade math, failure modes, and live AI coaching!</p>
      </div>

      <div class="grid grid-asymmetric" style="margin-bottom:18px">
        <div class="card">
          <div class="row-between" style="margin-bottom:8px">
            <h2 class="section-title" style="margin:0">Win Rate vs. Profit Factor Map (Click a bubble!)</h2>
            <div class="row" style="gap:8px">
              <span class="xs text-accent">● Trend/Breakout</span>
              <span class="xs text-bull">● Mean Rev/Quant</span>
              <span class="xs text-violet">● Options</span>
            </div>
          </div>
          <div class="chart-box">${TA_VISUALS.strategyScatterSVG(TA_STRATEGIES, sel.id)}</div>
          <div class="xs dim" style="margin-top:8px">Bubble size = Expectancy in R per trade. Notice how <strong>high win-rate strategies</strong> (RSI-2, Iron Condor) and <strong>low win-rate strategies</strong> (Turtle Trend) both win via totally opposite math!</div>
        </div>

        <div class="card" style="border-color:var(--accent)">
          <div class="row-between" style="margin-bottom:6px">
            <span class="badge badge-accent">${sel.category}</span>
            <span class="badge">${sel.difficulty}</span>
          </div>
          <h2 style="margin:4px 0 8px;font-size:21px;font-family:var(--font-display)">${sel.name}</h2>

          ${selGuide ? `<div class="deck-tldr" style="margin-bottom:10px"><span>💡</span><span>${esc(selGuide.plainEnglish.slice(0, 155))}…</span></div>` : ''}

          <div class="row" style="gap:8px;margin-bottom:12px">
            <button type="button" class="btn btn-primary btn-sm" id="btn-learn-detail">📖 Learn This Strategy in Detail</button>
            <button type="button" class="btn btn-sm" id="btn-ask-ai-strat">🤖 Ask AI Mentor</button>
          </div>

          <div class="stat-pill-grid" style="margin-bottom:10px">
            <div class="stat-mini"><div class="stat-mini-k">Win Rate</div><div class="stat-mini-v text-accent">${sel.stats.winRate}%</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Avg Win / Loss</div><div class="stat-mini-v">${sel.stats.avgWinR.toFixed(2)}R / -${sel.stats.avgLossR.toFixed(1)}R</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Profit Factor</div><div class="stat-mini-v text-bull">${sel.stats.profitFactor.toFixed(2)}</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Expectancy</div><div class="stat-mini-v text-bull">+${sel.stats.expectancyR.toFixed(2)}R</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Sharpe Est.</div><div class="stat-mini-v">${sel.stats.sharpe}</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Max DD Range</div><div class="stat-mini-v text-bear">${sel.stats.maxDD}</div></div>
          </div>

          <div class="callout callout-tip" style="margin:8px 0">
            <strong>Est. Chance of Profit (100-Trade Window): ~${sel.stats.probProfit100}%</strong>
            <span class="xs muted">${sel.stats.sampleNote}</span>
          </div>
          <div class="xs muted stack" style="gap:4px">
            <div><strong>Entry:</strong> ${sel.rules.entry}</div>
            <div><strong>Stop:</strong> ${sel.rules.stop} &nbsp;|&nbsp; <strong>Exit:</strong> ${sel.rules.exit}</div>
          </div>
          <div class="xs dim" style="margin-top:8px">Source: ${sel.source}</div>
        </div>
      </div>

      <div class="row" style="gap:6px;margin-bottom:12px">
        ${cats.map(c => `<button class="pill-filter ${cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
      </div>

      <div class="grid grid-3">
        ${filtered.map(s => `
          <div class="card card-compact card-interactive ${s.id === sel.id ? 'selected' : ''}" data-sid="${s.id}">
            <div class="row-between" style="margin-bottom:6px">
              <span class="badge ${s.category.includes('Options') ? 'badge-violet' : s.category.includes('Mean') || s.category.includes('Quant') ? 'badge-bull' : 'badge-accent'}">${s.category}</span>
              <span class="mono xs text-bull">+${s.stats.expectancyR.toFixed(2)}R</span>
            </div>
            <div style="font-weight:700;font-size:14.5px;margin-bottom:4px">${s.name}</div>
            <div class="xs dim" style="margin-bottom:8px">${s.market} · ${s.horizon}</div>
            <div class="row-between" style="gap:8px">
              <div class="row" style="gap:8px;font-family:var(--font-mono);font-size:12px">
                <span>WR: <strong>${s.stats.winRate}%</strong></span>
                <span>PF: <strong>${s.stats.profitFactor.toFixed(2)}</strong></span>
              </div>
              <button type="button" class="mini-ai-btn" data-open-guide="${s.id}">📖 Learn →</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    el.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; render(); }));
    el.querySelectorAll('[data-sid]').forEach(node => node.addEventListener('click', () => { selectedId = node.dataset.sid; render(); }));
    el.querySelectorAll('[data-open-guide]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const target = TA_STRATEGIES.find(x => x.id === b.dataset.openGuide);
      if (target) openGuideModal(target);
    }));
    el.querySelector('#btn-learn-detail').addEventListener('click', () => openGuideModal(sel));
    el.querySelector('#btn-ask-ai-strat').addEventListener('click', () => {
      if (window.TA_AI) TA_AI.open(`Teach me the "${sel.name}" strategy from scratch! Plain English concept, step-by-step rules, one worked ₹/$ trade example, and its biggest trap.`);
    });
  };
  render();
};
