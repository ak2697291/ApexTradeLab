// Modern Interactive Trading Styles Studio (Archetype Cards, Mini Sparklines, Match Quiz & VS Battle!)
window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.tradingTypes = function (el, nav) {
  const META = {
    'Scalping': { icon: '⚡', vibe: 'The Caffeine Sniper', color: '#ff4d6d', feeScore: 95, wrMid: 62, curve: '10,42 22,38 34,40 46,35 58,37 70,32 82,46 94,40 106,36 118,32 130,30', daily: 'Glued to 1m chart all session', trap: 'Commissions + spreads + tilt eat all gross profit.', stratLink: 'vwap-orb-intraday' },
    'Intraday / Day Trading': { icon: '☀️', vibe: 'The Open-Bell Hunter', color: '#fbbf24', feeScore: 72, wrMid: 50, curve: '10,44 26,36 42,42 58,30 74,34 90,26 106,34 122,22 134,18', daily: 'Active first 2 hrs, flat before close', trap: 'Overtrading midday chop & revenge doubling after -2R.', stratLink: 'vwap-orb-intraday' },
    'Swing Trading (Discretionary)': { icon: '🎯', vibe: 'The After-Work Sniper', color: '#38bdf8', feeScore: 18, wrMid: 48, curve: '10,46 28,48 46,42 64,45 82,28 100,32 118,16 134,12', daily: '25 min after market close (scan + brackets)', trap: 'Earnings overnight gaps & chasing extended breakouts.', stratLink: 'ema-pullback-swing' },
    'Swing Mean Reversion': { icon: '🪃', vibe: 'The Panic-Dip Catcher', color: '#10e59a', feeScore: 28, wrMid: 76, curve: '10,44 24,38 38,33 52,28 66,24 80,40 94,30 108,22 122,16 134,12', daily: '15 min EOD — super calm & rule-based', trap: '2008/2020-style crashes where dips keep plunging!', stratLink: 'connors-rsi2' },
    'Trend Following (Systematic)': { icon: '🏄', vibe: 'The Big-Wave Surfer', color: '#6366f1', feeScore: 10, wrMid: 36, curve: '10,42 26,45 42,48 58,50 74,32 90,18 106,24 122,14 134,6', daily: '15 min automated script check', trap: 'Quitting after 7 small losing cuts right before the monster trend!', stratLink: 'turtle-donchian' },
    'Position / Macro Investing': { icon: '🏔', vibe: 'The Wealth Builder', color: '#0ea5e9', feeScore: 4, wrMid: 58, curve: '10,48 30,44 50,38 70,40 90,28 110,20 134,10', daily: '1–2 hrs/week calm review', trap: 'Bag-holding broken companies for years with ego.', stratLink: 'ema-pullback-swing' },
    'Options Income (Short Vol)': { icon: '🏠', vibe: 'The Volatility Landlord', color: '#c084fc', feeScore: 48, wrMid: 78, curve: '10,42 24,37 38,32 52,28 66,24 80,20 94,38 108,28 122,20 134,14', daily: '20 min checking Delta & 50% profit GTCs', trap: 'Oversizing short vol before a sudden VIX black-swan spike!', stratLink: 'options-iron-condor' },
    'Options Directional / Convex': { icon: '🚀', vibe: 'The Asymmetric Rocket', color: '#ec4899', feeScore: 52, wrMid: 40, curve: '10,42 26,46 42,49 58,20 74,26 90,32 106,12 122,18 134,8', daily: '30 min around catalysts/breakouts', trap: 'IV Crush & Theta decay wiping out right-direction calls.', stratLink: 'options-debit-spread' },
    'Pairs / Stat Arb (Quant)': { icon: '🧮', vibe: 'The Math Ninja', color: '#14b8a6', feeScore: 46, wrMid: 62, curve: '10,42 24,36 38,38 52,30 66,27 80,25 94,28 108,20 122,16 134,13', daily: 'Automated Python model + health check', trap: 'Cointegration breaks permanently after mergers or disruption.', stratLink: 'pairs-stat-arb' }
  };

  let view = 'cards'; // 'cards' | 'compare' | 'table'
  let qTime = 'eod', qVibe = 'smooth', qGoal = 'equities';
  let selName = 'Swing Trading (Discretionary)';
  let vsA = 'Swing Mean Reversion', vsB = 'Trend Following (Systematic)';

  const sparkSVG = (pts, color) => `<svg viewBox="0 0 144 56" style="width:100%;height:52px;display:block" aria-hidden="true">
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  const scoreMatch = (t) => {
    let sc = 0;
    if (qTime === 'eod' && (t.sweFit >= 4)) sc += 40;
    if (qTime === 'code' && (t.name.includes('Systematic') || t.name.includes('Mean') || t.name.includes('Pairs') || t.name.includes('Income'))) sc += 40;
    if (qTime === 'live' && (t.name.includes('Intraday') || t.name.includes('Scalping'))) sc += 45;

    if (qVibe === 'smooth' && (t.name.includes('Mean') || t.name.includes('Income') || t.name.includes('Pairs'))) sc += 35;
    if (qVibe === 'big' && (t.name.includes('Trend') || t.name.includes('Swing Trading') || t.name.includes('Directional') || t.name.includes('Position'))) sc += 35;

    if (qGoal === 'equities' && (t.name.includes('Swing') || t.name.includes('Position'))) sc += 25;
    if (qGoal === 'options' && t.name.includes('Options')) sc += 30;
    if (qGoal === 'quant' && (t.name.includes('Pairs') || t.name.includes('Systematic') || t.name.includes('Mean'))) sc += 30;
    return Math.min(99, Math.max(22, sc));
  };

  const render = () => {
    const ranked = TA_TRADING_TYPES.map(t => ({ ...t, meta: META[t.name] || { icon: '📈', vibe: t.name, color: '#38bdf8', feeScore: 30, wrMid: 50, curve: '10,40 134,20', daily: t.timeReq, trap: '' }, matchPct: scoreMatch(t) }))
      .sort((a, b) => b.matchPct - a.matchPct);
    const best = ranked[0];
    const sel = ranked.find(x => x.name === selName) || best;
    const itemA = ranked.find(x => x.name === vsA) || ranked[0];
    const itemB = ranked.find(x => x.name === vsB) || ranked[1];

    el.innerHTML = `
      <div class="page-header">
        <div class="row-between">
          <div>
            <h1>Trading Styles Studio</h1>
            <p>Skip boring spreadsheets — tap 3 choices to discover your ideal trading personality, inspect how each style’s <strong>equity curve actually feels</strong>, or pit any two styles head-to-head!</p>
          </div>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${view === 'cards' ? 'active' : ''}" data-sv="cards">⊞ Archetypes</button>
            <button type="button" class="mode-btn ${view === 'compare' ? 'active' : ''}" data-sv="compare">⚔ VS Battle</button>
            <button type="button" class="mode-btn ${view === 'table' ? 'active' : ''}" data-sv="table">☰ Quick Table</button>
          </div>
        </div>
      </div>

      <!-- 3-Tap Interactive Matcher -->
      <div class="style-quiz-card">
        <div class="row-between" style="margin-bottom:10px">
          <span style="font-family:var(--font-display);font-weight:700;font-size:15.5px">✨ 3-Tap Style Finder (Pick Your Vibe)</span>
          <span class="badge badge-bull mono">Live Match Engine</span>
        </div>
        <div class="grid grid-3" style="gap:12px">
          <div>
            <div class="xs dim" style="font-weight:700;text-transform:uppercase;margin-bottom:6px">1. Daily Time</div>
            <div class="row" style="gap:6px">
              <button class="pill-filter ${qTime === 'eod' ? 'active' : ''}" data-qt="eod">🌙 20m EOD</button>
              <button class="pill-filter ${qTime === 'code' ? 'active' : ''}" data-qt="code">🤖 Code/Auto</button>
              <button class="pill-filter ${qTime === 'live' ? 'active' : ''}" data-qt="live">⏱ Live Hrs</button>
            </div>
          </div>
          <div>
            <div class="xs dim" style="font-weight:700;text-transform:uppercase;margin-bottom:6px">2. Win Feel</div>
            <div class="row" style="gap:6px">
              <button class="pill-filter ${qVibe === 'smooth' ? 'active' : ''}" data-qv="smooth">😌 Frequent Wins</button>
              <button class="pill-filter ${qVibe === 'big' ? 'active' : ''}" data-qv="big">🚀 Giant Winners</button>
            </div>
          </div>
          <div>
            <div class="xs dim" style="font-weight:700;text-transform:uppercase;margin-bottom:6px">3. Playground</div>
            <div class="row" style="gap:6px">
              <button class="pill-filter ${qGoal === 'equities' ? 'active' : ''}" data-qg="equities">📈 Stocks</button>
              <button class="pill-filter ${qGoal === 'options' ? 'active' : ''}" data-qg="options">⚡ Options</button>
              <button class="pill-filter ${qGoal === 'quant' ? 'active' : ''}" data-qg="quant">🧮 Quant</button>
            </div>
          </div>
        </div>
        <div class="style-match-banner">
          <div class="row" style="gap:12px">
            <div style="font-size:34px">${best.meta.icon}</div>
            <div>
              <div class="xs text-bull" style="font-weight:800;text-transform:uppercase;letter-spacing:0.06em">🏆 Your #1 Match · ${best.matchPct}% Fit</div>
              <div style="font-family:var(--font-display);font-size:19px;font-weight:700">${best.name} <span class="muted" style="font-size:13.5px;font-weight:500">— ${best.meta.vibe}</span></div>
              <div class="xs muted">${best.meta.daily} · Win% ${best.winRate} · Payoff ${best.payoff}</div>
            </div>
          </div>
          <div class="row" style="gap:8px">
            <button class="btn btn-primary btn-sm" id="btn-go-strat">Open Playbook →</button>
            <button class="btn btn-sm" id="btn-ai-style">🤖 Ask AI: Build My Plan</button>
          </div>
        </div>
      </div>

      <div id="style-main"></div>
    `;

    el.querySelectorAll('[data-sv]').forEach(b => b.addEventListener('click', () => { view = b.dataset.sv; render(); }));
    el.querySelectorAll('[data-qt]').forEach(b => b.addEventListener('click', () => { qTime = b.dataset.qt; if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click'); render(); }));
    el.querySelectorAll('[data-qv]').forEach(b => b.addEventListener('click', () => { qVibe = b.dataset.qv; if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click'); render(); }));
    el.querySelectorAll('[data-qg]').forEach(b => b.addEventListener('click', () => { qGoal = b.dataset.qg; if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click'); render(); }));
    el.querySelector('#btn-go-strat').addEventListener('click', () => nav('strategies'));
    el.querySelector('#btn-ai-style').addEventListener('click', () => {
      if (window.TA_AI) TA_AI.open(`My #1 matched trading style is "${best.name}" (${best.meta.vibe}). I'm a Senior Software Engineer starting out. Give me a super fun, bite-sized 3-step week-1 starter plan for this style!`);
    });

    const main = el.querySelector('#style-main');

    if (view === 'cards') {
      main.innerHTML = `
        <div class="grid grid-3" style="margin-bottom:18px">
          ${ranked.map((t, i) => `
            <div class="arch-card ${i === 0 ? 'is-match' : ''} ${t.name === sel.name ? 'is-selected' : ''}" data-pick-style="${t.name}">
              <div class="row-between">
                <span style="font-size:26px">${t.meta.icon}</span>
                <div class="row" style="gap:5px">
                  ${i === 0 ? '<span class="badge badge-bull mono xs">🏆 #1 Match</span>' : ''}
                  <span class="badge mono xs">${t.matchPct}% fit</span>
                </div>
              </div>
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:15.5px;line-height:1.25">${t.name}</div>
                <div class="xs" style="color:${t.meta.color};font-weight:700">${t.meta.vibe} · ${t.horizon}</div>
              </div>
              <div class="chart-box" style="padding:6px 8px;border-radius:10px">${sparkSVG(t.meta.curve, t.meta.color)}</div>
              <div class="stack" style="gap:5px">
                <div class="arch-meter"><span class="muted">SWE Fit</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${t.sweFit * 20}%;background:var(--bull)"></div></div><span class="mono" style="text-align:right">${t.sweFit}/5</span></div>
                <div class="arch-meter"><span class="muted">Win Rate</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${t.meta.wrMid}%;background:var(--accent)"></div></div><span class="mono" style="text-align:right">${t.meta.wrMid}%</span></div>
                <div class="arch-meter"><span class="muted">Fee Pain</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${t.meta.feeScore}%;background:${t.meta.feeScore > 65 ? 'var(--bear)' : t.meta.feeScore > 35 ? 'var(--amber)' : 'var(--bull)'}"></div></div><span class="mono" style="text-align:right">${t.feeImpact.split(' ')[0]}</span></div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Deep Spotlight Inspector for Clicked Style -->
        <div class="card" style="border-color:${sel.meta.color};border-left:5px solid ${sel.meta.color}">
          <div class="row-between" style="margin-bottom:10px">
            <div class="row" style="gap:10px">
              <span style="font-size:28px">${sel.meta.icon}</span>
              <div>
                <h2 style="margin:0;font-family:var(--font-display);font-size:21px">${sel.name} <span class="muted" style="font-size:14px">· ${sel.meta.vibe}</span></h2>
                <div class="xs dim">${sel.bestMarket} · Horizon: ${sel.horizon} · Payoff: ${sel.payoff}</div>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" id="spot-ai">🤖 Explain This Style Like I’m 5</button>
          </div>
          <div class="grid grid-3" style="gap:10px">
            <div class="callout callout-info" style="margin:0"><strong>⏱ Daily Life</strong>${sel.meta.daily}</div>
            <div class="callout callout-tip" style="margin:0"><strong>💎 Real Edge Source</strong>${sel.edgeSource}</div>
            <div class="callout callout-danger" style="margin:0"><strong>⚠ #1 Beginner Trap</strong>${sel.meta.trap}</div>
          </div>
        </div>
      `;
      main.querySelectorAll('[data-pick-style]').forEach(c => c.addEventListener('click', () => {
        selName = c.dataset.pickStyle;
        if (window.TA_PLAYFUL) TA_PLAYFUL.playChime('click');
        render();
      }));
      main.querySelector('#spot-ai').addEventListener('click', () => {
        if (window.TA_AI) TA_AI.open(`Explain "${sel.name}" (${sel.meta.vibe}) in a fun, super simple way — what does a typical winning vs losing trade look like, and should a Senior SWE try it first?`);
      });
    }

    if (view === 'compare') {
      const cardCol = (item, sideId, curVal) => `
        <div class="card" style="border-top:4px solid ${item.meta.color}">
          <select id="${sideId}" style="margin-bottom:12px;font-weight:700">
            ${ranked.map(t => `<option value="${t.name}" ${t.name === curVal ? 'selected' : ''}>${t.meta.icon} ${t.name}</option>`).join('')}
          </select>
          <div class="xs" style="color:${item.meta.color};font-weight:700;margin-bottom:6px">${item.meta.vibe} · ${item.horizon}</div>
          <div class="chart-box" style="padding:8px;margin-bottom:12px">${sparkSVG(item.meta.curve, item.meta.color)}</div>
          <div class="stack" style="gap:8px">
            <div class="arch-meter"><span class="muted">SWE Fit</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${item.sweFit * 20}%;background:var(--bull)"></div></div><span class="mono">${item.sweFit}/5</span></div>
            <div class="arch-meter"><span class="muted">Win Rate</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${item.meta.wrMid}%;background:var(--accent)"></div></div><span class="mono">${item.meta.wrMid}%</span></div>
            <div class="arch-meter"><span class="muted">Fee Pain</span><div class="arch-meter-bar"><div class="arch-meter-fill" style="width:${item.meta.feeScore}%;background:${item.meta.feeScore > 65 ? 'var(--bear)' : 'var(--amber)'}"></div></div><span class="mono">${item.feeImpact}</span></div>
          </div>
          <hr class="sep"/>
          <div class="xs stack" style="gap:5px">
            <div><strong>Payoff:</strong> ${item.payoff}</div>
            <div><strong>Daily:</strong> ${item.meta.daily}</div>
            <div><strong>Edge:</strong> ${item.edgeSource}</div>
            <div class="text-bear"><strong>Trap:</strong> ${item.meta.trap}</div>
          </div>
        </div>`;
      main.innerHTML = `<div class="vs-arena">
        ${cardCol(itemA, 'vs-a', vsA)}
        <div class="vs-badge">VS</div>
        ${cardCol(itemB, 'vs-b', vsB)}
      </div>`;
      main.querySelector('#vs-a').addEventListener('change', e => { vsA = e.target.value; render(); });
      main.querySelector('#vs-b').addEventListener('change', e => { vsB = e.target.value; render(); });
    }

    if (view === 'table') {
      main.innerHTML = `<div class="card" style="padding:0;overflow:hidden"><div class="table-wrap" style="border:none;border-radius:0"><table>
        <thead><tr><th>Style</th><th>Horizon</th><th>SWE Fit</th><th>Win%</th><th>Payoff</th><th>Fees</th><th>Edge Source</th></tr></thead>
        <tbody>${ranked.map(t => `<tr><td><strong>${t.meta.icon} ${t.name}</strong></td><td class="mono small">${t.horizon}</td><td class="mono">${'★'.repeat(t.sweFit)}</td><td class="mono text-accent">${t.winRate}</td><td class="mono">${t.payoff}</td><td><span class="badge">${t.feeImpact}</span></td><td class="xs muted">${t.edgeSource}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    }
  };
  render();
};
