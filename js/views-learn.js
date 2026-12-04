/* Curriculum list and lesson pages. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {}; IOAI.inp = IOAI.inp || {};
  IOAI.ui = IOAI.ui || {};
  const LV_COLORS = ['yellow', 'mint', 'sky', 'coral', 'yellow', 'cream', 'cream', 'sky'];

  /* ---------- curriculum ---------- */
  const filt = () => (IOAI.ui.cur = Object.assign({ q: '', level: 'all', pri: 'all', status: 'all', cat: 'all', r1: false }, IOAI.ui.cur || {}));
  const active = f => f.q || f.level !== 'all' || f.pri !== 'all' || f.status !== 'all' || f.cat !== 'all' || f.r1;
  const match = (t, f) => {
    if (f.level !== 'all' && String(t.level) !== f.level) return false;
    if (f.pri !== 'all' && t.pri !== f.pri) return false;
    if (f.status !== 'all' && IOAI.peek(t.id).status !== f.status) return false;
    if (f.cat !== 'all' && t.cat !== f.cat) return false;
    if (f.r1 && !t.r1) return false;
    if (f.q) { const hay = (t.title + ' ' + t.covers + ' ' + t.syl + ' ' + t.group).toLowerCase(); if (!f.q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w))) return false; }
    return true;
  };
  function curList() {
    const f = filt(), on = active(f), nw = P.nextWritten(), here = nw ? nw.level : null;
    if (!IOAI.ui.openLv) IOAI.ui.openLv = new Set([nw ? nw.level : 0]);
    let html = '', total = 0;
    IOAI.LEVELS.forEach(L => {
      const all = IOAI.TOPICS.filter(t => t.level === L.n), ts = all.filter(t => match(t, f));
      if (on && !ts.length) return;
      total += ts.length;
      const written = all.filter(t => IOAI.LESSONS[t.id]).length, done = P.countDone(all);
      const open = on || IOAI.ui.openLv.has(L.n);
      let body = '', grp = '';
      ts.forEach(t => {
        if (t.group !== grp) { grp = t.group; body += `<h3 class="grp">${U.esc(grp)}</h3>`; }
        const r = IOAI.peek(t.id), isNext = nw && nw.id === t.id;
        body += `<a class="trow${isNext ? ' next' : ''}" href="#/lesson/${t.id}"><span class="sdot s-${r.status}" title="${IOAI.statusName(r.status)}"></span>` +
          `<span><span class="tname">${U.esc(t.title)}${isNext ? ' <span class="pill nextpill">Next up</span>' : ''}</span>${t.covers ? `<span class="tcov">${U.esc(t.covers)}</span>` : ''}</span>` +
          `<span class="slot"><span class="pill pri-${t.pri}">${IOAI.PRI[t.pri]}</span></span>` +
          `<span class="slot hide-sm">${t.r1 ? '<span class="pill r1">Round 1</span>' : ''}${IOAI.LESSONS[t.id] ? '' : '<span class="pill plain">Not written</span>'}</span>` +
          `<span class="tmin">${t.mins} min</span></a>`;
      });
      const lp = P.levelProgress(L.n);
      html += `<details class="level${L.n === here ? ' here' : ''}${lp >= 100 ? ' lv-done' : ''}" data-lv="${L.n}"${open ? ' open' : ''}><summary>` +
        `<span class="lv-n ${LV_COLORS[L.n]}">${L.n}</span><span><span class="lv-name">${U.esc(L.name)}</span>${L.n === here ? '<span class="pill herepill">You are here</span>' : ''}<span class="lv-meta">${U.esc(L.blurb)} ${written ? `${written} lessons written.` : 'Outline: lessons come in a later phase.'}</span></span>` +
        `<span class="lv-prog">${done} of ${all.length} understood${U.bar(P.levelProgress(L.n))}</span><span class="chev">${U.icon('right', 18)}</span></summary>` +
        `<div class="level-body">${body || '<p class="empty">No topics match.</p>'}</div></details>`;
    });
    return (on ? `<p class="small muted mt">${U.plural(total, 'topic')} match. <button class="link" data-do="cur-clear">Clear filters</button></p>` : '') + (html || '<p class="empty mt">No topics match these filters.</p>');
  }
  const sel = (name, label, opts, val) => `<label class="field"><span>${label}</span><select data-ch="cur-f" name="${name}">${opts.map(o => `<option value="${o[0]}"${String(val) === String(o[0]) ? ' selected' : ''}>${U.esc(o[1])}</option>`).join('')}</select></label>`;

  IOAI.views.curriculum = {
    title: 'Lessons',
    render() {
      const f = filt(), written = IOAI.WRITTEN.length, outline = IOAI.TOPICS.length - written;
      return IOAI.head('Lessons', `${written} topics have full lessons and ${outline} are still outlines. Every topic carries its priority and its official IOAI 2026 category.`) + IOAI.lessonTabs('curriculum') +
        `<section class="card"><div class="filters"><label class="field fsearch-wrap"><span>Search</span><span class="fsearch">${U.icon('search', 16)}<input type="search" data-in="cur-q" value="${U.esc(f.q)}" placeholder="For example: gradient, PCA, overfitting" aria-label="Search topics"></span></label>` +
        sel('level', 'Level', [['all', 'All levels']].concat(IOAI.LEVELS.map(l => [String(l.n), `${l.n}: ${l.short}`])), f.level) +
        sel('pri', 'Priority', [['all', 'All priorities'], ['E', 'Essential'], ['I', 'Important'], ['O', 'Optional']], f.pri) +
        sel('status', 'Status', [['all', 'Any status']].concat(IOAI.STATUS), f.status) +
        sel('cat', 'Official category', [['all', 'All categories'], ['Theory', 'Theory'], ['Practice', 'Practice'], ['Both', 'Both'], ['Supporting', 'Supporting topic']], f.cat) +
        `<label class="chk" style="padding-bottom:9px"><input type="checkbox" class="tick" data-ch="cur-f" name="r1"${f.r1 ? ' checked' : ''}> Round 1 only</label></div>` +
        `<details class="legend-d"><summary>What do the tags mean?</summary><p class="legend"><span class="pill pri-E">Essential</span> in your national Round 1 syllabus, or needed to understand a Round 1 topic. <span class="pill pri-I">Important</span> in the official IOAI 2026 syllabus but not in Round 1, or maths behind such a topic. <span class="pill pri-O">Optional</span> not in the 2026 syllabus. Categories come from the official syllabus: Theory, Practice or Both. A supporting topic is a prerequisite or heading rather than a syllabus line.</p>` +
        `<p class="legend"><span class="sdot s-none"></span> not started <span class="sdot s-learning"></span> learning <span class="sdot s-understood"></span> understood <span class="sdot s-revise"></span> needs revision <span class="sdot s-mastered"></span> mastered</p></details></section>` +
        `<div id="cur-list">${curList()}</div>`;
    }
  };
  /* Lessons can be browsed by level, or as the national Round 1 course in the syllabus's own order. */
  IOAI.lessonTabs = cur => {
    const tab = (id, label) => `<a href="#/${id}" class="${cur === id ? 'on' : ''}"${cur === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<nav class="subnav no-print" aria-label="Lessons">${tab('curriculum', 'By level')}${tab('round1', 'Round 1 course')}</nav>`;
  };

  /* ---------- Round 1 course: the national Round 1 syllabus, topic by topic ---------- */
  const r1Items = () => IOAI.ROUND1.flatMap(([, items]) => items.map(([label, id]) => ({ label, id, t: IOAI.TOPIC[id] }))).filter(x => x.t);
  const isDone = id => ['understood', 'mastered'].includes(IOAI.peek(id).status);
  IOAI.views.round1 = {
    title: 'Round 1 course',
    nav: 'curriculum',
    render() {
      const all = r1Items(), done = all.filter(x => isDone(x.id)).length, next = all.find(x => !isDone(x.id));
      const pct = all.length ? Math.round(done / all.length * 100) : 0;
      let h = IOAI.head('Lessons', `The national Round 1 syllabus, in its own order: ${all.length} subtopics in ${IOAI.ROUND1.length} topics, each with a full lesson.`) + IOAI.lessonTabs('round1');
      h += `<section class="block yellow r1-intro"><div><h2 class="k-title">Round 1 course</h2><p style="margin-top:8px">${U.esc(IOAI.R1_NOTE)} Each subtopic below says what the syllabus asks you to know, and opens its lesson.</p>` +
        `<div class="row mt">${next ? `<a class="btn" href="#/lesson/${next.id}">${U.icon('right', 16)}Continue: ${U.esc(next.label)}</a>` : ''}` +
        `<button class="btn ghost" data-do="mock-r1">Round 1 mock exam</button><a class="btn ghost" href="#/r1sheet">Quick-revision sheet</a></div></div>` +
        `<div class="r1-score"><span class="num">${done}</span><span>of ${all.length} understood</span>${U.bar(pct)}</div></section>`;
      IOAI.ROUND1.forEach(([name, items]) => {
        const ids = items.map(x => x[1]).filter(id => IOAI.TOPIC[id]), d = ids.filter(isDone).length;
        h += `<section class="card mt r1-topic"><div class="card-head"><h2 class="h-card">${U.esc(name)}</h2><span class="muted small num">${d} of ${ids.length} understood</span></div><ol class="r1-list">`;
        items.forEach(([label, id]) => {
          const t = IOAI.TOPIC[id]; if (!t) return;
          const r = IOAI.peek(id), g = (IOAI.R1_GUIDE || {})[id], isNext = next && next.id === id;
          h += `<li><a class="trow r1-row${isNext ? ' next' : ''}" href="#/lesson/${id}"><span class="sdot s-${r.status}" title="${IOAI.statusName(r.status)}"></span>` +
            `<span><span class="tname">${U.esc(label)}${isNext ? ' <span class="pill nextpill">Next up</span>' : ''}</span>${g ? `<span class="tcov">${U.esc(g.need)}</span>` : ''}</span>` +
            `<span class="slot">${IOAI.LESSONS[id] ? '' : '<span class="pill plain">Not written</span>'}</span><span class="tmin">${t.mins} min</span></a></li>`;
        });
        h += `</ol></section>`;
      });
      return h;
    }
  };

  const relist = () => { const el = document.getElementById('cur-list'); if (el) el.innerHTML = curList(); };
  IOAI.inp['cur-q'] = el => { filt().q = el.value; relist(); };
  IOAI.chg['cur-f'] = el => { filt()[el.name] = el.type === 'checkbox' ? el.checked : el.value; relist(); };
  IOAI.act['cur-clear'] = () => { IOAI.ui.cur = null; IOAI.refresh(); };
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (d.matches && d.matches('details.level') && !active(filt())) { const n = Number(d.dataset.lv); if (d.open) IOAI.ui.openLv.add(n); else IOAI.ui.openLv.delete(n); }
  }, true);

  /* ---------- lesson ---------- */
  const STAGES = ['Explain it like I’m new', 'Build the intuition', 'A small example', 'The maths', 'Technical detail', 'How real AI uses it', 'Simple quiz', 'Hard quiz'];
  const SHORT = ['New', 'Intuition', 'Example', 'Maths', 'Technical', 'In real AI', 'Quiz', 'Challenge'];
  const HINTS = ['Plain words first. No maths yet.', 'Why it works, and a picture to hold in your head.', 'One small case, worked through step by step.',
    'The formulas, with every symbol explained, and a worked example.', 'The proper terms and the details that matter.', 'Where you will meet this in real AI systems.',
    '', ''];
  IOAI.STAGE_NAMES = STAGES;

  function head(T) {
    const L = IOAI.LEVELS[T.level], written = !!IOAI.LESSONS[T.id];
    return `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/curriculum">Lessons</a><span>/</span><a href="#/curriculum" data-do="cur-level" data-lv="${T.level}">Level ${T.level}: ${U.esc(L.short)}</a></nav>` +
      `<header class="lhead"><h1 class="h-lesson">${U.esc(T.title)}</h1>${T.covers ? `<p class="covers">${U.esc(T.covers)}</p>` : ''}` +
      `<p class="facts"><span class="pill pri-${T.pri}">${IOAI.PRI[T.pri]}</span>${T.r1 ? '<span class="pill r1">Round 1</span>' : ''}` +
      `<span class="facts-txt">${T.cat === 'Supporting' ? 'A supporting topic.' : T.cat === 'Both' ? 'Official syllabus: theory and practice.' : `Official syllabus: ${T.cat.toLowerCase()}.`} About ${T.mins} minutes, ${['', 'easy', 'medium', 'hard'][T.diff] || 'medium'}.${written ? '' : ' Lesson not written yet.'}</span></p>` +
      (T.syl ? `<p class="syl"><b>Syllabus line</b>${U.esc(T.syl).replace(/ · /g, ' › ')}</p>` : '') +
      (T.r1 && IOAI.R1_GUIDE && IOAI.R1_GUIDE[T.id] ? `<p class="r1-need"><b>What Round 1 asks</b>${U.esc(IOAI.R1_GUIDE[T.id].need)} <a href="#/round1">Round 1 course</a></p>` : '') + `</header>`;
  }
  /* Status and planning tools, below the lesson so the reading comes first. */
  function tools(T, r) {
    const written = !!IOAI.LESSONS[T.id];
    const segs = IOAI.STATUS.map(([k, label]) => {
      const locked = k === 'mastered' && !(r.q2 && r.q2.passed);
      return `<button class="seg${r.status === k ? ' on' : ''}${locked ? ' locked' : ''}" data-do="set-status" data-id="${T.id}" data-st="${k}" aria-pressed="${r.status === k}"${locked ? ` title="${written ? 'Pass the hard quiz to unlock' : 'Needs a written lesson with a hard quiz'}"` : ''}>${locked ? U.icon('lock', 13) : ''}${label}</button>`;
    }).join('');
    return `<section class="lbar" aria-label="Track this topic"><div><p class="lbar-k">How well do you know it?</p><div class="segs" role="group" aria-label="Topic status">${segs}</div></div><div class="row">` +
      `<button class="btn ghost sm${r.flagged ? ' on' : ''}" data-do="flag-lesson" data-id="${T.id}" aria-pressed="${!!r.flagged}">${U.icon('flag', 15)}${r.flagged ? 'Flagged as hard' : 'Flag as hard'}</button>` +
      `<button class="btn ghost sm" data-do="plan-lesson" data-id="${T.id}">${U.icon('plus', 15)}Add to today</button>` +
      (written ? `<button class="btn ghost sm" data-do="revise-lesson" data-id="${T.id}">${U.icon('repeat', 15)}Revise tomorrow</button>` : '') + `</div></section>`;
  }
  /* The eight stages as a trail: stages you have opened are filled in, the current one is highlighted. */
  function stepper(id, n, r) {
    const max = Math.max(n, r.max || 1);
    return `<ol class="stepper" style="--f:${((max - 1) / 7).toFixed(3)}" aria-label="Lesson stages">${SHORT.map((s, i) => {
      const k = i + 1, passed = (k === 7 && r.q1 && r.q1.passed) || (k === 8 && r.q2 && r.q2.passed);
      const cls = ['step', k === n ? 'on' : k <= max ? 'seen' : '', passed ? 'passed' : ''].join(' ');
      return `<li><a class="${cls}" href="#/lesson/${id}/${k}"${k === n ? ' aria-current="step"' : ''} aria-label="Stage ${k}: ${STAGES[i]}${passed ? ', passed' : ''}"><span class="sn">${passed ? U.icon('check', 16) : k}</span><span class="sl">${s}</span></a></li>`;
    }).join('')}</ol>`;
  }
  function maths(m) {
    if (!m) return '';
    return `<div class="prose">${U.blocks(m.p)}</div>` + (m.f || []).map(f => IOAI.formulaCard(f)).join('') +
      (m.ex ? `<div class="worked"><h3>Worked example</h3><div class="prose">${U.blocks(m.ex)}</div></div>` : '');
  }
  function stageBody(id, L, n) {
    if (n === 4) return maths(L.m);
    if (n === 7) return IOAI.quiz.block(id, 'q1');
    if (n === 8) return IOAI.quiz.block(id, 'q2');
    const lab = n === 3 && IOAI.LABS && IOAI.LABS[id] ? `<div class="lab-slot" data-lab="${id}"></div>` : '';
    return `<div class="prose">${U.blocks(L['s' + n])}</div>${lab}`;
  }
  const nextWrittenAfter = id => { const i = IOAI.ORDER.indexOf(id); return IOAI.ORDER.slice(i + 1).map(x => IOAI.TOPIC[x]).find(t => IOAI.LESSONS[t.id]) || null; };

  function outline(T, r) {
    return head(T) + `<section class="card stage"><div class="stage-h"><h2 class="k-title">Outline</h2><small>Full lesson in a later phase</small></div>` +
      `<div class="prose"><p>This topic will get the same eight stages as the written lessons: a beginner explanation, intuition, an example, the maths with every symbol explained, technical detail, real uses, a simple quiz and a hard quiz.</p>` +
      `<p>Until then you can study it with the resources on the right, set its status, and plan time for it. Mastered unlocks once the lesson and its hard quiz exist.</p></div>` +
      `<h3 class="h-mini">What it covers</h3><p>${U.esc(T.covers || T.title)}</p>` +
      `<h3 class="h-mini">Where it sits in the syllabus</h3><p>${U.esc(T.syl)}</p></section>` + tools(T, r);
  }

  IOAI.views.lesson = {
    nav: 'curriculum',
    title: id => (IOAI.TOPIC[id] ? IOAI.TOPIC[id].title : 'Lesson'),
    render(id, stage) {
      const T = IOAI.TOPIC[id];
      if (!T) return IOAI.head('Lesson not found') + '<p class="card">There is no lesson at this address. <a href="#/curriculum">Open the lesson list</a></p>';
      const L = IOAI.LESSONS[id];
      if (!L) return layout(outline(T, IOAI.peek(id)), aside(id));
      const r = IOAI.rec(id);
      const n = Math.min(8, Math.max(1, parseInt(stage || r.stage || 1, 10) || 1));
      r.stage = n; r.max = Math.max(r.max || 1, n);
      if (r.status === 'none') r.status = 'learning';
      IOAI.store.save();
      const next = nextWrittenAfter(id);
      /* Moving between stages of the same lesson slides the stage in from the side you are heading to. */
      const prev = IOAI.ui.lastLesson, dir = prev && prev.id === id && prev.n !== n ? (n > prev.n ? 'fwd' : 'back') : '';
      IOAI.ui.lastLesson = { id, n };
      if (dir) IOAI.ui.softEnter = true;
      return layout(head(T) + stepper(id, n, r) +
        `<section class="card stage${dir ? ' in-' + dir : ''}" aria-labelledby="stage-title"><div class="stage-h"><h2 class="k-title" id="stage-title">${STAGES[n - 1]}</h2><small>Stage ${n} of 8</small></div>${HINTS[n - 1] ? `<p class="stage-hint">${HINTS[n - 1]}</p>` : ''}${stageBody(id, L, n)}</section>` +
        `<div class="stage-nav">${n > 1 ? `<a class="btn ghost" data-key="prev" href="#/lesson/${id}/${n - 1}">${U.icon('left', 16)}Back to ${SHORT[n - 2].toLowerCase()}</a>` : '<span></span>'}` +
        `<span class="keys small muted" aria-hidden="true"><kbd>←</kbd> <kbd>→</kbd> keys work too</span>` +
        (n < 8 ? `<a class="btn" data-key="next" href="#/lesson/${id}/${n + 1}">Next: ${SHORT[n].toLowerCase()}${U.icon('right', 16)}</a>` : next ? `<a class="btn" data-key="next" href="#/lesson/${next.id}">Next lesson: ${U.esc(next.title)}${U.icon('right', 16)}</a>` : '<span></span>') + `</div>` +
        tools(T, r), aside(id, n));
    }
  };

  /* The lesson and its study notes side by side; on narrow screens the notes follow the lesson. */
  const layout = (main, side) => `<div class="lesson-layout"><div class="lesson-main">${main}</div><aside class="lesson-aside" aria-label="Notes for this lesson">${side}</aside></div>`;
  function aside(id, stage) {
      const T = IOAI.TOPIC[id], L = IOAI.LESSONS[id];
      let h = '';
      if (L) {
        h += `<section class="panel-block yellow"><h2 class="k-sm">Write this down</h2><ul>${L.notes.map(x => `<li>${U.inline(x)}</li>`).join('')}</ul></section>`;
        h += `<section class="panel-block coral"><h2 class="k-sm">Exam traps</h2><ul>${L.traps.map(x => `<li>${U.inline(x)}</li>`).join('')}</ul></section>`;
        if (stage !== 4 && L.m && L.m.f && L.m.f.length) h += `<section><h2 class="h-panel">Formula cards</h2>${L.m.f.map(f => IOAI.formulaCard(f, true)).join('')}</section>`;
        if (L.terms && L.terms.length) h += `<section><h2 class="h-panel">Key terms</h2><dl class="terms">${L.terms.map(x => `<dt>${U.esc(x[0])}</dt><dd>${U.inline(x[1])}</dd>`).join('')}</dl></section>`;
      }
      h += `<section><h2 class="h-panel">Study it with</h2>${IOAI.resList(T.res)}</section>`;
      return h;
  }

  IOAI.act['set-status'] = el => { if (IOAI.setStatus(el.dataset.id, el.dataset.st)) { U.toast(`Status: ${IOAI.statusName(el.dataset.st)}.`); IOAI.refresh(); } };
  IOAI.act['flag-lesson'] = el => { const r = IOAI.rec(el.dataset.id); r.flagged = !r.flagged; IOAI.store.save(); U.toast(r.flagged ? 'Flagged as hard. It now shows under weak areas.' : 'Flag removed.'); IOAI.refresh(); };
  IOAI.act['plan-lesson'] = el => {
    const id = el.dataset.id, t = U.today(), list = P.tasksOn(t);
    if (list.some(x => x.lesson === id && x.kind === 'lesson' && !x.done)) { U.toast('Already in today’s plan.'); return; }
    list.push(P.task({ kind: 'lesson', lesson: id })); IOAI.store.save(); U.toast('Added to today’s plan.'); IOAI.refresh();
  };
  IOAI.act['revise-lesson'] = el => {
    const id = el.dataset.id; IOAI.srs.ensure(id); IOAI.store.s.srs[id].due = U.addDays(U.today(), 1);
    IOAI.store.save(); U.toast('Scheduled for revision tomorrow.'); IOAI.refresh();
  };
  IOAI.act['cur-level'] = el => { const n = Number(el.dataset.lv); IOAI.ui.cur = Object.assign(filt(), { level: String(n) }); IOAI.ui.openLv = new Set([n]); IOAI.go('curriculum'); };
})();
