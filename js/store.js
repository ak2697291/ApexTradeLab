// Persistent State, Progress, Quiz Scorecard, Trade Journal & Diagnostics (localStorage)
window.TA_STORE = (function () {
  const KEY = 'apex_tradelab_state_v1';

  const defaultState = {
    theme: 'dark',
    completedLessons: {},     // { moduleId: true }
    completedSteps: {},       // { `${exId}-${idx}`: true }
    booksRead: {},            // { bookId: true }
    streak: { count: 1, lastDate: new Date().toISOString().slice(0, 10) },
    arcade: { xp: 0, played: 0, bestScore: 0, bestCombo: 0 },
    quizResults: {},          // { exId: { bestScore, total, bestPct, lastPct, attempts, lastAt, history: [] } }
    journal: [
      { id: 'sample-1', date: '2026-12-28', ticker: 'NIFTYBEES', setup: 'EMA 20 Pullback (Paper)', dir: 'Long', riskAmt: 10000, pnlAmt: 22000, rMult: 2.2, followed: true, note: 'Clean pullback on low volume, entered next close.' },
      { id: 'sample-2', date: '2026-12-29', ticker: 'SPY', setup: 'RSI(2) Mean Rev (Paper)', dir: 'Long', riskAmt: 10000, pnlAmt: -9500, rMult: -0.95, followed: true, note: 'Stopped cleanly at catastrophe stop. Zero hesitation.' }
    ],
    riskPolicy: {
      account: 1000000,
      maxRiskPct: 1.0,
      maxPortfolioHeat: 4.0,
      dailyKillR: -2.0,
      monthlyPausePct: -6.0
    }
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(defaultState);
      return Object.assign(structuredClone(defaultState), JSON.parse(raw));
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = load();
  const listeners = new Set();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore quota */ }
    listeners.forEach(fn => fn(state));
    if (window.TA_SUPABASE && typeof TA_SUPABASE.scheduleAutoPush === 'function') {
      TA_SUPABASE.scheduleAutoPush();
    }
  }

  function get() { return state; }
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    save();
  }

  function toggleLesson(id) {
    if (state.completedLessons[id]) delete state.completedLessons[id];
    else state.completedLessons[id] = true;
    save();
  }

  function toggleStep(exId, idx) {
    const k = `${exId}-${idx}`;
    if (state.completedSteps[k]) delete state.completedSteps[k];
    else state.completedSteps[k] = true;
    save();
  }

  function touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    state.streak = state.streak || { count: 1, lastDate: today };
    if (state.streak.lastDate === today) return;
    const prev = new Date(state.streak.lastDate);
    const diffDays = Math.round((new Date(today) - prev) / 86400000);
    state.streak.count = diffDays === 1 ? (state.streak.count || 0) + 1 : 1;
    state.streak.lastDate = today;
  }

  function recordArcade(points, combo) {
    touchStreak();
    state.arcade = state.arcade || { xp: 0, played: 0, bestScore: 0, bestCombo: 0 };
    state.arcade.played += 1;
    state.arcade.xp += Math.max(0, points);
    if (points > state.arcade.bestScore) state.arcade.bestScore = points;
    if (combo > state.arcade.bestCombo) state.arcade.bestCombo = combo;
    save();
  }

  function toggleBookRead(bookId) {
    touchStreak();
    state.booksRead = state.booksRead || {};
    if (state.booksRead[bookId]) delete state.booksRead[bookId];
    else state.booksRead[bookId] = true;
    save();
  }

  function recordQuiz(exId, score, total) {
    const pct = Math.round((score / total) * 100);
    const prev = state.quizResults[exId] || { bestScore: 0, total, bestPct: 0, lastPct: 0, attempts: 0, history: [] };
    prev.attempts += 1;
    prev.lastPct = pct;
    prev.lastAt = new Date().toISOString();
    prev.total = total;
    if (pct >= prev.bestPct) { prev.bestPct = pct; prev.bestScore = score; }
    prev.history.unshift({ at: prev.lastAt, score, total, pct });
    prev.history = prev.history.slice(0, 12);
    state.quizResults[exId] = prev;
    save();
  }

  function addJournalEntry(entry) {
    entry.id = 'tr-' + Date.now();
    state.journal.unshift(entry);
    save();
  }

  function deleteJournalEntry(id) {
    state.journal = state.journal.filter(e => e.id !== id);
    save();
  }

  function updateRiskPolicy(patch) {
    state.riskPolicy = Object.assign({}, state.riskPolicy, patch);
    save();
  }

  function getSummary() {
    const lessonsTotal = window.TA_CURRICULUM.length;
    const lessonsDone = Object.keys(state.completedLessons).filter(k => state.completedLessons[k]).length;

    const exTotal = window.TA_EXERCISES.length;
    let exPassed = 0, quizAttempted = 0, totalPctSum = 0, totalXP = 0;

    totalXP += lessonsDone * 120;
    const booksReadCount = Object.keys(state.booksRead || {}).filter(k => state.booksRead[k]).length;
    totalXP += booksReadCount * 40;
    totalXP += (state.arcade?.xp || 0);
    for (const ex of window.TA_EXERCISES) {
      const r = state.quizResults[ex.id];
      if (r) {
        quizAttempted++;
        totalPctSum += r.bestPct;
        totalXP += Math.round(r.bestPct * 2);
        if (r.bestPct >= 80) exPassed++;
      }
      ex.steps.forEach((_, idx) => {
        if (state.completedSteps[`${ex.id}-${idx}`]) totalXP += 20;
      });
    }
    totalXP += state.journal.length * 25;

    const avgQuizPct = quizAttempted > 0 ? Math.round(totalPctSum / quizAttempted) : 0;
    const overallQuizCompletionPct = exTotal > 0 ? totalPctSum / (exTotal * 100) : 0;
    const readiness = Math.round(((lessonsDone / lessonsTotal) * 35) + ((exPassed / exTotal) * 45) + (overallQuizCompletionPct * 20));

    let rank = 'Novice Observer';
    if (totalXP >= 2800) rank = 'Systematic Pro';
    else if (totalXP >= 2000) rank = 'Risk Manager';
    else if (totalXP >= 1300) rank = 'Active Trader';
    else if (totalXP >= 700) rank = 'Market Analyst';
    else if (totalXP >= 250) rank = 'Apprentice';

    // Per-module mastery
    const moduleStats = window.TA_CURRICULUM.map(m => {
      const relatedEx = window.TA_EXERCISES.filter(e => e.moduleId === m.id);
      const attempted = relatedEx.filter(e => state.quizResults[e.id]);
      const quizAvg = attempted.length ? Math.round(attempted.reduce((s, e) => s + state.quizResults[e.id].bestPct, 0) / attempted.length) : 0;
      const lessonDone = !!state.completedLessons[m.id];
      const mastery = Math.round((lessonDone ? 35 : 0) + (quizAvg * 0.65));
      return { id: m.id, code: m.code, title: m.title, lessonDone, quizAvg, attempted: attempted.length, totalEx: relatedEx.length, mastery };
    });

    // Weak area diagnostics
    const weakAreas = moduleStats
      .filter(ms => ms.mastery < 80)
      .sort((a, b) => a.mastery - b.mastery);

    // Journal stats
    const j = state.journal;
    const jWins = j.filter(t => t.rMult > 0);
    const jLosses = j.filter(t => t.rMult <= 0);
    const jWinRate = j.length ? (jWins.length / j.length) * 100 : 0;
    const jGrossWin = jWins.reduce((s, t) => s + t.rMult, 0);
    const jGrossLoss = Math.abs(jLosses.reduce((s, t) => s + t.rMult, 0));
    const jExpectancy = j.length ? j.reduce((s, t) => s + t.rMult, 0) / j.length : 0;
    const jPF = jGrossLoss > 0 ? jGrossWin / jGrossLoss : (jGrossWin > 0 ? 99 : 0);
    const jCompliance = j.length ? (j.filter(t => t.followed).length / j.length) * 100 : 0;

    return {
      lessonsTotal, lessonsDone, exTotal, exPassed, quizAttempted, avgQuizPct,
      booksReadCount, booksTotal: (window.TA_BEGINNER_BOOKS || []).length,
      streakCount: state.streak?.count || 1,
      arcade: state.arcade || { xp: 0, played: 0, bestScore: 0, bestCombo: 0 },
      readiness, totalXP, rank, moduleStats, weakAreas,
      journalStats: { count: j.length, winRate: jWinRate, expectancy: jExpectancy, pf: jPF, compliance: jCompliance }
    };
  }

  function exportJSON() { return JSON.stringify(state, null, 2); }
  function importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    state = Object.assign(structuredClone(defaultState), parsed);
    save();
  }
  function resetAll() {
    state = structuredClone(defaultState);
    save();
  }

  return {
    get, subscribe, setTheme, toggleLesson, toggleStep, toggleBookRead, recordQuiz, recordArcade,
    addJournalEntry, deleteJournalEntry, updateRiskPolicy, getSummary,
    exportJSON, importJSON, resetAll
  };
})();
