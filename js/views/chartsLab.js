window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.charts = function (el) {
  let tab = 'sandbox';
  let regime = 'uptrend';
  let opts = { ema20: true, ema50: true, bb: false, vwap: false, showRSI: true };
  let candleFilter = 'All';

  const regimeNotes = {
    uptrend: 'Classic HH/HL Uptrend: Notice how EMA 20 acts as dynamic pullback support while RSI(14) stays elevated between 40–80. Selling "RSI > 70" here gets crushed!',
    range: 'Choppy Sideways Range: EMA 20/50 whipsaw repeatedly creating false signals! Mean reversion near Bollinger Band extremes & RSI 30/70 shines here.',
    breakout: 'Volatility Squeeze → Breakout: Tight Bollinger bandwidth (bars 10–34) compresses like a coiled spring, then explosive volume (2.4×) fuels sustained expansion.',
    crash: 'Volatility Spike / Crash: Price plunges sharply under falling EMAs with surging sell volume. Notice RSI stays pinned <30 while price continues falling.',
    meanrev: 'Healthy Uptrend + Panic Dip (RSI-2 Setup): Brief sharp capitulation drops (bars 18, 38, 51) trigger high-volume spikes before snapping quickly back to the rising mean.'
  };

  const render = () => {
    el.innerHTML = `
      <div class="page-header">
        <h1>Graph Reading &amp; Price Action Masterclass</h1>
        <p>Interactive multi-indicator chart sandbox, all 14 core candlestick formations, 10 classic chart patterns with Thomas Bulkowski’s empirical reversal &amp; throwback statistics, and indicator failure modes.</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${tab === 'sandbox' ? 'active' : ''}" data-tab="sandbox">🎛 Live Indicator Sandbox</button>
        <button class="tab-btn ${tab === 'candles' ? 'active' : ''}" data-tab="candles">🕯 Candlesticks (14)</button>
        <button class="tab-btn ${tab === 'patterns' ? 'active' : ''}" data-tab="patterns">📐 Chart Patterns (10)</button>
        <button class="tab-btn ${tab === 'indicators' ? 'active' : ''}" data-tab="indicators">📊 Indicators Guide (8)</button>
      </div>

      <div id="charts-body"></div>
    `;

    el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
    const body = el.querySelector('#charts-body');

    if (tab === 'sandbox') {
      const bars = TA_MATH.generateRegimeBars(regime, 64);
      body.innerHTML = `
        <div class="card" style="margin-bottom:16px">
          <div class="row-between" style="margin-bottom:12px">
            <div class="row" style="gap:6px">
              <span class="xs dim" style="font-weight:700;text-transform:uppercase">Market Regime:</span>
              ${[['uptrend', 'Uptrend'], ['range', 'Sideways Range'], ['breakout', 'BB Squeeze Breakout'], ['meanrev', 'Mean-Reversion Dips'], ['crash', 'Bear Crash']].map(([k, lbl]) =>
                `<button class="pill-filter ${regime === k ? 'active' : ''}" data-reg="${k}">${lbl}</button>`
              ).join('')}
            </div>
          </div>
          <div class="row" style="gap:14px;margin-bottom:12px">
            ${[['ema20', 'EMA 20'], ['ema50', 'EMA 50'], ['bb', 'Bollinger Bands (20,2)'], ['vwap', 'VWAP'], ['showRSI', 'RSI(14) Pane']].map(([k, lbl]) =>
              `<label class="row small" style="cursor:pointer;gap:6px"><input type="checkbox" data-opt="${k}" ${opts[k] ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--accent)"/><span>${lbl}</span></label>`
            ).join('')}
          </div>
          <div class="chart-box">${TA_VISUALS.interactiveOHLCChart(bars, opts)}</div>
          <div class="callout callout-info" style="margin-top:12px;margin-bottom:0">
            <strong>What to Notice in This Regime</strong>
            ${regimeNotes[regime]}
          </div>
        </div>
        <div class="card">
          <h3 class="section-title">Annotated Market Structure Reference (HH / HL / BOS / CHoCH)</h3>
          <div class="chart-box">${TA_VISUALS.marketStructureSVG()}</div>
        </div>
      `;
      body.querySelectorAll('[data-reg]').forEach(b => b.addEventListener('click', () => { regime = b.dataset.reg; render(); }));
      body.querySelectorAll('[data-opt]').forEach(cb => cb.addEventListener('change', () => { opts[cb.dataset.opt] = cb.checked; render(); }));
    }

    if (tab === 'candles') {
      const filters = ['All', 'Bullish Reversal', 'Bearish Reversal', 'Indecision / Bearish', 'Momentum Continuation', 'Breakout Setup'];
      const list = candleFilter === 'All' ? TA_CANDLESTICKS : TA_CANDLESTICKS.filter(c => c.type.includes(candleFilter) || candleFilter === c.type);
      body.innerHTML = `
        <div class="row" style="gap:6px;margin-bottom:14px">
          ${filters.map(f => `<button class="pill-filter ${candleFilter === f ? 'active' : ''}" data-cf="${f}">${f}</button>`).join('')}
        </div>
        <div class="callout callout-warn" style="margin-top:0;margin-bottom:16px">
          <strong>Empirical Stats Notice (Thomas Bulkowski — Encyclopedia of Candlestick Charts)</strong>
          Multi-candle structures like <strong>Morning Star (78%)</strong> and <strong>Three White Soldiers (82%)</strong> show far stronger reliability than popular single-bar shapes like <strong>Gravestone Doji (51%)</strong> or <strong>Shooting Star (59%)</strong>. Never trade a candle shape without S/R location + volume context!
        </div>
        <div class="grid grid-2">
          ${list.map(c => {
            const isBull = c.type.includes('Bull') || c.type.includes('Smart');
            const isBear = c.type.includes('Bear');
            return `<div class="card">
              <div class="row-between" style="margin-bottom:8px">
                <div>
                  <h3 style="margin:0;font-size:16px">${c.name}</h3>
                  <span class="badge ${isBull ? 'badge-bull' : isBear ? 'badge-bear' : 'badge-accent'}" style="margin-top:4px">${c.type} · ${c.candlesCount}-bar</span>
                </div>
                <div style="text-align:right">
                  <div class="mono" style="font-size:20px;font-weight:700;color:${c.reversalRate >= 70 ? 'var(--bull)' : c.reversalRate >= 60 ? 'var(--amber)' : 'var(--bear)'}">${c.reversalRate}%</div>
                  <div class="xs dim">Rev. Rate</div>
                </div>
              </div>
              <div class="chart-box" style="padding:8px;margin-bottom:10px">${TA_VISUALS.candlestickSVG(c)}</div>
              <div class="row" style="gap:6px;margin-bottom:8px">
                <span class="badge mono">Perf Rank: ${c.perfRank}</span>
                <span class="badge mono">Freq: ${c.freqRank}</span>
              </div>
              <p class="small" style="margin:0 0 6px"><strong>Auction Story:</strong> ${c.psychology}</p>
              <p class="small muted" style="margin:0 0 6px"><strong>Rules:</strong> ${c.rules}</p>
              <p class="xs text-amber" style="margin:0"><strong>⚠ Trap:</strong> ${c.trap}</p>
            </div>`;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => { candleFilter = b.dataset.cf; render(); }));
    }

    if (tab === 'patterns') {
      body.innerHTML = `
        <div class="callout callout-info" style="margin-top:0;margin-bottom:16px">
          <strong>Key Insight from Bulkowski’s Research</strong>
          Almost every classic breakout experiences a <strong>throwback/pullback 45%–60% of the time!</strong> That means chasing the initial green spike frequently gets you shaken out — entering on the retest improves Risk:Reward significantly.
        </div>
        <div class="grid grid-2">
          ${TA_CHART_PATTERNS.map(p => {
            const bClass = p.bias.includes('Bull') ? 'badge-bull' : p.bias.includes('Bear') ? 'badge-bear' : 'badge-accent';
            return `<div class="card">
              <div class="row-between" style="margin-bottom:8px">
                <div>
                  <h3 style="margin:0;font-size:16.5px">${p.name}</h3>
                  <div class="row" style="gap:6px;margin-top:4px">
                    <span class="badge ${bClass}">${p.bias}</span>
                    <span class="badge">${p.category}</span>
                  </div>
                </div>
              </div>
              <div class="chart-box" style="padding:8px;margin-bottom:10px">${TA_VISUALS.chartPatternSVG(p)}</div>
              <div class="stat-pill-grid" style="margin-bottom:10px">
                <div class="stat-mini"><div class="stat-mini-k">Avg Move</div><div class="stat-mini-v text-accent">${p.stats.avgMove}</div></div>
                <div class="stat-mini"><div class="stat-mini-k">Success Rate</div><div class="stat-mini-v text-bull">${p.stats.successRate}</div></div>
                <div class="stat-mini"><div class="stat-mini-k">Throwback %</div><div class="stat-mini-v text-amber">${p.stats.throwbackRate}</div></div>
                <div class="stat-mini"><div class="stat-mini-k">Failure Rate</div><div class="stat-mini-v text-bear">${p.stats.failureRate}</div></div>
              </div>
              <p class="small" style="margin:0 0 5px"><strong>Rules:</strong> ${p.rules}</p>
              <p class="small muted" style="margin:0 0 4px"><strong>Stop:</strong> ${p.stop} &nbsp;|&nbsp; <strong>Target:</strong> ${p.target}</p>
              <div class="xs dim">Source: ${p.source}</div>
            </div>`;
          }).join('')}
        </div>
      `;
    }

    if (tab === 'indicators') {
      body.innerHTML = `
        <div class="callout callout-swe" style="margin-top:0;margin-bottom:16px">
          <strong>Build an Orthogonal Indicator Stack (Avoid Redundancy)</strong>
          Pick <strong>at most ONE indicator per job</strong>: 1 Trend filter (EMA/SMA), 1 Momentum (RSI), 1 Volatility/Sizing (ATR or BB), 1 Regime Classifier (ADX), and 1 Volume anchor (RVOL or VWAP).
        </div>
        <div class="grid grid-2">
          ${TA_INDICATORS.map(ind => `
            <div class="card">
              <div class="row-between" style="margin-bottom:6px">
                <h3 style="margin:0;font-size:15.5px">${ind.name}</h3>
                <span class="badge badge-accent">${ind.category}</span>
              </div>
              <div class="xs dim mono" style="margin-bottom:8px">Lag Profile: ${ind.lag}</div>
              <div class="formula-box" style="margin:8px 0;padding:8px 12px;font-size:12px">${ind.formula}</div>
              <p class="small" style="margin:0 0 6px"><strong class="text-bull">Best For:</strong> ${ind.bestFor}</p>
              <p class="small muted" style="margin:0"><strong class="text-bear">How It Fails:</strong> ${ind.failureMode}</p>
            </div>
          `).join('')}
        </div>
      `;
    }
  };
  render();
};
