// Realistic Chart-Pattern Paper Trading Simulator Engine
// Generates 14 authentic classical chart patterns with realistic OHLC + volume profiles,
// probabilistic follow-through vs fakeouts (anchored to real market failure rates),
// interactive Target (TP) / Stop-Loss (SL) chart placement, bar-by-bar replay, and persistent P&L ledger.
window.TA_PATTERN_SIM = (function () {
  const LEDGER_KEY = 'apex_tradelab_sim_ledger_v1';
  const START_EQUITY = 1_000_000;
  const ROUND_TRIP_FEE_RATE = 0.0006; // ~0.06% realistic round-trip brokerage/STT/slippage

  function loadLedger() {
    try {
      const raw = localStorage.getItem(LEDGER_KEY);
      if (!raw) return { startEquity: START_EQUITY, equity: START_EQUITY, trades: [], skipped: 0 };
      const d = JSON.parse(raw);
      return {
        startEquity: Number(d.startEquity) || START_EQUITY,
        equity: isFinite(Number(d.equity)) ? Number(d.equity) : START_EQUITY,
        trades: Array.isArray(d.trades) ? d.trades : [],
        skipped: Number(d.skipped) || 0
      };
    } catch {
      return { startEquity: START_EQUITY, equity: START_EQUITY, trades: [], skipped: 0 };
    }
  }

  function saveLedger(ledger) {
    try { localStorage.setItem(LEDGER_KEY, JSON.stringify(ledger)); } catch { /* ignore */ }
  }

  function resetLedger() {
    const fresh = { startEquity: START_EQUITY, equity: START_EQUITY, trades: [], skipped: 0 };
    saveLedger(fresh);
    return fresh;
  }

  function rand(min, max) { return min + Math.random() * (max - min); }
  function roundPx(p) { return p >= 500 ? Math.round(p * 2) / 2 : Math.round(p * 100) / 100; }

  // Interpolate waypoints with realistic intrabar wicks & volatility noise
  function buildBarsFromPath(pathPts, volPts, basePrice, noiseScale = 0.007) {
    const bars = [];
    let prevClose = pathPts[0];
    for (let i = 0; i < pathPts.length; i++) {
      const target = pathPts[i];
      const o = i === 0 ? pathPts[0] * (1 + rand(-noiseScale * 0.6, noiseScale * 0.6)) : prevClose;
      const c = target * (1 + rand(-noiseScale * 0.35, noiseScale * 0.35));
      const bodyTop = Math.max(o, c);
      const bodyBot = Math.min(o, c);
      const wickUp = Math.abs(c - o) * rand(0.18, 0.9) + basePrice * rand(0.002, noiseScale * 0.9);
      const wickDn = Math.abs(c - o) * rand(0.18, 0.9) + basePrice * rand(0.002, noiseScale * 0.9);
      const h = bodyTop + wickUp;
      const l = Math.max(basePrice * 0.4, bodyBot - wickDn);
      bars.push({
        i,
        o: roundPx(o),
        h: roundPx(h),
        l: roundPx(l),
        c: roundPx(c),
        v: Math.max(12, Math.round((volPts[i] || 50) * rand(0.82, 1.18)))
      });
      prevClose = c;
    }
    return bars;
  }

  function lerpSeries(anchors, count) {
    const out = [];
    const segs = anchors.length - 1;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * segs;
      const idx = Math.min(segs - 1, Math.floor(t));
      const frac = t - idx;
      out.push(anchors[idx] + (anchors[idx + 1] - anchors[idx]) * frac);
    }
    return out;
  }

  // 14 Authentic Classical Chart Pattern Definitions
  const PATTERN_DEFS = [
    {
      id: 'double-bottom',
      name: 'Double Bottom ("W")',
      family: 'Reversal · Bullish',
      bias: 'long',
      winProb: 0.70,
      statNote: 'Bulkowski: ~70% upside follow-through; ~55% throwback retest to neckline.',
      setupHint: 'Two firm rejections near equal lows followed by surge back toward the middle neckline peak.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([1.10, 1.04, 0.96, 0.92, 0.98, 1.01, 0.96, 0.922, 0.96, 1.005], 34);
        const volPre = lerpSeries([75, 95, 115, 65, 55, 70, 52, 48, 82, 130], 34);
        const post = succeeds
          ? lerpSeries([1.005, 1.035, 1.012, 1.008, 1.045, 1.075, 1.105, 1.095, 1.12], 16)
          : lerpSeries([1.005, 1.022, 0.992, 0.955, 0.925, 0.90, 0.915, 0.895, 0.88], 16);
        const volPost = succeeds ? lerpSeries([145, 120, 62, 70, 125, 135, 110, 75, 95], 16) : lerpSeries([95, 70, 125, 145, 130, 110, 85, 95, 100], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.008 * b), levelLabel: 'Neckline',
          measured: roundPx((1.008 + 0.086) * b),
          idealStop: roundPx(0.958 * b)
        };
      },
      lesson(ok) { return ok ? 'Clean "W" neckline break held on the throwback retest before hitting measured move height.' : 'Fakeout failure! Roughly 25–30% of Double Bottoms fail back into the range — strict SL protects capital.'; }
    },
    {
      id: 'ascending-triangle',
      name: 'Ascending Triangle',
      family: 'Continuation · Bullish',
      bias: 'long',
      winProb: 0.70,
      statNote: 'Bulkowski: ~70% upward breakouts with ~60% pullback retest rate.',
      setupHint: 'Flat ceiling tested repeatedly while higher lows keep coiling tighter on shrinking volume.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.93, 1.00, 0.945, 1.002, 0.962, 1.001, 0.978, 0.999, 0.986, 1.005], 34);
        const volPre = lerpSeries([95, 105, 72, 85, 62, 70, 48, 52, 60, 125], 34);
        const post = succeeds
          ? lerpSeries([1.005, 1.032, 1.007, 1.028, 1.06, 1.088, 1.11, 1.10, 1.125], 16)
          : lerpSeries([1.005, 1.02, 0.985, 0.958, 0.935, 0.915, 0.925, 0.905, 0.89], 16);
        const volPost = succeeds ? lerpSeries([140, 125, 60, 95, 130, 118, 95, 80, 90], 16) : lerpSeries([90, 72, 130, 145, 120, 98, 80, 90, 95], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.002 * b), levelLabel: 'Resistance',
          measured: roundPx(1.09 * b),
          idealStop: roundPx(0.968 * b)
        };
      },
      lesson(ok) { return ok ? 'Buyers absorbed every supply test at flat resistance until the squeeze exploded higher.' : 'Failed squeeze! Always wait for a decisive close + volume or manage tightly below the last higher low.'; }
    },
    {
      id: 'bull-flag',
      name: 'Bull Flag',
      family: 'Continuation · Bullish',
      bias: 'long',
      winProb: 0.72,
      statNote: 'Strong pole momentum + orderly low-volume downward channel favors continuation.',
      setupHint: 'Sharp explosive flagpole followed by a calm, tight downward-drifting pullback on dry volume.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.87, 0.89, 0.95, 1.025, 1.005, 1.016, 0.992, 1.003, 0.985, 1.002], 34);
        const volPre = lerpSeries([55, 70, 145, 165, 72, 58, 48, 44, 42, 118], 34);
        const post = succeeds
          ? lerpSeries([1.002, 1.03, 1.055, 1.045, 1.078, 1.11, 1.13, 1.12, 1.145], 16)
          : lerpSeries([1.002, 1.018, 0.975, 0.945, 0.92, 0.91, 0.925, 0.905, 0.89], 16);
        const volPost = succeeds ? lerpSeries([135, 142, 120, 70, 130, 135, 110, 82, 95], 16) : lerpSeries([90, 70, 125, 140, 120, 95, 75, 85, 90], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.002 * b), levelLabel: 'Flag Top',
          measured: roundPx(1.115 * b),
          idealStop: roundPx(0.968 * b)
        };
      },
      lesson(ok) { return ok ? 'Healthy low-volume flag consolidation reloaded buyers for the next impulse leg.' : 'Flag broke down instead of continuing — tight stop right under the flag channel limits damage to 1R.'; }
    },
    {
      id: 'cup-handle',
      name: 'Cup & Handle',
      family: 'Breakout · Bullish',
      bias: 'long',
      winProb: 0.71,
      statNote: 'William O’Neil classic: shallow handle shakes out weak hands before rim expansion.',
      setupHint: 'Rounded bowl recovery back to prior rim peak, then a calm shallow dip on light volume.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([1.00, 0.955, 0.915, 0.90, 0.912, 0.945, 0.985, 1.002, 0.976, 1.004], 34);
        const volPre = lerpSeries([105, 78, 52, 42, 48, 72, 96, 110, 44, 125], 34);
        const post = succeeds
          ? lerpSeries([1.004, 1.032, 1.018, 1.052, 1.08, 1.105, 1.095, 1.125, 1.14], 16)
          : lerpSeries([1.004, 1.016, 0.978, 0.95, 0.93, 0.912, 0.92, 0.90, 0.892], 16);
        const volPost = succeeds ? lerpSeries([148, 130, 68, 125, 135, 118, 82, 105, 110], 16) : lerpSeries([92, 70, 120, 138, 115, 95, 80, 88, 92], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.002 * b), levelLabel: 'Cup Rim',
          measured: roundPx(1.105 * b),
          idealStop: roundPx(0.962 * b)
        };
      },
      lesson(ok) { return ok ? 'Institutional accumulation cleared the cup rim smoothly with O’Neil’s tight risk-reward.' : 'Rim rejection! Cutting fast at the handle low prevented a deep base collapse.'; }
    },
    {
      id: 'inv-hs',
      name: 'Inverse Head & Shoulders',
      family: 'Reversal · Bullish',
      bias: 'long',
      winProb: 0.74,
      statNote: 'Bulkowski: among the strongest bullish bottoming reversals (~74–83% in bull regimes).',
      setupHint: 'Left shoulder trough, deeper head bottom, higher right shoulder holding buyers above head low.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([1.07, 0.99, 0.95, 1.00, 0.89, 1.002, 0.948, 0.975, 1.004], 34);
        const volPre = lerpSeries([80, 95, 82, 78, 112, 92, 58, 72, 128], 34);
        const post = succeeds
          ? lerpSeries([1.004, 1.036, 1.012, 1.045, 1.08, 1.11, 1.125, 1.115, 1.14], 16)
          : lerpSeries([1.004, 1.02, 0.985, 0.955, 0.925, 0.905, 0.895, 0.908, 0.885], 16);
        const volPost = succeeds ? lerpSeries([148, 130, 62, 112, 128, 118, 95, 80, 100], 16) : lerpSeries([95, 72, 128, 145, 125, 102, 92, 84, 98], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.002 * b), levelLabel: 'Neckline',
          measured: roundPx(1.112 * b),
          idealStop: roundPx(0.944 * b)
        };
      },
      lesson(ok) { return ok ? 'Textbook Inverse H&S: failed new lows on the right shoulder signaled sellers were exhausted.' : 'Even high-probability reversals fail ~25% of the time — position sizing keeps losses routine.'; }
    },
    {
      id: 'ema-pullback',
      name: 'EMA(20) Trend Pullback',
      family: 'Swing · Bullish',
      bias: 'long',
      winProb: 0.67,
      statNote: 'Higher-High/Higher-Low uptrend pulling back calmly to dynamic EMA(20) support.',
      setupHint: 'Clean rising structure with an orderly 4-bar pullback resting on rising moving average.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.85, 0.89, 0.875, 0.935, 0.915, 0.975, 0.955, 1.022, 0.992, 1.002], 34);
        const volPre = lerpSeries([75, 105, 58, 115, 56, 120, 52, 132, 48, 90], 34);
        const post = succeeds
          ? lerpSeries([1.002, 1.028, 1.048, 1.04, 1.068, 1.095, 1.11, 1.12], 16)
          : lerpSeries([1.002, 1.012, 0.978, 0.95, 0.93, 0.915, 0.905, 0.892], 16);
        const volPost = succeeds ? lerpSeries([115, 120, 105, 65, 118, 125, 100, 95], 16) : lerpSeries([88, 70, 125, 145, 120, 100, 95, 100], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.992 * b), levelLabel: 'Pullback Low',
          measured: roundPx(1.085 * b),
          idealStop: roundPx(0.972 * b)
        };
      },
      lesson(ok) { return ok ? 'Institutions defended the rising EMA(20) cleanly — textbook swing entry!' : 'Trend structure broke (CHoCH) instead of bouncing — respect the stop when trend shifts.'; }
    },
    {
      id: 'double-top',
      name: 'Double Top ("M")',
      family: 'Reversal · Bearish',
      bias: 'short',
      winProb: 0.69,
      statNote: 'Bulkowski: ~69% downside continuation once the middle neckline cracks on volume.',
      setupHint: 'Buyers failed twice at the same resistance ceiling, now rolling over toward neckline support.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.91, 0.97, 1.05, 1.08, 1.01, 0.998, 1.05, 1.078, 1.03, 0.994], 34);
        const volPre = lerpSeries([75, 98, 118, 110, 62, 68, 74, 65, 95, 128], 34);
        const post = succeeds
          ? lerpSeries([0.994, 0.965, 0.992, 0.955, 0.925, 0.90, 0.885, 0.895, 0.875], 16)
          : lerpSeries([0.994, 0.98, 1.015, 1.045, 1.075, 1.09, 1.08, 1.105, 1.12], 16);
        const volPost = succeeds ? lerpSeries([140, 125, 65, 120, 138, 122, 95, 80, 98], 16) : lerpSeries([92, 75, 128, 148, 132, 115, 82, 108, 112], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.996 * b), levelLabel: 'Neckline',
          measured: roundPx(0.912 * b),
          idealStop: roundPx(1.036 * b)
        };
      },
      lesson(ok) { return ok ? 'Confirmed "M" breakdown! Sellers controlled the neckline retest and pushed straight to target.' : 'Bears got squeezed! Shorting failed double tops without a hard SL can hurt fast.'; }
    },
    {
      id: 'descending-triangle',
      name: 'Descending Triangle',
      family: 'Breakdown · Bearish',
      bias: 'short',
      winProb: 0.68,
      statNote: 'Flat support tested repeatedly while lower highs keep pressing downward.',
      setupHint: 'Each bounce gets weaker below a falling ceiling while horizontal floor gets hammered.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([1.08, 1.00, 1.055, 0.998, 1.038, 0.999, 1.022, 1.00, 1.012, 0.994], 34);
        const volPre = lerpSeries([92, 105, 68, 88, 60, 74, 52, 60, 68, 125], 34);
        const post = succeeds
          ? lerpSeries([0.994, 0.968, 0.992, 0.96, 0.932, 0.908, 0.895, 0.885], 16)
          : lerpSeries([0.994, 0.985, 1.018, 1.045, 1.068, 1.09, 1.105, 1.115], 16);
        const volPost = succeeds ? lerpSeries([138, 125, 65, 118, 130, 115, 92, 96], 16) : lerpSeries([95, 78, 130, 148, 125, 110, 95, 100], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.998 * b), levelLabel: 'Support',
          measured: roundPx(0.915 * b),
          idealStop: roundPx(1.03 * b)
        };
      },
      lesson(ok) { return ok ? 'Every lower high drained resting buyers at support until the floor snapped.' : 'Spring/Reclaim trap! Sometimes sellers exhaust right at support and squeeze higher.'; }
    },
    {
      id: 'head-shoulders',
      name: 'Head & Shoulders Top',
      family: 'Reversal · Bearish',
      bias: 'short',
      winProb: 0.72,
      statNote: 'Bulkowski: classic distribution top (~72%+ target reach after decisive neckline break).',
      setupHint: 'Left peak, higher exhausted head peak, weaker lower right shoulder rolling under neckline.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.93, 1.05, 1.00, 1.115, 0.998, 1.052, 1.022, 0.995], 34);
        const volPre = lerpSeries([80, 115, 74, 98, 86, 62, 78, 130], 34);
        const post = succeeds
          ? lerpSeries([0.995, 0.962, 0.99, 0.95, 0.915, 0.892, 0.875, 0.865], 16)
          : lerpSeries([0.995, 0.985, 1.025, 1.058, 1.088, 1.105, 1.12, 1.135], 16);
        const volPost = succeeds ? lerpSeries([145, 128, 60, 120, 135, 118, 95, 102], 16) : lerpSeries([95, 72, 128, 145, 130, 110, 95, 100], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.998 * b), levelLabel: 'Neckline',
          measured: roundPx(0.885 * b),
          idealStop: roundPx(1.046 * b)
        };
      },
      lesson(ok) { return ok ? 'Weaker volume on the head & right shoulder warned of distribution before the breakdown.' : 'Neckline held and squeezed shorts — why stops above the right shoulder matter!'; }
    },
    {
      id: 'rising-wedge',
      name: 'Rising Wedge',
      family: 'Exhaustion · Bearish',
      bias: 'short',
      winProb: 0.69,
      statNote: 'Bulkowski: breaks downward ~69% of the time as upward buying urgency dries up.',
      setupHint: 'Narrowing upward drift where higher highs shrink while volume fades steadily.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.91, 0.985, 0.945, 1.01, 0.978, 1.026, 0.998, 1.032, 0.995], 34);
        const volPre = lerpSeries([115, 95, 84, 72, 62, 54, 48, 42, 118], 34);
        const post = succeeds
          ? lerpSeries([0.995, 0.96, 0.935, 0.915, 0.93, 0.905, 0.885, 0.875], 16)
          : lerpSeries([0.995, 1.015, 1.042, 1.068, 1.088, 1.105, 1.115, 1.13], 16);
        const volPost = succeeds ? lerpSeries([142, 138, 128, 110, 68, 115, 112, 98], 16) : lerpSeries([92, 108, 132, 145, 125, 108, 92, 98], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.998 * b), levelLabel: 'Wedge Floor',
          measured: roundPx(0.912 * b),
          idealStop: roundPx(1.038 * b)
        };
      },
      lesson(ok) { return ok ? 'Fading volume inside narrowing higher highs is classic buyer exhaustion.' : 'Rare upside wedge break — cut cleanly on stop instead of arguing with price!'; }
    },
    {
      id: 'bear-flag',
      name: 'Bear Flag',
      family: 'Continuation · Bearish',
      bias: 'short',
      winProb: 0.70,
      statNote: 'Sharp selloff pole + weak low-volume upward drift often resolves lower.',
      setupHint: 'Brutal drop followed by a tepid, light-volume bounce channel rolling back down.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([1.14, 1.10, 1.04, 0.975, 0.995, 0.985, 1.012, 0.998, 1.018, 0.996], 34);
        const volPre = lerpSeries([68, 92, 148, 165, 62, 54, 48, 45, 42, 120], 34);
        const post = succeeds
          ? lerpSeries([0.996, 0.968, 0.94, 0.955, 0.922, 0.892, 0.875, 0.86], 16)
          : lerpSeries([0.996, 1.015, 1.042, 1.072, 1.095, 1.11, 1.125, 1.135], 16);
        const volPost = succeeds ? lerpSeries([140, 138, 122, 65, 130, 135, 115, 102], 16) : lerpSeries([92, 115, 135, 145, 128, 105, 92, 96], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(0.998 * b), levelLabel: 'Flag Floor',
          measured: roundPx(0.885 * b),
          idealStop: roundPx(1.032 * b)
        };
      },
      lesson(ok) { return ok ? 'Weak light-volume bounce couldn’t reclaim prior supply — classic short continuation.' : 'Strong dip buyers stepped in and invalidated the bear flag — disciplined SL saved you.'; }
    },
    {
      id: 'liquidity-sweep-trap',
      name: 'Liquidity Sweep (Bull Trap)',
      family: 'Trap · Bearish',
      bias: 'short',
      winProb: 0.72,
      statNote: 'Classic stop hunt: brief low-conviction poke above obvious highs, then sharp snap-back inside.',
      setupHint: 'Multiple equal highs poked briefly on a weak wick before snapping sharply back below resistance.',
      makePaths(b, succeeds) {
        const pre = lerpSeries([0.93, 1.00, 0.95, 1.001, 0.96, 1.002, 1.028, 0.992], 34);
        const volPre = lerpSeries([75, 92, 58, 80, 56, 78, 88, 142], 34);
        const post = succeeds
          ? lerpSeries([0.992, 0.965, 0.942, 0.922, 0.935, 0.91, 0.892, 0.88], 16)
          : lerpSeries([0.992, 1.015, 1.045, 1.072, 1.09, 1.11, 1.125, 1.14], 16);
        const volPost = succeeds ? lerpSeries([145, 130, 118, 95, 68, 110, 108, 96], 16) : lerpSeries([95, 118, 138, 145, 128, 112, 95, 100], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.002 * b), levelLabel: 'Trap High',
          measured: roundPx(0.915 * b),
          idealStop: roundPx(1.036 * b)
        };
      },
      lesson(ok) { return ok ? 'Trapped breakout buyers dumped right back into the range — great fade after rejection close!' : 'Price reclaimed highs with real demand instead of fading — always define invalidation.'; }
    },
    {
      id: 'sideways-chop',
      name: 'Sideways Choppy Range',
      family: 'No-Trend · Skip',
      bias: 'skip',
      winProb: 0.50,
      statNote: 'Flat overlapping swings & low trend strength bleed commissions — skipping IS positive edge!',
      setupHint: 'Repeated whipsaws inside a narrow horizontal box with zero directional expansion.',
      makePaths(b, _succeeds) {
        const pre = lerpSeries([0.99, 1.022, 0.978, 1.018, 0.982, 1.015, 0.985, 1.008, 0.996], 34);
        const volPre = lerpSeries([60, 52, 48, 55, 45, 50, 44, 48, 46], 34);
        const post = lerpSeries([0.996, 1.018, 0.978, 1.022, 0.982, 1.014, 0.986, 1.008, 0.994], 16);
        const volPost = lerpSeries([50, 46, 52, 48, 44, 48, 45, 46, 48], 16);
        return {
          pre: pre.map(x => x * b), post: post.map(x => x * b),
          volPre, volPost,
          level: roundPx(1.0 * b), levelLabel: 'Mid-Range',
          measured: roundPx(1.03 * b),
          idealStop: roundPx(0.97 * b)
        };
      },
      lesson() { return 'Low-ADX choppy ranges whip both longs and shorts while charging brokerage/STT. Pros protect mental & financial capital by skipping!'; }
    }
  ];

  const PRICE_BASES = [185, 320, 490, 740, 1080, 1460, 2150, 2940];
  let lastId = '';

  function dealRound() {
    let pool = PATTERN_DEFS.filter(p => p.id !== lastId);
    const def = pool[Math.floor(Math.random() * pool.length)];
    lastId = def.id;
    const base = PRICE_BASES[Math.floor(Math.random() * PRICE_BASES.length)];
    const succeeds = Math.random() < def.winProb;
    const data = def.makePaths(base, succeeds);
    const preBars = buildBarsFromPath(data.pre, data.volPre, base, 0.006);
    const postRaw = buildBarsFromPath(data.post, data.volPost, base, 0.007);
    // Anchor first future bar smoothly to entry close
    const entry = preBars[preBars.length - 1].c;
    const shift = entry - postRaw[0].o;
    const postBars = postRaw.map((bar, idx) => ({
      i: preBars.length + idx,
      o: roundPx(idx === 0 ? entry : bar.o + shift * Math.max(0, 1 - idx * 0.25)),
      h: roundPx(bar.h + shift * Math.max(0, 1 - idx * 0.25)),
      l: roundPx(bar.l + shift * Math.max(0, 1 - idx * 0.25)),
      c: roundPx(bar.c + shift * Math.max(0, 1 - idx * 0.25)),
      v: bar.v
    }));
    const allBars = preBars.concat(postBars);

    // Suggest sensible initial SL & TP (~2:1 R:R around recent swing range)
    const recentRange = Math.max(...preBars.slice(-14).map(x => x.h)) - Math.min(...preBars.slice(-14).map(x => x.l));
    const unit = Math.max(entry * 0.025, recentRange * 0.45);
    const defaultLongSL = roundPx(entry - unit);
    const defaultLongTP = roundPx(entry + unit * 2);
    const defaultShortSL = roundPx(entry + unit);
    const defaultShortTP = roundPx(entry - unit * 2);

    return {
      def,
      succeeds,
      base,
      preBars,
      postBars,
      allBars,
      entry,
      unit: roundPx(unit),
      keyLevel: data.level,
      keyLevelLabel: data.levelLabel,
      measured: data.measured,
      idealStop: data.idealStop,
      defaultLongSL,
      defaultLongTP,
      defaultShortSL,
      defaultShortTP
    };
  }

  function calcTradeMath({ equity, riskPct, side, entry, sl, tp, includeFees }) {
    const riskAmtBudget = equity * (riskPct / 100);
    const stopDist = Math.abs(entry - sl);
    const rewardDist = Math.abs(tp - entry);
    const valid = side === 'long'
      ? (sl < entry && tp > entry && stopDist > 0)
      : (sl > entry && tp < entry && stopDist > 0);
    if (!valid) {
      return { valid: false, riskAmtBudget, stopDist, rewardDist, qty: 0, rr: 0, potProfit: 0, maxLoss: 0, notional: 0, estFee: 0 };
    }
    let qty = Math.floor(riskAmtBudget / stopDist);
    // Cap notional at 1.5x equity (realistic swing/intraday limit without crazy 10x blowup)
    const maxQtyByCap = Math.floor((equity * 1.5) / entry);
    qty = Math.max(1, Math.min(qty, Math.max(1, maxQtyByCap)));
    const notional = qty * entry;
    const estFee = includeFees ? notional * ROUND_TRIP_FEE_RATE : 0;
    const maxLoss = qty * stopDist + estFee;
    const potProfit = qty * rewardDist - estFee;
    const rr = rewardDist / stopDist;
    return { valid: true, riskAmtBudget, stopDist, rewardDist, qty, rr, potProfit, maxLoss, notional, estFee };
  }

  // Evaluate exact bar-by-bar OHLC execution across postBars
  function evaluateTrade(round, side, sl, tp, qty, includeFees) {
    const entry = round.entry;
    let exitBarIdx = round.postBars.length - 1;
    let exitPrice = round.postBars[exitBarIdx].c;
    let outcome = 'TIME EXIT';

    for (let i = 0; i < round.postBars.length; i++) {
      const b = round.postBars[i];
      if (side === 'long') {
        const hitSL = b.l <= sl;
        const hitTP = b.h >= tp;
        // Conservative real-broker rule: if both hit in same bar, assume Stop-Loss first
        if (hitSL) { exitBarIdx = i; exitPrice = sl; outcome = 'STOP LOSS'; break; }
        if (hitTP) { exitBarIdx = i; exitPrice = tp; outcome = 'TARGET HIT'; break; }
      } else {
        const hitSL = b.h >= sl;
        const hitTP = b.l <= tp;
        if (hitSL) { exitBarIdx = i; exitPrice = sl; outcome = 'STOP LOSS'; break; }
        if (hitTP) { exitBarIdx = i; exitPrice = tp; outcome = 'TARGET HIT'; break; }
      }
    }

    const grossPnl = side === 'long' ? (exitPrice - entry) * qty : (entry - exitPrice) * qty;
    const fee = includeFees ? ((entry * qty + exitPrice * qty) * (ROUND_TRIP_FEE_RATE / 2)) : 0;
    const netPnl = grossPnl - fee;
    const oneR = Math.max(1, Math.abs(entry - sl) * qty);
    const rMult = netPnl / oneR;

    return {
      exitBarIdx,
      exitPrice: roundPx(exitPrice),
      outcome,
      grossPnl: Math.round(grossPnl),
      fee: Math.round(fee),
      netPnl: Math.round(netPnl),
      rMult: Math.round(rMult * 100) / 100
    };
  }

  function calcEMA(bars, period = 20) {
    const k = 2 / (period + 1);
    const out = [];
    let ema = bars[0].c;
    for (let i = 0; i < bars.length; i++) {
      ema = i === 0 ? bars[0].c : bars[i].c * k + ema * (1 - k);
      out.push(ema);
    }
    return out;
  }

  // Render interactive OHLC + Volume + Entry/SL/TP chart with click-to-set levels
  function renderChart(allBars, visibleCount, opts = {}) {
    const bars = allBars.slice(0, visibleCount);
    const W = 760, H = 340, padL = 16, padR = 116, padT = 18, priceH = 236, volTop = 266, volH = 52;
    const totalSlots = allBars.length; // keep x-scale stable during bar-by-bar replay!

    const prices = allBars.flatMap(b => [b.h, b.l]);
    if (opts.entry != null) prices.push(opts.entry);
    if (opts.sl != null) prices.push(opts.sl);
    if (opts.tp != null) prices.push(opts.tp);
    if (opts.keyLevel != null && opts.showPatternGuide) prices.push(opts.keyLevel);

    let minP = Math.min(...prices), maxP = Math.max(...prices);
    const span = Math.max(1e-4, maxP - minP);
    minP -= span * 0.08;
    maxP += span * 0.08;
    const toY = p => padT + (1 - (p - minP) / (maxP - minP)) * (priceH - padT);
    const plotW = W - padL - padR;
    const step = plotW / totalSlots;
    const bw = Math.max(5, Math.min(11, step * 0.62));
    const maxV = Math.max(1, ...allBars.map(b => b.v));

    // Collision-free right-axis level badges
    const rawLevels = [];
    if (opts.tp != null && opts.side !== 'skip') rawLevels.push({ price: opts.tp, label: 'TP', col: 'var(--bull)' });
    if (opts.entry != null) rawLevels.push({ price: opts.entry, label: 'ENT', col: 'var(--accent)' });
    if (opts.sl != null && opts.side !== 'skip') rawLevels.push({ price: opts.sl, label: 'SL', col: 'var(--bear)' });
    if (opts.keyLevel != null && opts.showPatternGuide) rawLevels.push({ price: opts.keyLevel, label: (opts.keyLevelLabel || 'KEY').slice(0, 6), col: 'var(--amber)' });
    if (opts.exitPrice != null) rawLevels.push({ price: opts.exitPrice, label: 'EXIT', col: 'var(--violet)' });

    const MIN_GAP = 20;
    const pills = rawLevels.map(lv => ({ ...lv, lineY: toY(lv.price), labelY: toY(lv.price) })).sort((a, b) => a.lineY - b.lineY);
    for (let i = 1; i < pills.length; i++) {
      if (pills[i].labelY - pills[i - 1].labelY < MIN_GAP) pills[i].labelY = pills[i - 1].labelY + MIN_GAP;
    }
    if (pills.length && pills[pills.length - 1].labelY > priceH) {
      pills[pills.length - 1].labelY = priceH;
      for (let i = pills.length - 2; i >= 0; i--) {
        if (pills[i + 1].labelY - pills[i].labelY < MIN_GAP) pills[i].labelY = pills[i + 1].labelY - MIN_GAP;
      }
    }

    const grid = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + f * (priceH - padT);
      const pv = maxP - f * (maxP - minP);
      const hide = pills.some(p => Math.abs(p.labelY - y) < 14);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1"/>
        ${hide ? '' : `<text x="${W - padR + 8}" y="${(y + 3.5).toFixed(1)}" fill="var(--text-dim)" font-size="10" font-family="var(--font-mono)">₹${pv >= 500 ? pv.toFixed(0) : pv.toFixed(1)}</text>`}`;
    }).join('');

    // Shaded Reward & Risk Zones (before reveal or during replay)
    let zones = '';
    if (opts.side !== 'skip' && opts.entry != null && opts.sl != null && opts.tp != null) {
      const eY = toY(opts.entry), tpY = toY(opts.tp), slY = toY(opts.sl);
      const zx = padL + (opts.decisionIdx || 34) * step;
      const zw = W - padR - zx;
      zones = `<rect x="${zx.toFixed(1)}" y="${Math.min(eY, tpY).toFixed(1)}" width="${zw.toFixed(1)}" height="${Math.abs(tpY - eY).toFixed(1)}" fill="var(--bull)" opacity="0.11"/>
        <rect x="${zx.toFixed(1)}" y="${Math.min(eY, slY).toFixed(1)}" width="${zw.toFixed(1)}" height="${Math.abs(slY - eY).toFixed(1)}" fill="var(--bear)" opacity="0.11"/>`;
    }

    // Decision vertical divider line
    const divX = padL + ((opts.decisionIdx || 34) - 0.5) * step;
    const divider = `<line x1="${divX.toFixed(1)}" y1="${padT}" x2="${divX.toFixed(1)}" y2="${volTop + volH}" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="4 4"/>
      <text x="${divX.toFixed(1)}" y="${padT - 5}" text-anchor="middle" fill="var(--text-dim)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">DECISION BAR</text>`;

    // Future hidden zone mask when still deciding
    const futureShade = visibleCount <= (opts.decisionIdx || 34)
      ? `<rect x="${(divX + 1).toFixed(1)}" y="${padT}" width="${(W - padR - divX - 1).toFixed(1)}" height="${priceH - padT}" fill="var(--surface-2)" opacity="0.32"/>
         <text x="${((divX + W - padR) / 2).toFixed(1)}" y="${(padT + priceH) / 2}" text-anchor="middle" fill="var(--text-dim)" font-size="11.5" font-weight="700" font-family="var(--font-sans)">Future 16 Bars Hidden — Click Chart to Place TP / SL</text>`
      : '';

    const emas = calcEMA(bars, 20);
    const emaPts = emas.map((v, i) => `${(padL + i * step + step / 2).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');

    const candlesSvg = bars.map((b, i) => {
      const cx = padL + i * step + step / 2;
      const bull = b.c >= b.o;
      const col = bull ? 'var(--bull)' : 'var(--bear)';
      const top = toY(Math.max(b.o, b.c));
      const bot = toY(Math.min(b.o, b.c));
      const bh = Math.max(2, bot - top);
      const vh = Math.max(2, (b.v / maxV) * volH);
      return `<line x1="${cx.toFixed(1)}" y1="${toY(b.h).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${toY(b.l).toFixed(1)}" stroke="${col}" stroke-width="1.4"/>
        <rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.6" fill="${col}"/>
        <rect x="${(cx - bw / 2).toFixed(1)}" y="${(volTop + volH - vh).toFixed(1)}" width="${bw.toFixed(1)}" height="${vh.toFixed(1)}" rx="1" fill="${col}" opacity="0.45"/>`;
    }).join('');

    const levelsSvg = pills.map(p => {
      const xEnd = W - padR;
      const px = xEnd + 7;
      const leader = Math.abs(p.labelY - p.lineY) > 1.5
        ? `<polyline points="${xEnd},${p.lineY.toFixed(1)} ${xEnd + 3},${p.labelY.toFixed(1)} ${px},${p.labelY.toFixed(1)}" fill="none" stroke="${p.col}" stroke-width="1.2"/>`
        : '';
      const pTxt = p.price >= 500 ? p.price.toFixed(0) : p.price.toFixed(1);
      return `<line x1="${padL}" y1="${p.lineY.toFixed(1)}" x2="${xEnd}" y2="${p.lineY.toFixed(1)}" stroke="${p.col}" stroke-width="1.5" stroke-dasharray="${p.label === 'ENT' ? '3 3' : '6 4'}" opacity="0.92"/>
        ${leader}
        <rect x="${px}" y="${(p.labelY - 8.5).toFixed(1)}" width="${padR - 13}" height="17" rx="5" fill="${p.col}"/>
        <text class="ai-lv-txt ${p.col === 'var(--amber)' ? 'amber' : ''}" x="${px + 6}" y="${(p.labelY + 3.5).toFixed(1)}" font-size="9.5" font-weight="800" font-family="var(--font-mono)">${p.label} ₹${pTxt}</text>`;
    }).join('');

    const svg = `<svg id="sim-chart-svg" class="sim-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"
      data-minp="${minP}" data-maxp="${maxP}" data-padt="${padT}" data-priceh="${priceH}" data-h="${H}">
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="var(--chart-bg)"/>
      ${grid}${futureShade}${zones}${divider}
      <text x="${padL + 4}" y="${volTop - 5}" fill="var(--text-dim)" font-size="9" font-weight="700" font-family="var(--font-mono)">VOLUME</text>
      <polyline points="${emaPts}" fill="none" stroke="var(--amber)" stroke-width="1.8" opacity="0.88"/>
      ${candlesSvg}${levelsSvg}
    </svg>`;
    return svg;
  }

  function renderEquityCurve(ledger) {
    const pts = [ledger.startEquity];
    let running = ledger.startEquity;
    ledger.trades.forEach(t => { running += t.netPnl; pts.push(running); });
    if (pts.length < 2) {
      return `<div class="xs muted" style="text-align:center;padding:18px 0">Take your first simulated deal to plot your live Equity Curve!</div>`;
    }
    const W = 520, H = 120, pad = 16;
    const minY = Math.min(...pts) * 0.996;
    const maxY = Math.max(...pts) * 1.004;
    const span = Math.max(1, maxY - minY);
    const toX = i => pad + (i / (pts.length - 1)) * (W - pad * 2);
    const toY = v => pad + (1 - (v - minY) / span) * (H - pad * 2);
    const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
    const up = pts[pts.length - 1] >= ledger.startEquity;
    const col = up ? 'var(--bull)' : 'var(--bear)';
    const baseY = toY(ledger.startEquity);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
      <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="var(--chart-bg)"/>
      <line x1="${pad}" y1="${baseY.toFixed(1)}" x2="${W - pad}" y2="${baseY.toFixed(1)}" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map((v, i) => `<circle cx="${toX(i).toFixed(1)}" cy="${toY(v).toFixed(1)}" r="3.2" fill="${col}"/>`).join('')}
    </svg>`;
  }

  function statsFromLedger(ledger) {
    const trades = ledger.trades;
    const n = trades.length;
    const wins = trades.filter(t => t.netPnl > 0);
    const losses = trades.filter(t => t.netPnl <= 0);
    const totalPnl = trades.reduce((a, b) => a + b.netPnl, 0);
    const totalFees = trades.reduce((a, b) => a + (b.fee || 0), 0);
    const grossWin = wins.reduce((a, b) => a + b.netPnl, 0);
    const grossLoss = Math.abs(losses.reduce((a, b) => a + b.netPnl, 0));
    const avgR = n ? trades.reduce((a, b) => a + b.rMult, 0) / n : 0;
    return {
      count: n,
      wins: wins.length,
      losses: losses.length,
      skipped: ledger.skipped || 0,
      winRate: n ? Math.round((wins.length / n) * 100) : 0,
      totalPnl,
      returnPct: ((totalPnl / ledger.startEquity) * 100),
      totalFees,
      profitFactor: grossLoss > 0 ? (grossWin / grossLoss) : (grossWin > 0 ? 9.99 : 0),
      avgR
    };
  }

  return {
    PATTERN_DEFS, START_EQUITY,
    loadLedger, saveLedger, resetLedger,
    dealRound, calcTradeMath, evaluateTrade,
    renderChart, renderEquityCurve, statsFromLedger, roundPx
  };
})();
