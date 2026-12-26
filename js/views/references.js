window.TA_VIEWS = window.TA_VIEWS || {};
window.TA_VIEWS.references = function (el, nav, initialTab) {
  let tab = initialTab === 'quiz' ? 'beginner-quiz' : 'beginner';
  let catFilter = 'All';
  let query = '';
  let answers = {};
  let submitted = false;

  const render = () => {
    const state = TA_STORE.get();
    const books = window.TA_BEGINNER_BOOKS || [];
    const booksRead = state.booksRead || {};
    const readCount = books.filter(b => booksRead[b.id]).length;
    const bookEx = TA_EXERCISES.find(e => e.id === 'ex13');
    const qr = bookEx ? state.quizResults[bookEx.id] : null;
    const categories = ['All', ...new Set(books.map(b => b.category.split(' / ')[0].split(' & ')[0]))];

    el.innerHTML = `
      <div class="page-header">
        <div class="row-between">
          <div>
            <h1>Books, Beginner Track &amp; Knowledge Test</h1>
            <p>Online-consensus beginner reading roadmap (researched from r/stocks, r/swingtrading, r/Trading, Zerodha Varsity &amp; finance classics), key takeaways from every book, a <strong>10-question graded Book Mastery Test</strong>, and the full 30+ source library.</p>
          </div>
          <div class="row">
            <span class="badge badge-bull mono">Books Read: ${readCount}/${books.length}</span>
            ${qr ? `<span class="badge ${qr.bestPct >= 80 ? 'badge-bull' : 'badge-amber'} mono">Test Best: ${qr.bestPct}%</span>` : ''}
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${tab === 'beginner' ? 'active' : ''}" data-rtab="beginner">🌟 Beginner Reading Track (${books.length})</button>
        <button class="tab-btn ${tab === 'beginner-quiz' ? 'active' : ''}" data-rtab="beginner-quiz">📝 Beginner Books Test (${bookEx ? bookEx.quiz.length : 10} Qs)</button>
        <button class="tab-btn ${tab === 'library' ? 'active' : ''}" data-rtab="library">📚 Full Research Library</button>
      </div>

      <div id="ref-body"></div>
    `;

    el.querySelectorAll('[data-rtab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.rtab; render(); }));
    const body = el.querySelector('#ref-body');

    if (tab === 'beginner') {
      const filtered = books.filter(b => catFilter === 'All' || b.category.includes(catFilter));
      body.innerHTML = `
        <div class="card" style="margin-bottom:16px;background:linear-gradient(135deg,var(--surface),color-mix(in srgb,var(--bull-soft) 65%,var(--surface)))">
          <div class="row-between">
            <div>
              <h2 class="section-title" style="margin:0">Recommended Order: Foundations → Charts/Swing → Psychology → Options</h2>
              <p class="small muted" style="margin:4px 0 0">You don’t need to buy all 12 today! Start with <strong>#1 (Zerodha Varsity / Rangappa)</strong> + <strong>#3 (Weinstein)</strong> + <strong>#7 (Mark Douglas)</strong>, mark books read (+40 XP each), then test yourself.</p>
            </div>
            <button class="btn btn-primary" id="cta-book-quiz">Take 10-Q Books Test →</button>
          </div>
        </div>

        <div class="row" style="gap:6px;margin-bottom:14px">
          ${categories.map(c => `<button class="pill-filter ${catFilter === c ? 'active' : ''}" data-bc="${c}">${c}</button>`).join('')}
        </div>

        <div class="grid grid-2" style="gap:14px">
          ${filtered.map(b => {
            const done = !!booksRead[b.id];
            return `<div class="card" style="border-color:${done ? 'color-mix(in srgb,var(--bull) 45%,var(--border))' : 'var(--border)'}">
              <div class="row-between" style="margin-bottom:6px">
                <div class="row" style="gap:6px">
                  <span class="badge badge-accent mono">#${b.order}</span>
                  <span class="badge">${b.category}</span>
                  <span class="badge">${b.level}</span>
                </div>
                <label class="row xs" style="cursor:pointer;gap:5px">
                  <input type="checkbox" data-book-done="${b.id}" ${done ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--bull)"/>
                  <span class="${done ? 'text-bull' : 'muted'}">${done ? 'Read ✓' : 'Mark Read'}</span>
                </label>
              </div>
              <h3 style="margin:4px 0 2px;font-size:16.5px">${b.title}</h3>
              <div class="xs text-bull" style="font-weight:600;margin-bottom:6px">${b.author}</div>
              <p class="xs muted" style="margin:0 0 8px"><strong>Best for:</strong> ${b.bestFor}</p>
              <p class="small" style="margin:0 0 8px">${b.whyRead}</p>
              <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px">
                <div class="xs dim" style="font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:5px">Key Lessons Inside</div>
                <ul class="xs" style="margin:0;padding-left:16px;color:var(--text)">
                  ${b.keyLessons.map(l => `<li style="margin-bottom:4px">${l}</li>`).join('')}
                </ul>
              </div>
              <div class="xs dim" style="margin-top:8px">Source / Consensus: ${b.source}</div>
            </div>`;
          }).join('')}
        </div>
      `;
      body.querySelector('#cta-book-quiz').addEventListener('click', () => { tab = 'beginner-quiz'; render(); window.scrollTo({ top: 0 }); });
      body.querySelectorAll('[data-bc]').forEach(b => b.addEventListener('click', () => { catFilter = b.dataset.bc; render(); }));
      body.querySelectorAll('[data-book-done]').forEach(cb => cb.addEventListener('change', () => {
        TA_STORE.toggleBookRead(cb.dataset.bookDone);
        window.TA_TOAST(TA_STORE.get().booksRead[cb.dataset.bookDone] ? 'Book marked read! +40 XP' : 'Unmarked book');
        render();
      }));
    }

    if (tab === 'beginner-quiz' && bookEx) {
      let score = 0;
      if (submitted) bookEx.quiz.forEach((q, i) => { if (answers[i] === q.ans) score++; });

      body.innerHTML = `
        <div class="card">
          <div class="row-between" style="margin-bottom:12px">
            <div>
              <h2 class="section-title" style="margin:0">📝 Beginner Trading Books Mastery Test (EX13 — ${bookEx.quiz.length} Questions)</h2>
              <div class="xs muted">Tests core lessons from O’Neil, Weinstein, Elder, Minervini, Malkiel, Douglas, Hougaard, Tendler, Cohen, Overby &amp; Prashant Shah. Pass mark: <strong>80% (8/10)</strong>. Automatically updates your <strong>Scorecard &amp; XP</strong>!</div>
            </div>
            ${submitted ? `<button id="bq-retake" class="btn btn-sm">Retake Test</button>` : ''}
          </div>

          ${qr && !submitted ? `<div class="callout callout-info" style="margin-bottom:12px"><strong>Previous Best Score</strong> ${qr.bestScore}/${qr.total} (${qr.bestPct}%) across ${qr.attempts} attempt(s).</div>` : ''}

          ${submitted ? `<div class="callout ${score / bookEx.quiz.length >= 0.8 ? 'callout-tip' : 'callout-warn'}" style="margin-bottom:14px">
            <strong>Test Result: ${score} / ${bookEx.quiz.length} (${Math.round((score / bookEx.quiz.length) * 100)}%)</strong>
            ${score / bookEx.quiz.length >= 0.8
              ? 'Passed! Saved to Scorecard as EX13 with XP awarded.'
              : 'Review the detailed book explanations below, skim the Beginner Reading Track tab, and retake to hit ≥80%.'}
          </div>` : ''}

          ${bookEx.quiz.map((q, qi) => `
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
                return `<button class="${cls}" data-bq="${qi}" data-bo="${oi}" ${submitted ? 'disabled' : ''}>
                  <span class="mono xs" style="opacity:0.65;margin-top:2px">${String.fromCharCode(65 + oi)}.</span>
                  <span>${opt}</span>
                </button>`;
              }).join('')}
              ${submitted ? `<div class="quiz-explain"><strong>${answers[qi] === q.ans ? '✓ Correct!' : '✗ Incorrect.'}</strong> ${q.exp}</div>` : ''}
            </div>
          `).join('')}

          <div class="row-between" style="margin-top:14px">
            <button class="btn" id="bq-back">← Back to Reading Track</button>
            ${!submitted
              ? `<button id="bq-submit" class="btn btn-primary" ${Object.keys(answers).length < bookEx.quiz.length ? 'disabled' : ''}>Submit &amp; Grade Books Test (${Object.keys(answers).length}/${bookEx.quiz.length})</button>`
              : `<button class="btn btn-bull" id="bq-scorecard">View Scorecard Analysis →</button>`}
          </div>
        </div>
      `;

      body.querySelectorAll('.quiz-option').forEach(b => b.addEventListener('click', () => {
        answers[+b.dataset.bq] = +b.dataset.bo;
        render();
      }));
      body.querySelector('#bq-back').addEventListener('click', () => { tab = 'beginner'; render(); });
      const sb = body.querySelector('#bq-submit');
      if (sb) sb.addEventListener('click', () => {
        let sc = 0;
        bookEx.quiz.forEach((q, i) => { if (answers[i] === q.ans) sc++; });
        TA_STORE.recordQuiz(bookEx.id, sc, bookEx.quiz.length);
        submitted = true;
        window.TA_TOAST(`Graded Books Test: ${sc}/${bookEx.quiz.length} (${Math.round((sc / bookEx.quiz.length) * 100)}%)`);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      const rt = body.querySelector('#bq-retake');
      if (rt) rt.addEventListener('click', () => { answers = {}; submitted = false; render(); });
      const scb = body.querySelector('#bq-scorecard');
      if (scb) scb.addEventListener('click', () => nav('scorecard'));
    }

    if (tab === 'library') {
      const buildLibHTML = (filterText) => {
        const q = filterText.trim().toLowerCase();
        return TA_REFERENCES.map(group => {
          const items = group.items.filter(it => !q || (it.title + ' ' + it.author + ' ' + it.note + ' ' + group.category).toLowerCase().includes(q));
          if (!items.length) return '';
          return `<div class="card">
            <h2 class="section-title">${group.category}</h2>
            <div class="grid grid-2" style="gap:10px">
              ${items.map(it => `
                <div style="padding:12px 14px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border)">
                  <div class="row-between" style="margin-bottom:4px;gap:8px">
                    <span class="badge badge-accent">${it.type}</span>
                    <span class="xs dim">${it.level}</span>
                  </div>
                  <div style="font-weight:700;font-size:14px;margin-bottom:2px">${it.title}</div>
                  <div class="xs text-bull" style="margin-bottom:6px">${it.author}</div>
                  <div class="xs muted">${it.note}</div>
                </div>
              `).join('')}
            </div>
          </div>`;
        }).join('') || `<div class="card small muted" style="text-align:center">No sources match "${filterText}".</div>`;
      };
      body.innerHTML = `
        <div class="card" style="margin-bottom:16px">
          <input type="text" id="ref-search" placeholder="Filter by title, author, topic (e.g., O’Neil, Weinstein, Bulkowski, Natenberg, options, quant, psychology)…" value="${query}" />
        </div>
        <div id="ref-list-wrap" class="stack" style="gap:16px">${buildLibHTML(query)}</div>
      `;
      const inp = body.querySelector('#ref-search');
      const wrap = body.querySelector('#ref-list-wrap');
      inp.addEventListener('input', e => {
        query = e.target.value;
        wrap.innerHTML = buildLibHTML(query);
      });
    }
  };
  render();
};
