// Expandable Real-Life Case Studies for EVERY Concept Section (M0–M9, 34 sections total!)
// Key format: `${moduleId}:${sectionIndex}`
window.TA_REAL_EXAMPLES = {
  // M0: Stock Market Basics & Microstructure
  'm0-microstructure:0': {
    tag: 'Corporate Actions · Real Market',
    title: 'Apple / Tesla / Bajaj Finance Stock Splits — Same Pizza, Smaller Slices',
    story: 'When Bajaj Finance or Apple announces a stock split (say 1:4 or 1:5), beginners rush to buy thinking "it got 75% cheaper!" In reality, your ₹1,00,000 holding of 25 shares at ₹4,000 simply becomes 100 shares at ₹1,000 — exact same value, exact same P/E ratio. What *does* improve is retail liquidity & option lot affordability.',
    lesson: 'Never confuse a lower share price after a split/bonus with a cheaper valuation. Check Market Cap and P/E!'
  },
  'm0-microstructure:1': {
    tag: 'Order Book · Wide Spread Trap',
    title: 'The ₹8.50 Bid vs ₹15.50 Ask Option Lesson',
    story: 'A beginner sees a far-OTM stock option showing LTP = ₹12.00 on NSE and clicks "Market Buy 1 lot (500 qty)." Because the resting Ask is ₹15.50 while the Best Bid is ₹8.50, they instantaneously fill at ₹15.50 — down ₹3,500 (−29%) in half a second before the underlying moves a single tick!',
    lesson: 'Always inspect Bid/Ask depth and place Limit orders near Mid price — especially in options and small-caps.'
  },
  'm0-microstructure:2': {
    tag: 'Stop-Limit · Earnings Gap Trap',
    title: 'Infosys / Meta Overnight −12% Gap Skipping a Stop-Limit',
    story: 'You buy a stock at ₹1,600 and set a Stop-Limit sell with Trigger = ₹1,520, Limit = ₹1,515. Overnight results disappoint and the stock opens directly at ₹1,420. Your stop converts into a resting ₹1,515 Limit sell that NEVER fills. By noon it hits ₹1,360 — turning a planned −5% stop into a −15% disaster!',
    lesson: 'Either avoid holding unhedged swing trades into earnings, or understand when SL-M vs defined-risk options protect you.'
  },
  'm0-microstructure:3': {
    tag: 'Friction & Fees · Real Drag',
    title: 'Why a Profitable-Looking 1-Minute Scalper Broke Even',
    story: 'A developer backtests a NIFTY intraday scalper making +₹180 gross per trade over 400 trades/month (+₹72,000 gross!). Live trading after ₹40 brokerage + STT + exchange charges + GST + 1-tick slippage (~₹210 RT cost), the same account finishes −₹12,000 net for the month!',
    lesson: 'Higher turnover multiplies friction ruthlessly. Always subtract realistic taxes + half-spread + slippage first.'
  },

  // M1: Market Participants, Asset Classes & Trading Styles
  'm1-trading-types:0': {
    tag: 'Participants · Forced Flows',
    title: 'FII Outflows & DII SIP Cushions in Indian Markets',
    story: 'In late 2024, when US 10Y yields climbed, FIIs sold billions in Indian equities over consecutive weeks, pressuring mega-cap banks & IT. Meanwhile, steady monthly domestic SIP inflows (DIIs) quietly absorbed supply every dip — explaining why sharp drops kept finding floors near major moving averages.',
    lesson: 'Watch institutional flow trends (FII/DII data & USD yields) — retail narratives rarely move index trends alone.'
  },
  'm1-trading-types:1': {
    tag: 'Crypto Perps · Funding Drain',
    title: 'Being Right on Bitcoin Direction… Yet Bleeding on Funding',
    story: 'During a euphoric altcoin rally, perpetual futures funding spiked to +0.08% every 8 hours (~87% annualized!). A trader longing with 5× leverage held for 3 weeks while price went sideways — losing ~25% of margin purely to funding payments to shorts!',
    lesson: 'Every asset class has a hidden carrying cost: options have Theta, margin has interest, FX has swap, crypto perps have funding.'
  },
  'm1-trading-types:2': {
    tag: 'Style Fit · Senior SWE Reality',
    title: 'The 1-Minute Chart vs. The 20-Minute EOD Routine',
    story: 'Rahul (Senior SWE) tried scalping Bank Nifty during standups — missed exits, got tilted during PR reviews, and lost 18% in 2 months. Switching to EOD Swing Pullbacks (checking daily charts once at 6 PM with OCO brackets) cut stress by 90% and turned his journal consistently positive.',
    lesson: 'Your trading style must fit your actual workday — never fight your calendar!'
  },

  // M2: Risk Math, Stop-Losses & Portfolio Construction
  'm2-risk-math:0': {
    tag: 'Expectancy · Math Beat Intuition',
    title: 'How a 38% Win-Rate System Outperformed an 82% Win-Rate "Guru"',
    story: 'Trader A brags about 82% wins (+0.2R avg win, −1.2R avg loss) → Expectancy = (0.82×0.2) − (0.18×1.2) = −0.052R (loses money!). Trader B quietly loses 62% of trades (−1R) but averages +3.2R on winners → Expectancy = (0.38×3.2) − (0.62×1) = +0.596R!',
    lesson: 'Never ask "what is your win rate?" alone — always ask "what is your Expectancy in R after fees?"'
  },
  'm2-risk-math:1': {
    tag: 'Fat Tails · Real Crash',
    title: 'March 2020 COVID Shock — Multiple "10-Sigma" Days Back to Back',
    story: 'Gaussian bell-curve risk models claimed a −9% single-day S&P/NIFTY move shouldn’t happen once in 100,000 years. In March 2020, markets hit −7% to −12% circuit breakers MULTIPLE times in two weeks, wiping out every trader running 5×–10× "low-risk" leverage!',
    lesson: 'Markets have fat left tails. Size every position so a sudden −15% shock hurts — never kills.'
  },
  'm2-risk-math:2': {
    tag: 'Averaging Down · Blowup Story',
    title: 'The Classic "I’ll Just Double Down on PayTM / Yes Bank" Trap',
    story: 'Buying ₹1L at ₹600, adding ₹1L at ₹400, adding ₹2L at ₹200 drops your average price — right as you allocate 4× your initial risk to a collapsing Stage 4 stock. By ₹100 you’re down −₹2.5L instead of a tiny −₹8,000 stop!',
    lesson: 'Average UP into confirmed strength (pyramiding), NEVER blindly average down into broken downtrends.'
  },
  'm2-risk-math:3': {
    tag: 'Kelly & Drawdown · Real Math',
    title: 'Why Risking 5% Per Trade Nearly Halved a Winning Account',
    story: 'With a genuinely profitable 45% WR / 2R system, risking 1% gives ~98% odds of profit and almost zero 50% drawdown risk. Bump risk to 5% on the EXACT same signals and a normal 8-loss streak smashes your account −34%, needing +51% just to return to square one!',
    lesson: 'Fixed 0.5%–1.0% risk (or ≤ ¼ Kelly) maximizes smooth long-term survival & compounding.'
  },

  // M3: Price Action, Dow Theory, Wyckoff & Market Structure
  'm3-price-action:0': {
    tag: 'Dow Theory · Confirmation',
    title: 'NIFTY Making Highs While Midcaps Cracked (Warning Sign)',
    story: 'Late in a rally, a handful of heavyweight index stocks pushed NIFTY slightly higher while Smallcaps/Midcaps stopped confirming and printed Lower Highs. Weeks later, narrow breadth gave way to a broad −12% market correction.',
    lesson: 'Healthy trends see broad participation across indices/sectors — narrowing leadership warns of exhaustion.'
  },
  'm3-price-action:1': {
    tag: 'Wyckoff Spring · Textbook Shakeout',
    title: 'The Final Fake Breakdown Before a +45% Markup',
    story: 'A leading industrial stock traded sideways between ₹900 and ₹1,020 for 14 weeks (Accumulation). One scary Friday it dipped to ₹875 on heavy volume — triggering hundreds of stops — then violently reclaimed ₹930 by close! That Spring cleared weak hands before surging to ₹1,380.',
    lesson: 'Wait for the reclaim close back inside the range — never buy mid-flush without rejection!'
  },
  'm3-price-action:2': {
    tag: 'Liquidity Sweep · Intraday Classic',
    title: 'Equal Highs Breakout Trap at the Morning Open',
    story: 'NIFTY hit 24,500 twice with resting buy stops packed right at 24,515. At 10:15 AM a quick candle poked to 24,532 (sucking in breakout buyers & sweeping short stops) before slamming back down to 24,380!',
    lesson: 'Wait for a strong candle close outside the zone + retest hold to avoid becoming someone else’s exit liquidity.'
  },
  'm3-price-action:3': {
    tag: 'Gaps & Volume Profile · Real Edge',
    title: 'NVIDIA / Strong Earnings Breakaway Gap',
    story: 'After consolidating flat for 2 months, a massive earnings beat caused a +14% Breakaway Gap on 4× average volume right out of its base. Retail traders kept waiting "for the gap to fill" — it didn’t fill for over a year while rallying +120%!',
    lesson: 'Breakaway gaps leaving tight bases on massive volume are ignition signals — NOT automatic shorts.'
  },

  // M4: Technical Indicators, Divergences & Fibonacci
  'm4-indicators:0': {
    tag: 'Redundancy · Beginner Trap',
    title: 'The "5 Green Indicators = 100% Guaranteed" Illusion',
    story: 'A trader adds RSI(14), Stochastic, CCI, Williams %R, and MACD to a chart — all 5 turn "oversold" simultaneously during a crash and they buy heavy. All 5 simply echoed the exact same 14-day drop! Zero volume or trend check caused a −18% loss.',
    lesson: 'Pick 1 Trend + 1 Momentum + 1 Volatility/Sizing + 1 Volume anchor — drop the redundant duplicates.'
  },
  'm4-indicators:1': {
    tag: 'ADX & Regime · Right Tool',
    title: 'Moving Average Crossovers Bleeding During a 4-Month Summer Range',
    story: 'Between May and August in a flat sideways market (ADX = 13), an EMA 20/50 crossover fired 7 consecutive false signals — buying tops and shorting bottoms for −9R total! Simply adding an `ADX > 22` filter skipped 6 of those 7 whipsaws.',
    lesson: 'Trend indicators thrive in trends (ADX > 25) and bleed in ranges (ADX < 20). Always classify the regime first!'
  },
  'm4-indicators:2': {
    tag: 'Divergence · Early Warning',
    title: 'Bearish RSI Divergence at a Double Top Peak',
    story: 'A popular momentum stock hits ₹1,200 (RSI = 78), pulls back to ₹1,080, then pushes to a marginal new high of ₹1,220 — but RSI only reaches 61 (lower high!). Volume also dropped 35%. Momentum faded quietly before a sharp −22% drop followed.',
    lesson: 'Divergence is a WARNING light to tighten stops/avoid chasing — wait for a CHoCH close before shorting!'
  },

  // M5: Fundamentals & Macro Economics
  'm5-fundamentals-macro:0': {
    tag: 'Value Trap · Classic Lesson',
    title: 'Why a 4× P/E Metal / Shipping Stock Dropped Another −40%',
    story: 'At peak cycle profits, cyclical commodity stocks look absurdly "cheap" at 4× P/E. Then commodity prices cool, EPS collapses 70%, and the P/E suddenly jumps to 14× while the stock falls 40%!',
    lesson: 'Low P/E can signal peak earnings in cyclicals — always check Free Cash Flow, debt, and forward earnings trajectory.'
  },
  'm5-fundamentals-macro:1': {
    tag: 'Earnings & PEAD · Real Drift',
    title: 'Positive Guidance Beat Launching a 10-Week Drift',
    story: 'A mid-cap software firm beats EPS by +28% AND raises full-year revenue guidance. It gaps up +11% on 6× volume. Over the next 8 weeks, mutual funds slowly accumulate shares, driving another +32% Post-Earnings Announcement Drift.',
    lesson: 'Big surprises with raised guidance reprice institutional models slowly — creating real multi-week swing trends.'
  },
  'm5-fundamentals-macro:2': {
    tag: 'Macro · 2022 Rate Hike Shock',
    title: 'When Rising 10Y Yields Crushed High-P/E Tech Stocks',
    story: 'In 2022, aggressive Fed hikes pushed 10Y yields from ~1.5% to >4%. Even profitable tech giants saw P/E multiples compress from 35× → 18×, dropping Nasdaq >30% while Energy/Commodities soared +50%!',
    lesson: 'Always check bond yields, DXY, and inflation regime — macro liquidity shifts decide which sectors lead or bleed.'
  },
  'm5-fundamentals-macro:3': {
    tag: 'CAN SLIM · Blended Edge',
    title: 'Screening Earnings First, Timing With Cup & Handle',
    story: 'Instead of scanning 2,000 random charts, a swing trader filters strictly for stocks with +25% YoY EPS & Sales growth in leading sectors — then buys only on clean tight base breakouts when the broad index is above SMA 50.',
    lesson: 'Fundamentals narrow WHAT to buy; technicals & market direction dictate WHEN to pull the trigger.'
  },

  // M6: Futures, Margin & Derivatives Mechanics
  'm6-futures-margin:0': {
    tag: 'Margin Leverage · Reality Check',
    title: 'One −3% Gap Day Wiping 24% of Posted Futures Margin',
    story: 'Posting ₹1.5L margin on a ₹12L notional NIFTY futures lot feels small — until a sudden −3% shock drops notional value by ₹36,000, instantly vaporizing **24% of your margin cash** at end-of-day MTM settlement!',
    lesson: 'Size futures strictly by ATR stop-loss on FULL NOTIONAL — never by how much free margin your broker allows.'
  },
  'm6-futures-margin:1': {
    tag: 'Contango · Commodity ETF Drag',
    title: 'Why Oil Futures ETFs Underperform Spot Oil Over a Year',
    story: 'During deep crude oil contango (front month cheaper than next month), an ETF continuously sells low expiring futures and buys pricier next-month contracts — losing massive "negative roll yield" even when spot oil goes sideways!',
    lesson: 'Check the futures term structure (Contango vs Backwardation) before holding commodity futures long-term.'
  },

  // M7: Options Mastery: Beginner → Market Maker
  'm7-options:0': {
    tag: 'Moneyness & Delta · Real Trade',
    title: 'Buying Far-OTM Hero-Zero Calls vs 60Δ ITM Calls',
    story: 'Before a big rally, Trader A buys ₹15 far-OTM weekly calls (Δ=0.10) while Trader B buys ₹110 ITM monthly calls (Δ=0.65). The index rises slowly +1.8% over 10 days — Trader A’s call expires at ₹0 (Theta killed it!) while Trader B profits +38%!',
    lesson: 'Cheap lottery tickets look tempting because of low sticker price — yet low Delta + high Theta makes their odds terrible.'
  },
  'm7-options:1': {
    tag: 'OI 4-Quadrant · Bank Nifty Example',
    title: 'Spotting Short Covering vs Fresh Institutional Buying',
    story: 'Bank Nifty spikes +350 pts in the afternoon, yet Call writers’ OI *drops* sharply by 25%. That’s Short Covering — once trapped sellers finish buying back, the rally stalls quickly right below resistance!',
    lesson: 'Combine Price direction + OI change: Price ↑ + OI ↑ (Long Buildup) has far healthier follow-through than Price ↑ + OI ↓.'
  },
  'm7-options:2': {
    tag: 'Gamma & Vanna · Real Squeeze',
    title: 'Friday 0DTE Gamma Pinning & Post-Fear Vanna Rallies',
    story: 'On quiet expiry days, heavy dealer short-Gamma around a round strike (e.g., 24,500) acts like a magnet pulling price back toward it. Conversely, when VIX plummets after an event passes, dealer Vanna re-hedging fuels crisp steady grind-up rallies!',
    lesson: 'Higher-order Greeks explain why markets often "pin" near huge round OI strikes and float up as fear fades.'
  },
  'm7-options:3': {
    tag: 'IV Crush · Earnings Classic',
    title: 'Right on Direction, Still Down −40% Next Morning',
    story: 'Before earnings, a stock’s ATM Call costs ₹42 at 88% IV. Stock jumps +4% overnight — exactly as predicted! Next morning IV collapses to 32%, dropping the call to ₹25 (−40%) because Vega crush destroyed more value than Delta added.',
    lesson: 'Never buy expensive naked ATM options into high-IV binary events — use defined-risk Debit/Credit Spreads instead!'
  },

  // M8: Quantitative Trading, Statistics & Automated Systems
  'm8-quant-engineering:0': {
    tag: 'Cointegration · Pair Break',
    title: 'HDFC / ICICI vs When a Merger Breaks a Pair Forever',
    story: 'Two giant private banks move closely for years (stationary spread, profitable z-score mean reversion). Suddenly one bank announces a massive structural merger reshaping its balance sheet — the spread breaks past z = 5.0 and stays wide!',
    lesson: 'Always install a hard `|z| ≥ 3.5–4.0` structural-break kill switch — never assume cointegration lasts forever.'
  },
  'm8-quant-engineering:1': {
    tag: 'Backtest Bug · SWE Trap',
    title: 'The "Sharpe 4.8" Python Notebook That Lost Money Live',
    story: 'An engineer normalized indicators using `df["close"].mean()` across the entire 5-year DataFrame (leaking future prices!) and entered on bar close. Once shifted `+1 bar` with rolling z-score and 0.1% slippage, Sharpe fell from 4.8 → 0.3!',
    lesson: 'If a backtest looks too good to be true (Sharpe > 2.5 on daily bars), assume a subtle bug FIRST!'
  },
  'm8-quant-engineering:2': {
    tag: 'Risk Gate · Knight Capital Lesson',
    title: 'Why an Independent Risk Gate Saves Careers & Accounts',
    story: 'In 2012, Knight Capital deployed a faulty flag sending millions of erroneous orders in 45 minutes — losing **$440 million** before anyone could kill it! A simple hard Risk Gate capping orders/min & daily loss would have stopped it instantly.',
    lesson: 'Decouple your Signal Engine from an independent, dead-simple Risk Gate & kill switch in every automated system.'
  },

  // M9: Trading Psychology, 10 Biases & Pro Operating System
  'm9-psychology-playbook:0': {
    tag: 'Variance · Normal Streaks',
    title: 'Stopping a Winning System Right Before Its Biggest Trend',
    story: 'A disciplined trader runs a proven 38% WR Turtle system, hits 7 consecutive −1R stops (−7% DD), panics, and turns off the bot on Friday. Monday morning the exact breakout catches a +14R 6-week macro trend — without them!',
    lesson: 'Check Markov losing-streak probabilities BEFORE trading so normal statistical pain never shocks you into quitting.'
  },
  'm9-psychology-playbook:1': {
    tag: 'Tilt & Revenge · Classic Mistake',
    title: 'Turning a Boring −₹5,000 Loss Into a −₹1,10,000 Day',
    story: 'After a clean −1R stop at 10:15 AM, frustration sparks: "I’m smarter than this — I’ll double lots to win it back before lunch." Three impulsive trades later, discipline vanishes and a month of careful gains disappears in 90 minutes.',
    lesson: 'Hard −2R daily broker lockout turns a dangerous emotional leak into a harmless speed bump.'
  },
  'm9-psychology-playbook:2': {
    tag: 'Weekly Retro · SRE Mindset',
    title: 'Treating Every Trading Week Like a Blameless Post-Mortem',
    story: 'Instead of beating yourself up over red PnL, grade every trade `Rule Followed (Y/N)` every Sunday. Notice one pattern? Fix ONE root cause per week — just like reducing production incident frequency sprint over sprint.',
    lesson: 'Fix process first; PnL is simply the lagging scoreboard of clean execution across 100+ trades.'
  }
};
