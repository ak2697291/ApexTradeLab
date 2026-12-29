// Infinite Procedural Risk Rapid-Fire Engine + Look-Alike Hard Candlestick Quiz Engine
// Pure client-side zero-dependency modules for the Trading Arcade.

window.TA_RISK_BLITZ = (function () {
  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const fmtINR = n => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const uniqueOpts = (correct, alts) => {
    const out = [correct];
    for (const a of alts) {
      if (a && !out.includes(a)) out.push(a);
      if (out.length === 4) break;
    }
    return out.sort(() => Math.random() - 0.5).map(v => ({ val: v, isRight: v === correct }));
  };

  // 10 Infinite Procedural Math Generators (never repeat!)
  const MATH_GENERATORS = [
    // 1. Exact Position Sizing
    () => {
      const acc = pick([200000, 500000, 1000000, 1500000, 2000000]);
      const riskPct = pick([0.5, 1, 1.5, 2]);
      const stopDist = pick([10, 20, 25, 40, 50]);
      const entry = pick([200, 400, 500, 800, 1000, 1500]);
      const sl = entry - stopDist;
      const riskAmt = acc * (riskPct / 100);
      const shares = Math.floor(riskAmt / stopDist);
      const opts = uniqueOpts(`${shares.toLocaleString('en-IN')} shares`, [
        `${(shares * 2).toLocaleString('en-IN')} shares`,
        `${Math.max(10, Math.round(shares / 2)).toLocaleString('en-IN')} shares`,
        `${Math.floor(acc / entry).toLocaleString('en-IN')} shares`,
        `${Math.round(shares * 1.5).toLocaleString('en-IN')} shares`
      ]);
      return {
        category: 'Position Sizing',
        kind: 'math',
        q: `Account ${fmtINR(acc)} · Max Risk ${riskPct}% · Entry ₹${entry} · Stop-Loss ₹${sl}. Exact shares to buy?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `1R Risk = ${fmtINR(riskAmt)}. Stop distance = ₹${stopDist}/sh. Shares = floor(${fmtINR(riskAmt)} ÷ ₹${stopDist}) = ${shares.toLocaleString('en-IN')} shares.`
      };
    },
    // 2. Drawdown Recovery %
    () => {
      const dd = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
      const rec = (dd / (100 - dd)) * 100;
      const ansStr = rec % 1 === 0 ? `+${rec.toFixed(0)}%` : `+${rec.toFixed(1)}%`;
      const opts = uniqueOpts(ansStr, [
        `+${dd}%`,
        `+${(dd + 10)}%`,
        `+${(rec * 0.7).toFixed(1)}%`,
        `+${(rec + 25).toFixed(0)}%`
      ]);
      return {
        category: 'Drawdown Math',
        kind: 'math',
        q: `Your trading account drops -${dd}% during a bad streak. What gain is needed just to break even?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Recovery = DD ÷ (1 − DD) = ${dd}% ÷ ${100 - dd}% = ${ansStr}. Nonlinear recovery math is why small stops save accounts!`
      };
    },
    // 3. Expectancy in R
    () => {
      const wr = pick([30, 35, 40, 45, 50, 60, 70, 80]);
      const avgWin = pick([0.2, 0.5, 0.8, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]);
      const expR = (wr / 100) * avgWin - ((100 - wr) / 100) * 1;
      const fmtR = v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}R`;
      const ansStr = fmtR(expR);
      const opts = uniqueOpts(ansStr, [
        fmtR(expR + 0.35),
        fmtR(expR - 0.30),
        fmtR(-expR || 0.25),
        fmtR(avgWin - 1),
        fmtR(expR + 0.60),
        fmtR(expR - 0.55)
      ]);
      return {
        category: 'Expectancy',
        kind: 'math',
        q: `System stats: ${wr}% Win Rate · Avg Win = +${avgWin}R · Avg Loss = -1R. Expectancy per trade?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `E = (${(wr/100).toFixed(2)} × ${avgWin}) − (${((100-wr)/100).toFixed(2)} × 1) = ${ansStr} per trade${expR > 0 ? ' (positive edge!)' : ' (negative edge — loses long-term!)'}.`
      };
    },
    // 4. Breakeven Win Rate from R:R
    () => {
      const rr = pick([1, 1.5, 2, 2.5, 3, 4]);
      const be = (1 / (1 + rr)) * 100;
      const ansStr = `${be.toFixed(1)}%`;
      const opts = uniqueOpts(ansStr, [
        `${(100 / rr).toFixed(1)}%`,
        `${(be + 12).toFixed(1)}%`,
        `${Math.max(5, be - 10).toFixed(1)}%`,
        `50.0%`
      ]);
      return {
        category: 'R:R & Breakeven',
        kind: 'math',
        q: `Your strategy targets 1 : ${rr} Reward-to-Risk (before fees). Minimum Win Rate needed to break even?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Breakeven WR = 1 ÷ (1 + R:R) = 1 ÷ ${1 + rr} = ${ansStr}. Higher R:R lets you profit even winning under 40% of trades!`
      };
    },
    // 5. Net Edge after Fee Drag
    () => {
      const gross = pick([0.08, 0.12, 0.15, 0.20, 0.25]);
      const spread = pick([0.03, 0.04, 0.05, 0.06]);
      const fees = pick([0.05, 0.06, 0.08, 0.10]);
      const slip = pick([0.02, 0.03, 0.04]);
      const net = gross - spread - fees - slip;
      const fmtP = v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
      const opts = uniqueOpts(fmtP(net), [
        fmtP(gross - fees),
        fmtP(gross),
        fmtP(net + 0.08),
        fmtP(net - 0.06)
      ]);
      return {
        category: 'Friction & Fees',
        kind: 'math',
        q: `Scalp gross edge = +${gross.toFixed(2)}%/trade. Round-trip spread = ${spread.toFixed(2)}%, brokerage+tax = ${fees.toFixed(2)}%, slippage = ${slip.toFixed(2)}%. Net result?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Net = ${gross.toFixed(2)}% − (${spread.toFixed(2)}% + ${fees.toFixed(2)}% + ${slip.toFixed(2)}%) = ${fmtP(net)} per trade.`
      };
    },
    // 6. Futures Leverage Shock
    () => {
      const lev = pick([4, 5, 6, 8, 10]);
      const drop = pick([2, 3, 4, 5, 6]);
      const marginLoss = lev * drop;
      const opts = uniqueOpts(`-${marginLoss}%`, [
        `-${drop}%`,
        `-${Math.round(marginLoss / 2)}%`,
        `-${Math.min(100, marginLoss + 15)}%`,
        `-${drop + lev}%`
      ]);
      return {
        category: 'Futures Leverage',
        kind: 'math',
        q: `You hold a Futures position with ${lev}× effective leverage. The underlying drops -${drop}%. Approximate % loss on posted margin?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Margin P&L % ≈ Leverage × Move% = ${lev} × (-${drop}%) = -${marginLoss}%. Size futures by ATR/stop distance, never free margin!`
      };
    },
    // 7. Options Intrinsic vs Extrinsic Value
    () => {
      const isCall = Math.random() < 0.5;
      const spot = pick([100, 200, 500, 1000]);
      const offset = pick([5, 10, 20]);
      const strike = isCall ? spot - offset : spot + offset;
      const ext = pick([3, 5, 8, 12]);
      const prem = offset + ext;
      const opts = uniqueOpts(`Intrinsic ₹${offset}, Extrinsic ₹${ext}`, [
        `Intrinsic ₹${ext}, Extrinsic ₹${offset}`,
        `Intrinsic ₹${prem}, Extrinsic ₹0`,
        `Intrinsic ₹0, Extrinsic ₹${prem}`,
        `Intrinsic ₹${offset + 2}, Extrinsic ₹${Math.max(1, ext - 2)}`
      ]);
      return {
        category: 'Options Pricing',
        kind: 'math',
        q: `Spot = ₹${spot}. A ₹${strike} ${isCall ? 'Call' : 'Put'} trades at ₹${prem}. What are its Intrinsic and Extrinsic values?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `${isCall ? 'Call Intrinsic = max(0, S − K)' : 'Put Intrinsic = max(0, K − S)'} = ₹${offset}. Extrinsic (time + IV value) = ₹${prem} − ₹${offset} = ₹${ext}.`
      };
    },
    // 8. Rule of 16 (Implied Daily Move)
    () => {
      const iv = pick([12, 16, 20, 24, 32, 40, 48]);
      const daily = iv / 16;
      const ansStr = `±${daily % 1 === 0 ? daily.toFixed(0) : daily.toFixed(2)}%`;
      const opts = uniqueOpts(ansStr, [
        `±${iv}%`,
        `±${(daily * 2).toFixed(1)}%`,
        `±${(daily * 0.5).toFixed(2)}%`,
        `±${(iv / 10).toFixed(1)}%`
      ]);
      return {
        category: 'Options Volatility',
        kind: 'math',
        q: `An index trades with Implied Volatility (IV) = ${iv}%. Rough 1-sigma DAILY expected move (Rule of 16)?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Daily 1σ move ≈ Annualized IV ÷ √252 ≈ IV ÷ 16 = ${iv}% ÷ 16 = ${ansStr} (~68% of sessions).`
      };
    },
    // 9. Iron Condor True Max Loss
    () => {
      const width = pick([5, 10, 20, 50, 100]);
      const credit = Math.round(width * 0.3);
      const mult = pick([25, 50, 75, 100]);
      const maxLoss = (width - credit) * mult;
      const opts = uniqueOpts(`₹${maxLoss.toLocaleString('en-IN')}`, [
        `₹${(credit * mult).toLocaleString('en-IN')}`,
        `₹${(width * mult).toLocaleString('en-IN')}`,
        `₹${Math.round(maxLoss * 0.5).toLocaleString('en-IN')}`,
        `₹${(maxLoss + credit * mult).toLocaleString('en-IN')}`
      ]);
      return {
        category: 'Options Risk',
        kind: 'math',
        q: `Iron Condor: ${width}-pt wings, credit received = ₹${credit}, lot multiplier = ${mult}. TRUE max loss per lot?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Max Loss = (Wing Width − Credit) × Lot Size = (${width} − ${credit}) × ${mult} = ₹${maxLoss.toLocaleString('en-IN')}. Always size by max loss, not credit!`
      };
    },
    // 10. Quarter Kelly Fraction
    () => {
      const wr = pick([45, 50, 55, 60]);
      const rr = pick([1.5, 2, 2.5, 3]);
      const fullK = (wr / 100) - ((1 - wr / 100) / rr);
      const qK = Math.max(0, (fullK / 4) * 100);
      const ansStr = `${qK.toFixed(1)}%`;
      const opts = uniqueOpts(ansStr, [
        `${(fullK * 100).toFixed(1)}%`,
        `${(qK * 2).toFixed(1)}%`,
        `${(qK * 0.5).toFixed(1)}%`,
        `${wr}%`,
        `${(qK + 2.5).toFixed(1)}%`,
        `${(qK + 5.0).toFixed(1)}%`
      ]);
      return {
        category: 'Kelly Sizing',
        kind: 'math',
        q: `Win Rate = ${wr}%, Avg Payoff = ${rr}R. What is Quarter-Kelly (¼ f*) risk % per trade?`,
        opts: opts.map(o => o.val),
        ans: opts.findIndex(o => o.isRight),
        exp: `Full Kelly f* = W − (1−W)/R = ${(fullK * 100).toFixed(1)}%. Quarter Kelly = ¼ × ${(fullK * 100).toFixed(1)}% = ${ansStr}.`
      };
    }
  ];

  // 18 Curated Realistic Pro Scenario & Psychology Cards
  const SCENARIOS = [
    { category: 'Options Trap', kind: 'scenario', q: 'Earnings tonight · IV = 85% · You think stock rises +3%. Smartest move?', opts: ['Buy naked ATM call', 'Use debit/credit spread or skip IV crush', '10× leverage futures', 'Buy far-OTM weekly call'], ans: 1, exp: 'IV collapse (85%→30%) easily wipes out +3% Delta gains — spreads offset Vega drag!' },
    { category: 'Circuit Breaker', kind: 'scenario', q: 'You hit your −2R daily loss limit before noon. Pro move?', opts: ['Lock out & walk away for the day', 'Double size to win it back before close', 'Remove stop-losses temporarily', 'Switch to weekly naked options'], ans: 0, exp: 'Daily circuit breakers stop a normal −2R day from spiraling into a −15R tilt blowup.' },
    { category: 'Order Types', kind: 'scenario', q: 'Price gaps BELOW your Stop-Limit sell floor (trigger ₹100, limit ₹99). Result?', opts: ['Fills at ₹100', 'Skipped / trapped unfilled as price drops!', 'Broker refunds the gap', 'Converts to market automatically'], ans: 1, exp: 'Stop-Limit becomes a resting limit order — overnight gaps skip cleanly past it leaving you exposed.' },
    { category: 'OI Analysis', kind: 'scenario', q: 'Stock jumps +3% while Open Interest surges +20%. Which quadrant?', opts: ['Short Covering', 'Long Buildup (Bullish!)', 'Long Unwinding', 'Short Buildup'], ans: 1, exp: 'Price ↑ + OI ↑ means fresh aggressive buyers are entering new positions.' },
    { category: 'Volume Filter', kind: 'scenario', q: 'Breakout clears resistance on 0.5× average volume. Best read?', opts: ['All-in immediately!', 'Suspect fakeout — wait for RVOL ≥ 1.5× or retest', 'Short with 5× margin', 'Ignore volume forever'], ans: 1, exp: 'Low-volume breakouts lack institutional sponsorship and frequently sweep stops.' },
    { category: 'Correlation Risk', kind: 'scenario', q: 'You hold 5 long IT stocks, each with a 1% stop-loss. True effective risk in a tech crash?', opts: ['Still 1% total', 'Closer to one ~5% correlated bet!', '0.2% per stock', 'Zero risk because stops exist'], ans: 1, exp: 'Correlations spike toward 1.0 during selloffs — diversification requires uncorrelated assets!' },
    { category: 'Psychology', kind: 'scenario', q: 'You broke your stop-loss rule, averaged down, and got lucky with a +12% bounce. Grade?', opts: ['A+ genius move!', 'Dangerous FAILURE (bad process + lucky win)', 'Neutral', 'Delete from journal'], ans: 1, exp: 'Outcome bias rewards fatal habits that eventually cause account ruin.' },
    { category: 'Anchoring', kind: 'scenario', q: '"I’ll just wait till this loser gets back to my buy price." #1 cure?', opts: ['Ask: "If 100% cash right now, would I buy this fresh?"', 'Watch the 1-min chart harder', 'Average down to lower entry', 'Delete the broker app'], ans: 0, exp: 'The market has zero memory of your entry price. Stay only if it’s a valid fresh trade.' },
    { category: 'Backtest Bugs', kind: 'scenario', q: 'Your Python backtest uses today’s Close to buy at today’s Open. What bug is this?', opts: ['Survivorship bias', 'Look-ahead bias (time travel!)', 'Slippage drift', 'Kelly error'], ans: 1, exp: 'At Open, Close hasn’t happened yet! Shift signals by +1 bar to enter next bar Open.' },
    { category: 'Backtest Bugs', kind: 'scenario', q: 'You test EMA(13)/EMA(41) out of 800 combos — only that spike worked. Conclusion?', opts: ['Secret institutional alpha', 'Classic curve-fitted overfitting noise', 'Deploy full capital', 'Zero drawdown guaranteed'], ans: 1, exp: 'Real edges form broad parameter plateaus (EMA 18/20/22/25 all work similarly).' },
    { category: 'Options Expiry', kind: 'scenario', q: 'Why do pros close/roll 45-DTE Iron Condors around 21 DTE?', opts: ['Exchanges ban holding under 21 DTE', 'Avoid exploding Gamma risk late in the cycle', 'Theta becomes zero', 'Margin drops to zero'], ans: 1, exp: 'Managing at 21 DTE dramatically reduces tail Gamma whiplash relative to tiny remaining credit.' },
    { category: 'Options Costs', kind: 'scenario', q: 'An illiquid option shows LTP = ₹12, Bid = ₹8.50, Ask = ₹15.50. Smartest order?', opts: ['Market buy immediately', 'Limit order near Mid (~₹12) — never market!', 'Sell at ₹8.50', 'Trust LTP blindly'], ans: 1, exp: 'Wide spreads punish market orders ruthlessly (+29% instant loss filling at Ask ₹15.50!).' },
    { category: 'Risk Rules', kind: 'scenario', q: 'Dr. Alexander Elder’s "6% Monthly Rule" tells you to do what?', opts: ['Target 6% daily gain', 'Stop trading for the month if losses + open risk hit 6%', 'Use 6× leverage', 'Hold 6 months minimum'], ans: 1, exp: 'The 2% rule protects against one trade; the 6% rule stops a bad month from snowballing.' },
    { category: 'Averaging Down', kind: 'scenario', q: 'Why is unscheduled averaging down on losing momentum trades deadly?', opts: ['Increases broker dividends', 'Concentrates largest capital into your worst ideas', 'Lowers Sharpe too slowly', 'Only fails on Fridays'], ans: 1, exp: 'Adding to a loser without a tested mean-reversion model turns −1R cuts into −10R wipeouts.' },
    { category: 'Indicators', kind: 'scenario', q: 'RSI(14), Stochastic, CCI & MACD are all on your chart. What problem?', opts: ['Zero lag', 'Collinear redundancy (4 views of same momentum)', 'Market-neutral hedge', 'Instant alpha'], ans: 1, exp: 'Build an orthogonal stack: 1 trend, 1 volatility/ATR, 1 momentum, 1 volume/structure.' },
    { category: 'Variance', kind: 'scenario', q: 'A proven 40% win-rate trend system just lost 7 trades in a row. Normal?', opts: ['No, delete system immediately!', 'Very normal over 100+ trades — verify sizing & sample', 'Mathematically impossible', 'Switch to 1-min scalping'], ans: 1, exp: 'At p(loss)=0.60, 0.6^7 ≈ 2.8% per starting bar — expected inside a 100-trade series!' },
    { category: 'Mean Reversion', kind: 'scenario', q: 'Connors RSI(2) < 5 triggers, BUT price is 12% BELOW its falling 200-SMA. Take it?', opts: ['Yes, buy bigger!', 'NO — skip without the macro SMA(200) bull filter!', 'Double leverage', 'Hold forever'], ans: 1, exp: 'In bear/crash regimes, "oversold" gets drastically more oversold — never drop the regime filter.' },
    { category: 'Process vs PnL', kind: 'scenario', q: 'Your Rule Compliance is 60% and Expectancy is negative after 50 trades. Fix first?', opts: ['Buy a new indicator pack', 'Fix EXECUTION / discipline first before changing strategy', 'Increase lot size', 'Trade overnight earnings'], ans: 1, exp: 'You cannot judge a strategy’s true edge until Rule Compliance reaches ~95%+!' }
  ];

  let lastScenarioIdx = -1;
  let lastMathIdx = -1;

  function nextQuestion(filter = 'all') {
    const useMath = filter === 'math' ? true : (filter === 'scenario' ? false : Math.random() < 0.58);
    if (useMath) {
      let idx = randInt(0, MATH_GENERATORS.length - 1);
      if (idx === lastMathIdx) idx = (idx + 1) % MATH_GENERATORS.length;
      lastMathIdx = idx;
      return MATH_GENERATORS[idx]();
    }
    let idx = randInt(0, SCENARIOS.length - 1);
    if (idx === lastScenarioIdx) idx = (idx + 1) % SCENARIOS.length;
    lastScenarioIdx = idx;
    const sc = SCENARIOS[idx];
    // Shuffle scenario options cleanly while preserving correct index
    const tagged = sc.opts.map((text, i) => ({ text, ok: i === sc.ans })).sort(() => Math.random() - 0.5);
    return {
      category: sc.category,
      kind: 'scenario',
      q: sc.q,
      opts: tagged.map(t => t.text),
      ans: tagged.findIndex(t => t.ok),
      exp: sc.exp
    };
  }

  return { nextQuestion, MATH_COUNT: MATH_GENERATORS.length, SCENARIO_COUNT: SCENARIOS.length };
})();


// Hard Look-Alike Candlestick Quiz Bank (22 formations including tricky twins!)
window.TA_CANDLE_QUIZ = (function () {
  const EXTRA_TRICKY = [
    {
      id: 'hanging-man', name: 'Hanging Man', type: 'Bearish Reversal', candlesCount: 1, reversalRate: 59,
      bars: [
        { o: 30, h: 43, l: 28, c: 41 }, { o: 41, h: 55, l: 39, c: 53 }, { o: 53, h: 66, l: 51, c: 64 },
        { o: 65, h: 68, l: 42, c: 63 }, // exact hammer shape AFTER uptrend!
        { o: 62, h: 64, l: 48, c: 50 }
      ],
      highlightIdx: 3,
      psychology: 'IDENTICAL shape to a Hammer — but forms at the TOP of an uptrend! Long lower wick shows sellers violently tested lower levels.',
      compareTip: 'Hammer = downtrend bottom (bullish). Hanging Man = SAME shape at uptrend top (bearish warning — needs red confirm!).'
    },
    {
      id: 'inverted-hammer', name: 'Inverted Hammer', type: 'Bullish Reversal', candlesCount: 1, reversalRate: 65,
      bars: [
        { o: 70, h: 72, l: 57, c: 59 }, { o: 59, h: 61, l: 45, c: 47 }, { o: 47, h: 49, l: 34, c: 36 },
        { o: 35, h: 60, l: 33, c: 38 }, // exact shooting-star shape AFTER downtrend!
        { o: 39, h: 56, l: 37, c: 54 }
      ],
      highlightIdx: 3,
      psychology: 'IDENTICAL shape to a Shooting Star — but forms at the BOTTOM of a downtrend! Upper wick shows buyers finally testing higher prices.',
      compareTip: 'Shooting Star = uptrend top (bearish). Inverted Hammer = SAME shape at downtrend bottom (bullish).'
    },
    {
      id: 'dragonfly-doji', name: 'Dragonfly Doji', type: 'Bullish Indecision', candlesCount: 1, reversalRate: 50,
      bars: [
        { o: 68, h: 70, l: 55, c: 57 }, { o: 57, h: 59, l: 44, c: 46 }, { o: 46, h: 48, l: 36, c: 38 },
        { o: 38, h: 39, l: 15, c: 38 }, // T-shape zero body!
        { o: 39, h: 52, l: 37, c: 50 }
      ],
      highlightIdx: 3,
      psychology: 'T-shaped candle: open & close are virtually identical at the very HIGH after a deep lower rejection.',
      compareTip: 'Dragonfly Doji = flat open/close ("T"). Hammer = visible small body at top. Gravestone = upside-down "T".'
    },
    {
      id: 'bullish-harami', name: 'Bullish Harami', type: 'Bullish Reversal', candlesCount: 2, reversalRate: 53,
      bars: [
        { o: 72, h: 74, l: 59, c: 61 }, { o: 61, h: 63, l: 49, c: 51 },
        { o: 54, h: 56, l: 30, c: 32 }, // big red mother bar
        { o: 38, h: 47, l: 36, c: 45 }, // tiny green baby inside!
        { o: 46, h: 60, l: 44, c: 58 }
      ],
      highlightIdx: [2, 3],
      psychology: 'Big red candle completely contains a tiny green inside candle — selling momentum abruptly stalls.',
      compareTip: 'Engulfing = bar 2 wraps bar 1. Harami = bar 1 wraps bar 2 ("pregnant" mother/baby shape!).'
    },
    {
      id: 'bearish-harami', name: 'Bearish Harami', type: 'Bearish Reversal', candlesCount: 2, reversalRate: 53,
      bars: [
        { o: 30, h: 44, l: 28, c: 42 }, { o: 42, h: 54, l: 40, c: 52 },
        { o: 46, h: 72, l: 44, c: 70 }, // big green mother bar
        { o: 62, h: 64, l: 53, c: 55 }, // tiny red baby inside!
        { o: 54, h: 56, l: 40, c: 42 }
      ],
      highlightIdx: [2, 3],
      psychology: 'Big green bar holds a tiny red candle completely inside its body — upside urgency freezes.',
      compareTip: 'Bearish Harami sits INSIDE bar 1. Bearish Engulfing swallows bar 1. Dark Cloud closes >50% into bar 1.'
    },
    {
      id: 'tweezer-top', name: 'Tweezer Top', type: 'Bearish Reversal', candlesCount: 2, reversalRate: 58,
      bars: [
        { o: 32, h: 46, l: 30, c: 44 }, { o: 44, h: 58, l: 42, c: 56 },
        { o: 56, h: 74, l: 54, c: 70 }, // high 74
        { o: 69, h: 74, l: 51, c: 53 }, // exact matching high 74!
        { o: 52, h: 54, l: 39, c: 41 }
      ],
      highlightIdx: [2, 3],
      psychology: 'Two consecutive candles print nearly identical highs — buyers hit a brick ceiling twice.',
      compareTip: 'Tweezer Top = matching HIGHS at resistance (bearish). Tweezer Bottom = matching LOWS at support (bullish).'
    },
    {
      id: 'three-black-crows', name: 'Three Black Crows', type: 'Bearish Reversal', candlesCount: 3, reversalRate: 78,
      bars: [
        { o: 52, h: 72, l: 50, c: 70 }, { o: 68, h: 70, l: 52, c: 54 },
        { o: 55, h: 57, l: 38, c: 40 }, { o: 41, h: 43, l: 24, c: 26 },
        { o: 26, h: 30, l: 19, c: 21 }
      ],
      highlightIdx: [1, 2, 3],
      psychology: 'Three consecutive long red bars closing near lows — heavy institutional distribution dumping.',
      compareTip: 'Exact mirror of Three White Soldiers (3 strong green bars). Strongest after an extended rally!'
    },
    {
      id: 'spinning-top', name: 'Spinning Top', type: 'Indecision', candlesCount: 1, reversalRate: 50,
      bars: [
        { o: 36, h: 50, l: 34, c: 48 }, { o: 48, h: 59, l: 46, c: 57 },
        { o: 56, h: 70, l: 42, c: 58 }, // balanced wicks + small body
        { o: 57, h: 61, l: 49, c: 51 }, { o: 51, h: 55, l: 44, c: 46 }
      ],
      highlightIdx: 2,
      psychology: 'Equal-ish upper & lower wicks around a tiny centered body — classic stalemate between bulls and bears.',
      compareTip: 'Unlike Hammer/Shooting Star (lopsided wick!), Spinning Top has balanced wicks on both sides.'
    }
  ];

  // Hand-crafted look-alike confusion groups (twins that genuinely trick beginners!)
  const CONFUSERS = {
    'hammer': ['hanging-man', 'inverted-hammer', 'dragonfly-doji', 'shooting-star', 'pin-bar-demand'],
    'hanging-man': ['hammer', 'shooting-star', 'dragonfly-doji', 'pin-bar-demand', 'inverted-hammer'],
    'shooting-star': ['inverted-hammer', 'doji-gravestone', 'hanging-man', 'hammer', 'spinning-top'],
    'inverted-hammer': ['shooting-star', 'hammer', 'doji-gravestone', 'hanging-man', 'spinning-top'],
    'doji-gravestone': ['dragonfly-doji', 'shooting-star', 'inverted-hammer', 'spinning-top', 'hammer'],
    'dragonfly-doji': ['doji-gravestone', 'hammer', 'hanging-man', 'spinning-top', 'pin-bar-demand'],
    'pin-bar-demand': ['hammer', 'hanging-man', 'dragonfly-doji', 'spinning-top', 'marubozu'],
    'spinning-top': ['dragonfly-doji', 'doji-gravestone', 'hammer', 'hanging-man', 'inverted-hammer'],
    'marubozu': ['three-white-soldiers', 'bullish-engulfing', 'spinning-top', 'hammer'],
    'bullish-engulfing': ['bullish-harami', 'piercing-line', 'tweezers-bottom', 'inside-bar'],
    'bearish-engulfing': ['bearish-harami', 'dark-cloud', 'tweezer-top', 'inside-bar'],
    'bullish-harami': ['inside-bar', 'bullish-engulfing', 'piercing-line', 'tweezers-bottom'],
    'bearish-harami': ['inside-bar', 'bearish-engulfing', 'dark-cloud', 'tweezer-top'],
    'inside-bar': ['bullish-harami', 'bearish-harami', 'bullish-engulfing', 'tweezers-bottom'],
    'piercing-line': ['bullish-engulfing', 'bullish-harami', 'dark-cloud', 'tweezers-bottom'],
    'dark-cloud': ['bearish-engulfing', 'bearish-harami', 'piercing-line', 'tweezer-top'],
    'tweezers-bottom': ['tweezer-top', 'bullish-engulfing', 'piercing-line', 'bullish-harami'],
    'tweezer-top': ['tweezers-bottom', 'bearish-engulfing', 'dark-cloud', 'bearish-harami'],
    'morning-star': ['evening-star', 'three-white-soldiers', 'bullish-engulfing', 'piercing-line'],
    'evening-star': ['morning-star', 'three-black-crows', 'bearish-engulfing', 'dark-cloud'],
    'three-white-soldiers': ['three-black-crows', 'morning-star', 'marubozu', 'bullish-engulfing'],
    'three-black-crows': ['three-white-soldiers', 'evening-star', 'bearish-engulfing', 'dark-cloud']
  };

  function getPool() {
    const base = Array.isArray(window.TA_CANDLESTICKS) ? window.TA_CANDLESTICKS : [];
    const seen = new Set(base.map(b => b.id));
    return base.concat(EXTRA_TRICKY.filter(x => !seen.has(x.id)));
  }

  function dealRound(hardMode = true, lastId = '') {
    const pool = getPool();
    const candidates = hardMode
      ? pool.filter(p => p.id !== lastId)
      : (window.TA_CANDLESTICKS || pool).filter(p => p.id !== lastId);
    const target = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];

    const twinIds = CONFUSERS[target.id] || [];
    const twins = twinIds.map(id => pool.find(p => p.id === id)).filter(Boolean);
    const sameCount = pool.filter(p => p.id !== target.id && p.candlesCount === target.candlesCount && !twinIds.includes(p.id));
    const others = pool.filter(p => p.id !== target.id && p.candlesCount !== target.candlesCount && !twinIds.includes(p.id));

    const distractorPool = hardMode
      ? [...twins.sort(() => Math.random() - 0.5), ...sameCount.sort(() => Math.random() - 0.5), ...others.sort(() => Math.random() - 0.5)]
      : [...twins.slice(0, 2).sort(() => Math.random() - 0.5), ...sameCount.sort(() => Math.random() - 0.5), ...others.sort(() => Math.random() - 0.5)];

    const distractors = [];
    for (const d of distractorPool) {
      if (!distractors.some(x => x.id === d.id)) distractors.push(d);
      if (distractors.length === 3) break;
    }

    const opts = [target, ...distractors].sort(() => Math.random() - 0.5);
    // In Hard Mode, include a subtle trend context clue so twins like Hammer vs Hanging Man are 100% fair!
    const trendHint = /Bullish/i.test(target.type)
      ? 'Context: After a downtrend near Support'
      : (/Bearish/i.test(target.type) ? 'Context: After an uptrend near Resistance' : 'Context: Inside an ongoing swing');
    return { target, opts, trendHint, isTwinRound: hardMode && twins.length >= 2 };
  }

  return { getPool, dealRound };
})();
