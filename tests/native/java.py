"""The exceptions of the Java laboratory against the real Java.

    python3 tests/native/java.py [PRIMO ULTIMO] [--metodi 40] [--attese]

Writes programs at random, with try, catch, finally, synchronized, loops and early returns one inside the other,
runs them with the command `java` of this computer and in the laboratory, as usual and one step at a time, and
compares what they print. --attese adds methods that wait, which TeaVM translates in another way. It needs a JDK.
"""

import argparse
import os
import random
import re
import runpy
import shutil
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from served import ROOT, SITE

serve = runpy.run_path(str(ROOT / 'tests/browser/bench_engine.py'))['serve']
KINDS = ['A', 'B', 'C']  # C extends B
FRAME = """public class Main {
static int k = 0; static final Object o = new Object(); static StringBuilder w = new StringBuilder();
static void p(int n) { w.append(n).append(' '); }
static void q(RuntimeException e) { w.append(e.getClass().getSimpleName()).append(e.getMessage()).append(' '); }
static boolean t(int n) { k = k * 31 + 7 & 0xffff; return k % n == 0; }
static void m(int n) { if (t(n)) { if (k % 3 == 0) throw new A("m" + k); if (k % 3 == 1) throw new B("m" + k); throw new C("m" + k); } }
static void aspetta() { try { Thread.sleep(0); } catch (InterruptedException e) { } }
METODI
static int f(int n) { switch (n) { CASI } return 0; }
public static void main(String[] a) { for (int n = 0; n < QUANTI; n++) for (int j = 0; j < 12; j++) { k = n * 131 + j * 977 + 5; w.setLength(0); int y = -1; try { y = f(n); } catch (RuntimeException e) { q(e); w.append("fuori "); } System.out.println(n + "." + j + " " + w + y); } } }
class A extends RuntimeException { A(String s) { super(s); } } class B extends RuntimeException { B(String s) { super(s); } } class C extends B { C(String s) { super(s); } }
"""
PAGE = """async ([code, how]) => {
  let text = ''; const request = {files: [['Main.java', new TextEncoder().encode(code)]], entry: 'Main.java', input: '', closed: true};
  const {status, messages = '', refused = '', recording} = await engine[how](request, {output: (stream, part) => { text += part; }});
  const last = recording?.steps?.at(-1)?.stack.map(([, frame]) => recording.frames[frame][0]).join(' ') ?? '';
  return {status, text, messages: messages + refused, followed: Boolean(recording?.before), last};
}"""


class Writer:
    def __init__(self, seed, waits):
        self.random, self.waits, self.count = random.Random(seed), waits, 0

    def number(self):
        self.count += 1
        return self.count

    def say(self):
        return f'p({self.number()});'

    def chance(self):
        return f't({self.random.randint(2, 5)})'

    def statement(self, depth, loop):
        pick, x = self.random.random(), self.random.random()
        if depth <= 0 or pick < 0.3:
            if x < 0.35:
                return self.say()
            if x < 0.6:
                return f'm({self.random.randint(2, 4)});'
            if x < 0.75:
                return f'if({self.chance()})throw new {self.random.choice(KINDS)}("{self.count}");'
            if x < 0.82:
                return f'if({self.chance()})return x+1;'
            if x < 0.9 and loop:
                return f'if({self.chance()}){self.random.choice(["break", "continue"])};'
            return 'aspetta();' if self.waits and x < 0.96 else f'x+={self.random.randint(1, 9)};'
        if pick < 0.72:
            return self.attempt(depth, loop)
        if pick < 0.82:
            name = f'i{self.number()}'
            return f'for(int {name}=0;{name}<2;{name}++)' + self.block(depth - 1, True)
        if pick < 0.9:
            return 'synchronized(o)' + self.block(depth - 1, loop)
        return (
            f'if({self.chance()})'
            + self.block(depth - 1, loop)
            + ('else' + self.block(depth - 1, loop) if x < 0.5 else '')
        )

    def attempt(self, depth, loop):
        name, form, text = f'e{self.number()}', self.random.random(), 'try' + self.block(depth - 1, loop)
        if form < 0.75:
            kinds = sorted(
                self.random.sample(['A', 'C', 'B', 'RuntimeException'], self.random.randint(1, 2)),
                key=['A', 'C', 'B', 'RuntimeException'].index,
            )
            for i, kind in enumerate(kinds):
                again = self.random.random()
                text += f'catch({kind} {name}{i}){{q({name}{i});'
                text += (
                    f'throw {name}{i};}}'
                    if again > 0.85
                    else (f'if({self.chance()})throw {name}{i};' if again < 0.4 else '')
                    + self.body(depth - 1, loop)
                    + '}'
                )
        if form >= 0.45:
            text += (
                'finally{'
                + self.say()
                + (f'x+=2;m({self.random.randint(3, 5)});' if self.random.random() < 0.3 else '')
                + '}'
            )
        return text

    def body(self, depth, loop):
        return ''.join(self.statement(depth, loop) for _ in range(self.random.randint(1, 3)))

    def block(self, depth, loop):
        return '{' + self.body(depth, loop) + '}'

    # A try that never ends by itself: each of its parts throws or returns.
    def endless(self, depth):
        def end():
            if depth > 0 and self.random.random() < 0.5:
                return self.endless(depth - 1)
            before = self.body(1, False) if self.random.random() < 0.6 else ''
            return before + (
                f'throw new {self.random.choice(KINDS)}("{self.count}");'
                if self.random.random() < 0.7
                else 'return x*3;'
            )

        name, form = f'z{self.number()}', self.random.random()
        text = 'try{' + end() + '}'
        if form < 0.8:
            text += (
                f'catch({self.random.choice(["A", "B", "RuntimeException"])} {name}){{q({name});'
                + (f'throw {name};' if self.random.random() < 0.5 else end())
                + '}'
            )
        return text + ('finally{' + self.say() + '}' if form > 0.4 else '')

    def method(self, i):
        if self.random.random() < 0.5:
            return f'static int f{i}(int x){{' + self.body(3, False) + 'return x;}'
        return (
            f'static int f{i}(int x){{'
            + (self.body(1, False) if self.random.random() < 0.5 else '')
            + self.endless(2)
            + 'return x;}'
        )


