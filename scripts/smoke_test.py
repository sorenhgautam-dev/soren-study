from playwright.sync_api import sync_playwright
import pathlib
URL = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
errs, notes = [], []
def step(name, fn):
    try:
        r = fn(); notes.append(f'ok   {name}' + (f': {r}' if r is not None else ''))
    except Exception as e:
        notes.append(f'FAIL {name}: {str(e).splitlines()[0][:170]}')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
    pg.goto(URL); pg.wait_for_timeout(500)
    def go(h): pg.evaluate(f"location.hash = '{h}'"); pg.wait_for_timeout(120)
    for r in ['#/', '#/curriculum', '#/lesson/intelligence', '#/lesson/linreg/4', '#/lesson/o3-mlp', '#/planner', '#/revision', '#/revision/session', '#/mistakes', '#/formulas', '#/formulas/terms', '#/mock', '#/ioai', '#/settings', '#/round1', '#/r1sheet', '#/play', '#/play/daily', '#/play/match', '#/quests/ioi', '#/quests/ibo', '#/lesson/o4-conv/3']:
        step('page ' + r, lambda r=r: (go(r), pg.inner_text('h1').strip()[:40])[1])
    def quiz():
        go('#/lesson/linreg/7')
        for k in range(3): pg.click(f'button[data-do="quiz-pick"][data-k="{k}"][data-o="1"]')
        a = pg.inner_text('.qresult .qr-label')
        go('#/lesson/linreg/8')
        for k in range(3): pg.click(f'button[data-do="quiz-pick"][data-k="{k}"][data-o="0"]')
        c = pg.inner_text('.qresult .qr-label')
        pg.click('.qresult button[data-st="mastered"]'); pg.wait_for_timeout(100)
        return f'{a} / {c} / status now {pg.inner_text(".seg.on")}'
    step('quizzes and mastery', quiz)
    step('mistakes notebook', lambda: (go('#/mistakes'), str(len(pg.query_selector_all('.mistake'))) + ' mistakes')[1])
    def planner():
        go('#/planner'); n0 = len(pg.query_selector_all('.task'))
        pg.click('button[data-do="task-new"]'); pg.fill('form[data-sub="task-save"] input[name="title"]', 'Test task')
        pg.click('form[data-sub="task-save"] button[type="submit"]'); pg.wait_for_timeout(100); n1 = len(pg.query_selector_all('.task'))
        pg.click('.task:last-child button[data-do="task-timer"]'); pg.wait_for_timeout(1200); pg.click('.task:last-child button[data-do="task-timer"]')
        pg.click('.task:last-child button[data-do="task-edit"]'); pg.fill('form[data-sub="task-save"] input[name="title"]', 'Edited task')
        pg.click('form[data-sub="task-save"] button[type="submit"]'); pg.wait_for_timeout(100); t = pg.inner_text('.task:last-child .tt')
        pg.click('.task:last-child input[data-ch="task-done"]'); pg.wait_for_timeout(100)
        pg.click('.task:last-child button[data-do="task-move-open"]'); pg.click('form[data-sub="task-move"] button[type="submit"]'); pg.wait_for_timeout(100)
        return f'tasks {n0} -> {n1} after adding -> {len(pg.query_selector_all(".task"))} after moving one; edited title "{t[:12]}"'
    step('planner', planner)
    def mock():
        go('#/mock'); pg.select_option('select[name="scope"]', 'l0'); pg.select_option('select[name="n"]', '10')
        pg.click('form[data-sub="mock-start"] button[type="submit"]'); pg.wait_for_timeout(200)
        for i in range(10):
            pg.click('button[data-do="mock-pick"] >> nth=0'); pg.wait_for_timeout(20)
            if i < 9: pg.click('button[data-do="mock-go"]:has-text("Next")'); pg.wait_for_timeout(20)
        pg.click('button[data-do="mock-confirm"]'); pg.click('button[data-do="mock-submit"]'); pg.wait_for_timeout(200)
        return 'score ' + pg.inner_text('.result-hero .pct')
    step('mock exam', mock)
    step('search', lambda: (go('#/'), pg.fill('#gsearch', 'gradient'), pg.wait_for_timeout(100), str(len(pg.query_selector_all('#gresults a'))) + ' results')[3])
    def settings():
        go('#/settings'); pg.click('button[data-do="set-theme"][data-v="light"]'); pg.wait_for_timeout(80)
        t = pg.evaluate('document.documentElement.dataset.theme'); pg.click('button[data-do="set-theme"][data-v="dark"]')
        pg.fill('input[name="weekdayMin"]', '45'); pg.press('input[name="weekdayMin"]', 'Tab'); pg.wait_for_timeout(100)
        return f'theme switch {t}, weekday minutes saved as ' + str(pg.evaluate("JSON.parse(localStorage.getItem('ioai27-dashboard-v1')).settings.weekdayMin"))
    step('settings', settings)
    go('#/'); pg.wait_for_timeout(300); pg.screenshot(path='shot-home.png')
    go('#/lesson/linreg/4'); pg.wait_for_timeout(300); pg.screenshot(path='shot-lesson.png')
    b.close()
print('\n'.join(notes)); print('JS errors:', errs[:8] if errs else 'none')
