#!/usr/bin/env python3
"""Verifiche della versione da pubblicare.

python3 tools/check.py                        prove unitarie e integrità dei file
python3 tools/check.py --style                anche forma e regole del codice
python3 tools/check.py --browser              anche tutte le prove in Chromium con i motori veri (circa due ore)
python3 tools/check.py --browser offline ...  soltanto le prove indicate, dai nomi dei file di tests/browser
"""

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# In quest'ordine: prima quelle brevi, che trovano gli errori più comuni.
SUITES = [
    'bench_doubles',
    'bench_engine',
    'bench_projects',
    'bench_interface',
    'bench_saving',
    'bench_learning',
    'bench_rmd',
    'bench_attacks',
    'upgrade',
    'offline',
    'attacks',
    'laboratories',
    'navigation',
    'english',
    'lessons',
    'recordings',
]
STYLE = [
    ['npx', '--no-install', 'prettier', '--check', '.'],
    ['npx', '--no-install', 'eslint', '.'],
    ['ruff', 'check', '.'],
    ['ruff', 'format', '--check', '.'],
]


def run(command, env=None):
    print('VERIFICA:', ' '.join(map(str, command)), flush=True)
    subprocess.run(command, cwd=ROOT, env=env, check=True)


def needs(*tools):
    for tool in tools:
        if not shutil.which(tool):
            raise RuntimeError(f'Manca un programma necessario: {tool}. Vedi docs/sviluppo.md.')


def browser_environment():
    """The environment of the suites, with a Chromium that starts: a missing requirement is an error, not a skip."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as error:
        raise RuntimeError(
            'Installare tests/requirements.txt e Chromium prima delle prove nel browser.'
        ) from error
    needs('openssl', 'pdftotext')
    with sync_playwright() as playwright:
        chosen = os.environ.get('CHROMIUM')
        candidates = [chosen] if chosen else [playwright.chromium.executable_path, shutil.which('chromium')]
    for candidate in filter(None, candidates):
        try:
            probe = subprocess.run([candidate, '--version'], capture_output=True, timeout=15, check=True)
        except (OSError, subprocess.SubprocessError):
            continue
        print(probe.stdout.decode(errors='replace').strip(), flush=True)
        return {**os.environ, 'CHROMIUM': candidate}
    raise RuntimeError(
        'Chromium non disponibile: python3 -m playwright install chromium, oppure il percorso di un eseguibile in CHROMIUM.'
    )


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument('--style', action='store_true', help='anche forma e regole del codice')
    parser.add_argument(
        '--browser', nargs='*', choices=SUITES, metavar='PROVA', help='anche le prove in Chromium'
    )
    args = parser.parse_args()
    try:
        needs('node', 'npx')
        if not (ROOT / 'node_modules').is_dir():
            raise RuntimeError('Mancano gli strumenti di sviluppo: npm ci')
        if args.style:
            needs('ruff')
            for command in STYLE:
                run(command)
        tests = sorted(path.relative_to(ROOT).as_posix() for path in (ROOT / 'tests/unit').glob('*.test.mjs'))
        run(['node', '--test', *tests])
        run([sys.executable, 'tools/verify_release.py'])
        if args.browser is not None:
            env = browser_environment()
            for suite in args.browser or SUITES:
                run([sys.executable, f'tests/browser/{suite}.py'], env=env)
    except (RuntimeError, subprocess.CalledProcessError) as error:
        print('NON SUPERATA:', error, file=sys.stderr)
        return 1
    print(
        'SUPERATE le verifiche richieste.'
        + ('' if args.browser is not None else ' Prove nel browser: --browser.')
    )
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
