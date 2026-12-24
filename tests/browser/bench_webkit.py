"""The scenarios of tests/browser/bench_attacks.py in WebKitGTK, the engine family of Safari (real R).

Optional: tools/check.py does not run it. It needs the WebKitGTK driver, a display and Selenium, for
instance on Debian or Ubuntu:

    apt-get install webkit2gtk-driver xvfb && pip install selenium
    WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 xvfb-run -a python3 tests/browser/bench_webkit.py

(the variable is needed only where WebKit cannot start its own sandbox, as in a container run by root).
MINIBROWSER and WEBKIT_DRIVER select the executables. ARS_ROOT can point to an extracted ZIP.
Scenario names can follow on the command line.

The scenarios are written for Playwright. This file gives them the few calls they use (locator,
evaluate, reload, expect) on top of WebDriver, so the same checks run unchanged. WebDriver does not
expose console messages: the checks on console errors are vacuous here.
"""

import functools
import http.server
import importlib.util
import os
import sys
import threading
import time
from pathlib import Path

from selenium import webdriver
from selenium.common.exceptions import NoAlertPresentException, UnexpectedAlertPresentException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
from served import SITE

HERE = Path(__file__).resolve().parent
MINIBROWSER = os.environ.get('MINIBROWSER', '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser')
DRIVER = os.environ.get('WEBKIT_DRIVER', '/usr/bin/WebKitWebDriver')


class Page:
    def __init__(self, driver, state):
        self.driver, self.state = driver, state

    def alerts(self):
        """Answer an open confirm() as the scenario asked, and record its text."""
        try:
            alert = self.driver.switch_to.alert
        except NoAlertPresentException:
            return
        self.state['dialogs'].append(alert.text)
        if self.state['accept']:
            alert.accept()
        else:
            alert.dismiss()

    def script(self, body, *args, asynchronous=False):
        run = self.driver.execute_async_script if asynchronous else self.driver.execute_script
        for _ in range(200):
            self.alerts()
            try:
                return run(body, *args)
            except UnexpectedAlertPresentException:
                continue
        raise AssertionError('a dialog keeps opening')

    def locator(self, selector):
        return Locator(self, selector)

    def evaluate(self, expression):
        # Scripts sent through WebDriver have no base address for a relative import.
        expression = expression.replace(
            "import('./vendor/webr/webr.mjs')", "import(new URL('vendor/webr/webr.mjs', location.href).href)"
        )
        result = self.script(
            'const done = arguments[arguments.length - 1];'
            'try { const value = (' + expression + ');'
            ' Promise.resolve(typeof value === "function" ? value() : value)'
            '.then(v => done({value: v === undefined ? null : v}), e => done({error: String(e && e.stack || e)})); }'
            'catch (e) { done({error: String(e && e.stack || e)}); }',
            asynchronous=True,
        )
        if 'error' in result:
            raise AssertionError('evaluate: ' + result['error'])
        return result['value']

    def ready(self, timeout=240):
        # WebDriver returns from a navigation before the application has taken control of its buttons.
        end = time.time() + timeout
        while time.time() < end:
            if self.script(
                "const s = document.getElementById('status'), b = document.getElementById('run-all');"
                'return !!s && !!b && !b.disabled && /pronta/i.test(s.textContent)'
            ):
                return
            time.sleep(0.5)
        raise AssertionError(
            'R not ready: ' + str(self.script("return document.getElementById('status')?.textContent"))
        )

    def reload(self):
        self.driver.refresh()
        self.ready()


class Locator:
    def __init__(self, page, selector):
        self.page, self.selector = page, selector

    def click(self):
        self.page.script('document.querySelector(arguments[0]).click()', self.selector)

    def fill(self, text):
        self.page.script(
            'const e = document.querySelector(arguments[0]); e.focus(); e.value = arguments[1];'
            'e.dispatchEvent(new Event("input", {bubbles: true}));',
            self.selector,
            text,
        )

    def press(self, key):
        assert key == 'Enter', key
        for _ in range(50):
            self.page.alerts()
            try:
                self.page.driver.find_element(By.CSS_SELECTOR, self.selector).send_keys(Keys.ENTER)
                return
            except UnexpectedAlertPresentException:
                continue

    def inner_text(self):
        return self.page.script('return document.querySelector(arguments[0]).innerText', self.selector)


class Expect:
    def __init__(self, locator):
        self.locator = locator

    def wait(self, test, timeout, what):
        end = time.time() + timeout / 1000
        while time.time() < end:
            if test():
                return
            time.sleep(0.15)
        raise AssertionError(what + ' ' + self.locator.selector)

    def to_be_enabled(self, timeout=30000):
        script = 'const e = document.querySelector(arguments[0]); return !!e && !e.disabled'
        self.wait(lambda: self.locator.page.script(script, self.locator.selector), timeout, 'not enabled:')

    def to_contain_text(self, text, timeout=15000):
        self.wait(lambda: text in self.locator.inner_text(), timeout, 'missing text %r in' % text)


def main():
    spec = importlib.util.spec_from_file_location('bench_attacks', HERE / 'bench_attacks.py')
    suite = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(suite)
    suite.expect = Expect
    servers = [
        http.server.ThreadingHTTPServer(
            ('127.0.0.1', 0), functools.partial(suite.Quiet, directory=str(SITE))
        ),
        http.server.ThreadingHTTPServer(('127.0.0.1', 0), suite.Foreign),
    ]
    for server in servers:
        threading.Thread(target=server.serve_forever, daemon=True).start()
    app, foreign = ['http://127.0.0.1:%d' % server.server_address[1] for server in servers]
    app += '/'
    names = sys.argv[1:] or ['attacks', 'endurance', 'consent', 'packages', 'libraries', 'engine_interface']
    engine, failed = '', []
    for name in names:
        options = Options()
        options.binary_location = MINIBROWSER
        options.add_argument('--automation')
        options.set_capability('unhandledPromptBehavior', 'ignore')
        driver = webdriver.WebKitGTK(options=options, service=Service(DRIVER))
        driver.set_script_timeout(240)
        state = {'errors': [], 'dialogs': [], 'accept': False, 'unlisted': []}
        page = Page(driver, state)
        try:
            driver.get(app + 'r.html')
            page.ready()
            engine = driver.execute_script('return navigator.userAgent')
            getattr(suite, name)(page, state, app, foreign)
        except Exception as error:
            failed.append(name)
            print('FAIL %s: %s\nSEEN: %s' % (name, str(error)[:1500], suite.SEEN[:5]), flush=True)
        finally:
            driver.quit()
    for server in servers:
        server.shutdown()
        server.server_close()
    print('Engine:', engine)
    if failed:
        sys.exit('FAIL: ' + ', '.join(failed))
    print('PASS: confinamento del motore R in WebKitGTK, %d scenari con R reale' % len(names))


if __name__ == '__main__':
    main()
