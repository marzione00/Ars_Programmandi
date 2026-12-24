"""The laboratory on a dedicated HTTPS origin, in Chromium with the bundled webR engine (real R).

On HTTPS the package cache becomes available: the laboratory mounts and saves it through the
confinement of the engine, while R code still cannot make storage persistent by itself. A site outside
the default list can be authorised only when it is served over HTTPS. The service worker serves the
shell for links with a fragment or a query, and a copy of the shell that does not match the page (as
left by an earlier release) is replaced instead of stopping the laboratory.

Run from a checkout with Python Playwright, Chromium and OpenSSL installed. CHROMIUM selects the
browser executable. ARS_ROOT can point to an extracted ZIP.
"""

import base64
import hashlib
import os
import ssl
import subprocess
import tempfile
import threading
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from served import SITE, Served

SEEN = []


class Quiet(Served):
    def log_message(self, *_):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Foreign(BaseHTTPRequestHandler):
    """A site outside the laboratory. It records every request and lets any origin read the answer."""

    def log_message(self, *_):
        pass

    def do_GET(self):
        SEEN.append(self.path)
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Type', 'text/plain')
        self.end_headers()
        self.wfile.write(b'ricevuto\n')


def report(text):
    print('PASS ' + text, flush=True)


def main():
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
                '/CN=localhost',
                '-addext',
                'subjectAltName=IP:127.0.0.1',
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
        servers = []
        # The laboratory and a foreign site over HTTPS (same throw-away certificate), one over plain HTTP.
        for handler, secure in [
            (partial(Quiet, directory=str(SITE)), True),
            (Foreign, True),
            (Foreign, False),
        ]:
            server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
            if secure:
                tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
                tls.load_cert_chain(cert, key)
                server.socket = tls.wrap_socket(server.socket, server_side=True)
            threading.Thread(target=server.serve_forever, daemon=True).start()
            servers.append(server)
        app = 'https://127.0.0.1:%d/' % servers[0].server_port
        foreign = 'https://127.0.0.1:%d' % servers[1].server_port
        plain = 'http://127.0.0.1:%d' % servers[2].server_port
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'),
                args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
            )
            context = browser.new_context(viewport={'width': 1440, 'height': 900})
            page = context.new_page()
            state = {'dialogs': [], 'accept': True, 'errors': []}
            page.on('pageerror', lambda e: state['errors'].append(str(e)))
            page.on(
                'dialog',
                lambda d: (
                    state['dialogs'].append(d.message),
                    d.accept() if state['accept'] else d.dismiss(),
                ),
            )

            def ready():
                expect(page.locator('#status')).to_contain_text('Sessione R pronta', timeout=150000)

            def idle():
                expect(page.locator('#run-all')).to_be_enabled(timeout=120000)

            def r(code):
                page.locator('#tab-console').click()
                page.locator('#clear-console').click()
                page.locator('#console-input').fill(code)
                page.locator('#console-input').press('Enter')
                idle()
                return page.locator('#console-output').inner_text()

            def panel():
                page.locator('#tab-packages').click()
                if not page.evaluate("document.querySelector('#panel-packages details').open"):
                    page.locator('#panel-packages details summary').click()

            def stores():
                return sorted(
                    page.evaluate('indexedDB.databases().then(all => all.map(d => d.name + "@" + d.version))')
                )

            page.goto(app + 'r.html')
            ready()
            assert page.evaluate('location.protocol') == 'https:' and stores() == ['GeoStat-Lab-R-v1@1'], (
                stores()
            )

            # 1. Package cache: the laboratory mounts IDBFS through the confinement, R installs into it.
            panel()
            page.locator('#library-cache-open').click()
            idle()
            expect(page.locator('#library-cache-status')).not_to_contain_text('Disattivata', timeout=30000)
            out = r(
                f'webr::install("minipkg", repos = "{app}tests/fixtures/repo", lib = "/lab-r-library-v060", mount = FALSE); print("minipkg" %in% rownames(installed.packages(lib.loc = "/lab-r-library-v060")))'
            )
            assert '[1] TRUE' in out, out
            panel()
            page.locator('#library-cache-save').click()
            idle()
            page.wait_for_timeout(1500)
            saved = page.locator('#library-cache-status').inner_text()
            assert '/lab-r-library-v060@21' in stores(), stores()
            report(
                'package cache enabled and saved on HTTPS: database /lab-r-library-v060 (IDBFS 21) | '
                + saved[:90]
            )

            # 2. A new session restores the cache and loads the package without the network.
            page.reload()
            ready()
            panel()
            if 'Disattivata' in page.locator('#library-cache-status').inner_text():
                page.locator('#library-cache-open').click()
                idle()
            out = r(
                'print(requireNamespace("minipkg", quietly = TRUE)); print(minipkg::saluto()); print(dirname(find.package("minipkg")))'
            )
            assert (
                '[1] TRUE' in out and 'ciao dal pacchetto di prova' in out and '/lab-r-library-v060' in out
            ), out
            out = r(
                'print(tryCatch({dir.create("/x"); webr::mount("/x", type = "IDBFS"); "montato"}, error = function(e) conditionMessage(e))); print(tryCatch({webr::syncfs(FALSE); "sincronizzato"}, error = function(e) conditionMessage(e)))'
            )
            assert (
                out.count(
                    '[1] "Ars Programmandi: da codice R non si possono montare o sincronizzare archivi persistenti'
                )
                == 2
                and '[1] "montato"' not in out
                and '[1] "sincronizzato"' not in out
            ), out
            report(
                'after a reload the package comes from the restored cache; R code still cannot mount or sync by itself'
            )

            # 3. Sites: an HTTPS site after consent, a plain-HTTP site never.
            del state['dialogs'][:]
            state['accept'] = False
            out = r(f'x <- readLines("{plain}/dati.csv", warn = FALSE)')
            assert (
                'cannot open the connection' in out
                and 'Il motore R ha chiesto un indirizzo che il laboratorio non consente.' in out
                and state['dialogs'] == []
            ), (out, state['dialogs'])
            out = r(f'x <- readLines("{foreign}/dati.csv", warn = FALSE)')
            assert (
                len(state['dialogs']) == 1
                and foreign in state['dialogs'][0]
                and f'Sito non autorizzato: {foreign}.' in out
                and SEEN == []
            ), (out, state['dialogs'], SEEN)
            page.reload()
            ready()
            del state['dialogs'][:]
            state['accept'] = True
            out = r(f'x <- readLines("{foreign}/dati.csv", warn = FALSE)')
            assert f'Sito autorizzato fino al prossimo riavvio di R: {foreign}.' in out and SEEN == [], (
                out,
                SEEN,
            )
            out = r(f'x <- readLines("{foreign}/dati.csv", warn = FALSE); print(x)')
            assert '[1] "ricevuto"' in out and SEEN == ['/dati.csv'], (out, SEEN)
            report('sites on HTTPS: plain HTTP is never proposed, an HTTPS site opens only after consent')

            # 4. Clearing the cache removes its database.
            panel()
            page.locator('#library-cache-clear').click()
            idle()
            page.wait_for_timeout(1000)
            entries = """new Promise((resolve, reject) => { const open = indexedDB.open('/lab-r-library-v060'); open.onerror = () => reject(open.error);
              open.onsuccess = () => { const db = open.result, count = db.transaction('FILE_DATA').objectStore('FILE_DATA').count();
                count.onsuccess = () => { db.close(); resolve(count.result); }; count.onerror = () => reject(count.error); }; })"""
            assert page.evaluate(entries) == 0, page.evaluate(entries)
            page.reload()
            ready()
            out = r('print(tryCatch(minipkg::saluto(), error = function(e) "assente"))')
            assert '[1] "assente"' in out or 'not found' in out or 'non trovato' in out, out
            assert not state['errors'], state['errors']
            report('package cache cleared: its database holds no file and the package is gone after a reload')

            # 5. Links with a fragment or a query open the shell offline as well.
            page.evaluate('navigator.serviceWorker.ready')
            page.reload()
            ready()
            assert page.evaluate('Boolean(navigator.serviceWorker.controller)')
            context.set_offline(True)
            for link in ('#guida', '?utm_source=lab_geo'):
                page.goto('about:blank')  # a new document, not a jump inside the current one
                page.goto(app + 'r.html' + link, wait_until='domcontentloaded')
                expect(page.locator('#status')).to_contain_text('Motore R non disponibile', timeout=30000)
            context.set_offline(False)
            report('offline, links with a fragment or a query open the shell of the laboratory')

            # 6. A copy of the shell that is not the one of this release: the worker recognises it and takes the
            # file from the network, so the page has no need to load twice. The worker of an older release, which
            # does not look at its copies, is in tests/browser/upgrade.py.
            page.goto(app + 'r.html')
            ready()
            page.locator('#editor').fill('dato_conservato <- 1')
            expect(page.locator('#autosave')).to_have_text('Salvato nel browser', timeout=15000)
            page.evaluate("""async () => {
              const name = (await caches.keys()).find(key => key.startsWith('lab-r-shell-'));
              const cache = await caches.open(name);
              await cache.put(new URL('assets/bench/main.mjs', location.href).href,
                new Response('/* copia di una versione precedente */', {headers: {'Content-Type': 'text/javascript'}}));
            }""")
            page.goto(app + 'r.html?utm_source=lab_geo')
            ready()
            assert page.evaluate("sessionStorage.getItem('lab-r-recovery')") is None
            assert page.locator('#editor').input_value() == 'dato_conservato <- 1'
            page.evaluate('navigator.serviceWorker.ready')
            served = (SITE / 'assets/bench/main.mjs').read_text(encoding='utf-8')
            cached = page.evaluate(
                "caches.match(new URL('assets/bench/main.mjs', location.href).href).then(r => r.text())"
            )
            assert cached == served, cached[:80]
            assert not state['errors'], state['errors']
            report(
                'a copy of the shell that does not match the page is recognised and replaced, project kept'
            )
            print('Browser:', browser.version, flush=True)
            browser.close()
        for server in servers:
            server.shutdown()
            server.server_close()
    print('PASS: origine HTTPS dedicata, 6 verifiche con R reale')


if __name__ == '__main__':
    main()
