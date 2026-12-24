#!/usr/bin/env python3
"""Verify files against a trusted SHA256SUMS; --refresh after reviewed changes.
This is not a signature and does not authenticate remote dependencies.
"""

import argparse
import base64
import hashlib
import re
import sys
from pathlib import Path

# Only what is published: site/ is the whole site.
ROOT = Path(__file__).resolve().parents[1] / 'site'
MANIFEST = ROOT / 'SHA256SUMS'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def included():
    return sorted(
        p
        for p in ROOT.rglob('*')
        if p.is_file()
        and p != MANIFEST
        and not any(part in ('.git', '__pycache__', '.pytest_cache') for part in p.relative_to(ROOT).parts)
        and p.suffix != '.pyc'
    )


def sri(path):
    return 'sha384-' + base64.b64encode(hashlib.sha384(path.read_bytes()).digest()).decode('ascii')


# Local scripts and style sheets of each page. Modules imported by others are covered by SHA256SUMS only.
PAGES = {
    'index.html': (
        'assets/guard.js',
        'assets/recover.js',
        'assets/theme.js',
        'assets/entry.js',
        'assets/background.js',
        'assets/fonts.css',
        'assets/theme.css',
        'assets/entry.css',
        'assets/signature.css',
        'assets/entry.mjs',
    ),
    'crediti.html': (
        'assets/guard.js',
        'assets/recover.js',
        'assets/theme.js',
        'assets/background.js',
        'assets/fonts.css',
        'assets/theme.css',
        'assets/entry.css',
        'assets/signature.css',
    ),
    'r.html': (
        'assets/guard.js',
        'assets/recover.js',
        'assets/fonts.css',
        'assets/workbench.css',
        'assets/lab/trace.css',
        'assets/workspace.css',
        'assets/signature.css',
        'assets/app.mjs',
    ),
    'lab.html': (
        'assets/guard.js',
        'assets/recover.js',
        'assets/theme.js',
        'assets/fonts.css',
        'assets/theme.css',
        'assets/lab/lab.css',
        'assets/lab/study.css',
        'assets/lab/trace.css',
        'assets/signature.css',
        'assets/lab/app.mjs',
    ),
}


# The English pages are written by tools/english_pages.mjs and use the same files, one folder up.
ENGLISH = {
    'index.html': 'en/index.html',
    'crediti.html': 'en/credits.html',
    'r.html': 'en/r.html',
    'lab.html': 'en/lab.html',
}


def pages():
    for page, sources in PAGES.items():
        yield page, '', sources
        yield ENGLISH[page], '../', sources


def update_sri():
    for page, up, sources in pages():
        p = ROOT / page
        h = p.read_text(encoding='utf-8')
        for src in sources:
            tag, attr = ('link', 'href') if src.endswith('.css') else ('script', 'src')

            def replace(m):
                return (
                    re.sub(r'\s+integrity="[^"]*"', '', m.group(0))[:-1]
                    + ' integrity="'
                    + sri(ROOT / src)
                    + '">'
                )

            h, n = re.subn(rf'<{tag}\b[^>]*\b{attr}="{re.escape(up + src)}"[^>]*>', replace, h)
            assert n == 1, (page, src)
        p.write_text(h, encoding='utf-8')


# The files that the service worker keeps carry their hash inside sw.js: other pages of the same origin can
# write in the caches of the browser, and a copy that has been changed must not be served.
def kept():
    worker = (ROOT / 'sw.js').read_text(encoding='utf-8')
    shell = re.search(r'const paths = \[(.*?)\];', worker, re.S).group(1)
    names = {name for name in re.findall(r"'([^']+)'", shell) if name != './'}
    names |= {
        p.relative_to(ROOT).as_posix()
        for p in included()
        if re.match(
            r'(?:lab\.html$|en/|assets/(?:lab|en)/|vendor/(?:clang|java|pyodide)/)',
            p.relative_to(ROOT).as_posix(),
        )
        and p.suffix != '.md'
        or p.match('assets/en/lessons/**/*.md')
        or p.match('assets/en/examples/**/*.md')
        or p.match('assets/lab/lessons/**/*.md')
        or p.match('assets/lab/examples/**/*.md')
    }
    return {
        name: base64.b64encode(hashlib.sha256((ROOT / name).read_bytes()).digest()).decode('ascii')
        for name in sorted(names)
    }


def sums_text():
    return 'const sums = {\n' + ''.join(f"  '{name}': '{value}',\n" for name, value in kept().items()) + '};'


SUMS = re.compile(r'const sums = \{\n.*?\};', re.S)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--refresh', action='store_true')
    args = parser.parse_args()
    if args.refresh:
        update_sri()
        worker = ROOT / 'sw.js'
        text = worker.read_text(encoding='utf-8')
        assert len(SUMS.findall(text)) == 1
        worker.write_text(SUMS.sub(lambda _: sums_text(), text), encoding='utf-8')
        MANIFEST.write_text(
            ''.join(f'{sha(p)}  {p.relative_to(ROOT).as_posix()}\n' for p in included()), encoding='utf-8'
        )
    expected = {}
    for line in MANIFEST.read_text(encoding='utf-8').splitlines():
        m = re.fullmatch(r'([a-f0-9]{64})  (.+)', line)
        if not m or m[2] in expected:
            raise SystemExit('Manifesto non valido')
        expected[m[2]] = m[1]
    actual = {p.relative_to(ROOT).as_posix(): sha(p) for p in included()}
    if actual != expected:
        for k in sorted(actual.keys() | expected.keys()):
            if actual.get(k) != expected.get(k):
                print('DIFFERENZA:', k, file=sys.stderr)
        return 1
    if sums_text() not in (ROOT / 'sw.js').read_text(encoding='utf-8'):
        print('Impronte di sw.js non aggiornate', file=sys.stderr)
        return 1
    for page, up, sources in pages():
        html = (ROOT / page).read_text(encoding='utf-8')
        for src in sources:
            if f'integrity="{sri(ROOT / src)}"' not in html:
                print('SRI non coerente:', page, src, file=sys.stderr)
                return 1
        # Every local script and style sheet of the page must be in the list above.
        found = set(re.findall(r'<script\b[^>]*\bsrc="([^"]+)"', html)) | set(
            re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
        )
        if found != {up + src for src in sources}:
            print(
                'Risorse non controllate:',
                page,
                sorted(found ^ {up + src for src in sources}),
                file=sys.stderr,
            )
            return 1
    print(
        f'PASS: SHA-256 di {len(actual)} file e SRI di {2 * sum(map(len, PAGES.values()))} risorse locali coerenti'
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
