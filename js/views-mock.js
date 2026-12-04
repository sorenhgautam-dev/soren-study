/* Timed mock exams, built from the questions of the written lessons. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan, Q = IOAI.quiz;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.sub = IOAI.sub || {};
  IOAI.ui = IOAI.ui || {};

  const SCOPES = [
    ['r1', 'Round 1 topics'], ['l0', 'Level 0: AI basics'], ['l1', 'Level 1: ML foundations'], ['l2', 'Level 2: maths for AI'],
    ['l3', 'Level 3: deep learning'], ['all', 'Everything written so far'], ['weak', 'My weak topics']
  ];
  const scopeIds = sc => {
    const w = IOAI.WRITTEN;
    if (sc === 'r1') return w.filter(id => IOAI.TOPIC[id].r1);
    if (/^l\d$/.test(sc)) return w.filter(id => IOAI.TOPIC[id].level === Number(sc[1]));
    if (sc === 'weak') { const ids = new Set(P.weak().map(x => x.t.id)); IOAI.store.s.mistakes.forEach(m => { if (!m.resolved) ids.add(m.lesson); }); return w.filter(id => ids.has(id)); }
    return w;
  };
  const scopeName = sc => (SCOPES.find(x => x[0] === sc) || SCOPES.find(x => x[0] === 'all'))[1];
  const run = () => IOAI.store.s.run;

  function setup() {
    const s = IOAI.store.s, cfg = IOAI.ui.mockCfg || { scope: 'r1', n: 15, mins: 20, mix: 'mixed' };
    let h = IOAI.head('Mock exams', 'Timed practice under exam conditions. No feedback until you submit; then every answer is explained and mistakes go to your notebook.') + IOAI.reviseTabs('mock');
    h += `<form class="card" data-sub="mock-start"><div class="form-grid">` +
      `<label class="field wide"><span>What to cover</span><select name="scope">${SCOPES.map(x => `<option value="${x[0]}"${cfg.scope === x[0] ? ' selected' : ''}>${x[1]} (${Q.pool(scopeIds(x[0]), ['q1', 'q2']).length} questions)</option>`).join('')}</select></label>` +
      `<label class="field"><span>Questions</span><select name="n">${[10, 15, 20, 30].map(v => `<option${cfg.n === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>` +
      `<label class="field"><span>Time limit</span><select name="mins">${[10, 15, 20, 30, 45].map(v => `<option value="${v}"${cfg.mins === v ? ' selected' : ''}>${v} minutes</option>`).join('')}</select></label>` +
      `<label class="field wide"><span>Question mix</span><select name="mix"><option value="mixed"${cfg.mix === 'mixed' ? ' selected' : ''}>Simple and hard questions</option><option value="hard"${cfg.mix === 'hard' ? ' selected' : ''}>Hard questions only</option></select></label>` +
      `</div><p class="small muted mt">Topics join the pool as soon as their lessons are written. Round 1 topics in Level 4 are next.</p><div class="row mt"><button class="btn" type="submit">${U.icon('timer', 16)}Start mock exam</button></div></form>`;
    h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Past mock exams</h2></div>` +
      (s.mocks.length ? `<table class="history"><thead><tr><th>Date</th><th>Covered</th><th>Score</th><th>Time used</th><th></th></tr></thead><tbody>${s.mocks.slice().reverse().map(m => `<tr><td>${U.fmt(U.ymd(new Date(m.at)), 'short')}</td><td>${U.esc(scopeName(m.scope))}</td><td class="num">${m.score}/${m.total} (${U.pct(m.score, m.total)}%)</td><td class="num">${U.clock(m.used)}</td><td><a href="#/mock/result/${m.id}">Review</a></td></tr>`).join('')}</tbody></table>`
        : '<p class="empty">No mock exams yet. Aim for at least one a week from January.</p>') + '</section>';
    return h;
  }

  function running() {
    const r = run(), i = r.i, qid = r.qids[i], q = Q.byQid(qid);
    const left = r.limit * 60 - (Date.now() - r.start) / 1000, unanswered = r.qids.filter(x => r.ans[x] == null).length;
    let h = `<div class="mock-bar"><div><p class="small muted">${U.esc(scopeName(r.scope))}</p><p class="timer${left < 60 ? ' low' : ''}" id="mock-timer">${U.clock(left)}</p></div>` +
      `<div class="row">${IOAI.ui.confirmSubmit ? `<span class="small">${unanswered ? U.plural(unanswered, 'question') + ' unanswered. ' : ''}Submit now?</span><button class="btn danger" data-do="mock-submit">Yes, submit</button><button class="btn ghost" data-do="mock-nosubmit">Keep going</button>` : `<button class="btn" data-do="mock-confirm">Submit</button>`}</div></div>`;
    h += `<div class="qnav" aria-label="Questions">${r.qids.map((x, k) => `<button class="${[k === i ? 'cur' : '', r.ans[x] != null ? 'ans' : '', r.flags[x] ? 'flag' : ''].join(' ')}" data-do="mock-go" data-k="${k}" aria-label="Question ${k + 1}${r.ans[x] != null ? ', answered' : ''}${r.flags[x] ? ', flagged' : ''}">${k + 1}</button>`).join('')}</div>`;
    h += `<section class="card"><p class="qnum">Question ${i + 1} of ${r.qids.length}</p><p class="qtext">${U.inline(q.text)}</p>` +
      Q.opts(q, r.orders[qid], r.ans[qid] == null ? null : r.ans[qid], o => `data-do="mock-pick" data-o="${o}"`, false) +
      `<div class="row between mt"><button class="btn ghost sm${r.flags[qid] ? ' on' : ''}" data-do="mock-flag">${U.icon('flag', 15)}${r.flags[qid] ? 'Flagged' : 'Flag for review'}</button>` +
      `<div class="row"><button class="btn ghost" data-do="mock-go" data-k="${i - 1}"${i ? '' : ' disabled'}>${U.icon('left', 16)}Previous</button><button class="btn" data-do="mock-go" data-k="${i + 1}"${i < r.qids.length - 1 ? '' : ' disabled'}>Next ${U.icon('right', 16)}</button></div></div></section>`;
    return h;
  }

  function result(id) {
    const m = IOAI.store.s.mocks.find(x => x.id === id);
    if (!m) return IOAI.head('Mock exam') + IOAI.reviseTabs('mock') + '<p class="card">That result no longer exists. <a href="#/mock">Back to mock exams</a></p>';
    const pct = U.pct(m.score, m.total), color = pct >= 80 ? 'mint' : pct >= 60 ? 'yellow' : 'coral';
    const label = pct >= 80 ? 'Strong pass' : pct >= 60 ? 'Pass' : 'Keep practising';
    const by = {};
    m.qids.forEach(qid => { const L = qid.split(':')[0], g = IOAI.TOPIC[L] ? `Level ${IOAI.TOPIC[L].level}: ${IOAI.TOPIC[L].group}` : 'Other'; by[g] = by[g] || [0, 0]; by[g][1]++; if (m.ans[qid] === 0) by[g][0]++; });
    let h = IOAI.head('Mock exam results', `${scopeName(m.scope)}, ${U.fmt(U.ymd(new Date(m.at)))}`) + IOAI.reviseTabs('mock');
    h += `<section class="block ${color} result-hero"><p class="pct num">${pct}%</p><div><p class="k-title">${label}</p><p style="margin-top:8px">${m.score} of ${m.total} correct in ${U.clock(m.used)}${m.auto ? ', submitted when time ran out' : ''}. ${m.total - m.score ? `The ${U.plural(m.total - m.score, 'wrong answer')} ${m.total - m.score === 1 ? 'is' : 'are'} now in your mistakes notebook.` : 'Nothing to add to the notebook.'}</p>` +
      `<div class="row mt"><a class="btn" href="#/mock">New mock exam</a>${m.total - m.score ? '<a class="btn ghost" href="#/mistakes">Review mistakes</a>' : ''}</div></div></section>`;
    h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Section performance</h2></div>${Object.keys(by).map(g => `<div class="perf"><span>${U.esc(g)}</span>${U.bar(U.pct(by[g][0], by[g][1]))}<span class="num">${U.pct(by[g][0], by[g][1])}%</span></div>`).join('')}</section>`;
    h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Every question</h2></div>${m.qids.map((qid, k) => {
      const q = Q.byQid(qid); if (!q) return '';
      const a = m.ans[qid];
      return `<div class="review-q"><p class="qnum">Question ${k + 1}, <a href="#/lesson/${q.lesson}">${U.esc(IOAI.TOPIC[q.lesson].title)}</a></p><p class="qtext">${U.inline(q.text)}</p>` +
        `<p class="ans-line"><b>Your answer</b><span class="${a === 0 ? 'ans-good' : 'ans-bad'}">${a == null ? 'No answer' : U.inline(q.opts[a])}</span></p>` +
        (a === 0 ? '' : `<p class="ans-line"><b>Correct answer</b><span class="ans-good">${U.inline(q.opts[0])}</span></p>`) + `<p class="why">${U.inline(q.why)}</p></div>`;
    }).join('')}</section>`;
    return h;
  }

  IOAI.views.mock = {
    nav: 'revision',
    title: 'Mock exams',
    render(a, b) {
      if (a === 'result') return result(b);
      if (run()) return running();
      return setup();
    }
  };

  IOAI.sub['mock-start'] = f => {
    const cfg = { scope: f.scope.value, n: Number(f.n.value), mins: Number(f.mins.value), mix: f.mix.value };
    IOAI.ui.mockCfg = cfg;
    const pool = U.shuffle(Q.pool(scopeIds(cfg.scope), cfg.mix === 'hard' ? ['q2'] : ['q1', 'q2']));
    if (!pool.length) { U.toast(cfg.scope === 'weak' ? 'No weak topics yet. Pick another scope.' : 'No questions in this scope yet.'); return; }
    const qids = pool.slice(0, cfg.n), orders = {};
    qids.forEach(qid => { orders[qid] = Q.order(Q.byQid(qid).opts.length); });
    IOAI.store.s.run = { id: U.uid(), scope: cfg.scope, qids, orders, ans: {}, flags: {}, i: 0, start: Date.now(), limit: cfg.mins };
    IOAI.ui.confirmSubmit = false;
    IOAI.store.save();
    if (qids.length < cfg.n) U.toast(`Only ${qids.length} questions in this scope, so the exam has ${qids.length}.`);
    IOAI.go('mock');
  };
  IOAI.act['mock-pick'] = el => { const r = run(); if (!r) return; r.ans[r.qids[r.i]] = Number(el.dataset.o); IOAI.store.save(); IOAI.refresh(); };
  IOAI.act['mock-go'] = el => { const r = run(), k = Number(el.dataset.k); if (!r || k < 0 || k >= r.qids.length) return; r.i = k; IOAI.store.save(); IOAI.refresh(); };
  IOAI.act['mock-flag'] = el => { const r = run(), q = r.qids[r.i]; r.flags[q] = !r.flags[q]; IOAI.store.save(); IOAI.refresh(); };
  IOAI.act['mock-confirm'] = () => { IOAI.ui.confirmSubmit = true; IOAI.refresh(); };
  IOAI.act['mock-nosubmit'] = () => { IOAI.ui.confirmSubmit = false; IOAI.refresh(); };
  IOAI.act['mock-submit'] = () => submit(false);

  function submit(auto) {
    const s = IOAI.store.s, r = s.run; if (!r) return;
    let score = 0;
    r.qids.forEach(qid => {
      const a = r.ans[qid], ok = a === 0, lesson = qid.split(':')[0];
      if (ok) score++;
      if (a != null) IOAI.logAnswer(qid, ok);
      if (!ok) IOAI.addMistake(lesson, qid, a == null ? -1 : a);
    });
    const used = Math.min(r.limit * 60, (Date.now() - r.start) / 1000);
    const m = { id: r.id, at: Date.now(), scope: r.scope, qids: r.qids, ans: r.ans, score, total: r.qids.length, used, auto };
    s.mocks.push(m); s.run = null; IOAI.ui.confirmSubmit = false;
    IOAI.logActivity(); IOAI.store.save();
    IOAI.go('mock/result/' + m.id);
  }

  /* Called every second by the app clock. */
  IOAI.mockTick = () => {
    const r = run(); if (!r) return;
    const left = r.limit * 60 - (Date.now() - r.start) / 1000;
    const el = document.getElementById('mock-timer');
    if (el) { el.textContent = U.clock(left); el.classList.toggle('low', left < 60); }
    if (left <= 0) { U.toast('Time is up. Your answers were submitted.'); submit(true); }
  };
})();
