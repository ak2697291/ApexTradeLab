// Live Code-Generated Visual & Diagram Renderer for Apex AI
// Turns structured Visual Specs from the Visual Designer Agent (plus safe sanitized custom SVGs)
// into crisp, animated, theme-matched interactive SVG diagrams with Expand & Download SVG actions.
window.TA_AI_VISUALS = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function colorVar(tone) {
    const map = {
      bull: 'var(--bull)',
      bear: 'var(--bear)',
      accent: 'var(--accent)',
      violet: 'var(--violet)',
      amber: 'var(--amber)',
      primary: 'var(--accent-strong)',
      muted: 'var(--text-dim)'
    };
    return map[(tone || '').toLowerCase()] || 'var(--accent)';
  }

  function toneHexForExport(styleStr) {
    // Keep CSS vars inside live DOM; Download SVG substitutes computed theme colors cleanly!
    return styleStr;
  }

  function sanitizeSvg(rawSvg) {
    if (!rawSvg || typeof rawSvg !== 'string') return '';
    let s = rawSvg.trim();
    const m = s.match(/<svg[\s\S]*?<\/svg>/i);
    if (!m) return '';
    s = m[0];
    // Strip dangerous/external elements and inline event handlers
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
    s = s.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
    s = s.replace(/<style[\s\S]*?<\/style>/gi, '');
    s = s.replace(/<image[\s\S]*?\/?>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/\s(xlink:)?href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, (match, _pre, val) => {
      return /^["']?#/.test(val) ? match : '';
    });
    // Ensure responsive sizing and clean viewBox
    if (!/viewBox=/i.test(s)) {
      s = s.replace(/<svg/i, '<svg viewBox="0 0 520 260"');
    }
    s = s.replace(/\swidth="[^"]*"/i, '').replace(/\sheight="[^"]*"/i, '');
    s = s.replace(/<svg/i, '<svg class="ai-vis-svg" preserveAspectRatio="xMidYMid meet"');
    return s;
  }

  // 1. Candlestick Chart with Entry / Stop / Target levels + optional EMA line
  function renderCandles(spec) {
    const candles = (Array.isArray(spec.candles) ? spec.candles : []).filter(c =>
      c && isFinite(+c.o) && isFinite(+c.h) && isFinite(+c.l) && isFinite(+c.c)
    ).slice(0, 24);
    if (candles.length < 3) return '';

    const levels = (Array.isArray(spec.levels) ? spec.levels : []).filter(l => l && isFinite(+l.price));
    const W = 560, H = 264, padL = 16, padR = 132, padT = 22, padB = 34;
    const allPrices = candles.flatMap(c => [+c.h, +c.l]).concat(levels.map(l => +l.price));
    let minP = Math.min(...allPrices), maxP = Math.max(...allPrices);
    const span = Math.max(1e-6, maxP - minP);
    minP -= span * 0.12;
    maxP += span * 0.12;
    const toY = p => padT + (1 - (p - minP) / (maxP - minP)) * (H - padT - padB);
    const plotW = W - padL - padR;
    const step = plotW / candles.length;
    const bw = Math.max(6, Math.min(22, step * 0.58));

    // Collision-free vertical layout for right-axis level pills (two-pass relaxation + leader lines)
    const PILL_H = 18;
    const MIN_GAP = 22;
    const pillItems = levels.map(lv => {
      const priceNum = +lv.price;
      const lineY = toY(priceNum);
      const priceStr = priceNum >= 100 ? priceNum.toFixed(0) : priceNum.toFixed(2);
      const rawLabel = String(lv.label || '').trim();
      const shortLabel = rawLabel.length > 12 ? rawLabel.slice(0, 11) + '…' : rawLabel;
      const label = `${shortLabel} ${priceStr}`.trim();
      return {
        lineY,
        labelY: lineY,
        col: colorVar(lv.tone || 'accent'),
        label,
        tone: (lv.tone || 'accent').toLowerCase()
      };
    }).sort((a, b) => a.lineY - b.lineY);

    // Forward pass: push overlapping lower pills downward
    for (let i = 1; i < pillItems.length; i++) {
      if (pillItems[i].labelY - pillItems[i - 1].labelY < MIN_GAP) {
        pillItems[i].labelY = pillItems[i - 1].labelY + MIN_GAP;
      }
    }
    // Backward pass: clamp within plot bottom and cascade upward
    const maxPillY = H - padB + 4;
    const minPillY = padT - 6;
    if (pillItems.length && pillItems[pillItems.length - 1].labelY > maxPillY) {
      pillItems[pillItems.length - 1].labelY = maxPillY;
      for (let i = pillItems.length - 2; i >= 0; i--) {
        if (pillItems[i + 1].labelY - pillItems[i].labelY < MIN_GAP) {
          pillItems[i].labelY = pillItems[i + 1].labelY - MIN_GAP;
        }
      }
    }
    if (pillItems.length && pillItems[0].labelY < minPillY) {
      pillItems[0].labelY = minPillY;
      for (let i = 1; i < pillItems.length; i++) {
        if (pillItems[i].labelY - pillItems[i - 1].labelY < MIN_GAP) {
          pillItems[i].labelY = pillItems[i - 1].labelY + MIN_GAP;
        }
      }
    }

    // Draw grid ticks only where no level pill collides nearby
    const grid = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + f * (H - padT - padB);
      const pv = maxP - f * (maxP - minP);
      const hidesTick = pillItems.some(pi => Math.abs(pi.labelY - y) < 15);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1"/>
        ${hidesTick ? '' : `<text x="${W - padR + 10}" y="${(y + 3.5).toFixed(1)}" fill="var(--text-dim)" font-size="9.5" font-family="var(--font-mono)">${pv >= 100 ? pv.toFixed(0) : pv.toFixed(2)}</text>`}`;
    }).join('');

    const levelSvg = pillItems.map(pi => {
      const xEnd = W - padR;
      const pillX = xEnd + 8;
      const leader = Math.abs(pi.labelY - pi.lineY) > 1.5
        ? `<polyline points="${xEnd},${pi.lineY.toFixed(1)} ${xEnd + 4},${pi.labelY.toFixed(1)} ${pillX},${pi.labelY.toFixed(1)}" fill="none" stroke="${pi.col}" stroke-width="1.3" opacity="0.85"/>`
        : `<line x1="${xEnd}" y1="${pi.lineY.toFixed(1)}" x2="${pillX}" y2="${pi.lineY.toFixed(1)}" stroke="${pi.col}" stroke-width="1.4"/>`;
      return `<line x1="${padL}" y1="${pi.lineY.toFixed(1)}" x2="${xEnd}" y2="${pi.lineY.toFixed(1)}" stroke="${pi.col}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.9"/>
        ${leader}
        <rect x="${pillX}" y="${(pi.labelY - PILL_H / 2).toFixed(1)}" width="${padR - 14}" height="${PILL_H}" rx="5" fill="${pi.col}"/>
        <text class="ai-lv-txt ${pi.tone === 'amber' ? 'amber' : ''}" x="${pillX + 7}" y="${(pi.labelY + 3.5).toFixed(1)}" font-size="9" font-weight="800" font-family="var(--font-mono)">${esc(pi.label.slice(0, 18))}</text>`;
    }).join('');

    const barSvg = candles.map((c, i) => {
      const cx = padL + i * step + step / 2;
      const bull = +c.c >= +c.o;
      const col = bull ? 'var(--bull)' : 'var(--bear)';
      const top = toY(Math.max(+c.o, +c.c));
      const bot = toY(Math.min(+c.o, +c.c));
      const bh = Math.max(2.5, bot - top);
      const tip = `${c.lbl || 'Bar ' + (i + 1)} · O:${c.o} H:${c.h} L:${c.l} C:${c.c}`;
      return `<g class="ai-vis-hover" data-tip="${esc(tip)}" style="animation:aiFadeUp .35s ease ${(i * 0.03).toFixed(2)}s both">
        <line x1="${cx.toFixed(1)}" y1="${toY(+c.h).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${toY(+c.l).toFixed(1)}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2.2" fill="${col}"/>
        ${c.lbl && (candles.length <= 12 || i % Math.ceil(candles.length / 8) === 0)
          ? `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="var(--text-dim)" font-size="9" font-family="var(--font-mono)">${esc(String(c.lbl).slice(0, 6))}</text>`
          : ''}
      </g>`;
    }).join('');

    // Optional overlay line (e.g., EMA/VWAP)
    let emaSvg = '';
    if (Array.isArray(spec.overlay) && spec.overlay.length === candles.length) {
      const pts = spec.overlay.map((v, i) => isFinite(+v) ? `${(padL + i * step + step / 2).toFixed(1)},${toY(+v).toFixed(1)}` : null).filter(Boolean).join(' ');
      if (pts) emaSvg = `<polyline points="${pts}" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
    }

    return `<svg class="ai-vis-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="var(--chart-bg)"/>
      ${grid}${emaSvg}${barSvg}${levelSvg}
    </svg>`;
  }

  // 2. Animated Bar Comparison Chart
  function renderBars(spec) {
    const bars = (Array.isArray(spec.bars) ? spec.bars : []).filter(b => b && isFinite(+b.value)).slice(0, 8);
    if (!bars.length) return '';

    const W = 520, H = 228, padL = 22, padR = 22, padT = 32, padB = 46;
    const hasNeg = bars.some(b => +b.value < 0);
    const maxV = Math.max(1e-6, ...bars.map(b => +b.value), 0);
    const minV = Math.min(0, ...bars.map(b => +b.value));
    const span = Math.max(1e-6, maxV - minV);
    const toY = v => padT + (1 - (v - minV) / span) * (H - padT - padB);
    const zeroY = toY(0);
    const slotW = (W - padL - padR) / bars.length;
    const bw = Math.min(58, slotW * 0.56);

    const barsSvg = bars.map((b, i) => {
      const v = +b.value;
      const cx = padL + i * slotW + slotW / 2;
      const y = v >= 0 ? toY(v) : zeroY;
      const bh = Math.max(4, Math.abs(toY(v) - zeroY));
      const col = colorVar(b.tone || (v < 0 ? 'bear' : (i % 2 === 0 ? 'accent' : 'primary')));
      const valTxt = b.display || `${v}`;
      const labelY = v >= 0 ? y - 7 : y + bh + 13;
      const tip = `${b.label}: ${valTxt}${b.note ? ' — ' + b.note : ''}`;
      return `<g class="ai-vis-hover" data-tip="${esc(tip)}" style="animation:aiFadeUp .35s ease ${(i * 0.06).toFixed(2)}s both">
        <rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="${col}" opacity="0.92"/>
        <text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="800" font-family="var(--font-mono)">${esc(valTxt.slice(0, 12))}</text>
        <text x="${cx.toFixed(1)}" y="${H - 22}" text-anchor="middle" fill="var(--text-muted)" font-size="10.2" font-weight="600" font-family="var(--font-sans)">${esc(String(b.label || '').slice(0, 14))}</text>
        ${b.sub ? `<text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" fill="var(--text-dim)" font-size="9" font-family="var(--font-mono)">${esc(String(b.sub).slice(0, 14))}</text>` : ''}
      </g>`;
    }).join('');

    return `<svg class="ai-vis-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="var(--chart-bg)"/>
      ${hasNeg ? `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1.4" stroke-dasharray="4 3"/>` : `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1.2"/>`}
      ${barsSvg}
    </svg>`;
  }

  // 3. Line / Options Payoff Curve / Equity Curve (1 or 2 series)
  function renderLine(spec) {
    const series = (Array.isArray(spec.series) ? spec.series : []).filter(sr =>
      sr && Array.isArray(sr.points) && sr.points.length >= 2
    ).slice(0, 3);
    if (!series.length) return '';

    const W = 540, H = 252, padL = 50, padR = 24, padT = 38, padB = 38;
    const allPts = series.flatMap(sr => sr.points.filter(p => isFinite(+p.x) && isFinite(+p.y)));
    if (allPts.length < 2) return '';
    let minX = Math.min(...allPts.map(p => +p.x)), maxX = Math.max(...allPts.map(p => +p.x));
    let minY = Math.min(...allPts.map(p => +p.y)), maxY = Math.max(...allPts.map(p => +p.y));
    if (spec.showZero !== false && minY <= 0 && maxY >= 0) { /* keep 0 visible */ }
    const ySpan = Math.max(1e-6, maxY - minY);
    minY -= ySpan * 0.14; maxY += ySpan * 0.14;
    const xSpan = Math.max(1e-6, maxX - minX);
    const toX = x => padL + ((x - minX) / xSpan) * (W - padL - padR);
    const toY = y => padT + (1 - (y - minY) / (maxY - minY)) * (H - padT - padB);
    const uid = `aig${Math.floor(Math.random() * 1e6)}`;

    const yGrid = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const y = padT + f * (H - padT - padB);
      const val = maxY - f * (maxY - minY);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1"/>
        <text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--text-dim)" font-size="9.5" font-family="var(--font-mono)">${Math.abs(val) >= 100 ? val.toFixed(0) : val.toFixed(1)}</text>`;
    }).join('');

    const zeroLine = (minY < 0 && maxY > 0)
      ? `<line x1="${padL}" y1="${toY(0).toFixed(1)}" x2="${W - padR}" y2="${toY(0).toFixed(1)}" stroke="var(--text-dim)" stroke-width="1.3" stroke-dasharray="5 4"/>`
      : '';

    const defs = series.map((sr, i) => {
      const col = colorVar(sr.tone || (i === 0 ? 'bull' : i === 1 ? 'accent' : 'violet'));
      return `<linearGradient id="${uid}-${i}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${col}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${col}" stop-opacity="0.02"/>
      </linearGradient>`;
    }).join('');

    const curves = series.map((sr, i) => {
      const pts = sr.points.filter(p => isFinite(+p.x) && isFinite(+p.y)).sort((a, b) => +a.x - +b.x);
      const col = colorVar(sr.tone || (i === 0 ? 'bull' : i === 1 ? 'accent' : 'violet'));
      const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${toX(+p.x).toFixed(1)},${toY(+p.y).toFixed(1)}`).join(' ');
      const baseY = (minY < 0 && maxY > 0) ? toY(0) : H - padB;
      const area = i === 0
        ? `<path d="${d} L${toX(+pts[pts.length - 1].x).toFixed(1)},${baseY.toFixed(1)} L${toX(+pts[0].x).toFixed(1)},${baseY.toFixed(1)} Z" fill="url(#${uid}-${i})"/>`
        : '';
      const dots = pts.map(p => `<circle class="ai-vis-hover" data-tip="${esc(`${sr.name || 'Value'}: x=${p.x}, y=${p.y}${p.lbl ? ' · ' + p.lbl : ''}`)}" cx="${toX(+p.x).toFixed(1)}" cy="${toY(+p.y).toFixed(1)}" r="${p.lbl ? 4.5 : 3}" fill="${col}" stroke="var(--surface)" stroke-width="1.5"/>`).join('');
      return `${area}<path d="${d}" fill="none" stroke="${col}" stroke-width="${i === 0 ? 2.6 : 2}" ${sr.dashed ? 'stroke-dasharray="5 4"' : ''} stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
    }).join('');

    // Stagger colliding top marker labels across vertical lanes
    const markerItems = (Array.isArray(spec.markers) ? spec.markers : [])
      .filter(m => m && isFinite(+m.x))
      .map(m => {
        const lbl = String(m.label || '').slice(0, 16);
        return { x: toX(+m.x), col: colorVar(m.tone || 'amber'), lbl, halfW: (lbl.length * 5.6 + 8) / 2, lane: 0 };
      })
      .sort((a, b) => a.x - b.x);
    const laneRight = [-999, -999, -999];
    markerItems.forEach(mi => {
      const lx = Math.max(padL + mi.halfW, Math.min(W - padR - mi.halfW, mi.x));
      mi.lx = lx;
      let chosen = 0;
      for (let ln = 0; ln < laneRight.length; ln++) {
        if (lx - mi.halfW > laneRight[ln] + 6) { chosen = ln; break; }
        if (ln === laneRight.length - 1) chosen = ln;
      }
      mi.lane = chosen;
      laneRight[chosen] = lx + mi.halfW;
    });
    const markers = markerItems.map(mi => {
      const ly = padT - 8 - mi.lane * 13;
      return `<line x1="${mi.x.toFixed(1)}" y1="${padT}" x2="${mi.x.toFixed(1)}" y2="${H - padB}" stroke="${mi.col}" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="${mi.lx.toFixed(1)}" y="${Math.max(11, ly).toFixed(1)}" text-anchor="middle" fill="${mi.col}" font-size="9.5" font-weight="800" font-family="var(--font-mono)">${esc(mi.lbl)}</text>`;
    }).join('');

    const legend = series.length > 1
      ? `<div class="ai-vis-legend">${series.map((sr, i) => `<span><i style="background:${colorVar(sr.tone || (i === 0 ? 'bull' : i === 1 ? 'accent' : 'violet'))}"></i>${esc(sr.name || 'Series ' + (i + 1))}</span>`).join('')}</div>`
      : '';

    const xLabels = [0, 0.5, 1].map(f => {
      const xv = minX + f * xSpan;
      const x = padL + f * (W - padL - padR);
      return `<text x="${x.toFixed(1)}" y="${H - 18}" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}" fill="var(--text-dim)" font-size="9.5" font-family="var(--font-mono)">${xv >= 100 ? xv.toFixed(0) : xv.toFixed(1)}</text>`;
    }).join('');

    return `<svg class="ai-vis-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs>${defs}</defs>
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="var(--chart-bg)"/>
      ${yGrid}${zeroLine}${curves}${markers}${xLabels}
      ${spec.xLabel ? `<text x="${(padL + W - padR) / 2}" y="${H - 4}" text-anchor="middle" fill="var(--text-dim)" font-size="9.5" font-family="var(--font-sans)">${esc(spec.xLabel)}</text>` : ''}
    </svg>${legend}`;
  }

  // 4. Process / Trade Architecture Flow Diagram
  function renderFlow(spec) {
    const steps = (Array.isArray(spec.steps) ? spec.steps : []).filter(st => st && st.title).slice(0, 6);
    if (!steps.length) return '';
    const cols = steps.length <= 3 ? steps.length : (steps.length === 4 ? 2 : 3);
    const items = steps.map((st, i) => {
      const col = colorVar(st.tone || ['accent', 'primary', 'violet', 'bull', 'amber', 'bear'][i % 6]);
      return `<div class="ai-flow-node" style="--node-col:${col};animation:aiFadeUp .32s ease ${(i * 0.06).toFixed(2)}s both">
        <div class="ai-flow-badge">${esc(st.badge || String(i + 1))}</div>
        <div class="ai-flow-title">${esc(st.title)}</div>
        ${st.detail ? `<div class="ai-flow-detail">${esc(st.detail)}</div>` : ''}
      </div>`;
    }).join('');
    return `<div class="ai-flow-grid cols-${cols}">${items}</div>`;
  }

  // 5. Risk / Allocation Radial Gauge + Stacked Split Bar
  function renderGauge(spec) {
    const pct = Math.max(0, Math.min(100, +spec.pct || 0));
    const col = colorVar(spec.tone || (pct <= 2 ? 'bull' : pct <= 5 ? 'amber' : 'bear'));
    const R = 56, C = 2 * Math.PI * R;
    const arc = C * 0.72; // 260-degree sweep
    const dash = arc * (pct / 100);
    const segs = (Array.isArray(spec.segments) ? spec.segments : []).filter(s => s && +s.value > 0);
    const segSum = segs.reduce((a, b) => a + (+b.value), 0) || 1;

    const svg = `<svg class="ai-vis-svg" viewBox="0 0 360 165" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="360" height="165" rx="12" fill="var(--chart-bg)"/>
      <g transform="translate(105, 96)">
        <circle r="${R}" fill="none" stroke="var(--surface-hover)" stroke-width="13" stroke-linecap="round"
          stroke-dasharray="${arc.toFixed(1)} ${C.toFixed(1)}" transform="rotate(140)"/>
        <circle r="${R}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"
          stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}" transform="rotate(140)"/>
        <text y="-2" text-anchor="middle" fill="var(--text)" font-size="22" font-weight="800" font-family="var(--font-mono)">${esc(spec.valueLabel || pct + '%')}</text>
        <text y="18" text-anchor="middle" fill="var(--text-dim)" font-size="10" font-weight="700" font-family="var(--font-sans)">${esc(spec.metricLabel || 'Allocation')}</text>
      </g>
      <g transform="translate(192, 42)">
        ${(Array.isArray(spec.stats) ? spec.stats : []).slice(0, 3).map((st, i) => `
          <text x="0" y="${i * 34}" fill="var(--text-dim)" font-size="9.5" font-weight="700" font-family="var(--font-sans)">${esc(st.label || '')}</text>
          <text x="0" y="${i * 34 + 16}" fill="${colorVar(st.tone || 'accent')}" font-size="14" font-weight="800" font-family="var(--font-mono)">${esc(st.value || '')}</text>
        `).join('')}
      </g>
    </svg>`;

    const splitBar = segs.length ? `<div class="ai-split-wrap">
      <div class="ai-split-bar">${segs.map((sg, i) => `<div style="width:${((+sg.value / segSum) * 100).toFixed(2)}%;background:${colorVar(sg.tone || ['bull', 'accent', 'violet', 'amber'][i % 4])}" title="${esc(`${sg.label}: ${sg.display || sg.value}`)}"></div>`).join('')}</div>
      <div class="ai-vis-legend">${segs.map((sg, i) => `<span><i style="background:${colorVar(sg.tone || ['bull', 'accent', 'violet', 'amber'][i % 4])}"></i>${esc(sg.label)} <strong>${esc(sg.display || sg.value)}</strong></span>`).join('')}</div>
    </div>` : '';

    return svg + splitBar;
  }

  function render(spec, uid = 'v0') {
    if (!spec || typeof spec !== 'object') return '';
    const type = (spec.type || '').toLowerCase();
    let body = '';
    let typeLabel = 'Diagram';
    if (type === 'candles') { body = renderCandles(spec); typeLabel = 'Live Candles'; }
    else if (type === 'bars') { body = renderBars(spec); typeLabel = 'Comparison Chart'; }
    else if (type === 'line') { body = renderLine(spec); typeLabel = 'Curve / Payoff'; }
    else if (type === 'flow') { body = renderFlow(spec); typeLabel = 'Flow Diagram'; }
    else if (type === 'gauge') { body = renderGauge(spec); typeLabel = 'Risk Meter'; }
    else if (type === 'svg_custom' && spec.svg) { body = sanitizeSvg(spec.svg); typeLabel = 'Custom Diagram'; }

    if (!body) return '';
    const hasSvg = /<svg/i.test(body);
    return `<div class="ai-visual-card" id="ai-vis-${esc(uid)}">
      <div class="ai-visual-head">
        <div style="min-width:0">
          <div class="ai-visual-kicker">🎨 Live Visual · ${esc(typeLabel)}</div>
          ${spec.title ? `<div class="ai-visual-title">${esc(spec.title)}</div>` : ''}
        </div>
        <div class="ai-visual-tools">
          ${hasSvg ? `<button type="button" class="ai-vis-btn" data-vis-dl="ai-vis-${esc(uid)}" title="Download diagram SVG">↓ SVG</button>` : ''}
          <button type="button" class="ai-vis-btn" data-vis-expand="ai-vis-${esc(uid)}" title="Expand diagram">⤢</button>
        </div>
      </div>
      <div class="ai-visual-body">${body}</div>
      ${spec.caption ? `<div class="ai-visual-cap">${esc(spec.caption)}</div>` : ''}
      <div class="ai-vis-tooltip hidden" aria-hidden="true"></div>
    </div>`;
  }

  function resolveCssVarsForExport(svgEl) {
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const cs = getComputedStyle(document.documentElement);
    let txt = clone.outerHTML;
    txt = txt.replace(/var\((--[a-z0-9-]+)\)/gi, (m, v) => {
      const resolved = cs.getPropertyValue(v).trim();
      return resolved || m;
    });
    return txt;
  }

  function bindAll(root) {
    if (!root) return;
    // Hover tooltips inside SVG charts
    root.querySelectorAll('.ai-visual-card').forEach(card => {
      const tipEl = card.querySelector('.ai-vis-tooltip');
      if (!tipEl) return;
      card.querySelectorAll('.ai-vis-hover').forEach(el => {
        el.addEventListener('mouseenter', () => {
          const t = el.getAttribute('data-tip');
          if (!t) return;
          tipEl.textContent = t;
          tipEl.classList.remove('hidden');
        });
        el.addEventListener('mouseleave', () => tipEl.classList.add('hidden'));
      });
    });

    // Download SVG
    root.querySelectorAll('[data-vis-dl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = document.getElementById(btn.dataset.visDl);
        const svg = card && card.querySelector('svg');
        if (!svg) return;
        const xml = resolveCssVarsForExport(svg);
        const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'apex-ai-diagram.svg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        if (window.TA_TOAST) TA_TOAST('Diagram downloaded as SVG!');
      });
    });

    // Expand modal preview
    root.querySelectorAll('[data-vis-expand]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = document.getElementById(btn.dataset.visExpand);
        if (!card) return;
        const title = (card.querySelector('.ai-visual-title') || {}).textContent || 'Apex AI Visual';
        const bodyHtml = (card.querySelector('.ai-visual-body') || {}).innerHTML || '';
        const cap = (card.querySelector('.ai-visual-cap') || {}).textContent || '';
        let modal = document.getElementById('ai-vis-modal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'ai-vis-modal';
          modal.className = 'ai-vis-modal hidden';
          modal.innerHTML = `<div class="ai-vis-modal-box">
            <div class="row-between" style="margin-bottom:10px">
              <strong id="ai-vis-m-title" style="font-family:var(--font-display);font-size:17px"></strong>
              <button type="button" id="ai-vis-m-close" class="icon-btn" aria-label="Close">✕</button>
            </div>
            <div id="ai-vis-m-body" class="ai-visual-body"></div>
            <div id="ai-vis-m-cap" class="ai-visual-cap"></div>
          </div>`;
          document.body.appendChild(modal);
          modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
          modal.querySelector('#ai-vis-m-close').addEventListener('click', () => modal.classList.add('hidden'));
        }
        modal.querySelector('#ai-vis-m-title').textContent = title;
        modal.querySelector('#ai-vis-m-body').innerHTML = bodyHtml;
        modal.querySelector('#ai-vis-m-cap').textContent = cap;
        modal.classList.remove('hidden');
      });
    });
  }

  return { render, bindAll, sanitizeSvg };
})();
