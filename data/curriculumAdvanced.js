// Deep Textbook Curriculum — Part 2 (Modules M5–M9)
// Appends cleanly onto window.TA_CURRICULUM (loaded right after data/curriculum.js).
window.TA_CURRICULUM = window.TA_CURRICULUM.concat([
  {
    id: 'm5-fundamentals-macro',
    code: 'M5',
    title: 'Fundamental Analysis, Earnings & Macro Economics',
    level: 'Intermediate',
    duration: '65 min',
    icon: '🌍',
    summary: 'What drives multi-month bull & bear markets: Income/Balance/Cash-Flow statements, valuation multiples (P/E, PEG, P/B, EV/EBITDA, ROE/ROCE), earnings surprises & PEAD, Fed/RBI rates, inflation, yield curve, USD/DXY, crude oil & business-cycle sector rotation.',
    sources: ['William O’Neil — How to Make Money in Stocks', 'Aswath Damodaran — Investment Valuation', 'Ray Dalio — Principles for Navigating Big Debt Crises'],
    quickChecks: [
      { q: 'Why can a stock with a tiny P/E ratio of 5× STILL be a terrible "value trap"?', a: 'Low P/E often reflects shrinking earnings, heavy debt, commodity cycle peak earnings, or governance risk — price drops faster than earnings decline!' },
      { q: 'What happens to equity valuations (especially long-duration Tech/Growth) when Central Bank interest rates & 10Y yields surge?', a: 'Discount rates rise, reducing the present value of distant future cash flows — compressing P/E multiples violently (like in 2022)!' },
      { q: 'Why do equity markets often bottom DURING ugly economic recessions?', a: 'Markets are forward-looking (~6–9 months ahead). Stocks price in the worst early and turn up as soon as news stops getting worse ("rate of change" improves).' }
    ],
    sections: [
      {
        heading: '1. Financial Statements & Quality Metrics (What Real Investors Check)',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Statement / Metric</th><th>Formula / Meaning</th><th>Green Flag</th><th>Red Flag</th></tr></thead>
            <tbody>
              <tr><td><strong>Revenue &amp; EPS Growth</strong></td><td>YoY / QoQ sales &amp; profit per share growth</td><td>Accelerating +20%–25%+ YoY</td><td>Decelerating growth or one-time gains</td></tr>
              <tr><td><strong>Free Cash Flow (FCF)</strong></td><td><code>Operating Cash Flow − CapEx</code></td><td>FCF ≈ Net Income (real cash!)</td><td>High profits but negative cash flow</td></tr>
              <tr><td><strong>ROE / ROCE</strong></td><td>Return on Equity / Capital Employed</td><td>Consistent &gt; 15%–20%</td><td>High ROE caused only by massive debt</td></tr>
              <tr><td><strong>Debt / Equity</strong></td><td>Financial leverage / balance sheet risk</td><td>Low (&lt; 0.5 for non-banks)</td><td>Rising debt while rates are high</td></tr>
              <tr><td><strong>P/E &amp; Forward P/E</strong></td><td><code>Price ÷ EPS</code></td><td>Reasonable vs growth &amp; peers</td><td>Blindly buying "cheap" low P/E cyclicals</td></tr>
              <tr><td><strong>PEG Ratio</strong></td><td><code>P/E ÷ EPS Growth Rate%</code></td><td>&lt; 1.0–1.5 (GARP)</td><td>&gt; 3.0 priced for absolute perfection</td></tr>
              <tr><td><strong>EV / EBITDA</strong></td><td>Enterprise Value incl. debt ÷ operating profit</td><td>Clean cross-debt comparison</td><td>Ignoring CapEx-heavy depreciation</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '2. Earnings Season & PEAD (Post-Earnings Announcement Drift)',
        html: `
          <ul>
            <li><strong>Expectations Beat Headlines:</strong> A stock can report "+30% profit growth" and crash −10% if Wall Street expected +40% or management cuts <em>forward guidance</em>!</li>
            <li><strong>PEAD (Documented Academic Anomaly):</strong> Stocks delivering massive positive earnings + revenue surprises on high volume (<em>episodic pivots</em>) tend to drift upward for weeks/months as analysts and funds slowly reprice models.</li>
            <li><strong>Trading Rule:</strong> Unless you specifically model earnings volatility, <strong>never gamble swing positions blindly into an earnings report</strong> — overnight ±15% gaps defeat every stop-loss!</li>
          </ul>
        `
      },
      {
        heading: '3. Macroeconomic Liquidity & Business-Cycle Sector Rotation',
        html: `
          {{visual:sectorCycleSVG}}
          <ul>
            <li><strong>Interest Rates (Fed / RBI) &amp; Liquidity:</strong> Cheap money fuels risk assets; tightening drains multiples. Watch the <strong>10Y Government Bond Yield</strong> daily!</li>
            <li><strong>Yield Curve (10Y − 2Y Spread):</strong> Normally upward sloping. When 2Y &gt; 10Y (<em>inverted</em>), short-term rates choke credit — historically preceded major slowdowns.</li>
            <li><strong>USD Index (DXY) &amp; Crude Oil:</strong> A surging USD pressures Emerging Markets (FII outflows from India/EM) and commodities. High crude oil acts as a tax/inflation shock for oil-importing economies like India!</li>
            <li><strong>VIX / India VIX:</strong> Measures 30-day option-implied expected volatility ("fear gauge"). Low VIX (&lt;13) = calm drift; VIX spikes (&gt;25–35) = panic, wide stops, expensive options!</li>
          </ul>
        `
      },
      {
        heading: '4. Blending Fundamentals + Technicals (O’Neil’s CAN SLIM)',
        html: `
          <div class="callout callout-tip"><strong>Why Hybrid Traders Dominate Equities</strong>Fundamentals tell you <strong>WHAT</strong> institutions will accumulate (<strong>C</strong>urrent EPS, <strong>A</strong>nnual growth, <strong>N</strong>ew catalyst, tight <strong>S</strong>upply, sector <strong>L</strong>eader, <strong>I</strong>nstitutional backing). Technicals + <strong>M</strong>arket Direction tell you <strong>WHEN</strong> to enter and where to cut risk!</div>
        `
      }
    ]
  },
  {
    id: 'm6-futures-margin',
    code: 'M6',
    title: 'Futures, Margin & Derivatives Mechanics',
    level: 'Intermediate',
    duration: '50 min',
    icon: '📦',
    summary: 'Exact mechanics of linear leverage derivatives: lot sizes, Initial vs Maintenance Margin, Mark-to-Market (MTM) daily cash settlement, Margin Calls, Cost-of-Carry pricing, Contango vs Backwardation, Rollover %, Beta hedging & Calendar spreads.',
    sources: ['John C. Hull — Options, Futures, and Other Derivatives', 'Zerodha Varsity — Futures Trading'],
    quickChecks: [
      { q: 'You buy 1 NIFTY Futures contract (notional ₹12,00,000) posting ₹1,50,000 margin. If NIFTY falls 5%, what % of your posted margin is lost?', a: '5% of ₹12,00,000 = ₹60,000 loss — which is a massive 40% loss on your ₹1,50,000 margin (8× effective leverage)!' },
      { q: 'What is Mark-to-Market (MTM) settlement?', a: 'Every single trading day after close, exchanges credit/debit the day’s profit/loss straight from your cash balance — preventing counterparty defaults.' },
      { q: 'What does Contango (Futures > Spot) tell you?', a: 'Normal market condition reflecting positive interest/financing cost minus expected dividend yield (Cost of Carry).' }
    ],
    sections: [
      {
        heading: '1. Futures Anatomy, Leverage & Mark-to-Market (MTM)',
        html: `
          <p>A <strong>Futures contract</strong> is a standardized exchange obligation to buy or sell a fixed quantity (<em>lot size</em>) of an underlying at a set price on a set expiration date.</p>
          <div class="formula-box">Notional Exposure = Futures Price × Lot Size
Effective Leverage = Notional Exposure ÷ Initial Margin Posted
PnL = (Exit Price − Entry Price) × Lot Size   [Linear 1:1 with Spot!]</div>
          <ul>
            <li><strong>Initial Margin (SPAN + Exposure):</strong> Good-faith collateral required to open (typically 10%–20% of notional).</li>
            <li><strong>Maintenance Margin &amp; Margin Call:</strong> If MTM losses push equity below maintenance margin, the broker demands instant cash top-up — or <strong>force-liquidates you at the worst possible price</strong>!</li>
            <li><strong>Leverage Illusion:</strong> Posting ₹1.5L margin does <em>NOT</em> mean your risk is ₹1.5L. Your risk is tied to the <strong>full ₹12L notional contract</strong>. Size futures by ATR/stop loss — NEVER by "how much margin I have free!"</li>
          </ul>
        `
      },
      {
        heading: '2. Cost of Carry, Contango & Backwardation',
        html: `
          <div class="formula-box">Theoretical Futures Price:  F = S × e^((r − q) × T)
  r = risk-free interest rate  |  q = dividend/convenience yield  |  T = years to expiry
Basis = Futures Price − Spot Price   (converges to 0 at expiration!)</div>
          {{visual:futuresCurveSVG}}
          <ul>
            <li><strong>Rollover % (Institutional Positioning Signal):</strong> Percentage of expiring-month OI shifted into next month. High rollover with rising price confirms sustained institutional conviction.</li>
            <li><strong>Portfolio Beta Hedging:</strong> Holding a ₹25L equity portfolio? Instead of panic-selling stocks (triggering taxes), pros short equivalent Beta-adjusted Index Futures to temporarily neutralize downside!</li>
          </ul>
        `
      }
    ]
  },
  {
    id: 'm7-options',
    code: 'M7',
    title: 'Options Mastery: Beginner → Market Maker',
    level: 'Advanced',
    duration: '105 min',
    icon: '⚡',
    summary: 'Everything from Calls/Puts and Put-Call Parity to Option Chain Open Interest 4-Quadrant Analysis, PCR/Max Pain, Black-Scholes Greeks + Higher-Order Vanna/Charm/Vomma, Volatility Skew/Term Structure, IV Crush math, Expiry/Pin Risk & Adjustment Playbook.',
    sources: ['Sheldon Natenberg — Option Volatility & Pricing', 'Lawrence McMillan — Options as a Strategic Investment', 'Prashant Shah — Everything About Trading Options', 'tastytrade Research'],
    quickChecks: [
      { q: 'Stock rises +4% while Futures/Options Open Interest JUMPS +18%. Which OI quadrant is that?', a: 'Long Buildup (Price ↑ + OI ↑) — signals fresh aggressive buying entering the market!' },
      { q: 'What is the STT trap on deep ITM long options held to expiry in India (NSE)?', a: 'Exercised ITM stock/index options in India historically incur STT on the FULL intrinsic/contract value — always close ITM options manually before expiry bell!' },
      { q: 'What does higher-order Greek "Vanna" measure?', a: 'How Delta changes when Implied Volatility moves (∂Δ/∂σ). When VIX drops sharply after fear peaks, dealers buying back hedges create powerful "Vanna melt-up" rallies!' }
    ],
    sections: [
      {
        heading: '1. 3D Pricing, Moneyness & Put-Call Parity',
        html: `
          <div class="formula-box">Option Price = Intrinsic Value + Extrinsic (Time + Volatility) Value
Call Intrinsic = max(0, S − K)     |     Put Intrinsic = max(0, K − S)
Put-Call Parity (European):  C − P = S − K·e^(−rT)
Rule of 16 (Daily 1σ Expected Move) ≈ Annualized IV ÷ √252 ≈ IV ÷ 15.87</div>
          <ul>
            <li><strong>ITM:</strong> Positive intrinsic value, higher |Δ|, behaves closer to underlying.</li>
            <li><strong>ATM:</strong> Strike ≈ Spot, |Δ| ≈ 0.50 — <strong>PEAK Extrinsic, PEAK Gamma, PEAK Vega &amp; fastest Theta burn</strong>!</li>
            <li><strong>OTM:</strong> 100% extrinsic value. Handy rule: <code>|Δ| ≈ Risk-Neutral Probability of Expiring ITM</code> (16Δ ≈ 1σ / ~84% chance expiring worthless).</li>
          </ul>
        `
      },
      {
        heading: '2. Option Chain, 4-Quadrant Open Interest (OI), PCR & Max Pain',
        html: `
          <p><strong>Open Interest (OI)</strong> counts total active open contracts (1 buyer + 1 seller = 1 OI). Unlike Volume, OI tells you whether fresh money is <em>entering</em> or <em>exiting</em> a strike:</p>
          {{visual:oiQuadrantSVG}}
          <ul>
            <li><strong>Put-Call Ratio (PCR = Total Put OI ÷ Total Call OI):</strong> Extreme high PCR (&gt;1.4–1.6) indicates heavy put writing (support) OR extreme fear (contrarian bounce); low PCR (&lt;0.6) signals call writing resistance OR complacency. <em>Context only — never a blind solo trigger!</em></li>
            <li><strong>Max Pain:</strong> Theoretical strike where option buyers lose the most at expiry. Mild magnetic pull occasionally near expiry, unreliable during trending breakouts.</li>
          </ul>
        `
      },
      {
        heading: '3. Primary Greeks + Higher-Order Dealer Greeks (Vanna, Charm, Vomma)',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Greek</th><th>Derivative</th><th>Plain-English Meaning</th><th>Where / When It Dominates</th></tr></thead>
            <tbody>
              <tr><td><strong>Delta (Δ)</strong></td><td><code>∂V/∂S</code></td><td>Price move per +1 pt Spot; ~ITM prob</td><td>All positions (directional exposure)</td></tr>
              <tr><td><strong>Gamma (Γ)</strong></td><td><code>∂²V/∂S²</code></td><td>Rate of Delta acceleration (convexity)</td><td>Explodes ATM near 0–21 DTE ("Gamma risk")</td></tr>
              <tr><td><strong>Theta (Θ)</strong></td><td><code>∂V/∂t</code></td><td>Daily time decay</td><td>Exponential cliff inside 45→0 DTE</td></tr>
              <tr><td><strong>Vega (ν)</strong></td><td><code>∂V/∂σ</code></td><td>Price move per +1% IV move</td><td>ATM &amp; longer-dated options / earnings</td></tr>
              <tr><td><strong>Rho (ρ)</strong></td><td><code>∂V/∂r</code></td><td>Price move per +1% rate move</td><td>Deep ITM / LEAPS (&gt;1 yr)</td></tr>
              <tr><td><strong>Vanna</strong></td><td><code>∂²V/∂S∂σ</code></td><td>How Delta shifts when IV changes</td><td>Dealer hedging squeezes as VIX falls!</td></tr>
              <tr><td><strong>Charm</strong></td><td><code>∂²V/∂S∂t</code></td><td>How Delta decays over time</td><td>Slow upward drift on quiet expiry Fridays</td></tr>
              <tr><td><strong>Vomma</strong></td><td><code>∂²V/∂σ²</code></td><td>Vega convexity (accel of Vega)</td><td>Crash spikes in far-OTM wings</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '4. Volatility Skew, Term Structure, IV Crush & Adjustments Playbook',
        html: `
          {{visual:volSkewSVG}}
          <div class="formula-box">Worked Earnings IV Crush (ATM Call, Spot 100 → 103, Δ=0.52, ν=0.08):
  +3 pt rally  → Delta gain  ≈ +3 × 0.52  = +1.56
  IV 85%→35%   → Vega crash  ≈ −50 × 0.08 = −4.00
  1-day Theta  → Time decay  ≈ −0.25      = −0.25
  NET P&amp;L DESPITE RIGHT DIRECTION          ≈ −2.69!</div>
          <ul>
            <li><strong>Term Structure:</strong> Normal = front-month IV &lt; back-month IV (Contango). Panic/Earnings = front-month IV spikes above back-month (<em>Backwardation</em>) — Calendar Spreads lose if front IV stays elevated.</li>
            <li><strong>Rolling / Adjustment Playbook:</strong> (1) <em>Tested Iron Condor:</em> roll the UNTESTED spread closer to collect extra credit and narrow max loss, (2) <em>Roll Out in Time:</em> close current month &amp; open next month for net credit only if thesis intact, (3) <em>Hard Exit:</em> if loss hits 2× credit, simply close — never defend infinitely into margin ruin!</li>
            <li><strong>Expiry &amp; Pin Risk:</strong> American stock options risk early assignment (especially short ITM calls right before ex-dividend date!). European index options (SPX, NIFTY) settle in cash — zero early assignment. Always close deep ITM options before expiry bell to avoid pin/STT traps.</li>
          </ul>
        `
      }
    ]
  },
  {
    id: 'm8-quant-engineering',
    code: 'M8',
    title: 'Quantitative Trading, Statistics & Automated Systems',
    level: 'Pro',
    duration: '75 min',
    icon: '🧪',
    summary: 'Senior-SWE quant handbook: Stationarity & ADF test, Cointegration vs Correlation, Z-Score mean reversion, Hurst exponent, 6-Stage Strategy RFC Pipeline, 6 deadly backtest biases, Walk-Forward & Purged CV, Deflated Sharpe Ratio & Production Algo Architecture.',
    sources: ['Ernest Chan — Quantitative Trading', 'Marcos López de Prado — Advances in Financial ML'],
    quickChecks: [
      { q: 'Why does high CORRELATION (0.95) between two stocks NOT guarantee profitable Pairs Trading?', a: 'Two stocks can both trend upward at 0.95 correlation while their price SPREAD drifts apart forever! Profitable stat-arb requires COINTEGRATION (a stationary mean-reverting spread).' },
      { q: 'What is a Hurst Exponent (H) of 0.35 vs 0.65?', a: 'H < 0.5 indicates mean-reverting series (0.35 = great for RSI-2/pairs!). H ≈ 0.5 is random walk. H > 0.5 indicates persistent trending (0.65 = great for Donchian/momentum!).' },
      { q: 'Why must every automated algo sit behind a separate "Risk Gate" service?', a: 'Software bugs happen (infinite loop orders, wrong ticker decimal, stale quote). An independent Risk Gate hard-caps max order size, daily loss (-2R), and position heat!' }
    ],
    sections: [
      {
        heading: '1. Core Quant Statistics (Mean Reversion vs Trend Diagnostics)',
        html: `
          <ul>
            <li><strong>Stationarity &amp; ADF Test:</strong> Raw stock prices are non-stationary (drift over time). Mean-reversion models require stationary series (<code>Augmented Dickey-Fuller p &lt; 0.05</code>).</li>
            <li><strong>Correlation vs. Cointegration:</strong> Correlation measures short-term <em>returns</em> moving together; <strong>Cointegration</strong> tests whether the linear combination (spread <code>A − β·B</code>) stays tethered around a stable mean!</li>
            <li><strong>Z-Score Signal:</strong> <code>z = (Spread − RollingMean) ÷ RollingStd</code>. Classic entry: short spread at <code>z &gt; +2.0</code>, long at <code>z &lt; −2.0</code>, exit at <code>0</code>, catastrophe stop at <code>|z| ≥ 3.5–4.0</code>.</li>
            <li><strong>Hurst Exponent (H):</strong> <code>H &lt; 0.5</code> Mean Reverting · <code>H = 0.5</code> Random Walk · <code>H &gt; 0.5</code> Trending.</li>
            <li><strong>Half-Life of Mean Reversion:</strong> Ornstein-Uhlenbeck regression tells you the expected holding days for a spread to revert halfway — aligns directly with optimal lookback periods!</li>
          </ul>
        `
      },
      {
        heading: '2. The 6-Stage RFC Pipeline & 6 Deadly Backtest Bugs',
        html: `
          {{visual:rfcPipelineSVG}}
          <ul>
            <li><strong>Look-Ahead Bias:</strong> Using bar <code>t</code> close to enter bar <code>t</code> open / full-dataset feature scaling. Fix: <code>+1 bar</code> signal shift + rolling scalers.</li>
            <li><strong>Survivorship Bias:</strong> Testing only today’s index members ignores bankrupt/delisted losers.</li>
            <li><strong>Overfitting &amp; Multiple Testing:</strong> Running 1,000 parameter combos inflates luck-driven Sharpe. Require wide <strong>parameter plateaus</strong> + <strong>Deflated Sharpe Ratio</strong>!</li>
            <li><strong>Walk-Forward Validation:</strong> Roll train/test windows sequentially through time (never randomly shuffle time series!).</li>
            <li><strong>Missing Friction &amp; Fill Realism:</strong> Include half-spread, slippage, STT/fees, borrow costs, and corporate-action-adjusted prices.</li>
            <li><strong>Regime Blindness &amp; Tiny Samples:</strong> Validate across bull, bear, chop, AND vol-spike regimes with 50–100+ trades minimum.</li>
          </ul>
        `
      },
      {
        heading: '3. Production Algorithmic Trading Architecture (SWE Blueprint)',
        html: `
          {{visual:algoArchSVG}}
          <ul>
            <li><strong>Market Data Handler:</strong> WebSocket/REST ingestion, gap detection, heartbeat watchdog, UTC timestamp normalization.</li>
            <li><strong>Signal Engine:</strong> Pure, stateless/deterministic function testable identically in backtest AND live mode (zero code drift!).</li>
            <li><strong>Independent Risk Gate:</strong> Hard circuit breakers — max order notional, max orders/min, max portfolio heat, daily <code>-2R</code> kill switch.</li>
            <li><strong>OMS (Order Management System):</strong> Idempotent client order IDs, partial-fill reconciliation, stale-order cancellation, retry backoff.</li>
            <li><strong>Observability:</strong> Structured trade logs, slippage delta alerts (live fill vs modeled fill), Telegram/Slack heartbeat, automatic pause on broker disconnect.</li>
          </ul>
        `
      }
    ]
  },
  {
    id: 'm9-psychology-playbook',
    code: 'M9',
    title: 'Trading Psychology, 10 Biases & Pro Operating System',
    level: 'All Levels → Pro',
    duration: '55 min',
    icon: '🧠',
    summary: 'Master the human side: Prospect Theory, complete 10-bias field guide, exact losing-streak probability math, defeating tilt & revenge trading, daily SWE-friendly routines, blameless incident post-mortems & graduation gates.',
    sources: ['Mark Douglas — Trading in the Zone', 'Tom Hougaard — Best Loser Wins', 'Jared Tendler — The Mental Game of Trading', 'Daniel Kahneman — Thinking, Fast and Slow'],
    quickChecks: [
      { q: 'Why do humans instinctively cut winning trades early and hold losing trades forever?', a: 'Prospect Theory (Loss Aversion): losses hurt ~2× harder than equal gains feel good — creating risk-averse behavior in profits and reckless risk-seeking in losses!' },
      { q: 'What is the "Gambler’s Fallacy" in trading?', a: 'Believing a stock is "due" for a green day after 6 red days, or doubling bet size after a losing streak thinking the next trade is "guaranteed" to win. Trades aren’t owed to you!' },
      { q: 'What metric separates a strategy problem from an execution/discipline problem?', a: 'Rule Compliance %! If compliance ≥95% and Expectancy is negative after 60 trades → fix the STRATEGY. If compliance is 60% → fix your EXECUTION/EMOTIONS first!' }
    ],
    sections: [
      {
        heading: '1. Exact Losing-Streak Reality (Why Emotion Breaks Traders)',
        html: `
          <p>Knowing mathematically that brutal losing streaks are <strong>normal Bernoulli variance</strong> keeps you from sabotaging a winning strategy right before its recovery:</p>
          {{visual:losingStreakSVG}}
        `
      },
      {
        heading: '2. Complete 10 Cognitive Biases Field Guide',
        html: `
          <div class="table-wrap"><table>
            <thead><tr><th>Bias</th><th>How It Kills Traders</th><th>Engineering Fix / Guardrail</th></tr></thead>
            <tbody>
              <tr><td><strong>1. Loss Aversion</strong></td><td>Cutting winners early, holding losers hoping</td><td>Pre-set bracket orders; judge in <code>R</code></td></tr>
              <tr><td><strong>2. Revenge / Tilt</strong></td><td>Doubling size after loss to "win it back"</td><td>Hard <code>-2R</code> daily broker lockout</td></tr>
              <tr><td><strong>3. Anchoring / Sunk Cost</strong></td><td>"Wait till it returns to my buy price"</td><td>Ask: <em>"Would I enter fresh right now?"</em></td></tr>
              <tr><td><strong>4. Outcome Bias</strong></td><td>Praising lucky rule-breaking trades</td><td>Grade strictly on 2×2 Process Matrix</td></tr>
              <tr><td><strong>5. Confirmation Bias</strong></td><td>Only reading tweets agreeing with your long</td><td>Mandatory 1-line "Bear Case / Invalidation"</td></tr>
              <tr><td><strong>6. Recency Bias</strong></td><td>Assuming last 5 trades predict next 5</td><td>Review rolling 30–50 trade stats only</td></tr>
              <tr><td><strong>7. Gambler’s Fallacy</strong></td><td>"It fell 6 days, MUST bounce today!"</td><td>Wait for actual reversal confirmation</td></tr>
              <tr><td><strong>8. Hindsight Bias</strong></td><td>"That breakout was obvious in retrospect"</td><td>Screenshot charts <em>before</em> entry</td></tr>
              <tr><td><strong>9. Dunning-Kruger</strong></td><td>3 lucky bull wins → quitting job / 10× leverage</td><td>Require 100 trades across ≥2 regimes</td></tr>
              <tr><td><strong>10. Narrative Fallacy</strong></td><td>Inventing clean stories for random noise</td><td>Trust empirical stats over CNBC headlines</td></tr>
            </tbody>
          </table></div>
        `
      },
      {
        heading: '3. The Pro Senior-SWE Daily & Weekly Operating Loop',
        html: `
          <ul>
            <li><strong>Pre-Market / EOD Prep (15 min):</strong> Check macro calendar (CPI/Fed/RBI/earnings), verify index regime (<code>&gt;SMA200?</code>, VIX level), shortlist max 3 A+ setups from scanner.</li>
            <li><strong>Execution (5–10 min):</strong> Calculate exact share count from fixed <code>0.5%–1%</code> risk formula. Place Entry + Hard Stop + Target simultaneously. Walk away!</li>
            <li><strong>Weekly Sprint Retro (30 min, Sunday):</strong> Review every trade like a blameless SRE post-mortem: compute Expectancy <code>R</code>, Win%, Rule Compliance%, slippage vs model, and write <strong>one concrete fix</strong> for next week.</li>
            <li><strong>Graduation Gate (Paper → Real):</strong> Only scale meaningfully after <strong>50–100 logged trades</strong> with positive Net Expectancy and <strong>≥95% Rule Compliance</strong>.</li>
          </ul>
        `
      }
    ]
  }
]);
