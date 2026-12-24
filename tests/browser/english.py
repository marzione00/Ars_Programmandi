"""The site in English: the same laboratories, exercises and projects, and no text left in Italian.

The programs of the lessons and of the examples in English are run by tests/browser/lessons.py and tests/browser/recordings.py.
"""

import os
import re
import runpy
import shutil

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

common = runpy.run_path(str(ROOT / 'tests/browser/laboratories.py'))
Lab, serve, report, ANSWER, LOOP, MISTAKE = (
    common[name] for name in ('Lab', 'serve', 'report', 'ANSWER', 'LOOP', 'MISTAKE')
)
NAMES = {
    'r': 'R',
    'python': 'Python',
    'cpp': 'C++',
    'java': 'Java',
    'assembly': 'x86 assembly',
    'arm': 'ARM assembly',
}
ITALIAN = re.search(
    r'\)\(\?:(.+?)\)\(\?!', (ROOT / 'tests/support/italian.mjs').read_text(encoding='utf-8')
).group(1)
EXPLAINED = {
    'r': 'Unknown name',
    'python': 'Index outside',
    'cpp': 'semicolon',
    'java': 'Index outside',
    'assembly': 'Error',
    'arm': 'Error',
}
# Everything a page says, also what is hidden or read aloud. The link to the Italian page is the only exception.
SAID = """() => {
  const said = [], skipped = 'script, style, #tongue, #editor, #output', walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(skipped)) said.push(walker.currentNode.data);
  for (const item of document.querySelectorAll('body *')) if (!item.closest('#tongue')) for (const name of ['aria-label', 'title', 'placeholder', 'aria-valuetext']) if (item.hasAttribute(name)) said.push(item.getAttribute(name));
  return [document.title, ...said];
}"""


class Reader(Lab):
    def open(self, language, more=''):
        self.page.goto(f'{self.url}en/lab.html?language={language}{more}')
        expect(self.ui('#status')).to_contain_text('Ready')
        return self

    def ended(self):
        expect(self.ui('#status')).to_have_text(
            re.compile(r'^(?:Program finished|Program stopped|The program (?:broke off|was not))'),
            timeout=90000,
        )
        return self.ui('#output').inner_text()

    def saved(self):
        expect(self.ui('#saved')).to_have_text('Saved in the browser')
        self.page.wait_for_timeout(600)

    def english(self, where):
        left = [
            text
            for text in self.page.evaluate(SAID)
            if re.search(rf'(?<![\w.{{-])(?:{ITALIAN})(?![\w}}])', text, re.I)
        ]
        assert not left, (where, left[:5])


def entry(lab):
    page = lab.page
    page.goto(lab.url + 'en/')
    assert [link.inner_text() for link in page.locator('#scelta h2 a').all()] == [*NAMES.values()]
    lab.english('entry')
    page.locator('.machine-path').first.click(position={'x': 30, 'y': 30})
    expect(page).to_have_url(re.compile(r'/en/lab\.html\?language=\w+&section=calcolatore$'))
    expect(page.locator('#panel-path h3:text-is("How a computer works")')).to_be_in_viewport()
    page.goto(lab.url + 'en/credits.html')
    lab.english('credits')
    # The other language has the same page, the same laboratory and the same lesson.
    page.goto(lab.url + 'lab.html?linguaggio=java&lezione=07-classi.md')
    expect(page.locator('#panel-path h2').first).to_be_visible()
    page.locator('#tongue').click()
    page.wait_for_url(lab.url + 'en/lab.html?language=java&lesson=07-classi.md')
    expect(page.locator('html')).to_have_attribute('lang', 'en')
    expect(page.locator('#panel-path')).to_contain_text('Classes')
    page.locator('#tongue').click()
    page.wait_for_url(lab.url + 'lab.html?linguaggio=java&lezione=07-classi.md')
    report('entry page, credits, from one language to the other on the same lesson')


