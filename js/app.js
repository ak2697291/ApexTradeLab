// Main Router, Sidebar Renderer, Theme Switcher & Global Search Modal
(function () {
  const NAV_GROUPS = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', icon: '⌂', label: 'Dashboard', section: 'Overview' }
      ]
    },
    {
      label: 'Curriculum & Theory',
      items: [
        { id: 'learn', icon: '📖', label: 'Theory Modules', section: 'Curriculum', badgeKey: 'lessons' },
        { id: 'tradingTypes', icon: '🧭', label: 'Trading Styles Matrix', section: 'Curriculum' }
      ]
    },
    {
      label: 'Interactive Labs',
      items: [
        { id: 'arcade', icon: '🎮', label: 'Trading Arcade', section: 'Play & Drill' },
        { id: 'charts', icon: '📈', label: 'Graph Reading Lab', section: 'Labs' },
        { id: 'strategies', icon: '🎲', label: 'Strategies & Stats', section: 'Labs' },
        { id: 'options', icon: '⚡', label: 'Options & Greeks Lab', section: 'Labs' },
        { id: 'quant', icon: '🧮', label: 'Risk & Monte Carlo', section: 'Labs' }
      ]
    },
    {
      label: 'Practice & Analytics',
      items: [
        { id: 'exercises', icon: '✅', label: 'Exercises & Tests', section: 'Practice', badgeKey: 'exercises' },
        { id: 'scorecard', icon: '🏆', label: 'Scorecard & Journal', section: 'Practice', badgeKey: 'readiness' },
        { id: 'references', icon: '📚', label: 'Books & Sources', section: 'Library' }
      ]
    }
  ];

  const ALL_ITEMS = NAV_GROUPS.flatMap(g => g.items);
  let activeView = 'dashboard';
  let activeArg = null;

  // Toast helper
  let toastTimer = null;
  window.TA_TOAST = function (msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
  };

  function renderSidebar() {
    const s = TA_STORE.getSummary();
    document.getElementById('sidebar-rank').innerHTML = `
      <div class="row-between" style="margin-bottom:5px">
        <span class="xs" style="font-weight:700;color:var(--accent)">${s.rank}</span>
        <span class="mono xs dim">${s.totalXP} XP</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${s.readiness}%"></div></div>
      <div class="xs dim" style="margin-top:4px">${s.readiness}% Pro Readiness</div>
    `;
    document.getElementById('sidebar-sprint-sub').textContent = `${s.exPassed} / ${s.exTotal} Exercises Passed`;
    const sp = document.getElementById('streak-pill');
    if (sp) sp.textContent = `🔥 ${s.streakCount}d`;

    document.getElementById('nav-list').innerHTML = NAV_GROUPS.map(g => `
      <div class="nav-group-label">${g.label}</div>
      ${g.items.map(it => {
        let badge = '';
        if (it.badgeKey === 'lessons') badge = `${s.lessonsDone}/${s.lessonsTotal}`;
        if (it.badgeKey === 'exercises') badge = `${s.exPassed}/${s.exTotal}`;
        if (it.badgeKey === 'readiness') badge = `${s.readiness}%`;
        return `<button class="nav-item ${it.id === activeView ? 'active' : ''}" data-nav="${it.id}">
          <span class="nav-icon">${it.icon}</span>
          <span class="nav-label">${it.label}</span>
          ${badge ? `<span class="nav-badge">${badge}</span>` : ''}
        </button>`;
      }).join('')}
    `).join('');

    document.querySelectorAll('[data-nav]').forEach(b => {
      b.addEventListener('click', () => {
        navigate(b.dataset.nav);
        closeMobileSidebar();
      });
    });
    document.querySelectorAll('[data-mbn]').forEach(b => {
      b.classList.toggle('active', b.dataset.mbn === activeView);
    });
  }

  const ROUTE_KEY = 'apex_tradelab_last_route';

  function parseRouteHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return null;
    const [viewId, ...rest] = raw.split('/');
    const arg = rest.length ? decodeURIComponent(rest.join('/')) : null;
    return TA_VIEWS[viewId] ? { viewId, arg } : null;
  }

  function persistRoute(viewId, arg) {
    const hash = arg ? `#${viewId}/${encodeURIComponent(arg)}` : `#${viewId}`;
    if (window.location.hash !== hash) {
      history.replaceState(null, '', hash);
    }
    try { localStorage.setItem(ROUTE_KEY, JSON.stringify({ viewId, arg })); } catch { /* ignore */ }
  }

  function navigate(viewId, arg = null, skipHash = false) {
    if (!TA_VIEWS[viewId]) viewId = 'dashboard';
    activeView = viewId;
    activeArg = arg;
    const meta = ALL_ITEMS.find(i => i.id === viewId) || ALL_ITEMS[0];
    window.TA_CURRENT_CONTEXT = { view: meta.label, viewId, detail: arg || '' };
    document.getElementById('page-section').textContent = meta.section;
    document.getElementById('page-title').textContent = meta.label;
    if (!skipHash) persistRoute(viewId, arg);
    renderSidebar();
    const vc = document.getElementById('view-container');
    vc.innerHTML = '';
    TA_VIEWS[viewId](vc, navigate, arg);
    window.scrollTo({ top: 0 });
  }

  // Global Search Index
  function buildSearchIndex() {
    const idx = [];
    TA_CURRICULUM.forEach(m => idx.push({ title: `${m.code}: ${m.title}`, sub: m.summary, type: 'Theory', view: 'learn', arg: m.id }));
    TA_CANDLESTICKS.forEach(c => idx.push({ title: c.name, sub: `${c.type} · ${c.reversalRate}% rev rate`, type: 'Candle', view: 'charts' }));
    TA_CHART_PATTERNS.forEach(p => idx.push({ title: p.name, sub: `${p.bias} · ${p.stats.successRate}`, type: 'Pattern', view: 'charts' }));
    TA_STRATEGIES.forEach(s => idx.push({ title: s.name, sub: `${s.category} · WR ${s.stats.winRate}% · +${s.stats.expectancyR}R`, type: 'Strategy', view: 'strategies' }));
    TA_OPTION_PRESETS.forEach(o => idx.push({ title: o.name, sub: `${o.bias} · ${o.riskProfile}`, type: 'Options', view: 'options' }));
    TA_EXERCISES.forEach(e => idx.push({ title: `${e.id.toUpperCase()}: ${e.title}`, sub: `${e.day} · ${e.quiz.length}-question quiz`, type: 'Exercise', view: 'exercises', arg: e.id }));
    (window.TA_BEGINNER_BOOKS || []).forEach(b => idx.push({ title: `#${b.order} ${b.title}`, sub: `${b.author} · ${b.category}`, type: 'Beginner Book', view: 'references' }));
    TA_REFERENCES.forEach(g => g.items.forEach(it => idx.push({ title: it.title, sub: `${it.author} · ${it.type}`, type: 'Book/Source', view: 'references' })));
    return idx;
  }

  const searchIndex = buildSearchIndex();
  const modal = document.getElementById('search-modal');
  const sInput = document.getElementById('search-input');
  const sRes = document.getElementById('search-results');

  function openSearch() {
    modal.classList.remove('hidden');
    sInput.value = '';
    renderSearch('');
    setTimeout(() => sInput.focus(), 20);
  }
  function closeSearch() { modal.classList.add('hidden'); }
  function renderSearch(q) {
    const lq = q.trim().toLowerCase();
    const hits = searchIndex.filter(it => !lq || (it.title + ' ' + it.sub + ' ' + it.type).toLowerCase().includes(lq)).slice(0, 14);
    sRes.innerHTML = hits.length ? hits.map((h, i) => `
      <button class="search-hit" data-hi="${i}">
        <div style="min-width:0">
          <div style="font-weight:600;font-size:13.5px">${h.title}</div>
          <div class="xs muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:440px">${h.sub}</div>
        </div>
        <span class="badge">${h.type}</span>
      </button>
    `).join('') : `<div class="small muted" style="padding:18px;text-align:center">No matches for "${q}"</div>`;
    sRes.querySelectorAll('[data-hi]').forEach(b => b.addEventListener('click', () => {
      const h = hits[+b.dataset.hi];
      closeSearch();
      navigate(h.view, h.arg || null);
    }));
  }

  // Event wiring
  document.getElementById('search-trigger').addEventListener('click', openSearch);
  document.getElementById('search-close').addEventListener('click', closeSearch);
  modal.addEventListener('click', e => { if (e.target === modal) closeSearch(); });
  sInput.addEventListener('input', e => renderSearch(e.target.value));
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeSearch();
  });

  // Theme Toggle
  const themeBtn = document.getElementById('theme-toggle');
  const applyThemeIcon = t => { themeBtn.textContent = t === 'dark' ? '☀' : '☾'; };
  const initialTheme = TA_STORE.get().theme || 'dark';
  document.documentElement.setAttribute('data-theme', initialTheme);
  applyThemeIcon(initialTheme);
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    TA_STORE.setTheme(next);
    applyThemeIcon(next);
  });

  // Collapsible Sidebar (works seamlessly on Desktop, Tablet & Mobile with backdrop!)
  const appShell = document.getElementById('app');
  const sidebarEl = document.getElementById('sidebar');
  const sbBackdrop = document.getElementById('sidebar-backdrop');
  const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
  const SIDEBAR_KEY = 'apex_tradelab_sidebar_collapsed';

  function openMobileSidebar() {
    appShell.classList.remove('sidebar-collapsed');
    sidebarEl.classList.add('open');
    if (sbBackdrop) sbBackdrop.classList.add('visible');
  }
  function closeMobileSidebar() {
    sidebarEl.classList.remove('open');
    if (sbBackdrop) sbBackdrop.classList.remove('visible');
  }

  if (!isMobile() && localStorage.getItem(SIDEBAR_KEY) === '1') {
    appShell.classList.add('sidebar-collapsed');
  }

  document.getElementById('menu-toggle').addEventListener('click', () => {
    if (isMobile()) {
      sidebarEl.classList.contains('open') ? closeMobileSidebar() : openMobileSidebar();
    } else {
      const collapsed = appShell.classList.toggle('sidebar-collapsed');
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
    }
  });

  document.getElementById('sidebar-close').addEventListener('click', () => {
    if (isMobile()) {
      closeMobileSidebar();
    } else {
      appShell.classList.add('sidebar-collapsed');
      localStorage.setItem(SIDEBAR_KEY, '1');
    }
  });

  if (sbBackdrop) sbBackdrop.addEventListener('click', closeMobileSidebar);
  document.querySelectorAll('[data-mbn]').forEach(b => {
    b.addEventListener('click', () => {
      navigate(b.dataset.mbn);
      closeMobileSidebar();
    });
  });

  // Focus Mode + Sound Toggle
  const focusBtn = document.getElementById('focus-toggle');
  focusBtn.addEventListener('click', () => {
    const on = appShell.classList.toggle('focus-mode');
    if (on) appShell.classList.add('sidebar-collapsed');
    else if (localStorage.getItem(SIDEBAR_KEY) !== '1') appShell.classList.remove('sidebar-collapsed');
    focusBtn.classList.toggle('btn-primary', on);
    focusBtn.textContent = on ? '✕ Exit Focus' : '◎ Focus';
  });

  const soundBtn = document.getElementById('sound-toggle');
  const syncSoundIcon = () => { soundBtn.textContent = TA_PLAYFUL.isSoundOn() ? '🔊' : '🔇'; };
  syncSoundIcon();
  soundBtn.addEventListener('click', () => {
    TA_PLAYFUL.toggleSound();
    syncSoundIcon();
    if (TA_PLAYFUL.isSoundOn()) TA_PLAYFUL.playChime('click');
  });

  // Re-render sidebar metrics whenever progress updates
  TA_STORE.subscribe(renderSidebar);

  // Global Sign In / Account Menu / Auth Modal + safe boot wrapper
  try {
    if (window.TA_AUTH && typeof TA_AUTH.init === 'function') {
      TA_AUTH.init({
        navigate,
        refreshView: () => navigate(activeView, activeArg, true)
      });
    }

    // Boot background persistence & catalog loader
    if (window.TA_SUPABASE && typeof TA_SUPABASE.init === 'function') TA_SUPABASE.init();
    if (window.TA_AI) TA_AI.init();
    window.addEventListener('hashchange', () => {
      const r = parseRouteHash();
      if (r && (r.viewId !== activeView || r.arg !== activeArg)) {
        navigate(r.viewId, r.arg, true);
      }
    });
    let bootRoute = parseRouteHash();
    if (!bootRoute) {
      try {
        const saved = JSON.parse(localStorage.getItem(ROUTE_KEY) || 'null');
        if (saved && TA_VIEWS[saved.viewId]) bootRoute = saved;
      } catch { /* ignore */ }
    }
    navigate(bootRoute ? bootRoute.viewId : 'dashboard', bootRoute ? bootRoute.arg : null);
  } catch (err) {
    console.error('Apex TradeLab boot error:', err);
    const vc = document.getElementById('view-container');
    if (vc) {
      vc.innerHTML = `<div class="card" style="max-width:480px;margin:60px auto;text-align:center">
        <h2 style="margin-top:0">Couldn't finish loading</h2>
        <p class="small muted">Please reload the page to try again.</p>
        <button type="button" class="btn btn-primary btn-sm" onclick="location.reload()">Reload Page</button>
      </div>`;
    }
  } finally {
    if (window.__APEX_BOOT_TIMER) clearTimeout(window.__APEX_BOOT_TIMER);
    document.documentElement.classList.remove('app-booting');
  }
})();
