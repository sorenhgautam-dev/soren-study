/* Settings: dates, study time, unavailable days, milestones, theme and data. */
(function () {
  'use strict';
  const IOAI = window.IOAI, U = IOAI.U, P = IOAI.plan;
  IOAI.views = IOAI.views || {}; IOAI.act = IOAI.act || {}; IOAI.chg = IOAI.chg || {}; IOAI.sub = IOAI.sub || {};
  IOAI.ui = IOAI.ui || {};
  const num = (name, label, val, min, max, step) => `<label class="field"><span>${label}</span><input type="number" data-ch="set" name="${name}" value="${val}" min="${min}" max="${max}" step="${step || 1}"></label>`;
  const daySel = (name, val) => `<select data-ch="set" name="${name}">${U.DAYS.map((d, i) => `<option value="${i}"${Number(val) === i ? ' selected' : ''}>${d}</option>`).join('')}</select>`;

  IOAI.views.settings = {
    title: 'Settings',
    render() {
      const s = IOAI.store.s, st = s.settings, sum = P.summary(U.today()), b = sum.by;
      let h = IOAI.head('Settings', 'Dates, study time, appearance and your data. Changes are saved straight away.');
      h += `<section class="card set-section"><h2 class="h-card">Profile and dates</h2><div class="form-grid mt">` +
        `<label class="field wide"><span>Your name, for the greeting</span><input data-ch="set" name="name" maxlength="40" value="${U.esc(st.name)}"></label>` +
        `<label class="field"><span>Important Exam (Undisclosed)</span><input type="date" data-ch="set" name="examDate" value="${U.esc(st.examDate)}"><small>Used only for scheduling.</small></label>` +
        `<label class="field"><span>National Round 1 (optional)</span><input type="date" data-ch="set" name="round1Date" value="${U.esc(st.round1Date)}"></label>` +
        `<label class="field wide"><span>IOAI 2027</span><input value="4 to 10 July 2027, Singapore" disabled></label></div></section>`;
      h += `<section class="card set-section"><h2 class="h-card">Study time</h2><p class="muted small" style="margin-top:4px">Keep it realistic: consistency beats long days.</p><div class="form-grid mt">` +
        num('weekdayMin', 'Minutes on school days', st.weekdayMin, 0, 300, 5) + num('weekendMin', 'Minutes on weekends', st.weekendMin, 0, 480, 5) +
        `<label class="field"><span>Weekly rest day</span>${daySel('restDay', st.restDay)}</label>` +
        `<label class="field"><span>Buffer day</span>${daySel('bufferDay', st.bufferDay)}</label>` +
        `<label class="field"><span>Buffer frequency</span><select data-ch="set" name="bufferWeeks">${[[0, 'No buffer days'], [1, 'Every week'], [2, 'Every 2 weeks'], [3, 'Every 3 weeks'], [4, 'Every 4 weeks']].map(o => `<option value="${o[0]}"${Number(st.bufferWeeks) === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>` +
        num('lightWeeks', 'Lighter weeks before the exam', st.lightWeeks, 0, 8, 1) + num('lightPct', 'Load on lighter days (% of normal)', st.lightPct, 10, 100, 5) +
        num('examBefore', 'Days off IOAI before the exam', st.examBefore, 0, 7, 1) + num('examAfter', 'Days off IOAI after the exam', st.examAfter, 0, 7, 1) + `</div>` +
        `<p class="mt">With these settings you have <strong>${sum.eff} effective study days</strong> out of ${sum.cal} calendar days before IOAI: ${b.rest} rest, ${b.buffer} buffer, ${b.exam} in the exam block${b.off ? `, ${b.off} unavailable` : ''}. ${b.light} of the study days are lighter days.</p></section>`;
      h += `<section class="card set-section"><h2 class="h-card">Side quests: IOI and IBO</h2><p class="muted small" style="margin-top:4px">IOAI is the main quest. Side quests take a small share of your week, as one task on each weekend study day.</p><div class="form-grid mt">` +
        `<label class="field"><span>Share of study time</span><select data-ch="set" name="sideShare">${[[0, 'None'], [5, '5%'], [10, '10%'], [15, '15%'], [20, '20%']].map(o => `<option value="${o[0]}"${Number(st.sideShare) === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>` +
        `<label class="field"><span>Which side quests</span><select data-ch="set" name="sideWhich">${[[0, 'IOI and IBO'], [1, 'IOI only'], [2, 'IBO only']].map(o => `<option value="${o[0]}"${Number(st.sideWhich) === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label></div></section>`;
      h += `<section class="card set-section"><h2 class="h-card">Days you can’t study</h2><p class="muted small" style="margin-top:4px">School trips, holidays, family events. These days get no IOAI tasks.</p>` +
        `<div class="row mt"><label class="sr" for="off-date">Date</label><input class="input" type="date" id="off-date"><button class="btn sm" data-do="off-add">Add day</button></div>` +
        `<div class="chips">${st.off.length ? st.off.map(d => `<span class="chip">${U.fmt(d)}<button data-do="off-del" data-d="${d}" aria-label="Remove ${U.fmt(d)}">${U.icon('x', 14)}</button></span>`).join('') : '<span class="empty">None yet.</span>'}</div></section>`;
      h += `<section class="card set-section"><h2 class="h-card">Your milestones</h2><p class="muted small" style="margin-top:4px">They appear on the home page, the calendar and the competition timeline.</p>` +
        `<form class="row mt" data-sub="ms-add"><label class="sr" for="ms-date">Date</label><input class="input" id="ms-date" type="date" name="date" required><label class="sr" for="ms-label">Milestone</label><input class="input" id="ms-label" name="label" required maxlength="80" placeholder="For example: finish Level 1"><button class="btn sm" type="submit">Add milestone</button></form>` +
        `<div class="chips">${s.milestones.length ? s.milestones.map(m => `<span class="chip">${U.fmt(m.date, 'short')}: ${U.esc(m.title)}<button data-do="ms-del" data-id="${m.id}" aria-label="Remove ${U.esc(m.title)}">${U.icon('x', 14)}</button></span>`).join('') : '<span class="empty">None yet.</span>'}</div></section>`;
      const mo = st.motion === 'calm' || st.motion === 'off' ? st.motion : 'full';
      const moText = { full: 'Neo moves and cheers, quizzes pop and shake, and passing sets off confetti.', calm: 'Gentle transitions and answer feedback only. Neo stays still and there is no confetti.', off: 'No animation at all.' };
      h += `<section class="card set-section"><h2 class="h-card">Appearance</h2>` +
        `<h3 class="h-mini">Theme</h3><div class="segs" role="group" aria-label="Theme">${[['dark', 'Dark'], ['light', 'Light']].map(x => `<button class="seg${st.theme === x[0] ? ' on' : ''}" data-do="set-theme" data-v="${x[0]}" aria-pressed="${st.theme === x[0]}">${x[1]}</button>`).join('')}</div>` +
        `<h3 class="h-mini">Animations</h3><div class="segs" role="group" aria-label="Animations">${[['full', 'Full'], ['calm', 'Calm'], ['off', 'Off']].map(x => `<button class="seg${mo === x[0] ? ' on' : ''}" data-do="set-motion" data-v="${x[0]}" aria-pressed="${mo === x[0]}">${x[1]}</button>`).join('')}</div>` +
        `<p class="small muted" style="margin-top:8px">${moText[mo]}${IOAI.fx.osReduced() ? ' Your computer is set to reduce motion, so animations stay off whatever you pick here.' : ''}</p>` +
        `<div class="row mt"><button class="btn ghost sm" data-do="intro-again">Show the welcome guide again</button></div></section>`;
      h += `<section class="card set-section"><h2 class="h-card">Your data</h2><p class="muted small" style="margin-top:4px">Progress is stored only in this browser. Export a backup now and then, and to move to another computer.</p><div class="row mt">` +
        `<button class="btn sm" data-do="export">${U.icon('down', 16)}Export progress</button>` +
        `<label class="btn ghost sm" style="cursor:pointer">${U.icon('up', 16)}Import a backup<input type="file" accept="application/json,.json" data-ch="import" class="sr"></label>` +
        (IOAI.ui.confirmReset ? `<span class="small">Delete all progress? This cannot be undone.</span><button class="btn danger sm" data-do="reset-yes">Delete everything</button><button class="link" data-do="reset-no">Cancel</button>` : `<button class="btn ghost sm" data-do="reset">Reset all progress</button>`) +
        `</div></section>`;
      return h;
    }
  };

  IOAI.chg.set = el => {
    const st = IOAI.store.s.settings, n = el.name;
    if (el.type === 'number') {
      const v = Number(el.value);
      if (el.value === '' || isNaN(v)) { IOAI.refresh(); return; }
      st[n] = Math.max(Number(el.min), Math.min(Number(el.max), v));
    } else if (el.type === 'date') {
      if (el.value && !U.isDate(el.value)) return;
      st[n] = el.value;
    } else if (el.tagName === 'SELECT') st[n] = Number(el.value);
    else st[n] = el.value.trim();
    IOAI.store.save(); U.toast('Saved.'); IOAI.refresh();
  };
  IOAI.act['off-add'] = () => {
    const el = document.getElementById('off-date'), st = IOAI.store.s.settings;
    if (!el || !U.isDate(el.value)) { U.toast('Pick a date first.'); return; }
    if (!st.off.includes(el.value)) { st.off.push(el.value); st.off.sort(); }
    IOAI.store.save(); U.toast('Day added.'); IOAI.refresh();
  };
  IOAI.act['off-del'] = el => { const st = IOAI.store.s.settings; st.off = st.off.filter(d => d !== el.dataset.d); IOAI.store.save(); IOAI.refresh(); };
  IOAI.sub['ms-add'] = f => {
    const d = f.elements.date.value, t = f.elements.label.value.trim();
    if (!U.isDate(d) || !t) return;
    IOAI.store.s.milestones.push({ id: U.uid(), date: d, title: t }); IOAI.store.save(); U.toast('Milestone added.'); IOAI.refresh();
  };
  IOAI.act['ms-del'] = el => { const s = IOAI.store.s; s.milestones = s.milestones.filter(m => m.id !== el.dataset.id); IOAI.store.save(); IOAI.refresh(); };
  IOAI.act['set-motion'] = el => { IOAI.store.s.settings.motion = el.dataset.v; IOAI.store.save(); IOAI.fx.apply(); U.toast('Animations: ' + el.textContent + '.'); IOAI.refresh(); };
  IOAI.act['intro-again'] = () => { IOAI.store.s.settings.seenIntro = false; IOAI.store.save(); IOAI.go(''); };
  IOAI.act['set-theme'] = el => { IOAI.store.s.settings.theme = el.dataset.v; document.documentElement.dataset.theme = el.dataset.v; IOAI.store.save(); IOAI.refresh(); };
  IOAI.act.export = () => {
    const blob = new Blob([IOAI.store.exportJSON()], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `ioai27-progress-${U.today()}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    U.toast('Backup downloaded.');
  };
  IOAI.chg.import = el => {
    const f = el.files && el.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { IOAI.store.importJSON(r.result); document.documentElement.dataset.theme = IOAI.store.s.settings.theme === 'light' ? 'light' : 'dark'; U.toast('Backup imported.'); IOAI.refresh(); }
      catch (e) { U.toast('That file could not be imported: ' + e.message); }
    };
    r.readAsText(f);
  };
  IOAI.act.reset = () => { IOAI.ui.confirmReset = true; IOAI.refresh(); };
  IOAI.act['reset-no'] = () => { IOAI.ui.confirmReset = false; IOAI.refresh(); };
  IOAI.act['reset-yes'] = () => { IOAI.ui.confirmReset = false; IOAI.store.reset(); document.documentElement.dataset.theme = 'dark'; U.toast('All progress deleted.'); IOAI.go(''); };
})();
