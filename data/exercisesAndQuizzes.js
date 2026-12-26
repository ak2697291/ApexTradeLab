// Exercise-Wise Learning Plan (9-Day Leave Sprint Dec 26 – Jan 3 + 3 Pro Capstones)
// Each exercise has: hands-on steps, SWE/Python bonus task, and a graded 5-question test (= 60 total questions!).

window.TA_EXERCISES = [
  {
    id: 'ex1', day: 'Day 1 · Dec 26 (Sat)', phase: 'Foundation', moduleId: 'm0-microstructure',
    title: 'Order Book, Execution & Cost Anatomy',
    duration: '60 min',
    objectives: [
      'Distinguish Market, Limit, Stop, Stop-Limit, and OCO/Bracket orders.',
      'Calculate effective round-trip friction (spread + slippage + fees + taxes).',
      'Explain why LTP differs from executable Bid/Ask prices in illiquid strikes.'
    ],
    steps: [
      'Read Module M0 ("Market Microstructure & Mechanics") thoroughly.',
      'Test the interactive Order Book Simulator at the bottom of M0 — fire both Market and Limit orders of size 500 vs 5,000 and log slippage.',
      'Open any real stock/ETF on your broker or TradingView and measure its Bid–Ask spread in % during low liquidity.',
      'SWE Bonus: Write a 20-line Python function `net_pnl(entry, exit, qty, fee_pct, spread_bps, tax_pct)` and compare gross vs net PnL on 200 scalps vs 20 swing trades.'
    ],
    quiz: [
      { q: 'Why does price actually move upward in an electronic exchange?', opts: ['There are more buyers than sellers executing trades', 'Aggressive buyers consume resting Ask liquidity at progressively higher prices', 'Exchanges raise price automatically when volume spikes', 'Market makers always buy stocks ahead of retail'], ans: 1, exp: 'Every executed trade has exactly 1 buyer and 1 seller. Price rises when aggressive market/crossing orders drain resting asks until matching at higher levels (Larry Harris).' },
      { q: 'You set a Stop-Limit sell order with Trigger = $100 and Limit = $99.50. Bad earnings cause the stock to gap open at $94. What happens?', opts: ['It fills immediately at $99.50', 'It fills at $94.00', 'Your order triggers into a $99.50 limit order and stays UNFILLED as the stock drops further', 'The broker refunds the gap difference'], ans: 2, exp: 'This is the classic Stop-Limit failure mode: because the market jumped below your $99.50 floor, the limit order rests unfilled leaving you trapped in a losing position.' },
      { q: 'A scalping strategy makes +0.06% gross per trade. Round-trip spread = 0.04%, brokerage+taxes = 0.05%, slippage = 0.02%. What is the net result per trade?', opts: ['+0.06%', '-0.05% (guaranteed bleed)', '+0.01%', 'Break even'], ans: 1, exp: 'Net = 0.06% − (0.04% + 0.05% + 0.02%) = −0.05% per trade. High turnover magnifies execution friction rapidly.' },
      { q: 'An illiquid option shows LTP = ₹12.00, Bid = ₹8.50, Ask = ₹15.50. What is the realistic fair starting reference?', opts: ['₹12.00 (always trust LTP)', 'Around the Mid price (~₹12) — and NEVER use a market order here', '₹8.50 is what sellers pay you', 'Wait for zero volume'], ans: 1, exp: 'Wide spreads punish market orders ruthlessly. Mid is ₹12.00, so hitting a market buy fills at ₹15.50 (+29% instant loss!). Always use Limit orders near mid in options.' },
      { q: 'Which order type automatically links both your Stop-Loss and Take-Profit so filling one cancels the other?', opts: ['Market-on-Close (MOC)', 'Iceberg Order', 'OCO / Bracket Order', 'Stop-Limit Only'], ans: 2, exp: 'OCO (One-Cancels-Other) / Bracket orders eliminate the risk of accidentally leaving an active orphan order after exiting.' }
    ]
  },
  {
    id: 'ex2', day: 'Day 1 · Dec 26 (Sat)', phase: 'Foundation', moduleId: 'm1-trading-types',
    title: 'Trading Style Fit & Edge Identification',
    duration: '45 min',
    objectives: [
      'Match trading horizon and turnover to your full-time software engineering schedule.',
      'Identify the true structural/behavioral counterparty behind a claimed edge.',
      'Differentiate discretionary, systematic, and hybrid workflows.'
    ],
    steps: [
      'Read Module M1 ("Types of Trading & Finding Your Edge").',
      'Explore the Trading Styles Matrix — filter for High SWE Compatibility (4–5/5) and Low Fee Impact.',
      'Write a 3-sentence personal profile: (a) available daily time, (b) target holding horizon, (c) market focus (e.g., NSE Equities vs US ETFs).',
      'For any strategy you consider, explicitly write: "Who is on the other side of my trade and why are they willing to take that loss/risk?"'
    ],
    quiz: [
      { q: 'Which trading style is statistically the WORST initial fit for a full-time senior software engineer?', opts: ['EOD Swing Trading (2–20 days)', 'Systematic Multi-Asset Trend Following', 'Manual 1-minute Scalping during market hours', '45-DTE Mechanical Iron Condors'], ans: 2, exp: 'Scalping requires uninterrupted screen focus, split-second execution, and suffers extreme fee drag—direct conflict with meetings, deep work, and learning curves.' },
      { q: 'Which of the following is a REAL source of trading edge?', opts: ['Using 6 overlapping oscillators (RSI + MACD + Stoch + CCI)', 'Absorbing risk premia (e.g., Variance Risk Premium) or exploiting behavioral/structural flows', 'Drawing more diagonal trendlines than anyone else', 'Trading solely on social-media hot tips'], ans: 1, exp: 'Sustainable edges stem from risk premia, behavioral biases (panic/herding), institutional constraints, or genuinely superior modeling/execution.' },
      { q: 'What defines a "Hybrid (Quantamental)" approach?', opts: ['Trading randomly based on gut feel', 'Using systematic scanners/math for shortlisting & sizing while applying final context filters (e.g., skip earnings)', 'Always doubling down on losing trades', 'Only trading crypto on weekends'], ans: 1, exp: 'Combining objective code-based filtering/sizing with targeted human sanity checks prevents catastrophic event surprises while reducing emotional decisions.' },
      { q: 'Why does high win rate mean very little for choosing between Mean Reversion and Trend Following?', opts: ['Because brokers hide win rates', 'Because Trend Following offsets 30%–40% win rates with massive 3R–8R winners, while Mean Reversion wins often with smaller gains', 'Mean reversion always loses money', 'Trend following never has drawdowns'], ans: 1, exp: 'Expectancy combines BOTH win rate and payoff ratio. Choosing a style should match your psychological tolerance for frequent small wins vs frequent small losses.' },
      { q: 'Where can an independent retail/solo-quant trader genuinely beat giant HFT funds?', opts: ['Microwave tower latency arbitrage', 'Multi-week patient swing trades & niche liquidity where giant funds are too big to move freely', 'Competing on exchange co-location servers', 'Front-running ETF index rebalances in nanoseconds'], ans: 1, exp: 'Size and mandate constraints limit large funds. Patience, flexibility, and avoiding institutional crowding are real solo edges.' }
    ]
  },
  {
    id: 'ex3', day: 'Day 2 · Dec 27 (Sun)', phase: 'Risk & Math', moduleId: 'm2-risk-math',
    title: 'Expectancy, Drawdown Asymmetry & Kelly Math',
    duration: '75 min',
    objectives: [
      'Calculate Expectancy in R-multiples, Profit Factor, and Exact Position Size.',
      'Explain why a 50% drawdown demands a +100% gain to recover.',
      'Demonstrate why risking 5% per trade destroys even a profitable strategy.'
    ],
    steps: [
      'Read Module M2 ("Risk Management, Expectancy & Position Sizing").',
      'Open the **Risk & Monte Carlo Lab**. Run 500 simulations with Win% = 45%, Payoff = 2.0R, Risk = 1% vs Risk = 5% over 150 trades.',
      'Record the median final return AND probability of a 50% drawdown at both risk settings.',
      'SWE Bonus: Build a CLI script taking `(equity, risk_pct, entry, stop)` that outputs exact share count, notional exposure %, and Portfolio Heat warning.'
    ],
    quiz: [
      { q: 'System A: 35% win rate, Avg Win = +3.5R, Avg Loss = -1R. System B: 80% win rate, Avg Win = +0.2R, Avg Loss = -1R. Which has positive expectancy?', opts: ['System B only (80% wins!)', 'System A (+0.575R per trade) — System B actually LOSES -0.04R per trade!', 'Both are equal', 'Neither has positive expectancy'], ans: 1, exp: 'A: (0.35×3.5) − (0.65×1) = 1.225 − 0.65 = +0.575R. B: (0.80×0.2) − (0.20×1) = 0.16 − 0.20 = −0.04R. High win rate can hide negative expectancy!' },
      { q: 'Your trading account drops 40% during a bad streak. What gain is needed just to get back to breakeven?', opts: ['+40.0%', '+50.0%', '+66.7%', '+80.0%'], ans: 2, exp: 'Recovery = DD / (1 − DD) = 0.40 / 0.60 = +66.67%. This nonlinear penalty is why protecting capital dominates everything.' },
      { q: 'Account = ₹10,00,000. Max risk = 1% (₹10,000). Entry = ₹500, Stop = ₹480. How many shares should you buy?', opts: ['200 shares', '500 shares (₹10,000 ÷ ₹20 stop distance)', '2,000 shares', '1,000 shares'], ans: 1, exp: 'Stop distance = ₹20/share. Shares = floor(₹10,000 ÷ ₹20) = 500 shares. Total position value is ₹2,50,000 (25% of equity), risking exactly 1%.' },
      { q: 'Why do pros use ¼ Kelly (or fixed 0.5%–1% risk) instead of Full Kelly?', opts: ['Full Kelly produces zero return', 'True win rate & payoff ratio are noisy estimates; over-betting past Kelly explodes drawdowns and REDUCES compound growth', 'Brokers ban Kelly sizing', 'Full Kelly only works on bonds'], ans: 1, exp: 'Kelly maximizes log-growth ONLY under perfectly known stationary probabilities. Parameter estimation error makes Full Kelly dangerously aggressive.' },
      { q: 'You hold 5 long stocks (all IT/semiconductors), each with a 1% stop-loss. What is your TRUE effective risk during a sector crash?', opts: ['Still just 1% because you diversified across 5 tickers', 'Closer to a single ~5% correlated bet as correlations spike toward 1.0 in selloffs', '0.2% per stock', 'Zero because stops protect gaps'], ans: 1, exp: 'Diversification requires LOW correlation. Five names from the same factor behave like one levered position during stress.' }
    ]
  },
  {
    id: 'ex4', day: 'Day 3 · Dec 28 (Mon)', phase: 'Chart Reading', moduleId: 'm3-price-action',
    title: 'Candlesticks, Market Structure & Live Tape',
    duration: '75 min',
    objectives: [
      'Read candle anatomy as a buyer/seller auction story.',
      'Label HH, HL, LH, LL, BOS (Break of Structure), and CHoCH (Change of Character).',
      'Distinguish reliable multi-candle patterns from near-random single-candle folklore.'
    ],
    steps: [
      'Read Module M3 and study ALL 14 Candlestick Patterns in the **Graph Reading Lab**.',
      'Compare Bulkowski’s empirical reversal rates: Notice Morning Star (78%) & Three White Soldiers (82%) vs Gravestone Doji (51%) & Hammer (60%).',
      'During live market hours (Dec 28), watch 1 liquid index/stock for 30 min — log every time a breakout fakes out (liquidity sweep) vs holds.',
      'Practice labeling 3 historical charts on TradingView: mark Weekly HTF bias, Daily S/R zones, and the exact CHoCH bar.'
    ],
    quiz: [
      { q: 'According to Thomas Bulkowski’s empirical testing of 103 candlestick patterns, which pattern has a ~51% reversal rate (nearly a coin flip standalone)?', opts: ['Three White Soldiers (82%)', 'Morning Star (78%)', 'Gravestone Doji (51%)', 'Bearish Engulfing (79%)'], ans: 2, exp: 'Single-candle Dojis signal indecision, not guaranteed reversal. Bulkowski found Gravestone Doji reversed just 51% of the time without context/confirmation.' },
      { q: 'In a clean uptrend (HH, HL, HH, HL), price suddenly breaks and closes decisively BELOW the most recent Higher Low. What is that signal called?', opts: ['BOS (Break of Structure continuation)', 'CHoCH (Change of Character — first structural warning)', 'Golden Cross', 'Marubozu'], ans: 1, exp: 'CHoCH flags the first failure to defend trend structure. It warns to tighten stops or stop looking blindly for longs.' },
      { q: 'Why do Support & Resistance levels frequently "flip polarity" after breaking?', opts: ['Algorithms mandate exact flips', 'Trapped breakout losers and late buyers use the retest zone to exit at breakeven or enter late, turning old resistance into support', 'Exchange tick sizes change', 'Volume disappears permanently'], ans: 1, exp: 'Bulkowski measures 45%–60% throwback/pullback rates across classic chart patterns—making the polarity retest a prime R:R entry.' },
      { q: 'You spot a textbook Bullish Hammer — where is it MOST meaningful?', opts: ['Dead center of a flat low-volume lunch range', 'Rejecting a major HTF support zone after a sharp decline with elevated volume + bullish confirmation close', 'Right before a company reports earnings', 'In a thinly traded penny stock'], ans: 1, exp: 'Shape means nothing without LOCATION (HTF S/R), PARTICIPATION (volume), and CONFIRMATION (follow-through close).' },
      { q: 'What is a "liquidity sweep" (fakeout / stop hunt)?', opts: ['Price breaks cleanly on 3× volume and never returns', 'Price briefly pierces obvious equal highs/lows triggering clustered stops, then snaps violently back inside the range', 'Halting trading for circuit breakers', 'Dividend ex-date drop'], ans: 1, exp: 'Waiting for a candle CLOSE outside the zone (or a clean retest) protects you from serving as exit liquidity on wick sweeps.' }
    ]
  },
  {
    id: 'ex5', day: 'Day 3–4 · Dec 28–29', phase: 'Chart Reading', moduleId: 'm3-price-action',
    title: 'Classic Chart Patterns & Bulkowski Probabilities',
    duration: '60 min',
    objectives: [
      'Recognize Double Bottom/Top, H&S, Ascending/Descending Triangles, Bull Flags, Cup & Handle, and Rising Wedges.',
      'Apply measured-move targets and proper invalidation stops.',
      'Factor throwback rates (45%–60%) into entry planning instead of chasing spikes.'
    ],
    steps: [
      'Open the **Chart Patterns** tab inside **Graph Reading Lab** and inspect every SVG diagram.',
      'Note the throwback rates (e.g., Ascending Triangle ~60%, Double Bottom ~55%) — understand why patient retest entries beat market-chasing breakouts.',
      'Pick 2 patterns (e.g., Ascending Triangle & Double Bottom) and use TradingView Bar Replay to find and log 10 real examples each (wins AND failures!).'
    ],
    quiz: [
      { q: 'In Bulkowski’s historical bull-market equity tests, roughly what % of Ascending Triangles experience a throwback to the breakout line?', opts: ['~5% (almost never)', '~20%', '~60% (very common!)', '~98%'], ans: 2, exp: 'About 60% of Ascending Triangles pull back to retest the flat resistance line after breaking out—huge insight if you tend to panic when price dips right after entry.' },
      { q: 'How do you compute the classic measured-move target for a Head & Shoulders Top?', opts: ['Add 50% to the current price', 'Subtract (Head High − Neckline) from the Neckline breakdown level', 'Double the volume on the left shoulder', 'Use 10× ATR'], ans: 1, exp: 'The vertical height from Head peak down to the neckline estimates the distribution magnitude projected downward from the breakdown.' },
      { q: 'Which chart pattern features a sharp high-volume advance ("pole") followed by a tight, orderly downward-sloping consolidation channel on light volume?', opts: ['Rising Wedge', 'Head & Shoulders', 'Bull Flag', 'Double Top'], ans: 2, exp: 'The contracting volume during the flag indicates healthy profit-taking rather than aggressive distribution—favoring continuation.' },
      { q: 'A Rising Wedge with declining volume and bearish RSI divergence typically breaks in which direction?', opts: ['Upward ~95% of the time', 'Downward ~69% of the time (buyer exhaustion reversal)', 'Always sideways forever', 'Only gaps up on Mondays'], ans: 1, exp: 'Narrowing upward drift indicates weakening buyer urgency; Bulkowski measured ~69% downward breaks.' },
      { q: 'Why does William O’Neil’s Cup & Handle prefer a shallow "handle" drifting gently down on drying volume?', opts: ['It guarantees zero loss', 'It shakes out weak short-term holders before institutional accumulation clears the rim', 'High volume selling inside the handle is better', 'Handles must last 5 years'], ans: 1, exp: 'Light volume contraction shows sellers are drying up, creating a tight low-risk stop below the handle pivot.' }
    ]
  },
  {
    id: 'ex6', day: 'Day 4 · Dec 29 (Tue)', phase: 'Indicators', moduleId: 'm4-indicators',
    title: 'Indicators Sandbox & Avoiding Redundancy',
    duration: '60 min',
    objectives: [
      'Build an orthogonal 3–4 tool indicator stack (1 trend, 1 volatility/sizing, 1 momentum, 1 volume).',
      'Spot how oscillators behave differently in Trends vs Ranges.',
      'Avoid the "5 lagging oscillators = 5 confirmations" fallacy.'
    ],
    steps: [
      'Read Module M4 ("Technical Indicators & How They Fail").',
      'Open the **Indicators Sandbox** in **Graph Reading Lab**. Switch between **Uptrend**, **Sideways Range**, **Breakout**, and **Mean-Reversion** regimes.',
      'Toggle EMA(20/50), Bollinger Bands, VWAP, and RSI(14). Observe how RSI stays >65 in uptrends and how Bollinger squeezes precede breakouts.'
    ],
    quiz: [
      { q: 'Putting RSI(14), Stochastic, CCI, and MACD all on one chart causes what statistical problem?', opts: ['Exponentially increases win rate', 'Collinear redundancy — 4 slightly different views of the same past price momentum', 'Eliminates lag completely', 'Creates market-neutral alpha'], ans: 1, exp: 'All four transform recent price closes. Stacking them creates false confidence without adding orthogonal information (volatility, volume, structure).' },
      { q: 'During a strong secular bull trend, how does RSI(14) typically behave?', opts: ['Immediately crashes to 10', 'Stays elevated and oscillates roughly between 40 and 80 — shorting "RSI > 70" gets crushed!', 'Stays frozen at exactly 50', 'Predicts the exact top every time'], ans: 1, exp: 'Overbought in a strong trend is a sign of STRENGTH, not an automatic sell signal. Classic RSI overbought fades work primarily in ranges (ADX < 20).' },
      { q: 'What does ADX(14) tell you when its reading is 42?', opts: ['Strong UPTREND — buy immediately!', 'Strong DOWNTREND — short immediately!', 'Strong TREND strength exists, but ADX is NON-DIRECTIONAL — check price/DI+/DI− for direction', 'The market is completely flat'], ans: 2, exp: 'ADX measures magnitude of directional movement only. ADX = 42 occurs equally in parabolic rallies and brutal market crashes.' },
      { q: 'Which indicator is BEST for volatility-normalizing your stop-loss and position size across different stocks?', opts: ['MACD Histogram', 'ATR (Average True Range)', 'VWAP', 'Stochastic'], ans: 1, exp: 'ATR measures average true range in price units, letting you place noise-aware stops (e.g., 1.5–2× ATR) and equalize risk across volatile vs calm tickers.' },
      { q: 'When Bollinger Bands pinch unusually tight ("The Squeeze"), what is the primary implication?', opts: ['Buy immediately regardless of direction', 'Volatility is compressed and a directional expansion is likely approaching — wait for the break direction!', 'The stock is being delisted', 'Short immediately'], ans: 1, exp: 'Squeezes indicate energy storage / volatility clustering, NOT direction. Combine with breakout direction + volume confirmation.' }
    ]
  },
  {
    id: 'ex7', day: 'Day 5 · Dec 30 (Wed)', phase: 'Strategies & Stats', moduleId: 'm8-quant-engineering',
    title: 'Strategy RFC, Empirical Stats & Backtest Hygiene',
    duration: '90 min',
    objectives: [
      'Compare Mean Reversion, Trend Following, Breakout, and Short-Vol statistical profiles.',
      'Write a zero-ambiguity 1-page Strategy RFC.',
      'Detect look-ahead bias, survivorship bias, and parameter overfitting.'
    ],
    steps: [
      'Open the **Strategies & Stats Lab** and study the Win Rate vs Profit Factor scatter plot.',
      'Compare Connors RSI(2) (~76% WR, ~0.72R win) vs Donchian/Turtle (~36% WR, ~3.10R win). Note both achieve strong expectancy via totally opposite math!',
      'Write your own `strategy_spec.md` RFC covering: Hypothesis, Universe, Regime filter, Entry, Hard Stop, Exit, Sizing, and Kill Switch.',
      'SWE Bonus: Code a simple Python backtest for Connors RSI(2) or 20/50 EMA crossover on SPY/NIFTY with 1-bar signal shift + 0.1% slippage + IS/OOS split.'
    ],
    quiz: [
      { q: 'Your backtest generates a signal using today’s Close price and executes the buy at today’s Open price. What bug is this?', opts: ['Survivorship bias', 'Look-ahead bias (time travel bug — impossible live!)', 'Mean reversion', 'Kelly scaling'], ans: 1, exp: 'At today’s Open, today’s Close hasn’t happened yet! Fix: shift signals by +1 bar so signal on bar t enters on Open of bar t+1.' },
      { q: 'You test 800 combinations of EMA lengths and pick EMA(13)/EMA(41) because it returned +210% while EMA(12)/EMA(40) lost money. What did you discover?', opts: ['Institutional secret alpha', 'A classic overfitted parameter spike (curve-fitting noise)', 'A Sharpe 4 arbitrage', 'Zero-risk compounding'], ans: 1, exp: 'Robust strategies display broad parameter PLATEAUS (e.g., EMA 18/20/22/25 all perform similarly). Isolated spikes collapse out-of-sample.' },
      { q: 'Testing a momentum stock strategy using only today’s NIFTY 50 or S&P 500 constituents introduces which bias?', opts: ['Survivorship bias (ignores bankrupt/dropped losers)', 'Gamma bias', 'Recency bias', 'Slippage bias'], ans: 0, exp: 'Today’s index winners survived by definition, dramatically overstating historical backtest returns.' },
      { q: 'In empirical research, Connors RSI(2) (high win rate) vs Turtle/Donchian (low win rate) differ primarily in:', opts: ['Turtle never takes losses', 'Payoff asymmetry & psychological experience (frequent small wins vs frequent small cuts + rare massive winners)', 'RSI(2) works best in 2008 crashes', 'Donchian has zero drawdowns'], ans: 1, exp: 'Both have historically positive expectancy, but suit completely different personalities and market regimes.' },
      { q: 'What is the cleanest minimum validation gate before deploying meaningful real capital?', opts: ['3 winning trades on Instagram signals', 'Clean out-of-sample backtest (with costs) + 50–100 logged forward/paper trades showing positive expectancy', 'A backtest over 1 bullish month', '100% win rate over 5 trades'], ans: 1, exp: 'Statistical power + realistic forward execution checks eliminate lucky streaks and hidden implementation bugs.' }
    ]
  },
  {
    id: 'ex8', day: 'Day 6 · Dec 31 (Thu)', phase: 'Options Basics', moduleId: 'm7-options',
    title: 'Options Mechanics, Moneyness & The Greeks',
    duration: '90 min',
    objectives: [
      'Master Call/Put rights, ITM/ATM/OTM moneyness, Intrinsic vs Extrinsic value.',
      'Explain Delta, Gamma, Theta, Vega, and Rho intuitively as partial derivatives.',
      'Estimate 1-day implied move using IV ÷ √252.'
    ],
    steps: [
      'Read Module M5 ("Options Trading Mastery & The Greeks").',
      'Open the **Options Lab**. Select **Long Call** at Spot=100, DTE=30, IV=25%. Slowly slide DTE from 60 → 30 → 10 → 1 and watch Theta accelerate and ATM Gamma explode!',
      'Compare `T+0 (Today)` curve vs `Expiration` line on the Payoff chart so you never confuse today’s mark-to-market PnL with expiration payoff.'
    ],
    quiz: [
      { q: 'Spot = ₹100. A ₹95 Call trades at ₹8.00. What are its Intrinsic and Extrinsic values?', opts: ['Intrinsic ₹8, Extrinsic ₹0', 'Intrinsic ₹5, Extrinsic ₹3', 'Intrinsic ₹3, Extrinsic ₹5', 'Intrinsic ₹0, Extrinsic ₹8'], ans: 1, exp: 'Call Intrinsic = max(0, S − K) = 100 − 95 = ₹5. Extrinsic (time + vol value) = 8 − 5 = ₹3.' },
      { q: 'Which option typically has the HIGHEST Gamma and fastest Theta burn right before expiration?', opts: ['Deep ITM (Δ = 0.95)', 'At-The-Money (ATM, Strike ≈ Spot)', 'Far OTM (Δ = 0.05)', 'Options with 2 years to expiry'], ans: 1, exp: 'Pin/ATM options near 0 DTE carry peak uncertainty—making Delta flip violently (high Gamma) and extrinsic value evaporate rapidly (peak Theta).' },
      { q: 'An index trades with Implied Volatility (IV) = 16%. Roughly what 1-standard-deviation DAILY move is the market pricing in?', opts: ['~16% per day', '~4% per day', '~1.0% per day (16% ÷ √252 ≈ 16 ÷ 15.87)', '~0.1% per day'], ans: 2, exp: 'Rule of 16: annualized IV ÷ √252 ≈ daily 1σ move. 16% IV implies ~±1% daily swings (~68% of the time).' },
      { q: 'Delta ≈ 0.16 on an OTM call option serves as a quick rule-of-thumb approximation for:', opts: ['A 16% guaranteed return', '~16% probability of expiring ITM (~84% chance expiring OTM/worthless)', 'Maximum possible loss', 'Dividend yield'], ans: 1, exp: 'Absolute Delta roughly approximates risk-neutral probability of expiring ITM—the basis of 1σ (~16Δ) short option selection.' },
      { q: 'Which Greek measures how much an option’s price changes for a +1 percentage point increase in Implied Volatility?', opts: ['Delta (Δ)', 'Gamma (Γ)', 'Theta (Θ)', 'Vega (ν)'], ans: 3, exp: 'Vega measures volatility sensitivity. Long options have +Vega (hurt by IV drops); short options have −Vega (helped by IV drops).' }
    ]
  },
  {
    id: 'ex9', day: 'Day 7 · Jan 1 (Fri)', phase: 'Options Pro', moduleId: 'm7-options',
    title: 'Multi-Leg Strategies, IV Crush & tastytrade Stats',
    duration: '90 min',
    objectives: [
      'Choose the right options structure based on IV Rank (debit in low IV, credit in high IV).',
      'Model and observe Earnings IV Crush live.',
      'Understand Iron Condor / Short Strangle 45-DTE, 16–20Δ, 50% profit-target statistics.'
    ],
    steps: [
      'In the **Options Lab**, load **Long Straddle** with IV=60%, DTE=10. Now click **Simulate IV Crush (-30% vol)** and watch what happens even if Spot barely moves!',
      'Next load **Iron Condor** and **Bull Put Credit Spread**. Inspect the capped max loss vs positive Theta and Breakeven cushion.',
      'Compare **Bull Call Spread** vs **Long Call** under falling IV — notice how the short leg offsets Vega and Theta drag.'
    ],
    quiz: [
      { q: 'You buy an ATM Call before earnings when IV = 85%. The stock jumps +4% as you predicted—yet your call loses 35%. Why?', opts: ['Your broker stole the profit', 'IV Crush: after earnings uncertainty resolves, IV collapses (e.g., 85% → 30%), wiping out huge Vega/extrinsic value', 'Calls always lose when stocks rise', 'Rho doubled'], ans: 1, exp: 'Option price moves with BOTH Spot and IV. When the Vega loss exceeds your Delta gain, you lose even when right on direction!' },
      { q: 'IV Rank (IVR) on a liquid index is 68 (high volatility regime). Which general structure has a statistical tailwind?', opts: ['Buying naked far-OTM weekly calls', 'Defined-risk short-volatility structures (Iron Condor / Credit Spreads) to harvest elevated IV + VRP', 'Long ATM Straddle', 'Always stay 100% long calls'], ans: 1, exp: 'High IVR means option premiums are historically expensive relative to the past year, favoring net option selling with disciplined defined risk.' },
      { q: 'In tastytrade’s empirical backtests on 45-DTE 16Δ short strangles, what does managing winners at 50% of max profit accomplish?', opts: ['Cuts win rate in half', 'Drastically boosts realized win rate (~75%–85%), cuts holding time ~in half, and avoids late-cycle Gamma spikes', 'Increases margin requirement', 'Eliminates all possible losses'], ans: 1, exp: 'Early profit-taking harvests the fastest portion of decay while sidestepping late-stage "round-trip" Gamma reversals.' },
      { q: 'How should you ALWAYS size an Iron Condor with a 5-point wing width selling for a 1.50 credit (multiplier 100)?', opts: ['Risking only the $150 credit', 'By TRUE MAX LOSS = (5 − 1.50) × 100 = $350 per contract — keeping total max loss ≤ 1%–2% of equity', 'By filling 100% of broker margin', 'By guessing'], ans: 1, exp: 'Sizing by credit or margin leads to devastating 1-day wipeouts when a wing gets tested. Always size by actual max loss!' },
      { q: 'What is the Variance Risk Premium (VRP)?', opts: ['A dividend paid by exchanges', 'The historical tendency for Implied Volatility (IV) to overstate Realized Volatility (RV) ~80%+ of the time due to crash-insurance demand', 'Broker commission markup', 'A crypto staking yield'], ans: 1, exp: 'Institutions pay up for protective puts; systematic disciplined vol sellers earn that insurance spread—in exchange for managing tail risk.' }
    ]
  },
  {
    id: 'ex10', day: 'Day 8 · Jan 2 (Sat)', phase: 'Psychology & Risk', moduleId: 'm9-psychology-playbook',
    title: 'Failure Modes, Psychology & Hard Circuit Breakers',
    duration: '60 min',
    objectives: [
      'Audit personal cognitive biases (Loss Aversion, Revenge Trading, Anchoring, Outcome Bias).',
      'Design non-negotiable circuit breakers (daily/weekly/monthly kill switches).',
      'Separate decision quality (Process) from random short-term results (PnL).'
    ],
    steps: [
      'Read Section 3 of Module M6 ("Trading Psychology: Bugs in the Wetware").',
      'Create a written Risk Policy in your **Scorecard → Trade Journal** tab: max 1R size, max portfolio heat, max daily loss (-2R), and max monthly drawdown rule.',
      'Grade 5 hypothetical outcomes using the 2×2 matrix: Good Process + Loss (SUCCESS!) vs Bad Process + Lucky Win (FAILURE — dangerous!).'
    ],
    quiz: [
      { q: 'You ignored your stop-loss, averaged down on a falling meme stock, and got lucky with a +15% bounce. How should a pro grade this trade?', opts: ['A+ genius trade — do it again!', 'Dangerous FAILURE (Bad Process + Lucky Outcome) — reinforces fatal blowup habits', 'Neutral', 'Ignore it in the journal'], ans: 1, exp: 'Outcome bias destroys accounts: getting rewarded for breaking risk rules trains you to repeat the exact behavior that eventually causes ruin.' },
      { q: 'Loss Aversion (Prospect Theory) causes most beginners to:', opts: ['Let winners run and cut losers fast', 'Cut winning trades way too early and hold losing trades far too long hoping they bounce back', 'Never trade equities', 'Trade strictly systematic code'], ans: 1, exp: 'Because losses hurt ~2× more than equal gains feel good, humans instinctively lock in tiny profits while praying away massive losses.' },
      { q: 'What is the #1 cure for Anchoring Bias ("I’ll just wait until it gets back to my entry price")?', opts: ['Stare at the 1-minute chart harder', 'Ask: "If I were 100% flat in cash right now, would I buy this exact asset at this price?" If no, exit.', 'Delete the broker app', 'Double position size to lower average price'], ans: 1, exp: 'The market has zero memory of your entry price. Every moment you stay in a trade is a fresh decision to allocate capital there.' },
      { q: 'After taking two painful stops (-2R) before noon, what does a professional circuit breaker do?', opts: ['Double size on trade #3 to win it back before lunch', 'Stop trading for the rest of the day, log the post-mortem, and reset calmly tomorrow', 'Switch to weekly naked options', 'Remove stop-losses permanently'], ans: 1, exp: 'Tilt turns a normal -2R day into a catastrophic -15R blowup. Daily loss caps act as production rate limiters.' },
      { q: 'Your verified 40% win-rate trend system just lost 7 trades in a row. What is the statistical probability of a 7-loss streak happening over 100 trades?', opts: ['0.0001% (system must be completely broken!)', 'Very normal / expected (~90%+ chance over 100–200 trades) — check size & Monte Carlo first!', 'Illegal', 'Impossible with EMA filters'], ans: 1, exp: 'At p(loss)=0.60, a single 7-loss streak has probability 0.6^7 ≈ 2.8% per starting point — meaning it almost certainly occurs during a 100-trade sample!' }
    ]
  },
  {
    id: 'ex11', day: 'Day 9 · Jan 3 (Sun)', phase: 'Capstone — SWE', moduleId: 'm9-psychology-playbook',
    title: 'Playbook v1 & 90-Day Post-Leave Operating Loop',
    duration: '60 min',
    objectives: [
      'Consolidate 1 primary playbook (max 2 strategies) to execute calmly alongside a full-time SWE job.',
      'Set up an automated weekly retro & Trade Journal workflow.',
      'Verify complete readiness across the Scorecard diagnostics.'
    ],
    steps: [
      'Log at least 3 simulated paper trades inside **Scorecard → Trade Journal** to verify Expectancy, Win%, and R-multiple auto-calculations.',
      'Review your **Scorecard** Radar Chart — revisit any module scoring below 80%.',
      'Commit to a 20–30 min/day post-Jan 3 schedule (e.g., 20 min EOD scanner + Sunday 30-min retro).',
      'Export a JSON backup of your progress from the Scorecard tab!'
    ],
    quiz: [
      { q: 'Returning to your full-time SWE job after Jan 3, which portfolio operating cadence minimizes mistakes?', opts: ['Trading 15 random strategies every morning between standups', 'Focusing on 1–2 well-defined Playbook strategies checked in a fixed 20–30 min EOD routine + weekly retro', 'Checking PnL every 3 minutes on your phone', 'Trading crypto with 20× leverage at 2 AM'], ans: 1, exp: 'Simplicity + scheduled execution beats frantic screen-watching. Consistency builds clean data.' },
      { q: 'Why do pros log "Rule Followed (Y/N)" alongside every trade’s R-multiple?', opts: ['To measure compliance drift separately from normal statistical variance', 'For tax deductions', 'Only required for banks', 'To hide losses'], ans: 0, exp: 'If your Rule Compliance is 95%+ and Expectancy is negative after 60 trades, the STRATEGY needs work. If Compliance is 60%, your EXECUTION needs work.' },
      { q: 'When scaling from paper trading to real money, what is the smart transition step?', opts: ['Deploy 100% of life savings on Day 1', 'Start with tiny "tuition" risk (e.g., 0.1%–0.25% per trade) for 30+ trades to calibrate live psychology & fills, then scale slowly', 'Use 5× margin immediately', 'Skip journal logging once live'], ans: 1, exp: 'Tiny real size exposes execution slip & real-money emotion cheaply without threatening capital.' },
      { q: 'How should a live strategy "kill switch" be calibrated?', opts: ['Turn it off after 1 single losing trade', 'Pause and audit if live drawdown breaches ~1.5×–2× historical max backtest drawdown (signaling possible regime shift)', 'Never pause a strategy', 'Double size at max drawdown'], ans: 1, exp: '1–5 losses are noise; breaching 1.5×–2× expected max DD warrants a blameless regime-drift post-mortem.' },
      { q: 'Which metric directly answers "Am I actually generating positive edge per unit of risk taken?"', opts: ['Total number of trades clicked', 'Net Expectancy in R (after fees & slippage)', 'Number of indicators on TradingView', 'Account balance screenshot likes'], ans: 1, exp: 'Net Expectancy in R over a meaningful sample size is the purest measure of real trading edge.' }
    ]
  },
  {
    id: 'ex12', day: 'Pro Capstone · Post-Sprint', phase: 'Pro Mastery', moduleId: 'm7-options',
    title: 'Quant Options & Portfolio Risk Stress Test',
    duration: '90 min',
    objectives: [
      'Stress-test multi-strategy portfolios across gap risk, correlation spikes, and IV shocks.',
      'Combine directional swing alpha + market-neutral income without double-stacking tail risk.',
      'Master Sharpe, Max Drawdown, and Profit Factor trade-offs.'
    ],
    steps: [
      'In **Risk & Monte Carlo Lab**, test combining higher Win% (short-vol style) vs lower Win% (trend style) metrics — compare 5th-percentile worst-case outcomes.',
      'Use **Options Lab** to inspect Gamma blowout when DTE drops from 21 → 2 on an Iron Condor whose short strike gets tested.',
      'SWE Capstone Idea: Build a Python portfolio tracker computing realized beta-weighted Delta, open Portfolio Heat, and rolling 30-trade Expectancy.'
    ],
    quiz: [
      { q: 'You run long tech swing trades AND short put spreads on Nasdaq stocks simultaneously. During a -10% correction, what happens?', opts: ['They hedge each other perfectly', 'DOUBLE correlation blowup: both positions carry +Delta AND +short-vol exposure, hitting peak loss together!', 'IV drops helping both', 'Zero impact'], ans: 1, exp: 'True diversification pairs uncorrelated/low-correlation streams (e.g., long equity momentum + trend commodities/rates or long-vol tail hedges).' },
      { q: 'Why do many professional options desks close or roll 45-DTE short condors around 21 DTE?', opts: ['Because markets close at 21 DTE', 'To sharply cut accelerating Gamma risk (violent P&L swings per 1% move) while retaining most favorable Theta/credit', 'Brokers require closing at 21 DTE', 'Theta stops existing'], ans: 1, exp: 'Managing at 21 DTE dramatically reduces tail Gamma whiplash relative to holding the final 3 weeks for tiny remaining credit.' },
      { q: 'Two strategies have identical +15% annual return. Strategy A: Max DD 6%, Sharpe 1.6. Strategy B: Max DD 38%, Sharpe 0.5. Which is superior?', opts: ['Strategy B because it felt more exciting', 'Strategy A — drastically higher risk-adjusted return and room to scale safely without ruin', 'Identical', 'Cannot compare'], ans: 1, exp: 'Sharpe and return-to-drawdown ratio measure capital efficiency and psychological survivability.' },
      { q: 'What is "Volmageddon" / Short-Vol Blowup risk in plain engineering terms?', opts: ['A syntax error in Python', 'A fat-tailed negative-skew failure mode: collecting steady pennies until a rare 5σ spike wipes out years of gains if unhedged/oversized', 'Normal fee drag', 'Low volume on Christmas'], ans: 1, exp: 'Short-volatility strategies look smooth right up until a liquidity crunch. Always cap max loss with defined wings and conservative sizing.' },
      { q: 'In Marcos López de Prado’s research, why does running 1,000 backtests inflate the apparent Sharpe ratio of the "best" one?', opts: ['Computers run faster', 'Multiple-testing bias: by pure chance, the max of 1,000 random noise strategies looks falsely impressive (Deflated Sharpe Ratio corrects this)', 'Stocks go up every year', 'Slippage turns negative'], ans: 1, exp: 'Selection bias under multiple trials is the #1 hidden trap in algorithmic strategy mining—always track total trials attempted!' }
    ]
  },
  {
    id: 'ex13', day: 'Reading Track · Anytime', phase: 'Beginner Books', moduleId: 'm1-trading-types',
    title: 'Beginner Trading Books Mastery Test',
    duration: '25 min',
    objectives: [
      'Recall the signature framework from each consensus beginner trading book (CAN SLIM, Stage Analysis, 3 M’s, VCP, 2%/6% Rule).',
      'Distinguish mindset lessons from Mark Douglas, Tom Hougaard, and Jared Tendler.',
      'Apply beginner options principles (Guy Cohen, Brian Overby, Prashant Shah) and market humility (Malkiel).'
    ],
    steps: [
      'Open **Books & Sources → Beginner Reading Track (12 Books)** and study the key lessons for each book.',
      'Check off books you already own/read (+40 XP per book!) to track your reading list locally.',
      'Complete the 10-question graded Book Mastery Test (either here or inside the Books & Sources tab).'
    ],
    quiz: [
      { q: 'In William O’Neil’s "How to Make Money in Stocks", what does the "M" in CAN SLIM stand for—and why does he emphasize it?', opts: ['Market Direction — roughly 75% of stocks follow the overall market index trend', 'Margin — maximize borrowed cash', 'MACD — always buy green crosses', 'Momentum only on penny stocks'], ans: 0, exp: 'Even great stocks struggle in a bear market. O’Neil stressed aligning entries with confirmed overall market uptrends and cutting losses at a strict 7%–8% below entry.' },
      { q: 'In Stan Weinstein’s 4-Stage Analysis ("Secrets for Profiting in Bull and Bear Markets"), which stage should you BUY breakouts in—and which must you AVOID?', opts: ['Buy Stage 4 declines; avoid Stage 2', 'Buy Stage 3 Tops only', 'Buy Stage 2 Advancing breakouts (above rising 30-week MA on volume); never average down into Stage 4 Declining stocks', 'Buy all stages equally'], ans: 2, exp: 'Weinstein’s visual system keeps beginners out of prolonged downtrends by focusing capital exclusively on Stage 2 uptrends.' },
      { q: 'Dr. Alexander Elder ("Come Into My Trading Room") prescribes the famous 2% and 6% Risk Rules. What is the 6% Rule?', opts: ['Target exactly 6% daily gain', 'If closed monthly losses + open stop risk reach 6% of equity, stop trading for the rest of the month', 'Use 6× margin leverage', 'Hold every trade at least 6 months'], ans: 1, exp: 'The 2% Rule prevents any single trade from crippling you; the 6% Rule prevents a losing month or tilt spiral from wrecking your account.' },
      { q: 'Mark Minervini’s Volatility Contraction Pattern (VCP) in "Trade Like a Stock Market Wizard" signals what?', opts: ['Wild widening swings mean buyers are winning', 'A stock is guaranteed to double tomorrow', 'Short immediately when range tightens', 'Progressively tighter price contractions (e.g., -20% → -10% → -4%) show weak supply drying up before an explosive breakout'], ans: 3, exp: 'Contracting swings on lighter volume indicate strong-hand absorption, enabling tight low-risk stop placement near the pivot.' },
      { q: 'What is Burton Malkiel’s main reality check for active traders in "A Random Walk Down Wall Street"?', opts: ['Because markets price information rapidly and fees/taxes erode returns, low-cost broad index funds are the benchmark most active managers fail to beat', 'Day trading easily triples the S&P 500 every year', 'Never diversify across asset classes', 'Chart patterns predict exact news headlines'], ans: 0, exp: 'Treating a low-cost index core as your baseline benchmark forces honest risk-adjusted measurement of your active trading results.' },
      { q: 'What is the core mindset lesson of Mark Douglas’s "Trading in the Zone"?', opts: ['Predict the exact next candle before clicking Buy', 'Only take trades when 100% certain', 'Think in probabilities over a large sample of trades—anything can happen on one single trade, so execute predefined rules without hesitation', 'Double size after every loss to recover faster'], ans: 2, exp: 'Probabilistic acceptance removes fear of single losses and stops traders from skipping valid setups after a red trade.' },
      { q: 'In Tom Hougaard’s "Best Loser Wins", what instinct causes ~90% of retail traders to fail?', opts: ['They read too many books', 'They HOPE when losing (holding losers too long) and FEAR when winning (cutting winners way too early)', 'They place stop-losses too reliably', 'They trade ETFs instead of penny stocks'], ans: 1, exp: 'Hougaard teaches flipping the normal human reflex: take small disciplined cuts quickly as a cost of doing business, and give winners room.' },
      { q: 'According to Jared Tendler ("The Mental Game of Trading"), how should an analytical trader handle Tilt, FOMO, and Revenge Trading?', opts: ['Pretend emotions don’t exist', 'Drink more coffee and trade faster', 'Hide losing trades from the journal', 'Treat emotional leaks like debuggable patterns—log mental-hand-history notes, spot early triggers, and apply calm pre-written logic statements'], ans: 3, exp: 'Systematically documenting belief errors separates technical knowledge gaps from execution/emotional leaks.' },
      { q: 'In "The Options Playbook" (Brian Overby) and "Options Made Easy" (Guy Cohen), what must you know and match BEFORE choosing an option strategy?', opts: ['BOTH your directional outlook AND your Implied Volatility (IV) view, plus exact Max Profit, Max Loss, and Breakeven', 'Only the ticker name', 'Just the cheapest ₹1 far-OTM strike', 'Nothing—all calls behave identically'], ans: 0, exp: 'Options trade direction, time, and volatility simultaneously; spreads cap max loss and reduce IV/Theta drag compared to naked legs.' },
      { q: 'What does Prashant Shah ("Everything About Trading Options") emphasize about Indian options chains & Open Interest (OI)?', opts: ['High OI guarantees price instantly reverses forever', 'Always trade market orders on illiquid stock options', 'Always inspect Bid/Ask spreads (never trust stale LTP blindly), treat OI/PCR as context rather than standalone signals, and factor weekly expiry Gamma & STT/fee drag', 'Skip paper trading and start with max lot size'], ans: 2, exp: 'Practical Indian derivative execution demands awareness of spreads, lot sizes, expiry Gamma spikes, and statutory costs.' }
    ]
  }
];
