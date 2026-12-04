/* Play: the daily challenge, the term-match game and the labs, under Revise.
   The daily challenge is five questions picked for the day from what needs work (open mistakes,
   due revisions, weak topics, then Round 1), with a combo that multiplies points for answers right
   in a row. Wrong answers go to the mistakes notebook, as in every quiz. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan, G = IOAI.game;
  const S = () => IOAI.store.s;

  /* ---------- daily challenge ---------- */
  const qidsOf = id => { const L = IOAI.LESSONS[id]; if (!L) return []; const out = []; ['q1', 'q2'].forEach(set => (L[set] || []).forEach((_, i) => out.push(`${id}:${set}:${i}`))); return out; };
  function pickDaily(d) {
    const r = G.rng('daily:' + d), pick = new Set(), take = (ids, n) => {
      const pool = ids.filter(q => !pick.has(q) && IOAI.quiz.byQid(q));
      for (let k = 0; k < n && pool.length; k++) pick.add(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    };
    const open = S().mistakes.filter(m => !m.resolved).map(m => m.qid);
    take(open, 2);
    take(IOAI.srs.dueOn(d).flatMap(qidsOf), 1);
    take(P.weak().slice(0, 6).flatMap(w => qidsOf(w.t.id)), 1);
    const r1 = IOAI.ROUND1.flatMap(([, items]) => items.map(x => x[1])).filter(id => IOAI.LESSONS[id]);
    const started = r1.filter(id => IOAI.peek(id).status !== 'none');
    take((started.length >= 3 ? started : r1).flatMap(qidsOf), 5 - pick.size);
    take((IOAI.WRITTEN || []).flatMap(qidsOf), 5 - pick.size);
    return [...pick].slice(0, 5);
  }
  const daily = () => {
    const d = U.today(), all = S().daily;
    if (!all[d]) all[d] = { qids: pickDaily(d), i: 0, picks: [], combo: 0, best: 0, right: 0, xp: 0, done: false };
    return all[d];
  };
  const mult = combo => (combo >= 4 ? 3 : combo >= 2 ? 2 : 1);

  function dailyView() {
    const D = daily(), n = D.qids.length;
    let h = IOAI.head('Daily challenge', 'Five questions picked for today from what needs work. Answers right in a row build a combo that multiplies your points.') + IOAI.reviseTabs('play');
    if (!n) return h + `<section class="card"><p class="empty">Start a lesson first: the challenge draws on lessons you have written quizzes for.</p></section>`;
    if (D.done) {
      return h + `<section class="block ${D.right === n ? 'mint' : D.right >= 3 ? 'yellow' : 'coral'} daily-done"><p class="pct num">${D.right}/${n}</p><div><h2 class="k-title">${D.right === n ? 'Perfect day' : 'Challenge done'}</h2>` +
        `<p style="margin-top:8px">+${D.xp} XP today, best combo ×${mult(D.best)}. ${G.dailyStreak() > 1 ? `That is ${G.dailyStreak()} days in a row.` : 'Come back tomorrow to start a streak.'} ${n - D.right ? 'Your wrong answers are in the mistakes notebook.' : ''}</p>` +
        `<div class="row mt"><a class="btn" href="#/play">Back to Play</a>${n - D.right ? '<a class="btn ghost" href="#/mistakes">Review mistakes</a>' : ''}</div></div></section>`;
    }
    const qid = D.qids[D.i], q = IOAI.quiz.byQid(qid), T = IOAI.TOPIC[q.lesson], pick = D.picks[D.i], answered = pick != null;
    const order = G.order(`${U.today()}:${qid}`, q.opts.length);
    h += `<section class="card daily" aria-labelledby="dq"><div class="daily-h"><span class="small muted">Question ${D.i + 1} of ${n} · ${U.esc(T.title)}${q.set === 'q2' ? ' · hard' : ''}</span>` +
      `<span class="combo${D.combo >= 2 ? ' hot' : ''}" aria-label="Combo ${D.combo}">Combo ×${mult(D.combo)}</span><span class="small num">${D.xp} XP</span></div>` +
      `<div class="daily-dots" aria-hidden="true">${D.qids.map((_, k) => `<i class="${k < D.i ? (D.picks[k] === 0 ? 'ok' : 'no') : k === D.i ? 'on' : ''}"></i>`).join('')}</div>` +
      `<h2 class="dq" id="dq">${U.inline(q.text)}</h2><div class="opts">` +
      order.map(o => {
        const cls = answered ? (o === 0 ? ' right' : o === pick ? ' wrong' : ' dim') : '';
        return `<button class="opt${cls}" data-do="daily-pick" data-o="${o}"${answered ? ' disabled' : ''}>${U.inline(q.opts[o])}</button>`;
      }).join('') + `</div>`;
    if (answered) {
      h += `<div class="why ${pick === 0 ? 'ok' : 'no'}" role="status"><b>${pick === 0 ? 'Right.' : 'Not quite.'}</b> ${U.inline(q.why)}</div>` +
        `<div class="row mt"><button class="btn" data-do="daily-next">${D.i + 1 < n ? 'Next question' : 'See your score'}</button><a class="btn ghost" href="#/lesson/${q.lesson}">Open the lesson</a></div>`;
    }
    return h + `</section>`;
  }
  IOAI.act['daily-pick'] = el => {
    const D = daily(); if (D.done || D.picks[D.i] != null) return;
    const o = Number(el.dataset.o), qid = D.qids[D.i], q = IOAI.quiz.byQid(qid), ok = o === 0;
    D.picks[D.i] = o;
    IOAI.logAnswer(qid, ok);
    if (ok) { D.combo++; D.best = Math.max(D.best, D.combo); D.right++; D.xp += (q.set === 'q2' ? 15 : 10) * mult(D.combo); }
    else { D.combo = 0; IOAI.addMistake(q.lesson, qid, o); }
    IOAI.logActivity(); IOAI.store.save();
    IOAI.ui.fx = { kind: 'pick', key: 'daily', ok, last: false };
    IOAI.refresh();
  };
  IOAI.act['daily-next'] = () => {
    const D = daily();
    if (D.i + 1 < D.qids.length) D.i++;
    else { D.done = true; if (D.right === D.qids.length) D.xp += 20; IOAI.ui.fx = { kind: 'daily-done' }; }
    IOAI.store.save(); IOAI.refresh();
  };

  /* ---------- term match: six terms, six definitions, against the clock ---------- */
  function termPool() {
    const seen = (IOAI.WRITTEN || []).filter(id => IOAI.peek(id).status !== 'none');
    const r1 = IOAI.ROUND1.flatMap(([, items]) => items.map(x => x[1])).filter(id => IOAI.LESSONS[id]);
    const ids = seen.length >= 3 ? seen : r1;
    const out = [], have = new Set();
    ids.forEach(id => (IOAI.LESSONS[id].terms || []).forEach(([t, d]) => { const k = t.toLowerCase(); if (!have.has(k) && d.length < 220) { have.add(k); out.push([t, d, id]); } }));
    return out;
  }
  function newMatch() {
    const pool = U.shuffle(termPool()).slice(0, 6);
    IOAI.ui.match = { pairs: pool, defs: U.shuffle(pool.map((_, i) => i)), sel: null, got: [], miss: 0, wrong: null, start: 0, end: 0 };
  }
  let clock = 0;
  const runClock = () => {
    clearInterval(clock);
    clock = setInterval(() => {
      const M = IOAI.ui.match, el = document.querySelector('[data-match-clock]');
      if (!M || M.end || !M.start || !el) { clearInterval(clock); return; }
      el.textContent = ((Date.now() - M.start) / 1000).toFixed(1) + ' s';
    }, 100);
  };
  function matchView() {
    if (!IOAI.ui.match) newMatch();
    const M = IOAI.ui.match, g = S().games;
    let h = IOAI.head('Term match', 'Match each term to its definition as fast as you can. A wrong match costs a 3-second penalty.') + IOAI.reviseTabs('play');
    if (M.pairs.length < 4) return h + `<section class="card"><p class="empty">Read a few lessons first: the game uses the key terms of lessons you have started.</p></section>`;
    if (M.end) {
      const secs = (M.end - M.start) / 1000 + M.miss * 3, best = g.best;
      return h + `<section class="block ${M.miss ? 'yellow' : 'mint'} daily-done"><p class="pct num">${secs.toFixed(1)} s</p><div><h2 class="k-title">${secs <= best + 0.001 ? 'New best time' : 'All matched'}</h2>` +
        `<p style="margin-top:8px">${M.miss ? U.plural(M.miss, 'wrong match') + ', 3 s each.' : 'No wrong matches.'} Best: ${best.toFixed(1)} s. +${G.XP.match + (M.miss ? 0 : G.XP.perfectMatch)} XP.</p>` +
        `<div class="row mt"><button class="btn" data-do="match-new">Play again</button><a class="btn ghost" href="#/play">Back to Play</a></div></div></section>`;
    }
    h += `<section class="card match"><div class="daily-h"><span class="small muted">${M.got.length} of ${M.pairs.length} matched${M.miss ? ` · ${U.plural(M.miss, 'miss', 'misses')}` : ''}</span><span class="num" data-match-clock>${M.start ? ((Date.now() - M.start) / 1000).toFixed(1) + ' s' : 'Starts on your first pick'}</span>` +
      `${g.best ? `<span class="small muted">Best ${g.best.toFixed(1)} s</span>` : ''}</div><div class="match-grid"><div class="match-col" role="group" aria-label="Terms">` +
      M.pairs.map((p, i) => `<button class="mt-btn term${M.got.includes(i) ? ' got' : ''}${M.sel === i ? ' sel' : ''}" data-do="match-term" data-i="${i}"${M.got.includes(i) ? ' disabled' : ''} aria-pressed="${M.sel === i}">${U.esc(p[0])}</button>`).join('') +
      `</div><div class="match-col" role="group" aria-label="Definitions">` +
      M.defs.map(i => `<button class="mt-btn def${M.got.includes(i) ? ' got' : ''}${M.wrong === i ? ' miss' : ''}" data-do="match-def" data-i="${i}"${M.got.includes(i) ? ' disabled' : ''}>${U.inline(M.pairs[i][1])}</button>`).join('') +
      `</div></div><p class="small muted mt">Pick a term, then its definition.</p></section>`;
    return h;
  }
  IOAI.act['match-new'] = () => { newMatch(); IOAI.refresh(); };
  IOAI.act['match-term'] = el => {
    const M = IOAI.ui.match; if (!M || M.end) return;
    if (!M.start) { M.start = Date.now(); }
    M.sel = Number(el.dataset.i); M.wrong = null; IOAI.refresh(); runClock();
    const b = document.querySelector(`.mt-btn.term[data-i="${M.sel}"]`); if (b) b.focus();
  };
  IOAI.act['match-def'] = el => {
    const M = IOAI.ui.match; if (!M || M.end) return;
    if (M.sel == null) { U.toast('Pick a term first.'); return; }
    const i = Number(el.dataset.i);
    if (i === M.sel) { M.got.push(i); M.sel = null; M.wrong = null; }
    else { M.miss++; M.wrong = i; }
    if (M.got.length === M.pairs.length) {
      M.end = Date.now();
      const g = S().games, secs = (M.end - M.start) / 1000 + M.miss * 3;
      g.plays = (g.plays || 0) + 1; if (!M.miss) g.perfect = (g.perfect || 0) + 1;
      g.best = g.best ? Math.min(g.best, secs) : secs;
      IOAI.logActivity(); IOAI.store.save(); IOAI.ui.fx = { kind: 'daily-done' };
    }
    IOAI.refresh(); runClock();
    if (!M.end) { const b = document.querySelector('.mt-btn.term:not([disabled])'); if (b) b.focus(); }
  };

  /* ---------- the Play hub ---------- */
  function hub() {
    const D = S().daily[U.today()], g = S().games, labs = IOAI.LABS || {};
    let h = IOAI.head('Play', 'Short games that train recall: a daily challenge, a term race, and labs where you work the ideas by hand. Every one earns XP toward your level.') + IOAI.reviseTabs('play');
    h += G.player({ big: true });
    h += `<div class="grid g2 mt"><section class="card play-card"><h2 class="h-card">Daily challenge</h2><p class="mt">Five questions from your open mistakes, due revisions, weak topics and Round 1. Right answers in a row multiply your points: ×2 from two, ×3 from four.</p>` +
      `<p class="small muted mt">${D && D.done ? `Done today: ${D.right} of 5, +${D.xp} XP.` : D ? `In progress: question ${D.i + 1} of 5.` : 'Not played today.'} ${G.dailyStreak() ? `Streak: ${U.plural(G.dailyStreak(), 'day')}.` : ''}</p>` +
      `<div class="row mt"><a class="btn" href="#/play/daily">${D && D.done ? 'See today’s result' : D ? 'Continue' : 'Start today’s challenge'}</a></div></section>` +
      `<section class="card play-card"><h2 class="h-card">Term match</h2><p class="mt">Six key terms from lessons you have started, six definitions, one clock. Wrong matches add 3 seconds.</p>` +
      `<p class="small muted mt">${g.plays ? `Played ${U.plural(g.plays, 'time')}. Best ${g.best.toFixed(1)} s.` : 'Not played yet.'}</p><div class="row mt"><a class="btn" href="#/play/match" data-do="match-new">New game</a></div></section></div>`;
    const ids = Object.keys(labs).filter(id => IOAI.TOPIC[id]);
    if (ids.length) {
      h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Labs</h2><span class="muted small">Work an idea by hand inside its lesson, at the end of the example stage</span></div><div class="lab-list">` +
        ids.map(id => {
          const lab = labs[id], n = (lab.challenges || []).length, d = (S().labs[id] || []).length, T = IOAI.TOPIC[id];
          return `<a class="lab-tile${d >= n && n ? ' done' : ''}" href="#/lesson/${id}/3"><span class="lt-t">${U.esc(lab.title)}</span><span class="lt-s small muted">${U.esc(T.title)}${T.r1 ? ' · Round 1' : ''}</span><span class="lt-n small num">${d}/${n} challenges</span></a>`;
        }).join('') + `</div></section>`;
    }
    return h;
  }

  IOAI.views.play = {
    title: 'Play',
    nav: 'revision',
    render(arg) { return arg === 'daily' ? dailyView() : arg === 'match' ? matchView() : hub(); }
  };
})();
