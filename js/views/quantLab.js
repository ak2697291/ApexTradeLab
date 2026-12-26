window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.quant = function (el) {
  let sim = {
    startCapital: 100000,
    winRatePct: 45,
    avgWinR: 2.0,
    avgLossR: 1.0,
    riskPct: 1.0,
    trades: 120,
    feeR: 0.05
  };
  let pos = { equity: 1000000, riskPct: 1.0, entry: 500, stop: 480, target: 550 };
  let lastMC = TA_MATH.runMonteCarlo({ ...sim, sims: 500 });

  const render = () => {
    const expR = TA_MATH.expectancy(sim.winRatePct, sim.avgWinR, sim.avgLossR) - sim.feeR;
    const pf = TA_MATH.profitFactor(sim.winRatePct, sim.avgWinR, sim.avgLossR);
    const fullK = TA_MATH.kellyFraction(sim.winRatePct, sim.avgWinR, sim.avgLossR) * 100;
    const breakevenWR = (sim.avgLossR / (sim.avgWinR + sim.avgLossR)) * 100;

    const riskAmt = pos.equity * (pos.riskPct / 100);
    const stopDist = Math.abs(pos.entry - pos.stop);
    const targetDist = Math.abs(pos.target - pos.entry);
    const shares = stopDist > 0 ? Math.floor(riskAmt / stopDist) : 0;
    const notional = shares * pos.entry;
    const notionalPct = pos.equity > 0 ? (notional / pos.equity) * 100 : 0;
    const rr = stopDist > 0 ? targetDist / stopDist : 0;

    el.innerHTML = `
      <div class="page-header">
        <h1>Risk Math, Position Sizing &amp; Monte Carlo Lab</h1>
        <p>Run 500 randomized equity-curve simulations right in your browser to see true drawdown risk, ruin probability, losing-streak reality, Kelly sizing, and exact share counts.</p>
      </div>

      <div class="grid grid-asymmetric" style="margin-bottom:18px">
        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <h2 class="section-title" style="margin:0">🎲 500-Run Monte Carlo Equity Fan Chart</h2>
            <button id="mc-rerun" class="btn btn-primary btn-sm">Re-run 500 Sims</button>
          </div>
          <div class="chart-box">${TA_VISUALS.monteCarloFanSVG(lastMC)}</div>
          <div class="stat-pill-grid" style="margin-top:12px">
            <div class="stat-mini"><div class="stat-mini-k">Prob. of Profit</div><div class="stat-mini-v ${lastMC.probProfit >= 75 ? 'text-bull' : lastMC.probProfit >= 50 ? 'text-amber' : 'text-bear'}">${lastMC.probProfit.toFixed(1)}%</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Prob. ≥25% DD</div><div class="stat-mini-v ${lastMC.probDD25 < 20 ? 'text-bull' : 'text-amber'}">${lastMC.probDD25.toFixed(1)}%</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Prob. ≥50% DD</div><div class="stat-mini-v ${lastMC.probDD50 < 5 ? 'text-bull' : 'text-bear'}">${lastMC.probDD50.toFixed(1)}%</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Median Final</div><div class="stat-mini-v text-accent">${Math.round(lastMC.medianFinal).toLocaleString()}</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Avg Max Loss Streak</div><div class="stat-mini-v text-bear">${lastMC.avgWorstStreak.toFixed(1)} trades</div></div>
          </div>
          <div class="callout ${sim.riskPct >= 3 ? 'callout-danger' : expR <= 0 ? 'callout-danger' : 'callout-tip'}" style="margin-top:12px;margin-bottom:0">
            <strong>Live Diagnostic</strong>
            ${expR <= 0
              ? `Negative net expectancy (<code>${expR.toFixed(2)}R</code>)! No position size can save a negative-edge system long term. Breakeven win rate is <code>${breakevenWR.toFixed(1)}%</code>.`
              : sim.riskPct >= 3
              ? `Warning: <strong>${sim.riskPct}% risk per trade</strong> causes severe compounding drag &amp; ${lastMC.probDD50.toFixed(1)}% chance of a catastrophic 50%+ drawdown even with a positive edge!`
              : `Positive net expectancy (<code>+${expR.toFixed(2)}R</code>, PF <code>${pf.toFixed(2)}</code>). Full Kelly = <code>${fullK.toFixed(1)}%</code> → ¼ Kelly = <code>${(fullK / 4).toFixed(1)}%</code>.`}
          </div>
        </div>

        <div class="card">
          <h3 class="section-title">Simulation Parameters</h3>
          <div class="stack" style="gap:11px">
            <div class="field">
              <div class="field-label"><span>Win Rate (%)</span><span class="field-val">${sim.winRatePct}%</span></div>
              <input type="range" id="mc-wr" min="20" max="85" step="1" value="${sim.winRatePct}" />
            </div>
            <div class="field">
              <div class="field-label"><span>Avg Win (in R)</span><span class="field-val">+${sim.avgWinR.toFixed(1)}R</span></div>
              <input type="range" id="mc-winr" min="0.2" max="5" step="0.1" value="${sim.avgWinR}" />
            </div>
            <div class="field">
              <div class="field-label"><span>Avg Loss (in R)</span><span class="field-val">-${sim.avgLossR.toFixed(1)}R</span></div>
              <input type="range" id="mc-lossr" min="0.5" max="2.5" step="0.1" value="${sim.avgLossR}" />
            </div>
            <div class="field">
              <div class="field-label"><span>Risk Per Trade (%)</span><span class="field-val ${sim.riskPct >= 3 ? 'text-bear' : ''}">${sim.riskPct.toFixed(1)}%</span></div>
              <input type="range" id="mc-risk" min="0.2" max="6" step="0.2" value="${sim.riskPct}" />
            </div>
            <div class="field">
              <div class="field-label"><span>Fees + Slippage Drag (in R)</span><span class="field-val">-${sim.feeR.toFixed(2)}R</span></div>
              <input type="range" id="mc-fee" min="0" max="0.3" step="0.01" value="${sim.feeR}" />
            </div>
            <div class="field">
              <div class="field-label"><span>Trades Simulated</span><span class="field-val">${sim.trades}</span></div>
              <input type="range" id="mc-n" min="30" max="300" step="10" value="${sim.trades}" />
            </div>
          </div>
          <hr class="sep"/>
          <div class="row" style="gap:6px">
            <button class="btn btn-sm" data-preset-mc="turtle">Preset: Turtle (36% / 3.1R)</button>
            <button class="btn btn-sm" data-preset-mc="rsi2">Preset: RSI-2 (76% / 0.7R)</button>
            <button class="btn btn-sm" data-preset-mc="blowup">Test 5% Risk Trap!</button>
          </div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <h2 class="section-title">🧮 Exact Position Sizing Calculator</h2>
          <div class="grid grid-2" style="gap:10px;margin-bottom:12px">
            <div class="field"><label class="field-label">Account Equity</label><input type="number" id="ps-eq" value="${pos.equity}" /></div>
            <div class="field"><label class="field-label">Risk per Trade (%)</label><input type="number" id="ps-risk" step="0.1" value="${pos.riskPct}" /></div>
            <div class="field"><label class="field-label">Entry Price</label><input type="number" id="ps-entry" step="0.1" value="${pos.entry}" /></div>
            <div class="field"><label class="field-label">Stop-Loss Price</label><input type="number" id="ps-stop" step="0.1" value="${pos.stop}" /></div>
            <div class="field"><label class="field-label">Target Price</label><input type="number" id="ps-target" step="0.1" value="${pos.target}" /></div>
          </div>
          <div class="stat-pill-grid">
            <div class="stat-mini"><div class="stat-mini-k">Shares / Qty</div><div class="stat-mini-v text-accent">${shares.toLocaleString()}</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Max Risk (1R)</div><div class="stat-mini-v text-bear">${Math.round(riskAmt).toLocaleString()}</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Position Value</div><div class="stat-mini-v">${Math.round(notional).toLocaleString()} (${notionalPct.toFixed(0)}%)</div></div>
            <div class="stat-mini"><div class="stat-mini-k">Reward : Risk</div><div class="stat-mini-v ${rr >= 2 ? 'text-bull' : 'text-amber'}">${rr.toFixed(2)} : 1</div></div>
          </div>
        </div>

        <div class="card">
          <h2 class="section-title">📉 Drawdown Recovery Asymmetry</h2>
          <div class="chart-box">${TA_VISUALS.drawdownCurveSVG()}</div>
        </div>
      </div>
    `;

    const rerun = () => { lastMC = TA_MATH.runMonteCarlo({ ...sim, sims: 500 }); render(); };
    el.querySelector('#mc-rerun').addEventListener('click', rerun);
    el.querySelector('#mc-wr').addEventListener('input', e => { sim.winRatePct = +e.target.value; rerun(); });
    el.querySelector('#mc-winr').addEventListener('input', e => { sim.avgWinR = +e.target.value; rerun(); });
    el.querySelector('#mc-lossr').addEventListener('input', e => { sim.avgLossR = +e.target.value; rerun(); });
    el.querySelector('#mc-risk').addEventListener('input', e => { sim.riskPct = +e.target.value; rerun(); });
    el.querySelector('#mc-fee').addEventListener('input', e => { sim.feeR = +e.target.value; rerun(); });
    el.querySelector('#mc-n').addEventListener('input', e => { sim.trades = +e.target.value; rerun(); });
    el.querySelectorAll('[data-preset-mc]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.presetMc === 'turtle') sim = { ...sim, winRatePct: 36, avgWinR: 3.1, avgLossR: 1.0, riskPct: 1.0, feeR: 0.04 };
      if (b.dataset.presetMc === 'rsi2') sim = { ...sim, winRatePct: 76, avgWinR: 0.72, avgLossR: 1.0, riskPct: 1.0, feeR: 0.04 };
      if (b.dataset.presetMc === 'blowup') sim = { ...sim, winRatePct: 45, avgWinR: 2.0, avgLossR: 1.0, riskPct: 5.0, feeR: 0.05 };
      rerun();
    }));

    ['ps-eq', 'ps-risk', 'ps-entry', 'ps-stop', 'ps-target'].forEach(id => {
      el.querySelector('#' + id).addEventListener('change', () => {
        pos.equity = +el.querySelector('#ps-eq').value || 0;
        pos.riskPct = +el.querySelector('#ps-risk').value || 0;
        pos.entry = +el.querySelector('#ps-entry').value || 0;
        pos.stop = +el.querySelector('#ps-stop').value || 0;
        pos.target = +el.querySelector('#ps-target').value || 0;
        render();
      });
    });
  };
  render();
};
