"""Build dist/ioai-dashboard-online.html: the whole app in one self-contained HTML file.
Use it to publish the dashboard as a single page, for example on any static host.
The single file uses plain hash routes (#curriculum, #lesson--linreg--4) instead of #/paths,
renames the settings route to #prefs, and hides the export button (downloads are blocked there).
Run from the project folder:  python3 scripts/build_single_file.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')

def must(s, old, new):
    assert s.count(old) == 1, ('expected exactly one match for', old[:70])
    return s.replace(old, new)

def patch(src, code):
    if src == 'js/app.js':
        code = must(code, "const parts = h.split('/').filter(Boolean);",
                    "const parts = h.split(/\\/|--/).filter(Boolean);\n    if (parts[0] === 'prefs') parts[0] = 'settings';")
        code = must(code, "IOAI.go = path => { const target = '#/' + path; if (location.hash === target || (path === '' && (location.hash === '' || location.hash === '#/'))) IOAI.refresh(); else location.hash = target; };",
                    "IOAI.toHash = href => { let p = String(href).replace(/^#\\/?/, ''); if (/^settings/.test(p)) p = p.replace(/^settings/, 'prefs'); return p ? '#' + p.replace(/\\//g, '--') : '#home'; };\n"
                    "  IOAI.go = path => { const target = IOAI.toHash('#/' + path); if (location.hash === target) IOAI.refresh(); else location.hash = target; };\n"
                    "  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^=\"#/\"]'); if (!a || a.hasAttribute('data-do') || e.ctrlKey || e.metaKey) return; e.preventDefault(); const t = IOAI.toHash(a.getAttribute('href')); if (location.hash === t) IOAI.refresh(); else location.hash = t; }, true);")
        code = must(code, "if (a) location.hash = a.getAttribute('href');", "if (a) location.hash = IOAI.toHash(a.getAttribute('href'));")
        code = must(code, "/^#\\/mock\\/?$/.test(location.hash)", "/^#\\/?mock\\/?$/.test(location.hash)")
    if src == 'js/views-settings.js':
        code = must(code, "`<button class=\"btn sm\" data-do=\"export\">${U.icon('down', 16)}Export progress</button>` +",
                    "`<span class=\"small muted\">Exporting a backup file works in the downloadable version.</span>` +")
    assert '</script' not in code.lower(), src
    return code

html = re.sub(r'<script src="([^"]+)"></script>',
              lambda m: '<script>\n' + patch(m.group(1), (root / m.group(1)).read_text(encoding='utf-8')) + '\n</script>', html)
css = (root / 'css' / 'app.css').read_text(encoding='utf-8') + "\n:root { box-sizing: border-box; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }\n"
html = must(html, '<link rel="stylesheet" href="css/app.css">', '<style>\n' + css + '\n</style>')
html = must(html, 'content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"')
out = root / 'dist' / 'ioai-dashboard-online.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf-8')
print('wrote', out, round(len(html.encode()) / 1024), 'KB')
