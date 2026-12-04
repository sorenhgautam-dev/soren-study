/* Router, sidebar, header search, event wiring and the one-second clock. Loaded last. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan, store = IOAI.store;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {}; IOAI.inp = IOAI.inp || {}; IOAI.sub = IOAI.sub || {};
  IOAI.ui = IOAI.ui || {};

  /* Five sections. Revise holds revision, mistakes, the formula sheet and mock exams (see IOAI.reviseTabs);
     each of those views sets nav: 'revision' so the right section lights up. Settings sits at the foot. */
  const NAV = [['home', 'Today', 'home'], ['curriculum', 'Lessons', 'book'], ['planner', 'Planner', 'calendar'], ['revision', 'Revise', 'repeat'], ['ioai', 'IOAI 2027', 'trophy']];

  function route() {
    let h = location.hash.replace(/^#\/?/, '');
    try { h = decodeURIComponent(h); } catch (e) { /* keep raw */ }
    const parts = h.split('/').filter(Boolean);
    return { name: parts[0] || 'home', args: parts.slice(1) };
  }
  IOAI.go = path => { const target = '#/' + path; if (location.hash === target || (path === '' && (location.hash === '' || location.hash === '#/'))) IOAI.refresh(); else location.hash = target; };

  /* Page header: title, one line of context, then search and the calendar and progress drawer.
     The revision count lives on the Revise link in the sidebar, so it is not repeated here. */
  IOAI.head = (title, sub) => {
    const tool = (tab, ic, label) => `<button class="tool-btn${IOAI.ui.drawer === tab ? ' on' : ''}" data-do="drawer" data-tab="${tab}" aria-expanded="${IOAI.ui.drawer === tab}" aria-controls="drawer">${U.icon(ic, 18)}<span>${label}</span></button>`;
    return `<header class="top"><div><h1 class="h-page">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="top-tools">` +
      `<div class="search" role="search">${U.icon('search', 18)}<input id="gsearch" type="search" placeholder="Search lessons  ( / )" autocomplete="off" data-in="gsearch" aria-label="Search lessons"><div class="results" id="gresults" hidden></div></div>` +
      tool('calendar', 'calendar', 'Calendar') + tool('progress', 'sigma', 'Progress') + `</div></header>`;
  };

  /* ---------- the calendar and progress drawer (opens over the page; nothing is permanently on screen) ---------- */
  let drawerOpener = null, drawerTimer = 0;
  IOAI.renderDrawer = () => {
    const d = document.getElementById('drawer'), sc = document.getElementById('scrim'), tab = IOAI.ui.drawer;
    clearTimeout(drawerTimer);
    if (!tab) {
      d.classList.remove('open'); sc.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); d.inert = true;
      drawerTimer = setTimeout(() => { if (!IOAI.ui.drawer) { d.hidden = true; sc.hidden = true; d.innerHTML = ''; } }, IOAI.fx.level() === 'off' ? 0 : 240);
      return;
    }
    d.innerHTML = `<div class="drawer-head"><div class="segs" role="group" aria-label="Show">${[['calendar', 'Calendar'], ['progress', 'Progress']].map(([k, l]) => `<button class="seg${tab === k ? ' on' : ''}" data-do="drawer" data-tab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>` +
      `<button class="icon-btn" data-do="drawer-close" aria-label="Close">${U.icon('x', 20)}</button></div>` +
      `<div class="drawer-body">${tab === 'calendar' ? IOAI.panel.calendar() : IOAI.panel.progress()}</div>`;
    d.hidden = false; sc.hidden = false; d.inert = false; d.removeAttribute('aria-hidden');
    requestAnimationFrame(() => { d.classList.add('open'); sc.classList.add('open'); });
  };
  IOAI.act.drawer = el => {
    const was = IOAI.ui.drawer;
    if (!was) drawerOpener = el;
    IOAI.ui.drawer = el.dataset.tab;
    IOAI.renderDrawer();
    document.querySelectorAll('.tool-btn').forEach(b => { const on = b.dataset.tab === IOAI.ui.drawer; b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); });
    if (!was) { const f = document.querySelector('#drawer .seg.on'); if (f) f.focus(); }
  };
  IOAI.closeDrawer = () => {
    if (!IOAI.ui.drawer) return;
    IOAI.ui.drawer = null; IOAI.renderDrawer();
    document.querySelectorAll('.tool-btn').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); });
    if (drawerOpener && document.contains(drawerOpener)) drawerOpener.focus();
    drawerOpener = null;
  };
  IOAI.act['drawer-close'] = () => IOAI.closeDrawer();

  function side(active, page) {
    const due = IOAI.srs.dueOn(U.today()).length, next = P.nextWritten();
    const link = ([id, label, ic], n) => `<a href="#/${id === 'home' ? '' : id}" class="${active === id ? 'on' : ''}"${active === id ? ' aria-current="page"' : ''}>${U.icon(ic)}<span class="nav-label">${label}</span>${n ? `<span class="badge">${n}<span class="sr"> due</span></span>` : ''}</a>`;
    const mark = `<svg class="brand-mark" width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M13 16 L8 8"/><path d="M18 14 V5"/><path d="M23 16 L28 8"/></g>` +
      `<circle cx="8" cy="7" r="3.4" fill="#A6D9CF"/><circle cx="18" cy="4.5" r="3.4" fill="#EE7355"/><circle cx="28" cy="7" r="3.4" fill="#A9C3EC"/>` +
      `<circle cx="18" cy="23" r="10.5" fill="#F4C54F"/></svg>`;
    return `<a class="brand" href="#/">${mark}<span class="brand-name">IOAI 2027<small>Study dashboard</small></span></a>` +
      `<nav class="nav nav-main" aria-label="Sections">${NAV.map(x => link(x, x[0] === 'revision' ? due : 0)).join('')}</nav>` +
      /* Home already leads with today's plan and a lesson page is already a lesson, so the shortcut shows only elsewhere. */
      `<div class="side-foot">${next && page !== 'home' && page !== 'lesson' ? `<div class="side-card">${IOAI.fx.mascot('idle', 66)}<p>Next lesson</p><h2>${U.esc(next.title)}</h2><a class="btn sm" href="#/lesson/${next.id}">Continue</a></div>` : ''}` +
      `<nav class="nav nav-foot" aria-label="Settings">${link(['settings', 'Settings', 'sliders'])}</nav></div>`;
  }

  let lastKey = null, enterTimer = 0;
  IOAI.refresh = () => {
    const r = route(), known = !!IOAI.views[r.name], name = known ? r.name : 'home', v = IOAI.views[name];
    if (name !== 'planner') IOAI.ui.sel = null;
    IOAI.ui.softEnter = false;
    let html;
    try { html = v.render(...r.args); } catch (e) { console.error(e); html = IOAI.head('Something went wrong') + `<p class="card">This page could not be shown (${U.esc(e.message)}). <a href="#/">Go to Home</a></p>`; }
    const key = location.hash, anim = key !== lastKey; lastKey = key;
    /* A new page fades in; moving between stages of one lesson slides only the stage (softEnter). */
    document.getElementById('main').innerHTML = `<div class="${anim && !IOAI.ui.softEnter ? 'view' : ''}">${html}</div>`;
    if (anim) {
      document.body.classList.remove('entering'); void document.body.offsetWidth; document.body.classList.add('entering');
      clearTimeout(enterTimer); enterTimer = setTimeout(() => document.body.classList.remove('entering'), 1500);
    }
    /* Going to another page closes the drawer; staying on the page keeps it open and up to date. */
    if (anim && IOAI.ui.drawer) IOAI.closeDrawer();
    else if (IOAI.ui.drawer) { try { IOAI.renderDrawer(); } catch (e) { console.error(e); } }
    document.getElementById('side').innerHTML = side(v.nav || name, name);
    const t = typeof v.title === 'function' ? v.title(...r.args) : v.title;
    document.title = (t ? t + ' · ' : '') + 'IOAI 2027';
    const st = document.querySelector('.subnav a.on'); if (st) st.parentNode.scrollLeft = Math.max(0, st.offsetLeft - 18);
    tick();
    IOAI.fx.after(anim);
    if (IOAI.mountLabs) { try { IOAI.mountLabs(document.getElementById('main')); } catch (e) { console.error(e); } }
    if (IOAI.game) IOAI.game.check();
  };

  /* ---------- events ---------- */
  const hideResults = () => { const b = document.getElementById('gresults'); if (b) { b.hidden = true; b.innerHTML = ''; } };
  IOAI.inp.gsearch = el => {
    const box = document.getElementById('gresults'), q = el.value.trim();
    if (!q) { hideResults(); return; }
    const hits = IOAI.search(q).slice(0, 8);
    box.innerHTML = hits.length ? hits.map(t => `<a href="#/lesson/${t.id}"><span>${U.esc(t.title)}</span><small>Level ${t.level}, ${IOAI.PRI[t.pri]}${IOAI.LESSONS[t.id] ? '' : ', outline'}</small></a>`).join('') : '<p>No lessons match.</p>';
    box.hidden = false;
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-do]');
    if (el) { if (el.disabled) return; const fn = IOAI.act[el.dataset.do]; if (fn) { e.preventDefault(); fn(el, e); } return; }
    if (!e.target.closest('.search')) hideResults();
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el && IOAI.chg[el.dataset.ch]) IOAI.chg[el.dataset.ch](el, e); });
  document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && IOAI.inp[el.dataset.in]) IOAI.inp[el.dataset.in](el, e); });
  document.addEventListener('submit', e => { const f = e.target.closest('form[data-sub]'); if (f && IOAI.sub[f.dataset.sub]) { e.preventDefault(); IOAI.sub[f.dataset.sub](f, e); } });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'gsearch') {
      if (e.key === 'Enter') { const a = document.querySelector('#gresults a'); if (a) location.hash = a.getAttribute('href'); }
      if (e.key === 'Escape') { e.target.value = ''; hideResults(); }
      return;
    }
    if (e.key === 'Escape' && IOAI.ui.drawer) { e.preventDefault(); IOAI.closeDrawer(); return; }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { const i = document.getElementById('gsearch'); if (i) { e.preventDefault(); i.focus(); } }
  });

  /* ---------- clock: countdowns, task timers, mock timer, day rollover ---------- */
  let lastDay = U.today();
  function tick() {
    const today = U.today();
    if (today !== lastDay) { lastDay = today; if (!store.s.filled[today] && !P.peekTasks(today).length) P.autofill(today); IOAI.refresh(); return; }
    document.querySelectorAll('[data-count]').forEach(el => {
      const ms = Math.max(0, U.parse(el.dataset.count) - Date.now());
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      el.innerHTML = (el.dataset.nodays ? '' : `<b>${d}</b><span>d</span>`) + `<b>${U.pad(h)}</b><span>h</span><b>${U.pad(m)}</b><span>m</span><b>${U.pad(s)}</b><span>s</span>`;
    });
    document.querySelectorAll('[data-run]').forEach(el => { const f = P.findTask(el.dataset.run); if (f && f.t.run) el.textContent = U.mins(f.t.actual + (Date.now() - f.t.run) / 60000); });
    if (IOAI.mockTick && /^#\/mock\/?$/.test(location.hash)) IOAI.mockTick();
  }

  /* ---------- start ---------- */
  store.load();
  document.documentElement.dataset.theme = store.s.settings.theme === 'light' ? 'light' : 'dark';
  IOAI.fx.apply();
  try { window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => IOAI.refresh()); } catch (e) { /* older browsers */ }
  IOAI.build();
  const t = U.today();
  if (!store.s.filled[t] && !P.peekTasks(t).length) P.autofill(t);
  window.addEventListener('hashchange', () => { IOAI.refresh(); window.scrollTo(0, 0); });
  IOAI.refresh();
  setInterval(tick, 1000);
})();
