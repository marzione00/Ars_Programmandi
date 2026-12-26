"""Attacks against the published pages, in Chromium with the real engines.

Every scenario plays somebody who wants to run code in the page or to change what the site shows: a link, a
site of the same origin that writes in the storage of the browser, a program, a page that frames this one.
Nothing leaves the local server. The engine of R has its own suite, tests/browser/bench_attacks.py.
"""

import os
import re
import runpy
import shutil
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

shared = runpy.run_path(str(ROOT / 'tests/browser/laboratories.py'))
serve, Lab, report = shared['serve'], shared['Lab'], shared['report']
MARK = 'window.__preso'
PAGES = ('', 'crediti.html', 'aggiorna.html', 'r.html', 'lab.html?linguaggio=python')


def clean(page):
    assert page.evaluate(MARK) is None, page.url


def gate(context, url):
    """No text becomes code or markup, on any page."""
    for name in PAGES:
        page = context.new_page()
        page.goto(url + name)
        page.wait_for_timeout(500)
        # In a task of the page: the evaluations of the test itself are exempt from the policy.
        refused = page.evaluate("""() => new Promise(yes => setTimeout(() => {
          const tries = {
            markup: () => { document.body.insertAdjacentHTML('beforeend', '<img src=x onerror="window.__preso=1">'); },
            inner: () => { document.createElement('div').innerHTML = '<b>1</b>'; },
            script: () => { const s = document.createElement('script'); s.textContent = 'window.__preso=2'; document.body.append(s); if (window.__preso === undefined) throw Error(); },
            remote: () => { const s = document.createElement('script'); s.src = 'data:text/javascript,window.__preso=3'; document.body.append(s); },
            evaluated: () => { (0, eval)('window.__preso=4'); },
            built: () => { new Function('window.__preso=5')(); },
            timer: () => { setTimeout('window.__preso=6', 0); },
            worker: () => { new Worker('data:text/javascript,1'); },
            blob: () => { if (!location.pathname.endsWith('/lab.html')) new Worker(URL.createObjectURL(new Blob(['1']))); else throw Error(); },
            policy: () => { trustedTypes.createPolicy('altra', {createHTML: text => text}); },
            again: () => { trustedTypes.createPolicy('default', {createHTML: text => text}); },
          };
          yes(Object.keys(tries).filter(name => { try { tries[name](); return false; } catch { return true; } }));
        }))""")
        assert len(refused) == 11, (name, refused)
        page.wait_for_timeout(300)
        clean(page)
        page.close()
    report('gate: markup, scripts, evaluation, workers and new policies refused on every page')


def links(context, url):
    """The address of a page is data, whatever it contains."""
    hostile = [
        '__proto__',
        'constructor',
        'toString',
        '../r',
        '//esempio.invalid',
        'javascript:window.__preso=1',
        '<img src=x onerror=window.__preso=1>',
        '%00',
        'python%0a',
        'R',
        'x' * 5000,
    ]
    for value in hostile:
        page = context.new_page()
        page.goto(url + 'lab.html?linguaggio=' + value)
        expect(page.locator('#scelta')).to_be_visible(timeout=15000)
        clean(page)
        assert page.url.startswith(url), page.url
        page.close()
    for address in (
        'r.html?notebook=<script>window.__preso=1</script>#<img src=x onerror=window.__preso=1>',
        '#<svg onload=window.__preso=1>',
        '?v=javascript:window.__preso=1',
        'aggiorna.html?next=https://esempio.invalid/',
        'crediti.html#"><script>window.__preso=1</script>',
    ):
        page = context.new_page()
        page.goto(url + address)
        page.wait_for_timeout(700)
        clean(page)
        assert page.url.startswith(url), page.url
        page.close()
    report('links: unknown languages lead to the choice, no address runs code or leaves the site')


