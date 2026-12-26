// Options Strategy Presets for the Interactive Black-Scholes & Payoff Lab
// Leg format: { side: 'buy'|'sell', type: 'call'|'put', offset: strikeOffsetFromSpot, qty: 1 }

window.TA_OPTION_PRESETS = [
  {
    id: 'long-call',
    name: 'Long Call',
    bias: 'Bullish',
    volView: 'Long Vol (wants IV ↑)',
    riskProfile: 'Defined Loss / Unlimited Gain',
    idealIVR: '< 25 (Low IV)',
    theta: 'Negative (-Θ)',
    legs: [{ side: 'buy', type: 'call', offset: 0, qty: 1 }],
    summary: 'Pure leveraged upside bet. Suffers daily Theta decay and IV crush after events. Choose ITM/higher delta or 30–60 DTE to reduce decay drag.',
    maxProfitText: 'Unlimited',
    maxLossText: 'Premium Paid',
    breakevenText: 'Strike + Premium'
  },
  {
    id: 'long-put',
    name: 'Long Put',
    bias: 'Bearish',
    volView: 'Long Vol (wants IV ↑)',
    riskProfile: 'Defined Loss / Large Gain',
    idealIVR: '< 25 (Low IV)',
    theta: 'Negative (-Θ)',
    legs: [{ side: 'buy', type: 'put', offset: 0, qty: 1 }],
    summary: 'Direct downside bet or portfolio crash hedge. Benefits from violent drops because IV typically spikes simultaneously with selloffs.',
    maxProfitText: 'Strike − Premium',
    maxLossText: 'Premium Paid',
    breakevenText: 'Strike − Premium'
  },
  {
    id: 'bull-call-spread',
    name: 'Bull Call Spread (Debit)',
    bias: 'Moderately Bullish',
    volView: 'Near Vol-Neutral',
    riskProfile: 'Defined Risk / Capped Gain',
    idealIVR: '< 35 (Low–Mod IV)',
    theta: 'Small Negative',
    legs: [
      { side: 'buy', type: 'call', offset: -2, qty: 1 },
      { side: 'sell', type: 'call', offset: 5, qty: 1 }
    ],
    summary: 'Buy lower-strike call, sell higher-strike call. Cuts cost, Theta burn, and IV crush dramatically compared to naked long calls.',
    maxProfitText: 'Width − Debit',
    maxLossText: 'Net Debit Paid',
    breakevenText: 'Long Strike + Debit'
  },
  {
    id: 'bull-put-spread',
    name: 'Bull Put Spread (Credit)',
    bias: 'Bullish / Neutral',
    volView: 'Short Vol (wants IV ↓)',
    riskProfile: 'Defined Risk / Capped Gain',
    idealIVR: '> 30 (High IV)',
    theta: 'Positive (+Θ)',
    legs: [
      { side: 'sell', type: 'put', offset: -3, qty: 1 },
      { side: 'buy', type: 'put', offset: -8, qty: 1 }
    ],
    summary: 'Sell higher put, buy lower put wing. Profits if price rises, stays flat, or falls slightly—Theta works for you daily.',
    maxProfitText: 'Net Credit Received',
    maxLossText: 'Width − Credit',
    breakevenText: 'Short Put − Credit'
  },
  {
    id: 'bear-call-spread',
    name: 'Bear Call Spread (Credit)',
    bias: 'Bearish / Neutral',
    volView: 'Short Vol (wants IV ↓)',
    riskProfile: 'Defined Risk / Capped Gain',
    idealIVR: '> 30 (High IV)',
    theta: 'Positive (+Θ)',
    legs: [
      { side: 'sell', type: 'call', offset: 3, qty: 1 },
      { side: 'buy', type: 'call', offset: 8, qty: 1 }
    ],
    summary: 'Sell OTM call below resistance, buy higher protective call. Collects premium as long as underlying stays capped below short strike.',
    maxProfitText: 'Net Credit Received',
    maxLossText: 'Width − Credit',
    breakevenText: 'Short Call + Credit'
  },
  {
    id: 'bear-put-spread',
    name: 'Bear Put Spread (Debit)',
    bias: 'Moderately Bearish',
    volView: 'Near Vol-Neutral',
    riskProfile: 'Defined Risk / Capped Gain',
    idealIVR: '< 35 (Low–Mod IV)',
    theta: 'Small Negative',
    legs: [
      { side: 'buy', type: 'put', offset: 2, qty: 1 },
      { side: 'sell', type: 'put', offset: -5, qty: 1 }
    ],
    summary: 'Cost-efficient bearish trade. Selling the lower put offsets the rich skew cost of buying downside puts.',
    maxProfitText: 'Width − Debit',
    maxLossText: 'Net Debit Paid',
    breakevenText: 'Long Put − Debit'
  },
  {
    id: 'iron-condor',
    name: 'Iron Condor',
    bias: 'Neutral (Range)',
    volView: 'Short Vol (wants IV ↓)',
    riskProfile: 'Defined Risk / Capped Gain',
    idealIVR: '> 35–45 (High IV)',
    theta: 'Strong Positive (+Θ)',
    legs: [
      { side: 'buy', type: 'put', offset: -12, qty: 1 },
      { side: 'sell', type: 'put', offset: -7, qty: 1 },
      { side: 'sell', type: 'call', offset: 7, qty: 1 },
      { side: 'buy', type: 'call', offset: 12, qty: 1 }
    ],
    summary: 'Workhorse income strategy combining a Bull Put Spread + Bear Call Spread. Classic tastytrade setup: 45 DTE, ~16–20Δ short strikes, close at 50% max profit.',
    maxProfitText: 'Total Net Credit',
    maxLossText: 'Wing Width − Credit',
    breakevenText: 'Short Strikes ± Credit'
  },
  {
    id: 'short-strangle',
    name: 'Short Strangle',
    bias: 'Neutral (Range)',
    volView: 'Strong Short Vol (IV ↓)',
    riskProfile: 'UNDEFINED Risk!',
    idealIVR: '> 45 (Very High IV)',
    theta: 'Very Strong (+Θ)',
    legs: [
      { side: 'sell', type: 'put', offset: -8, qty: 1 },
      { side: 'sell', type: 'call', offset: 8, qty: 1 }
    ],
    summary: 'Naked OTM Put + Call (~16Δ / 1σ). Highest probability & widest breakeven—but catastrophic unlimited/large loss risk during black swans if oversized.',
    maxProfitText: 'Total Credit Received',
    maxLossText: 'Unlimited (Upside)',
    breakevenText: 'Short Strikes ± Credit'
  },
  {
    id: 'long-straddle',
    name: 'Long Straddle',
    bias: 'Volatility Breakout',
    volView: 'Very Long Vol (IV ↑)',
    riskProfile: 'Defined Loss / Unlimited Gain',
    idealIVR: '< 20 (Very Low IV)',
    theta: 'Heavy Negative (-Θ)',
    legs: [
      { side: 'buy', type: 'call', offset: 0, qty: 1 },
      { side: 'buy', type: 'put', offset: 0, qty: 1 }
    ],
    summary: 'Buy ATM Call + ATM Put. Wins if underlying explodes massively in EITHER direction past the expected move. Crushed ruthlessly if price stays quiet or IV drops.',
    maxProfitText: 'Unlimited',
    maxLossText: 'Total Premium Paid',
    breakevenText: 'ATM Strike ± Total Debit'
  },
  {
    id: 'iron-butterfly',
    name: 'Iron Butterfly (ATM Pin)',
    bias: 'Tight Neutral',
    volView: 'Short Vol (IV ↓)',
    riskProfile: 'Defined Risk / High Reward',
    idealIVR: '> 50 (Elevated IV)',
    theta: 'Peak Positive (+Θ)',
    legs: [
      { side: 'buy', type: 'put', offset: -8, qty: 1 },
      { side: 'sell', type: 'put', offset: 0, qty: 1 },
      { side: 'sell', type: 'call', offset: 0, qty: 1 },
      { side: 'buy', type: 'call', offset: 8, qty: 1 }
    ],
    summary: 'Sell ATM Call + Put, buy protective wings. Collects massive credit right at the pin—tight profit tent, commonly managed early at 25%–35% profit.',
    maxProfitText: 'Large Net Credit',
    maxLossText: 'Wing Width − Credit',
    breakevenText: 'ATM ± Net Credit'
  },
  {
    id: 'long-butterfly',
    name: 'Long Call Butterfly',
    bias: 'Pinned Target Price',
    volView: 'Slightly Short Vol',
    riskProfile: 'Tiny Defined Loss',
    idealIVR: 'Moderate–High',
    theta: 'Positive Near Pin',
    legs: [
      { side: 'buy', type: 'call', offset: -5, qty: 1 },
      { side: 'sell', type: 'call', offset: 0, qty: 2 },
      { side: 'buy', type: 'call', offset: 5, qty: 1 }
    ],
    summary: 'Cheap asymmetric "lottery ticket" pinning a specific target price at expiration (often 5:1 to 10:1 max reward-to-risk for a tiny debit).',
    maxProfitText: 'Wing Width − Debit',
    maxLossText: 'Small Net Debit',
    breakevenText: 'Lower + Debit / Upper − Debit'
  },
  {
    id: 'ratio-backspread',
    name: 'Call Ratio Backspread (1×2)',
    bias: 'Explosive Bullish',
    volView: 'Long Gamma / Vol Spike',
    riskProfile: 'Small Risk in Valley / Unltd Up',
    idealIVR: 'Low IV',
    theta: 'Mixed',
    legs: [
      { side: 'sell', type: 'call', offset: 0, qty: 1 },
      { side: 'buy', type: 'call', offset: 5, qty: 2 }
    ],
    summary: 'Sell 1 ATM call to finance 2 OTM calls. Limited risk if market crashes (when opened for credit) and huge convex upside during violent melt-ups.',
    maxProfitText: 'Unlimited Upside',
    maxLossText: 'At Long Strike (Valley)',
    breakevenText: 'Upper / Lower Points'
  }
];
