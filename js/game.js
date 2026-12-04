/* The game layer: XP, the player level, the medal track to IOAI gold, and the records for labs,
   the daily challenge, the term-match game and the side quests.

   XP is worked out from what has actually been done (the stored progress), never kept as a
   separate running total, so it can't drift from the real record and earlier progress counts.
   The medals are the main quest, and each one is a real standard: Bronze is Round 1 understood,
   Silver is Round 1 mastered with a strong mock, Gold is every written syllabus lesson mastered
   plus a full mock at 85% and the competition exercises. As more lessons are written, Gold
   covers them too. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U;
  const S = () => IOAI.store.s;
  const G = IOAI.game = {};

  /* XP for each kind of work. */
  G.XP = { stage: 5, understood: 20, mastered: 70, q1: 30, q2: 60, review: 10, fixed: 15, lab: 25, exercise: 40, match: 10, perfectMatch: 5, quest: 20 };

  G.breakdown = () => {
    const s = S(), X = G.XP, b = { lessons: 0, quizzes: 0, revision: 0, mistakes: 0, mocks: 0, labs: 0, daily: 0, games: 0, quests: 0, exercises: 0 };
    for (const id in s.lessons) {
      if (!IOAI.TOPIC[id]) continue;
      const r = s.lessons[id];
      b.lessons += Math.max(0, Math.min(8, r.max || 1) - 1) * X.stage;
      if (r.status === 'understood') b.lessons += X.understood;
      else if (r.status === 'mastered') b.lessons += X.mastered;
      if (r.q1 && r.q1.passed) b.quizzes += X.q1;
      if (r.q2 && r.q2.passed) b.quizzes += X.q2;
    }
    for (const id in s.srs) b.revision += (s.srs[id].reps || 0) * X.review;
    b.mistakes = s.mistakes.filter(m => m.resolved).length * X.fixed;
    s.mocks.forEach(m => { b.mocks += U.pct(m.score, m.total); });
    for (const id in s.labs) b.labs += (s.labs[id] || []).length * X.lab;
    for (const d in s.daily) b.daily += s.daily[d].xp || 0;
    b.games = (s.games.plays || 0) * X.match + (s.games.perfect || 0) * X.perfectMatch;
    for (const id in s.quests) if (s.quests[id] && s.quests[id].done) b.quests += X.quest;
    b.exercises = Object.keys(s.exercises || {}).length * X.exercise;
    return b;
  };
  G.xp = () => Object.values(G.breakdown()).reduce((a, x) => a + x, 0);

  /* Level L starts at 50·(L − 1)² XP: 0, 50, 200, 450, 800, 1250… */
  G.level = (xp = G.xp()) => {
    const L = Math.floor(Math.sqrt(xp / 50)) + 1, base = 50 * (L - 1) ** 2, next = 50 * L ** 2;
    return { L, xp, base, next, toNext: next - xp, pct: Math.round(((xp - base) / (next - base)) * 100) };
  };

  /* ---------- the medal track: IOAI is the main quest ---------- */
  const r1Ids = () => IOAI.ROUND1.flatMap(([, items]) => items.map(x => x[1])).filter(id => IOAI.TOPIC[id]);
  const statusOf = id => IOAI.peek(id).status;
  const bestMock = (scope, min) => S().mocks.filter(m => m.total >= min && (!scope || m.scope === scope)).reduce((a, m) => Math.max(a, U.pct(m.score, m.total)), 0);

  /* Each step: [what to do, how far you are, what is needed, how to show it, upkeep?]. */
  G.medals = () => {
    const r1 = r1Ids(), understood = r1.filter(id => ['understood', 'mastered'].includes(statusOf(id))).length;
    const mastered = r1.filter(id => statusOf(id) === 'mastered').length;
    const openR1 = S().mistakes.filter(m => !m.resolved && r1.includes(m.lesson)).length;
    const syl = (IOAI.WRITTEN || []).filter(id => { const t = IOAI.TOPIC[id]; return t && t.pri !== 'O' && t.level >= 1; });
    const sylMastered = syl.filter(id => statusOf(id) === 'mastered').length;
    const ex = IOAI.EXERCISES || [], exDone = ex.filter(e => S().exercises[e.id]).length;
    const late = IOAI.srs.dueOn(U.addDays(U.today(), -8)).length;
    const r1Mock = bestMock('r1', 15), allMock = bestMock('all', 30);
    const medals = [
      { id: 'bronze', name: 'Bronze', title: 'Round 1 ready', steps: [
        ['Understand every Round 1 subtopic', understood, r1.length, `${understood} of ${r1.length}`],
        ['Score 60% or more in a Round 1 mock exam of 15+ questions', Math.min(r1Mock, 60), 60, r1Mock ? `best ${r1Mock}%` : 'not taken yet']] },
      { id: 'silver', name: 'Silver', title: 'Round 1 mastered', steps: [
        ['Pass the hard quiz of every Round 1 subtopic (Mastered)', mastered, r1.length, `${mastered} of ${r1.length}`],
        ['Score 80% or more in a Round 1 mock exam of 15+ questions', Math.min(r1Mock, 80), 80, r1Mock ? `best ${r1Mock}%` : 'not taken yet'],
        ['No open mistakes in Round 1 topics', openR1 ? 0 : 1, 1, openR1 ? U.plural(openR1, 'open mistake') : 'all fixed', true]] },
      { id: 'gold', name: 'Gold', title: 'IOAI gold standard', steps: [
        ['Master every written lesson in the official syllabus', sylMastered, syl.length, `${sylMastered} of ${syl.length}`],
        ['Score 85% or more in a full mock exam (Everything, 30+ questions)', Math.min(allMock, 85), 85, allMock ? `best ${allMock}%` : 'not taken yet'],
        ['Finish the competition coding exercises', exDone, ex.length || 1, `${exDone} of ${ex.length}`],
        ['Keep revision up: nothing overdue by more than a week', late ? 0 : 1, 1, late ? U.plural(late, 'lesson') + ' overdue' : 'up to date', true]] }
    ];
    let earned = true;
    medals.forEach(m => {
      m.steps = m.steps.map(([label, have, need, text, keep]) => ({ label, have, need, text, keep: !!keep, ok: have >= need }));
      /* Upkeep steps (no open mistakes, revision up to date) are needed for the medal but are not progress towards it. */
      const work = m.steps.filter(s => !s.keep);
      m.pct = Math.round((work.reduce((a, s) => a + Math.min(1, s.have / s.need), 0) / work.length) * 100);
      m.done = earned && m.steps.every(s => s.ok);
      earned = m.done;
    });
    return medals;
  };
  G.medal = () => { const ms = G.medals(); return { have: ms.filter(m => m.done).pop() || null, next: ms.find(m => !m.done) || null, all: ms }; };

  /* ---------- labs (js/labs.js asks these) ---------- */
  IOAI.labIsDone = (id, i) => ((S().labs || {})[id] || []).includes(i);
  IOAI.labComplete = (id, i) => {
    const s = S(), a = s.labs[id] || (s.labs[id] = []);
    if (a.includes(i)) return;
    a.push(i); IOAI.logActivity(); IOAI.store.save();
    U.toast(`Lab challenge done: +${G.XP.lab} XP.`);
    G.check(true);
  };

  /* ---------- streaks ---------- */
  G.dailyStreak = () => {
    const d0 = S().daily; let d = U.today(), n = 0;
    if (!(d0[d] && d0[d].done)) d = U.addDays(d, -1);
    while (d0[d] && d0[d].done) { n++; d = U.addDays(d, -1); }
    return n;
  };

  /* ---------- after every redraw: level-ups and new medals get their moment ---------- */
  G.check = quiet => {
    const g = S().games, L = G.level().L, med = G.medal().have, mid = med ? med.id : '';
    if (g.level == null) { g.level = L; g.medal = mid; IOAI.store.save(); return; }
    let changed = false;
    if (L > g.level) {
      changed = true;
      setTimeout(() => { U.toast(`Level up: you are now level ${L}.`); IOAI.fx.burst(document.querySelector('.player') || document.querySelector('.top'), { n: 40, dist: 200 }); }, quiet ? 0 : 600);
    }
    if (mid && mid !== g.medal) {
      changed = true;
      setTimeout(() => { U.toast(`${med.name} medal earned: ${med.title}.`); IOAI.fx.burst(document.querySelector('.player') || document.querySelector('.top'), { n: 90, dist: 300, t: 1.5 }); }, quiet ? 200 : 900);
    }
    if (changed || L < g.level) { g.level = L; g.medal = mid; IOAI.store.save(); }
    G.paintChip();
  };

  /* The level and XP shown on the page, refreshed without redrawing it (labs award XP in place). */
  G.paintChip = () => {
    const lv = G.level();
    document.querySelectorAll('[data-xp-chip]').forEach(el => { el.textContent = `Level ${lv.L} · ${lv.xp.toLocaleString('en-GB')} XP`; });
    document.querySelectorAll('[data-xp-bar]').forEach(el => { el.style.width = lv.pct + '%'; });
  };

  /* A compact player card: level, XP to the next level, and the next medal. */
  G.player = (opts = {}) => {
    const lv = G.level(), md = G.medal(), next = md.next, streak = G.dailyStreak(), today = S().daily[U.today()];
    const medalPill = md.have ? `<span class="medal-pill m-${md.have.id}">${md.have.name}</span>` : '';
    const nextLine = next ? `Next medal: <b>${next.name}</b>, ${next.title.toLowerCase()} (${next.pct}%)` : 'All three medals earned. Keep them by keeping revision up.';
    return `<section class="player${opts.big ? ' big' : ''}" aria-label="Your level and medals"><div class="pl-level"><span class="pl-l num">${lv.L}</span><span class="pl-k">Level</span></div>` +
      `<div class="pl-main"><p class="pl-top"><span data-xp-chip>Level ${lv.L} · ${lv.xp.toLocaleString('en-GB')} XP</span>${medalPill}<span class="pl-to muted">${lv.toNext} XP to level ${lv.L + 1}</span></p>` +
      `<div class="bar pl-bar" role="img" aria-label="${lv.pct}% of the way to level ${lv.L + 1}"><i data-xp-bar style="width:${lv.pct}%"></i></div>` +
      `<p class="pl-next small">${nextLine} <a href="#/ioai">Medal track</a></p></div>` +
      `<div class="pl-daily">${today && today.done ? `<p class="small"><b>Daily challenge done</b><br>${today.right} of 5, +${today.xp} XP</p><a class="btn ghost sm" href="#/play">Play more</a>` : `<a class="btn" href="#/play/daily">${U.icon('play', 16)}${today ? 'Finish' : 'Daily challenge'}</a>`}` +
      `<span class="small muted">${streak ? `${U.plural(streak, 'day')} in a row` : 'Start a streak today'}</span></div></section>`;
  };

  /* Seeded randomness, so a day's challenge or a quiz's option order stays put across redraws. */
  G.rng = seed => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000003) / 1000003; };
  };
  G.order = (seed, n) => { const r = G.rng(seed), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
})();
