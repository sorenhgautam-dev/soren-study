/* Revision, mistakes notebook and formula sheet. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan, Q = IOAI.quiz;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {}; IOAI.inp = IOAI.inp || {};
  IOAI.ui = IOAI.ui || {};
  const title = id => (IOAI.TOPIC[id] ? IOAI.TOPIC[id].title : id);

  /* ---------- revision ---------- */
  function session() {
    const R = IOAI.ui.rev;
    if (!R || !R.queue.length) return IOAI.head('Revision session') + IOAI.reviseTabs('revision') + `<section class="card"><p class="empty">Nothing is due right now. <a href="#/revision">Back to revision</a></p></section>`;
    if (R.i >= R.queue.length) {
      return IOAI.head('Revision session') + IOAI.reviseTabs('revision') + `<section class="block mint recall"><h2 class="k-title">Session complete</h2><p style="margin-top:8px">You revised ${U.plural(R.queue.length, 'lesson')}. Each one now has its next date, based on how well you remembered it.</p><div class="row mt"><a class="btn" href="#/revision">Back to revision</a><a class="btn ghost" href="#/">Home</a></div></section>`;
    }
    const id = R.queue[R.i], L = IOAI.LESSONS[id], c = IOAI.store.s.srs[id];
    let h = IOAI.head('Revision session', `Lesson ${R.i + 1} of ${R.queue.length}. Recall first, then check.`) + IOAI.reviseTabs('revision');
    h += `<section class="card recall"><h2 class="h-lesson" style="font-size:38px">${U.esc(title(id))}</h2>` +
      `<p class="muted" style="margin-top:8px">Before you reveal anything: say or write the key ideas, the formulas and what each symbol means. Then check yourself honestly.</p>`;
    if (!R.show) {
      h += `<div class="row mt"><button class="btn" data-do="rev-show">Show notes and a practice question</button><a class="btn ghost" href="#/lesson/${id}">Open the full lesson</a></div></section>`;
      return h;
    }
    h += `<h3 class="h-mini">Write this down</h3><ul>${L.notes.map(x => `<li>${U.inline(x)}</li>`).join('')}</ul>`;
    if (L.m && L.m.f) h += L.m.f.map(f => IOAI.formulaCard(f, true)).join('');
    const q = Q.byQid(R.qid);
    if (q) {
      h += `<h3 class="h-mini">Practice question</h3><p class="qtext">${U.inline(q.text)}</p>` +
        Q.opts(q, R.order, R.pick, o => `data-do="rev-pick" data-o="${o}"`) + (R.pick !== null ? Q.why(q, R.pick) : '');
    }
    const lab = ['Again', 'Hard', 'Good', 'Easy'], help = ['I could not recall it', 'I recalled it with effort', 'I recalled it well', 'It was effortless'];
    h += `<h3 class="h-mini">How well did you remember it?</h3><div class="rate">${lab.map((x, q2) => { const n = IOAI.srs.next(c || { int: 0, ease: 2.5, reps: 0 }, q2).int; return `<button data-do="rev-rate" data-q="${q2}"><b>${x}</b><small>${help[q2]}. Next in ${U.plural(n, 'day')}.</small></button>`; }).join('')}</div></section>`;
    return h;
  }
  function pickQ(id) {
    const pool = Q.pool([id], ['q1', 'q2']); const qid = pool[Math.floor(Math.random() * pool.length)];
    const q = Q.byQid(qid);
    return { qid, order: Q.order(q ? q.opts.length : 0), pick: null };
  }
  /* The Revise section: one row of tabs at the top of each of its four pages. */
  IOAI.reviseTabs = cur => {
    const due = IOAI.srs.dueOn(U.today()).length, open = IOAI.store.s.mistakes.filter(m => !m.resolved).length;
    const tab = (id, label, n) => `<a href="#/${id}" class="${cur === id ? 'on' : ''}"${cur === id ? ' aria-current="page"' : ''}>${label}${n ? `<span class="subnav-n num">${n}</span>` : ''}</a>`;
    return `<nav class="subnav no-print" aria-label="Revise">${tab('revision', 'Revision', due)}${tab('mistakes', 'Mistakes', open)}${tab('formulas', 'Formulas')}${tab('r1sheet', 'Round 1 sheet')}${tab('mock', 'Mock exams')}${tab('play', 'Play')}</nav>`;
  };

  /* ---------- Round 1 quick-revision sheet: every subtopic at a glance, for the last days ---------- */
  IOAI.views.r1sheet = {
    title: 'Round 1 sheet',
    nav: 'revision',
    render() {
      let h = IOAI.head('Round 1 quick revision', 'Every Round 1 subtopic at a glance, for fast recall in the last days. Learn each one from its lesson first.') + IOAI.reviseTabs('r1sheet') +
        `<div class="row between no-print"><p class="small muted">${U.esc(IOAI.R1_NOTE)}</p><button class="btn ghost sm" data-do="print">${U.icon('print', 16)}Print</button></div>`;
      IOAI.ROUND1.forEach(([name, items]) => {
        h += `<section class="card mt r1-sheet"><h2 class="h-card">${U.esc(name)}</h2><div class="r1-cols">`;
        items.forEach(([label, id]) => {
          const g = (IOAI.R1_GUIDE || {})[id]; if (!g || !IOAI.TOPIC[id]) return;
          h += `<div class="r1-item"><h3><a href="#/lesson/${id}">${U.esc(label)}</a></h3><ul>${g.recall.map(x => `<li>${U.esc(x)}</li>`).join('')}</ul></div>`;
        });
        h += `</div></section>`;
      });
      return h;
    }
  };

  IOAI.views.revision = {
    nav: 'revision',
    title: 'Revision',
    render(arg) {
      if (arg === 'session') return session();
      const s = IOAI.store.s, t = U.today(), due = IOAI.srs.dueOn(t);
      const week = Object.keys(s.srs).filter(id => IOAI.LESSONS[id] && s.srs[id].due > t && s.srs[id].due <= U.addDays(t, 7));
      const upcoming = Object.keys(s.srs).filter(id => IOAI.LESSONS[id] && s.srs[id].due > t).sort((a, b) => (s.srs[a].due < s.srs[b].due ? -1 : 1)).slice(0, 12);
      let h = IOAI.head('Revision', 'Spaced repetition: each lesson comes back just before you would forget it, and the gaps grow as you remember it better.') + IOAI.reviseTabs('revision');
      h += `<div class="stats"><section class="card stat-card"><p class="big num">${due.length}</p><p class="muted">due now</p></section><section class="card stat-card"><p class="big num">${week.length}</p><p class="muted">due in the next 7 days</p></section><section class="card stat-card"><p class="big num">${Object.keys(s.srs).length}</p><p class="muted">lessons in rotation</p></section></div>`;
      h += `<div class="grid g2 mt"><section class="card"><div class="card-head"><h2 class="h-card">Due now</h2></div>` +
        (due.length ? `<ul class="list">${due.map(id => `<li><a class="li-row" href="#/lesson/${id}"><span class="sdot s-${IOAI.peek(id).status}"></span><span class="li-main"><span class="li-title">${U.esc(title(id))}</span><span class="li-sub">${s.srs[id].last ? 'Last revised ' + U.fmt(s.srs[id].last, 'short') : 'First revision'}</span></span></a></li>`).join('')}</ul><div class="row mt"><button class="btn" data-do="rev-start">Start revision session</button></div>`
          : '<p class="empty">Nothing due. Pass a lesson’s simple quiz or mark it Understood and it joins the rotation.</p>') + '</section>';
      h += `<section class="card"><div class="card-head"><h2 class="h-card">Coming up</h2></div>` +
        (upcoming.length ? `<ul class="list">${upcoming.map(id => `<li class="li-row"><span class="li-main"><span class="li-title">${U.esc(title(id))}</span><span class="li-sub">${U.fmt(s.srs[id].due, 'day')}</span></span></li>`).join('')}</ul>` : '<p class="empty">No upcoming revisions yet.</p>') + '</section></div>';
      const notIn = IOAI.WRITTEN.filter(id => !s.srs[id]);
      h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Add a lesson to revision</h2></div><div class="row"><label class="sr" for="rev-add">Lesson</label><select class="input" id="rev-add">${notIn.map(id => `<option value="${id}">Level ${IOAI.TOPIC[id].level}: ${U.esc(title(id))}</option>`).join('')}</select><button class="btn" data-do="rev-add"${notIn.length ? '' : ' disabled'}>Schedule for tomorrow</button></div></section>`;
      const weak = P.weak().slice(0, 8);
      h += `<div class="grid g2 mt"><section class="card"><div class="card-head"><h2 class="h-card">Weak topics</h2><a href="#/mistakes">Mistakes</a></div>` +
        (weak.length ? `<ul class="list">${weak.map(w => `<li><a class="li-row" href="#/lesson/${w.t.id}"><span class="sdot s-revise"></span><span class="li-main"><span class="li-title">${U.esc(w.t.title)}</span><span class="li-sub">${U.esc(w.why)}</span></span></a></li>`).join('')}</ul>` : '<p class="empty">No weak topics yet.</p>') + '</section>';
      const hist = IOAI.WRITTEN.map(id => ({ id, a: P.accuracy(id) })).filter(x => x.a.n).sort((a, b) => a.a.acc - b.a.acc);
      h += `<section class="card"><div class="card-head"><h2 class="h-card">Practice-question history</h2></div>` +
        (hist.length ? `<table class="history"><thead><tr><th>Lesson</th><th>Answers</th><th>Right</th></tr></thead><tbody>${hist.slice(0, 12).map(x => `<tr><td><a href="#/lesson/${x.id}">${U.esc(title(x.id))}</a></td><td class="num">${x.a.n}</td><td class="num">${Math.round(100 * x.a.acc)}%</td></tr>`).join('')}</tbody></table>` : '<p class="empty">Answer quiz questions and your history appears here, weakest first.</p>') + '</section></div>';
      const done = IOAI.TOPICS.filter(x => P.isDone(x.id));
      h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Completed lessons</h2><a href="#/formulas/terms">Terminology</a></div>` +
        (done.length ? `<ul class="list">${done.map(x => `<li><a class="li-row" href="#/lesson/${x.id}"><span class="sdot s-${IOAI.peek(x.id).status}"></span><span class="li-main"><span class="li-title">${U.esc(x.title)}</span><span class="li-sub">${IOAI.statusName(IOAI.peek(x.id).status)}</span></span></a></li>`).join('')}</ul>` : '<p class="empty">Nothing completed yet.</p>') + '</section>';
      return h;
    }
  };
  IOAI.act['rev-start'] = () => { const q = IOAI.srs.dueOn(U.today()); IOAI.ui.rev = Object.assign({ queue: q, i: 0, show: false }, q.length ? pickQ(q[0]) : {}); IOAI.go('revision/session'); };
  IOAI.act['rev-show'] = () => { IOAI.ui.rev.show = true; IOAI.refresh(); };
  IOAI.act['rev-pick'] = el => {
    const R = IOAI.ui.rev; if (R.pick !== null) return;
    R.pick = Number(el.dataset.o); const q = Q.byQid(R.qid), ok = R.pick === 0;
    IOAI.logAnswer(R.qid, ok); if (!ok) IOAI.addMistake(q.lesson, R.qid, R.pick);
    IOAI.store.save(); IOAI.refresh();
  };
  IOAI.act['rev-rate'] = el => {
    const R = IOAI.ui.rev, id = R.queue[R.i];
    IOAI.srs.rate(id, Number(el.dataset.q));
    R.i++; R.show = false;
    if (R.i < R.queue.length) Object.assign(R, pickQ(R.queue[R.i]));
    IOAI.refresh(); window.scrollTo(0, 0);
  };
  IOAI.act['rev-add'] = () => {
    const sel = document.getElementById('rev-add'); if (!sel || !sel.value) return;
    IOAI.srs.ensure(sel.value); IOAI.store.save(); U.toast('Scheduled for tomorrow.'); IOAI.refresh();
  };
  /* Opening the session URL directly starts a session. */
  const origRender = IOAI.views.revision.render;
  IOAI.views.revision.render = arg => {
    if (arg === 'session' && (!IOAI.ui.rev || (IOAI.ui.rev.i >= IOAI.ui.rev.queue.length && IOAI.srs.dueOn(U.today()).length))) { const q = IOAI.srs.dueOn(U.today()); IOAI.ui.rev = Object.assign({ queue: q, i: 0, show: false }, q.length ? pickQ(q[0]) : {}); }
    return origRender(arg);
  };

  /* ---------- mistakes ---------- */
  const mf = () => (IOAI.ui.mf = Object.assign({ tab: 'open', level: 'all', q: '' }, IOAI.ui.mf || {}));
  function mistakeCards() {
    const f = mf(), s = IOAI.store.s;
    const list = s.mistakes.filter(m => {
      const q = Q.byQid(m.qid); if (!q) return false;
      if (f.tab === 'open' && m.resolved) return false;
      if (f.tab === 'done' && !m.resolved) return false;
      if (f.level !== 'all' && String(IOAI.TOPIC[m.lesson].level) !== f.level) return false;
      if (f.q && !(q.text + ' ' + title(m.lesson)).toLowerCase().includes(f.q.toLowerCase())) return false;
      return true;
    });
    if (!list.length) return `<p class="empty">${s.mistakes.length ? 'No mistakes match.' : 'No mistakes yet. Every wrong quiz, revision or mock answer is saved here with its explanation.'}</p>`;
    return list.map(m => {
      const q = Q.byQid(m.qid), retry = IOAI.ui.retry && IOAI.ui.retry.qid === m.qid ? IOAI.ui.retry : null;
      let h = `<article class="card mistake"><p class="small muted"><a href="#/lesson/${m.lesson}">${U.esc(title(m.lesson))}</a>, ${m.qid.includes(':q2:') ? 'hard quiz' : 'simple quiz'}. Wrong ${U.plural(m.count, 'time')}, last on ${U.fmt(U.ymd(new Date(m.at)), 'short')}${m.resolved ? '. Resolved.' : '.'}</p><p class="qtext">${U.inline(q.text)}</p>`;
      if (retry) {
        h += Q.opts(q, retry.order, retry.pick, o => `data-do="mis-pick" data-qid="${m.qid}" data-o="${o}"`) + (retry.pick !== null ? Q.why(q, retry.pick) : '');
      } else {
        h += `<p class="ans-line"><b>You answered</b><span class="ans-bad">${m.chosen < 0 ? 'No answer given' : U.inline(q.opts[m.chosen] || '')}</span></p><p class="ans-line"><b>Correct answer</b><span class="ans-good">${U.inline(q.opts[0])}</span></p><p class="why">${U.inline(q.why)}</p>`;
      }
      h += `<div class="row mt">${retry ? '' : `<button class="btn sm" data-do="mis-retry" data-qid="${m.qid}">Try again</button>`}` +
        `<button class="btn ghost sm" data-do="mis-resolve" data-qid="${m.qid}">${m.resolved ? 'Reopen' : 'Mark resolved'}</button>` +
        `<button class="btn ghost sm" data-do="mis-del" data-qid="${m.qid}">${U.icon('trash', 15)}Delete</button></div></article>`;
      return h;
    }).join('');
  }
  IOAI.views.mistakes = {
    nav: 'revision',
    title: 'Mistakes notebook',
    render() {
      const f = mf(), s = IOAI.store.s, open = s.mistakes.filter(m => !m.resolved).length;
      return IOAI.head('Mistakes notebook', 'Every wrong answer, with the right one and why. Try each again until you get it right without looking.') + IOAI.reviseTabs('mistakes') +
        `<div class="row between"><div class="tabs" role="tablist">${[['open', `Unresolved (${open})`], ['done', `Resolved (${s.mistakes.length - open})`], ['all', `All (${s.mistakes.length})`]].map(x => `<button class="tab${f.tab === x[0] ? ' on' : ''}" role="tab" aria-selected="${f.tab === x[0]}" data-do="mis-tab" data-tab="${x[0]}">${x[1]}</button>`).join('')}</div>` +
        `<div class="row"><select class="input" data-ch="mis-level" aria-label="Level">${[['all', 'All levels']].concat(IOAI.LEVELS.map(l => [String(l.n), 'Level ' + l.n])).map(o => `<option value="${o[0]}"${f.level === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>` +
        `<input class="input" type="search" placeholder="Search mistakes" data-in="mis-q" value="${U.esc(f.q)}" aria-label="Search mistakes"></div></div>` +
        `<div id="mis-list">${mistakeCards()}</div>`;
    }
  };
  const relistM = () => { const el = document.getElementById('mis-list'); if (el) el.innerHTML = mistakeCards(); };
  IOAI.act['mis-tab'] = el => { mf().tab = el.dataset.tab; IOAI.refresh(); };
  IOAI.chg['mis-level'] = el => { mf().level = el.value; relistM(); };
  IOAI.inp['mis-q'] = el => { mf().q = el.value; relistM(); };
  IOAI.act['mis-retry'] = el => { const q = Q.byQid(el.dataset.qid); IOAI.ui.retry = { qid: el.dataset.qid, order: Q.order(q.opts.length), pick: null }; relistM(); };
  IOAI.act['mis-pick'] = el => {
    const r = IOAI.ui.retry; if (!r || r.pick !== null) return;
    r.pick = Number(el.dataset.o);
    const m = IOAI.store.s.mistakes.find(x => x.qid === r.qid), ok = r.pick === 0;
    IOAI.logAnswer(r.qid, ok);
    if (m) { if (ok) m.resolved = true; else { m.count++; m.chosen = r.pick; m.at = Date.now(); } }
    IOAI.store.save(); U.toast(ok ? 'Right. Marked as resolved.' : 'Still not right. Read the explanation and try again later.');
    IOAI.refresh();
  };
  IOAI.act['mis-resolve'] = el => { const m = IOAI.store.s.mistakes.find(x => x.qid === el.dataset.qid); if (m) { m.resolved = !m.resolved; IOAI.store.save(); IOAI.refresh(); } };
  IOAI.act['mis-del'] = el => { const s = IOAI.store.s; s.mistakes = s.mistakes.filter(x => x.qid !== el.dataset.qid); IOAI.store.save(); U.toast('Deleted from the notebook.'); IOAI.refresh(); };

  /* ---------- formula sheet and terminology ---------- */
  function sheet(tab, q) {
    q = (q || '').toLowerCase();
    let h = '';
    IOAI.LEVELS.forEach(L => {
      const items = [];
      IOAI.TOPICS.filter(t => t.level === L.n && IOAI.LESSONS[t.id]).forEach(t => {
        const X = IOAI.LESSONS[t.id];
        if (tab === 'terms') (X.terms || []).forEach(x => { if (!q || (x[0] + ' ' + x[1]).toLowerCase().includes(q)) items.push(`<div class="card"><h3 class="h-card" style="font-size:20px">${U.esc(x[0])}</h3><p style="margin-top:4px">${U.inline(x[1])}</p><p class="small muted" style="margin-top:6px">From <a href="#/lesson/${t.id}">${U.esc(t.title)}</a></p></div>`); });
        else ((X.m && X.m.f) || []).forEach(f => { const hay = (f[0] + ' ' + (f[2] || '') + ' ' + t.title + ' ' + f[1].map(s => s.join(' ')).join(' ')).toLowerCase(); if (!q || hay.includes(q)) items.push(IOAI.formulaCard(f).replace('</figure>', `<p class="fsrc">From <a href="#/lesson/${t.id}">${U.esc(t.title)}</a></p></figure>`)); });
      });
      if (items.length) h += `<section class="fgroup"><h2>Level ${L.n}: ${U.esc(L.name)}</h2><div class="fgrid">${items.join('')}</div></section>`;
    });
    return h || `<p class="empty mt">${q ? 'Nothing matches.' : 'Nothing here yet.'}</p>`;
  }
  IOAI.views.formulas = {
    nav: 'revision',
    title: 'Formula sheet',
    render(tab) {
      tab = tab === 'terms' ? 'terms' : 'formulas';
      const q = IOAI.ui.fq || '';
      return IOAI.head(tab === 'terms' ? 'Terminology' : 'Formula sheet', 'Every formula from the written lessons with each symbol explained, plus the key terms. Print it for revision.') + IOAI.reviseTabs('formulas') +
        `<div class="row between no-print"><div class="tabs"><a class="tab${tab === 'formulas' ? ' on' : ''}" href="#/formulas">Formulas</a><a class="tab${tab === 'terms' ? ' on' : ''}" href="#/formulas/terms">Terms</a></div>` +
        `<div class="row"><input class="input" type="search" placeholder="Search" data-in="f-q" value="${U.esc(q)}" aria-label="Search the sheet"><button class="btn ghost sm" data-do="print">${U.icon('print', 16)}Print</button></div></div>` +
        `<div id="f-list">${sheet(tab, q)}</div>`;
    }
  };
  IOAI.inp['f-q'] = el => { IOAI.ui.fq = el.value; const tab = location.hash.includes('terms') ? 'terms' : 'formulas'; document.getElementById('f-list').innerHTML = sheet(tab, el.value); };
  IOAI.act.print = () => window.print();
})();
