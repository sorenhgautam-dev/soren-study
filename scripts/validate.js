const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = process.argv[2] || path.join(__dirname, '..'), ctx = {}; ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="(data\/[^"]+)"/g)) {
  const p = path.join(dir, m[1]);
  if (!fs.existsSync(p)) { console.log('MISSING FILE', m[1]); continue; }
  vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: m[1] });
}
const I = ctx.IOAI, T = {}; I.TOPICS.forEach(t => (T[t.id] = t)); const errs = [];
for (const [id, L] of Object.entries(I.LESSONS)) {
  if (!T[id]) errs.push('lesson with no topic: ' + id);
  for (const k of ['s1', 's2', 's3', 'm', 's5', 's6', 'notes', 'traps', 'q1', 'q2']) if (!L[k]) errs.push(id + ' missing ' + k);
  for (const set of ['q1', 'q2']) (L[set] || []).forEach((q, i) => {
    if (!Array.isArray(q) || typeof q[0] !== 'string' || !Array.isArray(q[1]) || q[1].length < 2 || typeof q[2] !== 'string') errs.push(`${id} ${set}[${i}] malformed`);
    else if (new Set(q[1]).size !== q[1].length) errs.push(`${id} ${set}[${i}] duplicate options`);
  });
  if ((L.q1 || []).length < 3 || (L.q2 || []).length < 3) errs.push(id + ': a quiz has fewer than 3 questions');
  ((L.m && L.m.f) || []).forEach((f, i) => { if (!Array.isArray(f[1])) errs.push(`${id} formula ${i}: bad symbol list`); });
}
I.TOPICS.forEach(t => t.res.forEach(r => { if (!I.RES[r]) errs.push('unknown resource ' + r + ' in ' + t.id); }));
const seen = new Set(I.ORDER); I.TOPICS.forEach(t => { if (!seen.has(t.id)) errs.push('not in ORDER: ' + t.id); });
I.SYLLABUS.forEach(s => s.topics.forEach(([, ls]) => ls.forEach(l => l[3].forEach(id => { if (!T[id]) errs.push('SYLLABUS unknown ' + id); }))));
I.ROUND1.forEach(([, items]) => items.forEach(([, id]) => {
  if (!T[id]) errs.push('ROUND1 unknown ' + id);
  const g = (I.R1_GUIDE || {})[id];
  if (!g || typeof g.need !== 'string' || !Array.isArray(g.recall) || !g.recall.length) errs.push('R1_GUIDE missing or incomplete for ' + id);
}));
Object.keys(I.R1_GUIDE || {}).forEach(id => { if (!T[id] || !T[id].r1) errs.push('R1_GUIDE entry for a topic not in Round 1: ' + id); });
I.EXERCISES.forEach(e => e.lessons.forEach(id => { if (!T[id]) errs.push('EXERCISE unknown ' + id); }));
const lv = {}; I.TOPICS.forEach(t => { lv[t.level] = lv[t.level] || [0, 0]; lv[t.level][1]++; if (I.LESSONS[t.id]) lv[t.level][0]++; });
console.log('written/total per level:', Object.entries(lv).map(([k, v]) => `L${k} ${v[0]}/${v[1]}`).join('  '));
console.log('Levels 0-2 still to write:', I.TOPICS.filter(t => t.level <= 2 && !I.LESSONS[t.id]).map(t => t.id).join(', ') || 'none');
console.log(errs.length ? 'PROBLEMS:\n' + errs.join('\n') : 'data checks passed');
