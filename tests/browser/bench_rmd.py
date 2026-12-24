"""R Markdown / Quarto notebook in Chromium with the bundled webR engine (real R, no network needed).

Run from a checkout with Python Playwright and Chromium installed.
CHROMIUM selects the browser executable. ARS_ROOT can point to an extracted ZIP.
"""

import functools
import hashlib
import http.server
import os
import threading

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE, Served

FIXTURE = (ROOT / 'tests/fixtures/notebook-base.Rmd').read_bytes()
QUARTO = (ROOT / 'tests/fixtures/quarto-opzioni.qmd').read_bytes()
EDGE = (ROOT / 'tests/fixtures/casi-limite.Rmd').read_bytes()


class Quiet(Served):
    def log_message(self, *args):
        pass


def report(text):
    print('PASS ' + text, flush=True)


def idle(page, timeout=120000):
    expect(page.locator('#run-all')).to_be_enabled(timeout=timeout)


def capture_downloads(page):
    page.evaluate("""window.downloads=[];const create=URL.createObjectURL.bind(URL);
      URL.createObjectURL=b=>{b.arrayBuffer().then(a=>window.downloads.push(Array.from(new Uint8Array(a))));return create(b);};
      HTMLAnchorElement.prototype.click=function(){window.lastDownload=this.download;};""")


def download(page, selector):
    before = page.evaluate('window.downloads.length')
    page.locator(selector).click()
    page.wait_for_function('n=>window.downloads.length>n', arg=before)
    return bytes(page.evaluate('window.downloads.at(-1)')), page.evaluate('window.lastDownload')


