// Candlestick Patterns, Classic Chart Patterns & Technical Indicators
// Empirical stats sourced from Thomas Bulkowski's Encyclopedia of Candlestick Charts
// and Encyclopedia of Chart Patterns (daily U.S. equity historical tests).

window.TA_CANDLESTICKS = [
  {
    id: 'hammer', name: 'Hammer', type: 'Bullish Reversal', candlesCount: 1,
    reversalRate: 60, perfRank: '65 / 103', freqRank: '36 / 103',
    bars: [
      { o: 68, h: 70, l: 55, c: 58 }, { o: 58, h: 60, l: 46, c: 48 }, { o: 48, h: 50, l: 38, c: 40 },
      { o: 38, h: 41, l: 16, c: 40 }, // hammer
      { o: 41, h: 55, l: 39, c: 53 }  // confirm
    ],
    highlightIdx: 3,
    psychology: 'Sellers hammered price sharply lower intraday, but buyers aggressively stepped in to absorb supply and close near the top.',
    rules: 'Small body near top of range, lower wick ≥ 2× body length, minimal upper wick, appears after a clear downtrend.',
    trap: 'Standalone reversal rate is only 60% (near coin-flip). Always require support zone confluence + a bullish confirmation close next bar.'
  },
  {
    id: 'shooting-star', name: 'Shooting Star', type: 'Bearish Reversal', candlesCount: 1,
    reversalRate: 59, perfRank: '55 / 103', freqRank: '37 / 103',
    bars: [
      { o: 32, h: 44, l: 30, c: 42 }, { o: 42, h: 56, l: 40, c: 54 }, { o: 54, h: 66, l: 52, c: 64 },
      { o: 66, h: 90, l: 63, c: 65 }, // shooting star
      { o: 64, h: 66, l: 49, c: 51 }
    ],
    highlightIdx: 3,
    psychology: 'Buyers pushed price dramatically higher after an uptrend, only to be completely overwhelmed by sellers rejecting the peak.',
    rules: 'Small body near bottom, upper wick ≥ 2× body, minimal lower wick, forms after a rally ideally into resistance.',
    trap: '59% reversal rate standalone—high false-signal noise in strong momentum trends unless backed by resistance + bearish close.'
  },
  {
    id: 'bullish-engulfing', name: 'Bullish Engulfing', type: 'Bullish Reversal', candlesCount: 2,
    reversalRate: 63, perfRank: '84 / 103', freqRank: '12 / 103',
    bars: [
      { o: 72, h: 75, l: 58, c: 60 }, { o: 60, h: 63, l: 46, c: 49 },
      { o: 49, h: 51, l: 36, c: 39 }, // small bear
      { o: 35, h: 60, l: 33, c: 57 }, // engulfing bull
      { o: 57, h: 68, l: 54, c: 65 }
    ],
    highlightIdx: [2, 3],
    psychology: 'After steady selling, buyers open below prior close and power cleanly past the entire prior red body—signaling urgent short covering & demand.',
    rules: 'In a downtrend: red candle followed by a green candle whose real body completely engulfs the prior body. Higher volume boosts odds.',
    trap: 'Occurs very frequently (rank 12/103) and follow-through magnitude ranks low (84/103). Best at major support/pullbacks in an HTF uptrend.'
  },
  {
    id: 'bearish-engulfing', name: 'Bearish Engulfing', type: 'Bearish Reversal', candlesCount: 2,
    reversalRate: 79, perfRank: '91 / 103', freqRank: '11 / 103',
    bars: [
      { o: 34, h: 48, l: 31, c: 45 }, { o: 46, h: 58, l: 43, c: 56 },
      { o: 56, h: 68, l: 54, c: 65 }, // small bull
      { o: 69, h: 71, l: 44, c: 47 }, // engulfing bear
      { o: 47, h: 50, l: 35, c: 38 }
    ],
    highlightIdx: [2, 3],
    psychology: 'Late-stage buyers get trapped at a gap-up high as heavy selling sweeps the entire previous session’s gains.',
    rules: 'In an uptrend: green candle completely engulfed by the next red candle’s real body.',
    trap: 'High reversal rate (79%!) but often produces only a shallow pullback (weak magnitude rank 91/103). Scale profits near first support.'
  },
  {
    id: 'morning-star', name: 'Morning Star', type: 'Bullish Reversal', candlesCount: 3,
    reversalRate: 78, perfRank: '12 / 103', freqRank: '66 / 103',
    bars: [
      { o: 76, h: 79, l: 52, c: 54 }, // big red
      { o: 49, h: 51, l: 35, c: 41 }, // star (indecision)
      { o: 43, h: 72, l: 42, c: 69 }, // strong green closing well into bar 1
      { o: 70, h: 80, l: 66, c: 78 }
    ],
    highlightIdx: [0, 1, 2],
    psychology: 'Classic 3-act reversal: (1) Capitulation selling, (2) Exhaustion/stalemate, (3) Aggressive buying erasing >50% of the crash bar.',
    rules: 'Tall red candle → small-bodied gap/low star → tall green candle closing past midpoint of candle 1.',
    trap: 'One of Bulkowski’s highest-performing reversals (78% reversal, #12 overall). Still confirm R:R isn’t ruined by buying an oversized bar 3.'
  },
  {
    id: 'evening-star', name: 'Evening Star', type: 'Bearish Reversal', candlesCount: 3,
    reversalRate: 72, perfRank: '4 / 103', freqRank: '70 / 103',
    bars: [
      { o: 30, h: 58, l: 28, c: 56 }, // big green
      { o: 61, h: 72, l: 57, c: 63 }, // star
      { o: 60, h: 62, l: 36, c: 39 }, // strong red
      { o: 39, h: 42, l: 26, c: 29 }
    ],
    highlightIdx: [0, 1, 2],
    psychology: 'Momentum surges, stalls at a blow-off equilibrium bar, then violent distribution crushes late longs below bar 1’s midpoint.',
    rules: 'Strong green bar → small indecisive star at highs → strong red bar closing well into bar 1’s body.',
    trap: 'Wait for bar 3 to actually close; anticipating on bar 2 (the star) gets stopped out repeatedly in strong trends.'
  },
  {
    id: 'doji-gravestone', name: 'Gravestone Doji', type: 'Indecision / Bearish', candlesCount: 1,
    reversalRate: 51, perfRank: '77 / 103', freqRank: '68 / 103',
    bars: [
      { o: 34, h: 46, l: 32, c: 44 }, { o: 44, h: 58, l: 42, c: 56 },
      { o: 57, h: 86, l: 56, c: 57.5 }, // gravestone doji
      { o: 57, h: 59, l: 45, c: 47 }
    ],
    highlightIdx: 2,
    psychology: 'Open and close pinned at the low after a rejected spike upward. Shows equilibrium leaning bearish after an extended rally.',
    rules: 'Open ≈ Close near the session low with a very long upper shadow.',
    trap: 'Textbook folklore overstates Dojis wildly! Bulkowski measured just 51% reversal—virtually a coin flip without multi-candle confirmation.'
  },
  {
    id: 'marubozu', name: 'Bullish Marubozu', type: 'Momentum Continuation', candlesCount: 1,
    reversalRate: 55, perfRank: '30 / 103', freqRank: '45 / 103',
    bars: [
      { o: 30, h: 38, l: 28, c: 35 }, { o: 35, h: 40, l: 32, c: 37 },
      { o: 37, h: 74, l: 37, c: 74 }, // marubozu
      { o: 73, h: 82, l: 67, c: 79 }
    ],
    highlightIdx: 2,
    psychology: 'Pure one-sided institutional imbalance: buyers controlled every single tick from open to close with zero meaningful rejection.',
    rules: 'Large body with virtually zero upper or lower wicks. Indicates breakout ignition or trend acceleration.',
    trap: 'Buying blindly after a giant Marubozu far from a base invites instant mean-reversion pullback. Often better to buy the 38%–50% retest.'
  },
  {
    id: 'inside-bar', name: 'Inside Bar (Compression)', type: 'Breakout Setup', candlesCount: 2,
    reversalRate: 50, perfRank: 'Context-Dependent', freqRank: 'Very Common',
    bars: [
      { o: 35, h: 46, l: 33, c: 44 },
      { o: 44, h: 74, l: 40, c: 70 }, // mother bar
      { o: 62, h: 66, l: 49, c: 54 }, // inside bar
      { o: 55, h: 84, l: 53, c: 82 }  // breakout
    ],
    highlightIdx: [1, 2],
    psychology: 'Volatility contraction (coiling spring). Buyers and sellers reach a temporary standoff inside the mother bar’s range before expansion.',
    rules: 'Bar 2’s High ≤ Bar 1’s High AND Bar 2’s Low ≥ Bar 1’s Low. Enter breakout in direction of HTF trend with stop opposite side.',
    trap: 'Inside bars inside choppy ranges trigger double-whipsaws. Best in strong trends after a clean impulse leg.'
  },
  {
    id: 'three-white-soldiers', name: 'Three White Soldiers', type: 'Bullish Reversal', candlesCount: 3,
    reversalRate: 82, perfRank: '3 / 103', freqRank: '82 / 103',
    bars: [
      { o: 50, h: 52, l: 30, c: 32 },
      { o: 34, h: 52, l: 32, c: 50 },
      { o: 47, h: 69, l: 45, c: 67 },
      { o: 64, h: 86, l: 62, c: 84 }
    ],
    highlightIdx: [1, 2, 3],
    psychology: 'Sustained multi-day institutional accumulation—each session opens within the prior body and closes firmly near its high.',
    rules: 'Three consecutive tall green candles with progressively higher closes and short upper wicks after a decline.',
    trap: 'Rare but powerful (#3 overall rank, 82% reversal). Short-term overextended immediately after bar 3, so use pullbacks or wider risk.'
  },
  {
    id: 'piercing-line', name: 'Piercing Line', type: 'Bullish Reversal', candlesCount: 2,
    reversalRate: 64, perfRank: '40 / 103', freqRank: '56 / 103',
    bars: [
      { o: 76, h: 78, l: 56, c: 59 }, { o: 59, h: 61, l: 40, c: 42 },
      { o: 34, h: 56, l: 32, c: 53 }, // opens below low, closes >50% of prior body
      { o: 53, h: 66, l: 51, c: 63 }
    ],
    highlightIdx: [1, 2],
    psychology: 'Failed breakdown gap! Panic sellers dump below yesterday’s low, but aggressive buyers reverse it more than halfway back up bar 1.',
    rules: 'Downtrend red bar → gap-down open → green bar closing strictly above the 50% midpoint of prior red body.',
    trap: 'Fails more often if bar 2 stalls below the midpoint—treat that as a weak dead-cat bounce instead.'
  },
  {
    id: 'dark-cloud', name: 'Dark Cloud Cover', type: 'Bearish Reversal', candlesCount: 2,
    reversalRate: 60, perfRank: '22 / 103', freqRank: '51 / 103',
    bars: [
      { o: 32, h: 48, l: 30, c: 46 }, { o: 46, h: 68, l: 44, c: 65 },
      { o: 72, h: 74, l: 51, c: 53 }, // gap up then drops >50%
      { o: 53, h: 55, l: 38, c: 41 }
    ],
    highlightIdx: [1, 2],
    psychology: 'Classic bull trap: euphoria gap above prior high immediately meets aggressive distribution closing deep inside prior green bar.',
    rules: 'Uptrend green bar → open above prior high → red bar closing below prior body’s midpoint.',
    trap: 'Wait for confirmation close below the dark cloud low in strong secular bull indices.'
  },
  {
    id: 'pin-bar-demand', name: 'Liquidity Sweep Pin Bar', type: 'Smart-Money Reversal', candlesCount: 1,
    reversalRate: 66, perfRank: 'High at Key S/R', freqRank: 'Moderate',
    bars: [
      { o: 56, h: 60, l: 44, c: 46 }, { o: 46, h: 49, l: 42, c: 45 },
      { o: 45, h: 48, l: 42, c: 44 }, // obvious equal lows = liquidity pool
      { o: 44, h: 59, l: 22, c: 57 }, // sweeps lows & closes strong
      { o: 57, h: 74, l: 55, c: 71 }
    ],
    highlightIdx: 3,
    psychology: 'Price deliberately pierces clustered stop-losses below equal lows, filling institutional buy orders, then rockets back into the range.',
    rules: 'Clear prior support level + wick piercing below + strong close back above the swept level (ideally on elevated volume).',
    trap: 'If the candle closes *below* the level (no rejection), it is a genuine breakdown—never catch a falling knife!'
  },
  {
    id: 'tweezers-bottom', name: 'Tweezer Bottom', type: 'Bullish Reversal', candlesCount: 2,
    reversalRate: 58, perfRank: '53 / 103', freqRank: '30 / 103',
    bars: [
      { o: 68, h: 70, l: 48, c: 50 },
      { o: 50, h: 53, l: 28, c: 34 }, // test low
      { o: 34, h: 54, l: 28, c: 51 }, // retest exact low & reject
      { o: 51, h: 66, l: 49, c: 63 }
    ],
    highlightIdx: [1, 2],
    psychology: 'Sellers tried twice to break the same exact floor and failed both times—signaling a resting bid wall absorbing supply.',
    rules: 'Two consecutive candles sharing nearly identical lows after a downtrend; second candle closes bullish.',
    trap: 'Weak if lows happen mid-air without HTF support; behaves much like a micro double bottom.'
  }
];

