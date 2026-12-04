/* Daily planner. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {}; IOAI.sub = IOAI.sub || {};
  IOAI.ui = IOAI.ui || {};
  const KINDS = [['lesson', 'Learn'], ['revision', 'Revision'], ['practice', 'Practice'], ['custom', 'Other']];

  const elapsed = t => (t.actual || 0) + (t.run ? (Date.now() - t.run) / 60000 : 0);

  function form(d) {
    const f = IOAI.ui.form, editing = f && f.id ? P.peekTasks(d).find(x => x.id === f.id) : null;
    const t = editing || { title: '', lesson: '', objective: '', est: 30, diff: 2, pri: 'I', kind: 'custom', actual: 0 };
    const opts = ['<option value="">No linked lesson</option>'].concat(IOAI.ORDER.map(id => { const x = IOAI.TOPIC[id]; return `<option value="${id}"${t.lesson === id ? ' selected' : ''}>Level ${x.level}: ${U.esc(x.title)}</option>`; }));
    return `<form class="card formcard" data-sub="task-save" data-d="${d}" data-id="${editing ? editing.id : ''}"><div class="card-head"><h2 class="h-card">${editing ? 'Edit task' : 'Add a task'}</h2><button type="button" class="link" data-do="task-cancel">Cancel</button></div>` +
      `<div class="form-grid">` +
      `<label class="field wide"><span>Topic or title</span><input name="title" required maxlength="120" value="${U.esc(t.title)}" placeholder="What will you work on?"></label>` +
      `<label class="field wide"><span>Linked lesson</span><select name="lesson" data-ch="task-lesson">${opts.join('')}</select></label>` +
      `<label class="field full"><span>Learning objective</span><input name="objective" maxlength="240" value="${U.esc(t.objective)}" placeholder="What should you be able to do afterwards?"></label>` +
      `<label class="field"><span>Estimated minutes</span><input name="est" type="number" min="5" max="300" step="5" value="${Number(t.est) || 30}"></label>` +
      `<label class="field"><span>Difficulty</span><select name="diff">${[1, 2, 3].map(v => `<option value="${v}"${Number(t.diff) === v ? ' selected' : ''}>${['Easy', 'Medium', 'Hard'][v - 1]}</option>`).join('')}</select></label>` +
      `<label class="field"><span>Priority</span><select name="pri">${Object.keys(IOAI.PRI).map(k => `<option value="${k}"${t.pri === k ? ' selected' : ''}>${IOAI.PRI[k]}</option>`).join('')}</select></label>` +
      `<label class="field"><span>Type</span><select name="kind">${KINDS.map(k => `<option value="${k[0]}"${t.kind === k[0] ? ' selected' : ''}>${k[1]}</option>`).join('')}</select></label>` +
      (editing ? `<label class="field"><span>Minutes actually studied</span><input name="actual" type="number" min="0" max="600" step="1" value="${Math.round(elapsed(t))}"></label>` : '') +
      `</div><div class="row mt"><button class="btn" type="submit">${editing ? 'Save changes' : 'Add task'}</button></div></form>`;
  }

  function taskRow(d, t) {
    const T = t.lesson ? IOAI.TOPIC[t.lesson] : null, kind = (KINDS.find(k => k[0] === t.kind) || KINDS[3])[1];
    const title = T ? `<a href="#/lesson/${T.id}">${U.esc(t.title)}</a>` : U.esc(t.title);
    const moving = IOAI.ui.moving === t.id;
    return `<li class="task${t.done ? ' done' : ''}"><input type="checkbox" class="tick" data-ch="task-done" data-d="${d}" data-t="${t.id}"${t.done ? ' checked' : ''} aria-label="Done: ${U.esc(t.title)}">` +
      `<div><p class="tt">${title}<span class="kind">${kind}</span>${t.flag ? '<span class="flagged">Hard</span>' : ''}</p>${t.objective ? `<p class="tobj">${U.esc(t.objective)}</p>` : ''}` +
      `<div class="tmeta"><span>Estimate ${U.mins(t.est)}</span><span>Difficulty ${U.dots(Number(t.diff) || 1)}</span><span class="pill pri-${t.pri}">${IOAI.PRI[t.pri] || 'Important'}</span>` +
      `<span${t.run ? ' class="running"' : ''}>Studied <b data-run="${t.id}">${U.mins(elapsed(t))}</b>${t.run ? ', timer running' : ''}</span></div>` +
      (moving ? `<form class="movebox" data-sub="task-move" data-d="${d}" data-t="${t.id}"><label class="sr" for="mv-${t.id}">New date</label><input class="input" id="mv-${t.id}" type="date" name="to" value="${U.addDays(d, 1)}" required><button class="btn sm" type="submit">Move</button><button type="button" class="link" data-do="task-move-cancel">Cancel</button></form>` : '') +
      `</div><div class="tact">` +
      `<button class="icon-btn${t.run ? ' on' : ''}" data-do="task-timer" data-d="${d}" data-t="${t.id}" aria-label="${t.run ? 'Stop timer' : 'Start timer'}" title="${t.run ? 'Stop timer' : 'Start timer'}">${U.icon(t.run ? 'stop' : 'play', 18)}</button>` +
      `<button class="icon-btn${t.flag ? ' on' : ''}" data-do="task-flag" data-d="${d}" data-t="${t.id}" aria-pressed="${!!t.flag}" aria-label="Flag as difficult" title="Flag as difficult">${U.icon('flag', 18)}</button>` +
      `<button class="icon-btn" data-do="task-edit" data-d="${d}" data-t="${t.id}" aria-label="Edit" title="Edit">${U.icon('edit', 18)}</button>` +
      `<button class="icon-btn" data-do="task-move-open" data-t="${t.id}" aria-label="Reschedule" title="Reschedule">${U.icon('move', 18)}</button>` +
      `<button class="icon-btn" data-do="task-del" data-d="${d}" data-t="${t.id}" aria-label="Delete" title="Delete">${U.icon('trash', 18)}</button></div></li>`;
  }

  IOAI.views.planner = {
    title: 'Planner',
    render(arg) {
      const d = U.isDate(arg) ? arg : U.today(), t = U.today();
      IOAI.ui.sel = d;
      if (!IOAI.ui.calKeep || IOAI.ui.calDay !== d) IOAI.ui.cal = d.slice(0, 7);
      IOAI.ui.calKeep = false; IOAI.ui.calDay = d;
      if (IOAI.ui.formDay && IOAI.ui.formDay !== d) IOAI.ui.form = null;
      const type = P.dayType(d), budget = P.budget(d), list = P.peekTasks(d);
      const planned = list.reduce((a, x) => a + (Number(x.est) || 0), 0), studied = list.reduce((a, x) => a + elapsed(x), 0);
      const over = d === t ? P.overdue() : [];
      let h = IOAI.head('Planner', 'Plan each day within the time you really have. Rest days, buffer days and lighter days before the exam are built in.') + '<div class="planner-grid"><div class="planner-main">';
      h += `<div class="row between"><div class="daynav"><button class="icon-btn" data-do="day-go" data-d="${U.addDays(d, -1)}" aria-label="Previous day">${U.icon('left')}</button>` +
        `<h2 class="h-card">${U.fmt(d, 'dayyear')}</h2><button class="icon-btn" data-do="day-go" data-d="${U.addDays(d, 1)}" aria-label="Next day">${U.icon('right')}</button></div>` +
        `<div class="row">${d !== t ? `<button class="btn ghost sm" data-do="day-go" data-d="${t}">Today</button>` : ''}<label class="sr" for="day-pick">Go to date</label><input class="input" id="day-pick" type="date" value="${d}" data-ch="day-pick"></div></div>`;
      h += `<div class="daystrip"><span class="daytype dt-${type}">${P.TYPES[type]}</span>` +
        `<label class="daystat"><span>Minutes available</span><input class="input" type="number" min="0" max="600" step="5" value="${budget}" data-ch="day-min" data-d="${d}" aria-label="Minutes available on this day"></label>` +
        `<span class="daystat"><b class="num">${U.mins(planned)}</b>planned</span><span class="daystat"><b class="num">${U.mins(studied)}</b>studied</span>` +
        `<span class="daystat"><b class="num">${list.filter(x => x.done).length}/${list.length}</b>tasks done</span></div>`;
      if (planned > budget && budget > 0) h += `<p class="small" style="color:var(--bad);margin:-6px 0 12px">This day has ${U.mins(planned - budget)} more planned than available. Move or shorten something.</p>`;
      if (over.length) h += `<div class="banner"><span>${U.plural(over.length, 'unfinished task')} from earlier days.</span><button class="btn sm" data-do="move-overdue">Move them here</button></div>`;
      h += `<div class="row" style="margin-bottom:16px"><button class="btn" data-do="task-new" data-d="${d}">${U.icon('plus', 16)}Add task</button>` +
        `<button class="btn ghost" data-do="day-fill" data-d="${d}"${budget ? '' : ' disabled'}>Auto-fill this day</button>` +
        `<button class="btn ghost" data-do="day-push" data-d="${d}"${list.some(x => !x.done) ? '' : ' disabled'}>Move unfinished to the next day</button></div>`;
      if (IOAI.ui.form && IOAI.ui.formDay === d) h += form(d);
      h += `<section class="card">` + (list.length ? `<ul class="tasks">${list.map(x => taskRow(d, x)).join('')}</ul>`
        : `<p class="empty">${budget ? 'Nothing planned for this day. Auto-fill adds due revisions and your next lessons within the minutes available, or add your own task.' : `This is a ${P.TYPES[type].toLowerCase()}, so nothing is planned. You can still add a task if you want to study.`}</p>`) + `</section>`;
      h += `<p class="small muted mt">Auto-fill puts due revisions first (15 minutes each), then the next lessons in the recommended order. Light days before the exam get one short item; buffer days are for catching up. Change the defaults in <a href="#/settings">Settings</a>.</p>`;
      h += `</div><aside class="planner-cal card" aria-label="Calendar">${IOAI.panel.calendar()}</aside></div>`;
      return h;
    }
  };

  const find = el => { const list = P.peekTasks(el.dataset.d); return list.find(x => x.id === el.dataset.t); };
  IOAI.act['day-go'] = el => IOAI.go('planner/' + el.dataset.d);
  IOAI.chg['day-pick'] = el => { if (U.isDate(el.value)) IOAI.go('planner/' + el.value); };
  IOAI.chg['day-min'] = el => {
    const v = el.value === '' ? null : Math.max(0, Math.min(600, Number(el.value) || 0));
    if (v === null) delete IOAI.store.s.dayMin[el.dataset.d]; else IOAI.store.s.dayMin[el.dataset.d] = v;
    IOAI.store.save(); IOAI.refresh();
  };
  IOAI.act['day-fill'] = el => { const n = P.autofill(el.dataset.d); U.toast(n ? `Added ${U.plural(n, 'task')}.` : 'Nothing to add: the day is full or there is nothing due.'); IOAI.refresh(); };
  IOAI.act['day-push'] = el => {
    const d = el.dataset.d, to = U.addDays(d, 1);
    P.peekTasks(d).filter(x => !x.done).map(x => x.id).forEach(id => P.moveTask(d, id, to));
    IOAI.store.save(); U.toast(`Moved to ${U.fmt(to, 'day')}.`); IOAI.refresh();
  };
  IOAI.act['task-new'] = el => { IOAI.ui.form = { id: null }; IOAI.ui.formDay = el.dataset.d; IOAI.refresh(); const i = document.querySelector('form[data-sub="task-save"] input[name="title"]'); if (i) i.focus(); };
  IOAI.act['task-edit'] = el => { IOAI.ui.form = { id: el.dataset.t }; IOAI.ui.formDay = el.dataset.d; IOAI.refresh(); window.scrollTo({ top: 0 }); };
  IOAI.act['task-cancel'] = () => { IOAI.ui.form = null; IOAI.refresh(); };
  IOAI.chg['task-lesson'] = el => {
    const f = el.form, T = IOAI.TOPIC[el.value];
    if (T && !f.elements.title.value.trim()) f.elements.title.value = (f.kind.value === 'revision' ? 'Revise: ' : 'Learn: ') + T.title;
    if (T) { f.est.value = T.mins; f.diff.value = T.diff; f.pri.value = T.pri; if (f.kind.value === 'custom') f.kind.value = 'lesson'; }
  };
  IOAI.sub['task-save'] = f => {
    const d = f.dataset.d, list = P.tasksOn(d), data = {
      title: f.elements.title.value.trim() || 'Study task', lesson: f.lesson.value || null, objective: f.objective.value.trim(),
      est: Math.max(5, Math.min(300, Number(f.est.value) || 30)), diff: Number(f.diff.value) || 2, pri: f.pri.value, kind: f.kind.value
    };
    if (f.dataset.id) {
      const t = list.find(x => x.id === f.dataset.id);
      if (t) { Object.assign(t, data); if (f.actual) { t.actual = Math.max(0, Number(f.actual.value) || 0); if (t.run) t.run = Date.now(); } }
      U.toast('Task saved.');
    } else { list.push(P.task(data)); U.toast('Task added.'); }
    IOAI.ui.form = null; IOAI.store.save(); IOAI.refresh();
  };
  IOAI.chg['task-done'] = el => {
    const t = find(el); if (!t) return;
    t.done = el.checked;
    if (t.run) { t.actual += (Date.now() - t.run) / 60000; t.run = 0; }
    if (t.done) { IOAI.logActivity(); if (t.lesson && t.kind === 'revision' && IOAI.store.s.srs[t.lesson] && IOAI.store.s.srs[t.lesson].due <= el.dataset.d) U.toast('Done. Rate the revision on the Revision page to schedule the next one.'); }
    IOAI.store.save(); IOAI.refresh();
  };
  IOAI.act['task-timer'] = el => {
    const t = find(el); if (!t) return;
    if (t.run) { t.actual += (Date.now() - t.run) / 60000; t.run = 0; IOAI.logActivity(); U.toast(`Timer stopped: ${U.mins(t.actual)} studied.`); }
    else { P.stopTimers(); t.run = Date.now(); U.toast('Timer started.'); }
    IOAI.store.save(); IOAI.refresh();
  };
  IOAI.act['task-flag'] = el => {
    const t = find(el); if (!t) return;
    t.flag = !t.flag;
    if (t.lesson) IOAI.rec(t.lesson).flagged = t.flag;
    IOAI.store.save(); U.toast(t.flag ? 'Flagged as difficult.' : 'Flag removed.'); IOAI.refresh();
  };
  IOAI.act['task-del'] = el => {
    const list = P.peekTasks(el.dataset.d), i = list.findIndex(x => x.id === el.dataset.t);
    if (i >= 0) { list.splice(i, 1); IOAI.store.save(); U.toast('Task deleted.'); IOAI.refresh(); }
  };
  IOAI.act['task-move-open'] = el => { IOAI.ui.moving = el.dataset.t; IOAI.refresh(); const i = document.getElementById('mv-' + el.dataset.t); if (i) i.focus(); };
  IOAI.act['task-move-cancel'] = () => { IOAI.ui.moving = null; IOAI.refresh(); };
  IOAI.sub['task-move'] = f => {
    const to = f.to.value; if (!U.isDate(to)) return;
    P.moveTask(f.dataset.d, f.dataset.t, to); IOAI.ui.moving = null; IOAI.store.save();
    U.toast(`Moved to ${U.fmt(to, 'day')}.`); IOAI.refresh();
  };
})();
