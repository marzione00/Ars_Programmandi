"""The bench of R in Chromium with doubles in place of the engine and of the storage.

The page, its policy and its modules are the published ones: only the two modules below, a time and the reload of the page
are changed on the way to the browser. It checks the interface, not R, IndexedDB or the downloads of the system, which
have their own suites.
"""

import io
import mimetypes
import os
import time
import zipfile

from playwright.sync_api import sync_playwright
from served import SITE

ADDRESS = 'http://127.0.0.1/Ars_Programmandi/'
STORAGE = """
export const STATE_KEY = 'lab-r-script';
export const PURGE_KEY = 'lab-r-purge';
let stopped = false;
const kept = (window.__testDB = new Map());
export const getLocal = async key => kept.get(key);
export const setLocal = async (key, value) => {
  if (!stopped) kept.set(key, value);
};
export const setBatch = async (entries, remove = []) => {
  for (const [key, value] of entries) kept.set(key, value);
  for (const key of remove) kept.delete(key);
};
export const stopStorage = () => {
  stopped = true;
};
export const purgeStorage = async () => {
  stopStorage();
  kept.clear();
};
"""
# It recognises the requests of the bench from a piece of their R code, and answers with a few fixed values.
ENGINE = """
window.__captureCalls = [];
window.__rCalls = [];
window.__files = new Map();
window.__pkg = ['base', 'stats'];
export const ChannelType = { PostMessage: 1 };
const own = path => path.includes('.lab-r-');
const rows = query => {
  let all = [[3, 'A'], [1, 'B'], [2, 'C']];
  if (query.includes('query<-"B"')) all = all.filter(row => row[1] === 'B');
  if (query.includes('sortColumn<-1L')) all.sort((a, b) => a[0] - b[0]);
  const count = String(all.length);
  const head = [count, '2', '3', '2', count, '0', '0', 'x', 'y', 'numeric', 'character', '0', '0'];
  return [...head, ...all.map(row => String(row[0])), ...all.map(row => row[1])];
};
const output = (type, data) => ({ output: [{ type, data }], images: [] });
class Shelter {
  async captureR(code) {
    window.__captureCalls.push(code);
    if (code === 'TEST_SLOW') return new Promise(() => {});
    if (code === 'TEST_OUTPUT')
      return { output: Array.from({ length: 800 }, () => ({ type: 'stdout', data: 'X'.repeat(20000) })), images: [] };
    return output('stdout', '<img src=x onerror=alert(1)> [test double]');
  }
  async purge() {}
}
export class WebR {
  Shelter = Shelter;
  FS = {
    writeFile: async (path, bytes) => void window.__files.set(path, new Uint8Array(bytes)),
    readFile: async path => {
      if (!window.__files.has(path)) throw Error('Missing test file');
      return window.__files.get(path);
    },
  };
  async init() {}
  async evalRVoid(code) {
    window.__rCalls.push(code);
    if (code.includes('base::unlink(base::list.files')) window.__files.clear();
    else if (code.includes('base::unlink(')) window.__files.delete(this.#pathIn(code));
  }
  async evalRString(code) {
    return code.includes('base::parse') ? 'Sintassi R valida' : 'R mock (UI test only)';
  }
  async evalRNumber(code) {
    return window.__files.get(this.#pathIn(code))?.length ?? 0;
  }
  async evalRRaw(code) {
    const files = [...window.__files].filter(([path]) => !own(path));
    if (code.includes('available.packages'))
      return [
        ['ggplot2', '3.5.2', 'R (>= 4.1)', 'scales'],
        ['dplyr', '1.1.4', 'R (>= 4.1)', 'rlang'],
        ['readxl', '1.4.3', 'R', 'tibble'],
      ].flat();
    if (code.includes('extra_cols=FALSE'))
      return files.flatMap(([path, bytes]) => [path.replace('/lab-r/', ''), String(bytes.length), '1/1']);
    if (code.includes('file.info')) return files.map(([, bytes]) => String(bytes.length));
    if (code.includes('list.files')) return [...window.__files.keys()].map(path => path.slice(7));
    if (code.includes('installed.packages'))
      return code.includes('cbind') ? window.__pkg.flatMap(name => [name, '1.0', 'installato']) : window.__pkg;
    if (code.includes('base::ls(envir=.GlobalEnv')) return ['dati', 'data.frame', '3 × 2', 'TRUE'];
    if (code.includes('page<-min(')) return rows(code);
    return [];
  }
  async installPackages(names) {
    window.__pkg.push(...names);
  }
  async close() {
    window.__closed = true;
  }
  #pathIn = code => /"(\\/lab-r\\/[^"\\\\]+)"/.exec(code)?.[1];
}
"""


