// Core Quantitative Math Engine: Black-Scholes + Greeks, Monte Carlo, Risk Metrics, Technical Indicators
window.TA_MATH = (function () {
  // Error function approximation (Abramowitz & Stegun)
  function erf(x) {
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  function normCDF(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }
  function normPDF(x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }

  // Black-Scholes European Option Price + Greeks
  // S=spot, K=strike, T=years, r=risk-free (decimal), sigma=IV (decimal), type='call'|'put'
  function bs(S, K, T, r, sigma, type) {
    if (T <= 1e-6 || sigma <= 1e-6) {
      const intrinsic = type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
      const itm = type === 'call' ? S > K : S < K;
      return {
        price: intrinsic,
        delta: type === 'call' ? (itm ? 1 : 0) : (itm ? -1 : 0),
        gamma: 0, theta: 0, vega: 0, rho: 0
      };
    }
    const sqrtT = Math.sqrt(T);
    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    const d2 = d1 - sigma * sqrtT;
    const disc = Math.exp(-r * T);
    const pdf1 = normPDF(d1);

    let price, delta, theta, rho;
    if (type === 'call') {
      price = S * normCDF(d1) - K * disc * normCDF(d2);
      delta = normCDF(d1);
      theta = (-(S * pdf1 * sigma) / (2 * sqrtT) - r * K * disc * normCDF(d2)) / 365;
      rho = (K * T * disc * normCDF(d2)) / 100;
    } else {
      price = K * disc * normCDF(-d2) - S * normCDF(-d1);
      delta = normCDF(d1) - 1;
      theta = (-(S * pdf1 * sigma) / (2 * sqrtT) + r * K * disc * normCDF(-d2)) / 365;
      rho = (-K * T * disc * normCDF(-d2)) / 100;
    }
    const gamma = pdf1 / (S * sigma * sqrtT);
    const vega = (S * pdf1 * sqrtT) / 100; // per +1% IV move
    return { price, delta, gamma, theta, vega, rho };
  }

  // Price a multi-leg options strategy
  function evalOptionStrategy(legs, spotEntry, spotEval, dteEval, dteEntry, r, ivEntry, ivEval) {
    const T0 = Math.max(dteEntry, 0.001) / 365;
    const T1 = Math.max(dteEval, 0) / 365;
    let entryNet = 0; // positive = debit paid, negative = credit received
    let evalValue = 0;
    let expiryPayoff = 0;
    let delta = 0, gamma = 0, theta = 0, vega = 0, rho = 0;

    for (const leg of legs) {
      const mult = (leg.side === 'buy' ? 1 : -1) * (leg.qty || 1);
      const K = leg.strike;
      const g0 = bs(spotEntry, K, T0, r, ivEntry, leg.type);
      const g1 = bs(spotEval, K, T1, r, ivEval, leg.type);
      const intrinsicExp = leg.type === 'call' ? Math.max(0, spotEval - K) : Math.max(0, K - spotEval);

      entryNet += mult * g0.price;
      evalValue += mult * g1.price;
      expiryPayoff += mult * intrinsicExp;
      delta += mult * g1.delta;
      gamma += mult * g1.gamma;
      theta += mult * g1.theta;
      vega += mult * g1.vega;
      rho += mult * g1.rho;
    }
    return {
      entryNet,
      pnlNow: evalValue - entryNet,
      pnlExpiry: expiryPayoff - entryNet,
      delta, gamma, theta, vega, rho
    };
  }

  // Expectancy, Kelly & Risk Math
  function expectancy(winRatePct, avgWinR, avgLossR) {
    const w = winRatePct / 100;
    return w * avgWinR - (1 - w) * avgLossR;
  }

  function profitFactor(winRatePct, avgWinR, avgLossR) {
    const w = winRatePct / 100;
    const grossLoss = (1 - w) * avgLossR;
    return grossLoss > 0 ? (w * avgWinR) / grossLoss : Infinity;
  }

  function kellyFraction(winRatePct, avgWinR, avgLossR) {
    const w = winRatePct / 100;
    const b = avgLossR > 0 ? avgWinR / avgLossR : 0;
    if (b <= 0) return 0;
    return Math.max(0, w - (1 - w) / b);
  }

  // Monte Carlo Equity Curve Simulator
  function runMonteCarlo({ startCapital = 100000, winRatePct = 45, avgWinR = 2.0, avgLossR = 1.0, riskPct = 1.0, trades = 120, feeR = 0.05, sims = 500 }) {
    const w = winRatePct / 100;
    const rFrac = riskPct / 100;
    const paths = [];
    const terminals = [];
    let profitCount = 0, dd25Count = 0, dd50Count = 0, ruinCount = 0;
    let worstStreakSum = 0;

    for (let s = 0; s < sims; s++) {
      let eq = startCapital;
      let peak = eq;
      let maxDD = 0;
      let curStreak = 0, maxStreak = 0;
      const curve = s < 40 ? [eq] : null; // store up to 40 sample lines for plotting
      const snapshot = [eq];

      for (let t = 1; t <= trades; t++) {
        const win = Math.random() < w;
        const rOutcome = (win ? avgWinR : -avgLossR) - feeR;
        // Slight realistic trade variance (±15%)
        const noisyR = rOutcome * (0.85 + Math.random() * 0.3);
        eq = Math.max(0, eq * (1 + rFrac * noisyR));
        if (eq > peak) peak = eq;
        const dd = peak > 0 ? (peak - eq) / peak : 1;
        if (dd > maxDD) maxDD = dd;

        if (!win) { curStreak++; if (curStreak > maxStreak) maxStreak = curStreak; }
        else { curStreak = 0; }

        if (eq <= startCapital * 0.1) { eq = 0; }
        if (curve) curve.push(eq);
        snapshot.push(eq);
      }
      if (curve) paths.push(curve);
      terminals.push(snapshot);
      if (eq > startCapital) profitCount++;
      if (maxDD >= 0.25) dd25Count++;
      if (maxDD >= 0.50) dd50Count++;
      if (eq <= startCapital * 0.25) ruinCount++;
      worstStreakSum += maxStreak;
    }

    // Compute percentile bands per step
    const p5 = [], p25 = [], p50 = [], p75 = [], p95 = [];
    const col = new Float64Array(sims);
    for (let t = 0; t <= trades; t++) {
      for (let s = 0; s < sims; s++) col[s] = terminals[s][t];
      col.sort();
      p5.push(col[Math.floor(sims * 0.05)]);
      p25.push(col[Math.floor(sims * 0.25)]);
      p50.push(col[Math.floor(sims * 0.50)]);
      p75.push(col[Math.floor(sims * 0.75)]);
      p95.push(col[Math.floor(sims * 0.95)]);
    }

    const finals = terminals.map(p => p[trades]).sort((a, b) => a - b);
    return {
      startCapital, trades, sims,
      samplePaths: paths,
      bands: { p5, p25, p50, p75, p95 },
      finals,
      probProfit: (profitCount / sims) * 100,
      probDD25: (dd25Count / sims) * 100,
      probDD50: (dd50Count / sims) * 100,
      probRuin: (ruinCount / sims) * 100,
      medianFinal: finals[Math.floor(sims * 0.5)],
      p5Final: finals[Math.floor(sims * 0.05)],
      p95Final: finals[Math.floor(sims * 0.95)],
      avgWorstStreak: worstStreakSum / sims
    };
  }

  // Deterministic PRNG for repeatable chart regime demos
  function mulberry32(seed) {
    let a = seed;
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateRegimeBars(regime = 'uptrend', n = 64) {
    const seeds = { uptrend: 101, range: 202, breakout: 303, crash: 404, meanrev: 505 };
    const rnd = mulberry32(seeds[regime] || 101);
    const bars = [];
    let price = regime === 'crash' ? 140 : 100;

    for (let i = 0; i < n; i++) {
      let drift = 0, vol = 1.6, volMult = 1;
      if (regime === 'uptrend') {
        drift = Math.sin(i / 5.5) * 0.7 + 0.55;
        vol = 1.4;
      } else if (regime === 'range') {
        drift = (102 - price) * 0.22 + (rnd() - 0.5) * 1.4;
        vol = 1.5;
      } else if (regime === 'breakout') {
        if (i < 34) { drift = (103 - price) * 0.25; vol = 0.75; volMult = 0.7; }
        else { drift = 1.65; vol = 2.1; volMult = i < 42 ? 2.4 : 1.4; }
      } else if (regime === 'crash') {
        drift = i < 20 ? 0.25 : i < 44 ? -1.85 : 0.75;
        vol = i < 20 ? 1.2 : i < 44 ? 2.9 : 1.8;
        volMult = i >= 20 && i < 44 ? 2.3 : 1;
      } else if (regime === 'meanrev') {
        drift = 0.28 + (100 + i * 0.28 - price) * 0.35 + (i === 18 || i === 38 || i === 51 ? -4.8 : 0);
        vol = 1.55;
        if (i === 18 || i === 38 || i === 51) volMult = 2.5;
      }

      const open = price;
      const change = drift + (rnd() - 0.5) * vol * 2;
      const close = Math.max(40, open + change);
      const hi = Math.max(open, close) + rnd() * vol * 0.9;
      const lo = Math.max(35, Math.min(open, close) - rnd() * vol * 0.9);
      const volume = Math.round((900 + rnd() * 700 + Math.abs(change) * 260) * volMult);
      bars.push({ o: open, h: hi, l: lo, c: close, v: volume });
      price = close;
    }
    return bars;
  }

  function calcSMA(bars, period) {
    const out = [];
    for (let i = 0; i < bars.length; i++) {
      if (i < period - 1) { out.push(null); continue; }
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) sum += bars[j].c;
      out.push(sum / period);
    }
    return out;
  }

  function calcEMA(bars, period) {
    const k = 2 / (period + 1);
    const out = [];
    let ema = bars[0].c;
    for (let i = 0; i < bars.length; i++) {
      ema = i === 0 ? bars[i].c : bars[i].c * k + ema * (1 - k);
      out.push(ema);
    }
    return out;
  }

  function calcBollinger(bars, period = 20, mult = 2) {
    const mid = calcSMA(bars, period);
    const upper = [], lower = [];
    for (let i = 0; i < bars.length; i++) {
      if (mid[i] === null) { upper.push(null); lower.push(null); continue; }
      let varSum = 0;
      for (let j = i - period + 1; j <= i; j++) varSum += (bars[j].c - mid[i]) ** 2;
      const sd = Math.sqrt(varSum / period);
      upper.push(mid[i] + mult * sd);
      lower.push(mid[i] - mult * sd);
    }
    return { mid, upper, lower };
  }

  function calcVWAP(bars) {
    let cumPV = 0, cumV = 0;
    return bars.map(b => {
      const tp = (b.h + b.l + b.c) / 3;
      cumPV += tp * b.v;
      cumV += b.v;
      return cumPV / cumV;
    });
  }

  function calcRSI(bars, period = 14) {
    const out = new Array(bars.length).fill(null);
    let avgG = 0, avgL = 0;
    for (let i = 1; i < bars.length; i++) {
      const diff = bars[i].c - bars[i - 1].c;
      const g = Math.max(0, diff), l = Math.max(0, -diff);
      if (i <= period) {
        avgG += g / period; avgL += l / period;
        if (i === period) out[i] = avgL === 0 ? 100 : 100 - 100 / (1 + avgG / avgL);
      } else {
        avgG = (avgG * (period - 1) + g) / period;
        avgL = (avgL * (period - 1) + l) / period;
        out[i] = avgL === 0 ? 100 : 100 - 100 / (1 + avgG / avgL);
      }
    }
    return out;
  }

  return {
    normCDF, normPDF, bs, evalOptionStrategy,
    expectancy, profitFactor, kellyFraction, runMonteCarlo,
    generateRegimeBars, calcSMA, calcEMA, calcBollinger, calcVWAP, calcRSI
  };
})();