window.TA_CHART_PATTERNS = [
  {
    id: 'double-bottom', name: 'Double Bottom ("W")', category: 'Reversal', bias: 'Bullish',
    stats: { avgMove: '+35% to +39%', successRate: '~80% – 84%', throwbackRate: '55%', failureRate: '~16% – 20%' },
    points: [18, 82, 54, 44, 62, 74, 42, 60, 72, 84, 96],
    keyY: 54, targetY: 20, breakIdx: 7, label: 'Neckline Breakout',
    rules: 'Two distinct lows roughly within 3–5% price separated by a middle peak (neckline). Enter on decisive close above neckline (or throwback retest) with volume.',
    stop: 'Below the second bottom low (or mid-height for tighter R:R).',
    target: 'Measured move: Neckline + (Neckline − Bottom Low).',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns (historical U.S. daily equities)'
  },
  {
    id: 'head-and-shoulders', name: 'Head & Shoulders Top', category: 'Reversal', bias: 'Bearish',
    stats: { avgMove: '-16% (avg decline)', successRate: '~81% – 95% (≥10% drop)', throwbackRate: '54%', failureRate: '~5% – 19%' },
    points: [28, 56, 38, 88, 34, 60, 32, 18, 28, 12, 6],
    keyY: 35, targetY: 8, breakIdx: 6, label: 'Neckline Breakdown',
    rules: 'Left shoulder → higher Head (often declining volume) → Lower High Right Shoulder. Break below neckline confirms distribution and structural reversal.',
    stop: 'Above Right Shoulder peak (classic) or slightly above neckline on failed retest.',
    target: 'Measured move: Neckline − (Head High − Neckline).',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'inv-head-shoulders', name: 'Inverse Head & Shoulders', category: 'Reversal', bias: 'Bullish',
    stats: { avgMove: '+38% (avg rise)', successRate: '~89% – 97%', throwbackRate: '52%', failureRate: '~3% – 11%' },
    points: [72, 44, 62, 14, 66, 40, 68, 82, 70, 88, 94],
    keyY: 66, targetY: 94, breakIdx: 6, label: 'Neckline Breakout',
    rules: 'Mirror image of H&S top after an extended downtrend. Volume ideally expands sharply on the right-shoulder bounce and neckline breakout.',
    stop: 'Below Right Shoulder low.',
    target: 'Measured move: Neckline + (Neckline − Head Low).',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'ascending-triangle', name: 'Ascending Triangle', category: 'Continuation', bias: 'Bullish',
    stats: { avgMove: '+43% (bull market)', successRate: '~83% (upward)', throwbackRate: '60%', failureRate: '~17%' },
    points: [20, 68, 36, 68, 48, 68, 58, 68, 78, 70, 92],
    keyY: 68, targetY: 95, breakIdx: 7, label: 'Flat Resistance Break',
    rules: 'Flat horizontal resistance cap with progressively higher lows (rising demand). Breaks upward ~70%–73% of the time in bull markets.',
    stop: 'Below the most recent higher low inside the triangle.',
    target: 'Widest height of triangle added to flat resistance line.',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'descending-triangle', name: 'Descending Triangle', category: 'Continuation', bias: 'Bearish',
    stats: { avgMove: '-16% (bear breakdown)', successRate: '~72% (downward)', throwbackRate: '50%', failureRate: '~28%' },
    points: [78, 32, 62, 32, 50, 32, 42, 32, 18, 28, 10],
    keyY: 32, targetY: 8, breakIdx: 7, label: 'Flat Support Break',
    rules: 'Flat horizontal support floor absorbing selling repeatedly while sellers push lower highs until support finally cracks.',
    stop: 'Above the last lower high inside the triangle.',
    target: 'Triangle height subtracted from flat support.',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'bull-flag', name: 'Bull Flag', category: 'Continuation', bias: 'Bullish',
    stats: { avgMove: '+8% to +15% (short-term)', successRate: '~70%+ in bull trend', throwbackRate: '45%', failureRate: '~15% – 30%' },
    points: [16, 26, 46, 68, 60, 64, 54, 58, 72, 86, 94],
    keyY: 62, targetY: 94, breakIdx: 8, label: 'Flag Channel Break',
    rules: 'Explosive, near-vertical "flagpole" on high volume followed by a tight, orderly downward-sloping pullback channel on contracting volume.',
    stop: 'Below the lower boundary of the flag channel.',
    target: 'Flagpole height projected upward from the breakout point.',
    source: 'Thomas Bulkowski / Kristjan Qullamaggie Momentum Setup'
  },
  {
    id: 'cup-and-handle', name: 'Cup & Handle', category: 'Continuation', bias: 'Bullish',
    stats: { avgMove: '+34% (bull market)', successRate: '~74% – 82%', throwbackRate: '58%', failureRate: '~18% – 26%' },
    points: [70, 50, 32, 24, 24, 34, 54, 70, 60, 64, 82, 92],
    keyY: 70, targetY: 95, breakIdx: 10, label: 'Rim Breakout',
    rules: 'Popularized by William O’Neil (CAN SLIM): rounded U-shaped base (7–65 weeks, 12–35% deep) followed by a shallow downward drift "handle" on light volume.',
    stop: 'Below handle low (tight) or midpoint of handle.',
    target: 'Cup depth added to breakout rim level.',
    source: 'William O’Neil — How to Make Money in Stocks & Bulkowski'
  },
  {
    id: 'symmetrical-triangle', name: 'Symmetrical Triangle', category: 'Consolidation', bias: 'Neutral / Trend',
    stats: { avgMove: '+31% up / -16% down', successRate: '~64% – 75%', throwbackRate: '56%', failureRate: '~25% – 36%' },
    points: [24, 76, 36, 66, 44, 58, 49, 54, 70, 82, 90],
    keyY: 56, targetY: 92, breakIdx: 8, label: 'Apex Breakout',
    rules: 'Converging lower highs and higher lows signaling volatility compression (equilibrium). Trade in the direction of the break—ideally aligned with prior trend.',
    stop: 'Opposite side of the triangle or prior minor pivot.',
    target: 'Widest height of triangle projected from breakout.',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'rising-wedge', name: 'Rising Wedge', category: 'Reversal / Exhaustion', bias: 'Bearish',
    stats: { avgMove: '-15% (avg decline)', successRate: '~69% downward break', throwbackRate: '53%', failureRate: '~31%' },
    points: [20, 44, 34, 58, 48, 68, 60, 74, 54, 38, 22],
    keyY: 60, targetY: 18, breakIdx: 8, label: 'Lower Trendline Break',
    rules: 'Price grinds higher inside narrowing upward-sloping lines while volume and momentum (RSI) diverge downward—signaling buyer exhaustion.',
    stop: 'Above the final wedge high.',
    target: 'Retrace back to the base where the wedge began.',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  },
  {
    id: 'double-top', name: 'Double Top ("M")', category: 'Reversal', bias: 'Bearish',
    stats: { avgMove: '-16% to -20%', successRate: '~74% – 82%', throwbackRate: '56%', failureRate: '~18% – 26%' },
    points: [24, 54, 84, 52, 46, 66, 82, 44, 32, 22, 12],
    keyY: 46, targetY: 12, breakIdx: 7, label: 'Neckline Breakdown',
    rules: 'Two peaks near identical resistance separated by a trough (confirmation line). Often accompanied by lower volume & bearish RSI divergence on peak 2.',
    stop: 'Above the second peak high.',
    target: 'Peak-to-neckline height subtracted from neckline.',
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns'
  }
];

