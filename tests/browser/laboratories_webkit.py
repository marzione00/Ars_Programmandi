"""The laboratories of Python, C++, Java and assembly (x86 and ARM) in WebKitGTK, the engine family of Safari.

Optional, like tests/browser/bench_webkit.py, whose requirements and variables apply here too:

    WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 xvfb-run -a python3 tests/browser/laboratories_webkit.py

It runs in WebKit the same checks of the lessons as tests/browser/lessons.py (names of languages on the command
line restrict them) and, for each language, input from the keyboard and a program that never ends.
"""

import http.server
import json
import os
import sys
import threading
import time
from functools import partial

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
from served import SITE, Served

MINIBROWSER = os.environ.get('MINIBROWSER', '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser')
DRIVER = os.environ.get('WEBKIT_DRIVER', '/usr/bin/WebKitWebDriver')
LOOP = {
    'python': 'while True:\n    pass\n',
    'cpp': 'int main() { volatile int i = 0; while (true) i = i + 1; }\n',
    'java': 'public class Main {\n    public static void main(String[] args) { int i = 0; while (true) i++; }\n}\n',
    'assembly': 'section .text\nglobal _start\n_start:\n jmp _start\n',
    'arm': '.text\n.global _start\n_start:\n b _start\n',
}


class Quiet(Served):
    def log_message(self, *_):
        pass


def until(condition, what, seconds=120):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        value = condition()
        if value:
            return value
        time.sleep(0.1)
    raise AssertionError('Attesa scaduta: ' + what)


def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(SITE)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    options = Options()
    options.binary_location = MINIBROWSER
    options.add_argument('--automation')
    driver = webdriver.WebKitGTK(options=options, service=Service(DRIVER))
    driver.set_script_timeout(3600)
    failed = False
    try:
        for language in sys.argv[1:] or LOOP:
            driver.get(f'http://127.0.0.1:{server.server_port}/lab.html?linguaggio={language}')
            find = partial(driver.find_element, By.ID)
            status = lambda: find('status').text
            until(lambda: status().startswith('Pronto'), 'pagina pronta')
            if language not in ('assembly', 'arm'):  # the first program asks for a name
                find('run').click()
                until(lambda: find('answer').is_displayed(), 'richiesta del valore')
                find('answer-field').send_keys('Ada', Keys.ENTER)
                until(lambda: status().startswith('Programma terminato'), 'fine del programma')
                assert 'Ciao, Ada' in find('output').text, find('output').text
            driver.execute_script(
                "const e = document.getElementById('editor'); e.value = arguments[0]; e.dispatchEvent(new Event('input'));",
                LOOP[language],
            )
            find('run').click()
            until(lambda: status().startswith('In esecuzione'), 'programma senza fine')
            time.sleep(1)
            find('stop').click()
            until(lambda: 'fermato' in status(), 'arresto')
            result = driver.execute_async_script(
                """
              const [id, done] = arguments;
              import('/tests/browser/pages/programs.mjs').then(module => module.verify(id)).then(value => done(JSON.stringify(value)), error => done(JSON.stringify({problems: [String(error)], count: {}})));
            """,
                language,
            )
            result = json.loads(result)
            for problem in result['problems']:
                print('PROBLEMA', language, problem, flush=True)
            failed = failed or bool(result['problems'])
            print(
                'FAIL' if result['problems'] else 'PASS', language, 'in WebKit:', result['count'], flush=True
            )
        print('Browser: WebKitGTK', driver.capabilities.get('browserVersion'), flush=True)
    finally:
        driver.quit()
        server.shutdown()
    raise SystemExit(1 if failed else 0)


if __name__ == '__main__':
    main()
