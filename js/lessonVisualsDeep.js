// Additional Textbook SVG Diagrams for Deep Theory Modules (M0–M9)
Object.assign(window.TA_LESSON_VISUALS, {
  wyckoffCycleSVG() {
    return `<svg viewBox="0 0 700 205" role="img" aria-label="Wyckoff Accumulation Markup Distribution Markdown Cycle">
      <rect width="700" height="205" rx="10" fill="var(--chart-bg)"/>
      <!-- Phase bands -->
      <rect x="20" y="28" width="160" height="145" rx="6" fill="var(--accent)" opacity="0.06"/>
      <rect x="180" y="28" width="165" height="145" rx="6" fill="var(--bull)" opacity="0.07"/>
      <rect x="345" y="28" width="175" height="145" rx="6" fill="var(--amber)" opacity="0.07"/>
      <rect x="520" y="28" width="160" height="145" rx="6" fill="var(--bear)" opacity="0.07"/>
      <!-- Path -->
      <polyline points="26,88 54,132 82,112 108,136 132,110 150,152 178,108 220,88 242,102 288,64 316,74 345,48 378,72 410,46 446,70 470,34 510,74 550,114 574,98 616,144 646,132 674,162"
        fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Key annotations -->
      <circle cx="150" cy="152" r="5" fill="var(--bull)"/>
      <text x="150" y="168" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--bull)">SPRING (Shakeout)</text>
      <circle cx="470" cy="34" r="5" fill="var(--bear)"/>
      <text x="468" y="24" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--bear)">UTAD (Upthrust Trap)</text>
      <text x="100" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">1. ACCUMULATION</text>
      <text x="262" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--bull)">2. MARKUP (Stage 2)</text>
      <text x="432" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--amber)">3. DISTRIBUTION</text>
      <text x="600" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--bear)">4. MARKDOWN (Stage 4)</text>
      <text x="350" y="191" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">Smart money accumulates quietly at lows (Spring sweeps stops), rides Markup, distributes into euphoria (UTAD), exits before Markdown.</text>
    </svg>`;
  },

  gapTypesSVG() {
    const items = [
      { t: 'Common Gap', d: 'Low vol inside range — fills quickly', pts: '14,72 34,64 52,70 70,50 90,62 110,70', gx: 52, gy1: 70, gy2: 50, col: 'var(--text-muted)' },
      { t: 'Breakaway Gap', d: 'High vol exiting base — rarely fills', pts: '14,78 36,76 54,78 72,46 92,34 114,22', gx: 54, gy1: 78, gy2: 46, col: 'var(--bull)' },
      { t: 'Runaway Gap', d: 'Mid-trend continuation surge', pts: '14,82 38,68 54,58 72,38 92,28 114,18', gx: 54, gy1: 58, gy2: 38, col: 'var(--accent)' },
      { t: 'Exhaustion Gap', d: 'Blow-off climax → sharp reversal!', pts: '14,78 38,60 58,42 74,18 94,48 114,74', gx: 58, gy1: 42, gy2: 18, col: 'var(--bear)' }
    ];
    return `<svg viewBox="0 0 680 130" role="img" aria-label="Four Classic Price Gap Types">
      <rect width="680" height="130" rx="10" fill="var(--chart-bg)"/>
      ${items.map((it, i) => {
        const ox = 16 + i * 166;
        return `<g transform="translate(${ox},14)">
          <rect width="152" height="102" rx="7" fill="var(--surface)" stroke="var(--border)"/>
          <polyline points="${it.pts}" fill="none" stroke="${it.col}" stroke-width="2.2"/>
          <rect x="${it.gx + 2}" y="${Math.min(it.gy1, it.gy2)}" width="14" height="${Math.abs(it.gy1 - it.gy2)}" fill="var(--amber)" opacity="0.35"/>
          <text x="10" y="16" font-size="9.5" font-weight="700" fill="${it.col}">${it.t}</text>
          <text x="10" y="94" font-size="8" fill="var(--text-muted)">${it.d}</text>
        </g>`;
      }).join('')}
    </svg>`;
  },

  fatTailsSVG() {
    const w = 680, h = 185, px = 42, pr = 22, py = 24, pb = 32;
    const gauss = [], fat = [];
    for (let i = -40; i <= 40; i++) {
      const z = i / 10;
      const g = Math.exp(-0.5 * z * z);
      const f = 0.72 * Math.exp(-0.5 * (z / 0.85) ** 2) + 0.16 / (1 + z * z * 0.65);
      const x = px + ((i + 40) / 80) * (w - px - pr);
      gauss.push(`${x.toFixed(1)},${(py + (1 - g) * (h - py - pb)).toFixed(1)}`);
      fat.push(`${x.toFixed(1)},${(py + (1 - f) * (h - py - pb)).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Gaussian Normal Distribution vs Fat-Tailed Market Returns">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      <polyline points="${gauss.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="${fat.join(' ')}" fill="none" stroke="var(--bear)" stroke-width="2.6"/>
      <rect x="${px + 12}" y="${h - pb - 48}" width="150" height="32" rx="4" fill="var(--bear-soft)" stroke="var(--bear)"/>
      <text x="${px + 87}" y="${h - pb - 34}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--bear)">FAT LEFT TAIL (Crashes!)</text>
      <text x="${px + 87}" y="${h - pb - 21}" text-anchor="middle" font-size="8" fill="var(--text-muted)">5σ events hit far more often</text>
      <text x="${w / 2}" y="16" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-muted)">Why "Normal Bell Curve" Risk Models Blow Up in Real Markets</text>
      <text x="${w - pr}" y="${py + 16}" text-anchor="end" font-size="9" fill="var(--accent)" font-family="var(--font-mono)">-- Gaussian Normal</text>
      <text x="${w - pr}" y="${py + 30}" text-anchor="end" font-size="9" fill="var(--bear)" font-family="var(--font-mono)">— Real Market (Fat Tails)</text>
      <text x="${w / 2}" y="${h - 12}" text-anchor="middle" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">← -4σ (Crash)          0σ (Avg Day)          +4σ (Melt-up) →</text>
    </svg>`;
  },

  divergenceSVG() {
    return `<svg viewBox="0 0 680 185" role="img" aria-label="Regular Bullish and Bearish RSI Divergence">
      <rect width="680" height="185" rx="10" fill="var(--chart-bg)"/>
      <line x1="340" y1="14" x2="340" y2="170" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <!-- Bullish Divergence -->
      <text x="28" y="22" font-size="10.5" font-weight="700" fill="var(--bull)">REGULAR BULLISH DIVERGENCE</text>
      <polyline points="30,48 90,82 145,56 215,96 290,42" fill="none" stroke="var(--text)" stroke-width="2.2"/>
      <line x1="90" y1="82" x2="215" y2="96" stroke="var(--bear)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <text x="150" y="102" font-size="8.5" fill="var(--bear)" font-family="var(--font-mono)">Price: Lower Low</text>
      <polyline points="30,122 90,162 145,134 215,148 290,118" fill="none" stroke="var(--violet)" stroke-width="2"/>
      <line x1="90" y1="162" x2="215" y2="148" stroke="var(--bull)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="150" y="172" font-size="8.5" fill="var(--bull)" font-family="var(--font-mono)">RSI: Higher Low (Seller Exhaustion)</text>
      <!-- Bearish Divergence -->
      <text x="368" y="22" font-size="10.5" font-weight="700" fill="var(--bear)">REGULAR BEARISH DIVERGENCE</text>
      <polyline points="370,88 430,52 485,78 555,34 635,96" fill="none" stroke="var(--text)" stroke-width="2.2"/>
      <line x1="430" y1="52" x2="555" y2="34" stroke="var(--bull)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <text x="488" y="34" font-size="8.5" fill="var(--bull)" font-family="var(--font-mono)">Price: Higher High</text>
      <polyline points="370,152 430,118 485,144 555,134 635,164" fill="none" stroke="var(--violet)" stroke-width="2"/>
      <line x1="430" y1="118" x2="555" y2="134" stroke="var(--bear)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="490" y="172" font-size="8.5" fill="var(--bear)" font-family="var(--font-mono)">RSI: Lower High (Buyer Exhaustion)</text>
    </svg>`;
  },

  oiQuadrantSVG() {
    return `<svg viewBox="0 0 680 150" role="img" aria-label="4-Quadrant Open Interest Interpretation Matrix">
      <rect width="680" height="150" rx="10" fill="var(--chart-bg)"/>
      ${[
        [18, 16, 'PRICE ↑  +  OI ↑', 'LONG BUILDUP', 'Fresh institutional buyers entering aggressively (Bullish continuation).', 'var(--bull)'],
        [348, 16, 'PRICE ↓  +  OI ↑', 'SHORT BUILDUP', 'Fresh short sellers piling in aggressively (Bearish continuation).', 'var(--bear)'],
        [18, 80, 'PRICE ↑  +  OI ↓', 'SHORT COVERING', 'Trapped shorts buying back to exit — rally can stall once covered!', 'var(--amber)'],
        [348, 80, 'PRICE ↓  +  OI ↓', 'LONG UNWINDING', 'Longs booking profits / exiting — often healthier than fresh shorting.', 'var(--accent)']
      ].map(([x, y, h, t, d, c]) =>
        `<rect x="${x}" y="${y}" width="314" height="54" rx="8" fill="var(--surface)" stroke="${c}" stroke-width="1.5"/>
         <text x="${x + 12}" y="${y + 19}" font-size="9.5" font-weight="700" fill="${c}" font-family="var(--font-mono)">${h}</text>
         <text x="${x + 302}" y="${y + 19}" text-anchor="end" font-size="9.5" font-weight="700" fill="${c}">${t}</text>
         <text x="${x + 12}" y="${y + 39}" font-size="8.8" fill="var(--text-muted)">${d}</text>`
      ).join('')}
    </svg>`;
  },

  sectorCycleSVG() {
    const w = 680, h = 165, px = 30, pr = 30;
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const y = 92 - Math.sin(t * Math.PI * 2 - Math.PI / 2) * 44;
      pts.push(`${(px + t * (w - px - pr)).toFixed(1)},${y.toFixed(1)}`);
    }
    const labels = [
      [105, 118, 'EARLY RECOVERY', 'Financials · Consumer Disc.', 'var(--bull)'],
      [255, 38, 'MID EXPANSION', 'Tech · Industrials', 'var(--accent)'],
      [425, 38, 'LATE / INFLATION', 'Energy · Materials · Metals', 'var(--amber)'],
      [568, 118, 'RECESSION', 'Staples · Healthcare · Utils', 'var(--violet)']
    ];
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Business Cycle Sector Rotation">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      <line x1="${px}" y1="92" x2="${w - pr}" y2="92" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.6"/>
      ${labels.map(([x, y, t, s, c]) => `<rect x="${x - 72}" y="${y - 16}" width="144" height="32" rx="6" fill="var(--surface)" stroke="${c}"/>
        <text x="${x}" y="${y - 3}" text-anchor="middle" font-size="8.8" font-weight="700" fill="${c}">${t}</text>
        <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="8" fill="var(--text-muted)">${s}</text>`).join('')}
      <text x="${w / 2}" y="152" text-anchor="middle" font-size="9" fill="var(--text-dim)">Equity markets typically LEAD the real economy by ~6–9 months (forward-looking pricing).</text>
    </svg>`;
  },

  futuresCurveSVG() {
    return `<svg viewBox="0 0 680 150" role="img" aria-label="Futures Contango vs Backwardation Curves">
      <rect width="680" height="150" rx="10" fill="var(--chart-bg)"/>
      <line x1="340" y1="16" x2="340" y2="134" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
      <text x="28" y="24" font-size="10.5" font-weight="700" fill="var(--bull)">CONTANGO (Normal: F &gt; Spot)</text>
      <polyline points="38,108 110,92 185,78 260,64 316,54" fill="none" stroke="var(--bull)" stroke-width="2.6"/>
      ${[[38, 108, 'Spot'], [110, 92, 'M1'], [185, 78, 'M2'], [260, 64, 'M3']].map(([x, y, l]) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--bull)"/><text x="${x}" y="${y + 15}" text-anchor="middle" font-size="8.5" fill="var(--text-dim)" font-family="var(--font-mono)">${l}</text>`).join('')}
      <text x="28" y="136" font-size="8.6" fill="var(--text-muted)">Reflects interest rate + storage carry cost; long roll yield is negative.</text>
      <text x="366" y="24" font-size="10.5" font-weight="700" fill="var(--bear)">BACKWARDATION (F &lt; Spot)</text>
      <polyline points="376,54 448,72 522,88 596,102 652,110" fill="none" stroke="var(--bear)" stroke-width="2.6"/>
      ${[[376, 54, 'Spot'], [448, 72, 'M1'], [522, 88, 'M2'], [596, 102, 'M3']].map(([x, y, l]) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--bear)"/><text x="${x}" y="${y + 15}" text-anchor="middle" font-size="8.5" fill="var(--text-dim)" font-family="var(--font-mono)">${l}</text>`).join('')}
      <text x="366" y="136" font-size="8.6" fill="var(--text-muted)">Tight immediate supply / big dividends / panic hedge demand.</text>
    </svg>`;
  },

  algoArchSVG() {
    const boxes = [
      ['Market Data', 'WS / REST / DB', 'var(--accent)'],
      ['Signal Engine', 'Alpha + Regime', 'var(--violet)'],
      ['Risk Gate', 'Heat / -2R Cap', 'var(--amber)'],
      ['OMS / Broker', 'Limit / Bracket', 'var(--bull)'],
      ['Observability', 'Logs + Alerts', 'var(--bear)']
    ];
    return `<svg viewBox="0 0 680 96" role="img" aria-label="Automated Algo Trading Architecture Pipeline">
      <rect width="680" height="96" rx="10" fill="var(--chart-bg)"/>
      ${boxes.map(([t, s, c], i) => {
        const x = 18 + i * 132;
        return `<rect x="${x}" y="20" width="114" height="56" rx="8" fill="var(--surface)" stroke="${c}" stroke-width="1.6"/>
          <text x="${x + 57}" y="44" text-anchor="middle" font-size="10.2" font-weight="700" fill="${c}">${t}</text>
          <text x="${x + 57}" y="60" text-anchor="middle" font-size="8.5" fill="var(--text-muted)" font-family="var(--font-mono)">${s}</text>
          ${i < 4 ? `<text x="${x + 123}" y="52" text-anchor="middle" font-size="14" fill="var(--text-dim)">→</text>` : ''}`;
      }).join('')}
    </svg>`;
  }
});