def run(page, errors, dialogs):
    ui = page.locator
    idle(page)
    # The reports below name the version of R: read it from the engine.
    ui('#console-input').fill('cat(R.version.string)')
    ui('#console-input').press('Enter')
    idle(page)
    assert 'R version 4.6.0' in ui('#console-output').inner_text()
    capture_downloads(page)
    ui('#tab-notebook').click()
    expect(ui('#notebook-doc')).to_contain_text('non ancora salvato')

    # 1. Open an R Markdown notebook: nothing runs, structure and preview are right.
    ui('#rmd-picker').set_input_files(
        [{'name': 'notebook-base.Rmd', 'mimeType': 'text/markdown', 'buffer': FIXTURE}]
    )
    expect(ui('#notebook-doc')).to_have_text('Documento: notebook-base.Rmd')
    cells = ui('#notebook-cells .notebook-cell')
    expect(ui('#notebook-cells .chunk-options input')).to_have_count(5)
    expect(ui('#notebook-cells textarea.yaml-source')).to_have_count(1)
    assert ui('#notebook-cells .cell-output').all_inner_texts() == ['Non eseguita'] * 5
    assert (
        ui('#notebook-cells .chunk-options input').nth(2).input_value()
        == 'r istogramma, fig.width=6, fig.height=4, echo=FALSE'
    )
    preview = ui('#notebook-cells .notebook-preview')
    assert preview.locator('table tbody tr').count() == 2 and preview.locator('ol > li').count() == 2
    assert preview.locator('ol ul li').count() == 2 and preview.locator('blockquote').count() == 1
    assert preview.locator('em').first.inner_text() == 'cento' and preview.locator('math').count() >= 1
    assert ui('#notebook-cells script, #notebook-cells a, #notebook-cells img').count() == 0
    expect(ui('#console-output')).to_contain_text('Nessun codice è stato eseguito')
    report('open .Rmd: header, 5 chunks with options, Markdown preview, no execution')

    # 2. Unedited document downloads byte for byte.
    data, name = download(page, '#download-rmd')
    assert name == 'notebook-base.Rmd' and data == FIXTURE, (name, len(data), len(FIXTURE))
    report('download of the unedited notebook is byte-identical (%d bytes)' % len(data))

    # 3. Run all with real R: outputs, a figure, eval=FALSE skipped. The knitr line of the setup
    # chunk is removed first: knitr is not part of the bundled R and this test must not need the network.
    setup = cells.nth(1).locator('textarea')
    assert setup.input_value() == 'knitr::opts_chunk$set(echo = TRUE)\nset.seed(42)'
    setup.fill('set.seed(42)')
    ui('#run-notebook').click()
    idle(page)
    outputs = ui('#notebook-cells .cell-output')
    assert 'Median' in outputs.nth(1).inner_text(), outputs.nth(1).inner_text()
    assert '16%' in outputs.nth(3).inner_text() and outputs.nth(4).inner_text() == 'Non eseguita'
    assert outputs.nth(0).inner_text() == outputs.nth(2).inner_text() == 'Eseguita senza output testuale.'
    assert ui('#notebook-cells .cell-figures img').count() == 1
    expect(ui('#notebook-cells .cell-note')).to_have_count(1)
    report('run all in R 4.6.0: summary, quantiles, one figure; eval=FALSE chunk skipped')

    # 4. Outputs never enter the file; the download is still identical.
    base = FIXTURE.decode().replace('knitr::opts_chunk$set(echo = TRUE)\n', '')
    data, _ = download(page, '#download-rmd')
    assert data.decode() == base, data.decode()
    report('outputs stay out of the .Rmd: only the edited setup line differs after execution')

    # 5. HTML report follows include/echo and carries table and figure.
    html, _ = download(page, '#notebook-html')
    html = html.decode()
    assert '<h1>Granulometria di un campione di sabbia</h1>' in html and 'opts_chunk' not in html
    assert (
        'hist(diametro_mm' not in html
        and 'data:image/png;base64' in html
        and '<table>' in html
        and 'Median' in html
    )
    report('HTML report: YAML title, include=FALSE hidden, echo=FALSE code hidden, figure embedded')
    ui('#notebook-more').click()
    script, name = download(page, '#notebook-r')
    lines = script.decode().splitlines()
    skipped = [line for line in lines if 'install.packages' in line]
    assert (
        name == 'notebook.R'
        and skipped
        and all(line.startswith('## ') for line in skipped)
        and any(line.startswith('hist(diametro_mm, freq = FALSE') for line in lines)
    ), script.decode()
    report('R script export: chunks with eval=FALSE are commented out, as knitr::purl() does')

    # 6. Edit one chunk and one header; only those lines change.
    area = cells.nth(3).locator('textarea')
    assert area.input_value().startswith('diametro_mm <- rlnorm')
    area.fill('diametro_mm <- runif(100)\nsummary(diametro_mm)')
    options = ui('#notebook-cells .chunk-options input').nth(3)
    options.fill('r quantili')
    options.dispatch_event('change')
    expect(cells.nth(6).locator('.cell-head strong')).to_contain_text('Codice R · quantili')
    data, _ = download(page, '#download-rmd')
    expected = (
        base.replace(
            'diametro_mm <- rlnorm(100, meanlog = log(0.5), sdlog = 0.4)', 'diametro_mm <- runif(100)'
        )
        .replace('```\n```{r}\nquantile', '```\n```{r quantili}\nquantile')
        .encode()
    )
    assert data == expected, data.decode()
    report('edited chunk and renamed header change only their own lines')
    options.fill('python')
    options.dispatch_event('change')
    assert options.input_value() == 'r quantili' and ui('#status').get_attribute('data-error') == 'true'
    report('invalid chunk header is refused and restored')

    # 7. Keyboard: Ctrl+Shift+Enter runs the chunk, Ctrl+Alt+I inserts one below.
    area = cells.nth(3).locator('textarea')
    area.focus()
    area.press('Control+Shift+Enter')
    idle(page)
    assert 'Max.' in ui('#notebook-cells .cell-output').nth(1).inner_text()
    cells.nth(3).locator('textarea').focus()
    cells.nth(3).locator('textarea').press('Control+Alt+KeyI')
    expect(ui('#notebook-cells .chunk-options input')).to_have_count(6)
    assert cells.nth(4).locator('textarea').input_value() == '# Scrivi codice R\n'
    cells.nth(4).get_by_role('button', name='Elimina').click()
    expect(ui('#notebook-cells .chunk-options input')).to_have_count(5)
    report('RStudio shortcuts run a chunk and insert a chunk')

    # 8. Save into the project; R reads exactly the same bytes.
    ui('#save-rmd').click()
    idle(page)
    ui('#tab-files').click()
    expect(ui('#file-list .resource-item strong').filter(has_text='.Rmd')).to_have_text(['notebook-base.Rmd'])
    ui('#tab-console').click()
    expect(ui('#panel-notebook')).to_be_visible()
    ui('#console-input').fill('cat("MD5", tools::md5sum("notebook-base.Rmd"), "\\n")')
    ui('#console-input').press('Enter')
    expect(ui('#console-output')).to_contain_text('MD5 ' + hashlib.md5(expected).hexdigest(), timeout=30000)
    report('saved .Rmd in the project has the expected MD5 when read by R')

    # 9. Reload: notebook, binding and outputs persist; the text is still exact.
    page.reload()
    idle(page)
    capture_downloads(page)
    ui('#tab-notebook').click()
    expect(ui('#notebook-doc')).to_have_text('Documento: notebook-base.Rmd')
    assert 'Max.' in ui('#notebook-cells .cell-output').nth(1).inner_text()
    data, _ = download(page, '#download-rmd')
    assert data == expected
    report('after reload the notebook, its outputs and its exact text are restored')

    # 10. Reopen from the project files; Quarto and edge cases round-trip through the UI.
    ui('#tab-files').click()
    ui('#file-list').get_by_role('button', name='Apri notebook').click()
    idle(page)
    expect(ui('#notebook-doc')).to_have_text('Documento: notebook-base.Rmd')
    assert ui('#notebook-cells .cell-output').all_inner_texts() == ['Non eseguita'] * 5
    for name, body, chunks in (('quarto-opzioni.qmd', QUARTO, 3), ('casi-limite.Rmd', EDGE, 6)):
        ui('#rmd-picker').set_input_files([{'name': name, 'mimeType': 'text/markdown', 'buffer': body}])
        expect(ui('#notebook-doc')).to_have_text('Documento: ' + name)
        expect(ui('#notebook-cells .chunk-options input')).to_have_count(chunks)
        data, saved = download(page, '#download-rmd')
        assert data == body and saved == name, name
    crlf = FIXTURE.replace(b'\n', b'\r\n')
    ui('#rmd-picker').set_input_files([{'name': 'windows.Rmd', 'mimeType': 'text/markdown', 'buffer': crlf}])
    expect(ui('#notebook-doc')).to_have_text('Documento: windows.Rmd')
    data, _ = download(page, '#download-rmd')
    assert data == crlf
    report('reopen from Files; Quarto, edge cases and CRLF documents are byte-identical through the UI')

    # 11. Quarto chunk with hash-pipe options runs; python chunk is shown as code only.
    ui('#rmd-picker').set_input_files(
        [{'name': 'quarto-opzioni.qmd', 'mimeType': 'text/markdown', 'buffer': QUARTO}]
    )
    expect(ui('#notebook-doc')).to_have_text('Documento: quarto-opzioni.qmd')
    ui('#run-notebook').click()
    idle(page)
    outputs = ui('#notebook-cells .cell-output').all_inner_texts()
    assert outputs[1] == 'Non eseguita' and '(Intercept)' in outputs[2], outputs
    assert ui('#notebook-cells .cell-figures img').count() == 1
    assert 'import math' in ui('#notebook-cells .notebook-preview pre').first.inner_text()
    report('Quarto: #| eval: false skipped, figure produced, python block shown as inert code')

    # 12. A wrong file type and an oversized chunk are refused without touching the notebook.
    ui('#rmd-picker').set_input_files([{'name': 'dati.csv', 'mimeType': 'text/csv', 'buffer': b'x\n1\n'}])
    expect(ui('#status')).to_contain_text('.Rmd o .qmd')
    expect(ui('#notebook-doc')).to_have_text('Documento: quarto-opzioni.qmd')
    report('non-notebook file is refused')

    # 13. Opening via the regular project importer must select Notebook, even for mixed uploads.
    ui('#tab-files').click()
    ui('#file-picker').set_input_files(
        [
            {'name': 'misure.csv', 'mimeType': 'text/csv', 'buffer': b'x\n1\n'},
            {'name': 'campioni.RMD', 'mimeType': 'application/octet-stream', 'buffer': FIXTURE},
            {'name': 'misura.Rmd', 'mimeType': 'text/plain', 'buffer': crlf},
        ]
    )
    expect(ui('#notebook-doc')).to_have_text('Documento: campioni.RMD')
    expect(ui('#panel-notebook')).to_be_visible()
    expect(ui('#rmd-files')).to_have_value('campioni.RMD')
    expect(ui('#rmd-title')).to_be_visible()
    idle(page)
    ui('#tab-files').click()
    ui('#explorer-files').get_by_role('button', name='misura.Rmd', exact=True).click()
    expect(ui('#notebook-doc')).to_have_text('Documento: misura.Rmd')
    expect(ui('#panel-notebook')).to_be_visible()
    assert download(page, '#download-rmd')[0] == crlf
    page.set_viewport_size({'width': 390, 'height': 844})
    ui('#rmd-files').select_option('campioni.RMD')
    expect(ui('#notebook-doc')).to_have_text('Documento: campioni.RMD')
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    assert ui('#notebook-cells .cell-output').all_inner_texts() == ['Non eseguita'] * 5
    report('Files, Explorer and mobile document picker open R Markdown without running code')

    assert not errors, errors


