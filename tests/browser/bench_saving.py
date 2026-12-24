"""What the user writes is not lost: editor, notebook, files and tabs, in Chromium with real R.

Each check reproduces a way in which 2.3.2 lost work or left the user without an explanation. The phone
check runs on an address like that of GitHub Pages, where R starts only on request.

Run from a checkout with Python Playwright, Chromium and OpenSSL installed. CHROMIUM selects the
browser executable. ARS_ROOT can point to an extracted ZIP.
"""

import base64
import hashlib
import http.server
import os
import ssl
import subprocess
import tempfile
import threading
from contextlib import contextmanager
from functools import partial
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from served import SITE, Served

PAGES = 'prova.github.io'


class Site(Served):
    """The laboratory at / and, as on GitHub Pages, at /Ars_Programmandi/."""

    def log_message(self, *_):
        pass

    def translate_path(self, path):
        return super().translate_path(path.removeprefix('/Ars_Programmandi'))


def report(text):
    print('PASS ' + text, flush=True)


class Page:
    def __init__(self, page):
        self.page, self.ui, self.dialogs, self.accept = page, page.locator, [], True
        page.on('dialog', self.dialog)

    def dialog(self, dialog):
        self.dialogs.append(dialog.message)
        dialog.accept() if self.accept else dialog.dismiss()

    def idle(self):
        expect(self.ui('#run-all')).to_be_enabled(timeout=120000)

    def r(self, code):
        self.ui('#tab-console').click()
        self.ui('#clear-console').click()
        self.ui('#console-input').fill(code)
        self.ui('#console-input').press('Enter')
        self.idle()
        return self.ui('#console-output').inner_text()

    def saved_files(self):
        return self.page.evaluate("""() => new Promise((yes, no) => {
          const open = indexedDB.open('GeoStat-Lab-R-v1');
          open.onerror = no;
          open.onsuccess = () => {
            const db = open.result, all = db.transaction([...db.objectStoreNames]).objectStore(db.objectStoreNames[0]).get('files');
            all.onsuccess = () => {db.close(); yes((all.result ?? []).map(([path, bytes]) => [path, bytes.length]).sort());};
          };
        })""")

    def select(self, start, end):
        self.ui('#editor').evaluate('(e, [a, b]) => {e.focus(); e.setSelectionRange(a, b);}', [start, end])

    def cursor_line(self):
        return self.ui('#editor').evaluate("e => e.value.slice(0, e.selectionStart).split('\\n').length")


def editor(lab):
    page, area = lab.page, lab.ui('#editor')
    source = 'a <- 1\nb <- 2\n\nd <- 3'
    area.fill(source)
    lab.select(0, 14)
    page.keyboard.press('Tab')
    assert area.input_value() == '  a <- 1\n  b <- 2\n\nd <- 3', repr(area.input_value())
    page.keyboard.press('Shift+Tab')
    assert area.input_value() == source, repr(area.input_value())
    page.keyboard.press('Tab')
    page.keyboard.press('Control+z')
    assert area.input_value() == source, repr(area.input_value())
    area.fill('')
    area.press_sequentially('m <- mean(c(1, 2')
    for _ in range(6):
        page.keyboard.press('Control+z')
    assert area.input_value() == 'm <- mean()', repr(area.input_value())
    for _ in range(6):
        page.keyboard.press('Control+Shift+z')
    assert area.input_value() == 'm <- mean(c(1, 2))', repr(area.input_value())
    area.fill('alfa beta alfa')
    lab.ui('#find-toggle').click()
    lab.ui('#find-text').fill('alfa')
    lab.ui('#replace-text').fill('gamma')
    lab.ui('#replace-all').click()
    assert area.input_value() == 'gamma beta gamma'
    page.keyboard.press('Control+z')
    assert area.input_value() == 'alfa beta alfa', repr(area.input_value())
    lab.ui('#find-toggle').click()
    report('Tab moves the selected lines; indentation, brackets and replacements can be undone')

    area.focus()
    page.keyboard.press('Tab')
    assert page.evaluate('document.activeElement.id') == 'editor'
    page.keyboard.press('Escape')
    page.keyboard.press('Tab')
    assert page.evaluate('document.activeElement.id') != 'editor'
    report('Esc and then Tab leaves the editor from the keyboard')