def program(seed, count, waits, folder):
    """The text of a program and what the real Java prints. The methods that javac refuses become simpler."""
    writer = Writer(seed, waits)
    methods = [writer.method(i) for i in range(count)]
    for _ in range(8):
        cases = ' '.join(f'case {i}: return f{i}(k % 7);' for i in range(count))
        text = (
            FRAME.replace('METODI', '\n'.join(methods)).replace('CASI', cases).replace('QUANTI', str(count))
        )
        (folder / 'Main.java').write_text(text)
        real = subprocess.run(['java', 'Main.java'], cwd=folder, capture_output=True, text=True)
        wrong = {int(line) - 8 for line in re.findall(r'Main\.java:(\d+): error', real.stderr)}
        if not wrong:
            return text, real.stdout
        for i in wrong:
            methods[i] = (
                methods[i][: -len('return x;}')] + '}'
                if methods[i].endswith('return x;}')
                else f'static int f{i}(int x){{return x;}}'
            )
    raise SystemExit(real.stderr[:2000])


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument('semi', nargs='*', type=int, default=[1, 6])
    parser.add_argument('--metodi', type=int, default=40)
    parser.add_argument('--attese', action='store_true')
    args = parser.parse_args()
    wrong = runs = 0
    with tempfile.TemporaryDirectory() as temp, serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        page = browser.new_page()
        page.set_default_timeout(0)
        page.goto(url + 'lab.html?linguaggio=java')
        page.evaluate(
            "async () => { const {loadLanguage} = await import(new URL('assets/lab/languages/index.mjs', location.href).href); window.engine = (await loadLanguage('java')).engine(); await engine.start({progress() {}}); }"
        )
        for seed in range(*args.semi):
            code, real = program(seed, args.metodi, args.attese, Path(temp))
            for how in ('run', 'trace'):
                made, runs = page.evaluate(PAGE, [code, how]), runs + 1
                full = made['status'] != 'oltre'
                same = made['text'] == real if full else real.startswith(made['text'])
                stack = how == 'run' or made['followed'] and (not full or made['last'].endswith('main()'))
                if made['status'] not in ('ok', 'oltre') or not same or not stack:
                    wrong += 1
                    lines = [
                        pair for pair in zip(real.split('\n'), made['text'].split('\n')) if pair[0] != pair[1]
                    ][:3]
                    print(
                        f'seme {seed}, {how}: {made["status"]}, stack {made["last"]!r}, {made["messages"][:400]}',
                        *lines,
                        sep='\n    ',
                    )
        browser.close()
    print(f'{runs - wrong} uguali, {wrong} diversi')
    raise SystemExit(bool(wrong))


if __name__ == '__main__':
    main()
