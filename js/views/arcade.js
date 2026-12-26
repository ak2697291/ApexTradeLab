// Interactive Playful Trading Arcade — 3 Fast Mini-Games (Candle Blitz, Call the Chart, Risk Rapid-Fire)
window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.arcade = function (el, nav) {
  let game = 'candles';
  let score = 0, combo = 0, round = 0;

  // Game 1 state (Candle Blitz)
  let cTarget = null, cOpts = [], cResult = null;
  // Game 2 state (Call the Chart)
  let chScenario = null, chRevealed = false, chPick = null;
  // Game 3 state (Risk Rapid-Fire)
  const RISK_CARDS = [
    { q: 'Account ₹10L · Risk 1% · Entry ₹500 · Stop ₹480. Exact shares?', opts: ['500 shares', '2,000 shares', '100 shares'], ans: 0, exp: '1R = ₹10,000. Stop dist = ₹20. 10,000 ÷ 20 = 500 shares!' },
    { q: 'Account drops -50%. Gain needed to break even?', opts: ['+50%', '+100%', '+75%'], ans: 1, exp: 'DD ÷ (1 − DD) = 0.5 ÷ 0.5 = +100%!' },
    { q: 'Earnings tonight · IV = 85% · You think stock rises +3%. Smartest move?', opts: ['Buy naked ATM call', 'Use debit/credit spread or skip IV crush', '10× leverage futures'], ans: 1, exp: 'IV collapse (85%→30%) easily wipes out +3% Delta gains!' },
    { q: 'You hit −2R daily loss limit before lunch. Pro move?', opts: ['Lock out & walk away', 'Double size to win it back', 'Remove stop-losses'], ans: 0, exp: 'Circuit breakers stop a normal -2R day from becoming a -15R blowup.' },
    { q: 'Price gaps BELOW your Stop-Limit sell floor (trigger 100, limit 99). Result?', opts: ['Filled at 100', 'Skipped / trapped unfilled!', 'Broker refunds'], ans: 1, exp: 'Stop-Limit turns into a resting limit order — gaps skip straight past it!' },
    { q: 'System has 35% win rate, Avg Win +3.5R, Avg Loss −1R. Profitable?', opts: ['No, <50% WR!', 'YES! +0.575R expectancy!', 'Break-even'], ans: 1, exp: '(0.35×3.5) − (0.65×1) = +0.575R per trade!' },
    { q: 'Stock jumps +3% while Open Interest surges +20%. Which quadrant?', opts: ['Short Covering', 'Long Buildup (Bullish!)', 'Long Unwinding'], ans: 1, exp: 'Price ↑ + OI ↑ means fresh buyers aggressively entering!' },
    { q: 'Bull market breakout happens on 0.5× average volume. Trust it?', opts: ['All-in immediately!', 'Suspect fakeout — wait for RVOL ≥ 1.5× or retest', 'Short with 5× margin'], ans: 1, exp: 'Low-volume breakouts lack institutional sponsorship and sweep stops frequently.' }
  ];
  let rIdx = 0, rResult = null;

  const pickCandleRound = () => {
    const pool = TA_CANDLESTICKS;
    cTarget = pool[Math.floor(Math.random() * pool.length)];
    const distractors = pool.filter(p => p.id !== cTarget.id).sort(() => Math.random() - 0.5).slice(0, 3);
    cOpts = [cTarget, ...distractors].sort(() => Math.random() - 0.5);
    cResult = null;
  };

  const pickChartRound = () => {
    const scenarios = [
      { regime: 'breakout', cut: 33, truth: 'long', label: 'Tight Bollinger Squeeze breaking higher on expanding volume!', tip: 'Notice compression bars 15–33 — coiled springs expand cleanly with volume.' },
      { regime: 'crash', cut: 22, truth: 'short', label: 'Structural CHoCH breakdown below support on heavy sell volume!', tip: 'Once support cracks with accelerating volume, avoid catching falling knives.' },
      { regime: 'meanrev', cut: 19, truth: 'long', label: 'Uptrend + sudden panic RSI(2) flush dip (Connors setup)!', tip: 'Short-term capitulation inside a rising macro trend frequently snaps back!' },
      { regime: 'range', cut: 28, truth: 'skip', label: 'Flat choppy sideways range with whipsawing EMAs!', tip: 'When ADX is low and swings overlap, trend entries just bleed fees — skipping IS alpha.' },
      { regime: 'uptrend', cut: 32, truth: 'long', label: 'Orderly HH/HL pullback right onto rising EMA 20!', tip: 'Low-volume pullbacks to dynamic trend support offer prime asymmetric R:R.' }
    ];
    chScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
    chRevealed = false; chPick = null;
  };

  pickCandleRound();
  pickChartRound();

  const award = (ok, basePts = 15) => {
    round++;
    if (ok) {
      combo++;
      const pts = basePts + (combo >= 3 ? 10 : 0);
      score += pts;
      TA_STORE.recordArcade(pts, combo);
      if (combo > 0 && combo % 3 === 0) TA_PLAYFUL.celebrate(`🔥 ${combo}× COMBO! +${pts} XP`, true);
      else { TA_PLAYFUL.playChime('success'); TA_PLAYFUL.floatXP(`+${pts} XP`); }
    } else {
      combo = 0;
      TA_PLAYFUL.playChime('wrong');
    }
  };

  const render = () => {
    const st = TA_STORE.getSummary();
    el.innerHTML = `
      <div class="page-hero" style="margin-bottom:16px">
        <div class="row-between">
          <div>
            <div class="row" style="gap:8px;margin-bottom:6px">
              <span class="badge badge-violet">🎮 Zero-Boredom Training</span>
              <span class="badge badge-amber mono">🔥 Combo: ${combo}×</span>
              <span class="badge badge-bull mono">Best: ${st.arcade.bestScore} pts</span>
            </div>
            <h1>Trading Arcade</h1>
            <p>Train real chart instincts, candlestick recognition, and risk-math reflexes in 60-second playable rounds — earn bonus XP &amp; unlock badges without boring lectures!</p>
          </div>
          <div class="kpi-card" style="min-width:130px;text-align:center;border-top-color:#fbbf24">
            <div class="kpi-label">Session Score</div>
            <div class="kpi-value text-amber">${score}</div>
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${game === 'candles' ? 'active' : ''}" data-g="candles">🕯 Candle Quiz Blitz</button>
        <button class="tab-btn ${game === 'chart' ? 'active' : ''}" data-g="chart">📈 Call the Next Move</button>
        <button class="tab-btn ${game === 'risk' ? 'active' : ''}" data-g="risk">⚡ Risk Rapid-Fire</button>
      </div>

      <div id="arcade-body"></div>
    `;

    el.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { game = b.dataset.g; render(); }));
    const body = el.querySelector('#arcade-body');

    if (game === 'candles') {
      body.innerHTML = `<div class="card" style="max-width:760px;margin:0 auto">
        <div class="row-between" style="margin-bottom:10px">
          <h2 class="section-title" style="margin:0">Identify This Candlestick Pattern!</h2>
          <span class="badge mono">${cTarget.candlesCount}-bar formation</span>
        </div>
        <div class="chart-box" style="max-width:440px;margin:0 auto 14px">${TA_VISUALS.candlestickSVG(cTarget, 340, 175)}</div>
        <div class="grid grid-2" style="gap:10px">
          ${cOpts.map(o => {
            let cls = 'btn';
            if (cResult) {
              if (o.id === cTarget.id) cls = 'btn btn-bull';
              else if (o.id === cResult.picked) cls = 'btn btn-bear';
            }
            return `<button class="${cls}" style="padding:13px" data-pick-c="${o.id}" ${cResult ? 'disabled' : ''}>${o.name}</button>`;
          }).join('')}
        </div>
        ${cResult ? `<div class="callout ${cResult.ok ? 'callout-tip' : 'callout-warn'}" style="margin-top:14px">
          <strong>${cResult.ok ? '🎯 Spot On!' : `Oops — that’s ${cTarget.name}`} (${cTarget.type} · ${cTarget.reversalRate}% Bulkowski Rev. Rate)</strong>
          ${cTarget.psychology}
          <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="c-next">Next Pattern →</button></div>
        </div>` : ''}
      </div>`;
      body.querySelectorAll('[data-pick-c]').forEach(b => b.addEventListener('click', () => {
        const ok = b.dataset.pickC === cTarget.id;
        cResult = { ok, picked: b.dataset.pickC };
        award(ok, 15);
        render();
      }));
      const nx = body.querySelector('#c-next');
      if (nx) nx.addEventListener('click', () => { pickCandleRound(); render(); });
    }

    if (game === 'chart') {
      const fullBars = TA_MATH.generateRegimeBars(chScenario.regime, 52);
      const shownBars = chRevealed ? fullBars : fullBars.slice(0, chScenario.cut);
      const win = chRevealed && chPick === chScenario.truth;
      body.innerHTML = `<div class="card">
        <div class="row-between" style="margin-bottom:10px">
          <div>
            <h2 class="section-title" style="margin:0">Read the Structure — What’s Your Call?</h2>
            <div class="xs muted">${chRevealed ? chScenario.label : 'Showing price up to the decision point (EMA 20 &amp; Bollinger Bands enabled).'}</div>
          </div>
          <span class="badge ${chRevealed ? (win ? 'badge-bull' : 'badge-amber') : 'badge-accent'}">${chRevealed ? (win ? '✓ Nailed It!' : `Best Play: ${chScenario.truth.toUpperCase()}`) : 'Decision Bar'}</span>
        </div>
        <div class="chart-box">${TA_VISUALS.interactiveOHLCChart(shownBars, { ema20: true, bb: true, showRSI: true })}</div>
        ${!chRevealed ? `<div class="row" style="justify-content:center;gap:12px;margin-top:16px">
          <button class="btn btn-bull" style="padding:12px 24px" data-ch="long">🚀 BUY (Long)</button>
          <button class="btn" style="padding:12px 24px" data-ch="skip">⏸ SKIP (No Edge)</button>
          <button class="btn btn-bear" style="padding:12px 24px" data-ch="short">📉 SHORT</button>
        </div>` : `<div class="callout ${win ? 'callout-tip' : 'callout-info'}" style="margin-top:14px">
          <strong>${win ? '🎉 +2R Playbook Call!' : `Good Rep! Ideal call was ${chScenario.truth.toUpperCase()}.`}</strong>
          ${chScenario.tip}
          <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="ch-next">Deal Next Chart →</button></div>
        </div>`}
      </div>`;
      body.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => {
        chPick = b.dataset.ch;
        chRevealed = true;
        award(chPick === chScenario.truth, 20);
        render();
      }));
      const nx = body.querySelector('#ch-next');
      if (nx) nx.addEventListener('click', () => { pickChartRound(); render(); });
    }

    if (game === 'risk') {
      const card = RISK_CARDS[rIdx % RISK_CARDS.length];
      body.innerHTML = `<div class="card" style="max-width:720px;margin:0 auto">
        <div class="row-between" style="margin-bottom:8px">
          <span class="badge badge-violet mono">Card ${(rIdx % RISK_CARDS.length) + 1} / ${RISK_CARDS.length}</span>
          <span class="badge badge-amber">⚡ Fast Instincts</span>
        </div>
        <h2 style="margin:6px 0 16px;font-family:var(--font-display);font-size:22px">${card.q}</h2>
        <div class="stack" style="gap:10px">
          ${card.opts.map((opt, oi) => {
            let cls = 'btn';
            if (rResult) {
              if (oi === card.ans) cls = 'btn btn-bull';
              else if (oi === rResult.picked) cls = 'btn btn-bear';
            }
            return `<button class="${cls}" style="padding:13px;justify-content:flex-start" data-rk="${oi}" ${rResult ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${opt}</button>`;
          }).join('')}
        </div>
        ${rResult ? `<div class="callout ${rResult.ok ? 'callout-tip' : 'callout-warn'}" style="margin-top:14px">
          <strong>${rResult.ok ? '✓ Pro Instinct!' : '✗ Careful!'}</strong> ${card.exp}
          <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="rk-next">Next Rapid-Fire Card →</button></div>
        </div>` : ''}
      </div>`;
      body.querySelectorAll('[data-rk]').forEach(b => b.addEventListener('click', () => {
        const picked = +b.dataset.rk;
        const ok = picked === card.ans;
        rResult = { ok, picked };
        award(ok, 15);
        render();
      }));
      const nx = body.querySelector('#rk-next');
      if (nx) nx.addEventListener('click', () => { rIdx++; rResult = null; render(); });
    }
  };
  render();
};
