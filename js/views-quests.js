/* Side quests: IOI and IBO (data/sidequests.js), beside the main IOAI course.
   IOAI is the main quest. Side quests take a small, set share of study time (Settings), and any
   topic IOAI already teaches is learned in the IOAI lesson: the side quest points there and adds
   only what that olympiad needs beyond it. Each topic has three quick checks; getting all three
   right marks it done. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan, G = IOAI.game;
  const S = () => IOAI.store.s;
  const QUESTS = () => IOAI.QUESTS || [];

  IOAI.questTopic = tid => { for (const q of QUESTS()) for (const a of q.areas) for (const t of a.topics) if (t.id === tid) return { q, a, t }; return null; };
  const rec = tid => S().quests[tid] || (S().quests[tid] = { done: false, ans: {} });
  const peek = tid => S().quests[tid] || { done: false, ans: {} };
  /* A topic IOAI already teaches counts as done once those IOAI lessons are understood. */
  const covered = t => (t.overlap || []).length > 0 && t.overlap.every(id => P.isDone(id));
  const isDone = t => peek(t.id).done || covered(t);
  IOAI.questProgress = q => { const ts = q.areas.flatMap(a => a.topics); return { done: ts.filter(isDone).length, total: ts.length }; };
  IOAI.questActive = () => { const w = Number(S().settings.sideWhich) || 0; return QUESTS().filter(q => (w === 0 || (w === 1 && q.id === 'ioi') || (w === 2 && q.id === 'ibo'))); };
  /* The next topic to study in a quest, skipping what IOAI lessons will cover. */
  IOAI.questNext = q => q.areas.flatMap(a => a.topics).find(t => !isDone(t) && !(t.overlap || []).length) || null;

  IOAI.ioaiTabs = cur => {
    const tab = (href, label) => `<a href="#/${href}" class="${cur === href ? 'on' : ''}"${cur === href ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<nav class="subnav no-print" aria-label="Competitions">${tab('ioai', 'IOAI 2027: main quest')}${QUESTS().map(q => tab('quests/' + q.id, `${q.short}: side quest`)).join('')}</nav>`;
  };

  function checks(t) {
    const r = peek(t.id);
    return `<div class="sq-checks"><h4 class="h-mini">Check yourself</h4>` + (t.check || []).map((c, k) => {
      const a = r.ans[k], answered = a != null, order = G.order(`${t.id}:${k}`, c[1].length);
      return `<div class="sq-q"><p class="sq-qt">${k + 1}. ${U.inline(c[0])}</p><div class="opts sm">` +
        order.map(o => `<button class="opt${answered ? (o === 0 ? ' right' : o === a ? ' wrong' : ' dim') : ''}" data-do="sq-pick" data-t="${t.id}" data-k="${k}" data-o="${o}"${answered && a === 0 ? ' disabled' : ''}>${U.inline(c[1][o])}</button>`).join('') +
        `</div>${answered ? `<p class="why ${a === 0 ? 'ok' : 'no'}"><b>${a === 0 ? 'Right.' : 'Not quite: try again.'}</b> ${a === 0 ? U.inline(c[2]) : ''}</p>` : ''}</div>`;
    }).join('') + `</div>`;
  }

  function topicRow(t) {
    const done = isDone(t), r = peek(t.id), open = IOAI.ui.sqOpen && IOAI.ui.sqOpen.has(t.id);
    const ov = (t.overlap || []).map(id => IOAI.TOPIC[id]).filter(Boolean);
    const links = list => (list || []).map(x => `<li><a href="${U.esc(x[1])}" target="_blank" rel="noopener noreferrer">${U.esc(x[0])}${U.icon('ext', 13)}</a>${x[2] ? ` <span class="pill plain">${U.esc(x[2])}</span>` : ''}</li>`).join('');
    return `<details class="sq-topic${done ? ' done' : ''}" data-sq="${t.id}"${open ? ' open' : ''}><summary>` +
      `<span class="sdot ${done ? 's-mastered' : r.done === false && Object.keys(r.ans).length ? 's-learning' : 's-none'}"></span>` +
      `<span><span class="tname">${U.esc(t.title)}</span><span class="tcov">${U.esc(t.covers || '')}</span></span>` +
      `<span class="slot">${ov.length ? '<span class="pill r1">Taught in IOAI</span>' : ''}${t.level ? `<span class="pill plain">${U.esc(t.level)}</span>` : ''}</span><span class="tmin">${t.mins} min</span></summary>` +
      `<div class="sq-body"><p class="sq-why">${U.inline(t.why || '')}</p>` +
      (ov.length ? `<p class="sq-ov"><b>Learn it in IOAI first:</b> ${ov.map(T => `<a href="#/lesson/${T.id}">${U.esc(T.title)}</a> <span class="sdot s-${IOAI.peek(T.id).status}" title="${IOAI.statusName(IOAI.peek(T.id).status)}"></span>`).join(', ')}.</p>` : '') +
      `<div class="prose"><p>${ov.length ? '<b>What this olympiad adds:</b> ' : ''}${U.inline(t.extra || '')}</p></div>` +
      `<div class="sq-links">${t.res && t.res.length ? `<div><h4 class="h-mini">Study it with</h4><ul class="link-list">${links(t.res)}</ul></div>` : ''}` +
      `${t.practice && t.practice.length ? `<div><h4 class="h-mini">Practise</h4><ul class="link-list">${links(t.practice)}</ul></div>` : ''}</div>` +
      checks(t) +
      `<div class="row mt"><button class="btn ghost sm${r.done ? ' on' : ''}" data-do="sq-done" data-t="${t.id}" aria-pressed="${!!r.done}">${r.done ? 'Marked done' : 'Mark as done'}</button></div></div></details>`;
  }

  IOAI.views.quests = {
    title: arg => { const q = QUESTS().find(x => x.id === arg) || QUESTS()[0]; return q ? q.short + ' side quest' : 'Side quests'; },
    nav: 'ioai',
    render(arg) {
      const qs = QUESTS(), q = qs.find(x => x.id === arg) || qs[0], st = S().settings;
      if (!q) return IOAI.head('Side quests') + IOAI.ioaiTabs('') + `<section class="card"><p class="empty">The side quests are not loaded yet.</p></section>`;
      const pr = IOAI.questProgress(q), share = Number(st.sideShare), on = IOAI.questActive().includes(q);
      let h = IOAI.head(q.name, `A side quest beside the main IOAI course. ${share ? `Side quests get about ${share}% of your study time` : 'Side quests get no planned time at the moment'}${on ? '' : ', and this one is switched off'}: change it in <a href="#/settings">Settings</a>.`) + IOAI.ioaiTabs('quests/' + q.id);
      h += `<section class="block sky sq-hero"><div><h2 class="k-title">${U.esc(q.short)}: ${U.esc(q.next || '')}</h2><p style="margin-top:8px">${U.inline(q.blurb || '')}</p>` +
        `<p class="small" style="margin-top:8px">IOAI stays the main quest. Where a topic overlaps, you learn it in the IOAI lesson and this page adds only what ${U.esc(q.short)} needs on top.</p>` +
        `<div class="row mt">${q.syllabus ? `<a class="btn" href="${U.esc(q.syllabus)}" target="_blank" rel="noopener noreferrer">${U.icon('ext', 16)}Official syllabus</a>` : ''}${q.site ? `<a class="btn ghost" href="${U.esc(q.site)}" target="_blank" rel="noopener noreferrer">${U.icon('ext', 16)}Website</a>` : ''}</div></div>` +
        `<div class="r1-score"><span class="num">${pr.done}</span><span>of ${pr.total} topics done</span>${U.bar(U.pct(pr.done, pr.total))}</div></section>`;
      h += `<div class="grid g2 mt"><section class="card"><h2 class="h-card">How to start</h2><ol class="sq-start">${(q.howToStart || []).map(x => `<li>${U.inline(x)}</li>`).join('')}</ol></section>`;
      h += q.weights && q.weights.length
        ? `<section class="card"><h2 class="h-card">Theory weighting</h2><div class="mt">${q.weights.map(([k, v]) => `<div class="perf"><span>${U.esc(k)}</span>${U.bar(parseFloat(v) * 3)}<span class="num">${U.esc(v)}</span></div>`).join('')}</div>${q.weightsNote ? `<p class="small muted mt">${U.esc(q.weightsNote)}</p>` : ''}</section></div>`
        : `<section class="card"><h2 class="h-card">Syllabus and sources</h2>${q.weightsNote ? `<p class="small muted mt">${U.esc(q.weightsNote)}</p>` : ''}<ul class="link-list mt">${(q.sources || []).map(x => `<li><a href="${U.esc(x[1])}" target="_blank" rel="noopener noreferrer">${U.esc(x[0])}${U.icon('ext', 13)}</a></li>`).join('')}</ul></section></div>`;
      q.areas.forEach(a => {
        h += `<section class="card mt"><div class="card-head"><h2 class="h-card">${U.esc(a.name)}</h2><span class="muted small num">${a.topics.filter(isDone).length} of ${a.topics.length} done</span></div>${a.topics.map(topicRow).join('')}</section>`;
      });
      if (q.weights && q.weights.length && q.sources) h += `<section class="card mt"><h2 class="h-card">Sources</h2><ul class="link-list mt">${q.sources.map(x => `<li><a href="${U.esc(x[1])}" target="_blank" rel="noopener noreferrer">${U.esc(x[0])}${U.icon('ext', 13)}</a></li>`).join('')}</ul></section>`;
      return h;
    }
  };

  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!d.matches || !d.matches('details.sq-topic')) return;
    IOAI.ui.sqOpen = IOAI.ui.sqOpen || new Set();
    if (d.open) IOAI.ui.sqOpen.add(d.dataset.sq); else IOAI.ui.sqOpen.delete(d.dataset.sq);
  }, true);

  IOAI.act['sq-pick'] = el => {
    const tid = el.dataset.t, k = Number(el.dataset.k), o = Number(el.dataset.o), r = rec(tid), x = IOAI.questTopic(tid);
    if (!x) return;
    r.ans[k] = o;
    IOAI.logActivity();
    const n = (x.t.check || []).length;
    if (!r.done && n && Array.from({ length: n }, (_, i) => r.ans[i] === 0).every(Boolean)) {
      r.done = true; U.toast(`All three right: ${x.t.title} done, +${G.XP.quest} XP.`);
      IOAI.ui.fx = { kind: 'daily-done' };
    }
    IOAI.store.save(); IOAI.refresh();
  };
  IOAI.act['sq-done'] = el => {
    const r = rec(el.dataset.t); r.done = !r.done;
    if (r.done) IOAI.logActivity();
    IOAI.store.save(); U.toast(r.done ? `Marked done: +${G.XP.quest} XP.` : 'No longer marked done.'); IOAI.refresh();
  };
})();
