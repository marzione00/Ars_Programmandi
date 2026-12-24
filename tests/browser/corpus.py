"""Programs written by other people, followed one step at a time.

    python3 tests/browser/corpus.py python CARTELLA [--quanti 300] [--parte 0/2] [--esiti esiti.jsonl]

Takes the programs of a language from a folder, in an order that is always the same and mixes them, and runs each
one as usual and at slow motion with the engines of the site. It writes one line for each program and the totals.
The programs are data: they run inside the engines of the page, without access to the network or to the files.
The collections used for the report are public (Rosetta Code, The Algorithms) and are not part of the site.
"""

import argparse
import collections
import hashlib
import json
import os
import runpy
import shutil
from pathlib import Path

from playwright.sync_api import Error, sync_playwright
from served import ROOT, SITE

serve = runpy.run_path(str(ROOT / 'tests/browser/bench_engine.py'))['serve']
ENDINGS = {
    'python': ['.py'],
    'cpp': ['.cpp', '.cc', '.cxx'],
    'java': ['.java'],
    'r': ['.r', '.R'],
    'assembly': ['.asm', '.s', '.x86-64', '.x86'],
    'arm': ['.s', '.aarch64'],
}


def programs(folder, language, files):
    found = (
        [Path(line) for line in files.read_text().splitlines()]
        if files
        else sorted(
            Path(place) / name
            for place, _, names in os.walk(folder, followlinks=True)
            for name in names
            if Path(name).suffix in ENDINGS[language]
        )
    )
    for path in sorted(
        found,
        key=lambda p: hashlib.sha256(
            str(p.relative_to(folder) if folder in p.parents else p).encode()
        ).hexdigest(),
    ):
        code = path.read_text(encoding='utf-8', errors='replace')
        if 20 < len(code) < 40000:
            yield path, code.replace('\r\n', '\n')


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument('linguaggio', choices=ENDINGS)
    parser.add_argument('cartella', type=Path)
    parser.add_argument('--quanti', type=int, default=300)
    parser.add_argument(
        '--parte', default='0/1', help='una parte dell’elenco: 0/2 e 1/2 si dividono il lavoro'
    )
    parser.add_argument('--elenco', type=Path, help='file con i percorsi dei soli programmi da provare')
    parser.add_argument('--esiti', type=Path, help='file in cui scrivere gli esiti, uno per riga')
    args = parser.parse_args()
    part, parts = map(int, args.parte.split('/'))
    chosen = list(programs(args.cartella, args.linguaggio, args.elenco))[: args.quanti][part::parts]
    count, out = collections.Counter(), args.esiti.open('w') if args.esiti else None
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        page = None
        for path, code in chosen:
            try:
                if page is None:
                    page = browser.new_page()
                    page.set_default_timeout(0)
                    page.goto(url + 'lab.html?linguaggio=' + args.linguaggio)
                    page.evaluate(
                        "async id => { window.corpus = await import(new URL('tests/browser/pages/corpus.mjs', location.href).href); await corpus.prepare(id); }",
                        args.linguaggio,
                    )
                result = page.evaluate(
                    'program => corpus.probe(program)',
                    {'code': code, 'input': ''.join(f'{n}\n' for n in range(3, 23))},
                )
            except Error as error:
                result, page = {'kind': 'pagina interrotta', 'detail': str(error)[:300]}, None
            count[result['kind']] += 1
            line = {'program': str(path), **result}
            if out:
                out.write(json.dumps(line, ensure_ascii=False) + '\n')
                out.flush()
            elif result['kind'] != 'bene':
                print(
                    result['kind'],
                    '|',
                    path.name,
                    '|',
                    str(result.get('detail', ''))[:200].replace('\n', ' ⏎ '),
                    flush=True,
                )
        browser.close()
    print(args.linguaggio, dict(count.most_common()))


if __name__ == '__main__':
    main()
