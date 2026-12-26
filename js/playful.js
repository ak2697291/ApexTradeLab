// Playful Feedback Engine: Confetti Bursts, Gentle Web Audio Chimes, Floating +XP Pops & Focus Mode
window.TA_PLAYFUL = (function () {
  let audioCtx = null;
  const SOUND_KEY = 'apex_tradelab_sound_on';
  let soundOn = localStorage.getItem(SOUND_KEY) !== '0';

  function isSoundOn() { return soundOn; }
  function toggleSound() {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    return soundOn;
  }

  function playChime(type = 'success') {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const notes = type === 'levelup' ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'wrong' ? [220, 185]
        : type === 'click' ? [620]
        : [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type === 'wrong' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(type === 'click' ? 0.04 : 0.08, now + i * 0.08 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + (type === 'levelup' ? 0.35 : 0.2));
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.38);
      });
    } catch { /* audio blocked — fail silently */ }
  }

  function confetti(count = 42) {
    const colors = ['#38e8ff', '#10e59a', '#c084fc', '#fbbf24', '#ff4d6d', '#6366f1', '#f472b6'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:999;overflow:hidden';
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      const col = colors[i % colors.length];
      const left = 15 + Math.random() * 70;
      const dx = (Math.random() - 0.5) * 260;
      const rot = Math.random() * 720 - 360;
      const size = 6 + Math.random() * 7;
      const dur = 0.9 + Math.random() * 0.7;
      piece.style.cssText = `position:absolute;top:-12px;left:${left}%;width:${size}px;height:${size * 0.6}px;background:${col};border-radius:2px;opacity:1;transform:translate(0,0) rotate(0deg);transition:transform ${dur}s cubic-bezier(.16,.84,.44,1), opacity ${dur}s ease;`;
      wrap.appendChild(piece);
      requestAnimationFrame(() => {
        piece.style.transform = `translate(${dx}px, ${70 + Math.random() * 35}vh) rotate(${rot}deg)`;
        piece.style.opacity = '0';
      });
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1800);
  }

  function floatXP(text = '+50 XP', color = '#10e59a') {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;bottom:84px;right:34px;z-index:998;pointer-events:none;font-family:var(--font-display);font-size:20px;font-weight:800;color:${color};text-shadow:0 4px 18px rgba(0,0,0,0.45);transform:translateY(0) scale(0.9);opacity:1;transition:transform 0.9s cubic-bezier(.2,.9,.3,1), opacity 0.9s ease;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translateY(-64px) scale(1.12)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 950);
  }

  function celebrate(xpText = '+100 XP', big = false) {
    playChime(big ? 'levelup' : 'success');
    confetti(big ? 64 : 36);
    if (xpText) floatXP(xpText);
  }

  const BADGE_DEFS = [
    { id: 'first-mod', icon: '📘', name: 'First Step', desc: 'Complete 1 theory module', check: (st, s) => s.lessonsDone >= 1 },
    { id: 'bookworm', icon: '📚', name: 'Bookworm', desc: 'Mark 1 beginner book read', check: (st, s) => s.booksReadCount >= 1 },
    { id: 'quiz-ace', icon: '🎯', name: 'Quiz Ace', desc: 'Score 100% on any test', check: st => Object.values(st.quizResults || {}).some(r => r.bestPct === 100) },
    { id: 'options-rookie', icon: '⚡', name: 'Options Pro', desc: 'Complete M7 or pass EX8/EX9', check: st => !!st.completedLessons['m7-options'] || (st.quizResults['ex8']?.bestPct >= 80) || (st.quizResults['ex9']?.bestPct >= 80) },
    { id: 'arcade-sniper', icon: '🎮', name: 'Arcade Sniper', desc: 'Score 50+ pts in Trading Arcade', check: st => (st.arcade?.bestScore || 0) >= 50 },
    { id: 'hot-streak', icon: '🔥', name: 'Hot Streak', desc: 'Hit a 3× combo in Arcade', check: st => (st.arcade?.bestCombo || 0) >= 3 },
    { id: 'paper-trader', icon: '📓', name: 'Paper Trader', desc: 'Log 5+ trades in journal', check: st => (st.journal || []).length >= 5 },
    { id: 'halfway', icon: '🚀', name: 'Halfway Pro', desc: 'Pass 6+ exercises (≥80%)', check: (st, s) => s.exPassed >= 6 },
    { id: 'deep-reader', icon: '🧠', name: 'Theory Buff', desc: 'Complete 5+ theory modules', check: (st, s) => s.lessonsDone >= 5 },
    { id: 'apex-master', icon: '👑', name: 'Apex Master', desc: 'Reach ≥80% Pro Readiness', check: (st, s) => s.readiness >= 80 }
  ];

  function getBadges(state, summary) {
    return BADGE_DEFS.map(b => ({ ...b, unlocked: !!b.check(state, summary) }));
  }

  return { isSoundOn, toggleSound, playChime, confetti, floatXP, celebrate, getBadges };
})();
