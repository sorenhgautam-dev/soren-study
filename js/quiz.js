/* Quizzes. In the data, the first option of every question is the correct one;
   options are shuffled on screen. A question id (qid) is "lessonId:set:index", set = q1 (simple) or q2 (hard). */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U;
  const Q = IOAI.quiz = { sessions: {} };
  IOAI.act = IOAI.act || {};

  Q.byQid = qid => {
    const p = String(qid).split(':'), L = IOAI.LESSONS[p[0]], a = L && L[p[1]] && L[p[1]][Number(p[2])];
    return a ? { qid, lesson: p[0], set: p[1], text: a[0], opts: a[1], why: a[2] } : null;
  };
  Q.pool = (ids, sets) => {
    const out = [];
    ids.forEach(id => { const L = IOAI.LESSONS[id]; if (L) sets.forEach(s => (L[s] || []).forEach((_, i) => out.push(`${id}:${s}:${i}`))); });
    return out;
  };
  Q.need = (n, hard) => (hard ? n : Math.ceil(n * 0.6));
  Q.order = n => U.shuffle([...Array(n).keys()]);

  /* Option buttons for any question. pick = chosen original index or null. attrs(o) returns data attributes. */
  Q.opts = (q, order, pick, attrs, reveal) => {
    const answered = pick !== null && pick !== undefined;
    const show = answered && reveal !== false;
    return `<div class="opts">${order.map(o => {
      let c = 'opt';
      if (show && o === 0) c += ' right'; else if (show && o === pick) c += ' wrong'; else if (answered && !show && o === pick) c += ' sel';
      const tag = show && o === 0 ? `<em>${U.icon('check', 15)}Correct</em>` : show && o === pick ? `<em>${U.icon('x', 15)}Your answer</em>` : '';
      return `<button class="${c}" ${attrs(o)}${show ? ' disabled' : ''}><span>${U.inline(q.opts[o])}</span>${tag}</button>`;
    }).join('')}</div>`;
  };
  Q.why = (q, pick) => `<p class="why"><strong>${pick === 0 ? 'Right.' : 'Not quite.'}</strong> ${U.inline(q.why)}</p>`;

  Q.get = (id, set) => {
    const key = id + ':' + set;
    if (!Q.sessions[key]) {
      const L = IOAI.LESSONS[id];
      Q.sessions[key] = { id, set, items: (L[set] || []).map((q, i) => ({ i, order: Q.order(q[1].length), pick: null })) };
    }
    return Q.sessions[key];
  };

  Q.block = (id, set) => {
    const s = Q.get(id, set), hard = set === 'q2', n = s.items.length, need = Q.need(n, hard);
    const intro = hard
      ? `<p class="lead">Harder questions that combine ideas. Get all ${n} right to pass and unlock Mastered. Wrong answers go to your mistakes notebook, and you can retry as often as you like.</p>`
      : `<p class="lead">Check the basics. Get at least ${need} of ${n} right to pass. Every answer is explained.</p>`;
    /* One question at a time: answered ones stay visible with their explanation, the next appears after. */
    const cur = s.items.findIndex(x => x.pick === null), finished = cur === -1;
    const dots = `<div class="qdots" role="img" aria-label="${s.items.filter(x => x.pick !== null).length} of ${n} answered">${s.items.map((it, k) => `<i class="${it.pick === null ? (k === cur ? 'cur' : '') : it.pick === 0 ? 'ok' : 'no'}"></i>`).join('')}</div>`;
    const cards = s.items.map((it, k) => {
      if (!finished && k > cur) return '';
      const q = Q.byQid(`${id}:${set}:${it.i}`);
      return `<div class="qcard${k === cur ? ' current' : ''}" data-key="${id}:${set}:${k}"><p class="qnum">Question ${k + 1} of ${n}</p><p class="qtext">${U.inline(q.text)}</p>` +
        Q.opts(q, it.order, it.pick, o => `data-do="quiz-pick" data-id="${id}" data-set="${set}" data-k="${k}" data-o="${o}"`) +
        (it.pick !== null ? Q.why(q, it.pick) : '') + '</div>';
    }).join('');
    const later = !finished && cur < n - 1 ? `<p class="qlater small muted">${U.plural(n - cur - 1, 'more question')} after this one.</p>` : '';
    return intro + dots + cards + later + (finished ? result(s) : '');
  };

  function result(s) {
    const n = s.items.length, right = s.items.filter(x => x.pick === 0).length, hard = s.set === 'q2';
    const passed = right >= Q.need(n, hard), r = IOAI.peek(s.id);
    let msg, btns = `<button class="btn" data-do="quiz-retry" data-id="${s.id}" data-set="${s.set}">Retry with shuffled options</button>`;
    if (passed && hard) {
      msg = 'You have shown you can handle the harder questions. Mastered is now unlocked.';
      if (r.status !== 'mastered') btns = `<button class="btn" data-do="set-status" data-id="${s.id}" data-st="mastered">Mark as Mastered</button>` + btns;
    } else if (passed) {
      msg = 'The basics are in place. Mark the lesson Understood when you can explain it without notes, then try the hard quiz.';
      if (r.status === 'none' || r.status === 'learning') btns = `<button class="btn" data-do="set-status" data-id="${s.id}" data-st="understood">Mark as Understood</button>` + btns;
      btns += `<a class="btn ghost" href="#/lesson/${s.id}/8">Go to the hard quiz</a>`;
    } else {
      msg = `You need ${Q.need(n, hard)} of ${n}. Read the explanations above, look back at the stage they come from, then retry.`;
    }
    const color = passed ? (hard ? 'mint' : 'yellow') : 'coral';
    const label = passed ? (hard ? 'Hard quiz passed' : 'Passed') : 'Not passed yet';
    return `<div class="qresult block ${color}">${IOAI.fx.mascot(passed ? 'cheer' : 'hmm', 104, passed ? 'Neo, cheering' : 'Neo, thinking')}` +
      `<div class="qr-score num"><span data-countup="${right}">${right}</span>/${n}</div><div><p class="qr-label">${label}</p>${passed && hard ? '<p class="stamp">Mastered unlocked</p>' : ''}<p>${msg}</p><div class="row">${btns}</div></div></div>`;
  }

  IOAI.act['quiz-pick'] = el => {
    const id = el.dataset.id, set = el.dataset.set, k = Number(el.dataset.k), o = Number(el.dataset.o);
    const s = Q.get(id, set), it = s.items[k];
    if (!it || it.pick !== null) return;
    it.pick = o;
    const qid = `${id}:${set}:${it.i}`, ok = o === 0;
    IOAI.logAnswer(qid, ok);
    if (!ok) IOAI.addMistake(id, qid, o);
    IOAI.logActivity();
    const last = s.items.every(x => x.pick !== null), hard = set === 'q2';
    const passed = last && s.items.filter(x => x.pick === 0).length >= Q.need(s.items.length, hard);
    if (last) finish(s);
    IOAI.ui.fx = { kind: 'pick', key: `${id}:${set}:${k}`, ok, last, passed, hard };
    IOAI.store.save();
    IOAI.refresh();
  };
  IOAI.act['quiz-retry'] = el => { delete Q.sessions[el.dataset.id + ':' + el.dataset.set]; IOAI.refresh(); };

  function finish(s) {
    const n = s.items.length, right = s.items.filter(x => x.pick === 0).length, hard = s.set === 'q2';
    const passed = right >= Q.need(n, hard), r = IOAI.rec(s.id), prev = r[s.set] || {};
    r[s.set] = { best: Math.max(prev.best || 0, right), last: right, total: n, passed: !!(prev.passed || passed), at: Date.now() };
    if (passed) IOAI.srs.ensure(s.id);
    U.toast(passed ? (hard ? 'Hard quiz passed. Mastered is unlocked.' : 'Simple quiz passed.') : 'Not passed yet. The explanations show where it went wrong.');
  }
})();
