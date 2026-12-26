// Deep Textbook Curriculum — Part 1 (Modules M0–M4)
// Part 2 (M5–M9) lives in data/curriculumAdvanced.js and appends onto window.TA_CURRICULUM.
window.TA_CURRICULUM = [
  {
    id: 'm0-microstructure',
    code: 'M0',
    title: 'Stock Market Basics & Microstructure',
    level: 'Beginner',
    duration: '75 min',
    icon: '🏛',
    summary: 'Complete ground-zero foundation: equity shares, primary vs secondary markets, corporate actions, order books, bid-ask spreads, slippage, order types, circuit breakers, settlement (T+1), short selling & real Indian NSE vs US trading costs.',
    sources: ['Larry Harris — Trading and Exchanges', 'Karthik Rangappa — Zerodha Varsity', 'Investopedia — Market Microstructure'],
    quickChecks: [
      { q: 'Why does a stock splitting 10:1 (price ₹2,000 → ₹200) NOT make the company "10× cheaper"?', a: 'Shares outstanding multiply by 10× while EPS and book value per share divide by 10×. Market cap and P/E valuation remain identical — only liquidity/affordability per share changes!' },
      { q: 'Why can a stock still jump +2% even though every single trade has 1 buyer and 1 seller?', a: 'Aggressive buyers consume resting Ask levels (draining supply) until trades match at higher prices. Price moves from urgency/aggression, not buyer headcount.' },
      { q: 'What is the hidden trap of a Stop-Limit order during an earnings gap down?', a: 'If price gaps BELOW your limit floor, the stop triggers into a resting unfilled limit order — leaving you trapped as the stock plunges further!' },
      { q: 'Why does T+1 settlement matter if you trade from a cash account vs a margin account?', a: 'In cash accounts you can only reuse unsettled proceeds carefully (free-riding rules). Margin accounts let you borrow — amplifying gains, interest drag, AND forced liquidation risk!' }
    ],
    sections: [
      {
        heading: '1. Equity Fundamentals: Shares, Market Cap & Corporate Actions',
        html: `
          <p>Before reading a single chart, understand what you actually own. A <strong>share (equity)</strong> represents fractional ownership in a business's future cash flows and net assets.</p>
          <ul>
            <li><strong>Primary vs. Secondary Market:</strong> Companies raise capital once in the <em>Primary Market</em> (IPO / FPO). Everything traders touch daily (NSE, BSE, NYSE, NASDAQ) is the <em>Secondary Market</em> where investors swap existing shares with each other.</li>
            <li><strong>Market Cap &amp; Float:</strong> <code>Market Cap = Share Price × Total Shares</code> (Large/Mid/Small cap). <strong>Free Float</strong> = shares actually available to trade (excludes promoter/insider lock-ins). Low-float stocks swing violently!</li>
            <li><strong>Key Corporate Actions:</strong>
              <ul>
                <li><strong>Dividend:</strong> Cash payout from profits. On the <em>ex-dividend date</em>, stock price normally drops by ~dividend amount (not free money!).</li>
                <li><strong>Stock Split (e.g., 1:5):</strong> Divides share price by 5 and multiplies share count by 5. Valuation unchanged.</li>
                <li><strong>Bonus Issue (e.g., 1:1):</strong> Free shares issued from reserves; price halves immediately.</li>
                <li><strong>Buyback:</strong> Company repurchases its own shares — shrinks share count and lifts EPS (bullish when bought below intrinsic value).</li>
                <li><strong>Rights Issue:</strong> Existing shareholders offered discounted new shares (dilutive if ignored).</li>
              </ul>
            </li>
            <li><strong>Price Circuits / Circuit Breakers:</strong> Exchanges halt trading on extreme drops/spikes (e.g., NSE 5%/10%/20% stock bands, NIFTY 10%/15%/20% index halts; NYSE Level 1/2/3 at −7%/−13%/−20%) to prevent panic cascades. <em>Trap:</em> stocks locked at Lower Circuit have zero buyers — your stop-loss cannot fill!</li>
          </ul>
        `
      },
      {
        heading: '2. Double-Auction Order Book & Matching Engine',
        html: `
          <p>Every electronic exchange runs a <strong>Central Limit Order Book (CLOB)</strong> sorted by <em>Price–Time Priority</em> (best price fills first; ties go to earliest timestamp):</p>
          <ul>
            <li><strong>Bids:</strong> Passive buyers waiting below LTP. Highest bid = <em>Best Bid</em>.</li>
            <li><strong>Asks / Offers:</strong> Passive sellers waiting above LTP. Lowest ask = <em>Best Ask</em>.</li>
            <li><strong>Bid–Ask Spread:</strong> <code>Best Ask − Best Bid</code>. Liquid futures/ETFs = 1–5 bps; illiquid stock options/small-caps = 50–300+ bps!</li>
            <li><strong>Mid vs. LTP:</strong> In thin options, Last Traded Price (LTP) can be minutes stale. Always quote Limit orders near <strong>Mid</strong> — never blindly trust LTP.</li>
            <li><strong>Hidden / Iceberg Orders:</strong> Institutions slice giant 100,000-share orders into tiny visible 500-share chunks so traders don't front-run their size.</li>
          </ul>
          <div class="callout callout-swe"><strong>Engineering Analogy</strong>Think of an exchange as a deterministic low-latency priority queue. Limit orders are <em>passive producers</em> adding liquidity; market orders are <em>blocking consumers</em> draining depth levels (creating slippage).</div>
        `
      },
      {
        heading: '3. Order Types, Execution & Gap Failure Modes',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Order Type</th><th>Behavior</th><th>Best Used For</th><th>Hidden Failure Mode</th></tr></thead>
            <tbody>
              <tr><td><strong>Market</strong></td><td>Fills immediately against resting quotes</td><td>Emergency exits, ultra-liquid ETFs/futures</td><td>Severe slippage in wide spreads, opens, news, options</td></tr>
              <tr><td><strong>Limit</strong></td><td>Fills at your price or better</td><td>Entries, targets, ALL options orders</td><td>Non-fill risk: misses by 1 tick and runs away</td></tr>
              <tr><td><strong>Stop (SL-M)</strong></td><td>Turns into Market order once triggered</td><td>Liquid cash/futures hard stops</td><td>Fills far worse during gaps &amp; flash crashes</td></tr>
              <tr><td><strong>Stop-Limit (SL)</strong></td><td>Turns into Limit order once triggered</td><td>Preventing wild spike fills</td><td><strong>Skipped stop:</strong> gap below limit traps you!</td></tr>
              <tr><td><strong>Bracket / OCO</strong></td><td>Links Stop + Target (One-Cancels-Other)</td><td>Mechanical emotion-free execution</td><td>Partial fills need order-state monitoring</td></tr>
              <tr><td><strong>IOC / FOK</strong></td><td>Immediate-or-Cancel / Fill-or-Kill</td><td>Algo execution avoiding stale queues</td><td>Partial or zero fills in thin depth</td></tr>
            </tbody>
          </table></div>
          {{visual:orderTypeGapSVG}}
        `
      },
      {
        heading: '4. Short Selling, Settlement, Margin & Real Friction (India vs US)',
        html: `
          <ul>
            <li><strong>Short Selling:</strong> Borrow shares → sell high → buy back lower → return shares. <em>Asymmetric risk:</em> max gain is 100% (stock hits 0), max loss is <strong>theoretically unlimited</strong> (short squeezes like GME!). In India, retail cash shorting is intraday-only unless using SLB or Futures/Options.</li>
            <li><strong>Settlement:</strong> Both India (NSE/BSE) and the US operate on <strong>T+1 settlement</strong> (cash &amp; shares officially settle 1 business day after trade date).</li>
            <li><strong>Margin / MTF:</strong> Borrowing from your broker multiplies BOTH return AND drawdown. 5× leverage turns a −20% drop into a <strong>−100% total wipeout</strong>!</li>
          </ul>
          <div class="table-wrap"><table>
            <thead><tr><th>Friction Layer</th><th>Indian Equity (NSE Typical)</th><th>US Equity (Typical)</th><th>Why Pros Track It</th></tr></thead>
            <tbody>
              <tr><td><strong>Brokerage</strong></td><td>₹0 delivery / ₹20 or 0.03% intraday</td><td>$0 retail commission (PFOF/spreads)</td><td>Fixed fees crush tiny position sizes</td></tr>
              <tr><td><strong>Statutory Tax</strong></td><td>STT (0.1% delivery, 0.025% intraday sell, 0.1%+ options sell)</td><td>SEC &amp; FINRA tiny sell-side fees</td><td>Unavoidable drag on high turnover</td></tr>
              <tr><td><strong>Exchange / GST / Stamp</strong></td><td>GST 18% on brokerage/txn + Stamp duty</td><td>Margin interest / short borrow fees</td><td>Adds up silently over 100s of trades</td></tr>
              <tr><td><strong>Half-Spread + Slippage</strong></td><td>0.02%–0.15% cash; 0.5%–3%+ thin options</td><td>0.01%–0.10% liquid; wide in earnings</td><td>Usually the <strong>BIGGEST</strong> hidden cost!</td></tr>
            </tbody>
          </table></div>
          {{visual:liquidityUShapeSVG}}
        `
      }
    ]
  },
  {
    id: 'm1-trading-types',
    code: 'M1',
    title: 'Market Participants, Asset Classes & Trading Styles',
    level: 'Beginner',
    duration: '60 min',
    icon: '🧭',
    summary: 'Who actually moves prices (FIIs, DIIs, market makers, HFTs, hedge funds, retail), complete asset class comparison (Equities, ETFs, Bonds, FX, Commodities, Crypto), return-driver edges & equity-curve shapes.',
    sources: ['Jack Schwager — Market Wizards', 'Ernest Chan — Quantitative Trading', 'Adam Grimes — Art & Science of Technical Analysis'],
    quickChecks: [
      { q: 'Why do Market Makers usually NOT care whether a stock goes up or down?', a: 'They profit from capturing the Bid-Ask spread thousands of times while continuously hedging net directional inventory (Delta-neutral).' },
      { q: 'What is a Crypto Perpetual Futures "Funding Rate"?', a: 'A periodic payment between longs and shorts anchoring the perpetual contract price to spot. Positive funding means longs pay shorts (crowded bullish positioning).' },
      { q: 'Name the 4 true sources of trading edge.', a: 'Risk premia (paid for pain/tail risk), behavioral biases (panic/herding), institutional/structural constraints (rebalancing/forced selling), and speed/modeling edge.' }
    ],
    sections: [
      {
        heading: '1. Who Is On The Other Side? (The Market Ecosystem)',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Participant</th><th>Capital / Horizon</th><th>What Drives Their Orders</th><th>How Pros Read Them</th></tr></thead>
            <tbody>
              <tr><td><strong>Retail Traders</strong></td><td>Small · Days–Years</td><td>Narratives, fear/greed, tips</td><td>Late FOMO peaks &amp; panic bottoms provide liquidity</td></tr>
              <tr><td><strong>Mutual Funds / DIIs / Pensions</strong></td><td>Huge · Months–Years</td><td>SIP inflows, mandates, benchmarks</td><td>Steady bid support &amp; slow multi-week accumulation</td></tr>
              <tr><td><strong>FIIs / Foreign Inst.</strong></td><td>Massive · Weeks–Years</td><td>Global USD/yields, macro allocation</td><td>Major trend drivers in EM markets (e.g., NIFTY)</td></tr>
              <tr><td><strong>Hedge Funds / CTAs</strong></td><td>Large · Hours–Months</td><td>Trend following, stat-arb, macro</td><td>Fuel momentum breakouts &amp; volatility regimes</td></tr>
              <tr><td><strong>Market Makers / Dealers</strong></td><td>Huge · Milliseconds</td><td>Spread capture, Gamma/Delta hedging</td><td>Pin prices near big option OI strikes near expiry</td></tr>
              <tr><td><strong>Central Banks (Fed/RBI)</strong></td><td>Unlimited · Years</td><td>Inflation &amp; employment mandates</td><td><strong>Dominate macro liquidity!</strong> ("Don't fight the Fed")</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '2. Complete Asset Class Comparison',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Asset Class</th><th>Trading Hours</th><th>Primary Drivers</th><th>Key Risk / Nuance</th></tr></thead>
            <tbody>
              <tr><td><strong>Cash Equities &amp; ETFs</strong></td><td>~6.5 hrs/day (Mon–Fri)</td><td>Earnings, multiples, liquidity</td><td>Overnight gap risk; ETFs carry expense ratio/tracking error</td></tr>
              <tr><td><strong>Bonds / Treasuries</strong></td><td>Institutional / ETF</td><td>Interest rates, inflation, credit</td><td>Bond prices move <strong>INVERSELY</strong> to yields!</td></tr>
              <tr><td><strong>Futures</strong></td><td>Near 24/5 (CME) / 6.5h NSE</td><td>Spot + cost of carry</td><td>Linear leverage, MTM daily cash settlement, expiry rolls</td></tr>
              <tr><td><strong>Options</strong></td><td>Exchange hours</td><td>Spot + Time + Implied Vol</td><td>Nonlinear Greeks, IV crush, Theta decay</td></tr>
              <tr><td><strong>Forex (FX)</strong></td><td>24/5 global OTC</td><td>Rate differentials (Carry), macro</td><td>Broker spread markups, extreme leverage traps</td></tr>
              <tr><td><strong>Commodities</strong></td><td>Extended global</td><td>Physical supply/demand, USD, geopolitics</td><td>Limit moves, violent weather/OPEC shocks</td></tr>
              <tr><td><strong>Crypto &amp; Perps</strong></td><td>24/7</td><td>Liquidity, narratives, leverage flows</td><td>High vol, exchange counterparty risk, funding-rate drain</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '3. Trading Styles, Edge Archetypes & Equity Curve Shapes',
        html: `
          {{visual:equityShapesCompareSVG}}
          <ul>
            <li><strong>Scalping (sec–min):</strong> Order-flow imbalances. Extreme fee sensitivity; worst match for full-time SWE.</li>
            <li><strong>Day Trading (min–hrs):</strong> Flat by close (no gap risk). High focus &amp; discipline required.</li>
            <li><strong>Swing Trading (2–25 days):</strong> Pullbacks, breakouts, mean reversion. 20–30 min EOD — <strong>ideal starter track</strong>.</li>
            <li><strong>Systematic / Trend Following (wks–mos):</strong> Code-driven rules across uncorrelated markets. Highest SWE leverage.</li>
            <li><strong>Event-Driven / PEAD:</strong> Trading earnings surprises, index inclusions, spin-offs, or M&amp;A spreads.</li>
            <li><strong>Volatility / Options Income:</strong> Harvesting Variance Risk Premium (IV &gt; RV) with strict tail protection.</li>
          </ul>
          <div class="callout callout-tip"><strong>The Golden Counterparty Check</strong>Before trusting ANY strategy, answer: <em>"Who is forced or willing to take the losing side of my trade?"</em> If you can't answer clearly, you may be the counterparty!</div>
        `
      }
    ]
  },
  {
    id: 'm2-risk-math',
    code: 'M2',
    title: 'Risk Math, Stop-Losses & Portfolio Construction',
    level: 'Core',
    duration: '75 min',
    icon: '🛡',
    summary: 'Complete risk engineering: R-multiples, Expectancy, Sharpe/Sortino/Calmar/SQN ratios, Fat Tails vs Normal Bell Curves, Stop-Loss engineering & trailing methods, Scaling/Pyramiding, Drawdown asymmetry, Kelly Criterion & Correlation Heat.',
    sources: ['Edward Thorp — A Man for All Markets', 'Van Tharp — Trade Your Way to Financial Freedom', 'Nassim Taleb — Fooled by Randomness'],
    quickChecks: [
      { q: 'Why does Sharpe Ratio unfairly penalize Trend Following compared to Sortino Ratio?', a: 'Sharpe penalizes ALL volatility — including massive +10R upside wins! Sortino only divides excess return by DOWNSIDE volatility.' },
      { q: 'Why is "Averaging Down" on a losing trade mathematically dangerous?', a: 'You allocate your LARGEST capital to your worst-performing ideas — turning a normal -1R mistake into a catastrophic -6R or -10R account-ender!' },
      { q: 'What is the difference between a Structural Stop and an ATR Stop?', a: 'A Structural Stop sits where your thesis is invalidated (e.g., below swing low). An ATR Stop adapts to normal market noise (e.g., 1.5–2× ATR) so routine chop doesn’t shake you out.' }
    ],
    sections: [
      {
        heading: '1. Expectancy, R-Multiples & The Pro Performance Dashboard',
        html: `
          <div class="formula-box">Expectancy (R)  = (Win% × Avg Win R) − (Loss% × Avg Loss R)
Profit Factor   = Gross Profits ÷ Gross Losses      [>1.5 Good · >2.0 Strong]
Sharpe Ratio    = (Return − RiskFree) ÷ StdDev      [>1.0 Good · >1.5 Great]
Sortino Ratio   = (Return − RiskFree) ÷ DownsideDev [Ignores upside spikes!]
Calmar Ratio    = Annualized CAGR ÷ Max Drawdown    [Measures pain efficiency]
SQN (Van Tharp) = √N × (Mean R ÷ StdDev R)          [>2.0 Good · >3.0 Superb]</div>
          <div class="table-wrap"><table>
            <thead><tr><th>Archetype</th><th>Win%</th><th>Avg Win</th><th>Avg Loss</th><th>Expectancy</th><th>Note</th></tr></thead>
            <tbody>
              <tr><td><strong>Trend Follower</strong></td><td class="mono">35%</td><td class="mono text-bull">+3.5R</td><td class="mono text-bear">-1.0R</td><td class="mono text-bull"><strong>+0.575R</strong></td><td>Survives on rare big trends</td></tr>
              <tr><td><strong>Balanced Swing</strong></td><td class="mono">50%</td><td class="mono text-bull">+2.0R</td><td class="mono text-bear">-1.0R</td><td class="mono text-bull"><strong>+0.500R</strong></td><td>Smooth R:R balance</td></tr>
              <tr><td><strong>High-WR Trap</strong></td><td class="mono">80%</td><td class="mono">+0.2R</td><td class="mono text-bear">-1.0R</td><td class="mono text-bear"><strong>-0.040R</strong></td><td>Negative edge hidden by WR!</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '2. Fat Tails & Why Gaussian Risk Models Fail',
        html: `
          <p>Textbooks assume daily returns follow a tidy normal bell curve. Real financial markets exhibit <strong>fat tails (leptokurtosis)</strong> and <strong>negative skew</strong> — meaning "once-in-a-century" 5σ crashes happen roughly every 4–7 years (1987, 2000, 2008, 2020, Volmageddon)!</p>
          {{visual:fatTailsSVG}}
          <div class="callout callout-danger"><strong>Survival Rule</strong>Size positions to survive a <strong>−15% overnight index shock or 10 consecutive stops</strong> — never assume normal volatility will stay calm forever.</div>
        `
      },
      {
        heading: '3. Stop-Loss Engineering, Trailing Exits & Pyramiding',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Stop / Exit Type</th><th>Exact Mechanism</th><th>Best Used For</th></tr></thead>
            <tbody>
              <tr><td><strong>Structural Stop</strong></td><td>Below swing low / above swing high / base pivot</td><td>Discretionary price action &amp; chart patterns</td></tr>
              <tr><td><strong>ATR Volatility Stop</strong></td><td><code>Entry − (1.5 to 2.5 × ATR 14)</code></td><td>Systematic swing &amp; Turtle trend systems</td></tr>
              <tr><td><strong>Time Stop</strong></td><td>Exit after N bars if trade goes nowhere</td><td>Freeing dead capital &amp; mean reversion</td></tr>
              <tr><td><strong>Chandelier Trail</strong></td><td><code>Highest High(22) − 3 × ATR(22)</code></td><td>Riding monster trends without guessing tops</td></tr>
              <tr><td><strong>EMA Close Trail</strong></td><td>Exit on daily close below EMA(10) or EMA(20)</td><td>Growth momentum leaders (Minervini/Qullamaggie)</td></tr>
            </tbody>
          </table></div>
          <ul>
            <li><strong>Pyramiding (Scaling INTO Winners):</strong> Add smaller units (e.g., 100% → +50% → +25%) <em>only</em> after price moves favorably and stops trail up to reduce total risk.</li>
            <li><strong>Averaging Down (Anti-Pattern):</strong> Adding to a loser without a predefined mean-reversion model is the #1 cause of retail account blowups.</li>
          </ul>
        `
      },
      {
        heading: '4. Drawdown Asymmetry, Position Sizing & Kelly Criterion',
        html: `
          <div class="formula-box">Required Gain  = Drawdown% ÷ (1 − Drawdown%)   [-50% → +100% | -80% → +400%]
Position Size  = floor( (Equity × Risk%) ÷ |Entry − Stop| )
Full Kelly f*  = W − (1 − W) / R               [Always use ≤ ¼ Kelly!]</div>
          <p class="small muted">Adjust Win%, Payoff R, and Correlation in the interactive curves below!</p>
        `
      }
    ]
  },
  {
    id: 'm3-price-action',
    code: 'M3',
    title: 'Price Action, Dow Theory, Wyckoff & Market Structure',
    level: 'Core',
    duration: '75 min',
    icon: '📈',
    summary: 'Complete graph-reading textbook: Candlestick auctions, Dow Theory 6 tenets, Wyckoff Accumulation/Distribution cycle (Springs & UTADs), HH/HL/BOS/CHoCH, Liquidity Sweeps, Polarity Flips, 4 Gap Types, Volume Profile (POC/VAH/VAL) & Multi-Timeframe Confluence.',
    sources: ['John Murphy — Technical Analysis', 'Richard Wyckoff — Method of Trading', 'Adam Grimes — Art & Science of TA', 'Thomas Bulkowski — Chart Patterns'],
    quickChecks: [
      { q: 'What is a Wyckoff "Spring" and why do pros love it?', a: 'A deliberate fake breakdown below the Accumulation trading range low that shakes out weak stops, followed by a fast high-volume reclaim back inside — signaling smart-money absorption right before Markup!' },
      { q: 'Which price gap is MOST likely to fill quickly vs NOT fill for months?', a: 'Common Gaps inside choppy ranges fill quickly. Breakaway Gaps launching out of multi-week bases on 3× volume rarely fill quickly and often mark the start of a major trend.' },
      { q: 'What is the Point of Control (POC) in Volume Profile?', a: 'The exact PRICE LEVEL (horizontal axis!) where the most total volume traded during a period — acts as the market’s fairest-value magnet.' }
    ],
    sections: [
      {
        heading: '1. Dow Theory (The Grandfather of Modern Chart Reading)',
        html: `
          <ol>
            <li><strong>Price Discounts Everything:</strong> All known news, earnings, and fears are reflected instantaneously in price.</li>
            <li><strong>Three Market Trends:</strong> Primary (years), Secondary (weeks–months pullback), Minor (days noise).</li>
            <li><strong>Three Phases of Primary Trends:</strong> Accumulation (smart money buys quietly) → Public Participation (trend followers/media pile in) → Distribution (excess euphoria / smart money sells).</li>
            <li><strong>Indices Must Confirm Each Other:</strong> Healthy rallies see broad sector confirmation (e.g., NIFTY + Bank NIFTY + Midcap breadth; Industrials + Transports).</li>
            <li><strong>Volume Confirms Trend:</strong> Volume should expand in the trend direction and contract on pullbacks.</li>
            <li><strong>Trend Persists Until Proven Reversed:</strong> Don’t guess tops — wait for actual HH/HL structural breakdown (<code>CHoCH</code>).</li>
          </ol>
        `
      },
      {
        heading: '2. The Wyckoff Market Cycle (Accumulation → Markup → Distribution → Markdown)',
        html: `
          <p>Developed in the 1930s by Richard Wyckoff, this visual map explains how large institutions ("Composite Man") build and unwind massive positions without spiking price against themselves:</p>
          {{visual:wyckoffCycleSVG}}
          <ul>
            <li><strong>Spring (Shakeout):</strong> Brief wick/close below Accumulation support sweeping retail stops before rapid reclaim.</li>
            <li><strong>UTAD (Upthrust After Distribution):</strong> Fake breakout above Distribution resistance trapping euphoria buyers before violent Markdown.</li>
            <li><strong>Effort vs. Result Law:</strong> Giant volume with tiny candle progress (churning) signals hidden absorption or distribution walls!</li>
          </ul>
        `
      },
      {
        heading: '3. Market Structure (HH / HL / BOS / CHoCH) & Liquidity Sweeps',
        html: `
          {{visual:marketStructureSVG}}
          {{visual:liquiditySweepSVG}}
        `
      },
      {
        heading: '4. The 4 Classic Price Gaps & Volume Profile',
        html: `
          {{visual:gapTypesSVG}}
          <ul>
            <li><strong>Volume Profile (Horizontal Volume by Price):</strong> Unlike vertical time-based volume bars, Volume Profile reveals <em>where</em> big players actually transacted:
              <ul>
                <li><strong>POC (Point of Control):</strong> Single highest-volume price (fair-value magnet).</li>
                <li><strong>Value Area (VAH / VAL):</strong> Price band containing ~70% of traded volume.</li>
                <li><strong>Low-Volume Nodes (LVN):</strong> Air pockets where price slices rapidly because few orders rest there.</li>
              </ul>
            </li>
            <li><strong>Fair Value Gaps (FVG) &amp; Order Blocks (Objective View):</strong> Institutional slang for rapid 3-bar displacement imbalances (FVGs) and the last opposing consolidation candle before a sharp break (Order Block). They behave essentially like <em>supply/demand polarity zones</em> — only trade them with HTF context and defined R:R, never blindly!</li>
          </ul>
        `
      }
    ]
  },
  {
    id: 'm4-indicators',
    code: 'M4',
    title: 'Technical Indicators, Divergences & Fibonacci',
    level: 'Intermediate',
    duration: '60 min',
    icon: '📊',
    summary: 'Deep math, signals, parameter choices, and failure modes of EVERY major indicator: SMA/EMA/HMA, RSI(14/2), MACD, Regular vs Hidden Divergences, Bollinger Bands vs Keltner Channels, ATR, ADX/+DI/−DI, Stochastic, OBV/MFI, Supertrend, Pivot Points, Anchored VWAP & Fibonacci.',
    sources: ['J. Welles Wilder — New Concepts in Technical Trading Systems', 'John Bollinger — Bollinger on Bollinger Bands', 'Constance Brown — Technical Analysis for the Trading Professional'],
    quickChecks: [
      { q: 'What is the difference between REGULAR Bullish Divergence and HIDDEN Bullish Divergence?', a: 'Regular Bullish Div = Price Lower Low + RSI Higher Low (signals potential REVERSAL at downtrend exhaustion). Hidden Bullish Div = Price Higher Low + RSI Lower Low (signals uptrend CONTINUATION pullback reset!).' },
      { q: 'How does the TTM Squeeze combine Bollinger Bands and Keltner Channels?', a: 'When Bollinger Bands (StdDev-based) squeeze INSIDE Keltner Channels (ATR-based), volatility has compressed to extreme lows — firing a high-energy expansion alert once BB pops outside.' },
      { q: 'Why do Fibonacci retracements (38.2%, 50%, 61.8%) sometimes work?', a: 'Mostly self-fulfilling clustering & alignment with normal pullback depth — they have NO magical golden-ratio law! Always combine Fib levels with actual horizontal S/R or VWAP.' }
    ],
    sections: [
      {
        heading: '1. Orthogonal Indicator Stack (Stop Stacking Redundancy)',
        html: `{{visual:redundancyDiagramSVG}}`
      },
      {
        heading: '2. Complete Indicator Reference & Failure Modes',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Indicator</th><th>Category / Params</th><th>Core Signal</th><th>Exact Failure Mode</th></tr></thead>
            <tbody>
              <tr><td><strong>SMA / EMA / HMA</strong></td><td>Trend (20/50/200)</td><td>EMA reacts faster; 200 SMA = macro bull/bear filter</td><td>Lagging whipsaws in flat chop (ADX &lt; 20)</td></tr>
              <tr><td><strong>RSI(14) &amp; RSI(2)</strong></td><td>Momentum / Mean Rev</td><td>14: divergences &amp; 40–80 bull zone; 2: panic dips</td><td>Shorting RSI &gt; 70 in strong bull trends blows up</td></tr>
              <tr><td><strong>MACD (12,26,9)</strong></td><td>Trend Momentum</td><td>EMA diff + histogram slope &amp; divergence</td><td>Crossovers lag severely — enter near exhaustion</td></tr>
              <tr><td><strong>Bollinger / Keltner</strong></td><td>Volatility (20,2σ)</td><td>BB inside KC = "TTM Squeeze" energy coil</td><td>Fading "band walks" during real breakouts</td></tr>
              <tr><td><strong>ATR(14)</strong></td><td>Volatility Sizing</td><td>Noise-aware stops (1.5–2× ATR) &amp; unit sizing</td><td>Zero directional information</td></tr>
              <tr><td><strong>ADX / +DI / −DI</strong></td><td>Regime Strength</td><td>ADX &lt; 20 range; &gt; 25 trend; DI+/DI− give direction</td><td>ADX alone is non-directional (45 = crash OR rally)</td></tr>
              <tr><td><strong>Stochastic (14,3,3)</strong></td><td>Range Oscillator</td><td>Close position within H–L range (mean reversion)</td><td>Pins near 90–100 during runaway trends</td></tr>
              <tr><td><strong>OBV / MFI</strong></td><td>Volume Flow</td><td>Cumulative vol flow / volume-weighted RSI</td><td>Block prints &amp; rebalancing distort raw volume</td></tr>
              <tr><td><strong>Supertrend (10,3)</strong></td><td>ATR Trailing Trend</td><td>Clean trailing stop &amp; trend flip (popular in NSE)</td><td>Repeated stop-outs in narrow sideways chop</td></tr>
              <tr><td><strong>Anchored VWAP</strong></td><td>Institutional Cost</td><td>VWAP anchored to Earnings, IPO, or Swing Low</td><td>Meaningless if anchored to random arbitrary bar</td></tr>
              <tr><td><strong>Ichimoku Cloud</strong></td><td>All-in-One Trend</td><td>Kumo cloud = dynamic S/R; Tenkan/Kijun crosses</td><td>Visually cluttered; heavy lag inside wide ranges</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '3. Regular vs. Hidden Divergences & Fibonacci Honesty',
        html: `
          {{visual:divergenceSVG}}
          <ul>
            <li><strong>Hidden Bullish Divergence (Continuation!):</strong> Price prints a <strong>Higher Low</strong> while RSI resets to a <strong>Lower Low</strong> — momentum cooled off without breaking price structure (great pullback buy in strong uptrends!).</li>
            <li><strong>Fibonacci Retracements (38.2% · 50% · 61.8%):</strong> Measure normal pullback depth of an impulse leg. Statistically strongest <em>only</em> when a Fib level lines up with prior horizontal Support/Resistance, EMA 50, or Anchored VWAP (confluence cluster).</li>
            <li><strong>Standard Pivot Points:</strong> Pre-computed intraday levels from prior day H/L/C (<code>P = (H+L+C)/3</code>) — widely watched by intraday traders in index futures.</li>
          </ul>
        `
      }
    ]
  }
];