def laboratories(lab):
    ui, page = lab.ui, lab.page
    for language in NAMES:
        lab.open(language)
        # The program of the first visit greets, or computes, without mistakes.
        ui('#run').click()
        if language in ('python', 'cpp', 'java'):
            expect(ui('#answer')).to_be_visible(timeout=90000)
            ui('#answer-field').fill('Ada')
            ui('#answer-field').press('Enter')
        lab.ended()
        assert ui('#status').get_attribute('data-error') != 'true', (language, ui('#notes').inner_text())
        # The same program in slow motion: the drawing, and every view beside it.
        ui('#watch').click()
        expect(ui('.step-words')).to_be_visible(timeout=90000)
        for level in range(ui('.level').count()):
            ui('.level').nth(level).click()
            for view in range(ui('.lens-bar .views button:visible').count()):
                ui('.lens-bar .views button:visible').nth(view).click()
                page.wait_for_timeout(300)
                lab.english(f'{language}, slow motion, level {level}, view {view}')
        ui('#stop').click()
        lab.open(language)
        for tab in ('path', 'examples', 'files', 'guide'):
            ui(f'#tab-{tab}').click()
            expect(ui(f'#panel-{tab}')).to_be_visible()
            page.wait_for_timeout(200)
            lab.english(f'{language}, {tab}')
        assert lab.run(ANSWER[language]).startswith('42'), ui('#output').inner_text()
        lab.write(LOOP[language])
        ui('#run').click()
        expect(ui('#status')).to_contain_text('Running', timeout=60000)
        ui('#stop').click()
        lab.ended()
        assert 'Program stopped.' in ui('#output').inner_text()
        code, line, _ = MISTAKE[language]
        lab.run(code)
        expect(ui('#notes')).to_contain_text(EXPLAINED[language])
        lab.button(f'Go to line {line}').click()
        lab.english(f'{language}, error')
        # The work is the same in the two languages of the site.
        lab.saved()
        page.goto(f'{lab.url}lab.html?linguaggio={language}')
        expect(ui('#editor')).to_have_value(code)
    report(
        'six laboratories: guide, lessons, examples, run, stop, explained error; one project for the two languages'
    )


def exercise(lab):
    ui, page = lab.ui, lab.page
    lab.open('python', '&lesson=03-decisioni.md')
    item = page.locator('.exercise').first
    item.get_by_role('button', name='Open in the editor').click()
    lab.write('n = int(input())\nprint("positive")\n')
    ui('#check').click()
    expect(item.locator('.failed')).to_be_visible(timeout=90000)
    right = 'n = int(input())\nprint("positive" if n > 0 else "negative" if n < 0 else "zero")\n'
    lab.write(right)
    ui('#check').click()
    expect(item.locator('.passed')).to_be_visible(timeout=90000)
    lab.english('exercise')
    lab.saved()
    page.reload()
    expect(ui('#check')).to_be_visible()
    expect(ui('#editor')).to_have_value(right)
    ui('#tab-files').click()
    expect(lab.button('Open exercises/03-making-decisions-sign-of-a-number/program.py')).to_be_visible()
    report('exercise: refused, solved, found after a reload, in a folder with an English name')


def bench(lab):
    ui, page = lab.ui, lab.page
    page.goto(lab.url + 'en/r.html')
    expect(ui('#run-all')).to_be_enabled(
        timeout=90000
    )  # on an address that has served the bench before, R starts by itself
    expect(ui('#run-all')).to_have_text('▶ Run all')
    lab.english('bench')
    ui('#editor').fill('x <- c(2, 4)\nplot(x)\nmean(x)\nzz\n')
    ui('#run-all').click()
    expect(ui('#console-output')).to_contain_text("Error: object 'zz' not found", timeout=90000)
    expect(ui('#console-output')).to_contain_text('[1] 3')
    expect(ui('#console-output')).to_contain_text('One chart')
    for tab in ('plots', 'env', 'files', 'packages', 'teaching', 'repro', 'help', 'trace'):
        ui(f'#tab-{tab}').click()
        page.wait_for_timeout(200)
        lab.english(f'bench, {tab}')
    report('bench of R: script, chart, error, panels')


def small(browser, url):
    context = browser.new_context(viewport={'width': 375, 'height': 760}, has_touch=True, is_mobile=True)
    page = context.new_page()
    for address in ('en/', 'en/lab.html?language=cpp', 'en/r.html', 'en/credits.html'):
        page.goto(url + address)
        page.wait_for_timeout(400)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), address
    context.close()
    report('phone: nothing wider than the screen')


def offline(context, url):
    lab = Reader(context, url).open('python')
    assert lab.run(ANSWER['python']).startswith('42')
    lab.page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    lab.page.wait_for_timeout(1500)
    context.set_offline(True)
    lab.open('python')
    assert lab.run(ANSWER['python']).startswith('42')
    lab.page.goto(url + 'en/')
    expect(lab.page.locator('#scelta')).to_be_visible()
    context.set_offline(False)
    lab.page.close()
    report('offline: the English pages work without network too')


def main():
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        context = browser.new_context(viewport={'width': 1366, 'height': 820}, accept_downloads=True)
        lab = Reader(context, url)
        for visit in (entry, laboratories, exercise, bench):
            visit(lab)
        assert not lab.errors and not lab.outside, (lab.errors, lab.outside)
        lab.page.close()
        small(browser, url)
        offline(context, url)
        browser.close()
    print('PASS: sito in inglese')


if __name__ == '__main__':
    main()