window.TA_INDICATORS = [
  { id: 'ema', name: 'EMA (20 / 50) & SMA 200', category: 'Trend', lag: 'Medium (Lagging)',
    formula: 'EMA_t = α·Close_t + (1−α)·EMA_{t−1},  α = 2/(N+1)',
    bestFor: 'Identifying trend direction, dynamic pullback support/resistance, and macro regime filtering (Close > SMA200).',
    failureMode: 'Massive whipsaws and late signals in sideways/choppy range-bound markets (ADX < 20).' },
  { id: 'rsi', name: 'RSI (14) & RSI (2)', category: 'Momentum / Mean Reversion', lag: 'Low–Medium',
    formula: 'RSI = 100 − 100 / (1 + AvgGain / AvgLoss)',
    bestFor: 'RSI(14): bullish/bearish divergences and momentum regime shifts. RSI(2): extreme short-term dips in strong uptrends (Connors).',
    failureMode: 'Staying pegged "overbought" (>70) for weeks during powerful trends—shorting blindly gets destroyed.' },
  { id: 'macd', name: 'MACD (12, 26, 9)', category: 'Trend + Momentum', lag: 'High (Lagging)',
    formula: 'MACD = EMA(12) − EMA(26);  Signal = EMA(9) of MACD',
    bestFor: 'Measuring acceleration/deceleration of trends and histogram divergences near major swing pivots.',
    failureMode: 'Crossover signals lag price severely; entering a MACD cross often buys the exact exhaustion top of a swing.' },
  { id: 'bb', name: 'Bollinger Bands (20, 2σ)', category: 'Volatility', lag: 'Low (Adaptive)',
    formula: 'Middle = SMA(20);  Upper/Lower = SMA(20) ± 2 × StdDev(20)',
    bestFor: 'Spotting volatility squeezes (low bandwidth → impending breakout) and statistical overextension in ranges.',
    failureMode: '"Walking the band": during strong breakouts, price hugs the upper band persistently—fading touches blows up.' },
  { id: 'atr', name: 'ATR (14) — Average True Range', category: 'Volatility / Risk Sizing', lag: 'Low',
    formula: 'TR = max(H−L, |H−C_prev|, |L−C_prev|);  ATR = Wilder MA(14)',
    bestFor: 'Stop-loss placement (e.g., 1.5–2× ATR), trailing stops, and normalizing position sizes across volatile vs calm assets.',
    failureMode: 'Measures magnitude only—gives ZERO directional signal.' },
  { id: 'vwap', name: 'VWAP (Volume-Weighted Avg Price)', category: 'Institutional Benchmark', lag: 'Intraday Anchor',
    formula: 'VWAP = Σ(TypicalPrice × Volume) ÷ Σ(Volume)',
    bestFor: 'Intraday execution benchmark, mean-reversion magnet, and dynamic bias filter (long bias above, short below).',
    failureMode: 'Resets every session; useless on multi-week daily charts unless using Anchored VWAP from earnings/swing pivots.' },
  { id: 'adx', name: 'ADX (14) — Avg Directional Index', category: 'Regime Classifier', lag: 'Medium–High',
    formula: 'Smoothed |+DI − −DI| ÷ (+DI + −DI) × 100',
    bestFor: 'Deciding WHICH strategy to deploy: ADX < 20 → range/mean-reversion; ADX > 25 → trend/breakout.',
    failureMode: 'Non-directional! ADX = 45 happens equally in a violent crash AND a roaring rally.' },
  { id: 'vol', name: 'Relative Volume (RVOL)', category: 'Confirmation', lag: 'Real-Time',
    formula: 'RVOL = Current Volume ÷ 20-period Avg Volume',
    bestFor: 'Validating breakouts (RVOL ≥ 1.5–2.0×) and filtering low-conviction holiday chop (RVOL < 0.7×).',
    failureMode: 'Block trades or expiry rebalancing spikes can distort raw volume without genuine directional intent.' }
];
