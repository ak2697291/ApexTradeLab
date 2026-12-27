// Automatic Inline Abbreviation Full-Form Expander + Tooltip Helper
// Expands trading/options/quant/market abbreviations inline on FIRST mention inside each content
// container (e.g. "ATR (Average True Range)"), never double-expands already-explained terms,
// and attaches subtle dotted hover/tap tooltips (<abbr>) on subsequent mentions.
window.TA_GLOSSARY = (function () {
  // Exact case-sensitive abbreviations -> full form (no short ambiguous lowercase English words!)
  const TERMS = {
    // Market Basics & Microstructure
    'IPO': 'Initial Public Offering',
    'FPO': 'Follow-on Public Offering',
    'LTP': 'Last Traded Price',
    'CLOB': 'Central Limit Order Book',
    'OCO': 'One-Cancels-Other',
    'MOC': 'Market-on-Close',
    'IOC': 'Immediate-or-Cancel',
    'FOK': 'Fill-or-Kill',
    'SL-M': 'Stop-Loss Market',
    'MTF': 'Margin Trading Facility',
    'MTM': 'Mark-to-Market',
    'SPAN': 'Standard Portfolio Analysis of Risk',
    'SLB': 'Securities Lending and Borrowing',
    'STT': 'Securities Transaction Tax',
    'GST': 'Goods and Services Tax',
    'SEC': 'Securities and Exchange Commission',
    'FINRA': 'Financial Industry Regulatory Authority',
    'PFOF': 'Payment for Order Flow',
    'NSE': 'National Stock Exchange of India',
    'BSE': 'Bombay Stock Exchange',
    'NYSE': 'New York Stock Exchange',
    'NASDAQ': 'National Association of Securities Dealers Automated Quotations',
    'CME': 'Chicago Mercantile Exchange',
    'CBOE': 'Chicago Board Options Exchange',
    'ETF': 'Exchange-Traded Fund',
    'ETFs': 'Exchange-Traded Funds',
    'OTC': 'Over-the-Counter',
    'bps': 'basis points (1 bps = 0.01%)',
    'EOD': 'End of Day',
    'T+1': 'Trade Date + 1 Business Day settlement',
    'FII': 'Foreign Institutional Investor',
    'FIIs': 'Foreign Institutional Investors',
    'DII': 'Domestic Institutional Investor',
    'DIIs': 'Domestic Institutional Investors',
    'HFT': 'High-Frequency Trading',
    'HFTs': 'High-Frequency Traders',
    'CTA': 'Commodity Trading Advisor',
    'CTAs': 'Commodity Trading Advisors',
    'FX': 'Foreign Exchange',
    'RBI': 'Reserve Bank of India',
    'DXY': 'US Dollar Index',
    'CPI': 'Consumer Price Index',
    'EM': 'Emerging Markets',
    'SIP': 'Systematic Investment Plan',
    'GTC': 'Good-Til-Canceled',
    'M&A': 'Mergers and Acquisitions',

    // Price Action, Structure & Chart Reading
    'OHLC': 'Open, High, Low, Close',
    'HH': 'Higher High',
    'HL': 'Higher Low',
    'LH': 'Lower High',
    'LL': 'Lower Low',
    'BOS': 'Break of Structure',
    'CHoCH': 'Change of Character',
    'HTF': 'Higher Timeframe',
    'LTF': 'Lower Timeframe',
    'S/R': 'Support and Resistance',
    'POC': 'Point of Control',
    'VAH': 'Value Area High',
    'VAL': 'Value Area Low',
    'LVN': 'Low-Volume Node',
    'FVG': 'Fair Value Gap',
    'FVGs': 'Fair Value Gaps',
    'UTAD': 'Upthrust After Distribution',
    'VCP': 'Volatility Contraction Pattern',
    'ORB': 'Opening Range Breakout',
    'NR7': 'Narrowest Range of last 7 days',
    'RVOL': 'Relative Volume',

    // Technical Indicators
    'SMA': 'Simple Moving Average',
    'EMA': 'Exponential Moving Average',
    'HMA': 'Hull Moving Average',
    'VWAP': 'Volume-Weighted Average Price',
    'RSI': 'Relative Strength Index',
    'MACD': 'Moving Average Convergence Divergence',
    'ATR': 'Average True Range',
    'ADX': 'Average Directional Index',
    'DI+': 'Positive Directional Indicator',
    'DI−': 'Negative Directional Indicator',
    'CCI': 'Commodity Channel Index',
    'OBV': 'On-Balance Volume',
    'MFI': 'Money Flow Index',
    'BB': 'Bollinger Bands',
    'KC': 'Keltner Channels',
    'TTM': 'Trade the Markets',

    // Options, Derivatives & Volatility
    'DTE': 'Days to Expiration',
    'IV': 'Implied Volatility',
    'IVR': 'Implied Volatility Rank',
    'RV': 'Realized Volatility',
    'VRP': 'Variance Risk Premium',
    'OI': 'Open Interest',
    'PCR': 'Put-Call Ratio',
    'ITM': 'In-the-Money',
    'ATM': 'At-the-Money',
    'OTM': 'Out-of-the-Money',
    'LEAPS': 'Long-Term Equity Anticipation Securities',
    'VIX': 'Volatility Index',
    'F&O': 'Futures and Options',
    'SPX': 'S&P 500 Index',
    'SPY': 'S&P 500 ETF Trust',

    // Fundamentals & Macro
    'EPS': 'Earnings Per Share',
    'FCF': 'Free Cash Flow',
    'CapEx': 'Capital Expenditure',
    'ROE': 'Return on Equity',
    'ROCE': 'Return on Capital Employed',
    'P/E': 'Price-to-Earnings Ratio',
    'P/B': 'Price-to-Book Ratio',
    'PEG': 'Price/Earnings-to-Growth Ratio',
    'EBITDA': 'Earnings Before Interest, Taxes, Depreciation & Amortization',
    'EV': 'Enterprise Value',
    'GARP': 'Growth at a Reasonable Price',
    'PEAD': 'Post-Earnings Announcement Drift',
    'YoY': 'Year-over-Year',
    'QoQ': 'Quarter-over-Quarter',
    'EMH': 'Efficient Market Hypothesis',

    // Risk, Quant & Statistics
    'R:R': 'Risk-to-Reward Ratio',
    'WR': 'Win Rate',
    'PF': 'Profit Factor',
    'DD': 'Drawdown',
    'CAGR': 'Compound Annual Growth Rate',
    'SQN': 'System Quality Number',
    'PnL': 'Profit and Loss',
    'P&L': 'Profit and Loss',
    'ADF': 'Augmented Dickey-Fuller test',
    'OOS': 'Out-of-Sample',
    'IS': 'In-Sample',
    'CV': 'Cross-Validation',
    'ML': 'Machine Learning',
    'RFC': 'Request for Comments (written design spec)',
    'OMS': 'Order Management System',
    'SRE': 'Site Reliability Engineering',
    'SWE': 'Software Engineer',
    'ELI5': 'Explain Like I\'m 5',
    'API': 'Application Programming Interface',
    'KB': 'Knowledge Base',
    'TL;DR': 'Too Long; Didn\'t Read (quick summary)',
    'XP': 'Experience Points',
    'TA': 'Technical Analysis',
    'StdDev': 'Standard Deviation',
    'ROI': 'Return on Investment'
  };

  // Sort longest keys first so "SL-M", "CHoCH", "EV/EBITDA", "ETFs" match before shorter substrings
  const SORTED_KEYS = Object.keys(TERMS).sort((a, b) => b.length - a.length);
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Boundary-aware regex that supports symbols like R:R, P/E, T+1, M&A, F&O, DI+
  const PATTERN = new RegExp(
    `(^|[^A-Za-z0-9_])(${SORTED_KEYS.map(escRe).join('|')})(?=$|[^A-Za-z0-9_])`,
    'g'
  );

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'CODE', 'PRE', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION',
    'SVG', 'PATH', 'TEXT', 'TSPAN', 'ABBR', 'KBD', 'BUTTON', 'A', 'H1', 'OPTION'
  ]);

  const SCOPE_SELECTOR = '.theory-section-block, .deck-card, .real-example-body, .ai-agent-card, .ai-msg-bot, .guide-modal, .card, .callout, .quiz-card';

  function shouldSkipNode(node) {
    let el = node.parentElement;
    while (el) {
      if (SKIP_TAGS.has(el.tagName)) return true;
      if (el.classList && (
        el.classList.contains('ta-abbr-full') ||
        el.classList.contains('ta-abbr') ||
        el.classList.contains('badge') ||
        el.classList.contains('tab-btn') ||
        el.classList.contains('nav-item') ||
        el.classList.contains('ai-tel-pill') ||
        el.classList.contains('ai-visual-card') ||
        el.classList.contains('formula-box')
      )) return true;
      el = el.parentElement;
    }
    return false;
  }

  function alreadyExplainedNearby(text, matchEnd, fullForm, beforeText) {
    const after = text.slice(matchEnd, matchEnd + 24);
    if (/^\s*\([A-Za-z]/.test(after)) return true; // already followed by "(Full Form)"
    const firstWord = fullForm.split(/[\s,(]/)[0].toLowerCase();
    if (firstWord.length >= 4 && beforeText.toLowerCase().includes(firstWord)) {
      if (/\(\s*$/.test(beforeText)) return true;
    }
    return false;
  }

  let isExpanding = false;
  function expandInRoot(root) {
    if (!root || root.nodeType !== 1 || isExpanding) return;
    isExpanding = true;
    try {
    // Track seen abbreviations per logical content scope (card/section/AI message)
    const scopeSeen = new WeakMap();
    const getSeen = el => {
      const scope = (el.closest && el.closest(SCOPE_SELECTOR)) || root;
      let set = scopeSeen.get(scope);
      if (!set) { set = new Set(); scopeSeen.set(scope, set); }
      return set;
    };

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
        if (shouldSkipNode(node)) return NodeFilter.FILTER_REJECT;
        PATTERN.lastIndex = 0;
        return PATTERN.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach(textNode => {
      const text = textNode.nodeValue;
      const seen = getSeen(textNode.parentElement);
      PATTERN.lastIndex = 0;
      let lastIdx = 0;
      let match;
      let changed = false;
      const frag = document.createDocumentFragment();

      while ((match = PATTERN.exec(text)) !== null) {
        const prefix = match[1] || '';
        const term = match[2];
        const full = TERMS[term];
        if (!full) continue;

        const termStart = match.index + prefix.length;
        const termEnd = termStart + term.length;
        const beforeText = text.slice(Math.max(0, termStart - 40), termStart);

        // Append text before term
        if (termStart > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, termStart)));
        }

        const alreadyInline = alreadyExplainedNearby(text, termEnd, full, beforeText);
        // Preserve numeric indicator params like "RSI(2)" or "SMA(200)" by placing "(Full Form)" after them
        let displayEnd = termEnd;
        let paramSuffix = '';
        const paramMatch = text.slice(termEnd).match(/^(\([0-9,.\s/]+\))/);
        if (paramMatch) {
          paramSuffix = paramMatch[1];
          displayEnd = termEnd + paramSuffix.length;
        }
        if (!seen.has(term) && !alreadyInline) {
          seen.add(term);
          const wrap = document.createElement('span');
          wrap.className = 'ta-abbr-wrap';
          const abbr = document.createElement('abbr');
          abbr.className = 'ta-abbr';
          abbr.title = full;
          abbr.textContent = term + paramSuffix;
          const fullSpan = document.createElement('span');
          fullSpan.className = 'ta-abbr-full';
          fullSpan.textContent = ` (${full})`;
          wrap.appendChild(abbr);
          wrap.appendChild(fullSpan);
          frag.appendChild(wrap);
          changed = true;
        } else {
          const abbr = document.createElement('abbr');
          abbr.className = 'ta-abbr';
          abbr.title = full;
          abbr.textContent = term + paramSuffix;
          frag.appendChild(abbr);
          changed = true;
        }
        lastIdx = displayEnd;
        PATTERN.lastIndex = displayEnd;
      }

      if (!changed) return;
      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      if (textNode.parentNode) {
        textNode.parentNode.replaceChild(frag, textNode);
      }
    });
    } finally {
      isExpanding = false;
    }
  }

  let pending = false;
  let queuedRoots = new Set();
  function schedule(el) {
    if (!el) return;
    queuedRoots.add(el);
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const list = Array.from(queuedRoots);
      queuedRoots.clear();
      list.forEach(expandInRoot);
    });
  }

  function observe(target) {
    if (!target || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(muts => {
      if (isExpanding) return;
      for (const m of muts) {
        if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
          const hasRealNode = Array.from(m.addedNodes).some(nd =>
            !(nd.nodeType === 1 && nd.classList && (nd.classList.contains('ta-abbr-wrap') || nd.classList.contains('ta-abbr')))
          );
          if (hasRealNode) { schedule(target); break; }
        }
      }
    });
    obs.observe(target, { childList: true, subtree: true });
    schedule(target);
  }

  function init() {
    observe(document.getElementById('view-container'));
    // Watch dynamically mounted AI drawer messages & modals on body
    const aiMsgs = document.getElementById('ai-messages');
    if (aiMsgs) observe(aiMsgs);

    const bodyObs = new MutationObserver(muts => {
      for (const m of muts) {
        for (const node of m.addedNodes || []) {
          if (node.nodeType !== 1) continue;
          if (node.id === 'ai-drawer') {
            const am = node.querySelector('#ai-messages');
            if (am) observe(am);
          } else if (node.classList && (node.classList.contains('modal-backdrop') || node.classList.contains('guide-modal'))) {
            schedule(node);
          }
        }
      }
    });
    bodyObs.observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { TERMS, expandInRoot, schedule };
})();
