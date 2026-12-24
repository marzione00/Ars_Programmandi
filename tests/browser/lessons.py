"""Every lesson of the laboratories, executed in Chromium with the real engines.

Examples must give the output written in the text, solutions must pass, wrong answers must be refused.
Arguments choose the languages, for example: python3 tests/browser/lessons.py cpp java
A second word after a colon restricts the lessons: python3 tests/browser/lessons.py python:03
The lessons are those in Italian and then those in English; en/ or it/ chooses: python3 tests/browser/lessons.py en/java
"""

import http.server
import os
import sys
import threading
from functools import partial

from playwright.sync_api import sync_playwright
from served import SITE, Served

LANGUAGES = ('r', 'python', 'cpp', 'java', 'assembly', 'arm')


class Quiet(Served):
    def log_message(self, *_):
        pass


def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(SITE)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    failed = False
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
        for choice in sys.argv[1:] or [
            tongue + language for tongue in ('it/', 'en/') for language in LANGUAGES
        ]:
            language, _, only = choice.partition(':')
            english, language = language.startswith('en/'), language.split('/')[-1]
            page = browser.new_page()
            page.goto(
                f'http://127.0.0.1:{server.server_port}/{"en/" if english else ""}lab.html?linguaggio={language}'
            )
            result = page.evaluate(
                "async ([id, only]) => (await import('/tests/browser/pages/programs.mjs')).verify(id, only)",
                [language, only],
            )
            count = result['count']
            for problem in result['problems']:
                print('PROBLEMA', choice, problem, flush=True)
            failed = failed or bool(result['problems']) or not count['lessons'] + count['themes']
            print(
                f'{"FAIL" if result["problems"] else "PASS"} {language}{" in inglese" if english else ""}: {count["lessons"]} lezioni e {count["themes"]} temi di esempi, {count["examples"]} programmi, '
                f'{count["exercises"]} soluzioni, {count["wrong"]} risposte da respingere',
                flush=True,
            )
            page.close()
        browser.close()
    server.shutdown()
    raise SystemExit(1 if failed else 0)


if __name__ == '__main__':
    main()
