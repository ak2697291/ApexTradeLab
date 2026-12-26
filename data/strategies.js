// Comprehensive Trading Strategies Playbook + Trading Types Taxonomy
// Stats represent realistic empirical/published research benchmarks (gross-to-net ranges).
// Markets evolve; historical backtests never guarantee future profitability.

window.TA_TRADING_TYPES = [
  { name: 'Scalping', horizon: 'Seconds – 5 min', timeReq: 'Full-time screen', sweFit: 1, capital: 'Medium', leverage: 'Often High', winRate: '55%–70%', payoff: '0.5R – 1.2R', feeImpact: 'Extreme', bestMarket: 'Index Futures, FX, Crypto Perps', edgeSource: 'Microstructure & order-flow imbalance' },
  { name: 'Intraday / Day Trading', horizon: '15 min – 6 hrs', timeReq: '2–5 hrs/day (market hours)', sweFit: 2, capital: 'Medium', leverage: 'Moderate', winRate: '42%–58%', payoff: '1.2R – 2.5R', feeImpact: 'High', bestMarket: 'Liquid Equities, Index Futures, Options', edgeSource: 'Opening range, VWAP, intraday momentum' },
  { name: 'Swing Trading (Discretionary)', horizon: '2 days – 4 weeks', timeReq: '20–40 min/day (EOD)', sweFit: 5, capital: 'Low – Medium', leverage: 'None / Low', winRate: '38%–55%', payoff: '2.0R – 4.0R', feeImpact: 'Low', bestMarket: 'Liquid Stocks, Sector ETFs', edgeSource: 'Catalysts, base breakouts, trend pullbacks' },
  { name: 'Swing Mean Reversion', horizon: '1 – 7 days', timeReq: '15–20 min/day (EOD)', sweFit: 5, capital: 'Low – Medium', leverage: 'None / Low', winRate: '68%–84%', payoff: '0.4R – 0.9R', feeImpact: 'Low–Med', bestMarket: 'Broad Equity Indices, Large-Cap ETFs', edgeSource: 'Short-term panic overreaction inside uptrend' },
  { name: 'Trend Following (Systematic)', horizon: 'Weeks – Months', timeReq: '15 min/day (Automated)', sweFit: 5, capital: 'Medium – High', leverage: 'Low–Mod', winRate: '30%–42%', payoff: '3.0R – 8.0R+', feeImpact: 'Very Low', bestMarket: 'Multi-Asset Futures, ETFs, Crypto Majors', edgeSource: 'Behavioral under-reaction & macro trends' },
  { name: 'Position / Macro Investing', horizon: 'Months – Years', timeReq: '1–2 hrs/week', sweFit: 5, capital: 'Any', leverage: 'None', winRate: '50%–65%', payoff: '3.0R – 10R+', feeImpact: 'Negligible', bestMarket: 'Equities, ETFs, Bonds, Commodities', edgeSource: 'Earnings growth, valuation, equity risk prem.' },
  { name: 'Options Income (Short Vol)', horizon: '21 – 45 DTE', timeReq: '20–30 min/day', sweFit: 4, capital: 'Medium – High', leverage: 'Defined / Margin', winRate: '70%–85%', payoff: '0.3R – 0.6R', feeImpact: 'Moderate', bestMarket: 'Liquid Index Options (NIFTY, SPX, SPY)', edgeSource: 'Variance Risk Premium (IV > RV) & Theta' },
  { name: 'Options Directional / Convex', horizon: '5 – 60 DTE', timeReq: '30 min/day', sweFit: 4, capital: 'Low – Medium', leverage: 'Embedded', winRate: '32%–48%', payoff: '2.0R – 5.0R', feeImpact: 'Moderate', bestMarket: 'High-liquidity stock/index options', edgeSource: 'Gamma bursts, IV expansion, catalysts' },
  { name: 'Pairs / Stat Arb (Quant)', horizon: 'Days – Weeks', timeReq: 'Automated (Code)', sweFit: 5, capital: 'Medium – High', leverage: 'Market-Neutral', winRate: '55%–68%', payoff: '0.8R – 1.5R', feeImpact: 'Moderate', bestMarket: 'Cointegrated Sector Equities, ETFs', edgeSource: 'Temporary relative-value mispricing' }
];

