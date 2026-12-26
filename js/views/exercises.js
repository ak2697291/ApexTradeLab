window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.exercises = function (el, nav, activeExId) {
  let currentId = activeExId && TA_EXERCISES.some(e => e.id === activeExId) ? activeExId : TA_EXERCISES[0].id;
  let answers = {}; // { qIdx: optionIdx }
  let submitted = false;

  const render = () => {
    const state = TA_STORE.get();
    const exIdx = TA_EXERCISES.findIndex(e => e.id === currentId);
    const ex = TA_EXERCISES[exIdx];
    const qr = state.quizResults[ex.id];
    const doneSteps = ex.steps.filter((_, i) => state.completedSteps[`${ex.id}-${i}`]).length;

    let score = 0;
    if (submitted) {
      ex.quiz.forEach((q, i) => { if (answers[i] === q.ans) score++; });
    }

    el.innerHTML = `
      <div class="grid grid-sidebar">
        <div class="card card-compact sticky-list-card">
          <div class="section-title" style="font-size:13px;color:var(--text-dim);text-transform:uppercase;letter-spacing:0.06em">Exercises &amp; Tests (${TA_EXERCISES.length})</div>
          ${TA_EXERCISES.map(item => {
            const r = state.quizResults[item.id];
            const passed = r && r.bestPct >= 80;
            return `<button class="lesson-nav-item ${item.id === currentId ? 'active' : ''}" data-ex="${item.id}">
              <span class="status-dot ${passed ? 'done' : ''}"></span>
              <span style="flex:1;min-width:0">
                <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600">${item.id.toUpperCase()}: ${item.title}</div>
                <div class="xs dim">${item.day} ${r ? `· Best ${r.bestPct}%` : ''}</div>
              </span>
            </button>`;
          }).join('')}
        </div>

        <div class="stack">
          <div class="card">
            <div class="row-between" style="margin-bottom:8px">
              <div class="row" style="gap:6px">
                <span class="badge badge-accent mono">${ex.id.toUpperCase()}</span>
                <span class="badge">${ex.day}</span>
                <span class="badge">${ex.phase}</span>
                <span class="badge">⏱ ${ex.duration}</span>
              </div>
              ${qr ? `<span class="badge ${qr.bestPct >= 80 ? 'badge-bull' : 'badge-amber'} mono">Best: ${qr.bestScore}/${qr.total} (${qr.bestPct}%) · ${qr.attempts} attempt(s)</span>` : `<span class="badge">Not tested yet</span>`}
            </div>

            <h1 style="margin:6px 0 8px;font-size:23px">${ex.title}</h1>
            <div class="row" style="margin-bottom:12px">
              <button class="btn btn-sm" data-goto-mod="${ex.moduleId}">📖 Review Theory Module</button>
            </div>

            <h3 class="section-title" style="font-size:14px">Learning Objectives</h3>
            <ul class="small muted" style="margin-top:0">
              ${ex.objectives.map(o => `<li>${o}</li>`).join('')}
            </ul>

            <h3 class="section-title" style="font-size:14px;margin-top:14px">Hands-On Action Steps (${doneSteps}/${ex.steps.length} done)</h3>
            <div class="stack" style="gap:7px">
              ${ex.steps.map((st, i) => {
                const checked = !!state.completedSteps[`${ex.id}-${i}`];
                return `<label class="check-item ${checked ? 'done' : ''}">
                  <input type="checkbox" data-step="${i}" ${checked ? 'checked' : ''} />
                  <span class="check-text small">${st}</span>
                </label>`;
              }).join('')}
            </div>
          </div>

          <div class="card">
            <div class="row-between" style="margin-bottom:12px">
              <div>
                <h2 class="section-title" style="margin:0">📝 Graded Exercise Test (${ex.quiz.length} Questions)</h2>
                <div class="xs muted">Pass mark: <strong>80% (4/5)</strong>. Instant detailed explanation &amp; scorecard update on submit.</div>
              </div>
              ${submitted ? `<button id="quiz-retake" class="btn btn-sm">Retake Test</button>` : ''}
            </div>

            ${submitted ? `<div class="callout ${score / ex.quiz.length >= 0.8 ? 'callout-tip' : 'callout-warn'}" style="margin-bottom:14px">
              <strong>Test Result: ${score} / ${ex.quiz.length} (${Math.round((score / ex.quiz.length) * 100)}%)</strong>
              ${score / ex.quiz.length >= 0.8
                ? 'Passed! Score recorded in your Scorecard &amp; XP awarded. Proceed to the next exercise!'
                : 'Review the explanations below carefully, revisit the theory module if needed, and retake to lock in ≥80%.'}
            </div>` : ''}

            ${ex.quiz.map((q, qi) => `
              <div class="quiz-question">
                <div class="quiz-q-title">${qi + 1}. ${q.q}</div>
                ${q.opts.map((opt, oi) => {
                  let cls = 'quiz-option';
                  if (submitted) {
                    if (oi === q.ans) cls += ' correct';
                    else if (answers[qi] === oi && oi !== q.ans) cls += ' wrong';
                  } else if (answers[qi] === oi) {
                    cls += ' selected';
                  }
                  return `<button class="${cls}" data-q="${qi}" data-o="${oi}" ${submitted ? 'disabled' : ''}>
                    <span class="mono xs" style="opacity:0.65;margin-top:2px">${String.fromCharCode(65 + oi)}.</span>
                    <span>${opt}</span>
                  </button>`;
                }).join('')}
                ${submitted ? `<div class="quiz-explain">
                  <strong>${answers[qi] === q.ans ? '✓ Correct!' : '✗ Incorrect.'}</strong> ${q.exp}
                  <div style="margin-top:6px"><button class="mini-ai-btn" data-ai-q="${qi}">🤖 Explain Deeper with AI</button></div>
                </div>` : ''}
              </div>
            `).join('')}

            <div class="row-between" style="margin-top:14px">
              <div class="row">
                <button class="btn" ${exIdx === 0 ? 'disabled' : ''} data-ex="${exIdx > 0 ? TA_EXERCISES[exIdx - 1].id : ''}">← Prev Exercise</button>
                <button class="btn" ${exIdx === TA_EXERCISES.length - 1 ? 'disabled' : ''} data-ex="${exIdx < TA_EXERCISES.length - 1 ? TA_EXERCISES[exIdx + 1].id : ''}">Next Exercise →</button>
              </div>
              ${!submitted
                ? `<button id="quiz-submit" class="btn btn-primary" ${Object.keys(answers).length < ex.quiz.length ? 'disabled' : ''}>Submit &amp; Grade Test (${Object.keys(answers).length}/${ex.quiz.length})</button>`
                : `<button class="btn btn-bull" data-goto-sc="1">View Scorecard Analysis →</button>`}
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-ex]').forEach(b => {
      if (b.dataset.ex) b.addEventListener('click', () => {
        currentId = b.dataset.ex; answers = {}; submitted = false;
        history.replaceState(null, '', `#exercises/${encodeURIComponent(currentId)}`);
        try { localStorage.setItem('apex_tradelab_last_route', JSON.stringify({ viewId: 'exercises', arg: currentId })); } catch { /* ignore */ }
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    el.querySelectorAll('[data-goto-mod]').forEach(b => b.addEventListener('click', () => nav('learn', b.dataset.gotoMod)));
    el.querySelectorAll('[data-goto-sc]').forEach(b => b.addEventListener('click', () => nav('scorecard')));
    el.querySelectorAll('[data-ai-q]').forEach(b => b.addEventListener('click', () => {
      const q = ex.quiz[+b.dataset.aiQ];
      if (window.TA_AI) TA_AI.open(`I just saw this quiz question in ${ex.id.toUpperCase()} (${ex.title}):\n"${q.q}"\nThe correct answer is: "${q.opts[q.ans]}".\nExplain simply WHY that is right, why the other choices are wrong, and give a quick real-world example!`);
    }));
    el.querySelectorAll('[data-step]').forEach(cb => cb.addEventListener('change', () => {
      TA_STORE.toggleStep(ex.id, +cb.dataset.step);
      render();
    }));
    el.querySelectorAll('.quiz-option').forEach(b => b.addEventListener('click', () => {
      answers[+b.dataset.q] = +b.dataset.o;
      render();
    }));
    const submitBtn = el.querySelector('#quiz-submit');
    if (submitBtn) submitBtn.addEventListener('click', () => {
      let sc = 0;
      ex.quiz.forEach((q, i) => { if (answers[i] === q.ans) sc++; });
      TA_STORE.recordQuiz(ex.id, sc, ex.quiz.length);
      submitted = true;
      const pct = Math.round((sc / ex.quiz.length) * 100);
      if (window.TA_PLAYFUL) {
        if (pct >= 80) TA_PLAYFUL.celebrate(`🏆 ${pct}%! +${pct * 2} XP`, pct === 100);
        else TA_PLAYFUL.playChime('wrong');
      }
      window.TA_TOAST(`Graded ${ex.id.toUpperCase()}: ${sc}/${ex.quiz.length} (${pct}%)`);
      render();
    });
    const retakeBtn = el.querySelector('#quiz-retake');
    if (retakeBtn) retakeBtn.addEventListener('click', () => { answers = {}; submitted = false; render(); });
  };
  render();
};
