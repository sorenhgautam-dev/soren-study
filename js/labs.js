/* Interactive labs: hands-on widgets inside lessons, each with challenges that tick themselves.

   IOAI.LABS[topicId] = { title, intro, challenges, mount(el, ctx) }
   IOAI.mountLabs(root)  mounts every [data-lab] element inside root (default: document).
   IOAI.labsMath         the pure maths (convolution, pooling, gradient descent, k-NN, metrics and ROC,
                         activations, k-means, logistic regression), so Node can check every number.

   ctx = { id, isDone(i), complete(i) }: mountLabs builds it from IOAI.labIsDone and IOAI.labComplete.
   The page is redrawn with innerHTML on almost every action, so each lab keeps its state in STATE[topicId]
   and a re-mount restores it. Labs wire their own listeners on their own elements (no data-do). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const IOAI = G.IOAI = G.IOAI || {};
  const M = IOAI.labsMath = {};
  const LABS = IOAI.LABS = IOAI.LABS || {};
  const STATE = {};
  const WATCH = {};
  let UID = 0;

  const copy = g => g.map(r => r.slice());
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* =====================================================================
     Pure maths
     ===================================================================== */

  /* ---------- convolution: cross-correlation, as in PyTorch's Conv2d (the kernel is not flipped) ---------- */
  M.convOutSize = (n, k, p, s) => Math.floor((n + 2 * p - k) / s) + 1;
  /* Output cell (i, j): its window starts at input row i·s − p and column j·s − p; padding cells are 0. */
  M.convWindow = (img, ker, s, p, i, j) => {
    const H = img.length, W = img[0].length, k = ker.length, terms = [];
    let sum = 0;
    for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
      const r = i * s - p + a, c = j * s - p + b, pad = r < 0 || c < 0 || r >= H || c >= W, x = pad ? 0 : img[r][c];
      terms.push({ k: ker[a][b], x, r, c, pad });
      sum += ker[a][b] * x;
    }
    return { terms, sum };
  };
  M.conv2d = (img, ker, s, p) => {
    const n = M.convOutSize(img.length, ker.length, p, s), m = M.convOutSize(img[0].length, ker.length, p, s), out = [];
    for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < m; j++) row.push(M.convWindow(img, ker, s, p, i, j).sum); out.push(row); }
    return out;
  };
  /* A vertical-edge kernel: zero middle column, left column = −right column, all of one sign (Prewitt, Sobel, either sign). */
  M.isVerticalEdgeKernel = ker => ker.length === 3 && ker.every(r => r.length === 3 && r[1] === 0 && r[0] !== 0 && r[0] === -r[2]) &&
    (ker.every(r => r[0] > 0) || ker.every(r => r[0] < 0));
  /* Pixels that belong to a vertical run of at least 4 lit pixels: a painted vertical bar. */
  M.barCells = img => {
    const H = img.length, W = img[0].length, on = (r, c) => img[r][c] >= 0.5, bar = img.map(r => r.map(() => false));
    for (let c = 0; c < W; c++) {
      let r = 0;
      while (r < H) {
        if (!on(r, c)) { r++; continue; }
        let e = r;
        while (e < H && on(e, c)) e++;
        if (e - r >= 4) for (let t = r; t < e; t++) bar[t][c] = true;
        r = e;
      }
    }
    return bar;
  };
  /* True when the kernel is a vertical-edge kernel, the image has a vertical bar, and every output cell with the
     largest |value| has a window whose left and right columns straddle the bar's edge on at least two rows. */
  M.convEdgeHit = (img, ker, s, p) => {
    if (!M.isVerticalEdgeKernel(ker)) return false;
    const bar = M.barCells(img);
    if (!bar.some(r => r.some(Boolean))) return false;
    const out = M.conv2d(img, ker, s, p);
    let max = 0;
    out.forEach(r => r.forEach(v => { max = Math.max(max, Math.abs(v)); }));
    if (max < 1e-9) return false;
    const inBar = (r, c) => r >= 0 && c >= 0 && r < img.length && c < img[0].length && bar[r][c];
    for (let i = 0; i < out.length; i++) for (let j = 0; j < out[0].length; j++) {
      if (Math.abs(Math.abs(out[i][j]) - max) > 1e-9) continue;
      const y = i * s - p + 1, x = j * s - p + 1;
      let rows = 0;
      for (let r = y - 1; r <= y + 1; r++) if (inBar(r, x - 1) !== inBar(r, x + 1)) rows++;
      if (rows < 2) return false;
    }
    return true;
  };

  /* ---------- pooling ---------- */
  M.poolWindows = (map, size, stride) => {
    size = size || 2; stride = stride || 2;
    const out = [];
    for (let i = 0; i + size <= map.length; i += stride) for (let j = 0; j + size <= map[0].length; j += stride) {
      const vals = [];
      for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) vals.push(map[i + a][j + b]);
      out.push({ i: i / stride, j: j / stride, vals, max: Math.max.apply(null, vals), avg: vals.reduce((t, v) => t + v, 0) / vals.length });
    }
    return out;
  };
  M.pool = (map, mode, size, stride) => {
    const ws = M.poolWindows(map, size, stride), out = [];
    ws.forEach(w => { (out[w.i] = out[w.i] || [])[w.j] = mode === 'max' ? w.max : w.avg; });
    return out;
  };
  M.sameGrid = (a, b, tol) => {
    tol = tol === undefined ? 1e-9 : tol;
    return a.length === b.length && a.every((r, i) => r.length === b[i].length && r.every((v, j) => Math.abs(v - b[i][j]) <= tol));
  };
  M.poolUniform = map => M.sameGrid(M.pool(map, 'max'), M.pool(map, 'avg'));
  M.poolHalves = map => M.poolWindows(map).some(w => w.max > 0 && w.avg <= w.max / 2 + 1e-12);
  M.shiftRight = map => map.map(r => [0].concat(r.slice(0, -1)));
  M.shiftTest = map => {
    const after = M.shiftRight(map);
    return { after, changed: !M.sameGrid(map, after), keepMax: M.sameGrid(M.pool(map, 'max'), M.pool(after, 'max')), keepAvg: M.sameGrid(M.pool(map, 'avg'), M.pool(after, 'avg')) };
  };

  /* ---------- gradient descent on L(w) = (w − 3)² + 1 ---------- */
  M.gdLoss = w => (w - 3) * (w - 3) + 1;
  M.gdGrad = w => 2 * (w - 3);
  M.gdStep = (w, eta) => w - eta * M.gdGrad(w);
  M.gdPath = (w0, eta, n) => { const p = [w0]; for (let t = 0; t < n; t++) p.push(M.gdStep(p[t], eta)); return p; };
  /* Reached |w − 3| < tol at some step 1…T, from a start at least 1 away. */
  M.gdReached = (path, T, tol) => Math.abs(path[0] - 3) >= 1 && path.slice(1, T + 1).some(w => Math.abs(w - 3) < tol);
  /* At least 3 steps, each one further from the minimum than the one before. */
  M.gdDiverges = path => {
    if (path.length < 4 || path[0] === 3) return false;
    for (let t = 1; t < path.length; t++) if (!(Math.abs(path[t] - 3) > Math.abs(path[t - 1] - 3))) return false;
    return true;
  };
  /* The first 3 steps jump across the minimum (the sign of w − 3 flips) and get closer each time. */
  M.gdZigZag = path => {
    if (path.length < 4) return false;
    for (let t = 1; t <= 3; t++) {
      const a = path[t - 1] - 3, b = path[t] - 3;
      if (!(a * b < 0 && Math.abs(b) < Math.abs(a))) return false;
    }
    return true;
  };

  /* ---------- k-nearest neighbours ---------- */
  M.knn = (pts, q, k) => {
    const d = pts.map((p, i) => ({ i, c: p.c, d: Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d || a.i - b.i);
    const nb = d.slice(0, k), votes = [0, 0];
    nb.forEach(e => { votes[e.c]++; });
    return { nb, votes, pred: votes[0] >= votes[1] ? 0 : 1, radius: nb.length ? nb[nb.length - 1].d : 0 };
  };

  /* ---------- thresholds, confusion matrix, ROC ---------- */
  M.confusion = (scores, labels, t) => {
    const c = { tp: 0, fp: 0, tn: 0, fn: 0 };
    scores.forEach((s, i) => {
      const p = s >= t;
      if (p && labels[i]) c.tp++; else if (p) c.fp++; else if (labels[i]) c.fn++; else c.tn++;
    });
    return c;
  };
  M.metrics = c => {
    const pp = c.tp + c.fp, ap = c.tp + c.fn, an = c.fp + c.tn, f1d = 2 * c.tp + c.fp + c.fn;
    return {
      precision: pp ? c.tp / pp : null,
      recall: ap ? c.tp / ap : null,
      f1: f1d ? 2 * c.tp / f1d : null,
      tpr: ap ? c.tp / ap : null,
      fpr: an ? c.fp / an : null,
      acc: (c.tp + c.tn) / (pp + c.tn + c.fn)
    };
  };
  /* ROC points from the strictest threshold (nothing positive) down to the lowest score (everything positive). */
  M.rocPoints = (scores, labels) => {
    const P = labels.filter(y => y === 1).length, N = labels.length - P;
    const ts = Array.from(new Set(scores)).sort((a, b) => b - a), pts = [{ t: Infinity, fpr: 0, tpr: 0 }];
    ts.forEach(t => { const c = M.confusion(scores, labels, t); pts.push({ t, fpr: c.fp / N, tpr: c.tp / P }); });
    return pts;
  };
  M.aucTrapezoid = pts => pts.reduce((s, p, i) => i ? s + (p.fpr - pts[i - 1].fpr) * (p.tpr + pts[i - 1].tpr) / 2 : 0, 0);
  /* AUC as a probability: the share of (positive, negative) pairs where the positive scores higher; ties count half. */
  M.aucPairs = (scores, labels) => {
    let u = 0, n = 0;
    scores.forEach((sp, i) => {
      if (labels[i] !== 1) return;
      scores.forEach((sn, j) => { if (labels[j] === 1) return; n++; u += sp > sn ? 1 : sp === sn ? 0.5 : 0; });
    });
    return n ? u / n : null;
  };
  /* The highest F1 over every threshold, and the score thresholds that reach it. */
  M.bestF1 = (scores, labels) => {
    let best = -1, at = [];
    Array.from(new Set(scores)).sort((a, b) => b - a).forEach(t => {
      const f = M.metrics(M.confusion(scores, labels, t)).f1 || 0;
      if (f > best + 1e-12) { best = f; at = [t]; } else if (Math.abs(f - best) <= 1e-12) at.push(t);
    });
    return { f1: best, thresholds: at };
  };

  /* ---------- activation functions ---------- */
  M.sigmoid = z => 1 / (1 + Math.exp(-z));
  M.act = (name, x) => {
    if (name === 'relu') return { y: Math.max(0, x), d: x > 0 ? 1 : 0 };
    if (name === 'tanh') { const y = Math.tanh(x); return { y, d: 1 - y * y }; }
    const y = M.sigmoid(x);
    return { y, d: y * (1 - y) };
  };

  /* ---------- k-means ---------- */
  M.d2 = (a, b) => (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]);
  M.kmAssign = (pts, cents) => pts.map(p => {
    let bi = 0, bd = Infinity;
    cents.forEach((c, j) => { const d = M.d2(p, c); if (d < bd) { bd = d; bi = j; } });
    return bi;
  });
  /* Each centroid moves to the mean of its points; a centroid that won no points stays where it is. */
  M.kmUpdate = (pts, lab, cents) => cents.map((c, j) => {
    let sx = 0, sy = 0, n = 0;
    pts.forEach((p, i) => { if (lab[i] === j) { sx += p[0]; sy += p[1]; n++; } });
    return n ? [sx / n, sy / n] : c.slice();
  });
  M.inertia = (pts, lab, cents) => pts.reduce((s, p, i) => s + M.d2(p, cents[lab[i]]), 0);
  /* Lloyd's algorithm until an assign step changes nothing. */
  M.kmRun = (pts, cents, maxIter) => {
    let lab = null, it = 0;
    for (; it < (maxIter || 100); it++) {
      const nl = M.kmAssign(pts, cents);
      if (lab && nl.every((v, i) => v === lab[i])) break;
      lab = nl;
      cents = M.kmUpdate(pts, lab, cents);
    }
    return { cents, lab, iters: it, inertia: M.inertia(pts, lab, cents) };
  };
  /* The best converged inertia over every possible start that uses k distinct data points (exhaustive). */
  M.kmBest = (pts, k) => {
    let best = Infinity;
    const rec = (from, pick) => {
      if (pick.length === k) { best = Math.min(best, M.kmRun(pts, pick.map(i => pts[i].slice())).inertia); return; }
      for (let i = from; i < pts.length; i++) rec(i + 1, pick.concat(i));
    };
    rec(0, []);
    return best;
  };

  /* ---------- 1D logistic regression ---------- */
  M.logLoss = (xs, ys, w, b) => {
    let s = 0;
    xs.forEach((x, i) => {
      const p = clamp(M.sigmoid(w * x + b), 1e-15, 1 - 1e-15);
      s -= ys[i] ? Math.log(p) : Math.log(1 - p);
    });
    return s / xs.length;
  };
  /* Predict 1 when σ(w·x + b) ≥ 0.5, that is when w·x + b ≥ 0. */
  M.lrCorrect = (xs, ys, w, b) => xs.filter((x, i) => (w * x + b >= 0 ? 1 : 0) === ys[i]).length;
  /* The lowest log loss reachable with the lab's sliders: w in [−4, 4], b in [−6, 6], both in steps of 0.1. */
  M.lrMinLoss = (xs, ys) => {
    let best = Infinity;
    for (let wi = -40; wi <= 40; wi++) for (let bi = -60; bi <= 60; bi++) best = Math.min(best, M.logLoss(xs, ys, wi / 10, bi / 10));
    return best;
  };

  /* =====================================================================
     Data for the labs (fixed, so every number can be checked)
     ===================================================================== */
  const IMG = {
    diagonal: { name: 'Diagonal', f: (r, c) => r === c },
    hbar: { name: 'Horizontal bar', f: r => r === 3 },
    square: { name: 'Square', f: (r, c) => r >= 2 && r <= 4 && c >= 2 && c <= 4 },
    clear: { name: 'Clear', f: () => false }
  };
  const makeImg = f => Array.from({ length: 7 }, (_, r) => Array.from({ length: 7 }, (_, c) => f(r, c) ? 1 : 0));
  const NINTH = 1 / 9;
  const KER = {
    vedge: { name: 'Vertical edge', k: [[1, 0, -1], [1, 0, -1], [1, 0, -1]] },
    hedge: { name: 'Horizontal edge', k: [[1, 1, 1], [0, 0, 0], [-1, -1, -1]] },
    blur: { name: 'Box blur', k: [[NINTH, NINTH, NINTH], [NINTH, NINTH, NINTH], [NINTH, NINTH, NINTH]] },
    sharpen: { name: 'Sharpen', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] }
  };
  const POOL0 = [[4, 5, 2, 3], [6, 5, 3, 2], [7, 8, 1, 1], [8, 9, 2, 1]];

  /* k-NN: 12 points of class A (0) and 8 of class B (1). */
  const KNN_PTS = [[1.2, 2.0], [2.0, 3.4], [1.4, 5.4], [3.0, 1.3], [3.4, 3.0], [2.6, 6.6], [4.4, 2.2], [4.4, 4.3], [5.8, 1.5], [3.6, 5.2], [7.6, 7.2], [6.0, 3.4]]
    .map(p => ({ x: p[0], y: p[1], c: 0 }))
    .concat([[6.4, 6.0], [7.2, 4.4], [8.4, 5.8], [6.8, 8.4], [9.2, 9.0], [5.2, 7.6], [9.0, 2.2], [5.3, 5.4]].map(p => ({ x: p[0], y: p[1], c: 1 })));
  const KNN_MAJ = 0;

  /* ROC: scores in hundredths (integers, so thresholds compare exactly); 10 positives, 10 negatives. */
  const ROC_POS = [95, 91, 86, 80, 74, 66, 58, 47, 39, 22], ROC_NEG = [83, 70, 61, 52, 44, 35, 28, 19, 12, 5];
  const ROC_S = ROC_POS.concat(ROC_NEG), ROC_Y = ROC_POS.map(() => 1).concat(ROC_NEG.map(() => 0));

  /* k-means: 24 points in three loose blobs. The first start (points 17, 22 and 3) falls into a local minimum on purpose. */
  const KM_PTS = [[1.4, 7.9], [2.0, 6.3], [2.7, 8.4], [3.2, 7.0], [1.6, 6.8], [2.9, 5.9], [3.6, 7.9], [2.2, 7.5],
    [6.5, 8.2], [7.2, 6.6], [8.2, 8.0], [7.8, 8.9], [6.8, 7.3], [8.6, 6.8], [7.5, 7.7], [9.0, 7.6],
    [4.1, 2.0], [5.2, 1.5], [6.0, 2.8], [4.6, 3.4], [5.6, 3.7], [3.8, 3.0], [6.4, 1.8], [5.0, 2.5]];
  const KM_START = [17, 22, 3];
  /* = M.kmBest(KM_PTS, 3), the best of all 2,024 starts; fixed here to keep page loads fast, and checked in Node. */
  const KM_BEST3 = 28.665;

  /* Logistic regression: separable, with the gap between 0.3 and 0.9. */
  const LR_X = [-3.2, -2.5, -1.9, -1.2, -0.6, 0.3, 0.9, 1.4, 2.0, 2.6, 3.1, 3.8], LR_Y = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1];
  /* Twice the lowest loss the sliders can reach (0.0482 at w = 4, b = −2.3), rounded up: checked in Node. */
  const LR_TARGET = 0.1;

  M.data = { KNN_PTS, ROC_S, ROC_Y, KM_PTS, KM_START, KM_BEST3, LR_X, LR_Y, LR_TARGET, POOL0, KER, makeImg, IMG };

  /* =====================================================================
     Display helpers
     ===================================================================== */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
  const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  /* Fixed decimals, a true minus sign, and powers of ten for huge numbers. */
  function fmt(x, d) {
    if (d === undefined) d = 2;
    if (x === null || x === undefined || Number.isNaN(x)) return '—';
    if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
    if (Math.abs(x) >= 1e5) {
      const p = x.toExponential(2).split('e');
      return p[0].replace('-', '−') + ' × 10' + p[1].replace('+', '').replace(/[-\d]/g, c => SUP[c]);
    }
    let s = x.toFixed(d);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace('-', '−');
  }
  /* The same without trailing zeros: 0.50 → 0.5, 2.00 → 2. */
  const num = (x, d) => { const s = fmt(x, d === undefined ? 3 : d); return s.indexOf('.') >= 0 && s.indexOf('×') < 0 ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
  const pct = x => Math.round(x * 100) + '%';
  /* Keep “x = 0” and “η ≤ 0.02” on one line. */
  const tie = s => String(s).replace(/ ([=≤≥]) /g, '\u00a0$1\u00a0');
  M.fmt = fmt; M.num = num;

  function motion() {
    const m = typeof document !== 'undefined' && document.documentElement.dataset.motion;
    if (m) return m;
    try { if (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (e) { /* old browser */ }
    return 'full';
  }
  const moving = () => motion() !== 'off';

  function scale(d0, d1, r0, r1) { const k = (r1 - r0) / (d1 - d0), f = v => r0 + (v - d0) * k; f.inv = p => d0 + (p - r0) / k; return f; }
  const r1 = v => Math.round(v * 10) / 10;
  const widthOf = (el, fb) => (el && el.clientWidth) || fb;

  /* Redraw a plot when its width changes (one observer per lab plot, replaced on re-mount). */
  function watch(key, el, fn) {
    if (WATCH[key]) WATCH[key].disconnect();
    if (typeof ResizeObserver === 'undefined') return;
    let last = el.clientWidth, raf = 0;
    const ro = WATCH[key] = new ResizeObserver(() => {
      if (!el.isConnected) { ro.disconnect(); return; }
      const w = el.clientWidth;
      if (!w || Math.abs(w - last) < 2) return;
      last = w;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fn);
    });
    ro.observe(el);
  }

  /* SVG pieces. Plots are drawn at their real pixel size, so 11.5px text stays 11.5px on a phone. */
  const ln = (x1, y1, x2, y2, cls) => `<line class="${cls || ''}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
  const tx = (x, y, s, cls, anchor) => `<text class="${cls || ''}" x="${r1(x)}" y="${r1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
  const poly = (pts, cls) => `<polyline class="${cls}" points="${pts.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ')}"/>`;
  const SHAPE = {
    triangle: [[0, -1.3], [1.15, 0.72], [-1.15, 0.72]],
    down: [[0, 1.3], [1.15, -0.72], [-1.15, -0.72]],
    diamond: [[0, -1.3], [1.15, 0], [0, 1.3], [-1.15, 0]],
    query: [[0, -1.45], [1.2, 0], [0, 1.45], [-1.2, 0]],
    /* a thick ×, used for centroids */
    cross: (() => { const a = 0.34, b = 1.25, p = [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]; return p.map(q => [(q[0] - q[1]) / Math.SQRT2, (q[0] + q[1]) / Math.SQRT2]); })()
  };
  function shape(kind, x, y, r, cls) {
    if (kind === 'circle') return `<circle class="${cls}" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`;
    if (kind === 'square') { const s = r * 0.88; return `<rect class="${cls}" x="${r1(x - s)}" y="${r1(y - s)}" width="${r1(2 * s)}" height="${r1(2 * s)}" rx="1.5"/>`; }
    return `<path class="${cls}" d="M${SHAPE[kind].map(q => r1(x + q[0] * r) + ' ' + r1(y + q[1] * r)).join('L')}Z"/>`;
  }
  const icon = (kind, cls) => `<svg class="lab-svg lab-ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${shape(kind, 8, 8, 5, cls)}</svg>`;
  /* One <svg> per plot that stays in place (so it keeps focus); only its size and contents change. */
  function paintSVG(wrap, W, H, label, inner, focusable) {
    let s = wrap.firstElementChild;
    if (!s || s.tagName.toLowerCase() !== 'svg') {
      wrap.innerHTML = `<svg class="lab-svg" xmlns="http://www.w3.org/2000/svg"${focusable ? ' tabindex="0" role="application"' : ' role="img"'}></svg>`;
      s = wrap.firstElementChild;
    }
    s.setAttribute('width', W); s.setAttribute('height', H); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('aria-label', label);
    s.innerHTML = inner;
    return s;
  }
  /* Grid lines and tick labels for a numeric plot. */
  function axes(sx, sy, xs, ys, box, fx, fy) {
    let s = '';
    xs.forEach(v => { s += ln(sx(v), box.t, sx(v), box.b, v === 0 ? 'ax' : 'gl') + tx(sx(v), box.b + 16, fx ? fx(v) : num(v, 2), '', 'middle'); });
    ys.forEach(v => { s += ln(box.l, sy(v), box.r, sy(v), v === 0 ? 'ax' : 'gl') + tx(box.l - 6, sy(v) + 4, fy ? fy(v) : num(v, 2), '', 'end'); });
    return s;
  }
  const range = (a, b, step) => { const out = []; for (let v = a; v <= b + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000); return out; };

  /* Controls */
  function rng(u, key, label, min, max, step, val, show) {
    const t = esc(show(val));
    return `<div class="lab-ctl"><label for="${u}-${key}">${label}</label><span class="lab-val" id="${u}-${key}-v" aria-hidden="true">${t}</span>` +
      `<input type="range" id="${u}-${key}" min="${min}" max="${max}" step="${step}" value="${val}" aria-valuetext="${t}"></div>`;
  }
  function bindRange(F, key, show, onInput) {
    const inp = F.root.querySelector(`#${F.u}-${key}`), out = F.root.querySelector(`#${F.u}-${key}-v`);
    inp.addEventListener('input', () => {
      const v = parseFloat(inp.value), t = show(v);
      out.textContent = t; inp.setAttribute('aria-valuetext', t);
      onInput(v);
    });
    return inp;
  }
  const stat = (k, v) => `<div class="lab-stat"><span>${k}</span><b>${esc(v)}</b></div>`;
  const seg = (lblId, label, items, cur, attr) => `<div class="lab-row"><span class="lab-lbl" id="${lblId}">${label}</span><div class="lab-seg" role="group" aria-labelledby="${lblId}">` +
    items.map(it => `<button type="button" data-${attr}="${it[0]}" aria-pressed="${it[0] === cur}">${it[1]}</button>`).join('') + '</div></div>';

  /* =====================================================================
     The frame every lab shares: heading, intro, body, live results, challenges
     ===================================================================== */
  const TICK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.6l2.9 2.9 6.1-6.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function frame(el, id, ctx, st, body) {
    const lab = LABS[id], u = 'lab' + (++UID);
    st.done = st.done || [];
    st.just = st.just || {};
    el.innerHTML = `<section class="lab" aria-labelledby="${u}-h">` +
      `<div class="lab-head"><h3 class="lab-title" id="${u}-h">${esc(lab.title)}</h3><p class="lab-intro">${esc(tie(lab.intro))}</p></div>` +
      `<div class="lab-body">${body(u, st)}</div>` +
      `<p class="lab-live" aria-live="polite" aria-atomic="true"></p>` +
      `<div class="lab-goals"><div class="lab-goals-head"><h4 class="lab-goals-h">Challenges</h4><span class="lab-count"></span></div>` +
      `<ol class="lab-goal-list">${lab.challenges.map(c => `<li class="lab-goal"><span class="lab-tick">${TICK}</span><span class="lab-goal-t">${esc(tie(c))}</span><span class="sr"></span></li>`).join('')}</ol>` +
      `<p class="sr" role="status"></p></div></section>`;
    const root = el.firstElementChild, live = root.querySelector('.lab-live'), count = root.querySelector('.lab-count');
    const news = root.querySelector('.lab-goals [role="status"]'), lis = Array.from(root.querySelectorAll('.lab-goal'));
    const isDone = i => !!st.done[i] || !!ctx.isDone(i);
    function paint() {
      let n = 0;
      lis.forEach((li, i) => { const d = isDone(i); if (d) n++; li.classList.toggle('done', d); li.lastElementChild.textContent = d ? ' Done.' : ' Not done yet.'; });
      count.textContent = `${n} of ${lis.length} done`;
    }
    function hit(i) {
      if (isDone(i)) return;
      st.done[i] = true;
      st.just[i] = Date.now();
      paint();
      if (moving()) { lis[i].classList.remove('just'); void lis[i].offsetWidth; lis[i].classList.add('just'); }
      news.textContent = 'Challenge done: ' + lab.challenges[i];
      try { ctx.complete(i); } catch (e) { if (G.console) console.error(e); }
    }
    paint();
    /* A redraw right after a challenge was met: replay its tick on the new page. */
    const now = Date.now();
    if (moving()) Object.keys(st.just).forEach(k => { if (now - st.just[k] < 1500 && lis[k]) lis[k].classList.add('just'); });
    return { root, u, id, q: s => root.querySelector(s), live: t => { if (live.textContent !== t) live.textContent = t; }, check: (i, ok) => { if (ok) hit(i); } };
  }

  function makeCtx(id) {
    return {
      id,
      isDone: i => { try { return typeof IOAI.labIsDone === 'function' ? !!IOAI.labIsDone(id, i) : false; } catch (e) { return false; } },
      complete: i => { if (typeof IOAI.labComplete === 'function') IOAI.labComplete(id, i); }
    };
  }
  function def(id, spec) {
    LABS[id] = {
      title: spec.title, intro: spec.intro, challenges: spec.challenges,
      mount(el, ctx) {
        ctx = ctx || makeCtx(id);
        if (!STATE[id]) STATE[id] = spec.init();
        const st = STATE[id];
        spec.wire(frame(el, id, ctx, st, spec.body), st);
      }
    };
  }

  /* =====================================================================
     1. Convolution
     ===================================================================== */
  def('o4-conv', {
    title: 'Convolution lab',
    intro: 'Paint a 7 × 7 image, choose a 3 × 3 kernel, and watch the feature map change. Point at any output cell to see the sum of products that made it.',
    challenges: [
      'Keep the output the same size as the input: 7 × 7.',
      'Shrink the output to 3 × 3.',
      'Paint a vertical bar at least 4 pixels tall, and make the vertical-edge kernel’s strongest output sit on its edge.'
    ],
    init: () => ({ img: makeImg(IMG.diagonal.f), ker: copy(KER.vedge.k), kname: 'vedge', s: 1, p: 0, pin: null, focus: [0, 0], ofocus: [0, 0] }),
    body: u => `<div class="cv">
      <div class="cv-set">
        <div class="lab-field"><label for="${u}-kp">Kernel</label><select id="${u}-kp">${Object.keys(KER).map(k => `<option value="${k}">${KER[k].name}</option>`).join('')}<option value="custom">Custom</option></select></div>
        <div class="lab-field"><span class="lab-lbl" id="${u}-kw">Weights (type to edit)</span><div class="cv-k" role="group" aria-labelledby="${u}-kw">${[0, 1, 2].map(a => [0, 1, 2].map(b => `<input type="number" step="any" inputmode="decimal" class="cv-kc" data-a="${a}" data-b="${b}" aria-label="Kernel row ${a + 1}, column ${b + 1}">`).join('')).join('')}</div></div>
        <div class="cv-sp">
          <div class="lab-field"><label for="${u}-s">Stride</label><select id="${u}-s"><option value="1">1</option><option value="2">2</option></select></div>
          <div class="lab-field"><label for="${u}-p">Padding</label><select id="${u}-p"><option value="0">0</option><option value="1">1</option></select></div>
        </div>
      </div>
      <div class="cv-maps">
        <div class="cv-map">
          <p class="lab-cap" id="${u}-inc">Input image</p>
          <div class="cv-wrap"><div class="cv-grid cv-img" role="group" aria-labelledby="${u}-inc"></div><div class="cv-win" aria-hidden="true" hidden></div></div>
          <div class="lab-btns cv-presets" role="group" aria-label="Preset images">${Object.keys(IMG).map(k => `<button type="button" class="btn sm ghost" data-img="${k}">${IMG[k].name}</button>`).join('')}</div>
        </div>
        <div class="cv-map">
          <p class="lab-cap" id="${u}-outc">Output feature map</p>
          <div class="cv-grid cv-out" role="group" aria-labelledby="${u}-outc"></div>
          <p class="lab-eq cv-size"></p>
          <div class="cv-inspect"></div>
        </div>
      </div>
      <p class="lab-note">Click or drag to paint (light = 1, dark = 0); in the image, arrow keys move and Space toggles. In the output, mint is positive and coral negative; the stronger the colour, the larger the value. This is cross-correlation (the kernel is not flipped), which is what PyTorch and TensorFlow call convolution.</p>
    </div>`,
    wire(F, st) {
      const R = F.root, q = F.q, u = F.u;
      const kp = q(`#${u}-kp`), ss = q(`#${u}-s`), ps = q(`#${u}-p`);
      const imgG = q('.cv-img'), outG = q('.cv-out'), win = q('.cv-win'), insp = q('.cv-inspect'), size = q('.cv-size');
      const inCap = q(`#${u}-inc`), outCap = q(`#${u}-outc`), kIns = Array.from(R.querySelectorAll('.cv-kc'));
      let out = [], hover = null, drag = null, swallow = false, shownP = -1;
      kp.value = st.kname; ss.value = String(st.s); ps.value = String(st.p);

      const kText = v => Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);
      const kf = v => Math.abs(v - NINTH) < 1e-12 ? '0.111' : num(v, 3);
      const term = t => (t.k < 0 ? '(' + kf(t.k) + ')' : kf(t.k)) + '×' + t.x;
      const fillKernel = () => kIns.forEach(inp => { inp.value = kText(st.ker[+inp.dataset.a][+inp.dataset.b]); });
      const presetOf = ker => Object.keys(KER).find(k => KER[k].k.every((r, a) => r.every((v, b) => Math.abs(v - ker[a][b]) < 1e-9))) || 'custom';
      const cellText = v => Math.abs(v) < 1e-9 ? '0' : Math.abs(v - Math.round(v)) < 1e-9 ? fmt(Math.round(v), 0) : fmt(v, 1);

      function drawImg() {
        const p = st.p, N = 7 + 2 * p;
        let h = '';
        shownP = p;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const y = r - p, x = c - p;
          if (y < 0 || x < 0 || y > 6 || x > 6) { h += '<span class="px pad">0</span>'; continue; }
          const on = st.img[y][x] >= 0.5, f = st.focus[0] === y && st.focus[1] === x;
          h += `<button type="button" class="px${on ? ' on' : ''}" data-r="${y}" data-c="${x}" aria-pressed="${on}" aria-label="Pixel row ${y + 1}, column ${x + 1}" tabindex="${f ? 0 : -1}"></button>`;
        }
        imgG.style.setProperty('--n', N);
        imgG.innerHTML = h;
        inCap.textContent = p ? 'Input image 7 × 7, padded with a ring of zeros' : 'Input image 7 × 7';
      }
      const syncImg = () => imgG.querySelectorAll('.px[data-r]').forEach(b => { const on = st.img[+b.dataset.r][+b.dataset.c] >= 0.5; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });

      function strongest() {
        let best = null, m = 1e-9;
        out.forEach((r, i) => r.forEach((v, j) => { if (Math.abs(v) > m + 1e-9) { m = Math.abs(v); best = [i, j]; } }));
        return best;
      }
      function drawOut() {
        out = M.conv2d(st.img, st.ker, st.s, st.p);
        const n = out.length;
        let max = 0;
        out.forEach(r => r.forEach(v => { max = Math.max(max, Math.abs(v)); }));
        if (outG.children.length !== n * n) {
          let h = '';
          if (st.ofocus[0] >= n || st.ofocus[1] >= n) st.ofocus = [0, 0];
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) h += `<button type="button" class="oc" data-i="${i}" data-j="${j}" tabindex="${i === st.ofocus[0] && j === st.ofocus[1] ? 0 : -1}"></button>`;
          outG.style.setProperty('--n', n);
          outG.innerHTML = h;
        }
        Array.from(outG.children).forEach(b => {
          const i = +b.dataset.i, j = +b.dataset.j, v = out[i][j], a = max > 1e-9 ? Math.abs(v) / max : 0;
          b.textContent = cellText(v);
          b.style.background = a > 1e-9 ? `rgba(${v > 0 ? '166, 217, 207' : '238, 115, 85'}, ${(0.16 + 0.84 * a).toFixed(3)})` : '';
          b.classList.toggle('ink', a > 0.5);
          b.setAttribute('aria-label', `Output row ${i + 1}, column ${j + 1}: ${cellText(v)}, the sum ${M.convWindow(st.img, st.ker, st.s, st.p, i, j).terms.map(term).join(' + ')}`);
        });
        outCap.textContent = `Output feature map ${n} × ${n}`;
        return n;
      }
      const valid = ij => ij && out[ij[0]] && out[ij[0]][ij[1]] !== undefined;
      const target = () => hover || (valid(st.pin) ? st.pin : strongest() || [0, 0]);
      function inspect(ij) {
        if (!valid(ij)) { win.hidden = true; insp.innerHTML = ''; return; }
        const i = ij[0], j = ij[1], w = M.convWindow(st.img, st.ker, st.s, st.p, i, j);
        win.hidden = false;
        win.style.setProperty('--r', i * st.s);
        win.style.setProperty('--c', j * st.s);
        Array.from(outG.children).forEach(b => b.classList.toggle('sel', +b.dataset.i === i && +b.dataset.j === j));
        const rows = [0, 1, 2].map(a => w.terms.slice(a * 3, a * 3 + 3).map(term).join(' + '));
        const pad = w.terms.some(t => t.pad);
        insp.innerHTML = `<p class="lab-cap">Row ${i + 1}, column ${j + 1} = sum of kernel × window${pad ? ' (the window covers padding zeros)' : ''}${valid(st.pin) && st.pin[0] === i && st.pin[1] === j ? ', pinned' : ''}</p>` +
          `<pre class="lab-sum">  ${esc(rows.join('\n+ '))}\n= ${esc(num(w.sum, 3))}</pre>`;
      }
      function update() {
        if (shownP !== st.p) drawImg();
        const n = drawOut(), s = strongest();
        size.innerHTML = `Output size = <span class="nw">⌊(7 + 2·${st.p} − 3) / ${st.s}⌋ + 1 = ${n}</span>`;
        inspect(target());
        F.live(s ? `Output ${n} × ${n}. Strongest response: ${cellText(out[s[0]][s[1]])} at row ${s[0] + 1}, column ${s[1] + 1}.` :
          `Output ${n} × ${n}. Every output is 0: this kernel finds nothing in this image.`);
        F.check(0, n === 7);
        F.check(1, n === 3);
        F.check(2, M.convEdgeHit(st.img, st.ker, st.s, st.p));
      }

      /* kernel, stride, padding */
      kp.addEventListener('change', () => { if (!KER[kp.value]) return; st.ker = copy(KER[kp.value].k); st.kname = kp.value; fillKernel(); update(); });
      kIns.forEach(inp => {
        inp.addEventListener('input', () => {
          const v = parseFloat(inp.value);
          if (!isFinite(v)) return;
          st.ker[+inp.dataset.a][+inp.dataset.b] = v;
          st.kname = presetOf(st.ker);
          kp.value = st.kname;
          update();
        });
        inp.addEventListener('change', () => { if (!isFinite(parseFloat(inp.value))) inp.value = kText(st.ker[+inp.dataset.a][+inp.dataset.b]); });
      });
      ss.addEventListener('change', () => { st.s = +ss.value; update(); });
      ps.addEventListener('change', () => { st.p = +ps.value; update(); });

      /* painting: click or tap toggles, a mouse drag paints, arrow keys move between pixels */
      const pxOf = e => e.target.closest && e.target.closest('.px[data-r]');
      const isOn = b => st.img[+b.dataset.r][+b.dataset.c] >= 0.5;
      function setPx(b, v) { st.img[+b.dataset.r][+b.dataset.c] = v; b.classList.toggle('on', !!v); b.setAttribute('aria-pressed', String(!!v)); }
      function focusPx(b, move) {
        imgG.querySelectorAll('.px[data-r]').forEach(x => { x.tabIndex = -1; });
        b.tabIndex = 0;
        st.focus = [+b.dataset.r, +b.dataset.c];
        if (move) b.focus();
      }
      imgG.addEventListener('pointerdown', e => {
        const b = pxOf(e);
        swallow = false;
        if (!b || e.pointerType !== 'mouse' || e.button !== 0) return;
        e.preventDefault();
        drag = isOn(b) ? 0 : 1;
        swallow = true;
        setPx(b, drag); focusPx(b, false); update();
        document.addEventListener('pointerup', () => { drag = null; setTimeout(() => { swallow = false; }, 0); }, { once: true });
      });
      imgG.addEventListener('pointerover', e => {
        if (drag === null) return;
        const b = pxOf(e);
        if (b && (isOn(b) ? 1 : 0) !== drag) { setPx(b, drag); update(); }
      });
      imgG.addEventListener('click', e => {
        const b = pxOf(e);
        if (!b) return;
        if (swallow) { swallow = false; return; }
        setPx(b, isOn(b) ? 0 : 1); focusPx(b, false); update();
      });
      imgG.addEventListener('keydown', e => {
        const b = pxOf(e), d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (!b || !d) return;
        e.preventDefault();
        const nb = imgG.querySelector(`.px[data-r="${clamp(+b.dataset.r + d[0], 0, 6)}"][data-c="${clamp(+b.dataset.c + d[1], 0, 6)}"]`);
        if (nb) focusPx(nb, true);
      });
      R.querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => { st.img = makeImg(IMG[b.dataset.img].f); syncImg(); update(); }));

      /* inspecting the output: hover or focus shows a cell, a click pins it */
      const ocOf = e => e.target.closest && e.target.closest('.oc');
      const ijOf = b => [+b.dataset.i, +b.dataset.j];
      outG.addEventListener('pointerover', e => { const b = ocOf(e); if (b) { hover = ijOf(b); inspect(hover); } });
      outG.addEventListener('pointerleave', () => { hover = null; inspect(target()); });
      outG.addEventListener('focusin', e => { const b = ocOf(e); if (b) { hover = ijOf(b); inspect(hover); } });
      outG.addEventListener('focusout', e => { if (!outG.contains(e.relatedTarget)) { hover = null; inspect(target()); } });
      outG.addEventListener('click', e => {
        const b = ocOf(e);
        if (!b) return;
        const ij = ijOf(b);
        st.pin = st.pin && st.pin[0] === ij[0] && st.pin[1] === ij[1] ? null : ij;
        inspect(hover || target());
      });
      outG.addEventListener('keydown', e => {
        const b = ocOf(e), d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (!b || !d) return;
        e.preventDefault();
        const n = out.length, i = clamp(+b.dataset.i + d[0], 0, n - 1), j = clamp(+b.dataset.j + d[1], 0, n - 1);
        const nb = outG.querySelector(`.oc[data-i="${i}"][data-j="${j}"]`);
        if (!nb) return;
        Array.from(outG.children).forEach(x => { x.tabIndex = -1; });
        nb.tabIndex = 0; st.ofocus = [i, j]; nb.focus();
      });

      fillKernel();
      update();
    }
  });

  /* =====================================================================
     2. Pooling
     ===================================================================== */
  const WIN = ['Top left', 'Top right', 'Bottom left', 'Bottom right'];
  def('o4-pool', {
    title: 'Pooling lab',
    intro: 'Type numbers into a 4 × 4 feature map. Pooling slides a 2 × 2 window with stride 2 and keeps one number per window: the largest (max) or the mean (average).',
    challenges: [
      'Make max pooling and average pooling give exactly the same output.',
      'Find a map where, in some window, average pooling keeps half or less of the value max pooling keeps.',
      'Find a map where “Shift right by one” leaves the max-pool output unchanged but changes the average-pool output.'
    ],
    init: () => ({ map: copy(POOL0), mode: 'max' }),
    body: (u, st) => {
      const cell = (r, c) => `<input type="number" step="any" inputmode="decimal" class="pl-c" data-r="${r}" data-c="${c}" aria-label="Row ${r + 1}, column ${c + 1}">`;
      const wins = [0, 1, 2, 3].map(w => { const r0 = (w >> 1) * 2, c0 = (w & 1) * 2; return `<div class="pl-win w${w}">${cell(r0, c0)}${cell(r0, c0 + 1)}${cell(r0 + 1, c0)}${cell(r0 + 1, c0 + 1)}</div>`; }).join('');
      return `<div class="pl">
        ${seg(u + '-ml', 'Pooling', [['max', 'Max'], ['avg', 'Average']], st.mode, 'mode')}
        <div class="pl-maps">
          <div><p class="lab-cap" id="${u}-ic">Feature map 4 × 4 (type any numbers)</p><div class="pl-in" role="group" aria-labelledby="${u}-ic">${wins}</div></div>
          <div class="pl-arrow" aria-hidden="true">→</div>
          <div><p class="lab-cap" id="${u}-oc">Output 2 × 2</p><div class="pl-out" role="group" aria-labelledby="${u}-oc">${[0, 1, 2, 3].map(w => `<div class="pl-o w${w}"></div>`).join('')}</div></div>
        </div>
        <ul class="pl-calc"></ul>
        <div class="lab-btns"><button type="button" class="btn sm ghost" data-act="shift">Shift right by one</button><button type="button" class="btn sm ghost" data-act="reset">Reset map</button></div>
      </div>`;
    },
    wire(F, st) {
      const R = F.root, q = F.q, ins = Array.from(R.querySelectorAll('.pl-c')), outs = Array.from(R.querySelectorAll('.pl-o')), calc = q('.pl-calc');
      const modeBs = Array.from(R.querySelectorAll('[data-mode]'));
      const fill = () => ins.forEach(i => { i.value = String(st.map[+i.dataset.r][+i.dataset.c]); });
      const flat = g => [].concat.apply([], g).map(v => num(v, 3)).join(', ');
      const sumText = vals => vals.map((v, i) => i === 0 ? num(v, 3) : v < 0 ? ' − ' + num(-v, 3) : ' + ' + num(v, 3)).join('');
      function update(note) {
        const mx = M.pool(st.map, 'max'), av = M.pool(st.map, 'avg'), cur = st.mode === 'max' ? mx : av, ws = M.poolWindows(st.map);
        outs.forEach((o, w) => { const v = num(cur[w >> 1][w & 1], 3); o.textContent = v; o.setAttribute('aria-label', `${WIN[w]}: ${v}`); });
        modeBs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)));
        calc.innerHTML = ws.map((w, i) => `<li><i class="pl-sw w${i}" aria-hidden="true"></i><span>${WIN[i]}: ${st.mode === 'max' ? `max(${w.vals.map(v => num(v, 3)).join(', ')})` : `(${sumText(w.vals)}) / 4`} = <b>${num(st.mode === 'max' ? w.max : w.avg, 3)}</b></span></li>`).join('');
        F.live(`Max pool: ${flat(mx)}. Average pool: ${flat(av)}.${note ? ' ' + note : ''}`);
        F.check(0, M.poolUniform(st.map));
        F.check(1, M.poolHalves(st.map));
      }
      ins.forEach(i => {
        i.addEventListener('input', () => { const v = parseFloat(i.value); if (!isFinite(v)) return; st.map[+i.dataset.r][+i.dataset.c] = v; update(); });
        i.addEventListener('change', () => { if (!isFinite(parseFloat(i.value))) i.value = String(st.map[+i.dataset.r][+i.dataset.c]); });
      });
      modeBs.forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.mode; update(); }));
      q('[data-act="shift"]').addEventListener('click', () => {
        const t = M.shiftTest(st.map);
        st.map = t.after;
        fill();
        update(`After the shift, the max-pool output ${t.keepMax ? 'stayed the same' : 'changed'} and the average-pool output ${t.keepAvg ? 'stayed the same' : 'changed'}.`);
        F.check(2, t.changed && t.keepMax && !t.keepAvg);
      });
      q('[data-act="reset"]').addEventListener('click', () => { st.map = copy(POOL0); fill(); update(); });
      fill();
      update();
    }
  });

  /* =====================================================================
     3 and 4. Gradient descent on L(w) = (w − 3)² + 1, one engine, two sets of challenges
     ===================================================================== */
  const GD = { X0: -3, X1: 9, Y1: 37, MAXN: 200 };
  function gdSVG(pts, W, H) {
    const box = { l: 36, r: W - 12, t: 12, b: H - 28 };
    const sx = scale(GD.X0, GD.X1, box.l, box.r), sy = scale(0, GD.Y1, box.b, box.t), on = w => w >= GD.X0 && w <= GD.X1;
    let s = axes(sx, sy, range(GD.X0, GD.X1, W < 440 ? 2 : 1), [0, 10, 20, 30], box);
    s += tx(box.r, box.b - 6, 'w', 'axn', 'end') + tx(box.l + 6, box.t + 10, 'L(w)', 'axn');
    s += ln(sx(3), box.t, sx(3), box.b, 'minline') + tx(sx(3) + 5, box.t + 10, 'minimum, w = 3', 'axn');
    const cv = [];
    for (let i = 0; i <= 120; i++) { const w = GD.X0 + (GD.X1 - GD.X0) * i / 120; cv.push([sx(w), sy(M.gdLoss(w))]); }
    s += poly(cv, 'curve-soft');
    for (let t = 1; t < pts.length; t++) if (on(pts[t - 1]) && on(pts[t])) s += ln(sx(pts[t - 1]), sy(M.gdLoss(pts[t - 1])), sx(pts[t]), sy(M.gdLoss(pts[t])), 'gd-seg');
    pts.forEach((w, t) => { if (on(w) && t < pts.length - 1) s += shape('circle', sx(w), sy(M.gdLoss(w)), 3, 'gd-dot'); });
    const w = pts[pts.length - 1];
    if (on(w)) s += shape('circle', sx(w), sy(M.gdLoss(w)), 7, 'now');
    else {
      const right = w > GD.X1, x = right ? box.r - 2 : box.l + 2, y = Math.round(box.t + (box.b - box.t) * 0.32), d = right ? 1 : -1;
      s += `<path class="now" d="M${r1(x)} ${y}L${r1(x - d * 13)} ${y - 8}L${r1(x - d * 13)} ${y + 8}Z"/>` + tx(x - d * 18, y + 4, `w = ${fmt(w, 2)}, off the chart`, 'warn', right ? 'end' : 'start');
    }
    return s;
  }
  function gdDef(id, spec) {
    def(id, {
      title: spec.title, intro: spec.intro, challenges: spec.challenges,
      init: () => ({ eta: 0.1, w0: -1, n: 0 }),
      body: (u, st) => `<div class="gd">
        <div class="lab-ctls">${rng(u, 'eta', 'Learning rate η', 0.01, 1.2, 0.01, st.eta, v => fmt(v, 2))}${rng(u, 'w0', 'Start w₀', -2, 8, 0.5, st.w0, v => num(v, 1))}</div>
        <div class="lab-btns"><button type="button" class="btn sm" data-act="step">Step</button><button type="button" class="btn sm ghost" data-act="run">Run 20 steps</button><button type="button" class="btn sm ghost" data-act="reset">Reset</button></div>
        <div class="lab-plot gd-plot"></div>
        <div class="lab-stats gd-stats"></div>
        <p class="lab-eq gd-upd"></p>
        <p class="lab-note gd-factor"></p>
      </div>`,
      wire(F, st) {
        const q = F.q, plot = q('.gd-plot'), stats = q('.gd-stats'), upd = q('.gd-upd'), fac = q('.gd-factor');
        let timer = 0;
        const path = () => M.gdPath(st.w0, st.eta, st.n);
        function draw(k) {
          const p = path().slice(0, k + 1), W = Math.max(260, Math.min(widthOf(plot, 600), 760)), H = Math.round(clamp(W * 0.46, 200, 290));
          const w = p[p.length - 1];
          paintSVG(plot, W, H, `Loss curve L(w) = (w − 3)² + 1 with ${k} gradient-descent step${k === 1 ? '' : 's'} drawn; w is now ${fmt(w, 4)}.`, gdSVG(p, W, H));
        }
        function text(p) {
          const n = st.n, w = p[n], d = Math.abs(w - 3), f = 1 - 2 * st.eta;
          stats.innerHTML = stat('Step t', String(n)) + stat('w', fmt(w, 4)) + stat('L(w)', fmt(M.gdLoss(w), 4)) + stat('|w − 3|', fmt(d, 4));
          upd.textContent = n ? `w${sub(n)} = w${sub(n - 1)} − η·2(w${sub(n - 1)} − 3) = ${fmt(p[n - 1], 4)} − ${fmt(st.eta, 2)} × 2 × (${fmt(p[n - 1], 4)} − 3) = ${fmt(w, 4)}` :
            'Update rule: w ← w − η·dL/dw = w − η·2(w − 3). Press Step to take one.';
          const how = f === 0 ? 'With η = 0.5 the first step lands exactly on the minimum.' :
            Math.abs(f) < 1 ? (f > 0 ? 'w creeps towards 3 from one side.' : 'w jumps across 3 every step, but the jumps shrink.') :
            Math.abs(f) === 1 ? 'w bounces between the same two points for ever.' : 'The distance grows every step: gradient descent diverges.';
          fac.textContent = `Each step turns w − 3 into (1 − 2η)(w − 3), so the distance to the minimum is multiplied by |1 − 2η| = ${fmt(Math.abs(f), 2)}. ${how}`;
          const where = d < 0.01 ? ', within 0.01 of the minimum' : M.gdDiverges(p) ? ', moving away from the minimum' : '';
          F.live(n ? `Step ${n}: w = ${fmt(w, 4)}, L(w) = ${fmt(M.gdLoss(w), 4)}${where}.${n >= GD.MAXN ? ' Stopped at 200 steps.' : ''}` : `w₀ = ${num(st.w0, 1)} and η = ${fmt(st.eta, 2)}. No steps yet.`);
        }
        function refresh(from) {
          clearTimeout(timer);
          const p = path();
          text(p);
          if (from !== undefined && st.n > from && moving()) {
            let k = from;
            const tick = () => { if (!plot.isConnected) return; k++; draw(k); if (k < st.n) timer = setTimeout(tick, 55); };
            tick();
          } else draw(st.n);
          spec.checks(p, st).forEach((ok, i) => F.check(i, ok));
        }
        bindRange(F, 'eta', v => fmt(v, 2), v => { st.eta = v; refresh(); });
        bindRange(F, 'w0', v => num(v, 1), v => { st.w0 = v; refresh(); });
        q('[data-act="step"]').addEventListener('click', () => { const from = st.n; st.n = Math.min(GD.MAXN, st.n + 1); refresh(from); });
        q('[data-act="run"]').addEventListener('click', () => { const from = st.n; st.n = Math.min(GD.MAXN, st.n + 20); refresh(from); });
        q('[data-act="reset"]').addEventListener('click', () => { st.n = 0; refresh(); });
        watch(F.id + ':plot', plot, () => { clearTimeout(timer); draw(st.n); });
        refresh();
      }
    });
  }
  gdDef('gd', {
    title: 'Gradient descent lab',
    intro: 'Minimise L(w) = (w − 3)² + 1, whose slope is dL/dw = 2(w − 3). Each step moves w against the slope: w ← w − η·2(w − 3).',
    challenges: [
      'Converge: get within 0.01 of w = 3 in 10 steps or fewer, starting at least 1 away.',
      'Make it diverge: every step lands further from the minimum.',
      'Make it oscillate but still converge: w jumps across 3 each step and gets closer.'
    ],
    checks: p => [M.gdReached(p, 10, 0.01), M.gdDiverges(p), M.gdZigZag(p)]
  });
  gdDef('o3-lr', {
    title: 'Learning-rate lab',
    intro: 'The same loss, L(w) = (w − 3)² + 1, and the same update, w ← w − η·2(w − 3). Only the learning rate η decides whether training crawls, explodes or lands.',
    challenges: [
      'Too small: with η ≤ 0.02, run 20 steps and see w still far from 3 (less than 60% of the way there).',
      'Too large: pick an η that makes w move further away every step.',
      'Sweet spot: get within 0.01 of w = 3 in 5 steps or fewer, starting at least 1 away.'
    ],
    checks: (p, st) => [
      st.eta <= 0.02 + 1e-9 && p.length > 20 && Math.abs(p[0] - 3) >= 1 && Math.abs(p[20] - 3) > 0.4 * Math.abs(p[0] - 3),
      M.gdDiverges(p),
      M.gdReached(p, 5, 0.01)
    ]
  });

  /* =====================================================================
     5. k-nearest neighbours
     ===================================================================== */
  def('knn', {
    title: 'k-nearest neighbours lab',
    intro: 'Move the query point and change K. The K closest training points vote, and the majority class becomes the prediction.',
    challenges: [
      'Find a spot where K = 1 and K = 7 predict different classes (check it with both values of K).',
      'Find a spot where the vote is as close as it can be: the winner leads by just 1, with K of 3 or more.',
      'Set K = 15 and put the query near the centre of the plot (the small cross): see the majority class win.'
    ],
    init: () => ({ q: { x: 2, y: 4.4 }, k: 3, regions: false }),
    body: (u, st) => `<div class="kn">
      <div class="lab-ctls">${rng(u, 'k', 'K (neighbours)', 1, 15, 2, st.k, v => String(v))}</div>
      <div class="kn-main">
        <div class="lab-plot kn-plot"></div>
        <div class="kn-side">
          <p class="lab-cap">The vote</p>
          <div class="kn-votes"></div>
          <p class="kn-pred"></p>
          <button type="button" class="btn sm ghost kn-reg" aria-pressed="${st.regions}">Show decision regions</button>
          <ul class="lab-legend"><li>${icon('circle', 'f-sky')}Class A</li><li>${icon('triangle', 'f-coral')}Class B</li><li>${icon('query', 'now')}Query</li></ul>
        </div>
      </div>
      <p class="lab-note">Click or tap the plot to move the query. When the plot has focus, the arrow keys move it (hold Shift for bigger steps). Distance is Euclidean.</p>
    </div>`,
    wire(F, st) {
      const q = F.q, plot = q('.kn-plot'), votes = q('.kn-votes'), pred = q('.kn-pred'), reg = q('.kn-reg');
      let geo = null, cache = null, drag = false;
      const name = c => c ? 'B' : 'A';
      function regions(sx, sy) {
        if (cache && cache.k === st.k && cache.S === geo.S) return cache.h;
        const n = 25, step = 10 / n, cw = sx(step) - sx(0), chh = sy(0) - sy(step);
        let h = '';
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const c = M.knn(KNN_PTS, { x: (i + 0.5) * step, y: (j + 0.5) * step }, st.k).pred;
          h += `<rect class="rg${c}" x="${r1(sx(i * step))}" y="${r1(sy((j + 1) * step))}" width="${r1(cw + 0.5)}" height="${r1(chh + 0.5)}"/>`;
        }
        cache = { k: st.k, S: geo.S, h };
        return h;
      }
      function render() {
        const S = Math.max(240, Math.min(widthOf(plot, 420), 440)), box = { l: 26, r: S - 8, t: 8, b: S - 24 };
        const sx = scale(0, 10, box.l, box.r), sy = scale(0, 10, box.b, box.t);
        geo = { S, sx, sy };
        const res = M.knn(KNN_PTS, st.q, st.k), a = res.votes[0], b = res.votes[1];
        let s = st.regions ? `<g class="rg">${regions(sx, sy)}</g>` : '';
        s += axes(sx, sy, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], box, v => String(v), v => String(v));
        s += ln(sx(5) - 6, sy(5), sx(5) + 6, sy(5), 'centre') + ln(sx(5), sy(5) - 6, sx(5), sy(5) + 6, 'centre');
        const rpx = res.radius * (sx(1) - sx(0));
        s += `<circle class="kn-rad" cx="${r1(sx(st.q.x))}" cy="${r1(sy(st.q.y))}" r="${r1(rpx)}"/>`;
        res.nb.forEach(e => { const p = KNN_PTS[e.i]; s += ln(sx(st.q.x), sy(st.q.y), sx(p.x), sy(p.y), 'kn-line'); });
        const near = new Set(res.nb.map(e => e.i));
        KNN_PTS.forEach((p, i) => {
          if (near.has(i)) s += `<circle class="kn-ring" cx="${r1(sx(p.x))}" cy="${r1(sy(p.y))}" r="9.5"/>`;
          s += shape(p.c ? 'triangle' : 'circle', sx(p.x), sy(p.y), 5.5, p.c ? 'f-coral' : 'f-sky');
        });
        s += shape('query', sx(st.q.x), sy(st.q.y), 8, 'now');
        const label = `Scatter plot: 12 class A points (circles) and 8 class B points (triangles). Query at (${fmt(st.q.x, 1)}, ${fmt(st.q.y, 1)}). Click to move it, or use the arrow keys.`;
        const svgEl = paintSVG(plot, S, S, label, s, true);
        if (!svgEl.dataset.wired) wireSVG(svgEl);
        votes.innerHTML = [[0, 'circle', 'sky', a], [1, 'triangle', 'coral', b]].map(v =>
          `<div class="kn-bar"><span>${icon(v[1], 'f-' + v[2])}Class ${name(v[0])}</span><span class="kn-track"><i class="bg-${v[2]}" style="width:${(v[3] / st.k * 100).toFixed(1)}%"></i></span><b>${v[3]}</b></div>`).join('');
        pred.innerHTML = `Prediction: <b>class ${name(res.pred)}</b>, ${Math.max(a, b)} votes to ${Math.min(a, b)}`;
        reg.setAttribute('aria-pressed', String(st.regions));
        F.live(`Query (${fmt(st.q.x, 1)}, ${fmt(st.q.y, 1)}), K = ${st.k}: ${a} A and ${b} B among the nearest, so the prediction is class ${name(res.pred)}.`);
        const p1 = M.knn(KNN_PTS, st.q, 1).pred, p7 = M.knn(KNN_PTS, st.q, 7).pred;
        F.check(0, (st.k === 1 || st.k === 7) && p1 !== p7);
        F.check(1, st.k >= 3 && Math.abs(a - b) === 1);
        F.check(2, st.k === 15 && Math.hypot(st.q.x - 5, st.q.y - 5) <= 1 && res.pred === KNN_MAJ);
      }
      function moveTo(e, el) {
        const r = el.getBoundingClientRect();
        st.q = { x: clamp(Math.round(geo.sx.inv(e.clientX - r.left) * 10) / 10, 0, 10), y: clamp(Math.round(geo.sy.inv(e.clientY - r.top) * 10) / 10, 0, 10) };
        render();
      }
      function wireSVG(el) {
        el.dataset.wired = '1';
        el.addEventListener('click', e => moveTo(e, el));
        el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { drag = true; moveTo(e, el); } });
        el.addEventListener('pointermove', e => { if (drag && e.buttons & 1) moveTo(e, el); else drag = false; });
        el.addEventListener('pointerup', () => { drag = false; });
        el.addEventListener('keydown', e => {
          const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (!d) return;
          e.preventDefault();
          const k = e.shiftKey ? 1 : 0.2;
          st.q = { x: clamp(Math.round((st.q.x + d[0] * k) * 10) / 10, 0, 10), y: clamp(Math.round((st.q.y + d[1] * k) * 10) / 10, 0, 10) };
          render();
        });
      }
      bindRange(F, 'k', v => String(v), v => { st.k = v; render(); });
      reg.addEventListener('click', () => { st.regions = !st.regions; render(); });
      watch(F.id + ':plot', plot, render);
      render();
    }
  });

  /* =====================================================================
     6. Threshold, confusion matrix and ROC
     ===================================================================== */
  def('roc', {
    title: 'Threshold and ROC lab',
    intro: 'Twenty examples each have a model score between 0 and 1 and a true label. Predict positive when score ≥ t, then watch the confusion matrix, the metrics and the point on the ROC curve.',
    challenges: [
      'Reach a recall of 1.0.',
      'Reach a precision of 1.0, with at least one positive prediction.',
      'Find a threshold that gives the highest possible F1 score.'
    ],
    init: () => ({ t: 50 }),
    body: (u, st) => `<div class="rc">
      <div class="lab-ctls">${rng(u, 't', 'Threshold t', 0, 100, 1, st.t, v => fmt(v / 100, 2))}</div>
      <div class="lab-plot rc-strip"></div>
      <div class="rc-main">
        <div class="rc-left">
          <table class="rc-cm"><caption class="lab-cap">Confusion matrix</caption><thead><tr><td></td><th scope="col">Predicted 1</th><th scope="col">Predicted 0</th></tr></thead><tbody></tbody></table>
          <div class="rc-metrics"></div>
        </div>
        <div class="rc-right"><p class="lab-cap">ROC curve (every threshold)</p><div class="lab-plot rc-roc"></div><p class="lab-note rc-auc"></p></div>
      </div>
    </div>`,
    wire(F, st) {
      const q = F.q, strip = q('.rc-strip'), roc = q('.rc-roc'), body = q('.rc-cm tbody'), met = q('.rc-metrics'), aucP = q('.rc-auc');
      const PTS = M.rocPoints(ROC_S, ROC_Y), AUC = M.aucPairs(ROC_S, ROC_Y), BEST = M.bestF1(ROC_S, ROC_Y);
      aucP.textContent = `AUC = ${fmt(AUC, 2)}: the probability that a random positive example scores higher than a random negative one (0.5 is guessing, 1 is perfect).`;
      const frac = (a, b) => `<span class="nw">${b ? `${a} / ${b} = ${fmt(a / b, 3)}` : `${a} / 0, undefined`}</span>`;
      function drawStrip(t) {
        const W = Math.max(260, Math.min(widthOf(strip, 600), 760)), H = 96, box = { l: 70, r: W - 14, t: 16, b: 70 };
        const sx = scale(0, 1, box.l, box.r), yP = 30, yN = 56;
        let s = `<rect class="rc-zone" x="${r1(sx(t))}" y="${box.t - 6}" width="${r1(Math.max(0, box.r - sx(t)))}" height="${box.b - box.t + 6}"/>`;
        [0, 0.25, 0.5, 0.75, 1].forEach(v => { s += ln(sx(v), box.t, sx(v), box.b, 'gl') + tx(sx(v), box.b + 16, num(v, 2), '', 'middle'); });
        s += tx(box.l - 10, yP + 4, 'Actual 1', '', 'end') + tx(box.l - 10, yN + 4, 'Actual 0', '', 'end');
        const mr = W < 420 ? 4.3 : 5.5;
        ROC_S.forEach((sc, i) => { s += ROC_Y[i] ? shape('circle', sx(sc / 100), yP, mr, 'f-sky') : shape('square', sx(sc / 100), yN, mr, 'f-coral'); });
        s += ln(sx(t), box.t - 8, sx(t), box.b, 'thr') + (t > 0.72 ? tx(sx(t) - 6, box.t - 1, 'predicted 1 →', 'axn', 'end') : tx(sx(t) + 6, box.t - 1, 'predicted 1 →', 'axn'));
        paintSVG(strip, W, H, `Scores of the 20 examples on a line from 0 to 1, with the threshold at ${fmt(t, 2)}.`, s);
      }
      function drawROC(c) {
        const S = Math.max(220, Math.min(widthOf(roc, 300), 320)), box = { l: 38, r: S - 10, t: 10, b: S - 30 };
        const sx = scale(0, 1, box.l, box.r), sy = scale(0, 1, box.b, box.t), m = M.metrics(c);
        let s = axes(sx, sy, [0, 0.25, 0.5, 0.75, 1], [0, 0.25, 0.5, 0.75, 1], box, v => num(v, 2), v => num(v, 2));
        s += tx(box.r, box.b - 6, 'FPR', 'axn', 'end') + tx(box.l + 6, box.t + 12, 'TPR', 'axn');
        s += ln(sx(0), sy(0), sx(1), sy(1), 'chance');
        const pts = PTS.map(p => [sx(p.fpr), sy(p.tpr)]);
        s += `<polygon class="roc-area" points="${pts.concat([[sx(1), sy(0)], [sx(0), sy(0)]]).map(p => r1(p[0]) + ',' + r1(p[1])).join(' ')}"/>` + poly(pts, 'roc-line');
        s += shape('circle', sx(m.fpr), sy(m.tpr), 6.5, 'now');
        paintSVG(roc, S, S, `ROC curve with AUC ${fmt(AUC, 2)}. The current threshold sits at FPR ${fmt(m.fpr, 2)}, TPR ${fmt(m.tpr, 2)}.`, s);
      }
      function render() {
        const t = st.t / 100, c = M.confusion(ROC_S, ROC_Y, st.t), m = M.metrics(c);
        drawStrip(t);
        drawROC(c);
        const cell = (k, v, ok) => `<td class="${ok ? 'ok' : 'no'}"><span>${k}</span><b>${v}</b></td>`;
        body.innerHTML = `<tr><th scope="row">Actual 1</th>${cell('TP', c.tp, 1)}${cell('FN', c.fn, 0)}</tr><tr><th scope="row">Actual 0</th>${cell('FP', c.fp, 0)}${cell('TN', c.tn, 1)}</tr>`;
        met.innerHTML = `<p><b>Precision</b> = TP / (TP + FP) = ${frac(c.tp, c.tp + c.fp)}</p>` +
          `<p><b>Recall (TPR)</b> = TP / (TP + FN) = ${frac(c.tp, c.tp + c.fn)}</p>` +
          `<p><b>F1</b> = 2PR / (P + R) = 2TP / (2TP + FP + FN) = ${frac(2 * c.tp, 2 * c.tp + c.fp + c.fn)}</p>` +
          `<p><b>FPR</b> = FP / (FP + TN) = ${frac(c.fp, c.fp + c.tn)}</p>`;
        F.live(`t = ${fmt(t, 2)}: TP ${c.tp}, FP ${c.fp}, FN ${c.fn}, TN ${c.tn}. Precision ${fmt(m.precision, 3)}, recall ${fmt(m.recall, 3)}, F1 ${fmt(m.f1, 3)}, FPR ${fmt(m.fpr, 3)}.`);
        F.check(0, m.recall === 1);
        F.check(1, c.tp > 0 && c.fp === 0);
        F.check(2, m.f1 !== null && m.f1 >= BEST.f1 - 1e-12);
      }
      bindRange(F, 't', v => fmt(v / 100, 2), v => { st.t = v; render(); });
      watch(F.id + ':strip', strip, render);
      watch(F.id + ':roc', roc, render);
      render();
    }
  });

  /* =====================================================================
     7. Activation functions
     ===================================================================== */
  const ACT = {
    relu: { name: 'ReLU', f: 'ReLU', y: [-1, 5], ticks: [0, 1, 2, 3, 4, 5] },
    sigmoid: { name: 'Sigmoid', f: 'σ', y: [-1.2, 1.2], ticks: [-1, -0.5, 0, 0.5, 1] },
    tanh: { name: 'tanh', f: 'tanh', y: [-1.2, 1.2], ticks: [-1, -0.5, 0, 0.5, 1] }
  };
  def('o3-activation', {
    title: 'Activation functions lab',
    intro: 'Pick an activation and slide x. The tangent line’s slope is the gradient f′(x): the number backpropagation multiplies by when it passes through this neuron.',
    challenges: [
      'Find the x where the sigmoid’s gradient is largest.',
      'Find an x where the ReLU’s gradient is exactly 0.',
      'Compare tanh(0) with σ(0): look at both at x = 0. Which one is zero-centred?'
    ],
    init: () => ({ fn: 'sigmoid', x: 2, seen: {} }),
    body: (u, st) => `<div class="ac">
      ${seg(u + '-fl', 'Function', Object.keys(ACT).map(k => [k, ACT[k].name]), st.fn, 'fn')}
      <div class="lab-ctls">${rng(u, 'x', 'Input x', -5, 5, 0.1, st.x, v => fmt(v, 1))}</div>
      <div class="lab-plot ac-plot"></div>
      <ul class="lab-legend"><li><i class="lg lg-f"></i>f(x)</li><li><i class="lg lg-d"></i>f′(x)</li><li><i class="lg lg-t"></i>tangent at x</li></ul>
      <div class="lab-stats ac-stats"></div>
      <p class="lab-eq ac-eq"></p>
    </div>`,
    wire(F, st) {
      const R = F.root, q = F.q, plot = q('.ac-plot'), stats = q('.ac-stats'), eq = q('.ac-eq'), fnBs = Array.from(R.querySelectorAll('[data-fn]'));
      const clipId = F.u + '-clip';
      function render() {
        const A = ACT[st.fn], x = st.x, v = M.act(st.fn, x), at0 = Math.abs(x) < 1e-6;
        const W = Math.max(260, Math.min(widthOf(plot, 600), 760)), H = Math.round(clamp(W * 0.5, 210, 300)), box = { l: 36, r: W - 12, t: 12, b: H - 28 };
        const sx = scale(-5, 5, box.l, box.r), sy = scale(A.y[0], A.y[1], box.b, box.t);
        let s = `<defs><clipPath id="${clipId}"><rect x="${box.l}" y="${box.t}" width="${r1(box.r - box.l)}" height="${r1(box.b - box.t)}"/></clipPath></defs>`;
        s += axes(sx, sy, range(-4, 4, W < 440 ? 2 : 1), A.ticks, box, n => num(n, 1), n => num(n, 1));
        s += `<g clip-path="url(#${clipId})">`;
        if (st.fn === 'relu') {
          s += poly([[sx(-5), sy(0)], [sx(0), sy(0)], [sx(5), sy(5)]], 'curve');
          s += ln(sx(-5), sy(0), sx(0), sy(0), 'dcurve') + ln(sx(0), sy(1), sx(5), sy(1), 'dcurve');
        } else {
          const f = [], d = [];
          for (let i = 0; i <= 160; i++) { const z = -5 + i / 16, a = M.act(st.fn, z); f.push([sx(z), sy(a.y)]); d.push([sx(z), sy(a.d)]); }
          s += poly(f, 'curve') + poly(d, 'dcurve');
        }
        s += ln(sx(x - 1.6), sy(v.y - 1.6 * v.d), sx(x + 1.6), sy(v.y + 1.6 * v.d), 'tangent') + '</g>';
        s += ln(sx(x), box.t, sx(x), box.b, 'xline');
        s += shape('circle', sx(x), sy(v.y), 6.5, 'now');
        paintSVG(plot, W, H, `${A.name} curve with its derivative. At x = ${fmt(x, 1)}, f(x) = ${fmt(v.y, 4)} and f′(x) = ${fmt(v.d, 4)}.`, s);
        fnBs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fn === st.fn)));
        const dText = st.fn === 'relu' && at0 ? 'undefined' : fmt(v.d, 4);
        stats.innerHTML = stat('x', fmt(x, 1)) + stat(`${A.f}(x)`, fmt(v.y, 4)) + stat(`${A.f}′(x)`, dText);
        eq.textContent = st.fn === 'relu' ? `ReLU(x) = max(0, x) = ${fmt(v.y, 4)}\nReLU′(x) = 1 for x > 0 and 0 for x < 0; at x = 0 it is undefined, and libraries use 0.` :
          st.fn === 'sigmoid' ? `σ(x) = 1 / (1 + e⁻ˣ) = ${fmt(v.y, 4)}\nσ′(x) = σ(x)(1 − σ(x)) = ${fmt(v.y, 4)} × ${fmt(1 - v.y, 4)} = ${fmt(v.d, 4)}` :
          `tanh(x) = (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ) = ${fmt(v.y, 4)}\ntanh′(x) = 1 − tanh²(x) = 1 − ${fmt(v.y, 4)}² = ${fmt(v.d, 4)}`;
        F.live(`x = ${fmt(x, 1)}: ${A.f}(x) = ${fmt(v.y, 4)}, ${A.f}′(x) = ${dText}.`);
        if (at0) st.seen[st.fn] = true;
        F.check(0, st.fn === 'sigmoid' && at0);
        F.check(1, st.fn === 'relu' && x < -1e-6);
        F.check(2, !!(st.seen.sigmoid && st.seen.tanh));
      }
      bindRange(F, 'x', v => fmt(v, 1), v => { st.x = Math.abs(v) < 1e-9 ? 0 : v; render(); });
      fnBs.forEach(b => b.addEventListener('click', () => { st.fn = b.dataset.fn; render(); }));
      watch(F.id + ':plot', plot, render);
      render();
    }
  });

  /* =====================================================================
     8. k-means
     ===================================================================== */
  const KM_COL = ['yellow', 'sky', 'coral', 'mint', 'cream'], KM_SHAPE = ['circle', 'square', 'triangle', 'diamond', 'down'];
  function pick(n, k) { const idx = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < k; i++) { const j = i + Math.floor(Math.random() * (n - i)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } return idx.slice(0, k); }
  def('kmeans', {
    title: 'k-means lab',
    intro: 'Twenty-four unlabelled points. k-means repeats two steps: assign every point to its nearest centroid, then move each centroid to the mean of its points. Inertia is the sum of squared distances from the points to their centroids.',
    challenges: [
      'Reach convergence: an assign step where no point changes cluster.',
      `With K = 3, converge to an inertia within 5% of the best possible, ${fmt(KM_BEST3, 3)}. Restart if you get stuck.`,
      'Converge with K = 1 and with K = 5, and compare their inertia.'
    ],
    init: () => ({ k: 3, cents: KM_START.map(i => KM_PTS[i].slice()), lab: null, phase: 'init', converged: false, iter: 0, best: {},
      msg: 'Three centroids sit on three of the data points. Press Assign step, or Run to convergence.' }),
    body: (u, st) => `<div class="km">
      <div class="lab-ctls">${rng(u, 'k', 'K (clusters)', 1, 5, 1, st.k, v => String(v))}</div>
      <div class="lab-btns"><button type="button" class="btn sm" data-act="assign">Assign step</button><button type="button" class="btn sm" data-act="update">Update step</button><button type="button" class="btn sm ghost" data-act="run">Run to convergence</button><button type="button" class="btn sm ghost" data-act="init">Random start</button></div>
      <div class="km-main">
        <div class="lab-plot km-plot"></div>
        <div class="km-side">
          <div class="lab-stats km-stats"></div>
          <p class="lab-cap">Lowest converged inertia found, by K</p>
          <ul class="km-elbow"></ul>
        </div>
      </div>
      <p class="lab-note">Colours and shapes show clusters; a thick × is a centroid. Random start puts the K centroids on K different data points.</p>
    </div>`,
    wire(F, st) {
      const q = F.q, plot = q('.km-plot'), stats = q('.km-stats'), elbow = q('.km-elbow');
      let svgEl = null, S = 0, sx = null, sy = null, anim = 0;
      const stop = () => clearTimeout(anim);
      const inertia = () => st.lab ? M.inertia(KM_PTS, st.lab, st.cents) : null;
      function base() {
        const size = Math.max(240, Math.min(widthOf(plot, 420), 430));
        if (svgEl && svgEl.isConnected && size === S) return;
        S = size;
        const box = { l: 26, r: S - 8, t: 8, b: S - 24 };
        sx = scale(0, 10, box.l, box.r); sy = scale(0, 10, box.b, box.t);
        const g = axes(sx, sy, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], box, v => String(v), v => String(v));
        plot.innerHTML = `<svg class="lab-svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img"><g>${g}</g><g class="km-lines"></g><g class="km-pts"></g><g class="km-cs"></g></svg>`;
        svgEl = plot.firstElementChild;
      }
      function draw(snap) {
        base();
        const cents = (snap || st).cents, lab = (snap || st).lab;
        svgEl.querySelector('.km-lines').innerHTML = lab ? KM_PTS.map((p, i) => ln(sx(p[0]), sy(p[1]), sx(cents[lab[i]][0]), sy(cents[lab[i]][1]), 'km-l l-' + KM_COL[lab[i]])).join('') : '';
        svgEl.querySelector('.km-pts').innerHTML = KM_PTS.map((p, i) => lab ? shape(KM_SHAPE[lab[i]], sx(p[0]), sy(p[1]), 5.2, 'f-' + KM_COL[lab[i]]) : shape('circle', sx(p[0]), sy(p[1]), 4.5, 'hollow')).join('');
        const gs = svgEl.querySelector('.km-cs');
        if (gs.children.length !== cents.length) gs.innerHTML = cents.map((c, j) => `<g class="km-c">${shape('cross', 0, 0, 11, 'f-' + KM_COL[j])}</g>`).join('');
        Array.from(gs.children).forEach((g, j) => { g.style.transform = `translate(${r1(sx(cents[j][0]))}px, ${r1(sy(cents[j][1]))}px)`; });
        svgEl.setAttribute('aria-label', `Scatter plot of 24 points and ${cents.length} centroid${cents.length > 1 ? 's' : ''}${lab ? ', with each point coloured by its cluster' : ', not yet assigned'}.`);
      }
      function text() {
        const I = inertia();
        stats.innerHTML = stat('Iteration', String(st.iter)) + stat('Inertia', I === null ? '—' : fmt(I, 2)) + stat('Status', st.converged ? 'Converged' : st.lab ? 'Running' : 'Not assigned');
        const vals = [1, 2, 3, 4, 5].map(k => st.best[k]), mx = Math.max.apply(null, vals.filter(v => v !== undefined).concat(1));
        elbow.innerHTML = vals.map((v, i) => `<li><span>K = ${i + 1}</span><span class="km-eb">${v === undefined ? '' : `<i style="width:${Math.max(2, v / mx * 100).toFixed(1)}%"></i>`}</span><b>${v === undefined ? '—' : fmt(v, 1)}</b></li>`).join('');
        F.live(st.msg);
      }
      function record() { const I = inertia(); st.best[st.k] = Math.min(st.best[st.k] === undefined ? Infinity : st.best[st.k], I); }
      function checks() {
        const I = inertia();
        F.check(0, st.converged);
        F.check(1, st.converged && st.k === 3 && I !== null && I <= 1.05 * KM_BEST3 + 1e-9);
        F.check(2, st.best[1] !== undefined && st.best[5] !== undefined);
      }
      function start() {
        stop();
        st.cents = pick(KM_PTS.length, st.k).map(i => KM_PTS[i].slice());
        st.lab = null; st.phase = 'init'; st.converged = false; st.iter = 0;
        st.msg = `New start: ${st.k} centroid${st.k > 1 ? 's' : ''} placed on random data points. Next: assign.`;
        draw(); text(); checks();
      }
      function assign() {
        stop();
        const nl = M.kmAssign(KM_PTS, st.cents), changed = st.lab ? nl.filter((v, i) => v !== st.lab[i]).length : nl.length, fresh = !st.lab;
        if (st.phase === 'updated' && changed === 0) {
          st.lab = nl; st.converged = true; record();
          st.msg = `No point changed cluster, so k-means has converged. Inertia ${fmt(inertia(), 2)}.`;
        } else {
          st.lab = nl; st.phase = 'assigned';
          st.msg = fresh ? `All 24 points went to their nearest centroid. Inertia ${fmt(inertia(), 2)}. Next: update.` :
            changed ? `${changed} point${changed > 1 ? 's' : ''} changed cluster. Inertia ${fmt(inertia(), 2)}. Next: update.` :
            'Nothing changed, because the centroids have not moved since the last assign step. Next: update.';
        }
        draw(); text(); checks();
      }
      function update() {
        stop();
        if (!st.lab) { st.msg = 'Assign the points first: each centroid moves to the mean of its own points.'; text(); return; }
        const nc = M.kmUpdate(KM_PTS, st.lab, st.cents), move = Math.max.apply(null, nc.map((c, j) => Math.hypot(c[0] - st.cents[j][0], c[1] - st.cents[j][1])));
        const empty = st.cents.length - new Set(st.lab).size;
        st.cents = nc; st.phase = 'updated'; st.iter++;
        st.msg = (move < 1e-12 ? 'No centroid moved: each already sits at the mean of its points.' : `Each centroid moved to the mean of its points (largest move ${fmt(move, 2)}).`) +
          ` Inertia ${fmt(inertia(), 2)}. Next: assign.${empty ? ` ${empty} centroid${empty > 1 ? 's' : ''} won no points and stayed put.` : ''}`;
        draw(); text(); checks();
      }
      function run() {
        stop();
        const snaps = [];
        let cents = st.cents, lab = st.lab, phase = st.phase, iter = st.iter;
        if (phase === 'assigned') { cents = M.kmUpdate(KM_PTS, lab, cents); iter++; phase = 'updated'; snaps.push({ cents, lab }); }
        for (let g = 0; g < 100; g++) {
          const nl = M.kmAssign(KM_PTS, cents), changed = lab ? nl.filter((v, i) => v !== lab[i]).length : nl.length;
          if (phase === 'updated' && changed === 0) break;
          lab = nl; snaps.push({ cents, lab });
          cents = M.kmUpdate(KM_PTS, lab, cents); iter++; phase = 'updated'; snaps.push({ cents, lab });
        }
        st.cents = cents; st.lab = lab; st.phase = 'updated'; st.converged = true; st.iter = iter;
        record();
        const I = inertia();
        st.msg = `Converged after ${iter} iteration${iter === 1 ? '' : 's'}: no point changes cluster any more. Inertia ${fmt(I, 2)}.` +
          (st.k === 3 && I > 1.05 * KM_BEST3 ? ' That is a local minimum, not the best clustering: try a random start.' : '');
        text(); checks();
        if (snaps.length && moving()) {
          let i = 0;
          const tick = () => { if (!plot.isConnected) return; draw(snaps[i]); i++; anim = setTimeout(i < snaps.length ? tick : () => { if (plot.isConnected) draw(); }, 340); };
          tick();
        } else draw();
      }
      bindRange(F, 'k', v => String(v), v => { st.k = v; start(); });
      q('[data-act="init"]').addEventListener('click', start);
      q('[data-act="assign"]').addEventListener('click', assign);
      q('[data-act="update"]').addEventListener('click', update);
      q('[data-act="run"]').addEventListener('click', run);
      watch(F.id + ':plot', plot, () => { stop(); draw(); });
      draw(); text(); checks();
    }
  });

  /* =====================================================================
     9. Logistic regression in one dimension
     ===================================================================== */
  def('logreg', {
    title: 'Logistic regression lab',
    intro: 'Twelve points on a line, each labelled 0 or 1. The model predicts ŷ = σ(w·x + b) and answers 1 when ŷ ≥ 0.5, which is when w·x + b ≥ 0. The decision boundary is x = −b/w.',
    challenges: [
      'Reach 100% accuracy.',
      `Get the log loss below ${fmt(LR_TARGET, 2)}.`,
      'Put the decision boundary exactly at x = 0.'
    ],
    init: () => ({ w: 0.5, b: 1 }),
    body: (u, st) => `<div class="lr">
      <div class="lab-ctls">${rng(u, 'w', 'Weight w', -4, 4, 0.1, st.w, v => fmt(v, 1))}${rng(u, 'b', 'Bias b', -6, 6, 0.1, st.b, v => fmt(v, 1))}</div>
      <div class="lab-plot lr-plot"></div>
      <ul class="lab-legend"><li>${icon('circle', 'f-sky')}Label 1</li><li>${icon('square', 'f-coral')}Label 0</li><li><i class="lg lg-b"></i>Boundary x = −b/w</li><li>${icon('circle', 'miss')}Misclassified</li></ul>
      <div class="lab-stats lr-stats"></div>
      <p class="lab-eq">Log loss = −(1/n) Σ [yᵢ ln ŷᵢ + (1 − yᵢ) ln(1 − ŷᵢ)]
where ŷᵢ = σ(w·xᵢ + b) and n = 12</p>
      <p class="lab-note lr-worst"></p>
    </div>`,
    wire(F, st) {
      const q = F.q, plot = q('.lr-plot'), stats = q('.lr-stats'), worst = q('.lr-worst');
      function render() {
        const w = st.w, b = st.b, n = LR_X.length, right = M.lrCorrect(LR_X, LR_Y, w, b), loss = M.logLoss(LR_X, LR_Y, w, b);
        const hasB = Math.abs(w) > 1e-9, xb = hasB ? -b / w : null;
        const W = Math.max(260, Math.min(widthOf(plot, 600), 760)), H = Math.round(clamp(W * 0.42, 200, 270)), box = { l: 36, r: W - 12, t: 14, b: H - 28 };
        const sx = scale(-4.5, 4.5, box.l, box.r), sy = scale(-0.1, 1.1, box.b, box.t), mr = W < 440 ? 4.5 : 5.5;
        let s = axes(sx, sy, range(-4, 4, W < 440 ? 2 : 1), [0, 0.5, 1], box, v => num(v, 1), v => num(v, 1));
        s += ln(box.l, sy(0.5), box.r, sy(0.5), 'half') + tx(box.r, sy(0.5) - 5, 'ŷ = 0.5', 'axn', 'end');
        if (hasB && xb >= -4.5 && xb <= 4.5) {
          const lft = sx(xb) > box.r - 70;
          s += ln(sx(xb), box.t, sx(xb), box.b, 'bound') + tx(sx(xb) + (lft ? -6 : 6), box.t + 10, `x = ${fmt(xb, 2)}`, 'axn', lft ? 'end' : 'start');
        }
        const cv = [];
        for (let i = 0; i <= 180; i++) { const x = -4.5 + i / 20; cv.push([sx(x), sy(M.sigmoid(w * x + b))]); }
        let worstI = 0, worstL = -1;
        LR_X.forEach((x, i) => {
          const p = M.sigmoid(w * x + b), li = -Math.log(clamp(LR_Y[i] ? p : 1 - p, 1e-15, 1));
          if (li > worstL) { worstL = li; worstI = i; }
          s += ln(sx(x), sy(LR_Y[i]), sx(x), sy(p), 'resid');
        });
        s += poly(cv, 'curve');
        LR_X.forEach((x, i) => {
          const ok = (w * x + b >= 0 ? 1 : 0) === LR_Y[i];
          if (!ok) s += shape('circle', sx(x), sy(LR_Y[i]), mr + 4, 'miss');
          s += shape(LR_Y[i] ? 'circle' : 'square', sx(x), sy(LR_Y[i]), mr, LR_Y[i] ? 'f-sky' : 'f-coral');
        });
        paintSVG(plot, W, H, `Sigmoid curve for w = ${fmt(w, 1)}, b = ${fmt(b, 1)} over 12 labelled points; ${right} of 12 are classified correctly.`, s);
        stats.innerHTML = stat('Accuracy', `${right} / ${n} (${pct(right / n)})`) + stat('Log loss', fmt(loss, 3)) + stat('Boundary', hasB ? `x = ${fmt(xb, 2)}` : 'none (w = 0)');
        const pw = M.sigmoid(w * LR_X[worstI] + b);
        worst.textContent = `Largest single loss: the point at x = ${fmt(LR_X[worstI], 1)} (label ${LR_Y[worstI]}) gets ŷ = ${fmt(pw, 3)}, so it adds −ln(${fmt(LR_Y[worstI] ? pw : 1 - pw, 3)}) = ${fmt(worstL, 3)} before averaging.`;
        F.live(`w = ${fmt(w, 1)}, b = ${fmt(b, 1)}: accuracy ${right} / ${n}, log loss ${fmt(loss, 3)}${hasB ? `, boundary at x = ${fmt(xb, 2)}` : ''}.`);
        F.check(0, right === n);
        F.check(1, loss < LR_TARGET);
        F.check(2, Math.abs(b) < 1e-9 && hasB);
      }
      bindRange(F, 'w', v => fmt(v, 1), v => { st.w = Math.abs(v) < 1e-9 ? 0 : v; render(); });
      bindRange(F, 'b', v => fmt(v, 1), v => { st.b = Math.abs(v) < 1e-9 ? 0 : v; render(); });
      watch(F.id + ':plot', plot, render);
      render();
    }
  });

  /* =====================================================================
     Mounting
     ===================================================================== */
  const MOUNTED = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  IOAI.mountLabs = function (root) {
    root = root || (typeof document !== 'undefined' ? document : null);
    if (!root || !root.querySelectorAll) return;
    const els = [];
    if (root.matches && root.matches('[data-lab]')) els.push(root);
    root.querySelectorAll('[data-lab]').forEach(e => els.push(e));
    els.forEach(el => {
      const id = el.getAttribute('data-lab'), lab = LABS[id];
      if (!lab || (MOUNTED && MOUNTED.has(el) && el.querySelector('.lab'))) return;
      try { lab.mount(el, makeCtx(id)); if (MOUNTED) MOUNTED.add(el); } catch (e) {
        if (G.console) console.error('Lab ' + id + ' could not load', e);
        el.innerHTML = '<p class="lab-fail">This lab could not load. Reload the page to try again.</p>';
      }
    });
  };
})();