window.TA_STRATEGIES = [
  {
    id: 'connors-rsi2',
    name: 'Connors RSI(2) Mean Reversion',
    category: 'Mean Reversion',
    market: 'Equities / Index ETFs',
    horizon: '1–5 days (Swing)',
    difficulty: 'Beginner → Int.',
    sweFit: 'Excellent (100% Rule-Based)',
    stats: {
      winRate: 76, avgWinR: 0.72, avgLossR: 1.0,
      profitFactor: 1.65, expectancyR: 0.31,
      sharpe: '0.8 – 1.3', maxDD: '12% – 22%',
      probProfit100: 93, sampleNote: 'S&P 500 / SPY daily tests (1993–2024)'
    },
    source: 'Larry Connors & Cesar Alvarez — Short Term Trading Strategies That Work',
    edgeWhy: 'Institutions and panicked retail traders briefly dump liquid stocks in healthy bull markets. Once forced selling exhausts over 1–3 days, price snaps back toward the short-term mean.',
    bestRegime: 'Liquid equity indices/ETFs trading above their 200-day SMA with normal-to-elevated volatility.',
    worstRegime: 'Regime-shift crashes (2008, Feb–Mar 2020) where oversold gets drastically more oversold.',
    rules: {
      entry: '1) Close > SMA(200) (macro bull filter). 2) RSI(2) closes below 10 (aggressive) or 5 (strict). Enter at next bar open or near close.',
      stop: 'Catastrophe stop at 2.5×–3× ATR(14) OR time stop (max 7–10 trading days). Avoid ultra-tight stops that kill mean-reversion edge.',
      exit: 'Close > SMA(5) OR RSI(2) > 50–70.',
      sizing: 'Risk 0.5%–1.0% per trade using catastrophe stop; cap total concurrent correlated positions.'
    }
  },
  {
    id: 'turtle-donchian',
    name: 'Donchian / Turtle Trend Following',
    category: 'Trend Following',
    market: 'Futures / Multi-Asset ETFs / Crypto',
    horizon: 'Weeks – Months',
    difficulty: 'Beginner → Int.',
    sweFit: 'Excellent (Classic Algo)',
    stats: {
      winRate: 36, avgWinR: 3.10, avgLossR: 1.0,
      profitFactor: 1.95, expectancyR: 0.48,
      sharpe: '0.6 – 1.1', maxDD: '20% – 35%',
      probProfit100: 88, sampleNote: 'Multi-asset futures/ETFs across decades (low single-asset win%, thrives via diversification)'
    },
    source: 'Richard Donchian / Curtis Faith — Way of the Turtle',
    edgeWhy: 'Markets under-react to fundamental shifts and herd into extended trends. Taking tiny cuts on false breakouts preserves capital to capture rare 5R–15R monster moves.',
    bestRegime: 'Sustained macro inflation/rate/commodity/equity trends across uncorrelated markets.',
    worstRegime: 'Multi-year choppy sideways ranges ("death by a thousand cuts").',
    rules: {
      entry: 'System 1: Buy 20-day high (or short 20-day low). System 2 (slower): 55-day breakout.',
      stop: 'Hard initial stop at 2 × N (where N = 20-day ATR).',
      exit: 'Trailing exit at opposite 10-day low/high (System 1) or 20-day low/high (System 2).',
      sizing: 'Position Size = (1% × Account) ÷ (2 × ATR). Volatility-normalized across every asset.'
    }
  },
  {
    id: 'ema-pullback-swing',
    name: 'Trend Pullback to 20/50 EMA',
    category: 'Swing / Trend',
    market: 'Liquid Equities / ETFs',
    horizon: '5–20 days (Swing)',
    difficulty: 'Beginner',
    sweFit: 'Very Good (EOD Workflow)',
    stats: {
      winRate: 46, avgWinR: 2.15, avgLossR: 1.0,
      profitFactor: 1.55, expectancyR: 0.45,
      sharpe: '0.7 – 1.2', maxDD: '14% – 24%',
      probProfit100: 91, sampleNote: 'Discretionary/semi-systematic equity swing benchmark (requires HTF trend filter)'
    },
    source: 'Adam Grimes — Art & Science of Technical Analysis / Mark Minervini principles',
    edgeWhy: 'Institutional buyers rarely chase extended breakouts; they accumulate on orderly, low-volume pullbacks to dynamic moving-average value zones.',
    bestRegime: 'Confirmed uptrends (HH/HL, EMA20 > EMA50 > SMA200, ADX > 22).',
    worstRegime: 'Distribution tops, sideways chop, or entering right before earnings.',
    rules: {
      entry: 'Stock in Stage 2 uptrend pulls back to touch/tag EMA(20) or EMA(50) on declining volume. Enter on bullish confirmation close breaking prior bar high.',
      stop: 'Below the pullback swing low (or 1.2× ATR below entry).',
      exit: 'Scale 50% at 2R (or prior swing high); trail remaining 50% under EMA(20) or higher lows.',
      sizing: 'Risk 0.5%–1.0% per trade; max 5 open positions (≤5% portfolio heat).'
    }
  },
  {
    id: 'volatility-squeeze-breakout',
    name: 'Bollinger Squeeze / VCP Breakout',
    category: 'Breakout / Momentum',
    market: 'Growth Stocks / Crypto / Futures',
    horizon: '3–30 days',
    difficulty: 'Intermediate',
    sweFit: 'Very Good (Scanner-Friendly)',
    stats: {
      winRate: 42, avgWinR: 2.50, avgLossR: 1.0,
      profitFactor: 1.62, expectancyR: 0.47,
      sharpe: '0.7 – 1.1', maxDD: '18% – 28%',
      probProfit100: 89, sampleNote: 'Mark Minervini VCP / John Bollinger Squeeze concept (moderate false-breakout rate)'
    },
    source: 'John Bollinger & Mark Minervini — Trade Like a Stock Market Wizard',
    edgeWhy: 'Volatility is cyclical: extreme contraction (tight bases, drying supply) precedes explosive directional expansion once sellers are exhausted.',
    bestRegime: 'Bull markets with expanding sector breadth & high relative strength leaders.',
    worstRegime: 'Bear markets and range-bound chop (frequent fakeouts / liquidity sweeps).',
    rules: {
      entry: 'Bollinger Bandwidth in bottom 20% of 6-month lookback (tight multi-week range). Buy breakout close above pivot resistance on RVOL ≥ 1.8×.',
      stop: 'Tightly below the last contraction low (usually 4%–8% max in equities).',
      exit: 'Partial at 2R–3R; trail rest using 10/20 EMA close.',
      sizing: '0.75%–1.0% risk per trade. Never chase >3% past the pivot.'
    }
  },
  {
    id: 'vwap-orb-intraday',
    name: 'Opening Range Breakout (ORB) + VWAP',
    category: 'Intraday Momentum',
    market: 'Index Futures / High-Beta Stocks',
    horizon: '15 min – 3 hrs (Intraday)',
    difficulty: 'Intermediate',
    sweFit: 'Low (Needs Market Open Focus)',
    stats: {
      winRate: 44, avgWinR: 1.90, avgLossR: 1.0,
      profitFactor: 1.42, expectancyR: 0.28,
      sharpe: '0.6 – 1.0', maxDD: '15% – 25%',
      probProfit100: 78, sampleNote: 'Net of realistic intraday slippage & commissions (sensitive to fees!)'
    },
    source: 'Toby Crabel — Day Trading with Short Term Price Patterns & Opening Range Breakout',
    edgeWhy: 'Overnight order imbalances resolve in the first 15–30 minutes. A clean directional break backed by VWAP alignment often attracts intraday momentum flows.',
    bestRegime: 'News/catalyst days, trend days, narrow prior-day range (NR7).',
    worstRegime: 'Mid-day low-volume holiday chop and mean-reverting range days.',
    rules: {
      entry: 'Mark high/low of first 15 or 30 minutes. Enter long on 5m close above OR High ONLY if price > VWAP and RVOL > 1.5×.',
      stop: 'Opposite side of opening range or VWAP invalidation (whichever fits R:R ≥ 1:2).',
      exit: 'Scale at 1.5R–2R; flatten 100% before market close (zero overnight gap risk).',
      sizing: '0.5% max risk per trade; strict -1.5R to -2R daily kill switch.'
    }
  },
  {
    id: 'pairs-stat-arb',
    name: 'Pairs Trading / Cointegration Stat-Arb',
    category: 'Quantitative / Market-Neutral',
    market: 'Correlated Equities / ETFs',
    horizon: '3–25 days',
    difficulty: 'Advanced (Quant)',
    sweFit: 'Excellent (Pure Python/Stats)',
    stats: {
      winRate: 62, avgWinR: 1.05, avgLossR: 1.0,
      profitFactor: 1.52, expectancyR: 0.27,
      sharpe: '1.0 – 1.6', maxDD: '8% – 15%',
      probProfit100: 94, sampleNote: 'Classic equity pairs (lower beta; returns compressed in modern markets after fees)'
    },
    source: 'Ernest Chan — Quantitative Trading / Gatev, Goetzmann & Rouwenhorst (2006)',
    edgeWhy: 'Two economically linked stocks (e.g., Visa/Mastercard, HDFC/ICICI) share common macro drivers. Temporary order-flow shocks push the spread z-score out before mean-reverting.',
    bestRegime: 'Stable sector relationships with low idiosyncratic M&A/fraud shocks.',
    worstRegime: 'Structural divergence (one company suffers permanent fundamental impairment — cointegration breaks!).',
    rules: {
      entry: 'Test rolling Engle-Granger/ADF cointegration (p < 0.05). Enter when spread z-score > +2.0 (short A, long hedge-ratio×B) or < −2.0.',
      stop: 'Hard stop at |z-score| ≥ 3.5–4.0 (structural breakdown kill switch).',
      exit: 'Close both legs when z-score reverts to 0.0 (or ±0.25).',
      sizing: 'Dollar-neutral or beta-neutral sizing; factor in borrow/shorting fees & 4-leg execution cost.'
    }
  },
  {
    id: 'options-iron-condor',
    name: '45-DTE Iron Condor (Short Volatility)',
    category: 'Options Income',
    market: 'Liquid Index Options (SPX/SPY/NIFTY)',
    horizon: '20–45 DTE',
    difficulty: 'Intermediate → Adv.',
    sweFit: 'Very Good (Mechanical Mgmt)',
    stats: {
      winRate: 78, avgWinR: 0.45, avgLossR: 1.0,
      profitFactor: 1.58, expectancyR: 0.13,
      sharpe: '0.7 – 1.2', maxDD: '15% – 30% (Tail Risk!)',
      probProfit100: 84, sampleNote: 'tastytrade 45 DTE ~16–20Δ short strikes managed at 50% max profit (IVR > 30)'
    },
    source: 'tastytrade / tastylive Empirical Options Research',
    edgeWhy: 'Captures the Variance Risk Premium (implied volatility overstates realized moves ~80%+ of the time) plus rapid Theta decay inside 45 DTE, with defined wings capping catastrophic loss.',
    bestRegime: 'High IV Rank (>30–50) inside range-bound or slowly drifting markets.',
    worstRegime: 'Sudden macro shocks, VIX explosions, or relentless one-way breakout trends.',
    rules: {
      entry: 'Enter at ~45 DTE when IVR > 30. Sell ~16–20Δ Put & Call; buy protective wings (defined max loss) targeting credit ≈ ⅓ of wing width.',
      stop: 'Close at 2× credit received OR roll/defend tested side; never risk >2%–3% of account per condor.',
      exit: 'GTC limit order to close at 50% of max credit received (or manage at 21 DTE to avoid Gamma spike).',
      sizing: 'Size by MAX LOSS (wing width − credit), NOT margin buying power!'
    }
  },
  {
    id: 'options-short-strangle',
    name: '45-DTE 16Δ Short Strangle',
    category: 'Options Income (Undefined Risk)',
    market: 'High-Liquidity Indices / ETFs',
    horizon: '20–45 DTE',
    difficulty: 'Advanced (Pro Risk)',
    sweFit: 'Moderate (Active Vol Mgmt)',
    stats: {
      winRate: 81, avgWinR: 0.42, avgLossR: 1.0,
      profitFactor: 1.72, expectancyR: 0.15,
      sharpe: '0.8 – 1.3', maxDD: '25% – 50%+ if oversized!',
      probProfit100: 86, sampleNote: 'tastytrade 45 DTE 16Δ (1σ) managed at 50% profit or 21 DTE; tail-risk sensitive'
    },
    source: 'tastytrade / Sheldon Natenberg — Option Volatility & Pricing',
    edgeWhy: 'Higher credit and wider breakevens than condors because you pay zero drag on protective wings—but requires serious capital buffer and strict sizing.',
    bestRegime: 'Elevated IV Rank (>40) in broad diversified indices (never single biotech/earnings stocks!).',
    worstRegime: 'Black-swan gap crashes (March 2020, Volmageddon Feb 2018).',
    rules: {
      entry: 'Sell ~16Δ Put + ~16Δ Call (~1σ) at 45 DTE with IVR > 40.',
      stop: 'Hard stop at 2× credit loss OR manage/exit at 21 DTE.',
      exit: 'Auto-close at 50% max profit (historically cuts holding time nearly in half while boosting realized win rate to ~75%–85%).',
      sizing: 'Keep total naked-option margin utilization under 25%–35% of account equity.'
    }
  },
  {
    id: 'options-bull-put-spread',
    name: 'Bull Put Credit Spread',
    category: 'Options Directional Income',
    market: 'Stocks / Indices',
    horizon: '21–45 DTE',
    difficulty: 'Intermediate',
    sweFit: 'Very Good',
    stats: {
      winRate: 72, avgWinR: 0.55, avgLossR: 1.0,
      profitFactor: 1.48, expectancyR: 0.12,
      sharpe: '0.6 – 1.1', maxDD: '16% – 28%',
      probProfit100: 80, sampleNote: 'Bullish-biased defined-risk spread selling ~25–30Δ put with long wing'
    },
    source: 'Lawrence McMillan — Options as a Strategic Investment / tastytrade',
    edgeWhy: 'Profitable if underlying goes UP, stays FLAT, or even drops slightly—combining bullish market drift with positive Theta & falling IV skew.',
    bestRegime: 'Post-pullback uptrend with elevated put IV (IVR > 30).',
    worstRegime: 'Sharp bear market breakdowns piercing short strike.',
    rules: {
      entry: 'Underlying above SMA(50)/support, IVR > 30. Sell 25–30Δ Put at 30–45 DTE; buy lower put wing for defined risk.',
      stop: 'Close if short strike breaches / loss reaches 2× credit received.',
      exit: 'Take profit at 50% max credit received or 21 DTE.',
      sizing: 'Max loss ≤ 1%–2% of account equity.'
    }
  },
  {
    id: 'options-debit-spread',
    name: 'Bull Call / Bear Put Debit Spread',
    category: 'Options Directional',
    market: 'Equities / Indices',
    horizon: '30–60 DTE',
    difficulty: 'Beginner → Int.',
    sweFit: 'Very Good',
    stats: {
      winRate: 48, avgWinR: 1.55, avgLossR: 1.0,
      profitFactor: 1.44, expectancyR: 0.22,
      sharpe: '0.6 – 1.0', maxDD: '18% – 30%',
      probProfit100: 76, sampleNote: 'Lower Vega & Theta drag than outright long calls/puts'
    },
    source: 'Sheldon Natenberg — Option Volatility & Pricing',
    edgeWhy: 'Selling a further OTM option funds the long option—dramatically cutting Theta decay and IV crush risk compared to buying naked calls/puts.',
    bestRegime: 'Low-to-moderate IV (IVR < 30) with clear directional thesis/breakout.',
    worstRegime: 'Wrong direction or stalled sideways market past expiration.',
    rules: {
      entry: '30–60 DTE. Buy ~55–65Δ ITM option, sell ~25–35Δ OTM option. Target debit ≤ 45%–50% of strike width.',
      stop: 'Hard exit if spread loses 50%–60% of debit paid or underlying breaks thesis level.',
      exit: 'Close at 70%–85% of max theoretical spread value (don’t chase last 10% into expiry pin risk).',
      sizing: 'Total debit paid = max loss ≤ 1%–1.5% of account equity.'
    }
  },
  {
    id: 'double-bottom-breakout',
    name: 'Classical Pattern Breakout + Retest',
    category: 'Chart Pattern / Price Action',
    market: 'Equities / FX / Crypto',
    horizon: '5–30 days',
    difficulty: 'Beginner → Int.',
    sweFit: 'Good (Hybrid Visual + Rules)',
    stats: {
      winRate: 52, avgWinR: 1.85, avgLossR: 1.0,
      profitFactor: 1.60, expectancyR: 0.48,
      sharpe: '0.7 – 1.1', maxDD: '16% – 26%',
      probProfit100: 87, sampleNote: 'Anchored to Bulkowski throwback rate (~55%!) — waiting for retest improves R:R'
    },
    source: 'Thomas Bulkowski — Encyclopedia of Chart Patterns',
    edgeWhy: 'Classic Double Bottoms / Ascending Triangles / H&S represent visible trapped positioning. Entering on the neckline retest avoids fakeout sweeps and improves Reward:Risk dramatically.',
    bestRegime: 'Aligned with higher-timeframe trend & RVOL expansion on breakout bar.',
    worstRegime: 'Mid-range patterns without volume confirmation.',
    rules: {
      entry: 'Wait for decisive close past neckline on ≥1.5× volume; enter either 50% on break or 100% on low-volume retest holding neckline.',
      stop: 'Just beneath retest swing low (tight invalidation).',
      exit: 'Measured pattern height target (scale 50% at 2R, rest at measured move).',
      sizing: 'Risk 0.5%–1.0% per trade.'
    }
  }
];