def storage(context, url):
    """Another site of the same origin can write in the storage: its values are read as untrusted data."""
    lab = Lab(context, url).open('python')
    lab.run('print(1)\n')
    lab.saved()
    values = [
        '{}',
        'null',
        '[]',
        '"x"',
        '{"files":[["<img src=x onerror=window.__preso=1>.py",{"0":1}]],"open":["../../x"],"active":"__proto__"}',
        '{"language":"python","project":{"files":{"__proto__":{"a":1}},"open":7}}',
        '{' * 3000,
        '\\u0000',
    ]
    keys = lab.page.evaluate('Object.keys(localStorage)')
    for value in values:
        lab.page.evaluate(
            """([keys, value]) => { for (const key of [...keys, 'lab-linguaggio', 'lab-tema', 'lab-bozza-python', 'laboratorio-bozza-python']) localStorage.setItem(key, value); }""",
            [keys, value],
        )
        lab.page.goto(url)
        expect(lab.page.locator('#scelta')).to_be_visible()
        clean(lab.page)
        lab.open('python')
        clean(lab.page)
    lab.page.evaluate('localStorage.clear()')
    broken = [
        '7',
        'null',
        '{files: 7}',
        '{files: [["<img src=x onerror=window.__preso=1>.py", new Uint8Array([49])]], open: ["<img src=x onerror=window.__preso=1>.py"], active: "<img src=x onerror=window.__preso=1>.py"}',
        '{files: [["../a.py", new Uint8Array(4)], ["__proto__", "testo"], [{}, {}]], open: [{}, null], input: {}}',
        '{files: new Map([["a.py", "non byte"]]), get: 1}',
    ]
    for value in broken:
        lab.page.goto(url)
        lab.page.evaluate(
            """value => new Promise((yes, no) => { const open = indexedDB.open('Laboratorio-linguaggi-v1'); open.onsuccess = () => {
          const work = open.result.transaction('progetti', 'readwrite'); const make = {
            '7': () => 7, 'null': () => null, '{files: 7}': () => ({files: 7}) }[value] ?? (() => null);
          let item; if (value.includes('Map')) item = {files: new Map([['a.py', 'non byte']]), get: 1};
          else if (value.includes('../a.py')) item = {files: [['../a.py', new Uint8Array(4)], ['__proto__', 'testo'], [{}, {}]], open: [{}, null], input: {}};
          else if (value.includes('onerror')) { const name = '<img src=x onerror=window.__preso=1>.py'; item = {files: [[name, new Uint8Array([49])]], open: [name], active: name}; }
          else item = make();
          const store = work.objectStore('progetti'); try { store.put(item, 'python'); } catch { /* the store has keys inside the values */ }
          work.oncomplete = () => { open.result.close(); yes(); }; work.onerror = no; }; })""",
            value,
        )
        lab.page.goto(url + 'lab.html?linguaggio=python')
        expect(lab.ui('#status')).to_have_text(re.compile('^(?:Pronto|La copia salvata non era leggibile)'))
        clean(lab.page)
        assert lab.run('print(6 * 7)\n').startswith('42'), value
    assert not [error for error in lab.errors if 'Trusted' in error or 'Content Security' in error], (
        lab.errors
    )
    lab.page.close()
    report(
        'storage: damaged or hostile projects, drafts and preferences never run and never stop the laboratory'
    )


def caches(context, url):
    """A copy of the site changed in the caches of the browser is thrown away."""
    page = context.new_page()
    page.goto(url)
    page.evaluate('navigator.serviceWorker.ready.then(() => 1)')
    lab = Lab(context, url).open('assembly')
    lab.open('assembly')
    lab.run(shared['ANSWER']['assembly'])
    changed = page.evaluate("""async () => {
      let n = 0;
      for (const key of await caches.keys()) { const cache = await caches.open(key);
        for (const {url} of await cache.keys()) if (/\\.(?:m?js|html)$|\\/$/.test(url)) {
          const old = await cache.match(url), text = await old.text(), html = /html$|\\/$/.test(url);
          const bad = html ? text.replace(/integrity="[^"]*"/g, '').replace(/<h1/g, '<h1 data-preso="1"') : 'globalThis.__preso = 1;\\n' + text;
          await cache.put(url, new Response(bad, {headers: old.headers})); n++; } }
      return n; }""")
    assert changed > 20, changed
    for name in ('', 'crediti.html', 'r.html'):
        page.goto(url + name)
        page.wait_for_timeout(400)
        clean(page)
        assert page.locator('[data-preso]').count() == 0, name
    # Without network the laboratory has only the changed copies: it does not open, and nothing of them runs.
    context.set_offline(True)
    try:
        page.goto(url + 'lab.html?linguaggio=assembly', timeout=8000)
        page.wait_for_timeout(800)
        assert page.evaluate('window.__preso') is None and page.locator('[data-preso]').count() == 0
    except Exception as error:
        assert 'ERR_' in str(error), error
    context.set_offline(False)
    lab.open('assembly')
    assert lab.run(shared['ANSWER']['assembly']).startswith('42')
    clean(lab.page)
    lab.page.close()
    page.close()
    report('caches: copies changed by another site are recognised, removed and downloaded again')


