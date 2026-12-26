// Reusable SVG Visual & Chart Engine (Candlesticks, Patterns, Indicators, Payoffs, Greeks, Monte Carlo, Scatter, Radar)
window.TA_VISUALS = (function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 1. Mini Candlestick Pattern SVG
  function candlestickSVG(pattern, w = 260, h = 135) {
    const bars = pattern.bars;
    const padX = 24, padY = 16;
    const step = (w - padX * 2) / bars.length;
    const mapY = v => h - padY - ((v - 10) / 86) * (h - padY * 2);
    const hiList = Array.isArray(pattern.highlightIdx) ? pattern.highlightIdx : [pattern.highlightIdx];

    let inner = `<rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>`;
    for (let g = 0; g < 4; g++) {
      const gy = padY + (g / 3) * (h - padY * 2);
      inner += `<line x1="${padX - 8}" y1="${gy}" x2="${w - padX + 8}" y2="${gy}" stroke="var(--chart-grid)" stroke-width="1"/>`;
    }

    bars.forEach((b, i) => {
      const cx = padX + step * i + step / 2;
      const bw = Math.min(20, step * 0.56);
      const bull = b.c >= b.o;
      const col = bull ? 'var(--bull)' : 'var(--bear)';
      const yTop = mapY(Math.max(b.o, b.c));
      const yBot = mapY(Math.min(b.o, b.c));
      const bodyH = Math.max(2.5, yBot - yTop);
      if (hiList.includes(i)) {
        inner += `<rect x="${cx - bw * 0.72}" y="${padY - 4}" width="${bw * 1.44}" height="${h - padY * 2 + 8}" rx="4" fill="var(--accent)" opacity="0.11"/>`;
      }
      inner += `<line x1="${cx}" y1="${mapY(b.h)}" x2="${cx}" y2="${mapY(b.l)}" stroke="${col}" stroke-width="1.8"/>`;
      inner += `<rect x="${cx - bw / 2}" y="${yTop}" width="${bw}" height="${bodyH}" rx="1.6" fill="${col}"/>`;
    });

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(pattern.name)} candlestick diagram">${inner}</svg>`;
  }

  // 2. Classic Chart Pattern SVG (Neckline + Breakout Dot + Measured Target)
  function chartPatternSVG(p, w = 360, h = 175) {
    const padX = 28, padY = 20;
    const pts = p.points;
    const mapX = i => padX + (i / (pts.length - 1)) * (w - padX * 2);
    const mapY = v => h - padY - (v / 100) * (h - padY * 2);
    const poly = pts.map((v, i) => `${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
    const bCol = p.bias.includes('Bull') ? 'var(--bull)' : p.bias.includes('Bear') ? 'var(--bear)' : 'var(--accent)';
    const keyY = mapY(p.keyY);
    const tgtY = mapY(p.targetY);
    const bx = mapX(p.breakIdx), by = mapY(pts[p.breakIdx]);

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(p.name)} chart pattern">
      <rect width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>
      <line x1="${padX}" y1="${keyY}" x2="${w - padX}" y2="${keyY}" stroke="var(--amber)" stroke-width="1.4" stroke-dasharray="5 4"/>
      <line x1="${bx}" y1="${tgtY}" x2="${w - padX}" y2="${tgtY}" stroke="${bCol}" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.8"/>
      <polyline points="${poly}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${bx}" cy="${by}" r="5" fill="${bCol}" stroke="var(--bg)" stroke-width="1.8"/>
      <rect x="${padX}" y="${keyY - 16}" width="118" height="13" rx="3" fill="var(--chart-bg)" opacity="0.94"/>
      <text x="${padX + 4}" y="${keyY - 6}" fill="var(--amber)" font-size="9" font-weight="700" font-family="var(--font-mono)">KEY LEVEL / NECKLINE</text>
      <rect x="${w - padX - 98}" y="${p.bias.includes('Bear') ? tgtY + 2 : tgtY - 14}" width="98" height="13" rx="3" fill="var(--chart-bg)" opacity="0.94"/>
      <text x="${w - padX - 4}" y="${tgtY + (p.bias.includes('Bear') ? 11.5 : -4.5)}" text-anchor="end" fill="${bCol}" font-size="9" font-weight="700" font-family="var(--font-mono)">MEASURED TARGET</text>
      <text x="${bx}" y="${by + (by < h / 2 ? -10 : 15)}" text-anchor="middle" fill="var(--text)" font-size="9.5" font-weight="700" style="paint-order:stroke;stroke:var(--chart-bg);stroke-width:4px">${esc(p.label)}</text>
    </svg>`;
  }

  // 3. Annotated Market Structure SVG (HH/HL/BOS/CHoCH)
  function marketStructureSVG() {
    const pts = [[30, 165], [90, 120], [130, 145], [205, 88], [248, 118], [330, 56], [385, 88], [440, 68], [505, 134], [550, 108], [625, 175]];
    const poly = pts.map(p => p.join(',')).join(' ');
    const labels = [
      { x: 90, y: 110, t: 'HH', c: 'var(--bull)' }, { x: 130, y: 162, t: 'HL', c: 'var(--bull)' },
      { x: 205, y: 78, t: 'HH', c: 'var(--bull)' }, { x: 248, y: 136, t: 'HL', c: 'var(--bull)' },
      { x: 330, y: 46, t: 'HH', c: 'var(--bull)' }, { x: 385, y: 106, t: 'HL', c: 'var(--amber)' },
      { x: 440, y: 58, t: 'LH (Exhaustion)', c: 'var(--bear)' }, { x: 505, y: 152, t: 'LL', c: 'var(--bear)' },
      { x: 550, y: 98, t: 'LH', c: 'var(--bear)' }, { x: 625, y: 192, t: 'LL', c: 'var(--bear)' }
    ];
    return `<svg viewBox="0 0 660 210" role="img" aria-label="Market Structure HH HL BOS CHoCH diagram">
      <rect width="660" height="210" rx="10" fill="var(--chart-bg)"/>
      <line x1="90" y1="120" x2="178" y2="120" stroke="var(--bull)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="134" y="114" font-size="9.5" text-anchor="middle" fill="var(--bull)" font-family="var(--font-mono)">BOS</text>
      <line x1="205" y1="88" x2="295" y2="88" stroke="var(--bull)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="250" y="82" font-size="9.5" text-anchor="middle" fill="var(--bull)" font-family="var(--font-mono)">BOS</text>
      <line x1="385" y1="88" x2="480" y2="88" stroke="var(--bear)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="456" y="102" font-size="10" font-weight="700" text-anchor="middle" fill="var(--bear)" font-family="var(--font-mono)">CHoCH!</text>
      <polyline points="${poly}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linejoin="round"/>
      ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--bg)" stroke="var(--accent)" stroke-width="2"/>`).join('')}
      ${labels.map(l => `<text x="${l.x}" y="${l.y}" text-anchor="middle" font-size="10" font-weight="700" fill="${l.c}" font-family="var(--font-mono)">${l.t}</text>`).join('')}
      <text x="165" y="24" font-size="11" font-weight="700" fill="var(--bull)">UPTREND PHASE (HH + HL)</text>
      <text x="515" y="24" font-size="11" font-weight="700" fill="var(--bear)">REVERSAL PHASE (LH + LL)</text>
    </svg>`;
  }

  // 4. Drawdown Recovery Asymmetry Curve
  function drawdownCurveSVG() {
    const w = 640, h = 215, px = 52, py = 24, pb = 34;
    const pts = [];
    for (let dd = 0; dd <= 80; dd += 2) {
      const rec = (dd / (100 - dd)) * 100;
      const x = px + (dd / 80) * (w - px - 24);
      const y = (h - pb) - Math.min(rec, 400) / 400 * (h - py - pb);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const milestones = [10, 25, 50, 75].map(dd => {
      const rec = (dd / (100 - dd)) * 100;
      const x = px + (dd / 80) * (w - px - 24);
      const y = (h - pb) - (rec / 400) * (h - py - pb);
      const col = dd >= 50 ? 'var(--bear)' : dd >= 25 ? 'var(--amber)' : 'var(--bull)';
      return `<circle cx="${x}" cy="${y}" r="4.5" fill="${col}"/>
        <text x="${x - 4}" y="${y - 9}" text-anchor="${dd > 60 ? 'end' : 'middle'}" font-size="10" font-weight="700" fill="${col}" font-family="var(--font-mono)">-${dd}% → +${Math.round(rec)}%</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Drawdown Recovery Asymmetry Curve">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      ${[0, 100, 200, 300, 400].map(v => {
        const y = (h - pb) - (v / 400) * (h - py - pb);
        return `<line x1="${px}" y1="${y}" x2="${w - 24}" y2="${y}" stroke="var(--chart-grid)"/>
          <text x="${px - 8}" y="${y + 3}" text-anchor="end" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">+${v}%</text>`;
      }).join('')}
      ${[0, 20, 40, 60, 80].map(d => {
        const x = px + (d / 80) * (w - px - 24);
        return `<text x="${x}" y="${h - 14}" text-anchor="middle" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">-${d}%</text>`;
      }).join('')}
      <polyline points="${pts.join(' ')}" fill="none" stroke="var(--bear)" stroke-width="2.8"/>
      ${milestones}
      <text x="${px + 8}" y="18" font-size="10.5" fill="var(--text-muted)">Gain Required to Recover vs. Account Drawdown (%)</text>
    </svg>`;
  }

  // 5. Interactive Multi-Indicator OHLC Chart SVG
  function interactiveOHLCChart(bars, opts = {}) {
    const w = 820, h = opts.showRSI ? 410 : 310;
    const px = 48, pr = 56, pt = 18;
    const mainH = 225, volH = 44, rsiTop = 305, rsiH = 78;
    const step = (w - px - pr) / bars.length;

    const ema20 = opts.ema20 ? TA_MATH.calcEMA(bars, 20) : null;
    const ema50 = opts.ema50 ? TA_MATH.calcEMA(bars, 50) : null;
    const bb = opts.bb ? TA_MATH.calcBollinger(bars, 20, 2) : null;
    const vwap = opts.vwap ? TA_MATH.calcVWAP(bars) : null;
    const rsi = opts.showRSI ? TA_MATH.calcRSI(bars, 14) : null;

    let minP = Infinity, maxP = -Infinity, maxV = 0;
    bars.forEach((b, i) => {
      if (b.l < minP) minP = b.l;
      if (b.h > maxP) maxP = b.h;
      if (b.v > maxV) maxV = b.v;
      if (bb && bb.upper[i] !== null) {
        if (bb.upper[i] > maxP) maxP = bb.upper[i];
        if (bb.lower[i] < minP) minP = bb.lower[i];
      }
    });
    const padP = (maxP - minP) * 0.08 || 1;
    minP -= padP; maxP += padP;
    const mapY = v => pt + (1 - (v - minP) / (maxP - minP)) * mainH;
    const mapX = i => px + i * step + step / 2;

    const linePath = (arr, color, dash = '') => {
      let d = '';
      arr.forEach((val, i) => {
        if (val === null) return;
        d += (d === '' ? 'M' : 'L') + `${mapX(i).toFixed(1)},${mapY(val).toFixed(1)} `;
      });
      return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
    };

    let svg = `<rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>`;
    for (let g = 0; g <= 4; g++) {
      const val = minP + (g / 4) * (maxP - minP);
      const y = mapY(val);
      svg += `<line x1="${px}" y1="${y}" x2="${w - pr}" y2="${y}" stroke="var(--chart-grid)"/>
        <text x="${w - pr + 6}" y="${y + 3}" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${val.toFixed(1)}</text>`;
    }

    // BB shaded region
    if (bb) {
      let topPts = [], botPts = [];
      for (let i = 0; i < bars.length; i++) {
        if (bb.upper[i] === null) continue;
        topPts.push(`${mapX(i).toFixed(1)},${mapY(bb.upper[i]).toFixed(1)}`);
        botPts.unshift(`${mapX(i).toFixed(1)},${mapY(bb.lower[i]).toFixed(1)}`);
      }
      if (topPts.length) {
        svg += `<polygon points="${topPts.concat(botPts).join(' ')}" fill="var(--violet)" opacity="0.1"/>`;
        svg += linePath(bb.upper, 'var(--violet)', '3 3') + linePath(bb.lower, 'var(--violet)', '3 3');
      }
    }

    // Candles + Volume
    const volBase = pt + mainH + 8 + volH;
    bars.forEach((b, i) => {
      const cx = mapX(i);
      const bw = Math.max(3, step * 0.6);
      const bull = b.c >= b.o;
      const col = bull ? 'var(--bull)' : 'var(--bear)';
      const yt = mapY(Math.max(b.o, b.c)), yb = mapY(Math.min(b.o, b.c));
      svg += `<line x1="${cx}" y1="${mapY(b.h)}" x2="${cx}" y2="${mapY(b.l)}" stroke="${col}" stroke-width="1.2"/>`;
      svg += `<rect x="${cx - bw / 2}" y="${yt}" width="${bw}" height="${Math.max(1.8, yb - yt)}" rx="1" fill="${col}"/>`;
      const vh = (b.v / maxV) * volH;
      svg += `<rect x="${cx - bw / 2}" y="${volBase - vh}" width="${bw}" height="${vh}" fill="${col}" opacity="0.32"/>`;
    });

    if (ema20) svg += linePath(ema20, 'var(--accent)');
    if (ema50) svg += linePath(ema50, 'var(--amber)');
    if (vwap) svg += linePath(vwap, 'var(--pink)', '5 3');

    // RSI Sub-pane
    if (opts.showRSI && rsi) {
      svg += `<rect x="${px}" y="${rsiTop}" width="${w - px - pr}" height="${rsiH}" fill="var(--surface)" opacity="0.35"/>`;
      [30, 50, 70].forEach(lvl => {
        const y = rsiTop + (1 - lvl / 100) * rsiH;
        svg += `<line x1="${px}" y1="${y}" x2="${w - pr}" y2="${y}" stroke="${lvl === 50 ? 'var(--chart-grid)' : 'var(--amber)'}" stroke-dasharray="${lvl === 50 ? '' : '3 3'}" opacity="0.65"/>
          <text x="${w - pr + 6}" y="${y + 3}" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">${lvl}</text>`;
      });
      let d = '';
      rsi.forEach((val, i) => {
        if (val === null) return;
        const y = rsiTop + (1 - val / 100) * rsiH;
        d += (d === '' ? 'M' : 'L') + `${mapX(i).toFixed(1)},${y.toFixed(1)} `;
      });
      svg += `<path d="${d}" fill="none" stroke="var(--violet)" stroke-width="1.8"/>`;
      svg += `<text x="${px + 6}" y="${rsiTop + 12}" font-size="10" font-weight="700" fill="var(--violet)" font-family="var(--font-mono)">RSI(14)</text>`;
    }

    // Legend
    const legItems = [];
    if (ema20) legItems.push(['EMA 20', 'var(--accent)']);
    if (ema50) legItems.push(['EMA 50', 'var(--amber)']);
    if (vwap) legItems.push(['VWAP', 'var(--pink)']);
    if (bb) legItems.push(['BB(20,2)', 'var(--violet)']);
    svg += legItems.map((it, idx) =>
      `<text x="${px + 6 + idx * 78}" y="14" font-size="10" font-weight="700" fill="${it[1]}" font-family="var(--font-mono)">● ${it[0]}</text>`
    ).join('');

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Interactive OHLC Candlestick & Indicator Chart">${svg}</svg>`;
  }

  // 6. Options Payoff Diagram (Expiration + T+0 Live Curve)
  function optionPayoffSVG(xs, expYs, nowYs, spot, netEntry) {
    const w = 680, h = 280, px = 56, pr = 20, py = 24, pb = 34;
    const allY = expYs.concat(nowYs).concat([0]);
    let minY = Math.min(...allY), maxY = Math.max(...allY);
    const padY = (maxY - minY) * 0.14 || 5;
    minY -= padY; maxY += padY;
    const minX = xs[0], maxX = xs[xs.length - 1];
    const mapX = x => px + ((x - minX) / (maxX - minX)) * (w - px - pr);
    const mapY = y => py + (1 - (y - minY) / (maxY - minY)) * (h - py - pb);
    const zeroY = mapY(0);

    // Profit/loss area fills for expiration curve
    const posPts = xs.map((x, i) => `${mapX(x).toFixed(1)},${mapY(Math.max(0, expYs[i])).toFixed(1)}`).join(' ');
    const negPts = xs.map((x, i) => `${mapX(x).toFixed(1)},${mapY(Math.min(0, expYs[i])).toFixed(1)}`).join(' ');
    const expPts = xs.map((x, i) => `${mapX(x).toFixed(1)},${mapY(expYs[i]).toFixed(1)}`).join(' ');
    const nowPts = xs.map((x, i) => `${mapX(x).toFixed(1)},${mapY(nowYs[i]).toFixed(1)}`).join(' ');
    const spotX = mapX(spot);

    let yTicks = '';
    for (let i = 0; i <= 4; i++) {
      const val = minY + (i / 4) * (maxY - minY);
      const y = mapY(val);
      yTicks += `<line x1="${px}" y1="${y}" x2="${w - pr}" y2="${y}" stroke="var(--chart-grid)"/>
        <text x="${px - 7}" y="${y + 3}" text-anchor="end" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${val >= 0 ? '+' : ''}${val.toFixed(1)}</text>`;
    }
    let xTicks = '';
    for (let i = 0; i <= 6; i++) {
      const val = minX + (i / 6) * (maxX - minX);
      xTicks += `<text x="${mapX(val)}" y="${h - 12}" text-anchor="middle" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${val.toFixed(0)}</text>`;
    }

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Options Payoff Diagram">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      ${yTicks}${xTicks}
      <line x1="${px}" y1="${zeroY}" x2="${w - pr}" y2="${zeroY}" stroke="var(--border-strong)" stroke-width="1.4"/>
      <polygon points="${mapX(minX)},${zeroY} ${posPts} ${mapX(maxX)},${zeroY}" fill="var(--bull)" opacity="0.16"/>
      <polygon points="${mapX(minX)},${zeroY} ${negPts} ${mapX(maxX)},${zeroY}" fill="var(--bear)" opacity="0.16"/>
      <line x1="${spotX}" y1="${py}" x2="${spotX}" y2="${h - pb}" stroke="var(--amber)" stroke-width="1.3" stroke-dasharray="4 3"/>
      <text x="${spotX}" y="${py - 7}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--amber)" font-family="var(--font-mono)">SPOT ${spot}</text>
      <polyline points="${expPts}" fill="none" stroke="var(--text)" stroke-width="2.4"/>
      <polyline points="${nowPts}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="5 3"/>
      <text x="${px + 8}" y="${py + 12}" font-size="10" font-weight="700" fill="var(--text)" font-family="var(--font-mono)">— Expiration PnL</text>
      <text x="${px + 125}" y="${py + 12}" font-size="10" font-weight="700" fill="var(--accent)" font-family="var(--font-mono)">-- T+0 (Now / Post-IV)</text>
      <text x="${w - pr}" y="${py + 12}" text-anchor="end" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${netEntry >= 0 ? 'Net Debit: ' : 'Net Credit: '}${Math.abs(netEntry).toFixed(2)}</text>
    </svg>`;
  }

  // 7. Single-Line Greek Curve SVG
  function greekCurveSVG(xs, ys, label, color, spot) {
    const w = 320, h = 135, px = 42, pr = 12, py = 20, pb = 22;
    let minY = Math.min(...ys), maxY = Math.max(...ys);
    if (Math.abs(maxY - minY) < 1e-6) { minY -= 0.1; maxY += 0.1; }
    const pad = (maxY - minY) * 0.15;
    minY -= pad; maxY += pad;
    const minX = xs[0], maxX = xs[xs.length - 1];
    const mapX = x => px + ((x - minX) / (maxX - minX)) * (w - px - pr);
    const mapY = y => py + (1 - (y - minY) / (maxY - minY)) * (h - py - pb);
    const pts = xs.map((x, i) => `${mapX(x).toFixed(1)},${mapY(ys[i]).toFixed(1)}`).join(' ');
    const spotX = mapX(spot);
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)} Greek curve">
      <rect width="${w}" height="${h}" rx="8" fill="var(--chart-bg)"/>
      <line x1="${spotX}" y1="${py}" x2="${spotX}" y2="${h - pb}" stroke="var(--amber)" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="${px - 5}" y="${mapY(maxY - pad) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">${(maxY - pad).toFixed(2)}</text>
      <text x="${px - 5}" y="${mapY(minY + pad) + 3}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">${(minY + pad).toFixed(2)}</text>
      <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.2"/>
      <text x="${px}" y="13" font-size="10.5" font-weight="700" fill="${color}" font-family="var(--font-mono)">${esc(label)}</text>
      <text x="${w - pr}" y="${h - 6}" text-anchor="end" font-size="9" fill="var(--text-dim)" font-family="var(--font-mono)">Spot →</text>
    </svg>`;
  }

  // 8. Strategy Comparison Scatter Plot (Win Rate % vs Profit Factor)
  function strategyScatterSVG(strategies, selectedId) {
    const w = 740, h = 290, px = 56, pr = 28, py = 24, pb = 38;
    const minX = 28, maxX = 88, minY = 1.25, maxY = 2.15;
    const mapX = v => px + ((v - minX) / (maxX - minX)) * (w - px - pr);
    const mapY = v => py + (1 - (v - minY) / (maxY - minY)) * (h - py - pb);

    let grid = '';
    for (let x = 30; x <= 85; x += 10) {
      grid += `<line x1="${mapX(x)}" y1="${py}" x2="${mapX(x)}" y2="${h - pb}" stroke="var(--chart-grid)"/>
        <text x="${mapX(x)}" y="${h - 16}" text-anchor="middle" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${x}%</text>`;
    }
    [1.3, 1.5, 1.7, 1.9, 2.1].forEach(y => {
      grid += `<line x1="${px}" y1="${mapY(y)}" x2="${w - pr}" y2="${mapY(y)}" stroke="var(--chart-grid)"/>
        <text x="${px - 8}" y="${mapY(y) + 3}" text-anchor="end" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">${y.toFixed(1)}</text>`;
    });

    const labelMeta = {
      'connors-rsi2': { lbl: 'RSI(2)', dx: 0, dy: -4, side: 'top' },
      'turtle-donchian': { lbl: 'Turtle', dx: 0, dy: -4, side: 'top' },
      'ema-pullback-swing': { lbl: 'EMA Pullback', dx: 0, dy: -4, side: 'top' },
      'volatility-squeeze-breakout': { lbl: 'BB Squeeze', dx: 0, dy: -4, side: 'top' },
      'vwap-orb-intraday': { lbl: 'ORB+VWAP', dx: -16, dy: 12, side: 'bot' },
      'pairs-stat-arb': { lbl: 'Pairs Arb', dx: 0, dy: 12, side: 'bot' },
      'options-iron-condor': { lbl: 'Iron Condor', dx: 2, dy: 12, side: 'bot' },
      'options-short-strangle': { lbl: 'Short Strangle', dx: -6, dy: -4, side: 'top' },
      'options-bull-put-spread': { lbl: 'Bull Put', dx: 0, dy: 12, side: 'bot' },
      'options-debit-spread': { lbl: 'Debit Spread', dx: 18, dy: 12, side: 'bot' },
      'double-bottom-breakout': { lbl: 'Pattern Retest', dx: 0, dy: -4, side: 'top' }
    };

    const dots = strategies.map(s => {
      const cx = mapX(s.stats.winRate), cy = mapY(s.stats.profitFactor);
      const r = 7 + Math.min(10, Math.max(0, s.stats.expectancyR * 18));
      const isOpt = s.category.includes('Options');
      const isMR = s.category.includes('Mean') || s.category.includes('Pairs');
      const col = isOpt ? 'var(--violet)' : isMR ? 'var(--bull)' : 'var(--accent)';
      const sel = s.id === selectedId;
      const lm = labelMeta[s.id] || { lbl: s.name.split(' ')[0], dx: 0, dy: -4, side: 'top' };
      const ty = lm.side === 'bot' ? cy + r + lm.dy : cy - r + lm.dy;
      return `<g class="scatter-dot" data-sid="${s.id}" style="cursor:pointer">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" opacity="${sel ? 0.92 : 0.62}" stroke="${sel ? '#fff' : col}" stroke-width="${sel ? 2.4 : 1.2}"/>
        <text x="${cx + lm.dx}" y="${ty}" text-anchor="middle" font-size="9.5" font-weight="${sel ? 700 : 600}" fill="${sel ? 'var(--text)' : 'var(--text-muted)'}" style="paint-order:stroke;stroke:var(--chart-bg);stroke-width:3.5px">${esc(lm.lbl)}</text>
      </g>`;
    }).join('');

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Strategy Win Rate vs Profit Factor Scatter">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      ${grid}
      <text x="${(px + w - pr) / 2}" y="${h - 2}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">Empirical Win Rate (%) →</text>
      <text x="16" y="${(py + h - pb) / 2}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)" transform="rotate(-90 16 ${(py + h - pb) / 2})">Profit Factor →</text>
      ${dots}
    </svg>`;
  }

  // 9. Monte Carlo Fan Chart SVG
  function monteCarloFanSVG(mc) {
    const w = 720, h = 265, px = 62, pr = 18, py = 18, pb = 30;
    const maxV = Math.max(mc.p95Final * 1.05, ...mc.bands.p95, mc.startCapital * 1.2);
    const minV = 0;
    const mapX = i => px + (i / mc.trades) * (w - px - pr);
    const mapY = v => py + (1 - (v - minV) / (maxV - minV)) * (h - py - pb);
    const poly = (arr) => arr.map((v, i) => `${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
    const area = (hi, lo) => poly(hi) + ' ' + lo.slice().reverse().map((v, i) => `${mapX(mc.trades - i).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const val = (i / 4) * maxV;
      const y = mapY(val);
      grid += `<line x1="${px}" y1="${y}" x2="${w - pr}" y2="${y}" stroke="var(--chart-grid)"/>
        <text x="${px - 7}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="var(--text-dim)" font-family="var(--font-mono)">${(val / 1000).toFixed(0)}k</text>`;
    }
    const sampleLines = mc.samplePaths.slice(0, 18).map(p =>
      `<polyline points="${poly(p)}" fill="none" stroke="var(--accent)" stroke-width="0.9" opacity="0.18"/>`
    ).join('');

    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Monte Carlo Equity Fan Chart">
      <rect width="${w}" height="${h}" rx="10" fill="var(--chart-bg)"/>
      ${grid}
      <line x1="${px}" y1="${mapY(mc.startCapital)}" x2="${w - pr}" y2="${mapY(mc.startCapital)}" stroke="var(--amber)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <polygon points="${area(mc.bands.p95, mc.bands.p5)}" fill="var(--accent)" opacity="0.12"/>
      <polygon points="${area(mc.bands.p75, mc.bands.p25)}" fill="var(--bull)" opacity="0.18"/>
      ${sampleLines}
      <polyline points="${poly(mc.bands.p95)}" fill="none" stroke="var(--bull)" stroke-width="1.4" stroke-dasharray="3 3"/>
      <polyline points="${poly(mc.bands.p50)}" fill="none" stroke="var(--text)" stroke-width="2.4"/>
      <polyline points="${poly(mc.bands.p5)}" fill="none" stroke="var(--bear)" stroke-width="1.8" stroke-dasharray="3 3"/>
      <text x="${px + 8}" y="${py + 12}" font-size="10" fill="var(--bull)" font-family="var(--font-mono)">p95</text>
      <text x="${px + 42}" y="${py + 12}" font-size="10" fill="var(--text)" font-family="var(--font-mono)">p50 Median</text>
      <text x="${px + 120}" y="${py + 12}" font-size="10" fill="var(--bear)" font-family="var(--font-mono)">p5 Worst</text>
      <text x="${(px + w - pr) / 2}" y="${h - 8}" text-anchor="middle" font-size="10" fill="var(--text-dim)" font-family="var(--font-mono)">Trades Simulated (0 → ${mc.trades})</text>
    </svg>`;
  }

  // 10. Scorecard Radar Chart SVG
  function radarChartSVG(moduleStats) {
    const size = 290, cx = size / 2, cy = size / 2, r = 98;
    const n = moduleStats.length;
    const ang = i => (Math.PI * 2 * i) / n - Math.PI / 2;

    let rings = [0.25, 0.5, 0.75, 1].map(f => {
      const pts = moduleStats.map((_, i) => `${(cx + Math.cos(ang(i)) * r * f).toFixed(1)},${(cy + Math.sin(ang(i)) * r * f).toFixed(1)}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border-strong)" stroke-width="1"/>`;
    }).join('');

    let axes = moduleStats.map((m, i) => {
      const x = cx + Math.cos(ang(i)) * r;
      const y = cy + Math.sin(ang(i)) * r;
      const lx = cx + Math.cos(ang(i)) * (r + 22);
      const ly = cy + Math.sin(ang(i)) * (r + 22);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--chart-grid)"/>
        <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-muted)" font-family="var(--font-mono)">${esc(m.code)} (${m.mastery}%)</text>`;
    }).join('');

    const valPts = moduleStats.map((m, i) => {
      const f = Math.max(0.06, m.mastery / 100);
      return `${(cx + Math.cos(ang(i)) * r * f).toFixed(1)},${(cy + Math.sin(ang(i)) * r * f).toFixed(1)}`;
    }).join(' ');

    return `<svg viewBox="0 0 ${size} ${size}" style="display:block;max-width:310px;width:100%;margin:0 auto" role="img" aria-label="Module Mastery Radar Chart">
      ${rings}${axes}
      <polygon points="${valPts}" fill="var(--accent)" opacity="0.28" stroke="var(--accent)" stroke-width="2.2"/>
      ${moduleStats.map((m, i) => {
        const f = Math.max(0.06, m.mastery / 100);
        return `<circle cx="${(cx + Math.cos(ang(i)) * r * f).toFixed(1)}" cy="${(cy + Math.sin(ang(i)) * r * f).toFixed(1)}" r="4" fill="var(--accent)"/>`;
      }).join('')}
    </svg>`;
  }

  return {
    candlestickSVG, chartPatternSVG, marketStructureSVG, drawdownCurveSVG,
    interactiveOHLCChart, optionPayoffSVG, greekCurveSVG, strategyScatterSVG,
    monteCarloFanSVG, radarChartSVG
  };
})();