def statements(lab):
    page, area = lab.page, lab.ui('#editor')
    area.fill('s <- mtcars |>\n  subset(cyl == 4) |>\n  nrow()\n\n# poi\nprint(s)\n')
    lab.ui('#clear-console').click()
    lab.select(20, 20)
    page.keyboard.press('Control+Enter')
    expect(lab.ui('#console-output')).to_contain_text('nrow()')
    lab.idle()
    assert lab.cursor_line() == 6, lab.cursor_line()
    expect(area).to_be_focused()
    page.keyboard.press('Control+Enter')
    expect(lab.ui('#console-output')).to_contain_text('[1] 11')
    lab.idle()
    assert 'Errore' not in lab.ui('#console-output').inner_text()
    area.fill('x <- (1 +\n')
    lab.select(0, 0)
    page.keyboard.press('Control+Enter')
    expect(lab.ui('#console-output')).to_contain_text('Errore: ')
    lab.idle()
    report('Ctrl+Enter runs the whole statement and moves to the next one')


def session(lab):
    out = lab.r('q()')
    assert 'Reset sessione' in out, out
    out = lab.r('base::quit("no"); 1')
    assert 'Reset sessione' in out, out
    assert '[1] 2' in lab.r('1+1')
    out = lab.r('n <- readline("Numero? ")')
    assert 'Avviso: readline()' in out and 'n <- 5' in out, out
    lab.r('?mean')
    text = lab.ui('#help-output').inner_text()
    assert 'Arithmetic Mean' in text and not any(ord(c) < 32 and c != '\n' for c in text), repr(text[:200])
    report('q() does not stop the engine; readline() is explained; ?mean opens a clean page of documentation')


def names_and_sizes(lab):
    lab.r(
        'paste <- function(...) stop("mia"); lapply <- c <- unlist <- list.files <- function(...) stop("mia"); writeLines("uno", "appunti.txt")'
    )
    assert ['appunti.txt', 4] in lab.saved_files(), lab.saved_files()
    lab.ui('#tab-env').click()
    expect(lab.ui('#env-list')).to_contain_text('paste')
    lab.r('rm(list = ls())')
    report('user functions named like those of R do not stop the panels nor the saving')

    lab.r('writeBin(raw(33 * 1024^2), "grande.bin"); writeLines("due", "piccolo.txt")')
    saved = lab.saved_files()
    assert ['piccolo.txt', 4] in saved and 'grande.bin' not in [path for path, _ in saved], saved
    expect(lab.ui('#autosave')).to_contain_text('grande.bin')
    out = lab.ui('#console-output').inner_text()
    assert 'Avviso: File non salvati nel browser' in out, out
    lab.r('writeLines("tre!", "piccolo.txt"); file.remove("grande.bin")')
    assert ['piccolo.txt', 5] in lab.saved_files(), lab.saved_files()
    expect(lab.ui('#autosave')).not_to_contain_text('grande.bin')
    report('a file beyond the limit is reported and the others are saved')


def notebook(lab):
    page = lab.page
    lab.ui('#tab-notebook').click()
    for source in ('Sys.sleep(1.5); 11', 'Sys.sleep(1.5); 22', 'x <- 0'):
        lab.ui('#add-r-cell').click()
        lab.ui('#notebook-cells textarea').last.fill(source)
    lab.ui('#run-notebook').click()
    last = lab.ui('#notebook-cells textarea').last
    last.click()
    page.keyboard.press('Control+End')
    for char in ' + 12345678901234567890':
        page.keyboard.type(char)
        page.wait_for_timeout(150)
    assert last.input_value() == 'x <- 0 + 12345678901234567890', last.input_value()
    expect(last).to_be_focused()
    lab.idle()
    outputs = lab.ui('#notebook-cells .cell-output')
    expect(outputs.nth(0)).to_have_text('[1] 11')
    expect(outputs.nth(1)).to_have_text('[1] 22')
    lab.ui('#notebook-cells textarea').first.fill('cat("prima\\n"); stop("guasto")')
    run = lab.ui('#notebook-cells [data-run-cell]').first
    run.focus()
    page.keyboard.press('Enter')
    expect(outputs.nth(0)).to_have_text('prima\nErrore: guasto')
    lab.idle()
    expect(run).to_be_focused()
    report(
        'typing in a cell goes on while the notebook runs; the error is named and comes last; the focus stays'
    )

    def lesson(edition):
        return [
            {
                'name': name + '.Rmd',
                'mimeType': 'text/plain',
                'buffer': f'---\ntitle: {name}\n---\n\nEdizione {edition}\n'.encode(),
            }
            for name in ('lezione1', 'lezione2')
        ]

    lab.ui('#rmd-picker').set_input_files(lesson(1))
    expect(lab.ui('#rmd-title')).to_have_text('lezione1')
    lab.ui('#rmd-files').select_option('lezione2.Rmd')
    expect(lab.ui('#rmd-title')).to_have_text('lezione2')
    lab.ui('#rmd-picker').set_input_files(lesson(2))
    expect(lab.ui('#rmd-title')).to_have_text('lezione1')
    expect(lab.ui('#notebook-page')).to_contain_text('Edizione 2')
    lab.ui('#rmd-files').select_option('lezione2.Rmd')
    expect(lab.ui('#rmd-title')).to_have_text('lezione2')
    expect(lab.ui('#notebook-page')).to_contain_text('Edizione 2')
    report('a new edition of a lesson replaces every document already open in a tab')


