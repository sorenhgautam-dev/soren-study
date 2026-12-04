/* The right-hand panel (calendar and progress) plus small render helpers used across views. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.ui = IOAI.ui || {};
  IOAI.act = IOAI.act || {};

  IOAI.formulaCard = (f, compact) => `<figure class="fcard${compact ? ' compact' : ''}">${f[2] ? `<p class="fname">${U.esc(f[2])}</p>` : ''}<div class="formula">${U.inline(f[0])}</div>` +
    `<figcaption><table class="syms"><tbody>${f[1].map(s => `<tr><th scope="row">${U.inline(s[0])}</th><td>${U.inline(s[1])}</td></tr>`).join('')}</tbody></table></figcaption></figure>`;

  IOAI.resList = ids => {
    const items = (ids || []).map(id => [id, IOAI.RES[id]]).filter(x => x[1]);
    if (!items.length) return '<p class="empty">No resources linked yet.</p>';
    return items.map(([, r]) => `<a class="res" href="${U.esc(r.u)}" target="_blank" rel="noopener noreferrer"><span class="lv-tag lv-${r.lv}">${r.lv}</span><span class="res-t">${U.esc(r.t)}</span><small>${U.esc(r.kind)}${r.note ? '. ' + U.esc(r.note) : ''}${r.src === 'added' ? ' Not from your guide.' : ''}</small></a>`).join('');
  };

  IOAI.pills = T => `<span class="pill pri-${T.pri}">${IOAI.PRI[T.pri]}</span>` +
    `<span class="pill cat">${T.cat === 'Supporting' ? 'Supporting topic' : 'Official: ' + T.cat}</span>` + (T.r1 ? '<span class="pill r1">Round 1</span>' : '');

  /* ---------- calendar and progress ---------- */
  IOAI.panel = {};
  IOAI.panel.calendar = () => {
    const t = U.today(), ym = IOAI.ui.cal || t.slice(0, 7);
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
    const ms = new Set(P.milestones().map(x => x.date));
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="cd blank"></span>';
    for (let d = 1; d <= days; d++) {
      const ds = `${y}-${U.pad(m)}-${U.pad(d)}`, type = P.dayType(ds), n = P.peekTasks(ds).length;
      const cls = ['cd', 't-' + type];
      if (ds === t) cls.push('today');
      if (ds === IOAI.ui.sel) cls.push('sel');
      const label = `${U.fmt(ds, 'day')}: ${P.TYPES[type]}${n ? ', ' + U.plural(n, 'task') : ''}${ms.has(ds) ? ', milestone' : ''}`;
      cells += `<button class="${cls.join(' ')}" data-do="cal-day" data-d="${ds}" aria-label="${U.esc(label)}" title="${U.esc(label)}">${d}${n ? '<i class="dot"></i>' : ''}${ms.has(ds) ? '<i class="mdot"></i>' : ''}</button>`;
    }
    const prev = U.ymd(new Date(y, m - 2, 1)).slice(0, 7), next = U.ymd(new Date(y, m, 1)).slice(0, 7);
    const cal = `<section aria-label="Calendar"><div class="cal-head"><h2 class="h-panel">${U.MONTHS[m - 1]} ${y}</h2><div class="row">` +
      `<button class="icon-btn" data-do="cal-month" data-ym="${prev}" aria-label="Previous month">${U.icon('left', 18)}</button>` +
      `<button class="icon-btn" data-do="cal-month" data-ym="${next}" aria-label="Next month">${U.icon('right', 18)}</button></div></div>` +
      `<div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span class="dn">${x}</span>`).join('')}${cells}</div>` +
      `<div class="cal-key"><span><i style="box-shadow:inset 0 0 0 1.5px var(--sky)"></i>Buffer</span><span><i style="background:var(--coral)"></i>Exam block</span><span><i style="background:var(--sky);height:3px;border-radius:2px"></i>Light</span><span><i style="background:var(--yellow)"></i>Milestone</span><span><i style="background:var(--mint)"></i>Has tasks</span><span>Grey: rest</span></div>` +
      `<p class="small muted" style="margin-top:8px">Pick a day to open it in the planner.</p></section>`;
    return cal;
  };

  /* Progress as coloured bars, one per area, under a single overall figure. */
  IOAI.panel.progress = () => {
    const row = (href, attrs, name, pct, color, note) => `<li><a class="perf-row" href="${href}"${attrs}><span class="pr-name">${name}</span><span class="pr-pct num">${pct}%</span>` +
      `<span class="pr-bar"><i style="width:${pct}%;background:var(--${color})"></i></span><span class="pr-note">${note}</span></a></li>`;
    const areas = IOAI.AREAS.map(a => {
      const ts = P.areaTopics(a.id), done = P.countDone(ts), written = ts.filter(t => IOAI.LESSONS[t.id]).length;
      return row('#/curriculum', ` data-do="cur-area" data-area="${a.id}"`, a.name, P.areaProgress(a.id), a.color, `${done} of ${ts.length} understood${written ? '' : ', not written yet'}`);
    }).join('');
    const mocks = IOAI.store.s.mocks.length, ex = Object.keys(IOAI.store.s.exercises).length;
    return `<section aria-label="Progress"><h2 class="h-panel">Progress</h2>` +
      `<a class="overall" href="#/curriculum"><span class="ov-num num">${P.overall()}%</span><span class="ov-txt">of the essential and important topics, across every level</span></a>` +
      `<ul class="perf-list">${areas}${row('#/ioai', '', 'Competition practice', P.competition(), 'line-2', `${U.plural(ex, 'exercise')}, ${U.plural(mocks, 'mock exam')}`)}</ul></section>`;
  };

  IOAI.act['cal-month'] = el => { IOAI.ui.cal = el.dataset.ym; IOAI.ui.calKeep = true; IOAI.refresh(); };
  IOAI.act['cal-day'] = el => { IOAI.closeDrawer(); IOAI.go('planner/' + el.dataset.d); };
  IOAI.act['cur-area'] = el => {
    const lv = IOAI.LEVELS.filter(l => l.area === el.dataset.area).map(l => l.n);
    IOAI.ui.cur = Object.assign(IOAI.ui.cur || {}, { level: lv.length === 1 ? String(lv[0]) : 'all' });
    IOAI.ui.openLv = new Set(lv);
    IOAI.closeDrawer();
    IOAI.go('curriculum');
  };
})();
