"""HTTPS migration from a cached Ars Programmandi release with another tab still open.

Run with CHROMIUM=/path/to/chromium python3 tests/browser/upgrade.py.
The old worker reproduces the navigation behaviour of 2.1 and 2.3. The new
worker, update page, storage and application come from the current checkout.
"""

import os
import runpy
import shutil
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

RUNTIME = runpy.run_path(str(ROOT / 'tests/browser/bench_engine.py'))
LEGACY_WORKER = """
const root = self.registration.scope;
const name = 'lab-r-shell-' + new URL(root).pathname + ':VERSION';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.add(root)));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if ('VERSION'.startsWith('2.3.') && event.request.mode === 'navigate') url.search = '';
  if (url.href === root) event.respondWith(caches.match(root));
});
"""


def deploy(folder):
    for path in ('index.html', 'crediti.html', 'r.html', 'manifest.webmanifest', 'aggiorna.html', 'sw.js'):
        shutil.copyfile(SITE / path, folder / path)
    shutil.copytree(SITE / 'assets', folder / 'assets', dirs_exist_ok=True)


def check(playwright, folder, version):
    (folder / 'index.html').write_text('<p id="previous">Editor</p>')
    (folder / 'sw.js').write_text(LEGACY_WORKER.replace('VERSION', version))
    for name in ('assets/bench/storage.mjs', 'assets/common/i18n.mjs'):
        (folder / name).parent.mkdir(parents=True)
        shutil.copyfile(SITE / name, folder / name)
    with RUNTIME['serve'](folder) as (url, pin):
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--ignore-certificate-errors-spki-list=' + pin, '--disable-dev-shm-usage'],
        )
        context = browser.new_context()
        old = context.new_page()
        old.goto(url)
        old.evaluate("""async () => {
          await navigator.serviceWorker.register('./sw.js');
          await navigator.serviceWorker.ready;
        }""")
        old.reload()
        old.evaluate("""async () => {
          if (!navigator.serviceWorker.controller) throw Error('Legacy worker missing');
          const {setLocal} = await import('./assets/bench/storage.mjs');
          await setLocal('state', {name:'bozza.R', code:'massa <- 42', packages:[]});
          await caches.open('lab-r-shell-/Other/:v1');
          window.unsaved = 'draft';
        }""")
        if version == '2.1.0':
            old.evaluate("""async () => {
              const {setLocal} = await import('./assets/bench/storage.mjs');
              const docs = ['06_misura.Rmd', '01_registro.Rmd', '02_campioni.Rmd'];
              const files = docs.map(name => [name, new TextEncoder().encode(
                '# ' + name + '\\n\\nTesto della lezione.\\n\\n' + String.fromCharCode(96).repeat(3) +
                '{r}\\n42\\n' + String.fromCharCode(96).repeat(3) + '\\n')]);
              await setLocal('files', files);
            }""")
        deploy(folder)
        current = context.new_page()
        current.goto(url + 'aggiorna.html', wait_until='commit')
        current.wait_for_url(url + 'r.html?notebook=1&v=5.0.0', timeout=25000)
        expect(current.locator('#open-rmd')).to_be_visible()
        expect(current.locator('#open-rmd')).to_be_enabled()
        expect(current.locator('#notebook-csv')).to_be_visible()
        expect(current.locator('#editor')).to_have_value('massa <- 42')
        ui = current.locator
        expect(ui('.source-panel #panel-notebook')).to_be_visible()
        expect(ui('#editor')).to_be_hidden()
        if version == '2.1.0':
            expect(ui('#notebook-tabs button')).to_have_count(3)
            expect(ui('#rmd-title')).to_have_text('01_registro.Rmd')
            expect(ui('#notebook-cells .notebook-preview')).to_contain_text('Testo della lezione.')
            ui('#notebook-cells [data-type=r] textarea').fill('40 + 2')
            ui('#notebook-tabs button').last.click()
            expect(ui('#rmd-title')).to_have_text('06_misura.Rmd')
            ui('#tab-files').click()
            expect(ui('#rmd-title')).to_be_visible()
            ui('#quick-editor').click()
            expect(ui('#editor')).to_be_visible()
            ui('#quick-notebook').click()
            expect(ui('#rmd-title')).to_have_text('06_misura.Rmd')
            ui('#notebook-tabs button').first.click()
            expect(ui('#notebook-cells [data-type=r] textarea')).to_have_value('40 + 2')
            assert ui('#console-output .log-command').count() == 0
        else:
            expect(ui('#notebook-intro')).to_be_visible()
        assert old.evaluate('window.unsaved') == 'draft'
        assert current.evaluate('Boolean(navigator.serviceWorker.controller)')
        assert 'lab-r-shell-/Other/:v1' in current.evaluate('caches.keys()')
        assert not current.evaluate("caches.match(new URL('aggiorna.html', location.href)).then(Boolean)")
        print('PASS upgrade from', version, 'with the previous tab and saved draft intact')
        browser.close()


if __name__ == '__main__':
    # Opening the Notebook must work before the separate R runtime is available.
    RUNTIME['Handler'].reject_runtime = True
    with sync_playwright() as pw:
        for release in ('2.1.0', '2.3.0', '2.3.1', '3.2.0'):
            with tempfile.TemporaryDirectory() as temp:
                check(pw, Path(temp), release)
