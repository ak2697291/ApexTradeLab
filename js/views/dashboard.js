window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.dashboard = function (el, nav) {
  const s = TA_STORE.getSummary();
  const state = TA_STORE.get();
  const nextLesson = TA_CURRICULUM.find(m => !state.completedLessons[m.id]) || TA_CURRICULUM[0];
  const nextEx = TA_EXERCISES.find(e => !(state.quizResults[e.id] && state.quizResults[e.id].bestPct >= 80)) || TA_EXERCISES[0];

  el.innerHTML = `
    <div class="page-hero">
      <div class="row-between">
        <div>
          <div class="row" style="margin-bottom:8px">
            <span class="badge badge-accent">Dec 26, 2026 – Jan 3, 2027 Sprint</span>
            <span class="badge badge-violet">Engineered for Senior SWEs</span>
            <span class="badge badge-bull">${s.rank} · ${s.totalXP} XP</span>
          </div>
          <h1>Beginner → Pro Trading Academy</h1>
          <p>Deep textbook theory, empirical strategy probability statistics, interactive graph reading, live Black-Scholes options &amp; Greeks lab, Monte Carlo risk simulator, 12 graded exercises (60 quiz questions), and a full analytics scorecard — all persisted locally and built to extend.</p>
        </div>
        <div class="row">
          <button class="btn btn-primary" data-go="arcade">🎮 Play Trading Arcade</button>
          <button class="btn btn-bull" data-go="learn" data-arg="${nextLesson.id}">Continue: ${nextLesson.code} →</button>
          <button class="btn" data-go="exercises" data-arg="${nextEx.id}">Start ${nextEx.id.toUpperCase()} Test</button>
        </div>
      </div>
    </div>

    <!-- Playful Trading Studio Ticker Marquee -->
    <div class="ticker-wrap" aria-hidden="true">
      <div class="ticker-track">
        ${[
          '<span class="text-bull">▲ RISK ≤ 1% / TRADE</span>',
          '<span class="text-accent">◆ EXPECTANCY &gt; 0R</span>',
          '<span class="text-violet">⚡ 45 DTE · 16Δ · 50% TARGET</span>',
          '<span class="text-amber">★ CUT LOSSES FAST</span>',
          '<span class="text-bull">▲ LET WINNERS RUN</span>',
          '<span class="text-bear">▼ NO REVENGE TRADES</span>',
          '<span class="text-accent">◆ PROCESS &gt; OUTCOME</span>',
          '<span class="text-violet">⚡ WATCH IV CRUSH</span>',
          '<span class="text-bull">▲ RISK ≤ 1% / TRADE</span>',
          '<span class="text-accent">◆ EXPECTANCY &gt; 0R</span>',
          '<span class="text-violet">⚡ 45 DTE · 16Δ · 50% TARGET</span>',
          '<span class="text-amber">★ CUT LOSSES FAST</span>',
          '<span class="text-bull">▲ LET WINNERS RUN</span>',
          '<span class="text-bear">▼ NO REVENGE TRADES</span>',
          '<span class="text-accent">◆ PROCESS &gt; OUTCOME</span>',
          '<span class="text-violet">⚡ WATCH IV CRUSH</span>'
        ].join('')}
      </div>
    </div>

    <!-- "Lost? Start Here!" Guided Onboarding Card -->
    <div class="card start-here-card" style="margin-bottom:18px">
      <div class="row-between" style="margin-bottom:10px">
        <div>
          <h2 class="section-title" style="margin:0">🧭 Confused Where to Start? Start Here in 3 Easy Steps!</h2>
          <div class="xs muted">Follow this exact path — whenever ANY concept feels confusing, click <strong>Ask Apex AI</strong> for an ELI5 story, SWE analogy, or real ₹ example!</div>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-ai-guide">🤖 Ask AI: Where Should I Start?</button>
      </div>
      <div class="grid grid-3" style="gap:10px">
        <div class="card card-compact card-interactive" data-go="learn" data-arg="m0-microstructure">
          <span class="badge badge-bull mono" style="margin-bottom:6px">STEP 1 · START</span>
          <div style="font-weight:700;font-size:14px">Learn How Markets Work</div>
          <div class="xs muted">Read M0 → M2 → M3 (Microstructure, Risk Math &amp; Charts) with live labs &amp; flashcards.</div>
        </div>
        <div class="card card-compact card-interactive" data-go="arcade">
          <span class="badge badge-violet mono" style="margin-bottom:6px">STEP 2 · PLAY</span>
          <div style="font-weight:700;font-size:14px">Train in Trading Arcade</div>
          <div class="xs muted">Play Candle Blitz, Call the Next Move &amp; Risk Rapid-Fire to lock in real instincts fast.</div>
        </div>
        <div class="card card-compact card-interactive" data-go="exercises" data-arg="${nextEx.id}">
          <span class="badge badge-amber mono" style="margin-bottom:6px">STEP 3 · PROVE IT</span>
          <div style="font-weight:700;font-size:14px">Pass Tests &amp; Go Pro</div>
          <div class="xs muted">Score ≥80% on EX1–EX13, then jump to Options Lab, Strategies &amp; Monte Carlo!</div>
        </div>
      </div>
    </div>

    <!-- Daily Quests Strip -->
    <div class="card" style="margin-bottom:18px;border-color:rgba(192,132,252,0.32)">
      <div class="row-between" style="margin-bottom:10px">
        <h2 class="section-title" style="margin:0">⚡ Today’s Quick Quests (Zero Boredom!)</h2>
        <span class="badge badge-amber mono">🔥 ${s.streakCount}-Day Streak</span>
      </div>
      <div class="grid grid-3" style="gap:10px">
        ${[
          { done: s.lessonsDone >= 2, icon: '📖', title: 'Complete Next Theory Module', sub: `${nextLesson.code}: ${nextLesson.title}`, go: 'learn', arg: nextLesson.id, xp: '+120 XP' },
          { done: s.arcade.played >= 3, icon: '🎮', title: 'Play 3 Arcade Rounds', sub: `Played: ${s.arcade.played}/3 · Best: ${s.arcade.bestScore} pts`, go: 'arcade', arg: '', xp: '+45 XP+' },
          { done: s.exPassed >= 3, icon: '🎯', title: 'Pass 1 More Graded Test', sub: `Passed: ${s.exPassed}/${s.exTotal} exercises`, go: 'exercises', arg: nextEx.id, xp: '+200 XP' }
        ].map(q => `<div class="card card-compact card-interactive" data-go="${q.go}" data-arg="${q.arg}" style="border-color:${q.done ? 'var(--bull)' : 'var(--border)'};background:var(--surface-2)">
          <div class="row-between" style="margin-bottom:4px">
            <span style="font-size:18px">${q.done ? '✅' : q.icon}</span>
            <span class="badge ${q.done ? 'badge-bull' : 'badge-violet'} mono">${q.done ? 'DONE' : q.xp}</span>
          </div>
          <div style="font-weight:700;font-size:13.5px">${q.title}</div>
          <div class="xs muted">${q.sub}</div>
        </div>`).join('')}
      </div>
    </div>

    <div class="grid grid-4" style="margin-bottom:18px">
      <div class="kpi-card">
        <div class="kpi-label">Pro Readiness Score</div>
        <div class="kpi-value text-accent">${s.readiness}%</div>
        <div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${s.readiness}%"></div></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Theory Modules</div>
        <div class="kpi-value text-bull">${s.lessonsDone} / ${s.lessonsTotal}</div>
        <div class="kpi-sub">Deep lessons + interactive visuals</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Exercises Passed (≥80%)</div>
        <div class="kpi-value text-violet">${s.exPassed} / ${s.exTotal}</div>
        <div class="kpi-sub">${s.quizAttempted} attempted · Avg best: ${s.avgQuizPct}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Paper Journal Expectancy</div>
        <div class="kpi-value ${s.journalStats.expectancy >= 0 ? 'text-bull' : 'text-bear'}">${s.journalStats.expectancy >= 0 ? '+' : ''}${s.journalStats.expectancy.toFixed(2)}R</div>
        <div class="kpi-sub">${s.journalStats.count} trades · Win ${s.journalStats.winRate.toFixed(0)}% · Rule ${s.journalStats.compliance.toFixed(0)}%</div>
      </div>
    </div>

    <div class="grid grid-asymmetric" style="margin-bottom:18px">
      <div class="card">
        <div class="row-between" style="margin-bottom:12px">
          <h2 class="section-title" style="margin:0">🗓 Exercise-Wise 9-Day Sprint Plan</h2>
          <button class="btn btn-sm btn-ghost" data-go="exercises">View All 12 →</button>
        </div>
        <div class="stack" style="gap:8px">
          ${TA_EXERCISES.slice(0, 9).map(ex => {
            const qr = state.quizResults[ex.id];
            const passed = qr && qr.bestPct >= 80;
            return `<div class="card card-compact card-interactive" data-go="exercises" data-arg="${ex.id}" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
              <div style="min-width:0">
                <div class="row" style="gap:6px;margin-bottom:2px">
                  <span class="badge ${passed ? 'badge-bull' : 'badge-accent'} mono">${ex.id.toUpperCase()}</span>
                  <span class="xs dim">${ex.day}</span>
                  <span class="xs dim">· ${ex.phase}</span>
                </div>
                <div style="font-weight:600;font-size:13.5px">${ex.title}</div>
              </div>
              <div class="row" style="gap:6px;flex-shrink:0">
                ${qr ? `<span class="badge ${passed ? 'badge-bull' : 'badge-amber'} mono">Best ${qr.bestPct}%</span>` : `<span class="badge">Not tested</span>`}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <h2 class="section-title">🎯 Quick Lab Launchpad</h2>
          <div class="grid grid-2" style="gap:10px">
            <div class="card card-compact card-interactive" data-go="charts">
              <div style="font-size:20px;margin-bottom:4px">📈</div>
              <div style="font-weight:700;font-size:13.5px">Graph Reading Lab</div>
              <div class="xs muted">14 candles, 10 patterns &amp; live indicator sandbox</div>
            </div>
            <div class="card card-compact card-interactive" data-go="options">
              <div style="font-size:20px;margin-bottom:4px">⚡</div>
              <div style="font-weight:700;font-size:13.5px">Options &amp; Greeks Lab</div>
              <div class="xs muted">Black-Scholes, 12 strategies &amp; IV crush</div>
            </div>
            <div class="card card-compact card-interactive" data-go="strategies">
              <div style="font-size:20px;margin-bottom:4px">🎲</div>
              <div style="font-weight:700;font-size:13.5px">Strategies &amp; Stats</div>
              <div class="xs muted">11 playbooks w/ profit odds &amp; scatter</div>
            </div>
            <div class="card card-compact card-interactive" data-go="quant">
              <div style="font-size:20px;margin-bottom:4px">🧮</div>
              <div style="font-weight:700;font-size:13.5px">Risk &amp; Monte Carlo</div>
              <div class="xs muted">500 equity sims, Kelly &amp; position sizer</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom:10px">
            <h2 class="section-title" style="margin:0">📊 Mastery Snapshot</h2>
            <button class="btn btn-sm btn-ghost" data-go="scorecard">Full Scorecard →</button>
          </div>
          ${TA_VISUALS.radarChartSVG(s.moduleStats)}
          ${s.weakAreas.length ? `<div class="callout callout-warn" style="margin-top:10px;margin-bottom:0">
            <strong>Priority Focus Next</strong>
            Revisit <strong>${s.weakAreas[0].code} — ${s.weakAreas[0].title}</strong> (${s.weakAreas[0].mastery}% mastery). Read the theory and pass its quiz at ≥80%.
          </div>` : `<div class="callout callout-tip" style="margin-top:10px;margin-bottom:0"><strong>Outstanding!</strong> Every module is at ≥80% mastery. Keep logging forward paper trades in your journal!</div>`}
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div class="row-between" style="margin-bottom:10px">
        <h2 class="section-title" style="margin:0">🏅 Unlockable Achievements (${TA_PLAYFUL.getBadges(state, s).filter(b => b.unlocked).length} / 10)</h2>
        <button class="btn btn-sm btn-ghost" data-go="arcade">Earn More in Arcade →</button>
      </div>
      <div class="grid grid-4" style="gap:8px">
        ${TA_PLAYFUL.getBadges(state, s).map(b => `
          <div style="display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:10px;background:${b.unlocked ? 'var(--bull-soft)' : 'var(--surface-2)'};border:1px solid ${b.unlocked ? 'rgba(16,229,154,0.4)' : 'var(--border)'};opacity:${b.unlocked ? '1' : '0.52'}">
            <span style="font-size:20px">${b.icon}</span>
            <div style="min-width:0">
              <div style="font-weight:700;font-size:12.5px">${b.name}</div>
              <div class="xs muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="row-between" style="margin-bottom:8px">
        <h2 class="section-title" style="margin:0">📚 Grounded in Authoritative Sources</h2>
        <button class="btn btn-sm btn-ghost" data-go="references">Browse Library (20+ Sources) →</button>
      </div>
      <div class="row" style="gap:8px">
        <span class="badge">Bulkowski — Chart &amp; Candlestick Stats</span>
        <span class="badge">tastytrade — 45 DTE / VRP Research</span>
        <span class="badge">Natenberg — Option Volatility</span>
        <span class="badge">Larry Harris — Microstructure</span>
        <span class="badge">Ernest Chan — Quant Trading</span>
        <span class="badge">Connors — RSI(2)</span>
        <span class="badge">Thorp — Kelly Criterion</span>
        <span class="badge">Mark Douglas — Trading Psychology</span>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => nav(btn.dataset.go, btn.dataset.arg));
  });
  const aiGuide = el.querySelector('#btn-ai-guide');
  if (aiGuide) aiGuide.addEventListener('click', () => {
    if (window.TA_AI) TA_AI.open('I don\'t know how to start learning trading and where to begin when a concept confuses me. Based on my current progress, give me a super clear, fun, exact step-by-step plan inside Apex TradeLab right now!');
  });
};