def changed(name, before, after):
    """A module of the site with one piece replaced."""
    text = (SITE / name).read_text(encoding='utf-8')
    assert text.count(before) == 1, (name, before)
    return text.replace(before, after)


def answers(offline):
    return {
        'assets/bench/storage.mjs': STORAGE,
        'vendor/webr/webr.mjs': None if offline else ENGINE,
        # The warning of a long run arrives at once.
        'assets/common/limits.mjs': changed(
            'assets/common/limits.mjs', WARNING, 'export const WARN_MS = 150;'
        ),
        'assets/bench/projects.mjs': changed(
            'assets/bench/projects.mjs', 'location.reload();', 'window.__projectReloadRequested = true;'
        ),
    }


WARNING = next(
    line
    for line in (SITE / 'assets/common/limits.mjs').read_text(encoding='utf-8').splitlines()
    if line.startswith('export const WARN_MS')
)


def wait(page, expression):
    until = time.monotonic() + 8
    while time.monotonic() < until:
        if page.evaluate('() => (' + expression + ')'):
            return
        page.wait_for_timeout(50)
    raise AssertionError('Timeout: ' + expression)


def upload(page, files):
    page.locator('#file-picker').set_input_files(
        [{'name': n, 'mimeType': 'application/octet-stream', 'buffer': d} for n, d in files]
    )


def create_page(browser, viewport, offline=False):
    context = browser.new_context(viewport=viewport, accept_downloads=True, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    replaced = answers(offline)

    def answer(route):
        name = route.request.url.removeprefix(ADDRESS).split('?')[0]
        kind = mimetypes.guess_type(name)[0] or 'application/octet-stream'
        if name.endswith('.mjs'):
            kind = 'text/javascript'
        if name in replaced:
            if replaced[name] is None:
                route.abort()
            else:
                route.fulfill(body=replaced[name], content_type=kind)
        elif route.request.url.startswith(ADDRESS) and (SITE / name).is_file():
            route.fulfill(body=(SITE / name).read_bytes(), content_type=kind)
        else:
            route.abort()

    context.route('**/*', answer)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda dialog: dialog.accept())
    page.goto(ADDRESS + 'r.html', wait_until='domcontentloaded')
    wait(page, "!document.getElementById('import-files').disabled")
    if not offline:
        if page.locator('#run-all').is_disabled():
            page.locator('#start-r').click()
        wait(page, "!document.getElementById('run-all').disabled")
    return context, page, errors