def legacy(page, errors, dialogs):
    """A notebook typed in the workbench becomes a document RStudio opens as a notebook."""
    ui = page.locator
    idle(page)
    capture_downloads(page)
    ui('#tab-notebook').click()
    ui('#add-text-cell').click()
    ui('#notebook-cells textarea').first.fill('# Prova\nTesto *breve*.')
    ui('#add-r-cell').click()
    ui('#notebook-cells textarea').nth(1).fill('1 + 1')
    ui('#notebook-cells').get_by_role('button', name='▶ Esegui').click()
    idle(page)
    assert '[1] 2' in ui('#notebook-cells .cell-output').inner_text()
    data, name = download(page, '#download-rmd')
    assert name == 'Progetto-iniziale.Rmd', name
    assert (
        data.decode()
        == '---\ntitle: "Progetto iniziale"\noutput: html_notebook\n---\n\n# Prova\nTesto *breve*.\n\n```{r}\n1 + 1\n```\n'
    ), data.decode()
    ui('#add-yaml-cell').click()
    expect(ui('#notebook-cells textarea.yaml-source')).to_have_count(1)
    assert (
        ui('#notebook-cells .notebook-cell')
        .first.locator('textarea')
        .input_value()
        .startswith('---\ntitle: "Progetto iniziale"')
    )
    ui('#save-rmd').click()
    idle(page)
    expect(ui('#notebook-doc')).to_have_text('Documento: Progetto-iniziale.Rmd')
    report('notebook typed in the workbench exports as an R Notebook with a YAML header')

    # A chunk that needs a package R does not have: the download is offered once. The name cannot
    # exist in any repository, so the outcome is the same with or without a network.
    ui('#add-r-cell').click()
    ui('#notebook-cells textarea').last.fill('pacchettoInesistenteLabR::f()')
    ui('#notebook-cells').get_by_role('button', name='▶ Esegui').last.click()
    expect(ui('#console-output')).to_contain_text('Installazione: pacchettoInesistenteLabR', timeout=60000)
    idle(page)
    offers = [d for d in dialogs if 'pacchettoInesistenteLabR' in d and 'Scaricarlo' in d]
    assert len(offers) == 1, dialogs
    assert 'pacchettoInesistenteLabR' in ui('#notebook-cells .cell-output').last.inner_text()
    ui('#tab-files').click()
    assert 'Rplots.pdf' not in ui('#file-list').inner_text()
    report('missing package: download offered once, failure reported in the cell; no stray Rplots.pdf')
    assert not errors, errors


