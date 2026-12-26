// Interactive Inline Labs Embedded Inside Every Theory Module (M0–M6)
window.TA_LESSON_LABS = (function () {
  function mount(container, modId) {
    if (!container) return;
    if (modId === 'm0-microstructure') return mountM0(container);
    if (modId === 'm1-trading-types') return mountM1(container);
    if (modId === 'm2-risk-math') return mountM2(container);
    if (modId === 'm3-price-action') return mountM3(container);
    if (modId === 'm4-indicators') return mountM4(container);
    if (modId === 'm5-options') return mountM5(container);
    if (modId === 'm6-quant-psychology') return mountM6(container);
    if (modId === 'm5-fundamentals-macro') return mountM5Macro(container);
    if (modId === 'm6-futures-margin') return mountM6Futures(container);
    if (modId === 'm7-options') return mountM5(container);
    if (modId === 'm8-quant-engineering') return mountM6(container);
    if (modId === 'm9-psychology-playbook') return mountM9Psych(container);
  }

  // M0: Order Book Simulator + Fee/Turnover Drag Calculator
  function mountM0(el) {
    let fee = { tradesMo: 60, grossPct: 0.25, spreadBps: 5, commPct: 0.06, taxPct: 0.05 };
    const asks = [{ p: 100.30, s: 2500 }, { p: 100.20, s: 1800 }, { p: 100.10, s: 1200 }, { p: 100.05, s: 900 }];
    const bids = [{ p: 100.00, s: 1000 }, { p: 99.95, s: 1400 }, { p: 99.85, s: 2000 }, { p: 99.70, s: 2800 }];
    const mid = 100.025, maxS = 2800;

    el.innerHTML = `
      <div class="card" style="background:var(--chart-bg)">
        <div class="row-between" style="margin-bottom:10px">
          <h3 class="section-title" style="margin:0">⚡ Interactive Lab 1: Order Book &amp; Slippage Simulator</h3>
          <span class="badge badge-accent">Live Matching Engine</span>
        </div>
        <div class="grid grid-2" style="gap:16px">
          <div id="ob-book">
            <div class="xs dim mono" style="display:grid;grid-template-columns:1fr 1fr 1fr;padding:0 8px 4px"><span>PRICE</span><span>QTY</span><span style="text-align:right">SIDE</span></div>
            ${asks.map(a => `<div class="ob-row"><div class="ob-depth" style="background:var(--bear);width:${(a.s / maxS) * 100}%"></div><span class="text-bear">${a.p.toFixed(2)}</span><span>${a.s}</span><span style="text-align:right" class="dim">ASK</span></div>`).join('')}
            <div style="text-align:center;font-family:var(--font-mono);font-size:11.5px;padding:6px;margin:4px 0;background:var(--surface-2);border-radius:4px">Spread: <strong>0.05</strong> (5 bps) · Mid: <strong>${mid.toFixed(3)}</strong></div>
            ${bids.map(b => `<div class="ob-row"><div class="ob-depth" style="background:var(--bull);width:${(b.s / maxS) * 100}%"></div><span class="text-bull">${b.p.toFixed(2)}</span><span>${b.s}</span><span style="text-align:right" class="dim">BID</span></div>`).join('')}
          </div>
          <div class="stack" style="gap:10px">
            <div class="field">
              <div class="field-label"><span>Order Quantity (shares)</span><span id="ob-qty-val" class="field-val">1500</span></div>
              <input id="ob-qty" type="range" min="200" max="6000" step="100" value="1500" />
            </div>
            <div class="row">
              <button id="ob-mkt-buy" class="btn btn-bull btn-sm">Market Buy</button>
              <button id="ob-mkt-sell" class="btn btn-bear btn-sm">Market Sell</button>
              <button id="ob-limit-buy" class="btn btn-sm">Limit Buy @ 100.00</button>
            </div>
            <div id="ob-result" class="callout callout-info" style="margin:0"><strong>Execution Log</strong>Fire a 500 vs 4,500-share Market Buy to watch slippage jump!</div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div class="row-between" style="margin-bottom:8px">
          <h3 class="section-title" style="margin:0">💸 Interactive Lab 2: Turnover &amp; Fee Drag Simulator</h3>
          <div class="row" style="gap:6px">
            <button class="btn btn-sm" data-fp="scalp">Scalper (400/mo)</button>
            <button class="btn btn-sm" data-fp="swing">Swing (12/mo)</button>
          </div>
        </div>
        <div id="fee-body"></div>
      </div>`;

    const qtyEl = el.querySelector('#ob-qty');
    const qtyVal = el.querySelector('#ob-qty-val');
    const resEl = el.querySelector('#ob-result');
    qtyEl.addEventListener('input', () => qtyVal.textContent = qtyEl.value);
    const simMarket = (side) => {
      let rem = +qtyEl.value, cost = 0, filled = 0;
      const book = side === 'buy' ? [...asks].reverse() : bids;
      const fills = [];
      for (const lvl of book) {
        if (rem <= 0) break;
        const take = Math.min(rem, lvl.s);
        fills.push(`${take}@${lvl.p.toFixed(2)}`);
        cost += take * lvl.p; filled += take; rem -= take;
      }
      const avg = filled ? cost / filled : 0;
      const slip = side === 'buy' ? avg - mid : mid - avg;
      resEl.className = 'callout ' + (slip > 0.08 ? 'callout-warn' : 'callout-tip');
      resEl.innerHTML = `<strong>Market ${side.toUpperCase()} (${filled} sh)</strong>Avg: <code>${avg.toFixed(3)}</code> · Slippage: <code>${slip.toFixed(3)} (${((slip / mid) * 10000).toFixed(1)} bps)</code><br/><span class="xs muted">${fills.join(' → ')}</span>`;
    };
    el.querySelector('#ob-mkt-buy').addEventListener('click', () => simMarket('buy'));
    el.querySelector('#ob-mkt-sell').addEventListener('click', () => simMarket('sell'));
    el.querySelector('#ob-limit-buy').addEventListener('click', () => {
      resEl.className = 'callout callout-info';
      resEl.innerHTML = `<strong>Limit Buy Resting @ 100.00</strong>Zero spread cost if filled (maker order). Risk: price runs up without you.`;
    });

    const renderFee = () => {
      const frictionPct = (fee.spreadBps / 100) + fee.commPct + fee.taxPct;
      const netPct = fee.grossPct - frictionPct;
      const moGross = fee.tradesMo * fee.grossPct;
      const moCost = fee.tradesMo * frictionPct;
      const moNet = fee.tradesMo * netPct;
      el.querySelector('#fee-body').innerHTML = `
        <div class="grid grid-3" style="gap:10px;margin-bottom:12px">
          <div class="field"><div class="field-label"><span>Trades / Month</span><span class="field-val">${fee.tradesMo}</span></div><input type="range" id="f-n" min="4" max="500" step="4" value="${fee.tradesMo}"/></div>
          <div class="field"><div class="field-label"><span>Gross Edge / Trade</span><span class="field-val">${fee.grossPct.toFixed(2)}%</span></div><input type="range" id="f-g" min="0.05" max="2.0" step="0.05" value="${fee.grossPct}"/></div>
          <div class="field"><div class="field-label"><span>Spread (bps RT)</span><span class="field-val">${fee.spreadBps} bps</span></div><input type="range" id="f-sp" min="1" max="40" step="1" value="${fee.spreadBps}"/></div>
          <div class="field"><div class="field-label"><span>Brokerage RT %</span><span class="field-val">${fee.commPct.toFixed(2)}%</span></div><input type="range" id="f-cm" min="0" max="0.3" step="0.01" value="${fee.commPct}"/></div>
          <div class="field"><div class="field-label"><span>STT / Taxes / Slip %</span><span class="field-val">${fee.taxPct.toFixed(2)}%</span></div><input type="range" id="f-tx" min="0" max="0.4" step="0.01" value="${fee.taxPct}"/></div>
        </div>
        <div class="stat-pill-grid">
          <div class="stat-mini"><div class="stat-mini-k">RT Friction / Trade</div><div class="stat-mini-v text-amber">-${frictionPct.toFixed(2)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Net Edge / Trade</div><div class="stat-mini-v ${netPct >= 0 ? 'text-bull' : 'text-bear'}">${netPct >= 0 ? '+' : ''}${netPct.toFixed(2)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Monthly Gross</div><div class="stat-mini-v text-accent">+${moGross.toFixed(1)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Monthly Fees Paid</div><div class="stat-mini-v text-bear">-${moCost.toFixed(1)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Monthly Net</div><div class="stat-mini-v ${moNet >= 0 ? 'text-bull' : 'text-bear'}">${moNet >= 0 ? '+' : ''}${moNet.toFixed(1)}%</div></div>
        </div>`;
      el.querySelector('#f-n').addEventListener('input', e => { fee.tradesMo = +e.target.value; renderFee(); });
      el.querySelector('#f-g').addEventListener('input', e => { fee.grossPct = +e.target.value; renderFee(); });
      el.querySelector('#f-sp').addEventListener('input', e => { fee.spreadBps = +e.target.value; renderFee(); });
      el.querySelector('#f-cm').addEventListener('input', e => { fee.commPct = +e.target.value; renderFee(); });
      el.querySelector('#f-tx').addEventListener('input', e => { fee.taxPct = +e.target.value; renderFee(); });
    };
    el.querySelectorAll('[data-fp]').forEach(b => b.addEventListener('click', () => {
      fee = b.dataset.fp === 'scalp'
        ? { tradesMo: 400, grossPct: 0.12, spreadBps: 5, commPct: 0.06, taxPct: 0.05 }
        : { tradesMo: 12, grossPct: 1.40, spreadBps: 5, commPct: 0.06, taxPct: 0.05 };
      renderFee();
    }));
    renderFee();
  }

  // M1: Personal Trading Style Matcher
  function mountM1(el) {
    let time = 'eod', psych = 'highwr', code = 'yes';
    const render = () => {
      const scored = [
        { name: 'Systematic Swing Mean Reversion (RSI-2)', s: (time === 'eod' ? 4 : 2) + (psych === 'highwr' ? 4 : 1) + (code === 'yes' ? 3 : 1), why: '20 min EOD, ~76% win rate, 100% Python automatable!' },
        { name: 'Discretionary Swing Trend Pullbacks', s: (time === 'eod' ? 4 : 2) + (psych === 'asym' ? 3 : 2) + (code === 'no' ? 3 : 1), why: 'Low fees, zero leverage needed, clean chart structure around your job.' },
        { name: 'Systematic Donchian / Trend Following', s: (time === 'eod' ? 4 : 2) + (psych === 'asym' ? 5 : 0) + (code === 'yes' ? 4 : 1), why: 'Classic quant convexity — absorbs 35% WR for giant +5R–10R runners.' },
        { name: '45-DTE Mechanical Iron Condors', s: (time === 'eod' ? 3 : 2) + (psych === 'highwr' ? 4 : 0) + (code === 'yes' ? 2 : 2), why: 'High win rate (~78%), harvests VRP — add only after mastering spot & Greeks.' },
        { name: 'Intraday ORB + VWAP Momentum', s: (time === 'live' ? 5 : 0) + (psych === 'asym' ? 3 : 2) + (code === 'yes' ? 1 : 2), why: 'Needs live market-open presence; flat before close (no overnight gap risk).' }
      ].sort((a, b) => b.s - a.s);
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">🎯 Interactive Style Matcher — Pick Your Best Fit</h3>
        <div class="grid grid-3" style="gap:10px;margin-bottom:14px">
          <div class="field"><label class="field-label">Available Time</label><select id="sm-time"><option value="eod" ${time === 'eod' ? 'selected' : ''}>20–30 min/day (After Work)</option><option value="live" ${time === 'live' ? 'selected' : ''}>2–4 hrs during live market</option></select></div>
          <div class="field"><label class="field-label">Psychological Preference</label><select id="sm-psych"><option value="highwr" ${psych === 'highwr' ? 'selected' : ''}>Frequent smaller wins (70–80% WR)</option><option value="asym" ${psych === 'asym' ? 'selected' : ''}>Small cuts + huge winners (35–45% WR)</option></select></div>
          <div class="field"><label class="field-label">Want Code / Rules?</label><select id="sm-code"><option value="yes" ${code === 'yes' ? 'selected' : ''}>Yes — Systematic / Python</option><option value="no" ${code === 'no' ? 'selected' : ''}>Prefer discretionary charts</option></select></div>
        </div>
        <div class="stack" style="gap:8px">
          ${scored.slice(0, 3).map((item, i) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:8px;background:var(--surface);border:1px solid ${i === 0 ? 'var(--bull)' : 'var(--border)'}">
            <div><span class="badge ${i === 0 ? 'badge-bull' : ''}" style="margin-right:6px">#${i + 1}</span><strong>${item.name}</strong><div class="xs muted" style="margin-top:2px">${item.why}</div></div>
            <span class="mono small text-accent">${Math.round((item.s / 13) * 100)}% fit</span>
          </div>`).join('')}
        </div>
      </div>`;
      el.querySelector('#sm-time').addEventListener('change', e => { time = e.target.value; render(); });
      el.querySelector('#sm-psych').addEventListener('change', e => { psych = e.target.value; render(); });
      el.querySelector('#sm-code').addEventListener('change', e => { code = e.target.value; render(); });
    };
    render();
  }

  // M2: Interactive Breakeven Frontier + Kelly Curve + Drawdown Cliff
  function mountM2(el) {
    let wr = 45, rr = 2.0, corr = 0.85;
    const render = () => {
      const exp = TA_MATH.expectancy(wr, rr, 1);
      const be = (1 / (1 + rr)) * 100;
      const kelly = TA_MATH.kellyFraction(wr, rr, 1) * 100;
      const effRisk5 = 1 * Math.sqrt(5 + 20 * corr); // portfolio std-dev multiplier intuition
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">📊 Interactive Lab: Breakeven Frontier &amp; Kelly Growth Curve</h3>
        <div class="grid grid-2" style="gap:12px;margin-bottom:12px">
          <div class="field"><div class="field-label"><span>Win Rate (%)</span><span class="field-val">${wr}%</span></div><input type="range" id="m2-wr" min="15" max="85" step="1" value="${wr}"/></div>
          <div class="field"><div class="field-label"><span>Avg Win Payoff (R)</span><span class="field-val">${rr.toFixed(1)}R</span></div><input type="range" id="m2-rr" min="0.4" max="4.0" step="0.1" value="${rr}"/></div>
        </div>
        <div class="grid grid-2" style="gap:12px">
          <div class="chart-box">${TA_LESSON_VISUALS.breakevenCurveSVG(wr, rr)}</div>
          <div class="chart-box">${TA_LESSON_VISUALS.kellyCurveSVG(wr, rr)}</div>
        </div>
        <div class="stat-pill-grid" style="margin-top:12px">
          <div class="stat-mini"><div class="stat-mini-k">Expectancy (R)</div><div class="stat-mini-v ${exp >= 0 ? 'text-bull' : 'text-bear'}">${exp >= 0 ? '+' : ''}${exp.toFixed(2)}R</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Breakeven Win%</div><div class="stat-mini-v text-amber">${be.toFixed(1)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Full Kelly</div><div class="stat-mini-v text-violet">${kelly.toFixed(1)}%</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Safe ¼ Kelly</div><div class="stat-mini-v text-bull">${(kelly / 4).toFixed(1)}%</div></div>
        </div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="row-between" style="margin-bottom:6px"><h3 class="section-title" style="margin:0">🔗 Hidden Correlation Risk Check (5 Positions × 1% Each)</h3><span class="mono small text-bear">Effective Vol Multiplier: ${effRisk5.toFixed(2)}× (vs √5 = 2.24× independent)</span></div>
        <div class="field"><div class="field-label"><span>Pairwise Correlation (0 = truly independent, 0.9 = 5 tech stocks!)</span><span class="field-val">${corr.toFixed(2)}</span></div><input type="range" id="m2-corr" min="0" max="1" step="0.05" value="${corr}"/></div>
        <div class="progress-bar" style="margin-top:8px;height:12px"><div class="progress-fill" style="width:${(effRisk5 / 5) * 100}%;background:${corr > 0.6 ? 'var(--bear)' : corr > 0.3 ? 'var(--amber)' : 'var(--bull)'}"></div></div>
      </div>
      <div class="card" style="margin-top:14px"><h3 class="section-title">📉 Drawdown Recovery Asymmetry Cliff</h3><div class="chart-box">${TA_VISUALS.drawdownCurveSVG()}</div></div>`;
      el.querySelector('#m2-wr').addEventListener('input', e => { wr = +e.target.value; render(); });
      el.querySelector('#m2-rr').addEventListener('input', e => { rr = +e.target.value; render(); });
      el.querySelector('#m2-corr').addEventListener('input', e => { corr = +e.target.value; render(); });
    };
    render();
  }

  // M3: Interactive Candlestick Anatomy Builder + Multi-Timeframe Confluence Checker
  function mountM3(el) {
    let o = 48, c = 68, h = 72, l = 20;
    let htf = 'up', ttf = 'pullback', ltf = 'confirm';

    const render = () => {
      h = Math.max(h, o, c); l = Math.min(l, o, c);
      const range = Math.max(1, h - l);
      const body = Math.abs(c - o);
      const upper = h - Math.max(o, c);
      const lower = Math.min(o, c) - l;
      const bodyPct = (body / range) * 100;
      const upPct = (upper / range) * 100;
      const loPct = (lower / range) * 100;
      const bull = c >= o;
      let label = bull ? 'Bullish Expansion Candle' : 'Bearish Expansion Candle';
      let story = bull ? 'Buyers controlled open-to-close.' : 'Sellers controlled open-to-close.';
      if (bodyPct < 12 && upPct > 45 && loPct > 20) { label = 'Long-Legged Doji (Indecision)'; story = 'Both sides fought violently and ended near stalemate. Wait for breakout confirmation!'; }
      else if (bodyPct < 12 && upPct > 65) { label = 'Gravestone Doji (~51% Rev)'; story = 'Sellers rejected a rally back to open. Random standalone unless at major resistance!'; }
      else if (loPct > 55 && upPct < 18) { label = 'Hammer / Pin Bar (~60% Rev)'; story = 'Sellers plunged price lower, then aggressive demand absorbed everything and snapped back up!'; }
      else if (upPct > 55 && loPct < 18) { label = 'Shooting Star (~59% Rev)'; story = 'Late buyers got trapped on a rejected upper spike—signals supply overhead!'; }
      else if (bodyPct > 85) { label = bull ? 'Bullish Marubozu' : 'Bearish Marubozu'; story = 'One-sided institutional conviction with almost zero rejection wicks.'; }

      const mapY = v => 18 + (1 - v / 100) * 164;
      const col = bull ? 'var(--bull)' : 'var(--bear)';
      const score = (htf === 'up' ? 35 : htf === 'range' ? 15 : 0) + (ttf === 'pullback' ? 35 : ttf === 'breakout' ? 28 : 5) + (ltf === 'confirm' ? 30 : 0);

      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">🕯 Interactive Lab: Build &amp; Diagnose Any Candlestick!</h3>
        <div class="grid grid-asymmetric" style="gap:16px;align-items:center">
          <div class="stack" style="gap:9px">
            <div class="field"><div class="field-label"><span>High</span><span class="field-val">${h}</span></div><input type="range" id="cb-h" min="10" max="98" value="${h}"/></div>
            <div class="field"><div class="field-label"><span>Open</span><span class="field-val">${o}</span></div><input type="range" id="cb-o" min="5" max="95" value="${o}"/></div>
            <div class="field"><div class="field-label"><span>Close</span><span class="field-val">${c}</span></div><input type="range" id="cb-c" min="5" max="95" value="${c}"/></div>
            <div class="field"><div class="field-label"><span>Low</span><span class="field-val">${l}</span></div><input type="range" id="cb-l" min="2" max="90" value="${l}"/></div>
            <div class="row" style="gap:6px">
              <button class="btn btn-sm" data-cp="hammer">Hammer</button>
              <button class="btn btn-sm" data-cp="star">Shooting Star</button>
              <button class="btn btn-sm" data-cp="doji">Doji</button>
              <button class="btn btn-sm" data-cp="maru">Marubozu</button>
            </div>
            <div class="callout callout-info" style="margin:0"><strong>${label}</strong>${story}<div class="xs mono muted" style="margin-top:4px">Upper Wick: ${upPct.toFixed(0)}% · Body: ${bodyPct.toFixed(0)}% · Lower Wick: ${loPct.toFixed(0)}%</div></div>
          </div>
          <div class="chart-box" style="max-width:260px;margin:0 auto;width:100%">
            <svg viewBox="0 0 220 200" role="img" aria-label="Custom built candlestick">
              <rect width="220" height="200" rx="8" fill="var(--chart-bg)"/>
              <line x1="110" y1="${mapY(h)}" x2="110" y2="${mapY(l)}" stroke="${col}" stroke-width="3.5"/>
              <rect x="74" y="${mapY(Math.max(o, c))}" width="72" height="${Math.max(3, mapY(Math.min(o, c)) - mapY(Math.max(o, c)))}" rx="3" fill="${col}"/>
              <text x="160" y="${mapY(h) + 4}" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">H ${h}</text>
              <text x="160" y="${mapY(l) + 4}" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">L ${l}</text>
              <text x="64" y="${mapY(o) + 4}" text-anchor="end" font-size="9.5" fill="var(--text-muted)" font-family="var(--font-mono)">O ${o}</text>
              <text x="64" y="${mapY(c) + 4}" text-anchor="end" font-size="9.5" fill="${col}" font-weight="700" font-family="var(--font-mono)">C ${c}</text>
            </svg>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div class="row-between" style="margin-bottom:8px"><h3 class="section-title" style="margin:0">🔭 Multi-Timeframe Confluence Scorer (Long Setup)</h3><span class="badge ${score >= 80 ? 'badge-bull' : score >= 50 ? 'badge-amber' : 'badge-bear'} mono">Score: ${score}/100</span></div>
        <div class="grid grid-3" style="gap:10px">
          <div class="field"><label class="field-label">Higher TF (Weekly/Daily)</label><select id="mtf-h"><option value="up" ${htf === 'up' ? 'selected' : ''}>Uptrend (HH + HL)</option><option value="range" ${htf === 'range' ? 'selected' : ''}>Sideways Range</option><option value="down" ${htf === 'down' ? 'selected' : ''}>Downtrend (LH + LL)</option></select></div>
          <div class="field"><label class="field-label">Trading TF Setup</label><select id="mtf-t"><option value="pullback" ${ttf === 'pullback' ? 'selected' : ''}>Low-Vol Pullback to Support</option><option value="breakout" ${ttf === 'breakout' ? 'selected' : ''}>Tight Base Breakout</option><option value="mid" ${ttf === 'mid' ? 'selected' : ''}>Extended Mid-Air Chase</option></select></div>
          <div class="field"><label class="field-label">Lower TF Trigger</label><select id="mtf-l"><option value="confirm" ${ltf === 'confirm' ? 'selected' : ''}>CHoCH + High-Vol Close</option><option value="none" ${ltf === 'none' ? 'selected' : ''}>No confirmation yet</option></select></div>
        </div>
        <div class="progress-bar" style="margin-top:10px"><div class="progress-fill" style="width:${score}%"></div></div>
        <p class="xs muted" style="margin:6px 0 0">${score >= 80 ? 'A+ Confluence: Proceed with 0.5%–1.0% predefined risk.' : score >= 50 ? 'B Setup: Reduce size or wait for confirmation close.' : 'Skip / Do NOT Trade: Fighting HTF trend or chasing mid-air.'}</p>
      </div>`;
      el.querySelector('#cb-h').addEventListener('input', e => { h = +e.target.value; render(); });
      el.querySelector('#cb-o').addEventListener('input', e => { o = +e.target.value; render(); });
      el.querySelector('#cb-c').addEventListener('input', e => { c = +e.target.value; render(); });
      el.querySelector('#cb-l').addEventListener('input', e => { l = +e.target.value; render(); });
      el.querySelectorAll('[data-cp]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.cp === 'hammer') { o = 68; c = 76; h = 79; l = 18; }
        if (b.dataset.cp === 'star') { o = 30; c = 24; h = 86; l = 21; }
        if (b.dataset.cp === 'doji') { o = 50; c = 51; h = 85; l = 16; }
        if (b.dataset.cp === 'maru') { o = 18; c = 86; h = 88; l = 17; }
        render();
      }));
      el.querySelector('#mtf-h').addEventListener('change', e => { htf = e.target.value; render(); });
      el.querySelector('#mtf-t').addEventListener('change', e => { ttf = e.target.value; render(); });
      el.querySelector('#mtf-l').addEventListener('change', e => { ltf = e.target.value; render(); });
    };
    render();
  }

  // M4: Live Mini Indicator Regime Lab
  function mountM4(el) {
    let reg = 'uptrend';
    let opts = { ema20: true, ema50: true, bb: true, vwap: false, showRSI: true };
    const render = () => {
      const bars = TA_MATH.generateRegimeBars(reg, 64);
      const tips = {
        uptrend: '<strong>Watch RSI(14) stay pinned 45–80!</strong> Selling "overbought RSI > 70" fails catastrophically here.',
        range: '<strong>Watch EMA 20/50 whipsaw!</strong> Trend crossovers bleed constantly; BB extremes & RSI 30/70 shine.',
        breakout: '<strong>Watch the Bollinger Squeeze!</strong> Tight compression precedes explosive expansion on 2.4× volume.'
      };
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <div class="row-between" style="margin-bottom:8px">
          <h3 class="section-title" style="margin:0">🎛 Interactive Lab: Watch Indicators Succeed — and Fail!</h3>
          <div class="row" style="gap:6px">
            ${[['uptrend', 'Uptrend'], ['range', 'Choppy Range'], ['breakout', 'BB Squeeze']].map(([k, l]) => `<button class="pill-filter ${reg === k ? 'active' : ''}" data-mr="${k}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="row" style="gap:12px;margin-bottom:10px">
          ${[['ema20', 'EMA 20'], ['ema50', 'EMA 50'], ['bb', 'Bollinger Bands'], ['vwap', 'VWAP'], ['showRSI', 'RSI(14)']].map(([k, l]) => `<label class="row xs" style="cursor:pointer;gap:5px"><input type="checkbox" data-mo="${k}" ${opts[k] ? 'checked' : ''} style="width:14px;height:14px;accent-color:var(--accent)"/>${l}</label>`).join('')}
        </div>
        <div class="chart-box">${TA_VISUALS.interactiveOHLCChart(bars, opts)}</div>
        <div class="callout callout-warn" style="margin-top:10px;margin-bottom:0">${tips[reg]}</div>
      </div>`;
      el.querySelectorAll('[data-mr]').forEach(b => b.addEventListener('click', () => { reg = b.dataset.mr; render(); }));
      el.querySelectorAll('[data-mo]').forEach(cb => cb.addEventListener('change', () => { opts[cb.dataset.mo] = cb.checked; render(); }));
    };
    render();
  }

  // M5: Option Value Decomposer (Intrinsic vs Extrinsic) + Live Theta Curve
  function mountM5(el) {
    let type = 'call', S = 100, K = 100, dte = 30, iv = 30;
    const render = () => {
      const g = TA_MATH.bs(S, K, Math.max(dte, 0.01) / 365, 0.05, iv / 100, type);
      const intrinsic = type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
      const extrinsic = Math.max(0, g.price - intrinsic);
      const intPct = g.price > 0 ? (intrinsic / g.price) * 100 : 0;
      const extPct = 100 - intPct;
      const money = (type === 'call' ? S > K + 1 : S < K - 1) ? 'ITM' : Math.abs(S - K) <= 1 ? 'ATM' : 'OTM';

      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <div class="row-between" style="margin-bottom:10px">
          <h3 class="section-title" style="margin:0">⚡ Interactive Lab: Option Price Decomposer &amp; Theta Decay Cliff</h3>
          <div class="row" style="gap:6px">
            <button class="pill-filter ${type === 'call' ? 'active' : ''}" data-ot="call">Call</button>
            <button class="pill-filter ${type === 'put' ? 'active' : ''}" data-ot="put">Put</button>
            <span class="badge ${money === 'ATM' ? 'badge-amber' : money === 'ITM' ? 'badge-bull' : 'badge-violet'} mono">${money}</span>
          </div>
        </div>
        <div class="grid grid-asymmetric" style="gap:14px">
          <div class="stack" style="gap:9px">
            <div class="field"><div class="field-label"><span>Spot Price (S)</span><span class="field-val">${S}</span></div><input type="range" id="od-s" min="75" max="125" value="${S}"/></div>
            <div class="field"><div class="field-label"><span>Strike Price (K)</span><span class="field-val">${K}</span></div><input type="range" id="od-k" min="80" max="120" value="${K}"/></div>
            <div class="field"><div class="field-label"><span>Days to Expiry (DTE)</span><span class="field-val">${dte}</span></div><input type="range" id="od-d" min="1" max="90" value="${dte}"/></div>
            <div class="field"><div class="field-label"><span>Implied Volatility (IV%)</span><span class="field-val">${iv}%</span></div><input type="range" id="od-v" min="10" max="95" value="${iv}"/></div>
            <div style="margin-top:4px">
              <div class="row-between xs mono" style="margin-bottom:4px"><span>Total: <strong>${g.price.toFixed(2)}</strong></span><span><span class="text-bull">Intrinsic ${intrinsic.toFixed(2)}</span> + <span class="text-amber">Extrinsic ${extrinsic.toFixed(2)}</span></span></div>
              <div style="display:flex;height:18px;border-radius:6px;overflow:hidden;border:1px solid var(--border)">
                <div style="width:${intPct}%;background:var(--bull)"></div>
                <div style="width:${extPct}%;background:var(--amber)"></div>
              </div>
            </div>
            <div class="stat-pill-grid">
              <div class="stat-mini"><div class="stat-mini-k">Delta (Δ)</div><div class="stat-mini-v text-accent">${g.delta.toFixed(3)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Gamma (Γ)</div><div class="stat-mini-v text-violet">${g.gamma.toFixed(4)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Theta / day</div><div class="stat-mini-v text-bear">${g.theta.toFixed(3)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Vega / +1% IV</div><div class="stat-mini-v text-amber">${g.vega.toFixed(3)}</div></div>
            </div>
          </div>
          <div class="chart-box">${TA_LESSON_VISUALS.thetaDecayCurveSVG(S, K, 0.05, iv / 100, type)}</div>
        </div>
      </div>`;
      el.querySelectorAll('[data-ot]').forEach(b => b.addEventListener('click', () => { type = b.dataset.ot; render(); }));
      el.querySelector('#od-s').addEventListener('input', e => { S = +e.target.value; render(); });
      el.querySelector('#od-k').addEventListener('input', e => { K = +e.target.value; render(); });
      el.querySelector('#od-d').addEventListener('input', e => { dte = +e.target.value; render(); });
      el.querySelector('#od-v').addEventListener('input', e => { iv = +e.target.value; render(); });
    };
    render();
  }

  // M6: Backtest Bias Inflator Simulator + 2×2 Process vs Outcome Matrix
  function mountM6(el) {
    let bugs = { lookahead: true, noFees: true, survivor: false, overfit: true };
    const render = () => {
      const n = 40;
      const realPts = [], fakePts = [];
      let rVal = 100, fVal = 100;
      const biasBoost = (bugs.lookahead ? 1.8 : 0) + (bugs.noFees ? 0.9 : 0) + (bugs.survivor ? 0.7 : 0) + (bugs.overfit ? 1.2 : 0);
      for (let i = 0; i <= n; i++) {
        const wave = Math.sin(i * 0.6) * 2.5;
        realPts.push(`${(46 + (i / n) * 594).toFixed(1)},${(155 - ((rVal - 70) / 240) * 130).toFixed(1)}`);
        fakePts.push(`${(46 + (i / n) * 594).toFixed(1)},${(155 - (Math.min(300, fVal) - 70) / 240 * 130).toFixed(1)}`);
        rVal += 0.35 + wave * 0.35;
        fVal += 0.35 + biasBoost + wave * 0.25;
      }
      const gapPct = ((fVal - rVal) / rVal * 100);
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">🧪 Interactive Lab: Backtest Bias Inflator (Fake vs. Honest Reality)</h3>
        <div class="row" style="gap:12px;margin-bottom:10px">
          ${[['lookahead', 'Look-Ahead Bias (+Huge!)'], ['noFees', 'Zero Fees/Slippage'], ['survivor', 'Survivorship Bias'], ['overfit', 'Overfitted Parameters']].map(([k, l]) =>
            `<label class="row xs" style="cursor:pointer;gap:5px"><input type="checkbox" data-bg="${k}" ${bugs[k] ? 'checked' : ''} style="width:14px;height:14px;accent-color:var(--bear)"/>${l}</label>`
          ).join('')}
        </div>
        <div class="chart-box">
          <svg viewBox="0 0 660 175" role="img" aria-label="Fake Backtest vs Honest Reality Curve">
            <rect width="660" height="175" rx="8" fill="var(--chart-bg)"/>
            <polyline points="${fakePts.join(' ')}" fill="none" stroke="var(--bear)" stroke-width="2.4" stroke-dasharray="5 3"/>
            <polyline points="${realPts.join(' ')}" fill="none" stroke="var(--bull)" stroke-width="2.6"/>
            <text x="52" y="20" font-size="10" font-weight="700" fill="var(--bear)" font-family="var(--font-mono)">-- Biased Backtest: ${fVal.toFixed(0)} (+${(fVal - 100).toFixed(0)}%)</text>
            <text x="270" y="20" font-size="10" font-weight="700" fill="var(--bull)" font-family="var(--font-mono)">— Honest OOS Live: ${rVal.toFixed(0)} (+${(rVal - 100).toFixed(0)}%)</text>
            <text x="642" y="20" text-anchor="end" font-size="10" font-weight="700" fill="var(--amber)" font-family="var(--font-mono)">Illusion Gap: +${gapPct.toFixed(0)}%</text>
          </svg>
        </div>
        <div class="xs muted" style="margin-top:6px">Uncheck all 4 bugs above to watch your fake "hedge-fund" backtest collapse down to reality — every pro discovers this exact lesson early!</div>
      </div>

      <div class="card" style="margin-top:14px">
        <h3 class="section-title">🧠 2×2 Process vs. Outcome Matrix (Beat Outcome Bias)</h3>
        <div class="grid grid-2" style="gap:10px">
          <div class="callout callout-tip" style="margin:0"><strong>Good Process + Profit</strong>Deserved Win. Log cleanly &amp; keep executing the playbook without getting overconfident.</div>
          <div class="callout callout-info" style="margin:0"><strong>Good Process + Loss = SUCCESS!</strong>Normal statistical cost of business. Celebrate discipline—never punish a valid stopped-out trade!</div>
          <div class="callout callout-danger" style="margin:0"><strong>Bad Process + Profit = DANGER!</strong>Worst possible event for a beginner: reinforces rule-breaking (no stop, revenge size) until a blowup happens.</div>
          <div class="callout callout-warn" style="margin:0"><strong>Bad Process + Loss</strong>Painful tuition. Write a blameless post-mortem &amp; install a hard guardrail so the bug cannot repeat.</div>
        </div>
      </div>`;
      el.querySelectorAll('[data-bg]').forEach(cb => cb.addEventListener('change', () => { bugs[cb.dataset.bg] = cb.checked; render(); }));
    };
    render();
  }

  // M5 (Macro & Fundamentals): Interactive Valuation & Rate-Shock Sensitivity Explorer
  function mountM5Macro(el) {
    let eps = 50, growth = 22, pe = 28, rateBump = 0;
    const render = () => {
      const adjPE = Math.max(8, pe * Math.pow(0.92, rateBump));
      const fairPrice = eps * adjPE;
      const peg = growth > 0 ? adjPE / growth : 99;
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">🌍 Interactive Lab: Valuation (P/E, PEG) &amp; Rate-Hike Shock Simulator</h3>
        <div class="grid grid-2" style="gap:10px;margin-bottom:12px">
          <div class="field"><div class="field-label"><span>EPS (₹/$ per share)</span><span class="field-val">${eps}</span></div><input type="range" id="mc-eps" min="10" max="150" value="${eps}"/></div>
          <div class="field"><div class="field-label"><span>EPS Growth % (YoY)</span><span class="field-val">${growth}%</span></div><input type="range" id="mc-gr" min="2" max="60" value="${growth}"/></div>
          <div class="field"><div class="field-label"><span>Base P/E Multiple</span><span class="field-val">${pe}×</span></div><input type="range" id="mc-pe" min="8" max="70" value="${pe}"/></div>
          <div class="field"><div class="field-label"><span>10Y Yield / Rate Shock</span><span class="field-val ${rateBump > 0 ? 'text-bear' : rateBump < 0 ? 'text-bull' : ''}">${rateBump >= 0 ? '+' : ''}${rateBump}%</span></div><input type="range" id="mc-rt" min="-2" max="4" step="0.5" value="${rateBump}"/></div>
        </div>
        <div class="stat-pill-grid">
          <div class="stat-mini"><div class="stat-mini-k">Rate-Adjusted P/E</div><div class="stat-mini-v text-accent">${adjPE.toFixed(1)}×</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Implied Fair Price</div><div class="stat-mini-v text-bull">${fairPrice.toFixed(0)}</div></div>
          <div class="stat-mini"><div class="stat-mini-k">PEG Ratio</div><div class="stat-mini-v ${peg <= 1.5 ? 'text-bull' : peg <= 2.5 ? 'text-amber' : 'text-bear'}">${peg.toFixed(2)}</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Valuation Read</div><div class="stat-mini-v small">${peg <= 1.2 ? 'GARP / Attractive' : peg <= 2.2 ? 'Fairly Priced' : 'Expensive!'}</div></div>
        </div>
      </div>`;
      el.querySelector('#mc-eps').addEventListener('input', e => { eps = +e.target.value; render(); });
      el.querySelector('#mc-gr').addEventListener('input', e => { growth = +e.target.value; render(); });
      el.querySelector('#mc-pe').addEventListener('input', e => { pe = +e.target.value; render(); });
      el.querySelector('#mc-rt').addEventListener('input', e => { rateBump = +e.target.value; render(); });
    };
    render();
  }

  // M6 (Futures & Margin): Interactive Leverage & MTM Liquidation Calculator
  function mountM6Futures(el) {
    let price = 24000, lot = 50, marginPct = 12, movePct = -4;
    const render = () => {
      const notional = price * lot;
      const margin = notional * (marginPct / 100);
      const lev = notional / margin;
      const pnl = notional * (movePct / 100);
      const marginHit = (pnl / margin) * 100;
      const remaining = margin + pnl;
      el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
        <h3 class="section-title">📦 Interactive Lab: Futures Leverage &amp; Mark-to-Market Shock Simulator</h3>
        <div class="grid grid-2" style="gap:10px;margin-bottom:12px">
          <div class="field"><div class="field-label"><span>Futures Price</span><span class="field-val">${price.toLocaleString()}</span></div><input type="range" id="fu-p" min="5000" max="60000" step="500" value="${price}"/></div>
          <div class="field"><div class="field-label"><span>Lot Size</span><span class="field-val">${lot}</span></div><input type="range" id="fu-l" min="15" max="150" step="5" value="${lot}"/></div>
          <div class="field"><div class="field-label"><span>Margin Posted (%)</span><span class="field-val">${marginPct}% (${lev.toFixed(1)}× lev)</span></div><input type="range" id="fu-m" min="5" max="50" step="1" value="${marginPct}"/></div>
          <div class="field"><div class="field-label"><span>Market Move (%)</span><span class="field-val ${movePct < 0 ? 'text-bear' : 'text-bull'}">${movePct >= 0 ? '+' : ''}${movePct.toFixed(1)}%</span></div><input type="range" id="fu-mv" min="-15" max="15" step="0.5" value="${movePct}"/></div>
        </div>
        <div class="stat-pill-grid">
          <div class="stat-mini"><div class="stat-mini-k">Full Notional Value</div><div class="stat-mini-v text-accent">${Math.round(notional).toLocaleString()}</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Margin Posted</div><div class="stat-mini-v">${Math.round(margin).toLocaleString()}</div></div>
          <div class="stat-mini"><div class="stat-mini-k">MTM PnL</div><div class="stat-mini-v ${pnl >= 0 ? 'text-bull' : 'text-bear'}">${pnl >= 0 ? '+' : ''}${Math.round(pnl).toLocaleString()} (${marginHit.toFixed(0)}%)</div></div>
          <div class="stat-mini"><div class="stat-mini-k">Margin Status</div><div class="stat-mini-v ${remaining <= margin * 0.25 ? 'text-bear' : remaining < margin * 0.6 ? 'text-amber' : 'text-bull'}">${remaining <= 0 ? 'LIQUIDATED!' : remaining < margin * 0.6 ? 'MARGIN CALL!' : 'Healthy'}</div></div>
        </div>
      </div>`;
      el.querySelector('#fu-p').addEventListener('input', e => { price = +e.target.value; render(); });
      el.querySelector('#fu-l').addEventListener('input', e => { lot = +e.target.value; render(); });
      el.querySelector('#fu-m').addEventListener('input', e => { marginPct = +e.target.value; render(); });
      el.querySelector('#fu-mv').addEventListener('input', e => { movePct = +e.target.value; render(); });
    };
    render();
  }

  // M9 (Psychology): Interactive 2×2 Process Grader + Pre-Trade Bias Audit Checklist
  function mountM9Psych(el) {
    el.innerHTML = `<div class="card" style="background:var(--chart-bg)">
      <h3 class="section-title">🧠 2×2 Process vs. Outcome Matrix (Beat Outcome Bias)</h3>
      <div class="grid grid-2" style="gap:10px;margin-bottom:14px">
        <div class="callout callout-tip" style="margin:0"><strong>Good Process + Profit</strong>Deserved Win. Log cleanly &amp; stay humble.</div>
        <div class="callout callout-info" style="margin:0"><strong>Good Process + Loss = SUCCESS!</strong>Normal cost of doing business — praise your discipline!</div>
        <div class="callout callout-danger" style="margin:0"><strong>Bad Process + Profit = DANGER!</strong>Trains fatal habits (no stop, revenge size) until a blowup hits.</div>
        <div class="callout callout-warn" style="margin:0"><strong>Bad Process + Loss</strong>Painful tuition. Write a blameless post-mortem + hard guardrail.</div>
      </div>
      <h3 class="section-title" style="font-size:14px">✅ 30-Second Pre-Trade Anti-Bias Checklist (Tick All Before Clicking Buy)</h3>
      <div class="stack" style="gap:6px">
        ${[
          'I wrote the EXACT invalidation/stop-loss price BEFORE entering (zero anchoring!).',
          'Position size risks ≤ 1% of account equity (not sizing by "confidence" or margin).',
          'If I were 100% flat in cash right now, I would gladly take this exact setup.',
          'No earnings/macro nuke within my swing entry window (or hedged with defined risk).',
          'I am calm, NOT chasing FOMO, and NOT trying to recover a prior loss (no tilt).'
        ].map(t => `<label class="check-item"><input type="checkbox"/><span class="small">${t}</span></label>`).join('')}
      </div>
    </div>`;
  }

  return { mount };
})();