def report(s):
    print('PASS:', s, flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'),
        headless=True,
        args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
        timeout=15000,
    )
    for w, h in [(1280, 900), (834, 1112), (390, 844)]:
        ctx, page, errors = create_page(browser, {'width': w, 'height': h})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1')
        assert not errors, errors
        report(f'responsive viewport {w} × {h}, no page errors')
        ctx.close()
    ctx, page, errors = create_page(browser, {'width': 1280, 'height': 900})
    page.evaluate(
        """() => {window.cspEvents=[];document.addEventListener('securitypolicyviolation',e=>window.cspEvents.push(e.effectiveDirective));const attempt=f=>{try{f()}catch{}};attempt(()=>{let s=document.createElement('script');s.textContent='window.__injected=1';document.body.append(s)});attempt(()=>{let s=document.createElement('script');s.append('window.__injected=4');document.body.append(s)});attempt(()=>{let s=document.createElement('script');s.src='https://unapproved.invalid/a.js';document.body.append(s)});attempt(()=>{let t=document.createElement('img');t.setAttribute('onerror','window.__injected=2');t.src='data:image/png;base64,AAAA';document.body.append(t)});attempt(()=>{document.body.insertAdjacentHTML('beforeend','<img src=x onerror="window.__injected=5">')});attempt(()=>{new Worker('data:text/javascript,1')});fetch('https://unapproved.invalid/test').catch(()=>{});setTimeout(()=>{try{(0,eval)('window.__injected=3')}catch{}},0) }"""
    )
    wait(
        page,
        "window.cspEvents.filter(name=>name==='require-trusted-types-for').length>=5 && window.cspEvents.includes('connect-src')",
    )
    assert page.evaluate('window.__injected===undefined')
    report('The policy blocks injected script, handlers, markup, workers, eval and external fetch')
    csv = b'x,y\n1,2\n'
    html = b'<img src=x onerror="window.__owned=1"><script>window.__owned=2</script>'
    upload(
        page, [('dati.csv', csv), ('danger.html', html), ('danger.svg', b'<svg onload="window.__owned=3"/>')]
    )
    wait(
        page,
        "document.getElementById('file-summary').textContent.startsWith('3 file')&&!document.getElementById('import-files').disabled",
    )
    report('multiple upload using mock R filesystem')
    for n, needle in [('danger.html', '<script>'), ('danger.svg', '<svg'), ('dati.csv', '1,2')]:
        page.locator('.resource-item').filter(has_text=n).get_by_role('button', name='Anteprima').click()
        page.locator('#file-preview').wait_for(state='visible')
        assert needle in page.locator('#file-preview-body').inner_text()
        assert (
            page.locator('#file-preview-body script, #file-preview-body img, #file-preview-body svg').count()
            == 0
        )
    assert page.evaluate('window.__owned===undefined')
    report('HTML, SVG and CSV preview rendered as plain text')
    page.evaluate(
        """() => {window.downloads=[];const create=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{b.arrayBuffer().then(a=>window.downloads.push(Array.from(new Uint8Array(a))));return create(b);};HTMLAnchorElement.prototype.click=function(){window.lastDownload=this.download;};}"""
    )
    page.locator('.resource-item').filter(has_text='dati.csv').get_by_role('button', name='↓ Scarica').click()
    wait(page, 'window.downloads.length===1')
    assert (
        bytes(page.evaluate('window.downloads[0]')) == csv
        and page.evaluate('window.lastDownload') == 'dati.csv'
    )
    report('download blob byte-for-byte')
    page.locator('#download-files').click()
    wait(page, 'window.downloads.length===2')
    z = zipfile.ZipFile(io.BytesIO(bytes(page.evaluate('window.downloads[1]'))))
    assert z.read('dati.csv') == csv and z.read('danger.html') == html and len(z.namelist()) == 3
    report('download ZIP preserves uploaded bytes')
    page.locator('#editor').fill('x <- 1:5\nmean(x)')
    page.locator('#run-all').click()
    wait(
        page,
        "document.getElementById('console-output').textContent.includes('[test double]')&&!document.getElementById('run-all').disabled",
    )
    assert page.locator('#console-output img').count() == 0
    assert page.evaluate('window.__captureCalls.length') == 1
    report('script execution dispatched once; output injection rendered inert (mock R)')
    page.locator('#tab-packages').click()
    page.locator('#package-name').fill('ggplot2')
    page.locator('#package-form button').click()
    wait(
        page,
        "document.getElementById('package-list').textContent.includes('ggplot2')&&!document.getElementById('run-all').disabled",
    )
    page.locator('#package-name').fill('evil;pkg')
    page.locator('#package-form button').click()
    wait(page, "document.getElementById('status').dataset.error==='true'")
    assert page.evaluate("!window.__pkg.includes('evil;pkg')")
    report('package UI valid dispatch and rejection of invalid names (mock R)')
    page.locator('#editor').fill('TEST_OUTPUT')
    page.locator('#run-all').click()
    wait(page, "!document.getElementById('run-all').disabled")
    assert page.locator('#console-output > div').count() <= 500
    assert len(page.locator('#console-output').text_content()) <= 500000
    report('bounded console output under mock flood')
    page.locator('#editor').fill('TEST_SLOW')
    page.locator('#run-all').click()
    page.locator('#watchdog').wait_for(state='visible', timeout=2000)
    assert page.locator('#reset').is_enabled() and page.locator('#run-all').is_disabled()
    report('watchdog and exclusive execution with accelerated test clock')
    page.get_by_text('Script e progetto', exact=True).click()
    page.locator('#purge-data').click()
    wait(
        page,
        "document.getElementById('status').textContent.includes('Dati locali del laboratorio di R cancellati')",
    )
    assert (
        page.locator('#editor').input_value() == ''
        and page.evaluate('window.__testDB.size===0')
        and page.locator('#run-all').is_disabled()
    )
    report('purge clears UI and mocked store, prevents further execution and says that it has finished')
    assert not errors, errors
    ctx.close()
    # New workbench UI scenarios, all R/DB responses are test doubles.
    ctx, page, errors = create_page(browser, {'width': 1440, 'height': 1000})
    page.locator('#editor').fill('x <- 1')
    page.evaluate("window.prompt=()=> 'modelli.R'")
    page.locator('#tab-new').click()
    assert page.locator('#script-name').input_value() == 'modelli.R'
    page.locator('#editor').fill('y <- 2')
    page.locator('#script-tabs').get_by_role('button', name='analisi.R', exact=True).click()
    assert page.locator('#editor').input_value() == 'x <- 1'
    page.locator('#script-tabs').get_by_role('button', name='modelli.R', exact=True).click()
    assert page.locator('#editor').input_value() == 'y <- 2'
    report('multiscript tab state retained when switching')
    page.locator('#find-toggle').click()
    page.locator('#find-text').fill('2')
    page.locator('#replace-text').fill('3')
    page.locator('#replace-all').click()
    assert page.locator('#editor').input_value() == 'y <- 3'
    page.locator('#checkpoint').click()
    page.locator('#editor').fill('mean')
    page.locator('#editor').evaluate('(e)=>e.setSelectionRange(4,4)')
    page.locator('#complete-code').click()
    assert page.locator('#completion-list').get_by_role('button', name='mean', exact=True).count() == 1
    report('search/replace, manual completion and checkpoint')
    page.locator('details.preferences summary').click()
    page.locator('#layout-mode').select_option('tablet')
    assert page.locator('.explorer-panel').is_hidden()
    page.locator('#editor-font').select_option('20')
    assert page.locator('#editor').evaluate('(e)=>getComputedStyle(e).fontSize') == '20px'
    page.locator('#layout-mode').select_option('desktop')
    assert page.locator('.explorer-panel').is_visible()
    page.locator('#focus-editor').click()
    assert page.locator('.inspection-panel').is_hidden()
    page.locator('#focus-editor').click()
    page.locator('#performance-profile').select_option('lite')
    assert page.evaluate("document.body.dataset.layout==='desktop'")
    report('independent layout/profile/font controls and focus mode')
    page.locator('#tab-packages').click()
    page.locator('#catalog-refresh').click()
    wait(page, "document.getElementById('catalog-status').textContent.includes('3 binari')")
    page.locator('#catalog-query').fill('readxl')
    assert page.locator('#catalog-list .resource-item').count() == 1
    page.locator('#catalog-list').get_by_role('button', name='Installa', exact=True).click()
    wait(page, "window.__pkg.includes('readxl')&&!document.getElementById('run-all').disabled")
    assert 'installato' in page.locator('#catalog-list').inner_text()
    report('dynamic catalog retrieval, filter and install dispatch (mock R)')
    page.locator('#tab-env').click()
    page.locator('#env-list').get_by_role('button', name='Visualizza').click()
    wait(page, "document.getElementById('viewer-info').textContent.includes('3 / 3')")
    page.locator('#viewer-content th button').first.click()
    assert page.locator('#viewer-content tbody tr').first.inner_text().startswith('1')
    page.locator('#viewer-filter').fill('B')
    page.locator('#viewer-apply').click()
    wait(page, "document.getElementById('viewer-info').textContent.includes('1 / 3')")
    assert page.locator('#viewer-content tbody tr').count() == 1
    report('Data Viewer page protocol and filter dispatch (mock R; full R behavior tested separately)')
    upload(page, [('italia.csv', b'x;y\n1,2;3,4\n')])
    wait(
        page,
        "document.getElementById('file-summary').textContent.startsWith('1 file')&&!document.getElementById('import-files').disabled",
    )
    page.locator('#panel-files details summary').click()
    page.locator('#import-detect').click()
    wait(page, "document.getElementById('import-sep').value===';'")
    assert page.locator('#import-dec').input_value() == ','
    page.locator('#import-wizard').click()
    wait(page, "window.__captureCalls.some(s=>s.includes('read.table')&&s.includes('dec=\",\"'))")
    report('CSV import wizard suggests Italian separator and generates quoted R code')
    page.locator('#tab-notebook').click()
    page.locator('#add-text-cell').click()
    page.locator('#notebook-cells textarea').first.fill('# Titolo\n$\\frac{1}{2}$\n<script>alert(1)</script>')
    assert page.locator('#notebook-cells mfrac').count() == 1
    assert page.locator('#notebook-cells script').count() == 0
    page.locator('#add-r-cell').click()
    page.locator('#notebook-cells textarea').nth(1).fill('1+1')
    page.locator('#notebook-cells textarea').nth(1).fill('2+2')
    page.locator('#notebook-cells').get_by_role('button', name='▶ Esegui').click()
    wait(page, "document.getElementById('notebook-cells').textContent.includes('[test double]')")
    assert page.locator('#notebook-cells textarea').nth(1).input_value() == '2+2'
    assert page.locator('#notebook-cells img').count() == 0
    report('notebook text/formulas safe rendering, sequential draft edits and cell output (mock R)')
    page.evaluate(
        'window.downloads=[];const create=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{b.arrayBuffer().then(a=>window.downloads.push(Array.from(new Uint8Array(a))));return create(b);};HTMLAnchorElement.prototype.click=function(){window.lastDownload=this.download;};'
    )
    page.locator('#notebook-html').click()
    wait(page, 'window.downloads.length===1')
    report_html = bytes(page.evaluate('window.downloads[0]')).decode()
    assert '<mfrac>' in report_html and '&lt;script&gt;' in report_html and '<script>' not in report_html
    report('safe notebook HTML download with MathML')
    page.get_by_text('Gestisci progetto', exact=True).click()
    page.locator('#project-backup').click()
    wait(page, 'window.downloads.length===2')
    backup = zipfile.ZipFile(io.BytesIO(bytes(page.evaluate('window.downloads[1]'))))
    assert {'analisi.R', 'modelli.R', 'lab-r-notebook.json', '.lab-r-manifest.json', 'italia.csv'} <= set(
        backup.namelist()
    )
    assert backup.read('italia.csv') == b'x;y\n1,2;3,4\n'
    report('project backup preserves multi-script drafts, notebook and dataset bytes')
    page.locator('#tab-teaching').click()
    page.locator('#exercise-select').select_option('regression')
    page.locator('#exercise-start').click()
    assert page.locator('#script-name').input_value() == 'esercizio.R'
    page.locator('#exercise-export').click()
    wait(page, 'window.downloads.length===3')
    assert b'Lab_R-exercise' in bytes(page.evaluate('window.downloads[2]'))
    report('teaching template creates independent script and exportable exercise')
    page.evaluate("window.prompt=()=> 'Progetto B'")
    page.get_by_text('Gestisci progetto', exact=True).click()
    page.locator('#project-new').click()
    wait(page, "window.__projectReloadRequested===true && window.__testDB.has('active-project')")
    assert page.evaluate(
        "window.__testDB.get('registry').length===2 && window.__testDB.get('project:initial').ide.tabs.length>=2 && window.__testDB.get('state').code.includes('Nuovo progetto')"
    )
    report(
        'project switch atomically archives old drafts and stages a fresh workspace (mock storage; reload intercepted)'
    )
    ctx.close()
    ctx, page, errors = create_page(browser, {'width': 1280, 'height': 900})
    page.locator('#tab-packages').click()
    page.locator('#panel-packages details summary').click()
    page.locator('#library-cache-open').click()
    wait(page, "document.getElementById('status').textContent.includes('origine dedicata')")
    assert page.locator('#library-cache-status').inner_text().startswith('Disattivata')
    report('library cache refuses activation on non-dedicated/non-HTTPS origin')
    ctx.close()
    ctx, page, errors = create_page(browser, {'width': 834, 'height': 1112}, offline=True)
    assert page.locator('#run-all').is_disabled() and page.locator('#save-script').is_enabled()
    upload(page, [('offline.csv', csv)])
    wait(page, "document.getElementById('file-summary').textContent.startsWith('1 file')")
    assert not errors, errors
    report('Runtime unavailable: local editor and file handling remain usable')
    ctx.close()
    browser.close()
