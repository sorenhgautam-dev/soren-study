/* Home answers one question first: what should I study now?
   Today's plan leads; the countdowns are small; progress and the longer lists sit quietly below.
   Nothing is shown twice: the next lesson appears once, as the first unfinished task. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.views = IOAI.views || {};
  IOAI.act = IOAI.act || {};
  IOAI.ui = IOAI.ui || {};

  const elapsed = x => (x.actual || 0) + (x.run ? (Date.now() - x.run) / 60000 : 0);
  const topicOf = x => (x.lesson ? IOAI.TOPIC[x.lesson] : null);

  /* First visit only. */
  const intro = () => `<section class="block cream intro" aria-label="How this dashboard works"><div class="intro-neo">${IOAI.fx.mascot('wave', 92)}</div><div>` +
    `<h2 class="k-title">How this works</h2>` +
    `<ol><li>Today’s plan, the green block below, lists what to study now. Start with the first item.</li>` +
    `<li>Every lesson has eight short stages: plain words first, then the maths, then two quizzes. Use Next, or the ← and → keys.</li>` +
    `<li>Lessons you pass come back for revision on a schedule. Your progress is saved in this browser.</li></ol>` +
    `<button class="btn" data-do="intro-done">Got it</button></div></section>`;

  /* The main action for a task: open the lesson where you left off, start revising, or nothing for your own tasks. */
  function action(x) {
    if (x.quest) { const z = IOAI.questTopic && IOAI.questTopic(x.quest); return z ? `<a class="btn big" href="#/quests/${z.q.id}" data-do="sq-open" data-t="${x.quest}">Open the side quest</a>` : ''; }
    const T = topicOf(x);
    if (!T) return '';
    if (x.kind === 'revision') return `<a class="btn big" href="#/revision/session">Start revising</a>`;
    if (!IOAI.LESSONS[T.id]) return `<a class="btn big" href="#/lesson/${T.id}">Open the topic</a>`;
    const r = IOAI.peek(T.id), started = r.status !== 'none' && (r.max || 1) > 1;
    return `<a class="btn big" href="#/lesson/${T.id}${started ? '/' + (r.stage || 1) : ''}">${started ? `Continue from stage ${r.stage || 1}` : 'Start the lesson'}</a>`;
  }
  function detail(x) {
    const T = topicOf(x), bits = [];
    if (T && x.kind !== 'revision' && IOAI.LESSONS[T.id]) {
      const r = IOAI.peek(T.id);
      bits.push(r.status !== 'none' && (r.max || 1) > 1 ? `You are on stage ${r.stage || 1} of 8.` : 'Eight short stages.');
    }
    if (T) bits.push(`Level ${T.level}, ${IOAI.LEVELS[T.level].short}.`);
    bits.push(`About ${U.mins(x.est)}.`);
    return bits.join(' ');
  }
  const kindName = x => (x.quest ? 'Side quest' : x.kind === 'revision' ? 'Revision' : x.kind === 'lesson' ? 'Lesson' : x.kind === 'practice' ? 'Practice' : 'Your task');
  const cleanTitle = x => { const T = topicOf(x); return T && /^(Learn|Revise): /.test(x.title) ? T.title : x.title; };

  const taskLine = (t, x) => `<li class="${x.done ? 'done' : ''}"><label class="tline"><input type="checkbox" class="tick" data-ch="task-done" data-d="${t}" data-t="${x.id}"${x.done ? ' checked' : ''}>` +
    `<span class="tl-t"><span class="tl-kind">${kindName(x)}</span>${U.esc(cleanTitle(x))}</span><span class="tl-m">${U.mins(x.est)}</span></label></li>`;

  const flame = lit => `<svg class="flame${lit ? ' lit' : ''}" width="16" height="20" viewBox="0 0 56 68" aria-hidden="true">` +
    `<path class="fl-out" d="M28 3 C34 16 48 24 48 42 C48 56 39 65 28 65 C17 65 8 56 8 42 C8 30 16 24 19 14 C22 22 25 25 28 26 C28 17 26 10 28 3 Z"/>` +
    `<path class="fl-in" d="M28 34 C32 41 38 44 38 52 C38 58 33 62 28 62 C23 62 18 58 18 52 C18 46 22 43 24 38 C26 42 27 42 28 34 Z"/></svg>`;

  /* ---------- today's plan: the dominant block ---------- */
  function plan(t, type, budget, tasks) {
    const open = tasks.filter(x => !x.done), done = tasks.filter(x => x.done);
    const cur = open[0] || null, next = P.nextWritten(), streak = P.streak();
    const planned = tasks.reduce((a, x) => a + (Number(x.est) || 0), 0), studied = tasks.reduce((a, x) => a + elapsed(x), 0);
    const resting = budget === 0 && !tasks.length;

    let head = `<div class="plan-head"><h2 class="plan-title">Today’s plan</h2><div class="plan-status">`;
    if (tasks.length) head += `<span class="plan-count num">${done.length} of ${tasks.length} done</span><span class="plan-bar" aria-hidden="true"><i style="width:${U.pct(done.length, tasks.length)}%"></i></span>`;
    head += `<span class="streak-chip${streak ? ' lit' : ''}">${flame(streak > 0)}<span><span class="num">${streak}</span>-day streak</span></span></div></div>`;

    let body, mood;
    if (resting) {
      mood = 'sleep';
      body = `<div class="focus-main"><h3 class="focus-title">${type === 'exam' ? 'Exam block' : 'Rest day'}</h3>` +
        `<p class="focus-meta">${type === 'exam' ? 'Nothing IOAI-related is planned around the exam.' : 'Nothing is planned today. Rest days are part of the plan and don’t break your streak.'}</p>` +
        (next ? `<div class="row focus-actions"><a class="btn ghost" href="#/lesson/${next.id}">Study anyway: ${U.esc(next.title)}</a></div>` : '') + `</div>`;
    } else if (!tasks.length) {
      mood = 'wave';
      body = `<div class="focus-main"><h3 class="focus-title">Nothing planned yet</h3><p class="focus-meta">You have ${U.mins(budget)} today. Fill the plan with due revisions and your next lessons, or go straight to the next lesson.</p>` +
        `<div class="row focus-actions"><button class="btn big" data-do="day-fill" data-d="${t}">Fill today’s plan</button>${next ? `<a class="btn ghost" href="#/lesson/${next.id}">Open ${U.esc(next.title)}</a>` : ''}</div></div>`;
    } else if (!cur) {
      mood = 'cheer';
      body = `<div class="focus-main"><h3 class="focus-title">Today’s plan is done</h3><p class="focus-meta">${Math.round(studied)} of ${planned} planned minutes studied. Anything more today is a bonus.</p>` +
        (next ? `<div class="row focus-actions"><a class="btn ghost" href="#/lesson/${next.id}">Keep going: ${U.esc(next.title)}</a></div>` : '') + `</div>`;
    } else {
      mood = 'wave';
      const others = open.slice(1), shown = others.slice(0, 3), hidden = others.length - shown.length;
      body = `<div class="focus-main"><p class="focus-label">Up next <span class="focus-kind">${kindName(cur)}</span></p><h3 class="focus-title">${U.esc(cleanTitle(cur))}</h3>` +
        (cur.objective ? `<p class="focus-obj">${U.esc(cur.objective)}</p>` : '') + `<p class="focus-meta">${detail(cur)}</p>` +
        `<div class="row focus-actions">${action(cur)}` +
        `<button class="btn ghost${cur.run ? ' running' : ''}" data-do="task-timer" data-d="${t}" data-t="${cur.id}">${U.icon(cur.run ? 'stop' : 'play', 16)}${cur.run ? 'Stop timer' : 'Start timer'}</button>` +
        `<label class="chk done-chk"><input type="checkbox" class="tick" data-ch="task-done" data-d="${t}" data-t="${cur.id}"> Done</label></div>` +
        `<p class="focus-time small">Studied <b data-run="${cur.id}">${U.mins(elapsed(cur))}</b> of about ${U.mins(cur.est)}${cur.run ? ', timer running' : ''}.</p></div>` +
        `<div class="focus-rest">` +
        (shown.length ? `<p class="focus-label">After that</p><ul class="tlist">${shown.map(x => taskLine(t, x)).join('')}</ul>${hidden ? `<a class="more-link" href="#/planner">${U.plural(hidden, 'more task')} in the planner</a>` : ''}`
          : `<p class="focus-label">After that</p><p class="rest-empty">Nothing else today.</p>`) +
        (done.length ? `<details class="done-list"><summary>${done.length} done</summary><ul class="tlist">${done.map(x => taskLine(t, x)).join('')}</ul></details>` : '') + `</div>`;
    }

    /* at most two short notes, and only when they need action */
    const notes = [];
    const over = P.overdue();
    if (over.length) notes.push(`<p class="plan-note"><span>${U.plural(over.length, 'unfinished task')} from earlier days.</span><button class="link" data-do="move-overdue">Move to today</button></p>`);
    const inPlan = new Set(tasks.filter(x => x.kind === 'revision').map(x => x.lesson));
    const extraDue = IOAI.srs.dueOn(t).filter(id => !inPlan.has(id));
    if (extraDue.length) notes.push(`<p class="plan-note"><span>${U.plural(extraDue.length, 'more topic')} due for revision.</span><a class="link" href="#/revision/session">Revise now</a></p>`);

    return `<section class="block mint plan${resting ? ' resting' : ''}" aria-label="Today’s plan">${head}` +
      `<div class="plan-body"><div class="plan-neo">${IOAI.fx.mascot(mood, 112)}</div>${body}</div>` +
      (notes.length ? `<div class="plan-notes">${notes.join('')}</div>` : '') + `</section>`;
  }

  /* ---------- compact countdowns: IOAI first ---------- */
  function countdowns(t, sum) {
    const st = IOAI.store.s.settings, whole = d => Math.max(0, Math.floor((U.parse(d) - Date.now()) / 864e5));
    const ioaiDays = U.diff(t, P.IOAI_DATE);
    const exam = U.isDate(st.examDate) ? st.examDate : null, examDays = exam ? U.diff(t, exam) : null;
    const eb = P.examBlock(), lightFrom = eb ? U.addDays(eb[0], -7 * Number(st.lightWeeks)) : null;
    const segs = [['study', sum.by.study + sum.by.light], ['rest', sum.by.rest], ['buffer', sum.by.buffer], ['exam', sum.by.exam], ['off', sum.by.off]].filter(x => x[1]);
    return `<div class="counts">` +
      `<section class="count count-ioai" aria-label="IOAI 2027 countdown"><p class="count-label">IOAI 2027</p>` +
        (ioaiDays > 0 ? `<p class="count-num"><b class="num" data-countup="${whole(P.IOAI_DATE)}">${whole(P.IOAI_DATE)}</b> days</p><p class="count-sub"><span class="clock" data-count="${P.IOAI_DATE}" data-nodays="1"></span></p><p class="count-sub">Singapore, 4 to 10 July 2027</p>`
          : `<p class="count-num"><b>${ioaiDays === 0 ? 'Today' : 'Done'}</b></p><p class="count-sub">Singapore, 4 to 10 July 2027</p>`) + `</section>` +
      `<section class="count" aria-label="Important Exam countdown"><p class="count-label">Important Exam (Undisclosed)</p>` +
        (exam == null ? `<p class="count-sub">Set its date in <a href="#/settings">Settings</a>.</p>`
          : examDays > 0 ? `<p class="count-num"><b class="num" data-countup="${whole(exam)}">${whole(exam)}</b> days</p><p class="count-sub">${U.fmt(exam)}. Lighter IOAI days from ${U.fmt(lightFrom, 'short')}.</p>`
            : `<p class="count-num"><b>${examDays === 0 ? 'Today' : 'Done'}</b></p><p class="count-sub">${examDays === 0 ? 'No IOAI work is planned.' : 'Back to the full IOAI pace.'}</p>`) + `</section>` +
      `<section class="count" aria-label="Study days left"><p class="count-label">Study days left</p><p class="count-num"><b class="num" data-countup="${sum.eff}">${sum.eff}</b> of ${sum.cal}</p>` +
        `<div class="split" role="img" aria-label="${sum.by.study + sum.by.light} study, ${sum.by.rest} rest, ${sum.by.buffer} buffer, ${sum.by.exam} exam block${sum.by.off ? ', ' + sum.by.off + ' unavailable' : ''}">${segs.map(x => `<i class="s-${x[0]}" style="flex:${x[1]}"></i>`).join('')}</div>` +
        `<p class="count-sub">${sum.by.rest} rest, ${sum.by.buffer} buffer, ${sum.by.exam} exam block. <a href="#/settings">Adjust</a></p></section></div>`;
  }

  /* ---------- compact subject progress ---------- */
  function progress() {
    const nw = P.nextWritten();
    const rows = IOAI.AREAS.map(a => {
      const ts = P.areaTopics(a.id), done = P.countDone(ts), pct = P.areaProgress(a.id);
      return `<li><a class="subj" href="#/curriculum" data-do="cur-area" data-area="${a.id}" aria-label="${a.name}: ${done} of ${ts.length} understood"><span class="subj-name">${a.name}</span>` +
        `<span class="subj-bar"><i style="width:${pct}%;background:var(--${a.color})"></i></span><span class="subj-n num">${done}/${ts.length}</span></a></li>`;
    }).join('');
    return `<section class="card prog-card" aria-label="Progress"><div class="sec-head"><h2 class="h-card">Progress</h2><button class="link" data-do="drawer" data-tab="progress">Details</button></div>` +
      `<p class="prog-line"><b class="num">${P.overall()}%</b> of the essential and important topics understood${nw ? `. You are in Level ${nw.level}, ${U.esc(IOAI.LEVELS[nw.level].short)}` : ''}.</p>` +
      `<ul class="subj-list">${rows}</ul></section>`;
  }

  /* ---------- the longer lists, one at a time ---------- */
  function more(t, tasks) {
    const s = IOAI.store.s, planned = new Set(tasks.map(x => x.lesson).filter(Boolean));
    const weak = P.weak().slice(0, 4);
    const nexts = IOAI.ORDER.map(id => IOAI.TOPIC[id]).filter(x => !P.isDone(x.id) && !planned.has(x.id)).slice(0, 4);
    const ms = P.milestones().filter(m => m.date >= t).slice(0, 4);
    const recent = IOAI.TOPICS.filter(x => P.isDone(x.id)).sort((a, b) => IOAI.peek(b.id).done - IOAI.peek(a.id).done).slice(0, 4);
    const tabs = [['weak', 'Weak areas', weak.length], ['next', 'Coming up', nexts.length], ['ms', 'Milestones', ms.length], ['done', 'Completed', recent.length]];
    const cur = IOAI.ui.homeTab || (weak.length ? 'weak' : 'next');
    const row = (href, title, sub, extra) => `<li><a class="li-row" href="${href}"><span class="li-main"><span class="li-title">${title}</span><span class="li-sub">${sub}</span></span>${extra || ''}</a></li>`;
    let list;
    if (cur === 'weak') list = weak.length ? `<ul class="list">${weak.map(w => row(`#/lesson/${w.t.id}`, U.esc(w.t.title), U.esc(w.why))).join('')}</ul><a class="more-link" href="#/mistakes">Open the mistakes notebook</a>`
      : '<p class="empty">None so far. Topics you flag, miss quiz questions on, or mark Needs revision appear here.</p>';
    else if (cur === 'next') list = nexts.length ? `<ul class="list">${nexts.map(x => row(`#/lesson/${x.id}`, U.esc(x.title), `Level ${x.level}, ${U.mins(x.mins)}${IOAI.LESSONS[x.id] ? '' : ', not written yet'}`, `<span class="pill pri-${x.pri}">${IOAI.PRI[x.pri]}</span>`)).join('')}</ul><a class="more-link" href="#/curriculum">Open the curriculum</a>`
      : '<p class="empty">Everything is understood or already in today’s plan.</p>';
    else if (cur === 'ms') list = `<ul class="list">${ms.map(m => `<li class="li-row"><span class="li-main"><span class="li-title">${U.esc(m.title)}</span><span class="li-sub">${U.fmt(m.date)}${m.kind === 'plan' ? ', suggested' : ''}</span></span><span class="muted small num">${U.diff(t, m.date) === 0 ? 'today' : 'in ' + U.plural(U.diff(t, m.date), 'day')}</span></li>`).join('')}</ul><a class="more-link" href="#/ioai">Full timeline</a>`;
    else list = recent.length ? `<ul class="list">${recent.map(x => row(`#/lesson/${x.id}`, U.esc(x.title), `${IOAI.statusName(IOAI.peek(x.id).status)} on ${U.fmt(U.ymd(new Date(IOAI.peek(x.id).done)), 'short')}`)).join('')}</ul><a class="more-link" href="#/revision">Revision</a>`
      : '<p class="empty">Nothing yet. Topics appear here once you mark them Understood or Mastered.</p>';
    return `<section class="card more-card" aria-label="More"><div class="tabs" role="tablist" aria-label="Lists">${tabs.map(([k, l, n]) => `<button class="tab${cur === k ? ' on' : ''}" role="tab" aria-selected="${cur === k}" aria-controls="home-tabpanel" data-do="home-tab" data-tab="${k}">${l}${n && k !== 'ms' ? ` <span class="tab-n num">${n}</span>` : ''}</button>`).join('')}</div>` +
      `<div id="home-tabpanel" role="tabpanel">${list}</div></section>`;
  }

  IOAI.views.home = {
    title: 'Today',
    render() {
      const st = IOAI.store.s.settings, t = U.today();
      const sum = P.summary(t), type = P.dayType(t), budget = P.budget(t), tasks = P.peekTasks(t);
      let h = '<div class="home">' + IOAI.head('Today', `${U.fmt(t, 'day')}${st.name ? ', ' + U.esc(st.name) : ''}. ${P.TYPES[type]}${budget ? `, ${U.mins(budget)} available` : ''}.`);
      if (!st.seenIntro) h += intro();
      h += plan(t, type, budget, tasks);
      h += IOAI.game.player();
      h += countdowns(t, sum);
      h += `<div class="home-lower">${progress()}${more(t, tasks)}</div>`;
      return h + '</div>';
    }
  };

  IOAI.act['move-overdue'] = () => {
    const t = U.today();
    P.overdue().forEach(o => P.moveTask(o.d, o.t.id, t));
    IOAI.store.save(); U.toast('Moved to today.'); IOAI.refresh();
  };
  IOAI.act['intro-done'] = () => {
    IOAI.store.s.settings.seenIntro = true; IOAI.store.save();
    IOAI.ui.fx = { kind: 'hello' }; IOAI.refresh();
  };
  IOAI.act['home-tab'] = el => {
    IOAI.ui.homeTab = el.dataset.tab; IOAI.refresh();
    const b = document.querySelector(`.tab[data-tab="${el.dataset.tab}"]`); if (b) b.focus();
  };
})();
