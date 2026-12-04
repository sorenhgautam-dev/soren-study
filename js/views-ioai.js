/* IOAI competition preparation, mapped to the official syllabus. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {};

  const avg = ids => { const ts = ids.filter(id => IOAI.TOPIC[id]); return ts.length ? Math.round(100 * ts.reduce((a, id) => a + P.weight(id), 0) / ts.length) : 0; };
  const links = ids => ids.filter(id => IOAI.TOPIC[id]).map(id => `<a href="#/lesson/${id}">${U.esc(IOAI.TOPIC[id].title)}</a>${IOAI.LESSONS[id] ? '' : ' <span class="muted small">(outline)</span>'}`).join('<br>');

  /* The main quest: three medals, each a real standard (js/game.js). */
  function medalTrack() {
    if (!IOAI.game) return '';
    const ms = IOAI.game.medals();
    return `<section class="card medal-track"><div class="card-head"><h2 class="h-card">Main quest: the medal track</h2><span class="muted small">Each medal is a real standard, not a reward for clicking</span></div><div class="medals">` +
      ms.map((m, i) => {
        const locked = i > 0 && !ms[i - 1].done;
        return `<div class="medal-card${m.done ? ' earned' : ''}${locked ? ' locked' : ''}"><div class="medal-h"><span class="medal m-${m.id}" aria-hidden="true">${m.done ? U.icon('check', 22) : `<span class="num">${m.pct}%</span>`}</span>` +
          `<div><p class="medal-name">${m.name}${m.done ? ' <span class="pill plain">Earned</span>' : ''}</p><p class="small muted">${U.esc(m.title)}</p></div></div><ul class="medal-steps">` +
          m.steps.map(st => `<li class="${st.ok ? 'ok' : ''}"><span class="ms-tick" aria-hidden="true">${st.ok ? U.icon('check', 14) : ''}</span><span>${U.esc(st.label)}<span class="small muted"> · ${U.esc(st.text)}</span></span></li>`).join('') +
          `</ul>${locked ? `<p class="small muted">Unlocks after ${ms[i - 1].name}.</p>` : ''}</div>`;
      }).join('') + `</div><p class="small muted mt">Gold grows with the course: when new lessons are written, mastering them becomes part of it.</p></section>`;
  }

  IOAI.views.ioai = {
    title: 'IOAI 2027',
    render() {
      const t = U.today(), s = IOAI.store.s;
      let h = IOAI.head('IOAI 2027 competition', 'Singapore, 4 to 10 July 2027. Everything here is mapped to the official IOAI 2026 syllabus, the latest published. The 2027 syllabus is expected to be very similar.') + (IOAI.ioaiTabs ? IOAI.ioaiTabs('ioai') : '');
      h += medalTrack();

      h += `<div class="grid g2"><section class="block yellow"><h2 class="k-title">The official sources</h2><p style="margin-top:10px">The syllabus is the source of truth. Topics not listed in it are excluded from the competition. Theory means understanding how it works; Practice means using it in code; Both means both.</p>` +
        `<div class="row mt"><a class="btn" href="${IOAI.RES['ioai-syllabus'].u}" target="_blank" rel="noopener noreferrer">${U.icon('ext', 16)}Official syllabus (PDF)</a><a class="btn ghost" href="${IOAI.RES['ioai-site'].u}" target="_blank" rel="noopener noreferrer">${U.icon('ext', 16)}IOAI website</a></div>` +
        `<p class="small" style="margin-top:12px">Past competition tasks are published on the IOAI website. Work through them in the final weeks, under time limits.</p></section>`;
      const r1ids = IOAI.ROUND1.flatMap(x => x[1].map(y => y[1]));
      h += `<section class="card"><div class="card-head"><h2 class="h-card">National Round 1</h2><span class="muted small num">${avg(r1ids)}% ready</span></div>` +
        IOAI.ROUND1.map(([name, items]) => { const ids = items.map(x => x[1]); return `<div class="perf"><span>${U.esc(name)}</span>${U.bar(avg(ids))}<span class="num">${P.countDone(ids.map(id => IOAI.TOPIC[id]))}/${ids.length}</span></div>`; }).join('') +
        `<p class="small muted mt">Round 1 needs theory-level understanding. Its date is not set${U.isDate(s.settings.round1Date) ? `: ${U.fmt(s.settings.round1Date)}` : '. Add it in <a href="#/settings">Settings</a> once you know it'}.</p>` +
        `<div class="row mt"><a class="btn sm" href="#/round1">Open the Round 1 course</a><button class="btn ghost sm" data-do="mock-r1">Start a Round 1 mock exam</button></div></section></div>`;

      /* syllabus map */
      h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Syllabus map</h2><span class="muted small">Every official line, its category, and where this dashboard teaches it</span></div><div style="overflow-x:auto"><table class="syl-table"><thead><tr><th>Syllabus line</th><th>Category</th><th>Priority</th><th>Where to learn it</th><th>Progress</th></tr></thead><tbody>`;
      IOAI.SYLLABUS.forEach(sec => {
        h += `<tr class="topic-row"><td colspan="5">${sec.n}. ${U.esc(sec.name)}</td></tr>`;
        sec.topics.forEach(([topic, lines]) => lines.forEach(([name, cat, r1, ids]) => {
          const p = avg(ids);
          h += `<tr><td>${U.esc(name)}<br><span class="muted small">${U.esc(topic)}</span></td><td>${cat}</td><td><span class="pill pri-${r1 ? 'E' : 'I'}">${r1 ? 'Essential' : 'Important'}</span>${r1 ? ' <span class="pill r1">Round 1</span>' : ''}</td><td>${links(ids)}</td><td><div class="mini-bar">${U.bar(p)}</div><span class="small muted num">${p}%</span></td></tr>`;
        }));
      });
      h += `</tbody></table></div><p class="small muted mt">The syllabus notes that task data can be text, tabular, image, audio, video or time series. Topics marked Optional elsewhere in the dashboard (for example reinforcement learning and naive Bayes) are not in the syllabus.</p></section>`;

      /* exercises */
      const ex = IOAI.EXERCISES || [];
      h += `<section class="card mt"><div class="card-head"><h2 class="h-card">Practical coding exercises</h2><span class="muted small">${Object.keys(s.exercises).length} of ${ex.length} done. Run them in Jupyter or Google Colab.</span></div>` +
        ex.map(e => `<details class="ex"><summary><span><b>${U.esc(e.title)}</b><span class="li-sub">${U.esc(e.r1)}, about ${e.mins} min</span></span>${s.exercises[e.id] ? '<span class="pill r1">Done</span>' : '<span class="pill plain">To do</span>'}</summary><div class="ex-body prose">` +
          `<p>${U.inline(e.goal)}</p><ol>${e.steps.map(x => `<li>${U.inline(x)}</li>`).join('')}</ol><p><strong>Hint.</strong> ${U.inline(e.hint)}</p>` +
          `<details><summary class="link" style="cursor:pointer;margin-top:10px">Show the solution</summary><pre class="code"><code>${U.esc(e.code.join('\n'))}</code></pre></details>` +
          `<p class="small muted">Related lessons: ${e.lessons.filter(id => IOAI.TOPIC[id]).map(id => `<a href="#/lesson/${id}">${U.esc(IOAI.TOPIC[id].title)}</a>`).join(', ')}</p>` +
          `<label class="chk" style="margin-top:12px"><input type="checkbox" class="tick" data-ch="ex-done" data-id="${e.id}"${s.exercises[e.id] ? ' checked' : ''}> I solved it without looking at the solution</label></div></details>`).join('') + `</section>`;

      /* weakness analysis and timeline */
      const lines = [];
      IOAI.SYLLABUS.forEach(sec => sec.topics.forEach(([, ls]) => ls.forEach(([name, , r1, ids]) => { const w = ids.filter(id => IOAI.TOPIC[id]); const weak = P.weak().filter(x => w.includes(x.t.id)); if (weak.length) lines.push({ name, r1, why: weak.map(x => x.t.title + ': ' + x.why).join('; ') }); })));
      h += `<div class="grid g2 mt"><section class="card"><div class="card-head"><h2 class="h-card">Weakness analysis</h2></div>` +
        (lines.length ? `<ul class="list">${lines.slice(0, 8).map(x => `<li class="li-row"><span class="li-main"><span class="li-title">${U.esc(x.name)}${x.r1 ? ' <span class="pill r1">Round 1</span>' : ''}</span><span class="li-sub">${U.esc(x.why)}</span></span></li>`).join('')}</ul>` : '<p class="empty">No weak syllabus lines yet. Quiz answers, flags and mistakes feed this list.</p>') + '</section>';
      const ms = P.milestones(), nextIdx = ms.findIndex(m => m.date >= t);
      h += `<section class="card"><div class="card-head"><h2 class="h-card">Preparation timeline</h2><span class="muted small">Suggested, adjust as you go</span></div><ol class="timeline">${ms.map((m, k) => `<li class="${m.date < t ? 'past' : k === nextIdx ? 'next' : ''}"><span class="tl-date">${U.fmt(m.date, 'short')} ${m.date.slice(0, 4)}</span><span class="tl-dot"></span><span>${U.esc(m.title)}</span></li>`).join('')}</ol></section></div>`;
      return h;
    }
  };
  IOAI.chg['ex-done'] = el => {
    const s = IOAI.store.s;
    if (el.checked) { s.exercises[el.dataset.id] = U.today(); IOAI.logActivity(); } else delete s.exercises[el.dataset.id];
    IOAI.store.save(); U.toast(el.checked ? 'Exercise marked as solved.' : 'Exercise marked as to do.'); IOAI.refresh();
  };
  IOAI.act['mock-r1'] = () => { IOAI.ui.mockCfg = { scope: 'r1', n: 20, mins: 30, mix: 'mixed' }; IOAI.go('mock'); };
})();
