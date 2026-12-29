// Interactive Playful Trading Arcade — 3 Games (Candle Blitz, Pro Pattern Paper-Trading Sim, Risk Rapid-Fire)
window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.arcade = function (el, nav) {
  let game = 'chart';
  let score = 0, combo = 0, round = 0;

  // Game 1 state (Candle Blitz)
  let cTarget = null, cOpts = [], cResult = null;
  // Game 2 state (Real Chart-Pattern Simulator with Target, Stop-Loss & P&L Ledger)
  const SIM = window.TA_PATTERN_SIM;
  let ledger = SIM.loadLedger();
  let simRound = SIM.dealRound();
  let simSide = 'long'; // 'long' | 'short' | 'skip'
  let simSL = simRound.defaultLongSL;
  let simTP = simRound.defaultLongTP;
  let simRiskPct = 1;
  let simIncludeFees = true;
  let simClickMode = 'tp'; // 'tp' | 'sl'
  let simPhase = 'plan'; // 'plan' | 'replaying' | 'done'
  let simVisibleCount = simRound.preBars.length;
  let simOutcome = null;
  let simHintOpen = false;
  let replayTimer = null;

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

  const stopReplay = () => {
    if (replayTimer) { clearInterval(replayTimer); replayTimer = null; }
  };

  const resetSimLevelsForSide = (side) => {
    simSide = side;
    if (side === 'long') {
      simSL = simRound.defaultLongSL;
      simTP = simRound.defaultLongTP;
    } else if (side === 'short') {
      simSL = simRound.defaultShortSL;
      simTP = simRound.defaultShortTP;
    }
  };

  const pickChartRound = () => {
    stopReplay();
    simRound = SIM.dealRound();
    simSide = 'long';
    simSL = simRound.defaultLongSL;
    simTP = simRound.defaultLongTP;
    simPhase = 'plan';
    simVisibleCount = simRound.preBars.length;
    simOutcome = null;
    simHintOpen = false;
  };

  const fmtINR = (n) => {
    const sign = n < 0 ? '-' : (n > 0 ? '+' : '');
    return `${sign}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
  };
  const fmtEq = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

  pickCandleRound();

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

    el.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { stopReplay(); game = b.dataset.g; render(); }));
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
      const stats = SIM.statsFromLedger(ledger);
      const math = SIM.calcTradeMath({
        equity: ledger.equity,
        riskPct: simRiskPct,
        side: simSide === 'skip' ? 'long' : simSide,
        entry: simRound.entry,
        sl: simSL,
        tp: simTP,
        includeFees: simIncludeFees
      });
      const chartHtml = SIM.renderChart(simRound.allBars, simVisibleCount, {
        decisionIdx: simRound.preBars.length,
        entry: simRound.entry,
        sl: simSide === 'skip' ? null : simSL,
        tp: simSide === 'skip' ? null : simTP,
        side: simSide,
        keyLevel: simRound.keyLevel,
        keyLevelLabel: simRound.keyLevelLabel,
        showPatternGuide: simPhase === 'done' || simHintOpen,
        exitPrice: simOutcome && simOutcome.exitPrice != null ? simOutcome.exitPrice : null
      });

      const recentRows = ledger.trades.slice().reverse().slice(0, 15).map((t, i) => `
        <tr>
          <td class="mono">${ledger.trades.length - i}</td>
          <td><strong>${t.pattern}</strong></td>
          <td><span class="badge ${t.side === 'long' ? 'badge-bull' : 'badge-bear'}">${t.side.toUpperCase()}</span></td>
          <td class="mono">${t.qty}</td>
          <td class="mono">₹${t.entry}</td>
          <td class="mono text-bear">₹${t.sl}</td>
          <td class="mono text-bull">₹${t.tp}</td>
          <td class="mono">₹${t.exitPrice}</td>
          <td><span class="badge ${t.outcome === 'TARGET HIT' ? 'badge-bull' : (t.outcome === 'STOP LOSS' ? 'badge-bear' : 'badge-amber')}">${t.outcome}</span></td>
          <td class="mono ${t.rMult >= 0 ? 'text-bull' : 'text-bear'}">${t.rMult >= 0 ? '+' : ''}${t.rMult.toFixed(2)}R</td>
          <td class="mono ${t.netPnl >= 0 ? 'text-bull' : 'text-bear'}"><strong>${fmtINR(t.netPnl)}</strong></td>
        </tr>
      `).join('');

      body.innerHTML = `
        <!-- Live P&L Account Strip -->
        <div class="grid grid-4" style="gap:10px;margin-bottom:14px">
          <div class="kpi-card" style="padding:12px 14px">
            <div class="kpi-label">Paper Equity</div>
            <div class="kpi-value" style="font-size:20px">${fmtEq(ledger.equity)}</div>
            <div class="xs muted">Started ₹10,00,000</div>
          </div>
          <div class="kpi-card" style="padding:12px 14px;border-top-color:${stats.totalPnl >= 0 ? 'var(--bull)' : 'var(--bear)'}">
            <div class="kpi-label">Total Realized P&amp;L</div>
            <div class="kpi-value ${stats.totalPnl >= 0 ? 'text-bull' : 'text-bear'}" style="font-size:20px">${fmtINR(stats.totalPnl)}</div>
            <div class="xs mono ${stats.totalPnl >= 0 ? 'text-bull' : 'text-bear'}">${stats.returnPct >= 0 ? '+' : ''}${stats.returnPct.toFixed(2)}% · Fees ₹${Math.round(stats.totalFees).toLocaleString('en-IN')}</div>
          </div>
          <div class="kpi-card" style="padding:12px 14px">
            <div class="kpi-label">Deals &amp; Win Rate</div>
            <div class="kpi-value" style="font-size:20px">${stats.count ? stats.winRate + '%' : '—'}</div>
            <div class="xs muted">${stats.wins}W · ${stats.losses}L · ${stats.skipped} Skipped</div>
          </div>
          <div class="kpi-card" style="padding:12px 14px">
            <div class="kpi-label">Expectancy &amp; PF</div>
            <div class="kpi-value ${stats.avgR >= 0 ? 'text-bull' : 'text-bear'}" style="font-size:20px">${stats.count ? (stats.avgR >= 0 ? '+' : '') + stats.avgR.toFixed(2) + 'R' : '—'}</div>
            <div class="xs muted">Profit Factor: ${stats.count ? stats.profitFactor.toFixed(2) : '—'}</div>
          </div>
        </div>

        <div class="grid grid-asymmetric" style="gap:14px;align-items:start">
          <!-- Chart Panel -->
          <div class="card">
            <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
              <div>
                <h2 class="section-title" style="margin:0">${simPhase === 'done' ? `Pattern: ${simRound.def.name}` : 'Blind Chart Pattern Setup'}</h2>
                <div class="xs muted">${simPhase === 'done' ? `${simRound.def.family} · ${simRound.def.statNote}` : 'Read price structure &amp; volume — place your Stop-Loss &amp; Target before executing.'}</div>
              </div>
              <div class="row" style="gap:6px">
                ${simPhase === 'plan' ? `<button type="button" id="sim-hint-btn" class="btn btn-sm">${simHintOpen ? 'Hide Hint' : '💡 Hint'}</button>` : ''}
                <span class="badge ${simPhase === 'done' ? (simOutcome && simOutcome.netPnl > 0 ? 'badge-bull' : (simOutcome && simOutcome.skipped ? 'badge-accent' : 'badge-bear')) : 'badge-accent'} mono">
                  ${simPhase === 'replaying' ? 'Replaying…' : (simPhase === 'done' ? (simOutcome.skipped ? 'SKIPPED' : simOutcome.outcome) : `Entry ₹${simRound.entry}`)}
                </span>
              </div>
            </div>

            ${simHintOpen && simPhase === 'plan' ? `<div class="callout callout-info" style="margin:0 0 8px;padding:8px 11px;font-size:12.5px"><strong>Price-Action Hint:</strong> ${simRound.def.setupHint}</div>` : ''}

            ${simPhase === 'plan' && simSide !== 'skip' ? `
              <div class="row-between" style="margin-bottom:6px;flex-wrap:wrap;gap:6px">
                <div class="row" style="gap:6px">
                  <span class="xs muted" style="font-weight:700">Tap Chart sets:</span>
                  <button type="button" class="btn btn-sm ${simClickMode === 'tp' ? 'btn-bull' : ''}" data-cm="tp">🎯 Target (TP)</button>
                  <button type="button" class="btn btn-sm ${simClickMode === 'sl' ? 'btn-bear' : ''}" data-cm="sl">🛑 Stop-Loss (SL)</button>
                </div>
                <span class="xs dim mono">13 real patterns · 0.06% round-trip fee</span>
              </div>
            ` : ''}

            <div class="chart-box sim-chart-wrap">${chartHtml}</div>

            ${simPhase === 'done' && simOutcome ? `
              <div class="callout ${simOutcome.skipped ? 'callout-info' : (simOutcome.netPnl > 0 ? 'callout-tip' : 'callout-danger')}" style="margin-top:12px">
                <strong>${simOutcome.skipped
                  ? (simRound.def.bias === 'skip' ? '🎯 Smart Skip! Saved yourself from choppy chop.' : `⏭ Skipped — ${simRound.def.name} (${simRound.def.bias.toUpperCase()} bias)`)
                  : `${simOutcome.outcome} — Net P&amp;L: ${fmtINR(simOutcome.netPnl)} (${simOutcome.rMult >= 0 ? '+' : ''}${simOutcome.rMult.toFixed(2)}R)`}
                </strong>
                ${simOutcome.skipped ? '' : `<div class="xs mono" style="margin:3px 0 5px">Entry ₹${simRound.entry} → Exit ₹${simOutcome.exitPrice} · Qty ${simOutcome.qty} · Gross ${fmtINR(simOutcome.grossPnl)} · Fees ₹${simOutcome.fee}</div>`}
                <div>${simRound.def.lesson(simOutcome.skipped ? simRound.def.bias === 'skip' : simOutcome.netPnl > 0)}</div>
                <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="ch-next">Deal Next Pattern Chart →</button></div>
              </div>
            ` : ''}
          </div>

          <!-- Trade Ticket Panel -->
          <div class="card">
            <h3 class="section-title" style="margin-bottom:10px">🎯 Order Ticket</h3>

            <div class="row" style="gap:6px;margin-bottom:12px">
              <button type="button" class="btn btn-sm ${simSide === 'long' ? 'btn-bull' : ''}" style="flex:1" data-side="long" ${simPhase !== 'plan' ? 'disabled' : ''}>🚀 Long</button>
              <button type="button" class="btn btn-sm ${simSide === 'short' ? 'btn-bear' : ''}" style="flex:1" data-side="short" ${simPhase !== 'plan' ? 'disabled' : ''}>📉 Short</button>
              <button type="button" class="btn btn-sm ${simSide === 'skip' ? 'btn-primary' : ''}" style="flex:1" data-side="skip" ${simPhase !== 'plan' ? 'disabled' : ''}>⏭ Skip</button>
            </div>

            ${simSide === 'skip' ? `
              <div class="callout callout-info" style="margin-bottom:12px">
                <strong>No Trade / Skip Setup</strong>
                If a chart looks choppy, low-volume, or unclear, skipping protects real capital and avoids fee drag!
              </div>
              <button type="button" id="sim-exec" class="btn btn-primary" style="width:100%;padding:12px" ${simPhase !== 'plan' ? 'disabled' : ''}>Confirm Skip &amp; Reveal →</button>
            ` : `
              <div class="grid grid-2" style="gap:8px;margin-bottom:10px">
                <div class="field">
                  <label class="field-label text-bear">Stop-Loss (₹)</label>
                  <input type="number" step="0.5" id="sim-sl-inp" value="${simSL}" ${simPhase !== 'plan' ? 'disabled' : ''} />
                </div>
                <div class="field">
                  <label class="field-label text-bull">Target (₹)</label>
                  <input type="number" step="0.5" id="sim-tp-inp" value="${simTP}" ${simPhase !== 'plan' ? 'disabled' : ''} />
                </div>
              </div>

              <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:10px">
                <span class="xs dim" style="width:100%;font-weight:700">Quick Target Presets (R:R):</span>
                <button type="button" class="btn btn-sm" data-rr="1.5" ${simPhase !== 'plan' ? 'disabled' : ''}>1:1.5</button>
                <button type="button" class="btn btn-sm" data-rr="2" ${simPhase !== 'plan' ? 'disabled' : ''}>1:2</button>
                <button type="button" class="btn btn-sm" data-rr="3" ${simPhase !== 'plan' ? 'disabled' : ''}>1:3</button>
                <button type="button" class="btn btn-sm" id="sim-tight" ${simPhase !== 'plan' ? 'disabled' : ''}>Reset Levels</button>
              </div>

              <div class="field" style="margin-bottom:10px">
                <label class="field-label">Risk per Trade (% of Equity)</label>
                <div class="row" style="gap:6px">
                  ${[0.5, 1, 2].map(rp => `<button type="button" class="btn btn-sm ${simRiskPct === rp ? 'btn-primary' : ''}" style="flex:1" data-rp="${rp}" ${simPhase !== 'plan' ? 'disabled' : ''}>${rp}%</button>`).join('')}
                </div>
              </div>

              <label class="row xs muted" style="gap:6px;margin-bottom:10px;cursor:pointer">
                <input type="checkbox" id="sim-fee-chk" ${simIncludeFees ? 'checked' : ''} ${simPhase !== 'plan' ? 'disabled' : ''} />
                Include realistic 0.06% brokerage/STT/slippage
              </label>

              ${!math.valid ? `<div class="callout callout-danger" style="padding:8px 10px;margin-bottom:10px;font-size:12px">
                <strong>Invalid Levels:</strong> For ${simSide.toUpperCase()}, Stop-Loss must be ${simSide === 'long' ? 'below' : 'above'} Entry (₹${simRound.entry}) and Target must be ${simSide === 'long' ? 'above' : 'below'} Entry.
              </div>` : `
                <div class="sim-math-box">
                  <div class="row-between"><span class="xs muted">Shares (Qty)</span><strong class="mono">${math.qty}</strong></div>
                  <div class="row-between"><span class="xs muted">Position Value</span><span class="mono xs">₹${Math.round(math.notional).toLocaleString('en-IN')}</span></div>
                  <div class="row-between"><span class="xs muted">Reward : Risk</span><strong class="mono ${math.rr >= 1.5 ? 'text-bull' : 'text-amber'}">1 : ${math.rr.toFixed(2)}</strong></div>
                  <div class="row-between"><span class="xs muted">Max Loss (1R)</span><strong class="mono text-bear">-${fmtEq(math.maxLoss)}</strong></div>
                  <div class="row-between"><span class="xs muted">Target Profit</span><strong class="mono text-bull">+${fmtEq(math.potProfit)}</strong></div>
                </div>
                ${math.rr < 1.5 ? `<div class="xs text-amber" style="margin-bottom:8px">⚠ Low R:R (&lt;1.5). Pros usually demand at least 1:2!</div>` : ''}
              `}

              <button type="button" id="sim-exec" class="btn ${simSide === 'long' ? 'btn-bull' : 'btn-bear'}" style="width:100%;padding:12px" ${(!math.valid || simPhase !== 'plan') ? 'disabled' : ''}>
                ${simPhase === 'replaying' ? 'Replaying Bars…' : `Execute ${simSide === 'long' ? 'LONG' : 'SHORT'} · ${math.qty} Shares`}
              </button>
            `}

            <div class="row-between" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
              <span class="xs dim">Account persists locally</span>
              <button type="button" id="sim-reset-acct" class="btn btn-sm btn-ghost">↺ Reset ₹10L</button>
            </div>
          </div>
        </div>

        <!-- Equity Curve & Deal History -->
        <div class="grid grid-2" style="gap:14px;margin-top:14px">
          <div class="card">
            <h3 class="section-title" style="margin-bottom:8px">📈 Live Equity Curve</h3>
            ${SIM.renderEquityCurve(ledger)}
          </div>
          <div class="card">
            <h3 class="section-title" style="margin-bottom:8px">📋 Recent Pattern Variety (13 Setups)</h3>
            <div class="row" style="flex-wrap:wrap;gap:5px">
              ${SIM.PATTERN_DEFS.map(p => `<span class="badge xs ${p.bias === 'long' ? 'badge-bull' : (p.bias === 'short' ? 'badge-bear' : 'badge-amber')}">${p.name}</span>`).join('')}
            </div>
          </div>
        </div>

        ${ledger.trades.length ? `
          <div class="card" style="margin-top:14px">
            <h3 class="section-title" style="margin-bottom:8px">🧾 Deals Taken (${ledger.trades.length})</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Pattern</th><th>Side</th><th>Qty</th><th>Entry</th><th>SL</th><th>TP</th><th>Exit</th><th>Result</th><th>R</th><th>Net P&amp;L</th></tr></thead>
                <tbody>${recentRows}</tbody>
              </table>
            </div>
          </div>
        ` : ''}
      `;

      // Bind interactive chart tap-to-set SL / TP
      const svgEl = body.querySelector('#sim-chart-svg');
      if (svgEl && simPhase === 'plan' && simSide !== 'skip') {
        svgEl.style.cursor = 'crosshair';
        svgEl.addEventListener('click', (e) => {
          const rect = svgEl.getBoundingClientRect();
          const minP = parseFloat(svgEl.dataset.minp);
          const maxP = parseFloat(svgEl.dataset.maxp);
          const padT = parseFloat(svgEl.dataset.padt);
          const priceH = parseFloat(svgEl.dataset.priceh);
          const H = parseFloat(svgEl.dataset.h);
          const svgY = ((e.clientY - rect.top) / rect.height) * H;
          if (svgY < padT || svgY > priceH) return;
          const frac = 1 - (svgY - padT) / (priceH - padT);
          const clickedPx = SIM.roundPx(minP + frac * (maxP - minP));
          if (simClickMode === 'tp') simTP = clickedPx;
          else simSL = clickedPx;
          render();
        });
      }

      body.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => { simClickMode = b.dataset.cm; render(); }));
      body.querySelectorAll('[data-side]').forEach(b => b.addEventListener('click', () => { resetSimLevelsForSide(b.dataset.side); render(); }));
      body.querySelectorAll('[data-rp]').forEach(b => b.addEventListener('click', () => { simRiskPct = parseFloat(b.dataset.rp); render(); }));

      body.querySelectorAll('[data-rr]').forEach(b => b.addEventListener('click', () => {
        const mult = parseFloat(b.dataset.rr);
        const dist = Math.max(simRound.entry * 0.008, Math.abs(simRound.entry - simSL));
        simTP = SIM.roundPx(simSide === 'long' ? simRound.entry + dist * mult : simRound.entry - dist * mult);
        render();
      }));

      const tightBtn = body.querySelector('#sim-tight');
      if (tightBtn) tightBtn.addEventListener('click', () => { resetSimLevelsForSide(simSide); render(); });
      const hintBtn = body.querySelector('#sim-hint-btn');
      if (hintBtn) hintBtn.addEventListener('click', () => { simHintOpen = !simHintOpen; render(); });
      const feeChk = body.querySelector('#sim-fee-chk');
      if (feeChk) feeChk.addEventListener('change', () => { simIncludeFees = feeChk.checked; render(); });

      const slInp = body.querySelector('#sim-sl-inp');
      if (slInp) slInp.addEventListener('change', () => { const v = parseFloat(slInp.value); if (isFinite(v)) { simSL = SIM.roundPx(v); render(); } });
      const tpInp = body.querySelector('#sim-tp-inp');
      if (tpInp) tpInp.addEventListener('change', () => { const v = parseFloat(tpInp.value); if (isFinite(v)) { simTP = SIM.roundPx(v); render(); } });

      const execBtn = body.querySelector('#sim-exec');
      if (execBtn) execBtn.addEventListener('click', () => {
        if (simPhase !== 'plan') return;
        if (simSide === 'skip') {
          ledger.skipped = (ledger.skipped || 0) + 1;
          SIM.saveLedger(ledger);
          simPhase = 'done';
          simVisibleCount = simRound.allBars.length;
          const goodSkip = simRound.def.bias === 'skip';
          simOutcome = { skipped: true, netPnl: 0 };
          award(goodSkip, goodSkip ? 25 : 0);
          render();
          return;
        }
        const mNow = SIM.calcTradeMath({
          equity: ledger.equity, riskPct: simRiskPct, side: simSide,
          entry: simRound.entry, sl: simSL, tp: simTP, includeFees: simIncludeFees
        });
        if (!mNow.valid) return;
        const evalRes = SIM.evaluateTrade(simRound, simSide, simSL, simTP, mNow.qty, simIncludeFees);
        const stopCount = simRound.preBars.length + evalRes.exitBarIdx + 1;
        simPhase = 'replaying';
        render();

        stopReplay();
        replayTimer = setInterval(() => {
          simVisibleCount++;
          if (simVisibleCount >= Math.min(simRound.allBars.length, Math.max(stopCount, simRound.preBars.length + 1))) {
            stopReplay();
            simVisibleCount = simRound.allBars.length;
            simPhase = 'done';
            simOutcome = { ...evalRes, qty: mNow.qty, skipped: false };
            ledger.equity = Math.round(ledger.equity + evalRes.netPnl);
            ledger.trades.push({
              pattern: simRound.def.name,
              side: simSide,
              qty: mNow.qty,
              entry: simRound.entry,
              sl: simSL,
              tp: simTP,
              exitPrice: evalRes.exitPrice,
              outcome: evalRes.outcome,
              rMult: evalRes.rMult,
              fee: evalRes.fee,
              netPnl: evalRes.netPnl
            });
            SIM.saveLedger(ledger);
            award(evalRes.netPnl > 0, evalRes.netPnl > 0 ? 30 : 0);
          }
          render();
        }, 120);
      });

      const resetBtn = body.querySelector('#sim-reset-acct');
      if (resetBtn) resetBtn.addEventListener('click', () => {
        if (!confirm('Reset paper account back to ₹10,00,000 and clear deal history?')) return;
        ledger = SIM.resetLedger();
        pickChartRound();
        if (window.TA_TOAST) TA_TOAST('Paper account reset to ₹10,00,000.');
        render();
      });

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
