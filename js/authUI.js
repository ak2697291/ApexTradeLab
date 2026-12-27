// Global Sign In / Create Account Modal, Topbar Account Menu & Sidebar Account Card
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
    if (!window.TA_SUPABASE) return { text: 'Offline', cls: 'error', detail: 'Sync unavailable' };
    const cfg = TA_SUPABASE.getCfg();
    const st = TA_SUPABASE.getSyncState ? TA_SUPABASE.getSyncState() : 'idle';
    if (st === 'syncing') return { text: 'Syncing…', cls: 'syncing', detail: 'Syncing to Supabase…' };
    if (st === 'error') return { text: 'Offline', cls: 'error', detail: 'Will retry automatically' };
    const t = cfg.lastSyncAt ? `Synced ${new Date(cfg.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Cloud sync active';
    return { text: 'Synced', cls: 'synced', detail: t };
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function renderTopbarSlot() {
    const slot = document.getElementById('auth-slot');
    if (!slot) return;
    const signedIn = window.TA_SUPABASE && TA_SUPABASE.isSignedIn();
    if (!signedIn) {
      menuOpen = false;
      slot.innerHTML = `<button type="button" id="auth-open-btn" class="auth-signin-btn" aria-haspopup="dialog"><span>Sign in</span></button>`;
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
        <button type="button" class="account-menu-item" id="am-sync" role="menuitem">☁ Sync Now</button>
        <button type="button" class="account-menu-item" id="am-settings" role="menuitem">⚙ Cloud Settings &amp; Tables</button>
        <div class="account-menu-sep"></div>
        <button type="button" class="account-menu-item danger" id="am-signout" role="menuitem">↩ Sign Out</button>
      </div>
    `;

    slot.querySelector('#account-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      menuOpen = !menuOpen;
      renderTopbarSlot();
    });
    slot.querySelector('#am-sync').addEventListener('click', async () => {
      menuOpen = false;
      renderTopbarSlot();
      try {
        await TA_SUPABASE.pushState();
        window.TA_TOAST('Synced all progress to Supabase!');
      } catch (err) {
        window.TA_TOAST(`Sync failed: ${err.message}`);
      }
      render();
    });
    slot.querySelector('#am-settings').addEventListener('click', () => {
      menuOpen = false;
      renderTopbarSlot();
      if (navFn) navFn('scorecard', 'supabase');
    });
    slot.querySelector('#am-signout').addEventListener('click', () => {
      menuOpen = false;
      TA_SUPABASE.signOut();
      window.TA_TOAST('Signed out. Local cache kept safe.');
      render();
      if (refreshViewFn) refreshViewFn();
    });
  }

  function renderSidebarAccount() {
    const box = document.getElementById('sidebar-account');
    if (!box) return;
    const signedIn = window.TA_SUPABASE && TA_SUPABASE.isSignedIn();
    if (!signedIn) {
      box.innerHTML = `
        <button type="button" id="sidebar-signin-btn" class="sidebar-auth-cta">
          <span class="sidebar-auth-icon">→</span>
          <div style="min-width:0;flex:1">
            <div class="sidebar-auth-title">Sign in / Create account</div>
            <div class="sidebar-auth-sub">Save progress across devices</div>
          </div>
        </button>
      `;
      box.querySelector('#sidebar-signin-btn').addEventListener('click', () => open('signin'));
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
      if (navFn) navFn('scorecard', 'supabase');
    });
  }

  function render() {
    renderTopbarSlot();
    renderSidebarAccount();
  }

  function ensureModal() {
    let backdrop = document.getElementById('auth-modal-backdrop');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'auth-modal-backdrop';
    backdrop.className = 'auth-modal-backdrop hidden';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Sign in or create account');
    backdrop.innerHTML = `
      <div class="auth-modal">
        <button type="button" id="auth-close-btn" class="auth-close-btn" aria-label="Close">✕</button>
        <div class="auth-modal-brand">
          <div class="brand-logo" aria-hidden="true" style="width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center">
            <svg viewBox="0 0 28 28" width="22" height="22" fill="none">
              <rect x="3" y="13" width="5" height="10" rx="1.4" fill="#ff4d6d"/>
              <line x1="5.5" y1="9" x2="5.5" y2="25" stroke="#ff4d6d" stroke-width="1.8" stroke-linecap="round"/>
              <rect x="11.5" y="7" width="5" height="13" rx="1.4" fill="#10e59a"/>
              <line x1="14" y1="3" x2="14" y2="23" stroke="#10e59a" stroke-width="1.8" stroke-linecap="round"/>
              <rect x="20" y="4" width="5" height="9" rx="1.4" fill="#38e8ff"/>
              <line x1="22.5" y1="2" x2="22.5" y2="17" stroke="#38e8ff" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="brand-name" style="font-size:15px">Apex TradeLab</span>
        </div>
        <h2 id="auth-modal-title" class="auth-modal-title">Welcome back</h2>
        <p id="auth-modal-sub" class="auth-modal-sub">Sign in to sync your lessons, quizzes, Arcade streak, journal &amp; AI Mentor across devices.</p>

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
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    backdrop.querySelector('#auth-close-btn').addEventListener('click', close);
    backdrop.querySelectorAll('[data-auth-mode]').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.authMode));
    });
    const pwInput = backdrop.querySelector('#auth-password');
    const pwToggle = backdrop.querySelector('#auth-pw-toggle');
    pwToggle.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });

    backdrop.querySelector('#auth-form').addEventListener('submit', handleSubmit);
    return backdrop;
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
    const b = ensureModal();
    b.querySelectorAll('[data-auth-mode]').forEach(t => {
      const active = t.dataset.authMode === mode;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    b.querySelector('#auth-modal-title').textContent = mode === 'signup' ? 'Create your free account' : 'Welcome back';
    b.querySelector('#auth-modal-sub').textContent = mode === 'signup'
      ? 'Your current offline progress will automatically upload to your new cloud account.'
      : 'Sign in to sync your lessons, quizzes, Arcade streak, journal & AI Mentor across devices.';
    b.querySelector('#auth-password').setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
    b.querySelector('#auth-submit-btn').textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    b.querySelector('#auth-modal-foot').innerHTML = mode === 'signup'
      ? `Already have an account? <button type="button" class="auth-switch-link" id="auth-switch-inline">Sign in</button>`
      : `New to Apex TradeLab? <button type="button" class="auth-switch-link" id="auth-switch-inline">Create an account</button>`;
    b.querySelector('#auth-switch-inline').addEventListener('click', () => setMode(mode === 'signup' ? 'signin' : 'signup'));
    showMsg('', '');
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
          window.TA_TOAST('Account created! Syncing your progress…');
          render();
          if (refreshViewFn) refreshViewFn();
          close();
        } else {
          showMsg('success', 'Account created! Please check your email inbox to confirm, then sign in.');
        }
      } else {
        await TA_SUPABASE.signIn(email, pass);
        window.TA_TOAST('Signed in & synced with Supabase!');
        render();
        if (refreshViewFn) refreshViewFn();
        close();
      }
    } catch (err) {
      showMsg('error', err && err.message ? err.message : 'Authentication failed. Please try again.');
    } finally {
      busy = false;
      submitBtn.disabled = false;
      submitBtn.textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    }
  }

  function open(initialMode = 'signin') {
    menuOpen = false;
    renderTopbarSlot();
    const b = ensureModal();
    setMode(initialMode);
    b.classList.remove('hidden');
    setTimeout(() => {
      const inp = document.getElementById('auth-email');
      if (inp) inp.focus();
    }, 30);
  }

  function close() {
    const b = document.getElementById('auth-modal-backdrop');
    if (b) b.classList.add('hidden');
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
      if (e.key === 'Escape') {
        const b = document.getElementById('auth-modal-backdrop');
        if (b && !b.classList.contains('hidden')) close();
        else if (menuOpen) { menuOpen = false; renderTopbarSlot(); }
      }
    });
    render();
  }

  return { init, open, close, render };
})();
