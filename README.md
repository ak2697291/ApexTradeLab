# Apex TradeLab — Beginner to Pro Trading Academy

An all-in-one, offline-first, extensible trading learning website engineered for going from **Beginner → Professional** with deep theory, empirical statistics, interactive visual labs, options/Greeks simulation, exercises, graded tests, and a full analytics scorecard.

## Quick Start

Zero build step and zero external npm dependencies required!

### Option 1: Open directly
Open `index.html` directly in any modern browser.

### Option 2: Run local server (recommended)
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

## What’s Inside

- **7 Deep Theory Modules (`data/curriculum.js`)** — Microstructure (with live Order Book & Slippage Simulator), Trading Styles, Risk & Expectancy Math (with Drawdown Asymmetry Curve), Price Action & Market Structure (HH/HL/BOS/CHoCH), Technical Indicators, Options Trading & Greeks, and Strategy Engineering/Backtesting/Psychology.
- **Graph Reading Masterclass (`data/chartPatterns.js`, `js/views/chartsLab.js`)** — Interactive OHLC & Indicator Sandbox (5 regimes + toggleable EMA 20/50, Bollinger Bands, VWAP, RSI), 14 Candlestick Patterns, 10 Classic Chart Patterns with Thomas Bulkowski’s empirical statistics, and 8 Indicators guide.
- **Strategy Playbook & Probability Stats (`data/strategies.js`, `js/views/strategiesLab.js`)** — 11 complete strategies with exact mechanical rules, Win Rate vs Profit Factor scatter plot, Expectancy in `R`, Sharpe ranges, max drawdowns, and 100-trade profit probabilities.
- **Options Trading & Black-Scholes Greeks Lab (`data/optionsData.js`, `js/views/optionsLab.js`)** — 12 single/multi-leg strategies (including Iron Condor, Short Strangle, Long Straddle, Spreads, Butterflies), live `T+0` vs Expiration payoff curves, 4-panel Greek curves (`Δ, Γ, Θ, ν`), and one-click **IV Crush / Theta Decay** simulators.
- **Risk & Monte Carlo Simulator (`js/views/quantLab.js`)** — 500-run equity curve simulation with p5/p25/p50/p75/p95 fan chart, drawdown/ruin probabilities, Kelly Criterion, fee drag, and exact share-count Position Sizing Calculator.
- **12 Exercises & 60 Graded Quiz Questions (`data/exercisesAndQuizzes.js`)** — Mapped to the **Dec 26, 2026 – Jan 3, 2027** sprint plus Pro capstones, with checklists, instant rationales, and best-score persistence.
- **Scorecard, Diagnostics & Paper Trade Journal (`js/views/scorecard.js`)** — Mastery Radar Chart, automated weak-area diagnostics, editable Risk Circuit Breakers, live Trade Journal auto-computing Expectancy/Win%/Rule Compliance, and JSON export/import backup.

## How to Extend in the Future

All content is decoupled from the UI in `data/`:
- Add a new theory module → append an object to `window.TA_CURRICULUM` in `data/curriculum.js`.
- Add a candlestick / chart pattern / indicator → append to `data/chartPatterns.js`.
- Add a new strategy & its backtest stats → append to `window.TA_STRATEGIES` in `data/strategies.js`.
- Add a new multi-leg option preset → append leg offsets to `window.TA_OPTION_PRESETS` in `data/optionsData.js`.
- Add new exercises & quizzes → append to `window.TA_EXERCISES` in `data/exercisesAndQuizzes.js`.
- Add books / papers / online courses → append to `window.TA_REFERENCES` in `data/references.js`.

> **Disclaimer:** Educational platform only. Published/empirical statistics reflect historical research benchmarks and never guarantee future trading profits.
