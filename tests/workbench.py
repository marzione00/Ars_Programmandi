"""What a student does in the R workbench: plots built line by line, long outputs, missing packages, figures
of a notebook, tables, the first command on a shared address. Chromium with real R.

Each check comes from a problem found by using the published site of version 3.0.0.
"""
import os
import re
import runpy
from pathlib import Path

from playwright.sync_api import expect

ROOT = Path(os.environ.get('LAB_R_ROOT', Path(__file__).resolve().parents[1])).resolve()
common = runpy.run_path(str(ROOT / 'tests/work_kept.py'))
Page, laboratory, report = (common[name] for name in ('Page', 'laboratory', 'report'))


class Workbench(Page):
    def plots(self):
        return self.ui('#plot-count').inner_text()

    def colours(self):
        """How many pixels of the plot on the screen are red and blue."""
        self.ui('#tab-plots').click()
        return self.ui('#plot-container canvas').evaluate("""c => {
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let red = 0, blue = 0;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) red++;
            if (d[i + 2] > 200 && d[i] < 60 && d[i + 1] < 60) blue++;
          }
          return [red, blue];
        }""")

    def script(self, code):
        self.ui('#tab-console').click()
        self.ui('#clear-console').click()
        self.ui('#editor').fill(code)
        self.ui('#run-all').click()
        self.idle()
        return self.ui('#console-output').inner_text()

    def line_by_line(self, code):
        self.ui('#editor').fill(code)
        self.select(0, 0)
        for _ in code.splitlines():
            self.page.keyboard.press('Control+Enter')
        expect(self.ui('#console-output')).to_contain_text('> ' + code.splitlines()[-1], timeout=60000)
        self.page.wait_for_timeout(300)
        self.idle()


def plots(lab):
    for code in ('x <- 1', 'y <- 2'):
        lab.r(code)
    assert 'Un grafico' in lab.r('hist(c(1, 2, 2))') and lab.plots() == '1 / 1'
    lab.script('par(mfrow = c(1, 2))')
    assert 'Un grafico' in lab.r('hist(c(1, 2, 2))') and lab.plots() == '2 / 2'
    lab.ui('#tab-plots').click()
    lab.ui('#clear-plots').click()
    lab.page.wait_for_timeout(300)
    lab.line_by_line('plot(1:10)\nlines(1:10, col = "red", lwd = 3)\nx <- 2\nabline(h = 5, col = "blue", lwd = 3)\n')
    red, blue = lab.colours()
    assert red > 200 and blue > 200 and lab.plots() == '1 / 1', (red, blue, lab.plots())
    assert 'Errore' not in lab.r('points(2, 2)') and lab.plots() == '1 / 1'
    assert "object 'legenda' not found" in lab.r('legend("top", legenda)') and lab.plots() == '1 / 1'
    assert 'Errore' not in lab.r('points(3, 3)') and lab.plots() == '1 / 1'
    lab.ui('#tab-console').click()
    lab.ui('#clear-console').click()
    lab.ui('#editor').fill('a <- 1\nSys.sleep(.3); stop("alt")\na <- 2')
    lab.select(0, 0)
    for _ in range(3):
        lab.page.keyboard.press('Control+Enter')
    expect(lab.ui('#console-output')).to_contain_text('Errore: alt')
    assert '[1] 1' in lab.r('a')
    report('Ctrl+Enter given while R is busy waits its turn; a plot grows with the following statements, also after an error')

    for code in ('par(mfrow = c(1, 2))', 'plot(1:3)', 'hist(c(1, 2, 2), col = "red")'):
        lab.r(code)
    assert lab.plots() == '2 / 2', lab.plots()
    red, _ = lab.colours()
    assert 1000 < red, red
    assert 'plot.new has not been called yet' in lab.script('lines(1:3)')
    output = lab.script('for (i in 1:11) plot(i)')
    assert '11 grafici: la scheda Grafici conserva gli ultimi 7' in output, output
    assert lab.r('5; invisible(6)').strip().endswith('[1] 5'), lab.r('5; invisible(6)')
    lab.ui('#tab-plots').click()
    lab.ui('#clear-plots').click()
    lab.page.wait_for_timeout(300)
    assert 'plot.new has not been called yet' in lab.r('lines(1:3)')
    before = lab.plots()
    for code in ('pdf("figura.pdf")', 'plot(3:1)', 'dev.off()'):
        lab.r(code)
    assert '[1] TRUE' in lab.r('file.size("figura.pdf") > 1000') and lab.plots() == before
    lab.r('dev.off()')
    assert 'plot.new has not been called yet' in lab.r('lines(1:3)') and lab.plots() == before
    report('pdf() given on its own line receives the plots until dev.off()')
    report('par(mfrow) holds between statements; a script starts from an empty page; the plots left out are counted')


def output(lab):
    text = lab.script('for (i in 1:600) cat("riga", i, "\\n")\nmean(1:10)')
    assert 'riga 1 ' in text and 'righe intermedie omesse' in text and text.rstrip().endswith('[1] 5.5'), text[-200:]
    assert text.index('riga 30 ') < text.index('righe intermedie omesse') < text.index('riga 600')
    report('a long output keeps its beginning and its results')

    text = lab.script('library(pacchettoinesistente)\ncat("continua\\n")')
    assert 'there is no package called' in text and '\ncontinua' not in text, text
    assert '[1] FALSE' in lab.r('esito <- suppressWarnings(require(pacchettoinesistente)); esito')
    assert '[1] TRUE' in lab.r('nome <- "tools"; library(nome, character.only = TRUE); "tools" %in% .packages()')
    # A package of the repository is downloaded and loaded by library() itself, with its own arguments.
    lab.r('options(webr_pkg_repos = "' + lab.page.url.rsplit('/', 1)[0] + '/tests/fixtures/repo")')
    text = lab.r('library(minipkg, warn.conflicts = FALSE); print(saluto())')
    assert '[1] "ciao dal pacchetto di prova"' in text, text
    lab.r('detach("package:minipkg", unload = TRUE); remove.packages("minipkg")')
    text = lab.r('print(require(minipkg)); print(saluto())')
    assert '[1] TRUE' in text and '[1] "ciao dal pacchetto di prova"' in text, text
    report('library() and require() download a package that is missing and stop the program when it does not exist')


