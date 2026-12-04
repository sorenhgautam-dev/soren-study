/* Motion and Neo, the study buddy.
   Animations answer what you do: picking an answer, ticking a task, passing a quiz, moving between stages.
   Settings → Appearance sets the level (full, calm or off); the system's reduced-motion setting means off.
   Loaded after util.js and store.js, before the views. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U;
  const FX = IOAI.fx = {};
  IOAI.ui = IOAI.ui || {};
  IOAI.act = IOAI.act || {};

  FX.level = () => {
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* very old browser */ }
    if (reduce) return 'off';
    const m = IOAI.store && IOAI.store.s && IOAI.store.s.settings.motion;
    return m === 'calm' || m === 'off' ? m : 'full';
  };
  FX.osReduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  FX.apply = () => { document.documentElement.dataset.motion = FX.level(); };

  /* ---------- Neo: a small neuron with three dendrites ----------
     moods: idle (blinks), wave (hello), cheer (passed), hmm (not yet), sleep (rest day), think */
  const K = '#17181A';
  FX.mascot = (mood, size, label) => {
    const s = size || 96;
    return `<svg class="neo neo-${mood || 'idle'}" width="${s}" height="${s}" viewBox="0 0 120 120" role="img" aria-label="${U.esc(label || 'Neo, your study buddy')}">` +
      `<ellipse class="neo-shadow" cx="60" cy="113" rx="26" ry="4.5"/>` +
      `<g class="neo-all">` +
      `<g class="neo-ant" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"><path d="M46 46 Q41 32 32 24"/><path d="M60 42 V20"/><path d="M74 46 Q79 32 88 24"/>` +
      `<circle cx="31" cy="22" r="6.5" fill="#A6D9CF" stroke-width="3"/><circle cx="60" cy="15" r="6.5" fill="#EE7355" stroke-width="3"/><circle cx="89" cy="22" r="6.5" fill="#A9C3EC" stroke-width="3"/></g>` +
      `<path class="neo-arm neo-arm-l" d="M30 78 Q17 76 13 65" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path class="neo-arm neo-arm-r" d="M90 78 Q103 76 107 65" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<ellipse class="neo-body" cx="60" cy="75" rx="34" ry="31" stroke="${K}" stroke-width="3.5"/>` +
      `<g class="neo-eyes"><ellipse cx="48" cy="71" rx="4.6" ry="6.2" fill="${K}"/><ellipse cx="72" cy="71" rx="4.6" ry="6.2" fill="${K}"/><circle cx="49.7" cy="68.6" r="1.6" fill="#fff"/><circle cx="73.7" cy="68.6" r="1.6" fill="#fff"/></g>` +
      `<g class="neo-happy" fill="none" stroke="${K}" stroke-width="3.2" stroke-linecap="round"><path d="M43 73 Q48 66 53 73"/><path d="M67 73 Q72 66 77 73"/></g>` +
      `<g class="neo-shut" fill="none" stroke="${K}" stroke-width="3.2" stroke-linecap="round"><path d="M43 71 Q48 76 53 71"/><path d="M67 71 Q72 76 77 71"/></g>` +
      `<g fill="#EE7355" opacity=".5"><circle cx="39" cy="82" r="5"/><circle cx="81" cy="82" r="5"/></g>` +
      `<path class="neo-smile" d="M53 83 Q60 90 67 83" fill="none" stroke="${K}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path class="neo-open" d="M52 82 Q60 96 68 82 Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path class="neo-flat" d="M54 86 H66" stroke="${K}" stroke-width="3.2" stroke-linecap="round"/>` +
      `</g><g class="neo-z"><text x="90" y="34">z</text><text x="100" y="20">z</text></g></svg>`;
  };

  /* ---------- confetti and sparkles: small flat shapes in the palette ---------- */
  const COLS = ['#F4C54F', '#A6D9CF', '#EE7355', '#A9C3EC', '#F2E9D8'];
  FX.burst = (el, o) => {
    o = o || {};
    if (!el || FX.level() !== 'full') return;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return;
    const n = o.n || 34, t = o.t || 1.1, x0 = r.left + r.width * (o.x == null ? 0.5 : o.x), y0 = r.top + r.height * (o.y == null ? 0.3 : o.y);
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = o.ring ? Math.random() * 2 * Math.PI : -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      const d = (o.dist || 180) * (0.45 + Math.random() * 0.75);
      html += `<i class="fx-bit ${['sq', 'dot', 'tri', 'bar'][i % 4]}" style="left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;background:${COLS[i % COLS.length]};` +
        `--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;--fall:${o.fall == null ? 90 : o.fall}px;` +
        `--rot:${Math.round((Math.random() - 0.5) * 720)}deg;--t:${(t * (0.8 + Math.random() * 0.4)).toFixed(2)}s;--s:${o.size || 1}"></i>`;
    }
    const layer = document.createElement('div');
    layer.className = 'fx-layer'; layer.setAttribute('aria-hidden', 'true'); layer.innerHTML = html;
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), t * 1300 + 300);
  };
  const sparkle = el => FX.burst(el, { n: 12, ring: true, dist: 44, fall: 8, t: 0.7, size: 0.75 });

  /* ---------- numbers that count up when a page opens ---------- */
  FX.countUp = root => {
    if (FX.level() === 'off' || !root) return;
    root.querySelectorAll('[data-countup]').forEach(el => {
      const to = Number(el.dataset.countup);
      if (!isFinite(to) || to <= 0) return;
      const t0 = performance.now(), dur = to > 50 ? 900 : 650;
      const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  };

  /* ---------- after every redraw: play the animation for what just happened ---------- */
  const smooth = () => (FX.level() === 'off' ? 'auto' : 'smooth');
  FX.after = entered => {
    FX.navPending = false;
    FX.apply();
    if (entered) FX.countUp(document.getElementById('main'));
    const f = IOAI.ui.fx; IOAI.ui.fx = null;
    if (!f) return;
    if (f.kind === 'pick' && f.key === 'daily') {
      const opt = document.querySelector(f.ok ? '.daily .opt.right' : '.daily .opt.wrong');
      if (opt) { opt.classList.add('just'); if (f.ok) sparkle(opt); }
      const c = document.querySelector('.combo.hot'); if (c && f.ok) c.classList.add('just');
    }
    if (f.kind === 'daily-done') { const el = document.querySelector('.daily-done, .sq-topic[open]'); if (el) setTimeout(() => FX.burst(el, { n: 50, dist: 220 }), 200); }
    if (f.kind === 'pick') {
      const card = document.querySelector(`.qcard[data-key="${f.key}"]`);
      if (card) {
        card.classList.add('answered-now');
        const opt = card.querySelector(f.ok ? '.opt.right' : '.opt.wrong');
        if (opt) { opt.classList.add('just'); if (f.ok) sparkle(opt); }
      }
      const res = document.querySelector('.qresult');
      if (f.last && res) {
        res.classList.add('fresh');
        FX.countUp(res);
        setTimeout(() => {
          res.scrollIntoView({ behavior: smooth(), block: 'center' });
          if (f.passed) setTimeout(() => FX.burst(res, f.hard ? { n: 80, dist: 280, t: 1.4 } : { n: 44, dist: 210 }), 520);
        }, f.ok ? 260 : 420);
      } else {
        const next = document.querySelector('.qcard.current');
        if (next) { next.classList.add('reveal'); setTimeout(() => next.scrollIntoView({ behavior: smooth(), block: 'nearest' }), 380); }
      }
    }
    if (f.kind === 'tick') {
      const el = document.querySelector(`[data-ch="task-done"][data-t="${f.t}"]`);
      if (el && el.checked) { el.classList.add('just'); sparkle(el); }
      const fm = document.querySelector('.plan .focus-main');
      if (fm) fm.classList.add('advance');
      const tasks = IOAI.plan.peekTasks(f.d);
      if (el && el.checked && tasks.length && tasks.every(x => x.done)) {
        setTimeout(() => { FX.burst(document.querySelector('.plan') || el, { n: 50, dist: 220 }); U.toast('Today’s plan is done.'); }, 250);
      }
    }
    if (f.kind === 'status') {
      const b = document.querySelector('.seg.on');
      if (b) { b.classList.add('just'); FX.burst(b, f.st === 'mastered' ? { n: 70, dist: 260, t: 1.4 } : { n: 26, dist: 150 }); }
    }
    if (f.kind === 'hello') { const n = document.querySelector('.plan .neo'); if (n) FX.burst(n, { n: 20, dist: 120, y: 0.2 }); }
  };

  /* Remember what is about to happen, so it can be animated after the page redraws.
     Capture-phase listeners run before the app's own handlers, which redraw the page. */
  document.addEventListener('change', e => {
    const el = e.target;
    if (el && el.matches && el.matches('[data-ch="task-done"]') && el.checked) IOAI.ui.fx = { kind: 'tick', t: el.dataset.t, d: el.dataset.d };
  }, true);
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-do="set-status"]');
    if (!el) return;
    const st = el.dataset.st, r = IOAI.peek(el.dataset.id);
    if ((st === 'understood' || st === 'mastered') && r.status !== st && (st !== 'mastered' || (r.q2 && r.q2.passed))) IOAI.ui.fx = { kind: 'status', st };
  }, true);

  /* Arrow keys move between lesson stages. */
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    const link = document.querySelector(`.stage-nav [data-key="${e.key === 'ArrowRight' ? 'next' : 'prev'}"]`);
    if (link && !FX.navPending) { e.preventDefault(); FX.navPending = true; link.click(); setTimeout(() => { FX.navPending = false; }, 400); }
  });
})();
