window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.scorecard = function (el, nav, initialTab) {
  const validTabs = ['overview', 'history', 'journal', 'policy', 'supabase'];
  let activeTab = validTabs.includes(initialTab) ? initialTab : 'overview';

  const render = () => {
    const state = TA_STORE.get();
    const s = TA_STORE.getSummary();
    const rp = state.riskPolicy;

    el.innerHTML = `
      <div class="page-header">
        <div class="row-between">
          <div>
            <h1>Scorecard, Analysis &amp; Trade Journal</h1>
            <p>Track mastery across every theory module, inspect automated weak-area diagnostics, set hard risk circuit breakers, and log paper/live trades to measure real Net Expectancy in R.</p>
          </div>
          <div class="row">
            <button id="btn-export" class="btn btn-sm">⬇ Export Progress JSON</button>
            <label class="btn btn-sm" style="cursor:pointer">⬆ Import JSON<input type="file" id="inp-import" accept=".json" style="display:none"/></label>
            <button id="btn-reset" class="btn btn-sm btn-bear">Reset Data</button>
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-t="overview">📊 Mastery &amp; Diagnostics</button>
        <button class="tab-btn ${activeTab === 'history' ? 'active' : ''}" data-t="history">🧾 Exercise &amp; Quiz Matrix</button>
        <button class="tab-btn ${activeTab === 'journal' ? 'active' : ''}" data-t="journal">📓 Paper Trade Journal (${s.journalStats.count})</button>
        <button class="tab-btn ${activeTab === 'policy' ? 'active' : ''}" data-t="policy">🛡 Risk Circuit Breakers</button>
        <button class="tab-btn ${activeTab === 'supabase' ? 'active' : ''}" data-t="supabase">☁ Supabase Cloud Sync</button>
      </div>

      <div id="sc-body"></div>
    `;

    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.t; render(); }));
    el.querySelector('#btn-export').addEventListener('click', () => {
      const blob = new Blob([TA_STORE.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'apex-tradelab-progress.json';
      a.click();
      window.TA_TOAST('Exported progress backup!');
    });
    el.querySelector('#inp-import').addEventListener('change', e => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { TA_STORE.importJSON(r.result); window.TA_TOAST('Imported progress!'); render(); }
        catch { window.TA_TOAST('Invalid JSON file.'); }
      };
      r.readAsText(f);
    });
    el.querySelector('#btn-reset').addEventListener('click', () => {
      if (confirm('Reset all completed lessons, quiz scores, and journal entries?')) {
        TA_STORE.resetAll();
        window.TA_TOAST('All local data reset.');
        render();
      }
    });

    const body = el.querySelector('#sc-body');

    if (activeTab === 'overview') {
      body.innerHTML = `
        <div class="grid grid-4" style="margin-bottom:16px">
          <div class="kpi-card"><div class="kpi-label">Overall Readiness</div><div class="kpi-value text-accent">${s.readiness}%</div><div class="kpi-sub">35% Theory · 45% Pass · 20% Avg%</div></div>
          <div class="kpi-card"><div class="kpi-label">Current Rank &amp; XP</div><div class="kpi-value text-bull">${s.totalXP} XP</div><div class="kpi-sub">${s.rank}</div></div>
          <div class="kpi-card"><div class="kpi-label">Avg Best Quiz Score</div><div class="kpi-value text-violet">${s.avgQuizPct}%</div><div class="kpi-sub">${s.quizAttempted} / ${s.exTotal} tests attempted</div></div>
          <div class="kpi-card"><div class="kpi-label">Exercises Passed</div><div class="kpi-value">${s.exPassed} / ${s.exTotal}</div><div class="kpi-sub">Passing threshold: ≥80%</div></div>
        </div>

        <div class="grid grid-asymmetric">
          <div class="card">
            <h2 class="section-title">Per-Module Mastery Breakdown</h2>
            <div class="stack" style="gap:12px">
              ${s.moduleStats.map(m => `
                <div>
                  <div class="row-between small" style="margin-bottom:4px">
                    <span><strong class="mono">${m.code}</strong> · ${m.title}</span>
                    <span class="mono ${m.mastery >= 80 ? 'text-bull' : m.mastery >= 40 ? 'text-amber' : 'dim'}">${m.mastery}%</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${m.mastery}%"></div></div>
                  <div class="xs dim" style="margin-top:3px">Theory: ${m.lessonDone ? '✓ Complete' : 'Pending'} · Quizzes attempted: ${m.attempted}/${m.totalEx} · Best avg: ${m.quizAvg}%</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="stack">
            <div class="card">
              <h2 class="section-title">Competency Radar</h2>
              ${TA_VISUALS.radarChartSVG(s.moduleStats)}
            </div>
            <div class="card">
              <h2 class="section-title">Automated Weak-Area Diagnostics</h2>
              ${s.weakAreas.length === 0
                ? `<div class="callout callout-tip" style="margin:0"><strong>Pro Graduation Gate Cleared!</strong>Every module is ≥80%. Transition to 50–100 logged paper trades with positive expectancy before scaling live capital.</div>`
                : `<div class="stack" style="gap:8px">${s.weakAreas.slice(0, 4).map(w => `
                  <div class="row-between" style="padding:8px 10px;border-radius:7px;background:var(--surface-2);border:1px solid var(--border)">
                    <div>
                      <div style="font-weight:600;font-size:13px">${w.code}: ${w.title}</div>
                      <div class="xs ${w.mastery < 40 ? 'text-bear' : 'text-amber'}">${w.mastery}% mastery · ${!w.lessonDone ? 'Read theory first' : 'Raise quiz score ≥80%'}</div>
                    </div>
                    <button class="btn btn-sm" data-go-mod="${w.id}">Study →</button>
                  </div>
                `).join('')}</div>`}
            </div>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-go-mod]').forEach(b => b.addEventListener('click', () => nav('learn', b.dataset.goMod)));
    }

    if (activeTab === 'history') {
      body.innerHTML = `
        <div class="card" style="padding:0;overflow:hidden">
          <div class="table-wrap" style="border:none;border-radius:0">
            <table>
              <thead><tr><th>Exercise</th><th>Sprint Day</th><th>Phase</th><th>Steps Done</th><th>Attempts</th><th>Best Score</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${TA_EXERCISES.map(ex => {
                  const r = state.quizResults[ex.id];
                  const sd = ex.steps.filter((_, i) => state.completedSteps[`${ex.id}-${i}`]).length;
                  const passed = r && r.bestPct >= 80;
                  return `<tr>
                    <td><strong class="mono">${ex.id.toUpperCase()}</strong> — ${ex.title}</td>
                    <td class="xs muted">${ex.day}</td>
                    <td><span class="badge">${ex.phase}</span></td>
                    <td class="mono small">${sd}/${ex.steps.length}</td>
                    <td class="mono small">${r ? r.attempts : 0}</td>
                    <td class="mono ${r ? (passed ? 'text-bull' : 'text-amber') : 'dim'}">${r ? `${r.bestScore}/${r.total} (${r.bestPct}%)` : '—'}</td>
                    <td>${passed ? '<span class="badge badge-bull">Passed</span>' : r ? '<span class="badge badge-amber">Retry</span>' : '<span class="badge">Pending</span>'}</td>
                    <td><button class="btn btn-sm" data-go-ex="${ex.id}">${r ? 'Retake' : 'Take Test'}</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-go-ex]').forEach(b => b.addEventListener('click', () => nav('exercises', b.dataset.goEx)));
    }

    if (activeTab === 'journal') {
      const js = s.journalStats;
      body.innerHTML = `
        <div class="grid grid-4" style="margin-bottom:16px">
          <div class="kpi-card"><div class="kpi-label">Logged Trades</div><div class="kpi-value">${js.count}</div><div class="kpi-sub">Goal: 50–100 before big size</div></div>
          <div class="kpi-card"><div class="kpi-label">Win Rate</div><div class="kpi-value text-accent">${js.winRate.toFixed(1)}%</div></div>
          <div class="kpi-card"><div class="kpi-label">Net Expectancy</div><div class="kpi-value ${js.expectancy >= 0 ? 'text-bull' : 'text-bear'}">${js.expectancy >= 0 ? '+' : ''}${js.expectancy.toFixed(2)}R</div><div class="kpi-sub">PF: ${js.pf >= 90 ? '∞' : js.pf.toFixed(2)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Rule Compliance</div><div class="kpi-value ${js.compliance >= 90 ? 'text-bull' : 'text-amber'}">${js.compliance.toFixed(0)}%</div><div class="kpi-sub">Process score (Target ≥95%)</div></div>
        </div>

        <div class="card" style="margin-bottom:16px">
          <h3 class="section-title">Log New Paper / Live Trade</h3>
          <form id="j-form" class="grid grid-4" style="gap:10px;align-items:end">
            <div class="field"><label class="field-label">Ticker</label><input type="text" id="jf-ticker" placeholder="NIFTY / SPY / AAPL" required /></div>
            <div class="field"><label class="field-label">Setup Tag</label><input type="text" id="jf-setup" placeholder="EMA20 Pullback / Condor" required /></div>
            <div class="field"><label class="field-label">Direction</label><select id="jf-dir"><option>Long</option><option>Short</option><option>Options Spread</option></select></div>
            <div class="field"><label class="field-label">Result (in R-multiple)</label><input type="number" step="0.05" id="jf-r" placeholder="e.g. 2.1 or -1.0" required /></div>
            <div class="field"><label class="field-label">Risk Amt (1R)</label><input type="number" id="jf-risk" value="${Math.round(rp.account * rp.maxRiskPct / 100)}" required /></div>
            <div class="field" style="grid-column:span 2"><label class="field-label">Post-Mortem Note (Process &amp; Emotion)</label><input type="text" id="jf-note" placeholder="Did you wait for close confirmation? Any hesitation?" /></div>
            <div class="row" style="justify-content:space-between">
              <label class="row small" style="cursor:pointer;gap:5px"><input type="checkbox" id="jf-ok" checked style="width:15px;height:15px;accent-color:var(--bull)"/>Rule OK?</label>
              <button type="submit" class="btn btn-primary btn-sm">+ Log Trade</button>
            </div>
          </form>
        </div>

        <div class="card" style="padding:0;overflow:hidden">
          <div class="table-wrap" style="border:none;border-radius:0">
            <table>
              <thead><tr><th>Date</th><th>Ticker</th><th>Setup</th><th>Dir</th><th>R-Multiple</th><th>PnL Est.</th><th>Process</th><th>Note</th><th></th></tr></thead>
              <tbody>
                ${state.journal.map(tr => `<tr>
                  <td class="mono xs muted">${tr.date}</td>
                  <td><strong>${tr.ticker}</strong></td>
                  <td class="small">${tr.setup}</td>
                  <td><span class="badge">${tr.dir}</span></td>
                  <td class="mono ${tr.rMult >= 0 ? 'text-bull' : 'text-bear'}" style="font-weight:700">${tr.rMult >= 0 ? '+' : ''}${tr.rMult.toFixed(2)}R</td>
                  <td class="mono small">${(tr.rMult * tr.riskAmt) >= 0 ? '+' : ''}${Math.round(tr.rMult * tr.riskAmt).toLocaleString()}</td>
                  <td>${tr.followed ? '<span class="badge badge-bull">✓ Followed</span>' : '<span class="badge badge-bear">✗ Broke Rule</span>'}</td>
                  <td class="xs muted">${tr.note || '—'}</td>
                  <td><button class="btn btn-sm btn-ghost" data-del-tr="${tr.id}">✕</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      body.querySelector('#j-form').addEventListener('submit', e => {
        e.preventDefault();
        const rMult = parseFloat(body.querySelector('#jf-r').value) || 0;
        const riskAmt = parseFloat(body.querySelector('#jf-risk').value) || 0;
        TA_STORE.addJournalEntry({
          date: new Date().toISOString().slice(0, 10),
          ticker: body.querySelector('#jf-ticker').value.trim().toUpperCase(),
          setup: body.querySelector('#jf-setup').value.trim(),
          dir: body.querySelector('#jf-dir').value,
          riskAmt, pnlAmt: rMult * riskAmt, rMult,
          followed: body.querySelector('#jf-ok').checked,
          note: body.querySelector('#jf-note').value.trim()
        });
        window.TA_TOAST('Trade logged to journal! (+25 XP)');
        render();
      });
      body.querySelectorAll('[data-del-tr]').forEach(b => b.addEventListener('click', () => {
        TA_STORE.deleteJournalEntry(b.dataset.delTr);
        render();
      }));
    }

    if (activeTab === 'policy') {
      const maxR = Math.round(rp.account * rp.maxRiskPct / 100);
      const maxHeat = Math.round(rp.account * rp.maxPortfolioHeat / 100);
      body.innerHTML = `
        <div class="card" style="max-width:720px">
          <h2 class="section-title">🛡 Hard Risk Guardrails (Production Circuit Breakers)</h2>
          <p class="small muted">Edit your non-negotiable personal risk rules. Auto-saved locally and linked to your Trade Journal risk default.</p>
          <div class="grid grid-2" style="gap:12px;margin:14px 0">
            <div class="field"><label class="field-label">Total Trading Capital</label><input type="number" id="rp-acc" value="${rp.account}" /></div>
            <div class="field"><label class="field-label">Max Risk Per Trade (%)</label><input type="number" step="0.1" id="rp-risk" value="${rp.maxRiskPct}" /></div>
            <div class="field"><label class="field-label">Max Open Portfolio Heat (%)</label><input type="number" step="0.5" id="rp-heat" value="${rp.maxPortfolioHeat}" /></div>
            <div class="field"><label class="field-label">Daily Kill Switch (in R)</label><input type="number" step="0.5" id="rp-daily" value="${rp.dailyKillR}" /></div>
            <div class="field"><label class="field-label">Monthly Drawdown Pause (%)</label><input type="number" step="0.5" id="rp-monthly" value="${rp.monthlyPausePct}" /></div>
          </div>
          <button id="rp-save" class="btn btn-primary">Save Risk Policy</button>
          <hr class="sep"/>
          <div class="callout callout-info" style="margin:0">
            <strong>Your Active Guardrails Summary</strong>
            Max loss per trade (1R): <code>${maxR.toLocaleString()}</code> · Max simultaneous open risk: <code>${maxHeat.toLocaleString()}</code> · Lock out for the day at <code>${rp.dailyKillR}R</code> · Cut size 50% &amp; audit if monthly DD hits <code>${rp.monthlyPausePct}%</code>.
          </div>
        </div>
      `;
      body.querySelector('#rp-save').addEventListener('click', () => {
        TA_STORE.updateRiskPolicy({
          account: +body.querySelector('#rp-acc').value || 100000,
          maxRiskPct: +body.querySelector('#rp-risk').value || 1,
          maxPortfolioHeat: +body.querySelector('#rp-heat').value || 4,
          dailyKillR: +body.querySelector('#rp-daily').value || -2,
          monthlyPausePct: +body.querySelector('#rp-monthly').value || -6
        });
        window.TA_TOAST('Risk policy saved!');
        render();
      });
    }

    if (activeTab === 'supabase') {
      const sb = TA_SUPABASE.getCfg();
      if (!sb.configLoaded && TA_SUPABASE.ensureConfig) {
        TA_SUPABASE.ensureConfig().then(() => { if (activeTab === 'supabase') render(); });
      }
      const envOk = sb.configured;
      body.innerHTML = `
        <div class="grid grid-asymmetric">
          <div class="card">
            <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
              <h2 class="section-title" style="margin:0">☁ Supabase Cloud Sync</h2>
              <div class="row" style="gap:6px">
                <span class="badge ${envOk ? 'badge-bull' : 'badge-amber'}">${envOk ? 'Env Configured' : 'Env Not Set'}</span>
                <span class="badge ${sb.user ? 'badge-bull' : 'badge-amber'}">${sb.user ? `Signed in: ${sb.user.email}` : 'Not Signed In'}</span>
              </div>
            </div>
            <p class="small muted">Keep <code>localStorage</code> as your fast offline cache and automatically sync modules completed, books read, quiz attempts, Arcade streaks, badges, risk policy, trade journal &amp; AI Mentor chat to Postgres using RLS-secured Auth.</p>

            <div class="callout ${envOk ? 'callout-info' : 'callout-warn'}" style="margin:12px 0">
              <strong>Managed via Environment Variables</strong>
              ${envOk
                ? 'Server environment provides <code>SUPABASE_URL</code> and <code>SUPABASE_PUBLISHABLE_KEY</code> automatically via <code>/api/config</code> — zero keys or project refs are stored in source code.'
                : 'Set <code>SUPABASE_URL</code> and <code>SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code> (local) or Render Environment Variables (production), then restart the server.'}
            </div>

            <div class="row" style="gap:8px;margin-bottom:14px;flex-wrap:wrap">
              <button id="sb-test" class="btn btn-sm btn-primary">Test Connection</button>
              ${sb.user ? `
                <button id="sb-push" class="btn btn-bull btn-sm">⬆ Push Local → Supabase</button>
                <button id="sb-pull" class="btn btn-sm">⬇ Pull Supabase → Local</button>
                <button id="sb-signout" class="btn btn-sm btn-ghost">Sign Out</button>
              ` : `
                <button id="sb-open-signin" class="btn btn-bull btn-sm">Sign In</button>
                <button id="sb-open-signup" class="btn btn-sm">Create Account</button>
              `}
            </div>
            ${sb.user ? `<div class="xs muted mono" style="margin-bottom:12px">Last cloud sync: ${sb.lastSyncAt ? new Date(sb.lastSyncAt).toLocaleString() : 'Never yet'}</div>` : ''}

            <div id="sb-status" class="callout callout-tip" style="margin-top:8px;margin-bottom:0">
              <strong>Live Schema + Auto-Sync Ready ✓</strong>
              All <strong>16 namespaced tables</strong> (8 private owner-only RLS + 8 public read-only content catalog) are configured. Sign in once and every lesson, quiz, Arcade score, streak, badge, risk policy, journal trade &amp; AI chat auto-syncs silently in the background!
            </div>
          </div>

          <div class="card">
            <h3 class="section-title">Live Supabase Architecture (16 Tables)</h3>
            <div class="xs muted stack" style="gap:6px">
              <div><strong class="text-bull">Private User Data (Owner-Only RLS):</strong><br/><code>tl_profiles</code> · <code>tl_learning_progress</code> · <code>tl_quiz_attempts</code> · <code>tl_risk_policies</code> · <code>tl_trade_journal</code> · <code>tl_arcade_stats</code> · <code>tl_ai_conversations</code> · <code>tl_academy_snapshots</code></div>
              <div><strong class="text-accent">Public Content Catalog (Read-Only):</strong><br/><code>tl_modules</code> · <code>tl_real_examples</code> · <code>tl_patterns</code> · <code>tl_strategies</code> · <code>tl_option_presets</code> · <code>tl_exercises</code> · <code>tl_books</code> · <code>tl_trading_types</code></div>
              <div><strong>Environment Vars:</strong> <code>SUPABASE_URL</code> · <code>SUPABASE_PUBLISHABLE_KEY</code> (see <code>.env.example</code>)</div>
              <div><strong>Seed File:</strong> <code>supabase/seed_content.sql</code> (re-generated via <code>node scripts/gen_seed.js</code>)</div>
              <div><strong>Security:</strong> Server-injected publishable key; <code>anon</code> revoked on private tables; zero client write access on catalog tables.</div>
            </div>
          </div>
        </div>
      `;

      const stEl = body.querySelector('#sb-status');
      const showMsg = (cls, title, text) => {
        stEl.className = `callout ${cls}`;
        stEl.innerHTML = `<strong>${title}</strong>${text}`;
      };

      body.querySelector('#sb-test').addEventListener('click', async () => {
        try {
          const r = await TA_SUPABASE.testConnection();
          showMsg('callout-tip', 'Connected & Protected!', r.protectedByRLS
            ? `Supabase responded (HTTP ${r.status}) — confirms \`tl_*\` tables are live and protected from anonymous reads by RLS.`
            : `Supabase REST responded cleanly (HTTP ${r.status}).`);
        } catch (err) {
          showMsg('callout-warn', 'Connection Check', err.message);
        }
      });

      const osi = body.querySelector('#sb-open-signin');
      if (osi) osi.addEventListener('click', () => window.TA_AUTH && TA_AUTH.open('signin'));
      const osu = body.querySelector('#sb-open-signup');
      if (osu) osu.addEventListener('click', () => window.TA_AUTH && TA_AUTH.open('signup'));

      const pushBtn = body.querySelector('#sb-push');
      if (pushBtn) pushBtn.addEventListener('click', async () => {
        try {
          const r = await TA_SUPABASE.pushState();
          window.TA_TOAST('Synced local progress to Supabase!');
          showMsg('callout-tip', 'Pushed Successfully', `Synced ${r.progressRows} progress item(s) + ${r.journalRows} journal trade(s) at ${new Date(r.pushedAt).toLocaleTimeString()}.`);
        } catch (err) { showMsg('callout-danger', 'Push Failed', err.message); }
      });

      const pullBtn = body.querySelector('#sb-pull');
      if (pullBtn) pullBtn.addEventListener('click', async () => {
        try {
          const r = await TA_SUPABASE.pullState();
          window.TA_TOAST('Pulled latest snapshot from Supabase!');
          showMsg('callout-tip', 'Pulled Successfully', `Restored snapshot from ${new Date(r.pulledAt).toLocaleString()}.`);
          render();
        } catch (err) { showMsg('callout-danger', 'Pull Failed', err.message); }
      });

      const soBtn = body.querySelector('#sb-signout');
      if (soBtn) soBtn.addEventListener('click', () => { TA_SUPABASE.signOut(); window.TA_TOAST('Signed out.'); render(); });
    }
  };
  render();
};
