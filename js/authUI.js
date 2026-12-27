// Full-Screen Sign In / Create Account Gate + Topbar Account Menu & Sidebar Card
window.TA_AUTH = (function () {
  let mode = 'signin'; // 'signin' | 'signup'
  let menuOpen = false;
  let busy = false;
  let navFn = null;
  let refreshViewFn = null;

  function shortName(email) {
    if (!email) return 'Account';
    const local = email.split('@')[0] || email;
    return local.length > 14 ? local.slice(0, 12) + '…' : local;
  }

  function initial(email) {
    return (email && email.trim()[0] ? email.trim()[0] : 'T').toUpperCase();
  }

  function syncLabel() {
    if (!window.TA_SUPABASE) return { text: 'Saved locally', cls: 'synced', detail: 'Saved on this device' };
    const cfg = TA_SUPABASE.getCfg();
    const st = TA_SUPABASE.getSyncState ? TA_SUPABASE.getSyncState() : 'idle';
    if (st === 'syncing') return { text: 'Saving…', cls: 'syncing', detail: 'Saving your progress…' };
    if (st === 'error') return { text: 'Saved locally', cls: 'error', detail: 'Offline — saved on this device' };
    const t = cfg.lastSyncAt
      ? `All progress saved · ${new Date(cfg.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : 'All progress saved';
    return { text: 'Saved', cls: 'synced', detail: t };
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function isSignedIn() {
    return !!(window.TA_SUPABASE && TA_SUPABASE.isSignedIn());
  }

  function ensureGate() {
    let gate = document.getElementById('auth-gate');
    if (gate) return gate;
    gate = document.createElement('div');
    gate.id = 'auth-gate';
    gate.className = 'auth-gate hidden';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-label', 'Sign in to Apex TradeLab');
    gate.innerHTML = `
      <button type="button" id="auth-gate-theme" class="icon-btn auth-gate-theme" title="Toggle light/dark theme" aria-label="Toggle theme">☀</button>
      <div class="auth-gate-shell">
        <div class="auth-gate-hero">
          <div>
            <div class="auth-modal-brand" style="margin-bottom:22px">
              <div class="brand-logo" aria-hidden="true" style="width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center">
                <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                  <rect x="3" y="13" width="5" height="10" rx="1.4" fill="#ff4d6d"/>
                  <line x1="5.5" y1="9" x2="5.5" y2="25" stroke="#ff4d6d" stroke-width="1.8" stroke-linecap="round"/>
                  <rect x="11.5" y="7" width="5" height="13" rx="1.4" fill="#10e59a"/>
                  <line x1="14" y1="3" x2="14" y2="23" stroke="#10e59a" stroke-width="1.8" stroke-linecap="round"/>
                  <rect x="20" y="4" width="5" height="9" rx="1.4" fill="#38e8ff"/>
                  <line x1="22.5" y1="2" x2="22.5" y2="17" stroke="#38e8ff" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </div>
              <div class="brand-text">
                <span class="brand-name" style="font-size:17px">Apex TradeLab</span>
                <span class="brand-sub">Beginner → Pro Academy</span>
              </div>
            </div>
            <div class="auth-gate-kicker">Interactive Trading Academy</div>
            <h1 class="auth-gate-headline">Learn markets like an engineer.</h1>
            <p class="auth-gate-lead">Master price action, strategies, options Greeks, risk math, and trading psychology — with interactive labs, Arcade drills, and your personal AI Mentor.</p>
          </div>
          <ul class="auth-gate-features">
            <li><span class="auth-feat-icon">📖</span><span>10 bite-sized theory modules &amp; visual labs</span></li>
            <li><span class="auth-feat-icon">⚡</span><span>Options, Greeks &amp; Monte Carlo simulators</span></li>
            <li><span class="auth-feat-icon">🎮</span><span>Trading Arcade, quizzes &amp; trade journal</span></li>
            <li><span class="auth-feat-icon">✨</span><span>AI Mentor &amp; progress saved automatically</span></li>
          </ul>
        </div>

        <div class="auth-gate-panel">
          <h2 id="auth-modal-title" class="auth-modal-title">Welcome back</h2>
          <p id="auth-modal-sub" class="auth-modal-sub">Sign in to continue your lessons, quizzes, journal &amp; Arcade progress.</p>

          <div class="auth-tabs" role="tablist">
            <button type="button" class="auth-tab" data-auth-mode="signin" role="tab">Sign In</button>
            <button type="button" class="auth-tab" data-auth-mode="signup" role="tab">Create Account</button>
          </div>

          <form id="auth-form" class="auth-form" novalidate>
            <div class="auth-field">
              <label for="auth-email">Email</label>
              <input id="auth-email" type="email" autocomplete="email" placeholder="you@example.com" required />
            </div>
            <div class="auth-field">
              <label for="auth-password">Password</label>
              <div class="auth-input-wrap">
                <input id="auth-password" type="password" autocomplete="current-password" placeholder="Min 6 characters" minlength="6" required />
                <button type="button" id="auth-pw-toggle" class="auth-pw-toggle" aria-label="Show password">Show</button>
              </div>
            </div>
            <div id="auth-msg" class="auth-msg hidden" role="alert"></div>
            <button type="submit" id="auth-submit-btn" class="auth-submit-btn">Sign In</button>
          </form>

          <div id="auth-modal-foot" class="auth-modal-foot"></div>
        </div>
      </div>
    `;
    document.body.appendChild(gate);

    const themeBtn = gate.querySelector('#auth-gate-theme');
    const syncThemeBtn = () => {
      const t = document.documentElement.getAttribute('data-theme') || 'dark';
      themeBtn.textContent = t === 'dark' ? '☀' : '☾';
    };
    syncThemeBtn();
    themeBtn.addEventListener('click', () => {
      const mainTheme = document.getElementById('theme-toggle');
      if (mainTheme) mainTheme.click();
      syncThemeBtn();
    });

    gate.querySelectorAll('[data-auth-mode]').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.authMode));
    });
    const pwInput = gate.querySelector('#auth-password');
    const pwToggle = gate.querySelector('#auth-pw-toggle');
    pwToggle.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
    gate.querySelector('#auth-form').addEventListener('submit', handleSubmit);
    return gate;
  }

  function showMsg(type, text) {
    const el = document.getElementById('auth-msg');
    if (!el) return;
    if (!text) {
      el.className = 'auth-msg hidden';
      el.textContent = '';
      return;
    }
    el.className = `auth-msg ${type}`;
    el.textContent = text;
  }

  function setMode(nextMode) {
    mode = nextMode === 'signup' ? 'signup' : 'signin';
    const g = ensureGate();
    g.querySelectorAll('[data-auth-mode]').forEach(t => {
      const active = t.dataset.authMode === mode;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    g.querySelector('#auth-modal-title').textContent = mode === 'signup' ? 'Create your account' : 'Welcome back';
    g.querySelector('#auth-modal-sub').textContent = mode === 'signup'
      ? 'Start your learning journey — progress is saved automatically across devices.'
      : 'Sign in to continue your lessons, quizzes, journal & Arcade progress.';
    g.querySelector('#auth-password').setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
    g.querySelector('#auth-submit-btn').textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    g.querySelector('#auth-modal-foot').innerHTML = mode === 'signup'
      ? `Already have an account? <button type="button" class="auth-switch-link" id="auth-switch-inline">Sign in</button>`
      : `New to Apex TradeLab? <button type="button" class="auth-switch-link" id="auth-switch-inline">Create an account</button>`;
    g.querySelector('#auth-switch-inline').addEventListener('click', () => setMode(mode === 'signup' ? 'signin' : 'signup'));
    showMsg('', '');
  }

  function applyGateState() {
    const g = ensureGate();
    const themeBtn = g.querySelector('#auth-gate-theme');
    if (themeBtn) {
      const t = document.documentElement.getAttribute('data-theme') || 'dark';
      themeBtn.textContent = t === 'dark' ? '☀' : '☾';
    }
    if (isSignedIn()) {
      document.documentElement.classList.remove('auth-locked');
      document.body.classList.remove('auth-locked');
      g.classList.add('hidden');
    } else {
      document.documentElement.classList.add('auth-locked');
      document.body.classList.add('auth-locked');
      setMode(mode);
      g.classList.remove('hidden');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const email = (document.getElementById('auth-email').value || '').trim();
    const pass = document.getElementById('auth-password').value || '';
    if (!email || !email.includes('@')) {
      showMsg('error', 'Please enter a valid email address.');
      return;
    }
    if (pass.length < 6) {
      showMsg('error', 'Password must be at least 6 characters.');
      return;
    }
    const submitBtn = document.getElementById('auth-submit-btn');
    busy = true;
    submitBtn.disabled = true;
    submitBtn.textContent = mode === 'signup' ? 'Creating account…' : 'Signing in…';
    showMsg('', '');

    try {
      if (mode === 'signup') {
        const res = await TA_SUPABASE.signUp(email, pass);
        if (res && res.access_token) {
          window.TA_TOAST('Account created! Welcome aboard.');
          render();
          if (refreshViewFn) refreshViewFn();
        } else {
          showMsg('success', 'Account created! Please check your email inbox to confirm, then sign in.');
        }
      } else {
        await TA_SUPABASE.signIn(email, pass);
        window.TA_TOAST('Welcome back!');
        render();
        if (refreshViewFn) refreshViewFn();
      }
    } catch (err) {
      showMsg('error', err && err.message ? err.message : 'Unable to sign in right now. Please try again.');
    } finally {
      busy = false;
      submitBtn.disabled = false;
      submitBtn.textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    }
  }

  function renderTopbarSlot() {
    const slot = document.getElementById('auth-slot');
    if (!slot) return;
    if (!isSignedIn()) {
      menuOpen = false;
      slot.innerHTML = `<button type="button" id="auth-open-btn" class="auth-signin-btn"><span>Sign in</span></button>`;
      slot.querySelector('#auth-open-btn').addEventListener('click', () => open('signin'));
      return;
    }

    const email = TA_SUPABASE.getCfg().user.email || 'trader@apex';
    const sync = syncLabel();
    slot.innerHTML = `
      <button type="button" id="account-btn" class="account-btn" aria-haspopup="menu" aria-expanded="${menuOpen ? 'true' : 'false'}">
        <span class="account-avatar">${escapeHtml(initial(email))}<span class="account-avatar-dot ${sync.cls}"></span></span>
        <span class="account-label">${escapeHtml(shortName(email))}</span>
        <span class="account-caret">▾</span>
      </button>
      <div id="account-menu" class="account-menu ${menuOpen ? '' : 'hidden'}" role="menu">
        <div class="account-menu-head">
          <span class="account-avatar">${escapeHtml(initial(email))}</span>
          <div style="min-width:0;flex:1">
            <div class="account-menu-email" title="${escapeHtml(email)}">${escapeHtml(email)}</div>
            <div class="account-menu-sync">${escapeHtml(sync.detail)}</div>
          </div>
        </div>
        <button type="button" class="account-menu-item" id="am-scorecard" role="menuitem">🏆 Scorecard &amp; Journal</button>
        <div class="account-menu-sep"></div>
        <button type="button" class="account-menu-item danger" id="am-signout" role="menuitem">↩ Sign Out</button>
      </div>
    `;

    slot.querySelector('#account-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      menuOpen = !menuOpen;
      renderTopbarSlot();
    });
    slot.querySelector('#am-scorecard').addEventListener('click', () => {
      menuOpen = false;
      renderTopbarSlot();
      if (navFn) navFn('scorecard');
    });
    slot.querySelector('#am-signout').addEventListener('click', () => {
      menuOpen = false;
      TA_SUPABASE.signOut();
      window.TA_TOAST('Signed out.');
      render();
      const pw = document.getElementById('auth-password');
      if (pw) pw.value = '';
    });
  }

  function renderSidebarAccount() {
    const box = document.getElementById('sidebar-account');
    if (!box) return;
    if (!isSignedIn()) {
      box.innerHTML = '';
      return;
    }

    const email = TA_SUPABASE.getCfg().user.email || 'trader@apex';
    const sync = syncLabel();
    box.innerHTML = `
      <button type="button" id="sidebar-profile-btn" class="sidebar-auth-cta" style="background:var(--surface-2)">
        <span class="account-avatar">${escapeHtml(initial(email))}<span class="account-avatar-dot ${sync.cls}"></span></span>
        <div style="min-width:0;flex:1">
          <div class="sidebar-auth-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(shortName(email))}</div>
          <div class="sidebar-auth-sub">${escapeHtml(sync.detail)}</div>
        </div>
      </button>
    `;
    box.querySelector('#sidebar-profile-btn').addEventListener('click', () => {
      if (navFn) navFn('scorecard');
    });
  }

  function render() {
    applyGateState();
    renderTopbarSlot();
    renderSidebarAccount();
  }

  function open(initialMode = 'signin') {
    menuOpen = false;
    setMode(initialMode);
    applyGateState();
    setTimeout(() => {
      const inp = document.getElementById('auth-email');
      if (inp) inp.focus();
    }, 30);
  }

  function close() {
    if (!isSignedIn()) return; // app stays gated until signed in
    applyGateState();
  }

  function init(opts = {}) {
    navFn = opts.navigate || null;
    refreshViewFn = opts.refreshView || null;
    document.addEventListener('click', (e) => {
      if (menuOpen && !e.target.closest('#auth-slot')) {
        menuOpen = false;
        renderTopbarSlot();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) {
        menuOpen = false;
        renderTopbarSlot();
      }
    });
    render();
  }

  return { init, open, close, render, isSignedIn };
})();