def two_tabs(context, url):
    first = Page(context.new_page())
    first.page.goto(url + 'r.html')
    first.idle()
    first.r('writeLines("a", "prima.txt")')
    second = Page(context.new_page())
    second.page.goto(url + 'r.html')
    expect(second.ui('#save-elsewhere')).to_be_visible(timeout=20000)
    second.idle()
    second.r('writeLines("b", "seconda.txt")')
    first.r('1+1')
    assert [path for path, _ in first.saved_files()] == ['prima.txt'], first.saved_files()
    expect(second.ui('#autosave')).to_have_text('Salvataggio sospeso')
    first.r('writeLines("c", "terza.txt")')
    with second.page.expect_navigation():
        second.ui('#save-here').click()
    second.idle()
    expect(second.ui('#save-elsewhere')).to_be_hidden()
    expect(first.ui('#save-elsewhere')).to_be_visible()
    second.r('writeLines("d", "quarta.txt")')
    first.r('writeLines("e", "quinta.txt")')
    assert [path for path, _ in second.saved_files()] == ['prima.txt', 'quarta.txt', 'terza.txt'], (
        second.saved_files()
    )
    second.page.reload()
    second.idle()
    expect(second.ui('#save-elsewhere')).to_be_hidden()
    report('two tabs: only one saves, the other says so and can take over without losing files')
    first.page.close()
    second.page.close()


def phone(browser, pages):
    context = browser.new_context(viewport={'width': 375, 'height': 812}, has_touch=True, is_mobile=True)
    lab = Page(context.new_page())
    lab.page.goto(pages + 'r.html')
    run = lab.ui('#quick-run')
    expect(run).to_have_text('▶ Avvia R ed esegui')
    lab.ui('#editor').fill('40 + 2')
    run.click()
    expect(lab.ui('#console-output')).to_contain_text('[1] 42', timeout=150000)
    expect(run).to_have_text('▶ Esegui')
    lab.page.wait_for_timeout(500)
    box = lab.ui('#console-output').bounding_box()
    assert 0 <= box['y'] < 700, box
    assert any('origine può essere condivisa' in text for text in lab.dialogs), lab.dialogs
    report('on a phone the first command starts R after the notice, runs the script and shows the result')
    context.close()


@contextmanager
def laboratory():
    """Chromium, the address of the laboratory and an address like that of GitHub Pages."""
    with tempfile.TemporaryDirectory() as temp:
        cert, key = Path(temp) / 'cert.pem', Path(temp) / 'key.pem'
        subprocess.run(
            [
                'openssl',
                'req',
                '-x509',
                '-newkey',
                'rsa:2048',
                '-nodes',
                '-days',
                '1',
                '-subj',
                '/CN=' + PAGES,
                '-addext',
                'subjectAltName=DNS:' + PAGES,
                '-keyout',
                str(key),
                '-out',
                str(cert),
            ],
            check=True,
            capture_output=True,
        )
        pub = subprocess.check_output(['openssl', 'x509', '-in', str(cert), '-noout', '-pubkey'])
        der = subprocess.check_output(['openssl', 'pkey', '-pubin', '-outform', 'der'], input=pub)
        pin = base64.b64encode(hashlib.sha256(der).digest()).decode()
        servers = [
            http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=str(SITE)))
            for _ in range(2)
        ]
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.load_cert_chain(cert, key)
        servers[1].socket = tls.wrap_socket(servers[1].socket, server_side=True)
        for server in servers:
            threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'),
                args=[
                    '--disable-dev-shm-usage',
                    '--no-proxy-server',
                    '--ignore-certificate-errors-spki-list=' + pin,
                    f'--host-resolver-rules=MAP {PAGES}:443 127.0.0.1:{servers[1].server_port}',
                ],
            )
            yield browser, f'http://127.0.0.1:{servers[0].server_port}/', f'https://{PAGES}/Ars_Programmandi/'
            browser.close()
        for server in servers:
            server.shutdown()
            server.server_close()


def main():
    with laboratory() as (browser, url, pages):
        context = browser.new_context(viewport={'width': 1440, 'height': 900})
        lab = Page(context.new_page())
        lab.page.goto(url + 'r.html')
        lab.idle()
        for check in (editor, statements, session, names_and_sizes, notebook):
            check(lab)
        context.close()
        context = browser.new_context(viewport={'width': 1440, 'height': 900})
        two_tabs(context, url)
        context.close()
        phone(browser, pages)


if __name__ == '__main__':
    main()
