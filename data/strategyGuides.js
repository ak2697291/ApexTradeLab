// Deep Beginner-to-Pro Learning Guides for ALL 11 Strategies in window.TA_STRATEGIES
// Keyed by strategy.id — zero jargon, step-by-step rules, exact worked ₹/$ math, and failure modes.
window.TA_STRATEGY_GUIDES = {
  'connors-rsi2': {
    plainEnglish: 'Imagine a great student who normally scores 90% getting one surprisingly bad test score (40%) because they had a cold. You bet they bounce right back to normal on the next test! That is Connors RSI(2): buying healthy uptrending index ETFs/stocks ONLY during brief 1–3 day panic selloffs and selling quickly as soon as the panic fades.',
    howItWorks: [
      'Confirm the macro trend is healthy: Price MUST be ABOVE its 200-day moving average (SMA 200). Never buy dips in crashing bear markets!',
      'Wait for extreme short-term panic: the ultra-fast 2-period RSI drops BELOW 10 (or stricter < 5).',
      'Buy near the close (or next bar open) with small fixed risk (0.5%–1%) using a wide catastrophe stop (~2.5×–3× ATR) or a time stop.',
      'Sell quickly as soon as price snaps back above its 5-day moving average (SMA 5) or RSI(2) crosses back above 50–70.'
    ],
    workedExample: 'Account = ₹10,00,000 (1R = ₹10,000). NIFTYBEES is at ₹270 (well above its 200-SMA of ₹248). After 3 scary red days, RSI(2) hits 4.8. You buy 1,000 units at ₹270 with a wide catastrophe stop at ₹260 (−₹10 = 1R risk). Two days later, calm returns and price closes at ₹277 (above SMA 5). You sell for +₹7,000 (+0.7R). Small gain — but it hits ~76% of the time!',
    statsExplained: 'Out of 100 trades, roughly 76 win ~+0.72R (+54.7R gross) and 24 lose ~−1.0R (−24R gross), netting ~+30.7R before costs (+0.31R expectancy per trade!). Notice the trade-off: high win rate, smaller average wins.',
    kryptonite: 'Regime-shift crashes (2008, Feb–Mar 2020). When a bull market suddenly flips into a systemic crash, "oversold" gets drastically more oversold — that is why the SMA(200) filter and catastrophe stop are NON-NEGOTIABLE.',
    whoFor: 'Great first systematic strategy for Senior SWEs who love frequent calm wins (~76% WR) and 15-minute EOD automation.'
  },
  'turtle-donchian': {
    plainEnglish: 'A surfer paddles out, wipes out on 6 tiny ripples, then catches one giant 20-foot wave that makes the entire trip unforgettable! Donchian/Turtle Trend Following buys new 20-day (or 55-day) highs across uncorrelated markets, cuts small false breaks fast, and rides massive multi-month trends without guessing tops.',
    howItWorks: [
      'Watch a diversified basket of uncorrelated liquid markets (index ETFs, gold, silver, crude, currencies, crypto majors).',
      'Enter LONG when price breaks above the highest high of the last 20 trading days (System 1) or 55 days (System 2).',
      'Normalize EVERY position using volatility (ATR / "N"): buy fewer shares in wild assets, more shares in calm assets so every trade risks 1%.',
      'Place a hard initial stop at 2 × ATR below entry. Never guess a profit target — trail out only when price hits the opposite 10-day low (or 20-day low for System 2).'
    ],
    workedExample: 'Account = ₹10,00,000 (1% risk = ₹10,000). Gold ETF breaks a 20-day high at ₹60. ATR(20) = ₹1.00, so stop distance = 2 × ATR = ₹2.00 (stop at ₹58). You buy floor(10,000 ÷ 2) = 5,000 units. On 6 choppy breakouts you lose −₹10,000 each (−₹60,000). On trade #7, Gold trends vertically to ₹78 before dipping below its 10-day low at ₹76 → +₹80,000 (+8R)! Even with a terrible win rate, winners dwarf losers!',
    statsExplained: 'Expect ~64 losers out of 100 trades (ouch mentally!) — roughly 36 winners averaging +3.1R (with occasional +8R to +15R monsters!). That asymmetry drives a ~1.95 profit factor over decades.',
    kryptonite: 'Long sideways choppy ranges where markets keep breaking out slightly and immediately reversing ("death by a thousand cuts"). Requires multi-asset diversification and iron patience.',
    whoFor: 'Analytical builders who can automate rules in Python and emotionally tolerate long strings of small −1R cuts.'
  },
  'ema-pullback-swing': {
    plainEnglish: 'Big mutual funds and institutions rarely chase a stock straight up in the air — they wait for a calm, boring discount dip back to its rising trendline (the 20 or 50 EMA) before loading more shares. This strategy rides alongside them.',
    howItWorks: [
      'Find a clear Stage 2 uptrend: price > EMA 20 > EMA 50 > SMA 200, making clean Higher Highs and Higher Lows.',
      'Be patient! Wait for price to pull back gently over 3–7 days toward EMA 20 or EMA 50 on SHRINKING volume (shows calm profit-taking, not panic dumping).',
      'Enter LONG on the first strong bullish candle closing back above the prior candle’s high (confirmation!).',
      'Place stop just below the pullback swing low. Take 50% profit at +2R and trail the rest underneath EMA 20.'
    ],
    workedExample: 'Account = ₹10,00,000 (1R = ₹10,000). Leading IT stock trends up smoothly, pulls back from ₹1,620 to its rising EMA(20) at ₹1,540 on light volume, then prints a strong green bounce closing at ₹1,560 (swing low ₹1,520 = ₹40 stop distance). Buy floor(10,000 ÷ 40) = 250 shares. Sell half at ₹1,640 (+2R) and trail the rest up to ₹1,700 (+3.5R)!',
    statsExplained: 'Around 46% win rate with ~2.15R avg wins vs −1R losses → ~+0.45R expectancy per trade. Balanced, intuitive, and easy on the nerves.',
    kryptonite: 'Entering right before earnings reports, or trying to buy pullbacks after the broad index breaks below its 50-day moving average.',
    whoFor: 'The #1 recommended discretionary swing starter strategy for working software engineers (25 min EOD check).'
  },
  'volatility-squeeze-breakout': {
    plainEnglish: 'Think of squeezing a coiled spring tighter and tighter — energy builds until it suddenly explodes! When a strong stock stops bouncing wildly and trades in a razor-tight narrow range for weeks on tiny volume (Bollinger Squeeze / VCP), weak sellers are exhausted. The first high-volume breakout often rockets!',
    howItWorks: [
      'Filter for strong leading stocks already in uptrends (above rising SMA 50/150/200).',
      'Look for Bollinger Bandwidth contracting to the bottom 20% of the past 6 months (price swings shrink: e.g., −18% → −9% → −3%).',
      'Set an alert right at the horizontal pivot ceiling. Buy ONLY when price breaks out on RVOL ≥ 1.8× average volume (never chase >3% past pivot!).',
      'Place a tight stop right beneath the final narrow contraction low (often only 4%–6% away!) and ride expansion with a 10/20 EMA trail.'
    ],
    workedExample: 'A growth stock tightens between ₹485 and ₹500 for 3 weeks on ultra-dry volume. Tuesday it blasts through ₹500 on 3.2× average volume — buy 500 shares at ₹502 with tight stop at ₹482 (₹20 stop = ₹10,000 = 1R). Two weeks later it runs to ₹562 (+3R = +₹30,000)!',
    statsExplained: 'Win rate sits around ~42%, but tight stops create explosive 2.5R+ average winners — giving +0.47R expectancy and rapid capital compounding in bull markets.',
    kryptonite: 'Choppy or bearish markets where breakouts instantly fake out (liquidity sweeps) and reverse back into the range.',
    whoFor: 'Scanner-loving traders who enjoy combining momentum fundamentals (CAN SLIM) with tight surgical stops.'
  },
  'vwap-orb-intraday': {
    plainEnglish: 'In the first 15–30 minutes after the opening bell, overnight news and giant institutional orders fight it out. Whoever wins that opening box often pushes the stock in that same direction for the next 1–3 hours. VWAP confirms which side truly controls the day.',
    howItWorks: [
      'Do NOTHING for the first 15 or 30 minutes — simply draw horizontal lines at the High and Low of that opening range.',
      'Wait for a 5-minute candle to CLOSE cleanly above the Opening Range High (long) — ONLY if price is ABOVE VWAP and volume ≥ 1.5× normal.',
      'Stop goes at the midpoint/low of the opening range (or VWAP failure).',
      'Scale profits at 1.5R–2R and close 100% before the closing bell (zero overnight gap risk!).'
    ],
    workedExample: 'Bank Nifty opens volatile, forming a 30-min box from 52,000 to 52,250. At 10:00 AM, a strong 5m bar closes at 52,280 above VWAP (52,140) on 2× volume. Enter long with stop at 52,130 (150 pt risk). Rally carries to 52,580 (+300 pts = +2R) by 12:30 PM — booked and flat before lunch!',
    statsExplained: 'Moderate ~44% win rate and ~1.9R payoff → ~+0.28R net expectancy AFTER intraday slippage/taxes. Very sensitive to fee drag!',
    kryptonite: 'Quiet holiday weeks (like late December), midday low-volume chop, and overtrading after hitting a −2R daily stop.',
    whoFor: 'Traders with dedicated uninterrupted morning market hours and fast, disciplined execution.'
  },
  'pairs-stat-arb': {
    plainEnglish: 'Picture two dogs walking on a leash held by the same owner (e.g., Visa & Mastercard, or HDFC & ICICI). Sometimes one dog lunges ahead to sniff a tree, stretching the leash — you bet the stretched gap snaps back! Because you are LONG one and SHORT the other, overall market crashes barely hurt you.',
    howItWorks: [
      'Pick two economically linked companies and run a statistical COINTEGRATION test (ADF p < 0.05) — correlation alone is NOT enough!',
      'Compute the rolling spread z-score: how many standard deviations apart are they from their normal ratio?',
      'When z-score stretches past +2.0 (Stock A unusually expensive vs B), SHORT A and LONG B (dollar/beta-neutral). Reverse if z < −2.0.',
      'Close both legs when z-score snaps back to 0.0 — hard stop-loss if |z| hits 3.5–4.0 (fundamental break!).'
    ],
    workedExample: 'Normally Bank A / Bank B spread sits near 0. Suddenly a temporary fund rebalance dumps Bank A while Bank B rallies, pushing z-score to +2.3. You short ₹2L of B and long ₹2L of A. Even if the entire market drops −4% next week, both fall together — 6 days later the relative gap snaps back to z = 0 for a market-neutral +1.1R profit!',
    statsExplained: 'Historically ~62% win rate with ~1.05R wins and remarkably low 8%–15% drawdowns (Sharpe 1.0–1.6) because market direction is hedged out.',
    kryptonite: 'Structural regime break (e.g., merger, fraud, accounting scandal) where the leash snaps permanently and the spread rockets to z = 6!',
    whoFor: 'Senior SWEs who love Python (`statsmodels`), statistics, and calm market-neutral automation.'
  },
  'options-iron-condor': {
    plainEnglish: 'Think of being an insurance company selling home-fire policies inside a safe neighborhood! You collect cash upfront by selling an OTM Call above where price is likely to go AND an OTM Put below where price is likely to drop — then buy slightly further protective "wings" to CAP your absolute worst-case loss!',
    howItWorks: [
      'Wait for Implied Volatility Rank (IVR) > 30–35 (option premiums are richly priced like insurance during storm season!).',
      'Pick an expiration ~45 days out (45 DTE — peak sweet spot of Theta time decay).',
      'Sell a ~16–20Δ Put and ~16–20Δ Call (outside ~1 standard deviation). Buy further OTM wings on both sides so max loss is strictly capped.',
      'Immediately place a GTC limit order to buy back at 50% of max profit (or close/roll at 21 DTE to dodge late Gamma spikes).'
    ],
    workedExample: 'Index trades at 100 (45 DTE, IVR=48). You sell 93P/107C and buy 88P/112C (5-pt wings) collecting $1.60 credit ($160/lot). Your true max loss is (5 − 1.60) × 100 = $340 — so size it ≤ 1%–2% of equity! If the index meanders anywhere between 91.4 and 108.6 as time burns and IV cools, you close early at $0.80 debit keeping +$80 (+50% max profit) in ~21 days!',
    statsExplained: 'tastytrade research across years shows ~78% win rate managed at 50% max profit — small steady wins (~0.45R) offset by occasional larger controlled losses (−1R max defined wing!).',
    kryptonite: 'Sudden one-way breakout trends or surprise macro crashes exploding VIX right through your short wing.',
    whoFor: 'Intermediate traders who understand Greeks/IV and love calm, mechanical, high-probability range income.'
  },
  'options-short-strangle': {
    plainEnglish: 'Identical cousin to the Iron Condor — you sell the 16Δ OTM Call + 16Δ OTM Put to harvest expensive volatility — EXCEPT you skip buying the protective wings. That gives bigger credit and wider safety cushion, in exchange for SCARY unlimited/huge tail risk if a black swan strikes!',
    howItWorks: [
      'ONLY sell on broad diversified liquid indices/ETFs (SPY/SPX/NIFTY) — NEVER single biotech/earnings stocks!',
      'Enter at ~45 DTE when IV Rank > 40 (premiums genuinely inflated).',
      'Sell ~16Δ Put + ~16Δ Call (~1σ expected move boundaries).',
      'Take profit mechanically at 50% max credit, or close/defend at 21 DTE / 2× credit loss. Keep margin usage under 25%–35%!'
    ],
    workedExample: 'SPY at $500, IVR=55. Sell 45-DTE 470P + 530C (~16Δ each) for $6.00 credit ($600). Breakevens span a wide $464 to $536! Close at $3.00 debit for +$300 profit (~20 days). If SPY crashes to $440 unexpectedly, unrealized loss hits −$2,400+ FAST — that is why strict sizing & hard stops save lives!',
    statsExplained: 'Very high ~81% win rate with 50% profit target — highest VRP efficiency, but deeply negative skew (rare 5σ crashes hurt terribly if oversized).',
    kryptonite: 'Black-swan volatility explosions (March 2020, Feb 2018 Volmageddon) with oversized naked margin.',
    whoFor: 'Advanced traders with larger accounts, deep Greek fluency, and strict automated stop discipline.'
  },
  'options-bull-put-spread': {
    plainEnglish: 'Imagine promising a friend: "I bet this strong stock won’t crash below ₹95 over the next month — pay me ₹2 now!" You win if the stock goes UP, stays FLAT, or even DROPS slightly! Buying a lower ₹90 put caps your max loss cleanly.',
    howItWorks: [
      'Confirm underlying is in a healthy uptrend or sitting above major support, ideally with IVR > 30.',
      'Choose 30–45 DTE expiration.',
      'Sell a ~25–30Δ Put below support, and buy a further OTM Put below it to cap max loss.',
      'Close at 50% max credit received (win!) or cut firmly at 2× credit loss (never let it run to full max loss!).'
    ],
    workedExample: 'Stock sits at ₹100 above solid ₹95 support. Sell 35-DTE ₹94 Put, buy ₹89 Put (5-pt spread) for ₹1.70 credit. Max profit = ₹1.70; Max loss = ₹3.30. Even if the stock drifts lazily sideways at ₹99 or dips to ₹96, Theta eats away the short put and you close for ₹0.85 (+₹0.85/sh)!',
    statsExplained: '~72% win rate with defined capped risk — wins in 3 out of 4 market outcomes (up, flat, slight dip!).',
    kryptonite: 'Sudden earnings misses or bear-market breakdowns plunging sharply beneath the short put strike.',
    whoFor: 'Beginners stepping up from cash stocks into their FIRST defined-risk options income strategy!'
  },
  'options-debit-spread': {
    plainEnglish: 'Buying a naked Call option is pricey and bleeds Theta decay every day. By simultaneously selling a further-out Call above your target, you get a big discount coupon — cutting your cost, cutting daily decay, and slashing earnings IV crush pain!',
    howItWorks: [
      'Use when Implied Volatility is LOW/moderate (IVR < 30–35) and you have a clear directional thesis/breakout.',
      'Pick 30–60 DTE so time decay isn’t breathing down your neck.',
      'Buy an ITM/near-ATM option (~55–65Δ) and sell a further OTM option (~25–35Δ) at your target zone. Target debit ≤ 45%–50% of strike width.',
      'Close at 70%–85% of max theoretical spread value (never chase the last 10% into expiry pin risk).'
    ],
    workedExample: 'Bullish breakout on a ₹100 stock targeting ₹108 (low IVR=22). Instead of paying ₹5.00 for a naked 100 Call, you buy the 98C and sell the 105C (7-pt width) for ₹3.20 net debit! Max loss = ₹3.20 (defined), Max profit = ₹3.80 (>1:1 R:R) — and IV drops barely hurt you!',
    statsExplained: 'Balanced ~48% win rate with ~1.55R average winners → ~+0.22R expectancy with far smoother risk than naked calls/puts.',
    kryptonite: 'Stock goes the wrong way OR sits completely frozen sideways until expiration.',
    whoFor: 'The safest, smartest first directional options strategy for beginners graduating past spot shares.'
  },
  'double-bottom-breakout': {
    plainEnglish: 'Imagine a ball hitting a concrete floor twice ("W" shape) and refusing to crack lower — sellers tried twice and ran out of ammo! Once buyers push decisively past the middle peak (the neckline) and successfully retest it, trapped shorts fuel a clean measured rally.',
    howItWorks: [
      'Identify a clear Double Bottom ("W"), Ascending Triangle, or Inverse Head & Shoulders after a meaningful decline/base.',
      'WAIT for a decisive candle close ABOVE the neckline on ≥ 1.5× relative volume (filters out wick fakeouts!).',
      'Enter either 50% on breakout close or patiently wait for the throwback retest (~45%–60% chance per Bulkowski!) holding old resistance as new support.',
      'Place stop beneath the retest low (tight R:R!) and target the pattern height projected upward from the neckline.'
    ],
    workedExample: 'Stock drops twice to ₹400 with middle neckline peak at ₹440 (height = ₹40). It blasts above ₹440 on 2.4× volume, pulls back gently to retest ₹441 on light volume, and closes bullish at ₹446. Buy 400 shares with stop at ₹421 (₹25 risk = ₹10,000 = 1R). Target = ₹440 + ₹40 = ₹480 (+₹13,600 = +1.36R) or ₹496 (+2R)!',
    statsExplained: '~52% win rate with ~1.85R average wins → ~+0.48R expectancy when waiting for volume + retest confirmation.',
    kryptonite: 'Trading messy mid-range shapes on weak volume or fighting a brutal higher-timeframe downtrend.',
    whoFor: 'Visual chart readers who love clean textbook levels with objective stop & measured-move math.'
  }
};
