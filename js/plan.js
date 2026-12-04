/* The study plan: which days are study, rest, buffer, light or exam days, how many minutes each
   day has, what to study next, spaced repetition, progress, streaks and weak areas. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U;
  const S = () => IOAI.store.s;
  const START = '2026-11-21', IOAI_DATE = '2027-07-04', IOAI_END = '2027-07-10';
  const P = IOAI.plan = { START, IOAI_DATE, IOAI_END };

  /* Build lookups once the data files have loaded. */
  IOAI.build = () => {
    IOAI.TOPIC = {};
    IOAI.TOPICS.forEach(t => { IOAI.TOPIC[t.id] = t; });
    IOAI.ORDER = IOAI.ORDER.filter(id => IOAI.TOPIC[id]);
    IOAI.WRITTEN = IOAI.TOPICS.filter(t => IOAI.LESSONS[t.id]).map(t => t.id);
  };

  /* ---------- days ---------- */
  P.TYPES = { study: 'Study day', light: 'Light day', buffer: 'Buffer day', rest: 'Rest day', exam: 'Exam block', off: 'Unavailable', contest: 'IOAI 2027', after: 'After IOAI' };
  P.examBlock = () => {
    const st = S().settings;
    return U.isDate(st.examDate) ? [U.addDays(st.examDate, -Number(st.examBefore || 0)), U.addDays(st.examDate, Number(st.examAfter || 0))] : null;
  };
  P.dayType = d => {
    const st = S().settings;
    if (d >= IOAI_DATE) return d <= IOAI_END ? 'contest' : 'after';
    if (st.off.includes(d)) return 'off';
    const eb = P.examBlock();
    if (eb && d >= eb[0] && d <= eb[1]) return 'exam';
    const w = U.dow(d);
    if (w === Number(st.restDay)) return 'rest';
    const bw = Number(st.bufferWeeks);
    if (bw > 0 && w === Number(st.bufferDay)) {
      const wk = Math.floor(U.diff(START, d) / 7);
      if (wk >= 0 && wk % bw === bw - 1) return 'buffer';
    }
    if (eb && d < eb[0] && d >= U.addDays(eb[0], -7 * Number(st.lightWeeks || 0))) return 'light';
    return 'study';
  };
  P.baseMinutes = d => { const w = U.dow(d), st = S().settings; return (w === 0 || w === 6) ? Number(st.weekendMin) : Number(st.weekdayMin); };
  P.budget = d => {
    if (S().dayMin[d] != null) return Number(S().dayMin[d]);
    const t = P.dayType(d), base = P.baseMinutes(d);
    if (t === 'study') return base;
    if (t === 'light') return Math.max(10, Math.round(base * Number(S().settings.lightPct) / 100 / 5) * 5);
    if (t === 'buffer') return Math.round(base * 0.5 / 5) * 5;
    return 0;
  };
  /* Calendar days from `from` (included) up to the day before IOAI starts. */
  P.summary = from => {
    from = from || U.today();
    const by = { study: 0, light: 0, buffer: 0, rest: 0, exam: 0, off: 0 };
    let cal = 0;
    for (let d = from; d < IOAI_DATE; d = U.addDays(d, 1)) { cal++; by[P.dayType(d)]++; }
    return { cal, eff: by.study + by.light, by };
  };

  /* ---------- tasks ---------- */
  P.peekTasks = d => S().tasks[d] || [];
  P.tasksOn = d => S().tasks[d] || (S().tasks[d] = []);
  P.findTask = id => { for (const d in S().tasks) { const t = S().tasks[d].find(x => x.id === id); if (t) return { d, t }; } return null; };
  P.task = o => {
    const T = o.lesson ? IOAI.TOPIC[o.lesson] : null;
    const written = T && IOAI.LESSONS[T.id];
    const base = {
      kind: 'custom', lesson: null,
      title: T ? (o.kind === 'revision' ? 'Revise: ' : 'Learn: ') + T.title : 'Study task',
      objective: T ? (o.kind === 'revision' ? 'Recall the key ideas without looking, then check the notes and answer a practice question.'
        : written ? 'Work through all eight stages and pass the simple quiz.' : 'Study this topic with the linked resources.') : '',
      est: T ? T.mins : 30, diff: T ? T.diff : 2, pri: T ? T.pri : 'I', done: false, actual: 0, run: 0, flag: false
    };
    return Object.assign(base, o, { id: U.uid() });
  };
  P.plannedLessons = from => {
    const set = new Set();
    for (const d in S().tasks) if (d >= from) S().tasks[d].forEach(t => { if (t.lesson && t.kind === 'lesson') set.add(t.lesson); });
    return set;
  };
  P.isDone = id => { const s = IOAI.peek(id).status; return s === 'understood' || s === 'mastered'; };
  P.nextTopics = n => IOAI.ORDER.map(id => IOAI.TOPIC[id]).filter(t => !P.isDone(t.id)).slice(0, n);
  P.nextWritten = () => IOAI.ORDER.map(id => IOAI.TOPIC[id]).find(t => IOAI.LESSONS[t.id] && !P.isDone(t.id)) || null;

  /* Fill a day with due revisions first, then the next lessons, within that day's minutes. */
  P.autofill = d => {
    const type = P.dayType(d), budget = P.budget(d), list = P.tasksOn(d);
    S().filled[d] = 1;
    if (!budget) { IOAI.store.save(); return 0; }
    let used = list.reduce((a, t) => a + (Number(t.est) || 0), 0), added = 0;
    const maxRev = Math.max(1, Math.floor(budget * 0.4 / 15));
    const due = IOAI.srs.dueOn(d).filter(id => !list.some(t => t.lesson === id && t.kind === 'revision'));
    for (const id of due.slice(0, maxRev)) {
      if (used + 15 > budget) break;
      list.push(P.task({ kind: 'revision', lesson: id, est: 15 })); used += 15; added++;
    }
    /* Side quests (IOI, IBO): a set share of the week, as one task on each weekend study day.
       IOAI stays the main quest: this comes out of the share, never on top of the day. */
    const st = S().settings, share = Number(st.sideShare) || 0, w = U.dow(d);
    if (type === 'study' && share > 0 && (w === 0 || w === 6) && IOAI.questActive && !list.some(t => t.quest)) {
      const qs = IOAI.questActive(), q = qs.length ? qs[(w === 6 ? 0 : 1) % qs.length] : null;
      const week = 5 * Number(st.weekdayMin) + 2 * Number(st.weekendMin), est = Math.max(15, Math.round(week * share / 100 / 2 / 5) * 5);
      const planned = new Set(); for (const k in S().tasks) if (k >= U.today()) S().tasks[k].forEach(t => t.quest && planned.add(t.quest));
      const t = q && q.areas.flatMap(a => a.topics).find(x => !planned.has(x.id) && IOAI.questNext(q) && !(x.overlap || []).length && !(S().quests[x.id] || {}).done);
      if (t && used + est <= budget) {
        list.push(P.task({ kind: 'practice', quest: t.id, title: `Side quest, ${q.short}: ${t.title}`, objective: 'Read the starter, use one of the linked resources, then get all three checks right.', est, pri: 'I' }));
        used += est; added++;
      }
    }
    if (type === 'study' || type === 'light') {
      const taken = P.plannedLessons(U.today());
      let lessons = 0;
      for (const t of P.nextTopics(40)) {
        if (taken.has(t.id) || list.some(x => x.lesson === t.id)) continue;
        if (used + t.mins > budget + 10 && (lessons || used)) break;
        list.push(P.task({ kind: 'lesson', lesson: t.id, est: t.mins })); used += t.mins; added++; lessons++;
        if (type === 'light' || lessons >= 3) break;
      }
    }
    if (type === 'buffer' && used < budget) {
      list.push(P.task({ kind: 'custom', title: 'Catch up on unfinished work', objective: 'Finish anything left over from the last two weeks, then go through your mistakes notebook.', est: Math.max(15, budget - used), pri: 'E' }));
      added++;
    }
    IOAI.store.save();
    return added;
  };
  P.overdue = () => {
    const t = U.today(), out = [];
    for (const d in S().tasks) if (d < t) S().tasks[d].forEach(x => { if (!x.done) out.push({ d, t: x }); });
    return out;
  };
  P.moveTask = (from, id, to) => {
    const src = S().tasks[from]; if (!src) return;
    const i = src.findIndex(x => x.id === id); if (i < 0) return;
    const [t] = src.splice(i, 1);
    if (t.run) { t.actual += (Date.now() - t.run) / 60000; t.run = 0; }
    P.tasksOn(to).push(t);
  };
  P.stopTimers = () => {
    for (const d in S().tasks) S().tasks[d].forEach(t => { if (t.run) { const m = (Date.now() - t.run) / 60000; t.actual += m; t.run = 0; S().activity[d] = (S().activity[d] || 0) + 1; } });
  };

  /* ---------- progress ---------- */
  const W = { none: 0, learning: 0.25, understood: 0.7, revise: 0.5, mastered: 1 };
  P.weight = id => W[IOAI.peek(id).status] || 0;
  const avg = ts => ts.length ? Math.round(100 * ts.reduce((a, t) => a + P.weight(t.id), 0) / ts.length) : 0;
  P.areaTopics = area => IOAI.TOPICS.filter(t => IOAI.LEVELS[t.level].area === area && t.pri !== 'O');
  P.areaProgress = area => avg(P.areaTopics(area));
  P.overall = () => avg(IOAI.TOPICS.filter(t => t.pri !== 'O'));
  P.levelProgress = n => avg(IOAI.TOPICS.filter(t => t.level === n));
  P.competition = () => {
    const m = S().mocks, ex = Object.keys(S().exercises).length, exTotal = (IOAI.EXERCISES || []).length || 1;
    const mockPart = m.length ? Math.min(1, m.length / 12) * (m.reduce((a, x) => a + x.score / x.total, 0) / m.length) : 0;
    return Math.round(100 * (0.5 * Math.min(1, ex / exTotal) + 0.5 * mockPart));
  };
  P.countDone = ts => ts.filter(t => P.isDone(t.id)).length;

  /* ---------- streak, weak areas, milestones ---------- */
  P.streak = () => {
    const a = S().activity; let d = U.today(), n = 0;
    if (!a[d]) d = U.addDays(d, -1);
    for (let i = 0; i < 500; i++, d = U.addDays(d, -1)) {
      if (a[d]) { n++; continue; }
      const t = P.dayType(d);
      if (t === 'rest' || t === 'exam' || t === 'off') continue;
      break;
    }
    return n;
  };
  P.accuracy = id => {
    let right = 0, wrong = 0; const q = S().qlog;
    for (const k in q) if (k.startsWith(id + ':')) { right += q[k][0]; wrong += q[k][1]; }
    return { right, wrong, n: right + wrong, acc: right + wrong ? right / (right + wrong) : null };
  };
  P.weak = () => {
    const out = [];
    for (const t of IOAI.TOPICS) {
      const r = IOAI.peek(t.id), a = P.accuracy(t.id);
      const open = S().mistakes.filter(m => m.lesson === t.id && !m.resolved).length;
      let score = 0; const why = [];
      if (r.flagged) { score += 2; why.push('flagged as hard'); }
      if (r.status === 'revise') { score += 2; why.push('needs revision'); }
      if (open) { score += open; why.push(U.plural(open, 'open mistake')); }
      if (a.n >= 3 && a.acc < 0.7) { score += 2; why.push(`${Math.round(a.acc * 100)}% of quiz answers right`); }
      if (score) out.push({ t, score, why: why.join(', ') });
    }
    return out.sort((a, b) => b.score - a.score);
  };
  P.milestones = () => {
    const st = S().settings;
    const list = IOAI.MILESTONES.map(m => Object.assign({ kind: 'plan' }, m));
    if (U.isDate(st.examDate)) list.push({ date: st.examDate, title: 'Important Exam (Undisclosed)', kind: 'exam' });
    if (U.isDate(st.round1Date)) list.push({ date: st.round1Date, title: 'National Round 1', kind: 'r1' });
    list.push({ date: IOAI_DATE, title: 'IOAI 2027 begins in Singapore', kind: 'ioai' });
    S().milestones.forEach(m => list.push(Object.assign({ kind: 'mine' }, m)));
    return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  };

  /* ---------- search ---------- */
  IOAI.search = q => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return [];
    const out = [];
    for (const t of IOAI.TOPICS) {
      const L = IOAI.LESSONS[t.id];
      const hay = [t.title, t.covers, t.syl, t.group, L && L.terms ? L.terms.map(x => x[0]).join(' ') : ''].join(' ').toLowerCase();
      if (words.every(w => hay.includes(w))) out.push({ t, s: t.title.toLowerCase().includes(words[0]) ? 0 : 1 });
    }
    return out.sort((a, b) => a.s - b.s || a.t.level - b.t.level).map(x => x.t);
  };

  /* ---------- spaced repetition (a light version of SM-2) ---------- */
  const R = IOAI.srs = {};
  R.ensure = id => { if (!S().srs[id]) S().srs[id] = { due: U.addDays(U.today(), 1), int: 0, ease: 2.5, reps: 0, lapses: 0, last: '' }; };
  R.dueNow = id => { R.ensure(id); S().srs[id].due = U.today(); };
  R.dueOn = d => Object.keys(S().srs).filter(id => IOAI.LESSONS[id] && S().srs[id].due <= d).sort((a, b) => (S().srs[a].due < S().srs[b].due ? -1 : 1));
  R.next = (c, q) => {
    let int = c.int, ease = c.ease, reps = c.reps;
    if (q === 0) return { int: 1, ease: Math.max(1.3, ease - 0.2), reps: 0 };
    reps++;
    if (reps === 1) int = [0, 1, 2, 4][q];
    else if (reps === 2) int = [0, 3, 6, 9][q];
    else int = Math.max(int + 1, Math.round(int * (q === 1 ? 1.2 : q === 2 ? ease : ease * 1.3)));
    ease = Math.min(3, Math.max(1.3, ease + (q === 1 ? -0.15 : q === 3 ? 0.15 : 0)));
    return { int, ease, reps };
  };
  R.rate = (id, q) => {
    R.ensure(id);
    const c = S().srs[id], n = R.next(c, q);
    Object.assign(c, n, { due: U.addDays(U.today(), n.int), last: U.today() });
    const r = IOAI.rec(id);
    if (q === 0) { c.lapses++; r.status = 'revise'; }
    else if (r.status === 'revise' || r.status === 'none' || r.status === 'learning') { r.status = 'understood'; r.done = r.done || Date.now(); }
    IOAI.logActivity(); IOAI.store.save();
  };
})();
