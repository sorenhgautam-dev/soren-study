/* Progress lives in localStorage under one key. Nothing leaves the browser. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U;
  const KEY = 'ioai27-dashboard-v1';

  const fresh = () => ({
    v: 1,
    settings: {
      name: '', examDate: '2027-03-15', round1Date: '',
      weekdayMin: 60, weekendMin: 120, restDay: 0, bufferWeeks: 2, bufferDay: 6,
      lightWeeks: 3, lightPct: 40, examBefore: 2, examAfter: 1, off: [], theme: 'dark',
      motion: 'full', seenIntro: false,
      sideShare: 10, sideWhich: 0   // side quests: % of study time; 0 both, 1 IOI only, 2 IBO only
    },
    lessons: {},     // id -> {status, stage, max, q1, q2, flagged, done}
    tasks: {},       // date -> [task]
    filled: {},      // date -> 1 once the planner has auto-filled that day
    dayMin: {},      // date -> minutes override
    srs: {},         // id -> {due, int, ease, reps, lapses, last}
    mistakes: [],    // {qid, lesson, chosen, count, at, resolved}
    qlog: {},        // qid -> [right, wrong]
    mocks: [],       // finished mock exams
    run: null,       // a mock exam in progress
    activity: {},    // date -> number of study actions
    milestones: [],  // your own milestones
    exercises: {},   // exercise id -> date done
    labs: {},        // lab (topic id) -> [challenge indexes done]
    daily: {},       // date -> the daily challenge {qids, i, picks, combo, best, right, xp, done}
    games: {},       // term match {plays, perfect, best}; level and medal last celebrated
    quests: {}       // side-quest topic id -> {done, ans}
  });
  const merge = o => {
    const s = Object.assign(fresh(), o || {});
    s.settings = Object.assign(fresh().settings, (o && o.settings) || {});
    if (!Array.isArray(s.settings.off)) s.settings.off = [];
    return s;
  };
  let S = fresh();

  const store = IOAI.store = {
    get s() { return S; },
    load() { try { const raw = localStorage.getItem(KEY); if (raw) S = merge(JSON.parse(raw)); } catch (e) { S = fresh(); } },
    save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { U.toast('Progress could not be saved: this browser is blocking storage.'); } },
    reset() { S = fresh(); store.save(); },
    exportJSON() { return JSON.stringify(S, null, 1); },
    importJSON(text) {
      const o = JSON.parse(text);
      if (!o || typeof o !== 'object' || !o.settings || !o.lessons) throw new Error('This file is not a dashboard backup.');
      S = merge(o); store.save();
    }
  };

  const EMPTY = Object.freeze({ status: 'none', stage: 1, max: 1, q1: null, q2: null, flagged: false, done: 0 });
  IOAI.peek = id => S.lessons[id] || EMPTY;
  IOAI.rec = id => S.lessons[id] || (S.lessons[id] = Object.assign({}, EMPTY));

  IOAI.STATUS = [['none', 'Not started'], ['learning', 'Learning'], ['understood', 'Understood'], ['revise', 'Needs revision'], ['mastered', 'Mastered']];
  IOAI.statusName = k => (IOAI.STATUS.find(x => x[0] === k) || IOAI.STATUS[0])[1];

  IOAI.logActivity = () => { const t = U.today(); S.activity[t] = (S.activity[t] || 0) + 1; };

  /* Mastered needs a passed hard quiz; a click alone is never enough. */
  IOAI.setStatus = (id, st) => {
    const r = IOAI.rec(id), written = !!IOAI.LESSONS[id];
    if (st === 'mastered' && !(r.q2 && r.q2.passed)) {
      U.toast(written ? 'Mastered unlocks when you pass the hard quiz in stage 8.' : 'Mastered needs a hard quiz. This topic gets one when its lesson is written.');
      return false;
    }
    r.status = st;
    if (st === 'understood' || st === 'mastered') { r.done = Date.now(); if (written) IOAI.srs.ensure(id); }
    if (st === 'revise' && written) IOAI.srs.dueNow(id);
    IOAI.logActivity(); store.save();
    return true;
  };

  IOAI.logAnswer = (qid, ok) => { const r = S.qlog[qid] || (S.qlog[qid] = [0, 0]); r[ok ? 0 : 1]++; };
  IOAI.addMistake = (lesson, qid, chosen) => {
    const m = S.mistakes.find(x => x.qid === qid);
    if (m) { m.count++; m.at = Date.now(); m.resolved = false; m.chosen = chosen; }
    else S.mistakes.unshift({ qid, lesson, chosen, count: 1, at: Date.now(), resolved: false });
  };
})();
