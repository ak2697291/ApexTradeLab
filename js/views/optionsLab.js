window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.options = function (el) {
  let presetId = 'iron-condor';
  let spotEntry = 100;
  let spotEval = 100;
  let dteEntry = 45;
  let dteEval = 45;
  let ivEntry = 30;
  let ivShift = 0; // simulate IV crush / spike
  let rate = 5.0;

  const render = () => {
    const preset = TA_OPTION_PRESETS.find(p => p.id === presetId) || TA_OPTION_PRESETS[0];
    const legs = preset.legs.map(l => ({ ...l, strike: spotEntry + l.offset }));
    const ivEval = Math.max(5, ivEntry + ivShift);
    const rDec = rate / 100;

    // Sample curve across spot range
    const lo = Math.max(20, spotEntry - 26), hi = spotEntry + 26;
    const xs = [], expYs = [], nowYs = [], dArr = [], gArr = [], tArr = [], vArr = [];
    for (let s = lo; s <= hi; s += 1) {
      const res = TA_MATH.evalOptionStrategy(legs, spotEntry, s, dteEval, dteEntry, rDec, ivEntry / 100, ivEval / 100);
      xs.push(s);
      expYs.push(res.pnlExpiry);
      nowYs.push(res.pnlNow);
      dArr.push(res.delta);
      gArr.push(res.gamma);
      tArr.push(res.theta);
      vArr.push(res.vega);
    }
    const atSpot = TA_MATH.evalOptionStrategy(legs, spotEntry, spotEval, dteEval, dteEntry, rDec, ivEntry / 100, ivEval / 100);
    const daily1Sigma = ((ivEntry / 100) / Math.sqrt(252)) * spotEntry;
    const expMoveDTE = spotEntry * (ivEntry / 100) * Math.sqrt(dteEntry / 365);

    el.innerHTML = `
      <div class="page-header">
        <h1>Options Trading &amp; Black-Scholes Greeks Lab</h1>
        <p>Explore 12 single- and multi-leg options strategies with real-time analytical Black-Scholes pricing, <strong>Expiration vs. T+0</strong> payoff diagrams, live Greek sensitivity curves, and one-click <strong>IV Crush / Theta Decay</strong> simulation.</p>
      </div>

      <div class="card" style="margin-bottom:16px">
        <div class="xs dim" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">Choose Strategy Preset</div>
        <div class="row" style="gap:6px">
          ${TA_OPTION_PRESETS.map(p => `<button class="pill-filter ${p.id === presetId ? 'active' : ''}" data-preset="${p.id}">${p.name}</button>`).join('')}
        </div>
      </div>

      <div class="grid grid-asymmetric" style="margin-bottom:16px">
        <div class="stack">
          <div class="card">
            <div class="row-between" style="margin-bottom:8px">
              <h2 class="section-title" style="margin:0">${preset.name} — Live Payoff Curve</h2>
              <div class="row" style="gap:6px">
                <button id="sim-crush" class="btn btn-sm btn-bear">Simulate IV Crush (-15%)</button>
                <button id="sim-theta" class="btn btn-sm btn-primary">Advance 15 Days</button>
                <button id="sim-reset" class="btn btn-sm">Reset</button>
              </div>
            </div>
            <div class="chart-box">${TA_VISUALS.optionPayoffSVG(xs, expYs, nowYs, spotEval, atSpot.entryNet)}</div>
            <div class="stat-pill-grid" style="margin-top:12px">
              <div class="stat-mini"><div class="stat-mini-k">Live PnL (T+0)</div><div class="stat-mini-v ${atSpot.pnlNow >= 0 ? 'text-bull' : 'text-bear'}">${atSpot.pnlNow >= 0 ? '+' : ''}${atSpot.pnlNow.toFixed(2)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Net Delta (Δ)</div><div class="stat-mini-v text-accent">${atSpot.delta.toFixed(3)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Net Gamma (Γ)</div><div class="stat-mini-v text-violet">${atSpot.gamma.toFixed(4)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Daily Theta (Θ)</div><div class="stat-mini-v ${atSpot.theta >= 0 ? 'text-bull' : 'text-bear'}">${atSpot.theta >= 0 ? '+' : ''}${atSpot.theta.toFixed(3)}</div></div>
              <div class="stat-mini"><div class="stat-mini-k">Net Vega (ν / 1%)</div><div class="stat-mini-v text-amber">${atSpot.vega >= 0 ? '+' : ''}${atSpot.vega.toFixed(3)}</div></div>
            </div>
          </div>

          <div class="grid grid-2" style="gap:12px">
            <div class="card card-compact">${TA_VISUALS.greekCurveSVG(xs, dArr, 'Delta (Δ) vs Spot', 'var(--accent)', spotEval)}</div>
            <div class="card card-compact">${TA_VISUALS.greekCurveSVG(xs, gArr, 'Gamma (Γ) vs Spot', 'var(--violet)', spotEval)}</div>
            <div class="card card-compact">${TA_VISUALS.greekCurveSVG(xs, tArr, 'Theta (Θ / day) vs Spot', 'var(--bull)', spotEval)}</div>
            <div class="card card-compact">${TA_VISUALS.greekCurveSVG(xs, vArr, 'Vega (ν / +1% IV) vs Spot', 'var(--amber)', spotEval)}</div>
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <h3 class="section-title">Simulation Controls</h3>
            <div class="stack" style="gap:12px">
              <div class="field">
                <div class="field-label"><span>Eval Spot Price (moves crosshair)</span><span class="field-val">${spotEval.toFixed(0)}</span></div>
                <input type="range" id="opt-spot" min="78" max="122" step="1" value="${spotEval}" />
              </div>
              <div class="field">
                <div class="field-label"><span>Entry DTE (days to expiry)</span><span class="field-val">${dteEntry} DTE</span></div>
                <input type="range" id="opt-dte0" min="7" max="90" step="1" value="${dteEntry}" />
              </div>
              <div class="field">
                <div class="field-label"><span>Remaining DTE (Theta simulator)</span><span class="field-val">${dteEval} DTE</span></div>
                <input type="range" id="opt-dte1" min="0" max="${dteEntry}" step="1" value="${Math.min(dteEval, dteEntry)}" />
              </div>
              <div class="field">
                <div class="field-label"><span>Entry Implied Volatility (IV%)</span><span class="field-val">${ivEntry}%</span></div>
                <input type="range" id="opt-iv0" min="10" max="90" step="1" value="${ivEntry}" />
              </div>
              <div class="field">
                <div class="field-label"><span>IV Shift (Crush / Spike)</span><span class="field-val ${ivShift < 0 ? 'text-bear' : ivShift > 0 ? 'text-bull' : ''}">${ivShift >= 0 ? '+' : ''}${ivShift}% → ${ivEval}%</span></div>
                <input type="range" id="opt-ivs" min="-40" max="40" step="1" value="${ivShift}" />
              </div>
              <div class="field">
                <div class="field-label"><span>Risk-Free Rate (%)</span><span class="field-val">${rate.toFixed(1)}%</span></div>
                <input type="range" id="opt-rate" min="0" max="10" step="0.5" value="${rate}" />
              </div>
            </div>
            <hr class="sep"/>
            <div class="xs muted mono">
              Daily 1σ Expected Move: <strong>±${daily1Sigma.toFixed(2)}</strong><br/>
              ${dteEntry}-DTE 1σ Expected Move: <strong>±${expMoveDTE.toFixed(2)}</strong><br/>
              (Approximation: Spot × IV × √(DTE/365))
            </div>
          </div>

          <div class="card">
            <div class="row-between" style="margin-bottom:6px">
              <h3 style="margin:0;font-size:16px">${preset.name}</h3>
              <span class="badge ${preset.riskProfile.includes('UNDEFINED') ? 'badge-bear' : 'badge-bull'}">${preset.riskProfile}</span>
            </div>
            <p class="small" style="margin:0 0 10px">${preset.summary}</p>
            <div class="table-wrap" style="margin-bottom:10px">
              <table>
                <thead><tr><th>Side</th><th>Type</th><th>Strike</th><th>Qty</th></tr></thead>
                <tbody>
                  ${legs.map(l => `<tr>
                    <td class="${l.side === 'buy' ? 'text-bull' : 'text-bear'} mono" style="font-weight:700">${l.side.toUpperCase()}</td>
                    <td class="mono">${l.type.toUpperCase()}</td>
                    <td class="mono">${l.strike}</td>
                    <td class="mono">${l.qty}×</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>
            <div class="small stack" style="gap:4px">
              <div><strong>Bias:</strong> ${preset.bias} &nbsp;|&nbsp; <strong>Theta:</strong> ${preset.theta}</div>
              <div><strong>Vol View:</strong> ${preset.volView}</div>
              <div><strong>Ideal IV Rank:</strong> <span class="text-accent">${preset.idealIVR}</span></div>
              <div><strong>Max Profit:</strong> ${preset.maxProfitText}</div>
              <div><strong>Max Loss:</strong> ${preset.maxLossText}</div>
              <div><strong>Breakeven:</strong> ${preset.breakevenText}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="callout callout-info">
        <strong>Pro Note: tastytrade 45-DTE Mechanical Benchmark (Iron Condors &amp; Short Strangles)</strong>
        Research across years of S&amp;P/SPY data shows selling ~45 DTE, 16Δ–20Δ short strikes when IV Rank &gt; 30 and managing winners at <strong>50% of max profit</strong> (or exiting/rolling at <strong>21 DTE</strong>) raises realized win rates to ~75%–85% while dodging late-cycle Gamma spikes. <em>Always size by actual max loss (≤1%–2% of equity per trade)!</em>
      </div>
    `;

    el.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      presetId = b.dataset.preset;
      ivShift = 0; spotEval = spotEntry; dteEval = dteEntry;
      render();
    }));
    el.querySelector('#opt-spot').addEventListener('input', e => { spotEval = +e.target.value; render(); });
    el.querySelector('#opt-dte0').addEventListener('input', e => { dteEntry = +e.target.value; if (dteEval > dteEntry) dteEval = dteEntry; render(); });
    el.querySelector('#opt-dte1').addEventListener('input', e => { dteEval = +e.target.value; render(); });
    el.querySelector('#opt-iv0').addEventListener('input', e => { ivEntry = +e.target.value; render(); });
    el.querySelector('#opt-ivs').addEventListener('input', e => { ivShift = +e.target.value; render(); });
    el.querySelector('#opt-rate').addEventListener('input', e => { rate = +e.target.value; render(); });
    el.querySelector('#sim-crush').addEventListener('click', () => { ivShift = Math.max(-40, ivShift - 15); render(); });
    el.querySelector('#sim-theta').addEventListener('click', () => { dteEval = Math.max(0, dteEval - 15); render(); });
    el.querySelector('#sim-reset').addEventListener('click', () => { spotEval = 100; dteEntry = 45; dteEval = 45; ivEntry = 30; ivShift = 0; rate = 5; render(); });
  };
  render();
};