def csv_notebook(page, errors, dialogs):
    ui = page.locator
    idle(page)

    def csv(name, value):
        return {'name': name, 'mimeType': 'text/csv', 'buffer': ('valore\r\n%d\r\n' % value).encode()}

    # One CSV was uploaded before the lesson. Reuse it, then resolve the
    # other CSV after an actual R error, without running the code on upload.
    ui('#file-picker').set_input_files(csv('a.csv', 40))
    expect(ui('#file-list')).to_contain_text('a.csv')
    idle(page)
    source = (
        b'```{r}\nx <- read.csv("dati/a.csv")\ny <- read.csv("./dati/b.csv")\ncat(x$valore + y$valore)\n```\n'
    )
    ui('#rmd-picker').set_input_files({'name': 'somma.Rmd', 'mimeType': 'text/markdown', 'buffer': source})
    expect(ui('#notebook-missing')).to_contain_text('dati/a.csv, dati/b.csv')
    ui('#notebook-use-csv').click()
    expect(ui('#notebook-missing')).to_have_text('Manca il file dati/b.csv.')
    assert ui('#console-output .log-command').count() == 0
    ui('#run-notebook').click()
    idle(page)
    expect(ui('.csv-recovery')).to_contain_text('File mancante · dati/b.csv')
    commands = ui('#console-output .log-command').count()
    with page.expect_file_chooser() as picker:
        ui('.csv-recovery button').click()
    assert picker.value.is_multiple()
    picker.value.set_files(csv('b.csv', 2))
    expect(ui('#notebook-data')).to_be_hidden()
    expect(ui('.csv-recovery')).to_contain_text('File disponibile · dati/b.csv')
    assert ui('#console-output .log-command').count() == commands
    ui('.csv-recovery button').click()
    idle(page)
    expect(ui('.cell-output')).to_have_text('42')
    expect(ui('.csv-recovery')).to_have_count(0)
    expect(ui('#notebook-csv')).to_be_visible()
    assert not errors, errors
    assert not dialogs, dialogs
    report('notebook recovers an existing CSV, offers upload under an R error and retries on request')


def main():
    handler = functools.partial(Quiet, directory=str(SITE))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/' % server.server_address[1]
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--disable-dev-shm-usage']
        )
        for scenario in (run, legacy, csv_notebook):
            context = browser.new_context(viewport={'width': 1440, 'height': 900})
            page = context.new_page()
            errors, dialogs = [], []
            page.on(
                'console',
                lambda m: (
                    errors.append(m.text)
                    if m.type == 'error'
                    and 'Failed to load resource' not in m.text
                    and 'repo.r-wasm.org' not in m.text
                    else None
                ),
            )
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on(
                'dialog',
                lambda d: (
                    dialogs.append(d.message),
                    d.accept(d.default_value) if d.type == 'prompt' else d.accept(),
                ),
            )
            page.goto(url + 'r.html')
            try:
                scenario(page, errors, dialogs)
            except Exception:
                print('STATUS:', page.locator('#status').inner_text(), '\nERRORS:', errors[:5], flush=True)
                raise
            context.close()
        print('Browser:', browser.version, flush=True)
        browser.close()
    server.shutdown()
    server.server_close()
    print('PASS: notebook R Markdown / Quarto, 18 verifiche con R reale')


if __name__ == '__main__':
    main()
