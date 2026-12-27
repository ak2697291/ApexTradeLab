// Zero-Dependency Supabase Auth + Full Automatic Cloud Sync Adapter
// Runtime config (SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY) is loaded from server env via GET /api/config.
// Never hardcodes project URLs, refs, or keys in client JavaScript.
// - Private user data (owner-only RLS): tl_profiles, tl_learning_progress, tl_quiz_attempts,
//   tl_risk_policies, tl_trade_journal, tl_arcade_stats, tl_ai_conversations, tl_academy_snapshots
// - Public read-only content catalog: tl_modules, tl_real_examples, tl_patterns, tl_strategies,
//   tl_option_presets, tl_exercises, tl_books, tl_trading_types
window.TA_SUPABASE = (function () {
  const SESSION_KEY = 'apex_tradelab_supabase_cfg_v1';
  const AI_HIST_KEY = 'apex_tradelab_ai_history_v1';

  let runtimeUrl = '';
  let runtimeKey = '';
  let configLoaded = false;
  let configPromise = null;
  let syncState = 'idle'; // 'idle' | 'syncing' | 'sync_error' -> 'error'
  let autoPushTimer = null;
  let pulling = false;

  function loadCfg() {
    const base = { accessToken: '', refreshToken: '', user: null, lastSyncAt: null, autoSync: true };
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        accessToken: parsed.accessToken || '',
        refreshToken: parsed.refreshToken || '',
        user: parsed.user || null,
        lastSyncAt: parsed.lastSyncAt || null,
        autoSync: parsed.autoSync !== false
      };
    } catch { return base; }
  }

  let cfg = loadCfg();
  function saveCfg() {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        accessToken: cfg.accessToken,
        refreshToken: cfg.refreshToken,
        user: cfg.user,
        lastSyncAt: cfg.lastSyncAt,
        autoSync: cfg.autoSync
      }));
    } catch { /* ignore */ }
  }

  function isConfigured() { return !!(runtimeUrl && runtimeKey); }
  function getCfg() {
    return Object.assign({}, cfg, {
      configured: isConfigured(),
      configLoaded
    });
  }
  function isSignedIn() { return !!(cfg.accessToken && cfg.user && cfg.user.id); }

  async function ensureConfig() {
    if (configLoaded) return isConfigured();
    if (configPromise) return configPromise;
    configPromise = (async () => {
      try {
        const res = await fetch('/api/config', { cache: 'no-store' });
        if (res.ok) {
          const d = await res.json();
          runtimeUrl = (d.supabaseUrl || '').trim().replace(/\/+$/, '');
          runtimeKey = (d.supabasePublishableKey || '').trim();
        }
      } catch {
        runtimeUrl = '';
        runtimeKey = '';
      } finally {
        configLoaded = true;
        updateStatusPill();
      }
      return isConfigured();
    })();
    return configPromise;
  }

  function updateStatusPill() {
    if (window.TA_AUTH && typeof TA_AUTH.render === 'function') TA_AUTH.render();
  }

  function getSyncState() { return syncState; }

  function signOut() {
    cfg.accessToken = '';
    cfg.refreshToken = '';
    cfg.user = null;
    syncState = 'idle';
    saveCfg();
    updateStatusPill();
  }

  function headers(authToken) {
    const h = { 'Content-Type': 'application/json', 'apikey': runtimeKey };
    if (authToken) h['Authorization'] = `Bearer ${authToken}`;
    return h;
  }

  async function tryRefreshSession() {
    if (!cfg.refreshToken || !isConfigured()) return false;
    try {
      const res = await fetch(`${runtimeUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: headers(''),
        body: JSON.stringify({ refresh_token: cfg.refreshToken })
      });
      if (!res.ok) return false;
      const d = await res.json();
      if (d && d.access_token) {
        cfg.accessToken = d.access_token;
        if (d.refresh_token) cfg.refreshToken = d.refresh_token;
        if (d.user) cfg.user = d.user;
        saveCfg();
        return true;
      }
      return false;
    } catch { return false; }
  }

  async function req(path, opts = {}, retryAuth = true) {
    await ensureConfig();
    if (!isConfigured()) {
      throw new Error('Accounts are temporarily unavailable. Your progress is still saved on this device.');
    }
    const token = opts.token !== undefined ? opts.token : cfg.accessToken;
    const res = await fetch(`${runtimeUrl}${path}`, {
      ...opts,
      headers: Object.assign(headers(token), opts.headers || {})
    });
    if (res.status === 401 && retryAuth && opts.token === undefined && cfg.refreshToken) {
      const ok = await tryRefreshSession();
      if (ok) return req(path, opts, false);
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const msg = (data && (data.msg || data.message || data.error_description || data.error)) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  }

  async function signUp(email, password) {
    const data = await req('/auth/v1/signup', {
      method: 'POST', token: '',
      body: JSON.stringify({ email, password })
    });
    if (data && data.access_token) {
      cfg.accessToken = data.access_token;
      cfg.refreshToken = data.refresh_token || '';
      cfg.user = data.user || { email };
      saveCfg();
      updateStatusPill();
      // Immediately push initial local state to the brand-new cloud account
      pushState().catch(() => {});
    }
    return data;
  }

  async function signIn(email, password) {
    const data = await req('/auth/v1/token?grant_type=password', {
      method: 'POST', token: '',
      body: JSON.stringify({ email, password })
    });
    cfg.accessToken = data.access_token;
    cfg.refreshToken = data.refresh_token || '';
    cfg.user = data.user || { email };
    saveCfg();
    updateStatusPill();
    // Auto-pull existing cloud progress (or push local if account is brand new)
    try {
      await pullState();
    } catch {
      await pushState().catch(() => {});
    }
    return data;
  }

  async function testConnection() {
    await ensureConfig();
    if (!isConfigured()) {
      throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are not set in the server environment.');
    }
    const res = await fetch(`${runtimeUrl}/rest/v1/tl_academy_snapshots?select=updated_at&limit=1`, {
      headers: headers(cfg.accessToken || '')
    });
    if (res.status === 404) throw new Error('Connected, but `tl_*` tables were not found.');
    if (!res.ok && res.status !== 401 && res.status !== 403) throw new Error(`HTTP ${res.status}`);
    return { ok: true, status: res.status, protectedByRLS: res.status === 401 || res.status === 403 };
  }

  // Push EVERY piece of user progress, arcade, risk policy, journal & AI chat history
  async function pushState() {
    if (!isSignedIn()) throw new Error('Sign in with your Supabase Auth account first.');
    syncState = 'syncing';
    updateStatusPill();
    try {
      const userId = cfg.user.id;
      const state = TA_STORE.get();
      const summary = TA_STORE.getSummary();
      const badges = window.TA_PLAYFUL ? TA_PLAYFUL.getBadges(state, summary).filter(b => b.unlocked).map(b => b.id) : [];
      let aiMessages = [];
      try { aiMessages = JSON.parse(localStorage.getItem(AI_HIST_KEY) || '[]').slice(-30); } catch { aiMessages = []; }

      // 1. Full snapshot backup (single-request fast restore across devices)
      await req('/rest/v1/tl_academy_snapshots', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ user_id: userId, state_json: state, updated_at: new Date().toISOString() })
      });

      // 2. Profile
      await req('/rest/v1/tl_profiles', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          user_id: userId,
          display_name: cfg.user.email || 'Trader',
          theme: state.theme || 'dark',
          total_xp: summary.totalXP,
          rank_label: summary.rank,
          updated_at: new Date().toISOString()
        })
      });

      // 3. Arcade stats, daily streak & unlocked badges
      await req('/rest/v1/tl_arcade_stats', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          user_id: userId,
          streak_count: state.streak?.count || 1,
          streak_last_date: state.streak?.lastDate || new Date().toISOString().slice(0, 10),
          arcade_xp: state.arcade?.xp || 0,
          games_played: state.arcade?.played || 0,
          best_score: state.arcade?.bestScore || 0,
          best_combo: state.arcade?.bestCombo || 0,
          unlocked_badges: badges,
          updated_at: new Date().toISOString()
        })
      });

      // 4. Risk circuit-breaker policy
      const rp = state.riskPolicy;
      await req('/rest/v1/tl_risk_policies', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          user_id: userId,
          account_size: rp.account,
          max_risk_pct: rp.maxRiskPct,
          max_portfolio_heat: rp.maxPortfolioHeat,
          daily_kill_r: rp.dailyKillR,
          monthly_pause_pct: rp.monthlyPausePct,
          updated_at: new Date().toISOString()
        })
      });

      // 5. Learning progress rows (modules, books, exercise steps)
      const progRows = [];
      Object.keys(state.completedLessons || {}).forEach(id => { if (state.completedLessons[id]) progRows.push({ user_id: userId, item_type: 'lesson', item_id: id }); });
      Object.keys(state.booksRead || {}).forEach(id => { if (state.booksRead[id]) progRows.push({ user_id: userId, item_type: 'book', item_id: id }); });
      Object.keys(state.completedSteps || {}).forEach(id => { if (state.completedSteps[id]) progRows.push({ user_id: userId, item_type: 'step', item_id: id }); });
      if (progRows.length) {
        await req('/rest/v1/tl_learning_progress', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(progRows)
        });
      }

      // 6. Trade journal rows (deduped on user_id + client_id)
      if ((state.journal || []).length) {
        const jRows = state.journal.map(tr => ({
          user_id: userId,
          client_id: tr.id,
          trade_date: tr.date,
          ticker: tr.ticker,
          setup: tr.setup,
          direction: tr.dir,
          risk_amt: tr.riskAmt || 0,
          pnl_amt: tr.pnlAmt || (tr.rMult * (tr.riskAmt || 0)),
          r_mult: tr.rMult || 0,
          rule_followed: !!tr.followed,
          note: tr.note || ''
        }));
        await req('/rest/v1/tl_trade_journal?on_conflict=user_id,client_id', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(jRows)
        });
      }

      // 7. Quiz best results log
      const quizRows = Object.entries(state.quizResults || {})
        .filter(([, qr]) => qr && qr.total > 0)
        .map(([exId, qr]) => ({ user_id: userId, exercise_id: exId, score: qr.bestScore, total: qr.total, pct: qr.bestPct }));
      if (quizRows.length) {
        await req('/rest/v1/tl_quiz_attempts', {
          method: 'POST',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify(quizRows)
        });
      }

      // 8. AI Mentor chat history
      if (aiMessages.length) {
        await req('/rest/v1/tl_ai_conversations', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ user_id: userId, messages: aiMessages, updated_at: new Date().toISOString() })
        });
      }

      cfg.lastSyncAt = new Date().toISOString();
      syncState = 'synced';
      saveCfg();
      updateStatusPill();
      return { pushedAt: cfg.lastSyncAt, progressRows: progRows.length, journalRows: (state.journal || []).length, quizRows: quizRows.length, aiMsgs: aiMessages.length };
    } catch (err) {
      syncState = 'error';
      updateStatusPill();
      throw err;
    }
  }

  async function pullState() {
    if (!isSignedIn()) throw new Error('Sign in with your Supabase Auth account first.');
    syncState = 'syncing';
    pulling = true;
    updateStatusPill();
    try {
      const uid = encodeURIComponent(cfg.user.id);
      const rows = await req(`/rest/v1/tl_academy_snapshots?user_id=eq.${uid}&select=state_json,updated_at&limit=1`);
      if (!rows || !rows.length) throw new Error('No cloud snapshot found yet — click "Push Local → Supabase" first.');
      TA_STORE.importJSON(JSON.stringify(rows[0].state_json));

      // Also restore AI Mentor conversation history if available
      try {
        const aiRows = await req(`/rest/v1/tl_ai_conversations?user_id=eq.${uid}&select=messages&limit=1`);
        if (aiRows && aiRows.length && Array.isArray(aiRows[0].messages)) {
          localStorage.setItem(AI_HIST_KEY, JSON.stringify(aiRows[0].messages));
        }
      } catch { /* ignore */ }

      cfg.lastSyncAt = rows[0].updated_at;
      syncState = 'synced';
      saveCfg();
      updateStatusPill();
      return { pulledAt: rows[0].updated_at };
    } catch (err) {
      syncState = 'error';
      updateStatusPill();
      throw err;
    } finally {
      pulling = false;
    }
  }

  // Debounced auto-sync on any local progress/journal/arcade/AI change
  let pendingPush = false;
  function scheduleAutoPush() {
    if (pulling || !cfg.autoSync || !isSignedIn()) return;
    pendingPush = true;
    clearTimeout(autoPushTimer);
    autoPushTimer = setTimeout(() => {
      pendingPush = false;
      pushState().catch(() => {});
    }, 1500);
  }

  function flushPendingPush() {
    if (!pendingPush || pulling || !isSignedIn()) return;
    pendingPush = false;
    clearTimeout(autoPushTimer);
    pushState().catch(() => {});
  }

  // Hydrate ALL 8 public read-only catalog tables from Supabase when seeded (graceful offline fallback)
  async function hydrateCatalogIfAvailable() {
    try {
      const ok = await ensureConfig();
      if (!ok) return false;
      const h = headers('');
      const getT = async (q) => {
        const r = await fetch(`${runtimeUrl}/rest/v1/${q}`, { headers: h });
        return r.ok ? r.json() : null;
      };
      const [mods, exs, pats, strats, opts, exer, books, ttypes] = await Promise.all([
        getT('tl_modules?select=*&order=sort_order.asc'),
        getT('tl_real_examples?select=*'),
        getT('tl_patterns?select=*'),
        getT('tl_strategies?select=*'),
        getT('tl_option_presets?select=*'),
        getT('tl_exercises?select=*&order=sort_order.asc'),
        getT('tl_books?select=*&order=sort_order.asc'),
        getT('tl_trading_types?select=*')
      ]);
      let count = 0;
      if (Array.isArray(mods) && mods.length >= 10) {
        window.TA_CURRICULUM = mods.map(m => ({ id: m.id, code: m.code, title: m.title, level: m.level, duration: m.duration, icon: m.icon, summary: m.summary, sources: m.sources, quickChecks: m.quick_checks, sections: m.sections }));
        count += mods.length;
      }
      if (Array.isArray(exs) && exs.length >= 30) {
        const map = {};
        exs.forEach(e => { map[e.key] = { tag: e.tag, title: e.title, story: e.story, lesson: e.lesson }; });
        window.TA_REAL_EXAMPLES = map;
        count += exs.length;
      }
      if (Array.isArray(pats) && pats.length >= 25) {
        window.TA_CANDLESTICKS = pats.filter(p => p.kind === 'candlestick').map(p => p.payload);
        window.TA_CHART_PATTERNS = pats.filter(p => p.kind === 'chart').map(p => p.payload);
        window.TA_INDICATORS = pats.filter(p => p.kind === 'indicator').map(p => p.payload);
        count += pats.length;
      }
      if (Array.isArray(strats) && strats.length >= 10) {
        window.TA_STRATEGIES = strats.map(s => s.payload);
        const gMap = {};
        strats.forEach(s => { if (s.guide) gMap[s.id] = s.guide; });
        window.TA_STRATEGY_GUIDES = gMap;
        count += strats.length;
      }
      if (Array.isArray(opts) && opts.length >= 10) {
        window.TA_OPTION_PRESETS = opts.map(o => o.payload);
        count += opts.length;
      }
      if (Array.isArray(exer) && exer.length >= 10) {
        window.TA_EXERCISES = exer.map(e => ({ id: e.id, day: e.day_label, phase: e.phase, moduleId: e.module_id, title: e.title, duration: e.duration, objectives: e.objectives, steps: e.steps, quiz: e.quiz }));
        count += exer.length;
      }
      if (Array.isArray(books) && books.length >= 12) {
        window.TA_BEGINNER_BOOKS = books.filter(b => b.is_beginner_track).map(b => b.payload);
        const grpMap = {};
        books.filter(b => !b.is_beginner_track).forEach(b => {
          grpMap[b.category] = grpMap[b.category] || [];
          grpMap[b.category].push(b.payload);
        });
        window.TA_REFERENCES = Object.entries(grpMap).map(([category, items]) => ({ category, items }));
        count += books.length;
      }
      if (Array.isArray(ttypes) && ttypes.length >= 5) {
        window.TA_TRADING_TYPES = ttypes.map(t => t.payload);
        count += ttypes.length;
      }
      return count > 0;
    } catch { return false; }
  }

  // Boot hook: load server env config first, then silently hydrate catalog & keep user progress synced
  async function init() {
    updateStatusPill();
    const ok = await ensureConfig();
    if (!ok) return;
    if (isSignedIn()) {
      pullState().catch(() => {});
    }
    hydrateCatalogIfAvailable().catch(() => {});

    // Automatic multi-device & offline recovery triggers (zero manual sync buttons needed!)
    window.addEventListener('online', () => {
      if (!isSignedIn()) return;
      if (pendingPush) flushPendingPush();
      else pullState().catch(() => {});
    });
    document.addEventListener('visibilitychange', () => {
      if (!isSignedIn()) return;
      if (document.visibilityState === 'hidden') flushPendingPush();
      else if (document.visibilityState === 'visible' && !pendingPush) pullState().catch(() => {});
    });
    window.addEventListener('beforeunload', flushPendingPush);
  }

  return {
    getCfg, isConfigured, isSignedIn, getSyncState, ensureConfig, signUp, signIn, signOut,
    testConnection, pushState, pullState, scheduleAutoPush,
    hydrateCatalogIfAvailable, updateStatusPill, init
  };
})();
