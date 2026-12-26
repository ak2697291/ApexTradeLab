// Dedicated Textbook SVG Visual Diagrams for Theory Modules M0–M6
window.TA_LESSON_VISUALS = (function () {
  function liquidityUShapeSVG() {
    const w = 680, h = 185, px = 50, pr = 22, py = 22, pb = 34;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const u = 0.22 + 0.72 * Math.pow(2 * t - 1, 4) + (t < 0.08 ? 0.08 : 0) + (t > 0.92 ? 0.05 : 0);
      const x = px + t * (w - px - pr);
      const y = py + (1 - Math.min(1, u)) * (h - py - pb);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const base = h - pb;
    const polyArea = `${px},${base} ${pts.join(' ')} ${w - pr},${base}`;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Intraday Liquidity and Volatility U-Shape">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      <polygon points="${polyArea}" fill="var(--accent)" opacity="0.16"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.6"/>
      <rect x="${px + 6}" y="${py + 6}" width="118" height="36" rx="5" fill="var(--surface)" opacity="0.92" stroke="var(--bull)"/>
      <text x="${px + 65}" y="${py + 21}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--bull)">OPEN (1st 30–60m)</text>
      <text x="${px + 65}" y="${py + 34}" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">Peak volume &amp; discovery</text>
      <rect x="${w / 2 - 74}" y="${h - pb - 54}" width="148" height="34" rx="5" fill="var(--surface)" opacity="0.92" stroke="var(--amber)"/>
      <text x="${w / 2}" y="${h - pb - 39}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--amber)">MID-DAY CHOP ZONE</text>
      <text x="${w / 2}" y="${h - pb - 26}" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">Low vol · fakeouts common</text>
      <rect x="${w - pr - 126}" y="${py + 12}" width="120" height="36" rx="5" fill="var(--surface)" opacity="0.92" stroke="var(--violet)"/>
      <text x="${w - pr - 66}" y="${py + 27}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--violet)">CLOSE (Last 45m)</text>
      <text x="${w - pr - 66}" y="${py + 40}" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">Institutional rebalance</text>
      <text x="${px}" y="${h - 12}" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">09:15/09:30</text>
      <text x="${w / 2}" y="${h - 12}" text-anchor="middle" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">Session Progress →</text>
      <text x="${w - pr}" y="${h - 12}" text-anchor="end" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">15:30/16:00</text>
    </svg>`;
  }

  function orderTypeGapSVG() {
    return `<svg viewBox="0 0 680 185" role="img" aria-label="Stop Market vs Stop Limit Gap Failure">
      <rect width="680" height="185" rx="10" fill="var(--chart-bg)"/>
      <line x1="36" y1="68" x2="644" y2="68" stroke="var(--amber)" stroke-width="1.4" stroke-dasharray="5 4"/>
      <rect x="38" y="51" width="122" height="15" rx="3" fill="var(--chart-bg)"/>
      <text x="42" y="62" font-size="9.5" font-weight="700" fill="var(--amber)" font-family="var(--font-mono)">STOP TRIGGER: 100</text>
      <line x1="36" y1="88" x2="644" y2="88" stroke="var(--bear)" stroke-width="1.2" stroke-dasharray="3 3"/>
      <rect x="38" y="71" width="136" height="15" rx="3" fill="var(--chart-bg)"/>
      <text x="42" y="82" font-size="9.5" font-weight="700" fill="var(--bear)" font-family="var(--font-mono)">STOP-LIMIT FLOOR: 99</text>
      <polyline points="40,42 120,38 190,48 250,40" fill="none" stroke="var(--bull)" stroke-width="2.6"/>
      <line x1="250" y1="40" x2="310" y2="128" stroke="var(--bear)" stroke-width="2" stroke-dasharray="4 4"/>
      <rect x="242" y="96" width="108" height="16" rx="3" fill="var(--bear-soft)" stroke="var(--bear)"/>
      <text x="296" y="107" text-anchor="middle" font-size="9" font-weight="700" fill="var(--bear)" font-family="var(--font-mono)">OVERNIGHT GAP -9%</text>
      <polyline points="310,128 380,136 460,152 540,160 630,156" fill="none" stroke="var(--bear)" stroke-width="2.6"/>
      <circle cx="310" cy="128" r="5.5" fill="var(--amber)"/>
      <rect x="322" y="114" width="150" height="24" rx="4" fill="var(--surface)" stroke="var(--amber)"/>
      <text x="397" y="129" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--amber)">SL-M fills @ 92 (exits!)</text>
      <rect x="444" y="94" width="194" height="32" rx="4" fill="var(--bear-soft)" stroke="var(--bear)"/>
      <text x="541" y="108" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--bear)">Stop-Limit: SKIPPED!</text>
      <text x="541" y="121" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">Stuck losing more down to 85</text>
      <text x="38" y="22" font-size="11" font-weight="700" fill="var(--text)">Why Stop-Limit Orders Can Trap You During Gaps</text>
    </svg>`;
  }

  function equityShapesCompareSVG() {
    const w = 680, h = 190;
    const mrPts = '34,135 64,127 94,119 124,111 154,104 184,138 214,126 244,114 274,102 304,90 320,82';
    const tfPts = '360,135 390,142 420,147 450,151 480,122 510,92 540,68 570,76 600,82 630,52 650,40';
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Mean Reversion vs Trend Following Equity Curve Shapes">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      <line x1="340" y1="18" x2="340" y2="168" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <text x="36" y="28" font-size="11" font-weight="700" fill="var(--bull)">MEAN REVERSION / SHORT VOL</text>
      <text x="36" y="42" font-size="9.5" fill="var(--text-muted)">70–85% win rate · smooth climb + sudden sharp dips</text>
      <polyline points="${mrPts}" fill="none" stroke="var(--bull)" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="184" cy="138" r="4.5" fill="var(--bear)"/>
      <text x="184" y="154" text-anchor="middle" font-size="8.8" fill="var(--bear)" font-family="var(--font-mono)">Tail shock / regime shift</text>
      <text x="360" y="28" font-size="11" font-weight="700" fill="var(--accent)">TREND FOLLOWING / BREAKOUT</text>
      <text x="360" y="42" font-size="9.5" fill="var(--text-muted)">30–42% win rate · small bleed + huge stair-step jumps</text>
      <polyline points="${tfPts}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linejoin="round"/>
      <text x="415" y="164" text-anchor="middle" font-size="8.8" fill="var(--amber)" font-family="var(--font-mono)">Choppy whipsaws</text>
      <text x="536" y="56" text-anchor="middle" font-size="8.8" fill="var(--bull)" font-family="var(--font-mono)">+8R winner!</text>
    </svg>`;
  }

  function liquiditySweepSVG() {
    return `<svg viewBox="0 0 680 190" role="img" aria-label="Liquidity Sweep Fakeout vs Real Breakout">
      <rect width="680" height="190" rx="10" fill="var(--chart-bg)"/>
      <line x1="340" y1="16" x2="340" y2="174" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <!-- Left: Fakeout / Liquidity Sweep -->
      <text x="32" y="26" font-size="11" font-weight="700" fill="var(--bear)">LIQUIDITY SWEEP (FAKEOUT TRAP)</text>
      <line x1="32" y1="74" x2="316" y2="74" stroke="var(--amber)" stroke-width="1.3" stroke-dasharray="5 3"/>
      <text x="32" y="68" font-size="8.5" fill="var(--amber)" font-family="var(--font-mono)">Equal Highs (Stop-Loss Pool)</text>
      <polyline points="36,120 74,76 112,118 150,75 186,112 222,46 254,96 292,148" fill="none" stroke="var(--bear)" stroke-width="2.5"/>
      <circle cx="222" cy="46" r="5" fill="var(--bear)"/>
      <text x="232" y="43" font-size="8.5" font-weight="700" fill="var(--bear)">Wick sweeps stops!</text>
      <text x="32" y="170" font-size="9" fill="var(--text-muted)">Weak volume · closes BACK BELOW level → snaps down</text>
      <!-- Right: Genuine Breakout + Retest -->
      <text x="364" y="26" font-size="11" font-weight="700" fill="var(--bull)">REAL BREAKOUT + POLARITY RETEST</text>
      <line x1="364" y1="108" x2="648" y2="108" stroke="var(--bull)" stroke-width="1.3" stroke-dasharray="5 3"/>
      <text x="364" y="122" font-size="8.5" fill="var(--bull)" font-family="var(--font-mono)">Old Resistance → New Support</text>
      <polyline points="368,144 406,110 444,138 482,110 520,66 558,106 604,54 644,38" fill="none" stroke="var(--bull)" stroke-width="2.5"/>
      <circle cx="558" cy="106" r="5.5" fill="var(--accent)"/>
      <text x="558" y="94" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--accent)">Prime Entry (Retest)</text>
      <text x="364" y="170" font-size="9" fill="var(--text-muted)">2× RVOL close ABOVE level → holds retest → continues</text>
    </svg>`;
  }

  function breakevenCurveSVG(winRate, avgWinR) {
    const w = 360, h = 195, px = 46, pr = 16, py = 20, pb = 32;
    const mapX = rr => px + ((rr - 0.3) / (4.0 - 0.3)) * (w - px - pr);
    const mapY = wr => py + (1 - wr / 100) * (h - py - pb);
    const curvePts = [];
    for (let rr = 0.3; rr <= 4.01; rr += 0.1) {
      const be = (1 / (1 + rr)) * 100;
      curvePts.push(`${mapX(rr).toFixed(1)},${mapY(be).toFixed(1)}`);
    }
    const greenPoly = `${curvePts.join(' ')} ${mapX(4.0)},${py} ${mapX(0.3)},${py}`;
    const curX = mapX(Math.min(4.0, Math.max(0.3, avgWinR)));
    const curY = mapY(winRate);
    const isProf = winRate > (1 / (1 + avgWinR)) * 100;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Breakeven Win Rate Curve">
      <rect width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>
      <polygon points="${greenPoly}" fill="var(--bull)" opacity="0.14"/>
      ${[20, 40, 60, 80].map(wr => `<line x1="${px}" y1="${mapY(wr)}" x2="${w - pr}" y2="${mapY(wr)}" stroke="var(--chart-grid)"/><text x="${px - 6}" y="${mapY(wr) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">${wr}%</text>`).join('')}
      ${[0.5, 1, 2, 3, 4].map(rr => `<text x="${mapX(rr)}" y="${h - 14}" text-anchor="middle" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">${rr}R</text>`).join('')}
      <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--amber)" stroke-width="2.2"/>
      <circle cx="${curX}" cy="${curY}" r="6" fill="${isProf ? 'var(--bull)' : 'var(--bear)'}" stroke="#fff" stroke-width="1.8"/>
      <text x="${w - pr}" y="${py + 12}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--bull)">Profitable Zone (+E)</text>
      <text x="${px + 6}" y="${h - pb - 8}" font-size="9.5" font-weight="700" fill="var(--bear)">Losing Zone (−E)</text>
      <text x="${px}" y="13" font-size="10" font-weight="700" fill="var(--text-muted)">Win% vs. Payoff Breakeven Frontier</text>
    </svg>`;
  }

  function kellyCurveSVG(winRate, avgWinR) {
    const w = 360, h = 195, px = 46, pr = 16, py = 20, pb = 32;
    const p = winRate / 100, q = 1 - p, b = avgWinR;
    const pts = [];
    let maxG = 0.005, minG = -0.02, optF = 0;
    const xs = [], gs = [];
    for (let f = 0; f <= 0.60; f += 0.02) {
      const g = (1 + f * b > 0 && 1 - f > 0) ? (p * Math.log(1 + f * b) + q * Math.log(1 - f)) : -0.1;
      xs.push(f); gs.push(g);
      if (g > maxG) { maxG = g; optF = f; }
      if (g < minG && g > -0.15) minG = g;
    }
    const mapX = f => px + (f / 0.60) * (w - px - pr);
    const mapY = g => py + (1 - (Math.max(minG, g) - minG) / (maxG - minG + 0.005)) * (h - py - pb);
    xs.forEach((f, i) => pts.push(`${mapX(f).toFixed(1)},${mapY(gs[i]).toFixed(1)}`));
    const zeroY = mapY(0);
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Kelly Optimal Growth Curve">
      <rect width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>
      <line x1="${px}" y1="${zeroY}" x2="${w - pr}" y2="${zeroY}" stroke="var(--border-strong)" stroke-dasharray="3 3"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="var(--violet)" stroke-width="2.4"/>
      <circle cx="${mapX(optF)}" cy="${mapY(maxG)}" r="5" fill="var(--amber)"/>
      <text x="${mapX(optF)}" y="${Math.max(py + 10, mapY(maxG) - 8)}" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--amber)" font-family="var(--font-mono)">Full K ${(optF * 100).toFixed(0)}%</text>
      <circle cx="${mapX(optF * 0.25)}" cy="${mapY(gs[Math.round(optF * 0.25 / 0.02)] || 0)}" r="4.5" fill="var(--bull)"/>
      <text x="${mapX(0)}" y="${h - 14}" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">0%</text>
      <text x="${mapX(0.30)}" y="${h - 14}" text-anchor="middle" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">30% bet</text>
      <text x="${mapX(0.60)}" y="${h - 14}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">60% (Ruin)</text>
      <text x="${px}" y="13" font-size="10" font-weight="700" fill="var(--text-muted)">Log-Growth vs. Bet Fraction (Over-betting Kills!)</text>
    </svg>`;
  }

  function redundancyDiagramSVG() {
    return `<svg viewBox="0 0 680 175" role="img" aria-label="Indicator Collinearity vs Orthogonal Stack">
      <rect width="680" height="175" rx="10" fill="var(--chart-bg)"/>
      <text x="175" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="var(--bear)">✕ BAD: REDUNDANT STACK (~85% OVERLAP)</text>
      <circle cx="132" cy="96" r="46" fill="var(--bear)" opacity="0.2" stroke="var(--bear)"/>
      <circle cx="176" cy="78" r="44" fill="var(--amber)" opacity="0.2" stroke="var(--amber)"/>
      <circle cx="212" cy="102" r="44" fill="var(--violet)" opacity="0.2" stroke="var(--violet)"/>
      <text x="115" y="100" font-size="10" font-weight="700" fill="var(--text)">RSI</text>
      <text x="167" y="64" font-size="10" font-weight="700" fill="var(--text)">Stoch</text>
      <text x="216" y="106" font-size="10" font-weight="700" fill="var(--text)">CCI</text>
      <text x="175" y="160" text-anchor="middle" font-size="9" fill="var(--text-muted)">Same momentum formula echoed 3 times</text>
      <line x1="340" y1="18" x2="340" y2="158" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <text x="510" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="var(--bull)">✓ PRO: ORTHOGONAL 4-PILLAR STACK</text>
      ${[['TREND', 'EMA 20/200', 'var(--accent)', 402, 72], ['MOMENTUM', 'RSI(14/2)', 'var(--violet)', 528, 72], ['VOLATILITY', 'ATR / BB', 'var(--amber)', 402, 120], ['VOLUME', 'RVOL / VWAP', 'var(--bull)', 528, 120]].map(([k, v, c, x, y]) =>
        `<rect x="${x - 52}" y="${y - 18}" width="110" height="36" rx="7" fill="var(--surface)" stroke="${c}" stroke-width="1.6"/>
         <text x="${x + 3}" y="${y - 3}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${c}">${k}</text>
         <text x="${x + 3}" y="${y + 11}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text)" font-family="var(--font-mono)">${v}</text>`
      ).join('')}
      <text x="510" y="160" text-anchor="middle" font-size="9" fill="var(--text-muted)">Each tool answers a DIFFERENT question</text>
    </svg>`;
  }

  function thetaDecayCurveSVG(S, K, r, iv, type = 'call') {
    const w = 360, h = 175, px = 46, pr = 16, py = 20, pb = 30;
    const vals = [];
    for (let d = 90; d >= 0; d -= 2) {
      const g = TA_MATH.bs(S, K, Math.max(d, 0.001) / 365, r, iv, type);
      const intrinsic = type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
      vals.push({ d, ext: Math.max(0, g.price - intrinsic) });
    }
    const maxE = Math.max(...vals.map(v => v.ext), 0.5);
    const mapX = d => px + ((90 - d) / 90) * (w - px - pr);
    const mapY = e => py + (1 - e / maxE) * (h - py - pb);
    const pts = vals.map(v => `${mapX(v.d).toFixed(1)},${mapY(v.ext).toFixed(1)}`).join(' ');
    const x45 = mapX(45), x21 = mapX(21);
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Theta Extrinsic Decay Curve">
      <rect width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>
      <rect x="${x45}" y="${py}" width="${x21 - x45}" height="${h - py - pb}" fill="var(--bull)" opacity="0.1"/>
      <text x="${(x45 + x21) / 2}" y="${py + 12}" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--bull)">45→21 DTE</text>
      <rect x="${x21}" y="${py}" width="${mapX(0) - x21}" height="${h - py - pb}" fill="var(--bear)" opacity="0.09"/>
      <text x="${(x21 + mapX(0)) / 2}" y="${py + 12}" text-anchor="middle" font-size="8" font-weight="700" fill="var(--bear)">γ Cliff</text>
      <polyline points="${pts}" fill="none" stroke="var(--amber)" stroke-width="2.5"/>
      <text x="${px - 6}" y="${mapY(maxE) + 4}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">${maxE.toFixed(1)}</text>
      <text x="${px - 6}" y="${mapY(0) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">0</text>
      <text x="${px}" y="${h - 12}" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">90 DTE</text>
      <text x="${x45}" y="${h - 12}" text-anchor="middle" font-size="9" fill="var(--bull)" font-family="var(--font-mono)">45</text>
      <text x="${x21}" y="${h - 12}" text-anchor="middle" font-size="9" fill="var(--bear)" font-family="var(--font-mono)">21</text>
      <text x="${w - pr}" y="${h - 12}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">0 DTE</text>
      <text x="${px}" y="13" font-size="10" font-weight="700" fill="var(--text-muted)">Extrinsic Value Decay Curve (Θ accelerates!)</text>
    </svg>`;
  }

  function volSkewSVG() {
    const w = 640, h = 165, px = 52, pr = 24, py = 22, pb = 30;
    const pts = [[80, 42], [85, 34], [90, 28], [95, 22], [100, 18], [105, 17], [110, 18.5], [115, 20], [120, 22]];
    const mapX = k => px + ((k - 80) / 40) * (w - px - pr);
    const mapY = iv => py + (1 - (iv - 12) / 34) * (h - py - pb);
    const poly = pts.map(([k, iv]) => `${mapX(k).toFixed(1)},${mapY(iv).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Equity Implied Volatility Skew Curve">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      <line x1="${mapX(100)}" y1="${py}" x2="${mapX(100)}" y2="${h - pb}" stroke="var(--amber)" stroke-dasharray="4 3"/>
      <polyline points="${poly}" fill="none" stroke="var(--violet)" stroke-width="2.8"/>
      ${pts.map(([k, iv]) => `<circle cx="${mapX(k)}" cy="${mapY(iv)}" r="3.5" fill="var(--violet)"/>`).join('')}
      <text x="${mapX(84)}" y="${mapY(41)}" font-size="9.5" font-weight="700" fill="var(--bear)">Expensive Crash Puts (IV ~40%)</text>
      <text x="${mapX(100)}" y="${h - 11}" text-anchor="middle" font-size="9" fill="var(--amber)" font-family="var(--font-mono)">ATM Strike (100)</text>
      <text x="${mapX(116)}" y="${mapY(25)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--bull)">Cheaper Upside Calls (~20%)</text>
      <text x="${px - 8}" y="${mapY(42) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">42%</text>
      <text x="${px - 8}" y="${mapY(18) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">18%</text>
      <text x="${px}" y="14" font-size="10.5" font-weight="700" fill="var(--text-muted)">Equity Volatility Skew: Why OTM Puts Cost Way More Than Calls</text>
    </svg>`;
  }

  function rfcPipelineSVG() {
    const steps = [
      ['1. Hypothesis', 'Who loses?', 'var(--accent)'],
      ['2. Spec RFC', 'Zero ambiguity', 'var(--violet)'],
      ['3. Clean Test', 'Fees + 1-bar lag', 'var(--amber)'],
      ['4. OOS Check', 'No curve-fit', 'var(--bull)'],
      ['5. Paper Trade', '50–100 logs', 'var(--accent)'],
      ['6. Live + Cap', 'Kill switch', 'var(--bear)']
    ];
    return `<svg viewBox="0 0 680 96" role="img" aria-label="6-Stage Strategy Engineering Pipeline">
      <rect width="680" height="96" rx="10" fill="var(--chart-bg)"/>
      ${steps.map(([t, s, c], i) => {
        const x = 16 + i * 110;
        return `<rect x="${x}" y="20" width="96" height="56" rx="8" fill="var(--surface)" stroke="${c}" stroke-width="1.6"/>
          <text x="${x + 48}" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="${c}">${t}</text>
          <text x="${x + 48}" y="60" text-anchor="middle" font-size="8.6" fill="var(--text-muted)">${s}</text>
          ${i < 5 ? `<text x="${x + 103}" y="52" text-anchor="middle" font-size="14" fill="var(--text-dim)">→</text>` : ''}`;
      }).join('')}
    </svg>`;
  }

  function losingStreakSVG() {
    // Approx prob of seeing at least one streak of k losses in 100 trades
    const data = [
      { lbl: '75% WR (Mean Rev)', wr: 0.75, k: 4, col: 'var(--bull)' },
      { lbl: '60% WR (Stat Arb)', wr: 0.60, k: 5, col: 'var(--accent)' },
      { lbl: '45% WR (Swing)', wr: 0.45, k: 7, col: 'var(--amber)' },
      { lbl: '35% WR (Turtle)', wr: 0.35, k: 9, col: 'var(--bear)' }
    ];
    // Compute exact expected streak probability via DP for 100 Bernoulli trials
    const streakProb = (lossP, k, n = 100) => {
      let dp = new Array(k).fill(0); dp[0] = 1;
      for (let t = 0; t < n; t++) {
        const ndp = new Array(k).fill(0);
        for (let s = 0; s < k; s++) {
          ndp[0] += dp[s] * (1 - lossP);
          if (s + 1 < k) ndp[s + 1] += dp[s] * lossP;
        }
        dp = ndp;
      }
      return (1 - dp.reduce((a, b) => a + b, 0)) * 100;
    };
    return `<svg viewBox="0 0 640 165" role="img" aria-label="Expected Losing Streak Probabilities in 100 Trades">
      <rect width="640" height="165" rx="10" fill="var(--chart-bg)"/>
      <text x="20" y="22" font-size="10.5" font-weight="700" fill="var(--text-muted)">Probability of Hitting a Brutal Losing Streak Within 100 Normal Trades (Exact Markov DP)</text>
      ${data.map((d, i) => {
        const p = streakProb(1 - d.wr, d.k, 100);
        const y = 44 + i * 28;
        const barW = (p / 100) * 340;
        return `<text x="20" y="${y + 13}" font-size="10" font-weight="600" fill="var(--text)">${d.lbl} — ${d.k} losses in a row</text>
          <rect x="235" y="${y}" width="340" height="18" rx="4" fill="var(--surface-2)"/>
          <rect x="235" y="${y}" width="${barW.toFixed(1)}" height="18" rx="4" fill="${d.col}" opacity="0.82"/>
          <text x="584" y="${y + 13}" font-size="10" font-weight="700" fill="${d.col}" font-family="var(--font-mono)">${p.toFixed(0)}%</text>`;
      }).join('')}
    </svg>`;
  }

  return {
    liquidityUShapeSVG, orderTypeGapSVG, equityShapesCompareSVG,
    liquiditySweepSVG, breakevenCurveSVG, kellyCurveSVG,
    redundancyDiagramSVG, thetaDecayCurveSVG, volSkewSVG,
    rfcPipelineSVG, losingStreakSVG
  };
})();
