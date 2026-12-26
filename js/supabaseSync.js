// Zero-Dependency Supabase Auth + PostgREST Cloud Sync Adapter
// Targets namespaced `tl_*` tables in project `rudjdpnltcenvipuqerf` (SystemDesignProject).
// Works alongside localStorage so Apex TradeLab remains 100% offline-first.
window.TA_SUPABASE = (function () {
  const CFG_KEY = 'apex_tradelab_supabase_cfg_v1';
  const DEFAULT_URL = 'https://rudjdpnltcenvipuqerf.supabase.co';
  const DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_2XQbGiSW2aQmFqGmTEs60Q_95W_7r5s';

  function loadCfg() {
    const base = { url: DEFAULT_URL, anonKey: DEFAULT_PUBLISHABLE_KEY, accessToken: '', user: null, lastSyncAt: null };
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return Object.assign(base, parsed, {
        url: parsed.url || DEFAULT_URL,
        anonKey: parsed.anonKey || DEFAULT_PUBLISHABLE_KEY
      });
    } catch {
      return base;
    }
  }

  let cfg = loadCfg();
  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* ignore */ }
  }
  function getCfg() { return cfg; }
  function setCredentials(url, anonKey) {
    cfg.url = (url || DEFAULT_URL).trim().replace(/\/+$/, '');
    cfg.anonKey = (anonKey || DEFAULT_PUBLISHABLE_KEY).trim();
    saveCfg();
  }
  function signOut() {
    cfg.accessToken = '';
    cfg.user = null;
    saveCfg();
  }

  function headers(authToken) {
    const h = {
      'Content-Type': 'application/json',
      'apikey': cfg.anonKey
    };
    if (authToken) h['Authorization'] = `Bearer ${authToken}`;
    return h;
  }

  async function req(path, opts = {}) {
    if (!cfg.url || !cfg.anonKey) throw new Error('Enter your Supabase Project URL and Publishable Key first.');
    const res = await fetch(`${cfg.url}${path}`, {
      ...opts,
      headers: Object.assign(headers(opts.token ?? cfg.accessToken), opts.headers || {})
    });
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
      cfg.user = data.user || { email };
      saveCfg();
    }
    return data;
  }

  async function signIn(email, password) {
    const data = await req('/auth/v1/token?grant_type=password', {
      method: 'POST', token: '',
      body: JSON.stringify({ email, password })
    });
    cfg.accessToken = data.access_token;
    cfg.user = data.user || { email };
    saveCfg();
    return data;
  }

  async function testConnection() {
    if (!cfg.url || !cfg.anonKey) throw new Error('Provide Project URL and Publishable Key.');
    const res = await fetch(`${cfg.url}/rest/v1/tl_academy_snapshots?select=updated_at&limit=1`, {
      headers: headers(cfg.accessToken || '')
    });
    if (res.status === 404) throw new Error('Connected, but `tl_*` tables were not found in schema cache.');
    if (!res.ok && res.status !== 401 && res.status !== 403) throw new Error(`HTTP ${res.status}`);
    // 401/403 before sign-in confirms RLS + anon REVOKE are properly protecting private data!
    return { ok: true, status: res.status, protectedByRLS: res.status === 401 || res.status === 403 };
  }

  async function pushState() {
    if (!cfg.accessToken || !cfg.user?.id) throw new Error('Sign in with your Supabase Auth account first.');
    const userId = cfg.user.id;
    const state = TA_STORE.get();
    const summary = TA_STORE.getSummary();

    // 1. Upsert full snapshot backup
    await req('/rest/v1/tl_academy_snapshots', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: userId, state_json: state, updated_at: new Date().toISOString() })
    });

    // 2. Upsert profile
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

    // 3. Upsert risk policy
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

    // 4. Sync learning_progress items (lessons, books, steps)
    const progRows = [];
    Object.keys(state.completedLessons || {}).forEach(id => {
      if (state.completedLessons[id]) progRows.push({ user_id: userId, item_type: 'lesson', item_id: id });
    });
    Object.keys(state.booksRead || {}).forEach(id => {
      if (state.booksRead[id]) progRows.push({ user_id: userId, item_type: 'book', item_id: id });
    });
    Object.keys(state.completedSteps || {}).forEach(id => {
      if (state.completedSteps[id]) progRows.push({ user_id: userId, item_type: 'step', item_id: id });
    });
    if (progRows.length) {
      await req('/rest/v1/tl_learning_progress', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(progRows)
      });
    }

    // 5. Upsert trade journal rows by (user_id, client_id)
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

    // 6. Insert latest best quiz summaries if any (append-only log)
    const quizRows = [];
    Object.entries(state.quizResults || {}).forEach(([exId, qr]) => {
      if (qr && qr.total > 0) {
        quizRows.push({
          user_id: userId,
          exercise_id: exId,
          score: qr.bestScore,
          total: qr.total,
          pct: qr.bestPct
        });
      }
    });
    if (quizRows.length) {
      await req('/rest/v1/tl_quiz_attempts', {
        method: 'POST',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify(quizRows)
      });
    }

    cfg.lastSyncAt = new Date().toISOString();
    saveCfg();
    return { pushedAt: cfg.lastSyncAt, progressRows: progRows.length, journalRows: (state.journal || []).length, quizRows: quizRows.length };
  }

  async function pullState() {
    if (!cfg.accessToken || !cfg.user?.id) throw new Error('Sign in with your Supabase Auth account first.');
    const rows = await req(`/rest/v1/tl_academy_snapshots?user_id=eq.${encodeURIComponent(cfg.user.id)}&select=state_json,updated_at&limit=1`);
    if (!rows || !rows.length) throw new Error('No cloud snapshot found yet — click "Push Local → Cloud" first.');
    TA_STORE.importJSON(JSON.stringify(rows[0].state_json));
    cfg.lastSyncAt = rows[0].updated_at;
    saveCfg();
    return { pulledAt: rows[0].updated_at };
  }

  return { getCfg, setCredentials, signUp, signIn, signOut, testConnection, pushState, pullState };
})();
