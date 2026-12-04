/* Small helpers shared by every view. */
(function () {
  'use strict';
  const IOAI = window.IOAI = window.IOAI || {};
  const U = IOAI.U = {};

  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Inline markup used in lesson text: `code` and **bold**. */
  U.inline = s => U.esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  /* Lesson text is a list of blocks: a string is a paragraph, a string starting with "- " is a bullet,
     and {code: [lines]} is a code block. */
  U.blocks = list => {
    if (list == null) return '';
    if (!Array.isArray(list)) list = [list];
    let html = '', bullets = [];
    const flush = () => { if (bullets.length) { html += '<ul>' + bullets.map(b => `<li>${U.inline(b)}</li>`).join('') + '</ul>'; bullets = []; } };
    for (const b of list) {
      if (b && typeof b === 'object' && b.code) { flush(); html += `<pre class="code"><code>${U.esc(b.code.join('\n'))}</code></pre>`; }
      else if (typeof b === 'string' && b.startsWith('- ')) bullets.push(b.slice(2));
      else { flush(); html += `<p>${U.inline(b)}</p>`; }
    }
    flush();
    return html;
  };

  /* Dates are local "YYYY-MM-DD" strings. */
  const pad = n => String(n).padStart(2, '0');
  U.pad = pad;
  U.ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  U.parse = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  U.today = () => U.ymd(new Date());
  U.addDays = (s, n) => { const d = U.parse(s); d.setDate(d.getDate() + n); return U.ymd(d); };
  U.diff = (a, b) => Math.round((U.parse(b) - U.parse(a)) / 86400000);
  U.dow = s => U.parse(s).getDay();
  U.isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(U.parse(s));
  U.DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  U.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  U.fmt = (s, style) => {
    const d = U.parse(s), m = U.MONTHS[d.getMonth()];
    if (style === 'short') return `${d.getDate()} ${m.slice(0, 3)}`;
    if (style === 'day') return `${U.DAYS[d.getDay()]} ${d.getDate()} ${m}`;
    if (style === 'dayyear') return `${U.DAYS[d.getDay()]} ${d.getDate()} ${m} ${d.getFullYear()}`;
    return `${d.getDate()} ${m} ${d.getFullYear()}`;
  };
  U.mins = m => { m = Math.round(m || 0); if (m < 60) return `${m} min`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h} h ${r} min` : `${h} h`; };
  U.clock = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s); };
  U.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  U.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
  U.plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
  U.list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];

  let toastTimer = 0;
  U.toast = msg => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  };

  /* Line icons on a 24px grid, drawn with currentColor. */
  const P = {
    home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v11.5h13V9"/><path d="M10 20.5V14h4v6.5"/>',
    book: '<path d="M12 6.5C10.4 5.1 8.3 4.5 3.5 4.5v14c4.8 0 6.9.6 8.5 2 1.6-1.4 3.7-2 8.5-2v-14c-4.8 0-6.9.6-8.5 2z"/><path d="M12 6.5v14"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    repeat: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.5"/><path d="M20 4.5v5h-5"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.5"/><path d="M4 19.5v-5h5"/>',
    note: '<path d="M6 3.5h9l4 4v13H6z"/><path d="M15 3.5v4h4"/><path d="m9.5 12 5 5M14.5 12l-5 5"/>',
    sigma: '<path d="M17.5 7V4h-12l6.5 8-6.5 8h12v-3"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M18.6 6.4l1.4-1.4"/>',
    trophy: '<path d="M7.5 3.5h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M16.5 5.5H20v1.2a3.5 3.5 0 0 1-3.6 3.5M7.5 5.5H4v1.2a3.5 3.5 0 0 0 3.6 3.5"/><path d="M12 13.5v3.5M8.5 20.5h7M9.5 17h5v3.5"/>',
    sliders: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    left: '<path d="m14.5 6-6 6 6 6"/>',
    right: '<path d="m9.5 6 6 6-6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    flag: '<path d="M6 21V4M6 4.5h10.5l-2 4 2 4H6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5.5" y="11" width="13" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 13h9l1-13M9.5 7V4.5h5V7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    move: '<path d="M4 12h11M11 7l5 5-5 5M20 5v14"/>',
    ext: '<path d="M14 4h6v6M20 4l-8.5 8.5M18 13.5V20H4V6h6.5"/>',
    print: '<path d="M7 9V3.5h10V9M7 17.5H4.5V10h15v7.5H17"/><path d="M7 14h10v6.5H7z"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'
  };
  U.icon = (name, size) => `<svg class="ic" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
  U.arrowBtn = () => ''; /* buttons say what they do; no decorative arrows */

  U.ring = (p, size, text) => {
    const r = 15.5, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p));
    return `<svg class="ring" width="${size || 42}" height="${size || 42}" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" class="ring-bg"/>${v ? '' : '<!--'}<circle cx="18" cy="18" r="${r}" class="ring-fg" stroke-dasharray="${(c * v / 100).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 18 18)"/>${v ? '' : '-->'}<text x="18" y="21" text-anchor="middle">${text == null ? v + '%' : U.esc(text)}</text></svg>`;
  };
  /* A level node on the path: a progress ring around the level number. */
  U.node = (p, n) => {
    const r = 22, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p));
    return `<svg class="node" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="${r}" class="nb"/>${v ? '' : '<!--'}<circle cx="26" cy="26" r="${r}" class="nf" stroke-dasharray="${(c * v / 100).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 26 26)"/>${v ? '' : '-->'}<text x="26" y="34" text-anchor="middle">${n}</text></svg>`;
  };
  U.bar = p => `<div class="bar" role="img" aria-label="${p}%"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
  U.dots = n => '●'.repeat(n) + '○'.repeat(3 - n);
})();