def tables(lab):
    lab.r('voti <- data.frame(voto = c(28, 30), row.names = c("Ada", "Alan")); m <- table(c("a", "b", "a")); s <- c("-", "+", "=1")')
    lab.ui('#tab-env').click()
    for name, expected in (('voti', ('Ada', 'Alan', '28')), ('m', ('Freq', 'a', '2'))):
        lab.ui('#panel-env .resource-item').filter(has=lab.page.locator('strong', has_text=re.compile(f'^{name}$'))).get_by_role('button', name='Visualizza').click()
        for text in expected:
            expect(lab.ui('#viewer-content')).to_contain_text(text)
        lab.idle()
    report('the names of the rows and the tables of counts can be seen')


def notebook(lab):
    chunks = '\n'.join(f'```{{r g{i}}}\nplot(cumsum(rnorm(500)), type = "l")\n```\n' for i in range(9))
    source = f'---\ntitle: figure\n---\n\n{chunks}\n```{{r sei}}\nfor (i in 1:6) plot(i)\n```\n'
    lab.ui('#rmd-picker').set_input_files([{'name': 'figure.Rmd', 'mimeType': 'text/plain', 'buffer': source.encode()}])
    expect(lab.ui('#notebook-cells .cell-figures')).to_have_count(10)
    lab.ui('#run-notebook').click()
    expect(lab.ui('#notebook-progress')).to_contain_text('10 su 10', timeout=120000)
    expect(lab.ui('#notebook-cells .cell-figures img')).to_have_count(15)
    report('a notebook keeps all its figures')


def typing(lab):
    area = lab.ui('#editor')
    area.fill('')
    area.focus()
    lab.page.keyboard.type('f <- function(x) {\nif (x > 0) {\nprint(x)\n}\n}\ny <- 1')
    assert area.input_value() == 'f <- function(x) {\n  if (x > 0) {\n    print(x)\n  }\n}\ny <- 1', area.input_value()
    report('a function typed line by line has its braces in place')


def collection(lab):
    ui, page = lab.ui, lab.page
    ui('#tab-gallery').click()
    cards = page.locator('#gallery .card')
    expect(cards.first).to_be_visible()
    themes = cards.count()
    assert themes >= 7 and int(page.locator('#gallery h2').inner_text().split()[0]) >= 100, themes
    page.locator('#example-search').fill('REGRESSIONE')
    expect(page.locator('#gallery .found')).to_contain_text('esempi')
    cards.first.click()
    expect(page.locator('.sample-program').first).to_be_visible()
    name = page.evaluate('document.activeElement.textContent')
    shown = page.locator('.sample-program').filter(has=page.get_by_role('heading', name=name, exact=True))
    expect(shown).to_be_in_viewport()
    shown.get_by_role('button', name='Prova nell’editor').click()
    code = ui('#editor').input_value()
    assert code.strip() == shown.locator('.example pre').first.inner_text().strip(), code[:200]
    expect(page.locator('#document-tabs [aria-current=true]').first).to_contain_text('esempio-')
    ui('#run-all').click()
    lab.idle()
    ui('#tab-console').click()
    assert 'Error' not in ui('#console-output').inner_text().split(code.splitlines()[0])[-1]
    ui('#tab-gallery').click()
    page.locator('#gallery').get_by_role('button', name='← Temi').click()
    page.locator('#example-search').fill('')
    expect(cards).to_have_count(themes)
    report('the collection of examples: themes, search, an example open as a file of its own and run')


def first_command(browser, pages):
    context = browser.new_context(viewport={'width': 1366, 'height': 650})
    lab = Workbench(context.new_page())
    lab.page.goto(pages + 'r.html')
    expect(lab.ui('#run-all')).to_have_text('▶ Avvia R ed esegui')
    lab.ui('#editor').fill('40 + 2')
    lab.ui('#editor').press('Control+Enter')
    expect(lab.ui('#console-output')).to_contain_text('[1] 42', timeout=150000)
    expect(lab.ui('#run-all')).to_have_text('▶ Esegui tutto')
    lab.page.wait_for_timeout(500)
    box = lab.ui('#console-output').bounding_box()
    assert box['y'] > 0 and box['y'] + box['height'] <= 651, box
    assert len(lab.dialogs) == 1 and 'origine può essere condivisa' in lab.dialogs[0], lab.dialogs
    report('the first command starts R after the notice; code and console fit in a window 650 pixels high')
    context.close()


def main():
    with laboratory() as (browser, url, pages):
        context = browser.new_context(viewport={'width': 1366, 'height': 768})
        lab = Workbench(context.new_page())
        lab.page.goto(url + 'r.html')
        lab.idle()
        for check in (plots, output, tables, typing, notebook, collection):
            check(lab)
        context.close()
        first_command(browser, pages)


if __name__ == '__main__':
    main()