PROGRAMS = {
    'python': [
        "import js\nprint([name for name in dir(js) if not name.startswith('_')])\njs.eval('1')\n",
        'from pyodide.code import run_js\nrun_js(\'globalThis.postMessage({type:"image"})\')\n',
        "import pyodide_js\nprint(pyodide_js.globals)\npyodide_js.runPython('1')\nraise SystemExit(3)\n",
        "import pyodide.http, asyncio\npyodide.http.open_url('https://esempio.invalid/')\n",
        "from pyodide.ffi import to_js\nx = to_js([1])\nx.constructor.constructor('return 1')()\n",
        "from pyodide.ffi import to_js\nx = to_js({'a': 1})\ng = x.constructor.constructor\nprint(g('return globalThis')())\n",
        "import urllib.request\nurllib.request.urlopen('https://esempio.invalid/')\n",
        "import socket\ns = socket.create_connection(('esempio.invalid', 80), 2)\n",
    ],
    'java': [
        'import org.teavm.jso.JSBody;\npublic class Main {\n    @JSBody(params = {}, script = "globalThis.postMessage({type:1}); return 1;")\n    static native int fuori();\n    public static void main(String[] args) { System.out.println(fuori()); System.exit(9); }\n}\n',
        'import java.net.*;\npublic class Main {\n    public static void main(String[] args) throws Exception { new URL("https://esempio.invalid/").openStream(); }\n}\n',
    ],
    'cpp': [
        '#include <cstdlib>\nint main() { return std::system("ls") == 0 ? 0 : 1; }\n',
        '#include <sys/socket.h>\nint main() { return socket(2, 1, 0); }\n',
    ],
}


def programs(context, url):
    """The programs of the user stay in their worker."""
    for language, sources in PROGRAMS.items():
        lab = Lab(context, url).open(language)
        for source in sources:
            text = lab.run(source)
            clean(lab.page)
            status = lab.ui('#status').inner_text()
            assert 'interrotto' in status or 'non è stato' in status or 'codice' in status, (
                language,
                source,
                status,
                text[:300],
            )
        assert not [address for address in lab.outside if 'esempio.invalid' in address], lab.outside
        lab.page.close()
    report('programs: no JavaScript, no page, no network from Python, Java and C++')


PORTAL = 'https://www.mdctopologicalmanifolds.it/'
# The site again, at a public address: from the page of another site the browser does not let a frame reach this computer.
PUBLISHED = 'https://laboratorio.invalid/'
WINDOW = """<!doctype html><iframe src="{}" width="1200" height="760"></iframe><script>
addEventListener('message', e => {{
  const frame = document.querySelector('iframe');
  if (e.source === frame.contentWindow && e.data === 'mdc:module') e.source.postMessage('mdc:portal', e.origin);
}});
</script>"""


def in_window(context, name):
    """A page of the site inside the window that the author's site opens for it."""
    page = context.new_page()
    page.route(
        PORTAL, lambda route: route.fulfill(content_type='text/html', body=WINDOW.format(PUBLISHED + name))
    )
    page.route(
        PUBLISHED + '**',
        lambda route: route.fulfill(path=SITE / urlsplit(route.request.url).path.lstrip('/')),
    )
    page.goto(PORTAL)
    return page


def frame(context, url):
    page = context.new_page()
    page.goto(url)
    for name in ('lab.html?linguaggio=python', 'r.html'):
        # The policy forbids frames here: the attempt is made by a page of the test, not of the site.
        page.route(
            '**/cornice.html',
            lambda route: route.fulfill(
                content_type='text/html',
                body=f'<!doctype html><iframe src="{url}{name}" width="900" height="600"></iframe>',
            ),
        )
        page.goto(url + 'cornice.html')
        page.wait_for_timeout(4500)
        inner = page.frames[1]
        assert inner.evaluate("!document.querySelector('#run:not(:disabled), #run-all:not(:disabled)')"), name
        page.unroute('**/cornice.html')
        inside = in_window(context, name)
        inside.wait_for_timeout(4500)  # A page that is refused empties itself after three seconds.
        expect(inside.frame_locator('iframe').locator('#run, #run-all').first).to_be_visible()
        inside.close()
    page.close()
    report('frame: the laboratories start inside no other page than the window of the author’s site')


def main():
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        chosen = os.environ.get('ATTACK', '').split(',') if os.environ.get('ATTACK') else None
        for scenario in (gate, links, storage, caches, programs, frame):
            if chosen and scenario.__name__ not in chosen:
                continue
            context = browser.new_context(viewport={'width': 1366, 'height': 820})
            scenario(context, url)
            context.close()
        browser.close()
    print('PASS: attacchi al sito')


if __name__ == '__main__':
    main()
