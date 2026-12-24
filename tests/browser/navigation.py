"""What a student does while moving around the laboratories of Python, C++, Java and assembly, x86 and ARM.

Each check comes from a problem found by using the published site: work that was lost, correct programs with
a wrong result, exercises judged wrongly, explanations about the wrong line, controls out of reach.
Arguments choose the groups, for example: python3 tests/browser/navigation.py java work
"""

import os
import re
import runpy
import shutil
import sys
import time

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

common = runpy.run_path(str(ROOT / 'tests/browser/laboratories.py'))
Lab, serve, report, NAMES = (common[name] for name in ('Lab', 'serve', 'report', 'NAMES'))
FILES = {
    'python': 'programma.py',
    'cpp': 'main.cpp',
    'java': 'Main.java',
    'assembly': 'programma.asm',
    'arm': 'programma.s',
}


class Student(Lab):
    def new_file(self, name, text=''):
        self.answer = name
        self.ui('#tab-files').click()
        self.button('Nuovo file').click()
        if text:
            self.write(text)

    def tab(self, name):
        self.ui('.file-tab').get_by_role('button', name=name, exact=True).click()

    def current(self):
        return self.ui('.file-tab[aria-current=true] button').first.inner_text()

    def value(self):
        return self.ui('#editor').input_value()

    def answers(self, code, *values, wait=90000):
        """Runs a program that asks for values. Returns the output and what was on the screen at each question."""
        self.write(code)
        self.ui('#run').click()
        seen = []
        for value in values:
            expect(self.ui('#answer')).to_be_visible(timeout=wait)
            seen.append(self.ui('#output').inner_text())
            self.ui('#answer-field').fill(value)
            self.ui('#answer-field').press('Enter')
            self.page.wait_for_timeout(100)
        return self.ended(), seen

    def lessons(self, number):
        self.ui('#tab-path').click()
        if self.button('← Percorso').count():
            self.button('← Percorso').click()
        self.ui('.card').nth(number - 1).click()

    def check(self, lesson, title, code):
        """The verdict on an exercise, with the text of the message."""
        self.lessons(lesson)
        exercise = self.page.locator('.exercise').filter(
            has=self.page.get_by_role('heading', name=title, exact=True)
        )
        exercise.get_by_role('button', name='Apri nell’editor').click()
        self.write(code)
        exercise.get_by_role('button', name='Verifica', exact=True).click()
        verdict = exercise.locator('.check-result')
        expect(verdict.locator('.passed, .failed')).to_have_count(1, timeout=90000)
        return verdict.locator('.passed').count() == 1, verdict.inner_text()

    def explained(self, code, title, line=0, where=''):
        self.run(code)
        note = self.ui('#notes').inner_text()
        assert title in note, (title, note, self.ui('#output').inner_text()[-600:])
        if line:
            assert self.button(f'Vai alla riga {line}{where}', exact=True).count() == 1, (line, note)


def work(context, url):
    for language, file in FILES.items():
        lab = Student(context, url).open(language)
        lab.write('il mio lavoro')
        lab.lessons(2)
        for number in (0, 1):
            lab.button('Prova nell’editor').nth(number).click()
        lab.tab(file)
        assert lab.value() == 'il mio lavoro', (language, lab.value()[:80])
        assert not lab.dialogs, lab.dialogs
        lab.page.close()

    lab = Student(context, url).open('python')
    program = 'import os\nos.remove("dati.txt")\n'
    lab.write(program)
    lab.new_file('dati.txt', 'uno due tre')
    lab.tab('programma.py')
    lab.run()
    lab.tab('programma.py')
    assert lab.value() == program and 'dati.txt' not in lab.ui('#file-list').inner_text()
    # The file on the screen is deleted, or written, by a program: the editor shows what is there now.
    lab.new_file('dati.txt', 'uno due tre')
    for command, shown in (
        ('open("dati.txt", "w").write("nuovo")', ('dati.txt', 'nuovo')),
        ('import os; os.remove("dati.txt")', ('programma.py', program)),
    ):
        lab.ui('#console-field').fill(command)
        lab.ui('#console-field').press('Enter')
        expect(lab.ui('#console')).to_be_visible(timeout=60000)
        assert (lab.current(), lab.value()) == shown, (lab.current(), lab.value())
    lab.new_file('./programma.py')
    expect(lab.ui('#status')).to_contain_text('Esiste già')
    assert lab.value() == program
    # The page is closed right after the last key.
    for wait in (0, 200):
        lab.write(f'print("scritto {wait}")\n')
        lab.page.wait_for_timeout(wait)
        lab.page.reload()
        expect(lab.ui('#status')).to_contain_text('Pronto')
        assert lab.value() == f'print("scritto {wait}")\n', (wait, lab.value())
    lab.saved()

    # Two tabs: when the first closes the second goes on saving, or asks which copy to keep.
    second = Student(context, url)
    second.page.goto(url + 'lab.html?linguaggio=python')
    expect(second.ui('#elsewhere')).to_be_visible(timeout=15000)
    lab.page.close()
    expect(second.ui('#elsewhere')).to_be_hidden(timeout=15000)
    second.write('print("dalla seconda")\n')
    second.saved()
    third = Student(context, url)
    third.page.goto(url + 'lab.html?linguaggio=python')
    expect(third.ui('#elsewhere')).to_be_visible(timeout=15000)
    second.write('print("modificata dopo")\n')
    second.saved()
    second.page.close()
    expect(third.ui('#keep-here')).to_be_visible(timeout=15000)
    third.button('Apri l’ultima copia salvata').click()
    expect(third.ui('#editor')).to_have_value('print("modificata dopo")\n', timeout=15000)
    assert not third.errors, third.errors
    third.page.close()
    report('work: examples, programs, names, a quick reload and two tabs never replace what was written')


def running(context, url):
    lab = Student(context, url)
    ui, page = lab.ui, lab.page
    lab.open('python')
    # Stop while the engine is still getting ready; then the program that was open when Run was pressed.
    lab.write('print("uno")\n')
    ui('#run').click()
    ui('#stop').click()
    lab.ended()
    assert 'Programma fermato.' in ui('#output').inner_text()
    page.wait_for_timeout(1500)
    assert 'uno' not in ui('#output').inner_text()
    lab.new_file('due.py', 'print("due")\n')
    lab.tab('programma.py')
    ui('#run').click()
    lab.tab('due.py')
    assert lab.ended().startswith('uno'), ui('#output').inner_text()
    # The values of an example stay with it.
    lab.tab('programma.py')
    lab.lessons(2)
    page.locator('.example').filter(has_text='input(').get_by_role('button').first.click()
    ui('#tab-input').click()
    assert ui('#input-field').input_value()
    lab.tab('programma.py')
    assert ui('#input-field').input_value() == ''
    # Long output: the end and the explanation are on the screen; the button finds the file of the error.
    lab.run('import due\nfor i in range(300):\n    print("riga", i)\nprint(1 / 0)\n')
    page.wait_for_timeout(200)
    panel, note = ui('#panel-output').bounding_box(), ui('.explanation').bounding_box()
    assert note['y'] + note['height'] <= panel['y'] + panel['height'] + 2, (panel, note)
    lab.tab('due.py')
    lab.button('Vai alla riga 4', exact=True).click()
    assert lab.current() == 'programma.py'
    # An exercise opens with a clean result, and its new files stay in its folder.
    lab.lessons(1)
    lab.button('Apri nell’editor').first.click()
    assert ui('#output').inner_text() == '' and ui('#notes').is_hidden()
    lab.new_file('aiuto.py', 'x = 1\n')
    expect(ui('#check')).to_be_visible()
    expect(ui('.file-tab[aria-current=true]')).to_contain_text('aiuto.py')
    # Lines written in turn to the output and to the errors, and a block moved with Tab, do not stop the page.
    lab.tab('programma.py')
    start = time.time()
    lab.run('import sys\nfor i in range(1500):\n    print("a")\n    print("b", file=sys.stderr)\n')
    assert time.time() - start < 6, time.time() - start
    ui('#editor').fill('x = 1\n' * 300)
    ui('#editor').press('Control+a')
    start = time.time()
    ui('#editor').press('Tab')
    assert lab.value().startswith('    x = 1\n    x = 1') and time.time() - start < 2, time.time() - start
    ui('#editor').press('Control+z')
    assert ui('#editor').evaluate('e => [e.spellcheck, e.getAttribute("autocorrect")].join()') == 'false,off'
    # The keyboard comes back to the button that was used.
    lab.write('print(1)\n')
    ui('#run').focus()
    page.keyboard.press('Enter')
    lab.ended()
    page.wait_for_timeout(100)
    assert page.evaluate('document.activeElement.id') == 'run'
    assert not lab.errors and not lab.outside, (lab.errors, lab.outside)
    page.close()
    report('running: the program chosen, its values and its file; output followed, page never blocked')


def python(context, url):
    lab = Student(context, url).open('python')
    text, _ = lab.answers('import random\nx = random.random()\nprint(x)\ninput()\nprint(x)\n', '1')
    assert len(set(re.findall(r'0\.\d+', text))) == 1, text
    text, seen = lab.answers(
        'while True:\n    try:\n        n = int(input("Numero: "))\n        break\n    except:\n        print("riprova")\nprint(2 * n)\n',
        'x',
        '4',
    )
    assert (
        seen == ['Numero: ', 'Numero: x\nriprova\nNumero: '] and text == 'Numero: x\nriprova\nNumero: 4\n8\n'
    ), (seen, text)
    text, _ = lab.answers(
        'import os\nos.mkdir("cartella")\ntry:\n    n = input("n? ")\nfinally:\n    print("fine")\nprint(n)\n',
        '3',
    )
    assert text == 'n? 3\nfine\n3\n', text
    lab.run(
        'class D:\n    def __init__(self):\n        self.d = {}\n    def __getattr__(self, name):\n        return self.__dict__["d"][name]\nx = D()\nprint("ok")\n'
    )
    expect(lab.ui('#status')).to_contain_text('Programma terminato')
    lab.ui('#console-field').fill('v = []')
    lab.ui('#console-field').press('Enter')
    expect(lab.ui('#console')).to_be_visible()
    lab.ui('#console-field').fill('for i in range(3): v.append(input())')
    lab.ui('#console-field').press('Enter')
    for value in 'abc':
        expect(lab.ui('#answer')).to_be_visible()
        lab.ui('#answer-field').fill(value)
        lab.ui('#answer-field').press('Enter')
        lab.page.wait_for_timeout(100)
    expect(lab.ui('#console')).to_be_visible()
    lab.ui('#console-field').fill('v')
    lab.ui('#console-field').press('Enter')
    expect(lab.ui('#output')).to_contain_text("['a', 'b', 'c']")
    lab.ui('#console-field').fill('import time; time.sleep(.4)')
    lab.ui('#console-field').press('Enter')
    lab.ui('#editor').focus()
    lab.page.wait_for_timeout(900)
    assert lab.page.evaluate('document.activeElement.id') == 'editor'
    lab.run(
        'import io, sys\nsys.stdout = io.StringIO()\nprint("nascosto")\nf = open("dati.txt", "w")\nf.write("ciao")\n'
    )
    assert lab.run('print("mi vedi?", open("dati.txt").read())\n').startswith('mi vedi? ciao')
    assert lab.run('import math, numpy\nprint(numpy.arange(3))\n').startswith('[0 1 2]')
    lab.new_file('modulo.py', 'x = 1\ndef f()\n    return 1\n')
    lab.tab('programma.py')
    lab.explained('import modulo\n', 'Mancano i due punti', 2, ' di modulo.py')
    lab.explained('try:\n    1 / 0\nexcept ZeroDivisionError:\n    pass\n[1][4]\n', 'Indice fuori', 5)
    assert not lab.errors, lab.errors
    # The interpreter stops for good: the next run has a new one.
    lab.explained(
        'class S:\n    def __str__(self):\n        return f"{self}"\nprint(S())\n', 'Ricorsione senza fine'
    )
    assert lab.run('print("dopo")\n').startswith('dopo')
    for lesson, title, code, passed in (
        (1, 'Ore e minuti', 'print(f"{137 // 60} ore e {137 % 60} minuti")\n', True),
        (1, 'Ore e minuti', 'a = 137 // 60\nb = 137 % 60\nprint("2 ore e 17 minuti")\n', False),
        (1, 'Il primo messaggio', 'print("Risultato:")\nprint("5535")\n', False),
        (
            6,
            'Numeri primi',
            'def primo(n):\n    return n > 1 and all(n % d or n == d for d in (2, 3, 5, 7))\n',
            False,
        ),
        (
            6,
            'Numeri primi',
            'def primo(n):\n    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))\n',
            True,
        ),
    ):
        assert lab.check(lesson, title, code)[0] is passed, (title, code)
    assert (
        'altro testo'
        in lab.check(
            2,
            'Perimetro e area',
            'b = float(input("Base? "))\nh = float(input("Altezza? "))\nprint(f"Perimetro: {2 * (b + h):.2f}")\nprint(f"Area: {b * h:.2f}")\n',
        )[1]
    )
    lab.page.close()
    report('Python: input repeats nothing, a program leaves no trace in the next, exercises judged fairly')


def cpp(context, url):
    lab = Student(context, url).open('cpp')
    top = '#include <iostream>\n#include <string>\n'
    text, seen = lab.answers(
        top
        + 'struct S { ~S() { std::cout << "distrutto\\n"; } };\nint main() {\n    S s; int x = 0;\n    std::cout << "valore? ";\n    try { std::cin >> x; } catch (...) { std::cout << "preso\\n"; }\n    std::cout << x << "\\n";\n}\n',
        '5',
    )
    assert seen == ['valore? '] and text == 'valore? 5\n5\ndistrutto\n', (seen, text)
    text, seen = lab.answers(
        '#include <cstdio>\nint main() {\n    int n;\n    printf("Anni? ");\n    scanf("%d", &n);\n    printf("%d\\n", n + 1);\n}\n',
        '5',
    )
    assert seen == ['Anni? '] and text == 'Anni? 5\n6\n', (seen, text)
    assert 'distrutto' not in lab.run(
        top
        + '#include <cstdlib>\nstruct S { ~S() { std::cout << "distrutto\\n"; } };\nint main() { S s; std::exit(2); }\n'
    )
    start = time.time()
    assert lab.run('#include <print>\nint main() { std::println("{}", 42); }\n').startswith('42')
    assert time.time() - start < 40, time.time() - start  # it took more than a minute
    lab.explained(top + 'int Main() {\n    return 0;\n}\n', 'Manca main')
    lab.explained(
        top + 'int main() {\n    int b = 0;\n    int inutile;\n    std::cout << 5 / b;\n}\n',
        'Divisione per zero',
        6,
    )
    lab.explained(top + 'int main() {\n    int b = 0\n    cout << b;\n}\n', 'Manca un punto e virgola', 4)
    for line in ('string s;', 'vector<int> v;', 'cout << 1;'):
        lab.explained(top + '#include <vector>\nint main() {\n    ' + line + '\n}\n', 'Manca std::', 5)
    lab.explained(
        top + 'int main() {\n    int n = 2147483647;\n    n = n + 1;\n    std::cout << n;\n}\n',
        'Numero troppo grande',
        5,
    )
    expect(lab.ui('#status')).to_contain_text('Programma terminato')
    lab.new_file('calcoli.cpp', '// Funzioni usate da main()\nint doppio(int n) { return 2 * n; }\n')
    lab.tab('main.cpp')
    assert lab.run(
        '#include <iostream>\nint doppio(int);\nint main() { std::cout << doppio(4) << "\\n"; }\n'
    ).startswith('8')
    lab.tab('calcoli.cpp')
    assert lab.run().startswith('8')
    letters = '#include <iostream>\n#include <string>\nint main() {\n    std::string s;\n    std::cin >> s;\n    bool ok = true;\n    for (int i = 0; i < (int) s.size() / 2; i++) %s\n    std::cout << (ok ? "si" : "no") << "\\n";\n}\n'
    three = '#include <iostream>\n%sint main() {\n    int a, b, c;\n    std::cin >> a >> b >> c;\n    std::cout << %s << "\\n";\n}\n'
    for lesson, title, code, passed in (
        (5, 'Palindromo', letters % 'ok = s[i] == s[s.size() - 1 - i];', False),
        (5, 'Palindromo', letters % 'if (s[i] != s[s.size() - 1 - i]) ok = false;', True),
        (
            3,
            'Il più grande di tre',
            '#include <iostream>\nint main() {\n    int a, b, c;\n    std::cin >> a >> b >> c;\n    int max = a;\n    if (b > max) max = b;\n    if (c > max) max = c;\n    std::cerr << "controllo\\n";\n    std::cout << max << "\\n";\n}\n',
            True,
        ),
        (
            3,
            'Il più grande di tre',
            three % ('int max(int a, int b) { if (a > b) return a; return b; }\n', 'max(a, max(b, c))'),
            True,
        ),
        (
            3,
            'Il più grande di tre',
            three % ('#include <algorithm>\nusing namespace std;\n', 'max(a, max(b, c))'),
            False,
        ),
        (3, 'Il più grande di tre', three % ('#include <algorithm>\n', 'std::max(a, std::max(b, c))'), False),
        (
            4,
            'Successione di Collatz',
            '#include <iostream>\nint main() {\n    int n, p = 0;\n    std::cin >> n;\n    for (; n != 1; p++) n = n % 2 ? 3 * n + 1 : n / 2;\n    std::cout << p << "\\n";\n}\n',
            True,
        ),
    ):
        assert lab.check(lesson, title, code)[0] is passed, (title, code)
    assert not lab.errors, lab.errors
    lab.page.close()
    report('C++: nothing runs after the stop, questions seen in time, explanations and lines agree')


RETHROWN = """public class Main {
    static int uno(String s) { int x; try { try { x = Integer.parseInt(s); } catch (NumberFormatException e) { System.out.println("u"); throw new RuntimeException("d", e); } } catch (IllegalStateException e) { x = -1; } return x; }
    static void due() { try { try { try { throw new RuntimeException("1"); } catch (RuntimeException e) { throw new RuntimeException(e.getMessage() + "2"); } } catch (RuntimeException e) { throw new RuntimeException(e.getMessage() + "3"); } } catch (RuntimeException e) { System.out.println(e.getMessage()); } }
    static long tre(int k) { long t = 0; for (int i = 0; i < 3; i++) try { try { if (i == k) throw new Error("e"); t += i; } finally { t += 10; } } catch (Error e) { t += 100; } return t; }
    static int quattro(boolean x) { if (x) while (true) { } return 1; }
    public static void main(String[] args) {
        try { try { Integer.parseInt("x"); } catch (NumberFormatException e) { System.out.println("dentro"); throw new RuntimeException("d", e); } } catch (RuntimeException e) { System.out.println("fuori " + e.getMessage()); }
        System.out.println(uno("4")); try { uno("x"); } catch (RuntimeException e) { System.out.println("ancora " + e.getMessage()); }
        due(); System.out.println(tre(1)); System.out.println(quattro(false));
    }
}
"""


def java(context, url):
    lab = Student(context, url).open('java')

    def main(body, more=''):
        return (
            'import java.io.*;\nimport java.util.*;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        '
            + body
            + '\n    }\n'
            + more
            + '}\n'
        )

    for body, wanted in (
        (
            'System.out.printf("uno=%d%ndue=%d%n%d%% di %s%n", 1, 2, 10, "tutto");',
            'uno=1\ndue=2\n10% di tutto',
        ),
        (
            'System.out.println(String.format("%.1f %.2f %.0f %05d|%-4s|%,d", 7.25, 0.125, 2.5, -42, "a", 1234567) + " " + Math.round(-2.5) + " " + (int) Math.log10(1000) + " " + (int) Math.cbrt(125) + " " + Math.rint(2.5));',
            '7.3 0.13 3 -0042|a   |1,234,567 -2 3 5 2.0',
        ),
        ('System.out.printf(Locale.ITALY, "%.2f %,d%n", 3.14159, 1234567);', '3,14 1.234.567'),
        (
            'char[] c = {\'a\', \'b\'}; System.out.println(c); System.out.println("casa".split("").length);',
            'ab\n4',
        ),
        (
            'try { int x = 10 / 0; } catch (ArithmeticException e) { System.out.println("preso " + e.getMessage()); }',
            'preso / by zero',
        ),
        (
            'File f = new File("Main.java"), g = new File("d/x.txt"); System.out.println(f.exists() + " " + (f.length() > 0) + " " + g.exists()); new File("d").mkdir(); new FileWriter(g).close(); System.out.println(Arrays.toString(new File("d").list()) + g.delete() + g.exists());',
            'true true false\n[x.txt]truefalse',
        ),
        (
            'PrintWriter w = new PrintWriter("a.txt"); w.println("ciao"); w.close(); System.out.println(new Scanner(new File("a.txt")).nextLine()); StringJoiner j = new StringJoiner(", ", "[", "]"); System.out.println(j.add("a").add("b"));',
            'ciao\n[a, b]',
        ),
        (
            'for (Runnable r : new Runnable[] {() -> "a".concat(null), () -> Arrays.asList(1, 2).get(5), () -> "abc".charAt(7), () -> Integer.parseInt("x")}) try { r.run(); } catch (NullPointerException | IndexOutOfBoundsException | NumberFormatException e) { System.out.println(e.getClass().getSimpleName()); }',
            'NullPointerException\nIndexOutOfBoundsException\nStringIndexOutOfBoundsException\nNumberFormatException',
        ),
        (
            'try { System.out.println("a"); System.exit(0); } catch (Throwable e) { System.out.println("no"); } finally { System.out.println("no"); }',
            'a',
        ),
        ('PrintWriter w = new PrintWriter(System.out, true); w.println("fine"); w.flush();', 'fine'),
        (
            'String s = """\n            String[] nomi = null;"""; System.out.println(s);',
            'String[] nomi = null;',
        ),
    ):
        text = lab.run(main(body)).split('\n\nFile scritti')[0].strip()
        assert text == wanted, (body, text)
    # An exception thrown again from a catch block reaches the try that encloses it, and a loop without an end
    # compiles in a method that returns a value. The lines are those of an ordinary Java.
    text = lab.run(RETHROWN)
    assert 'dentro\nfuori d\n4\nu\nancora d\n123\n132\n1' in text, text
    text, _ = lab.answers(
        main(
            'Scanner in = new Scanner(System.in); int g = new Random().nextInt(1000000); System.out.println(g); in.nextInt(); System.out.println(g);'
        ),
        '1',
    )
    assert len(set(re.findall(r'^\d+$', text.replace('\n1\n', '\n'), re.M))) == 1, text
    text, _ = lab.answers(
        main(
            'Scanner in = new Scanner(System.in); System.out.print("nome? "); String n = in.nextLine(); Thread.sleep(200); new BufferedReader(new FileReader("Main.java")).readLine(); try { System.out.print("anni? "); System.out.println(n + in.nextInt()); } finally { System.out.println("fine"); }'
        ),
        'Ada',
        '20',
    )
    assert text == 'nome? Ada\nanni? 20\nAda20\nfine\n', text
    for code, wanted in (
        (
            'public class Main {\n    static public void main(String[] args) {\n        System.out.println("ok");\n    }\n}\n',
            'ok',
        ),
        (
            'void main() {\n    IO.println("ciao " + List.of(1, doppio(1)));\n}\nint doppio(int n) { return 2 * n; }\n',
            'ciao [1, 2]',
        ),
    ):
        assert lab.run(code).strip() == wanted, code
    lab.explained(
        main('System.out.print("Numero: "); Integer.parseInt("dodici");'), 'Il testo non è un numero', 5
    )
    assert lab.ui('#output').inner_text().count('Numero:') == 1
    lab.explained(
        main('System.out.println("NullPointerException"); Object o = "a"; Integer i = (Integer) o;'),
        'Conversione non valida',
        5,
    )
    lab.explained(main('int b = 2.5;\n        medai = 3;'), 'Conversione con perdita', 5)
    lab.explained(main('Sytem.out.println("ciao");'), 'Nome sconosciuto', 5)
    lab.explained(main('System.out.println("ciao);'), 'Virgolette non chiuse', 5)
    lab.explained(main('ObjectOutputStream e = null;'), 'Classe non disponibile', 5)
    lab.explained(main('ExecutorService e = null;'), 'Import mancante', 5)
    lab.explained(main('System.out.printf("%d%n", 2.5);'), 'Formato non adatto', 5)
    access = 'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        String n = s.nextLine(), p = s.nextLine();\n        if (n.equals("ada") && p.equals("1815")) System.out.println("benvenuta");\n        else if (%s) System.out.println("parola errata");\n        else System.out.println("utente sconosciuto");\n    }\n}\n'
    assert not lab.check(3, 'Accesso', access % 'n.equals("ada") || p.equals("1234")')[0]
    assert lab.check(3, 'Accesso', access % 'n.equals("ada")')[0]
    turned = 'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner s = new Scanner(System.in);\n        int n = s.nextInt();\n        int[] v = new int[n];\n        for (int i = 0; i < n; i++) v[i] = s.nextInt();\n        for (int i = n - 1; i >= 0; i--) System.out.print(v[i] + " ");\n    }\n}\n'
    assert 'Scambia' in lab.check(5, 'Invertire un array', turned)[1]
    assert not lab.errors, lab.errors
    lab.page.close()
    report(
        'Java: formats, numbers, files and exceptions as in the JDK; input after a pause; every form of main'
    )


def assembly(context, url):
    lab = Student(context, url).open('assembly')
    ui, top, end = lab.ui, 'section .text\nglobal _start\n_start:\n', '    mov rax, 60\n    syscall\n'
    # Breakpoints: on the first instruction, on an empty line, moved with the text; an exercise ignores them.
    lab.write(top + '    mov rbx, 1\n\n    mov rbx, 2\n' + end)
    for line in (4, 5):
        ui('#editor').evaluate(
            f'e => {{ e.focus(); const at = e.value.split("\\n").slice(0, {line - 1}).join("\\n").length + 1; e.setSelectionRange(at, at); }}'
        )
        lab.page.keyboard.press('F9')
    ui('#run').click()
    expect(ui('#status')).to_contain_text('Fermo alla riga 4')
    ui('#resume').click()
    expect(ui('#status')).to_contain_text('Fermo alla riga 6')
    ui('#resume').click()
    lab.ended()
    ui('#editor').evaluate('e => { e.focus(); e.setSelectionRange(0, 0); }')
    lab.page.keyboard.press('Enter')
    ui('#run').click()
    expect(ui('#status')).to_contain_text('Fermo alla riga 5')
    ui('#stop').click()
    solution = 'section .text\nglobal _start\n_start:\n    MOV RBX, 40\n    ADD RBX, 25\n    SUB RBX, 13\n    mov rax, 60\n    mov rdi, 0\n    syscall\n'
    lab.lessons(1)
    lab.button('Apri nell’editor').first.click()
    lab.write(solution)
    ui('#editor').evaluate(
        'e => { e.focus(); const at = e.value.indexOf("SUB"); e.setSelectionRange(at, at); }'
    )
    lab.page.keyboard.press('F9')
    ui('#check').click()
    expect(lab.page.locator('.exercise').first.locator('.passed')).to_be_visible()
    # Typing while the program waits for a line.
    lab.tab('programma.asm')
    lab.write(
        'section .bss\nr resb 8\n'
        + top
        + '    mov rax, 0\n    mov rdi, 0\n    mov rsi, r\n    mov rdx, 8\n    syscall\n    movzx rdi, byte [r]\n'
        + end
    )
    ui('#run').click()
    expect(ui('#answer')).to_be_visible()
    ui('#editor').evaluate('e => { e.focus(); e.setSelectionRange(e.value.length, e.value.length); }')
    lab.page.keyboard.type('; nota')
    ui('#answer-field').fill('A')
    ui('#answer-field').press('Enter')
    lab.ended()
    expect(ui('#status')).to_contain_text('codice 65')
    for source, code in (
        ('section .data\n    t db "ciao"\n    len: equ $ - t\n' + top + '    mov rdi, len\n', 4),
        (top + '    mov rbx, 3\n.zero:\n    mov rdi, 7\n', 7),
        ('%define N 5\n' + top + '    mov rdi, N + 1\n    and rdi, ~0xF0\n', 6),
    ):
        lab.run(source + end)
        expect(ui('#status')).to_contain_text(f'codice {code}')
    lab.run('.text\n.globl _start\n_start:\n    movq $5, %rdi\n    movl $60, %eax\n    syscall\n')
    expect(ui('#status')).to_contain_text('codice 5')
    for line, message in (
        ('int 0x80', 'syscall'),
        ('mov rax 5', 'virgola'),
        ('mul 5', 'registro'),
        ('fld1', 'x87'),
        ('vaddps ymm0, ymm1, ymm2', 'SSE2'),
        ('ret', 'nessuno ha chiamato'),
    ):
        assert message in lab.run(top + '    ' + line + '\n'), line
    start = time.time()
    lab.run(
        'section .data\nt db "riga", 10\n'
        + top
        + '    mov rbx, 1500\ngiro:\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, t\n    mov rdx, 5\n    syscall\n    dec rbx\n    jnz giro\n    mov rdi, 0\n'
        + end
    )
    assert time.time() - start < 6, time.time() - start
    assert not lab.errors, lab.errors
    lab.page.close()
    report('assembly: breakpoints, common forms of NASM, messages that name the mistake')


def machine(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Student(context, url).open('assembly')
    ui, page = lab.ui, lab.page
    pace, count, words, status = ui('.machine-bar select'), ui('.count'), ui('.step-words'), ui('#status')
    phase = lambda name: ui('.phases').get_by_role('button', name=name, exact=True)
    register = lambda name: (
        page.locator('.registers tr')
        .filter(has=page.get_by_role('rowheader', name=name, exact=True))
        .locator('.value')
    )
    top, end = 'section .text\nglobal _start\n_start:\n', '    mov rax, 60\n    syscall\n'
    lab.write(
        'section .data\nvoti dq 7, 9, -5\nt db "ok", 10\n'
        + top
        + '    mov rbx, voti\n    mov rcx, 3\n    xor edi, edi\n.giro:\n    add rdi, [rbx]\n    add rbx, 8\n    dec rcx\n    jnz .giro\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, t\n    mov rdx, 3\n    syscall\n'
        + end
    )
    # On a laptop the drawing takes the place of the lessons, and is there as a whole.
    ui('#watch').click()
    expect(ui('#watch')).to_have_text('Pausa')
    expect(ui('#study')).to_be_hidden()
    expect(phase('Write back')).to_have_attribute('aria-pressed', 'true', timeout=30000)
    expect(words).to_contain_text('rbx passa da 0 a 0x404000 (voti)')
    assert ui('.machine-scene .packet').count() == 1
    # Each phase of the cycle has its colour; those this instruction does not need stay in their place.
    names = ui('.phases .phase').all_text_contents()
    assert names == ['Fetch', 'Decode', 'Execute, non usata', 'Memory, non usata', 'Write back', 'PC'], names
    colours = ui('.phases .phase').evaluate_all(
        "all => all.map(e => getComputedStyle(e).getPropertyValue('--phase'))"
    )
    assert len(set(colours)) == 6, colours
    assert (
        ui('.machine-scene .packet').evaluate("e => getComputedStyle(e).getPropertyValue('--phase')")
        == colours[4]
    )
    box = ui('.machine-scene .machine-drawing').bounding_box()
    assert box['y'] + box['height'] <= 768, box
    ui('#watch').click()
    expect(status).to_contain_text('In pausa alla riga 8')
    expect(register('rbx')).to_have_text('4210688')
    ui('#widen').click()
    expect(ui('#study')).to_be_visible()
    # The same scenes, one at a time.
    phase('Fetch').click()
    expect(words).to_contain_text('rip contiene 0x401000')
    ui('#step').click()
    expect(ui('.step-code')).to_contain_text('mov rcx, 3')
    # To the end, and the text of the program is written once also after going back in time.
    pace.select_option('rapida')
    ui('#watch').click()
    expect(status).to_contain_text('Programma terminato con codice 1', timeout=20000)
    expect(count).to_have_text('Istruzione 22')
    slide = lambda n: ui('.time').evaluate(
        "(e, n) => { e.value = n; e.dispatchEvent(new Event('input')); }", n
    )
    slide(7)
    expect(count).to_have_text('Istruzione 7 di 22')
    expect(register('rcx')).to_have_text('2')
    expect(register('rdi')).to_have_text('7')
    expect(status).to_contain_text('Riga 11')
    assert ui('.mark.current').count() == 1
    slide(4)
    expect(words).to_contain_text('rdi: 0 → 7')
    # At the end of an instruction the paths of its phases stay, each with its colour.
    for name in ('fetch', 'execute', 'memory', 'write'):
        assert ui(f'.trace.ph-{name}').count(), name
    slide(22)
    expect(status).to_contain_text('Programma terminato')
    ui('#tab-output').click()
    assert ui('#output').inner_text().strip() == 'ok', ui('#output').inner_text()
    # After Esegui too; an interrupted slow motion leaves nothing behind.
    ui('#run').click()
    lab.ended()
    ui('#tab-inspector').click()
    expect(count).to_have_text('Istruzione 22')
    pace.select_option('media')
    ui('#watch').click()
    ui('#stop').click()
    expect(status).to_contain_text('Esecuzione interrotta')
    expect(ui('#inspector')).to_contain_text('Al rallentatore percorre il programma')
    # A question of the program, a breakpoint and a mistake.
    pace_after = lambda name: (ui('#step').click(), ui('.machine-bar select').select_option(name))
    lab.write(
        'section .bss\nr resb 8\n'
        + top
        + '    xor eax, eax\n    xor edi, edi\n    mov rsi, r\n    mov rdx, 8\n    syscall\n    mov rbx, 5\n    mov rcx, [rbx]\n'
    )
    ui('#editor').evaluate(
        'e => { e.focus(); const at = e.value.indexOf("mov rbx"); e.setSelectionRange(at, at); }'
    )
    page.keyboard.press('F9')
    pace_after('rapida')
    ui('#watch').click()
    expect(ui('#answer')).to_be_visible(timeout=10000)
    ui('#answer-field').fill('ciao')
    ui('#answer-field').press('Enter')
    expect(status).to_contain_text('punto di arresto della riga 11', timeout=10000)
    expect(ui('.machine-scene .plate-title')).to_have_count(3)
    assert '"ciao··' in ui('.machine-scene').text_content(), ui('.machine-scene').text_content()
    ui('#watch').click()
    expect(phase('Errore')).to_be_visible(timeout=10000)
    expect(words).to_contain_text('0x5')
    assert not lab.errors, lab.errors
    context.close()
    # Without movement for those who ask for it; on a phone the drawing has its own arrangement.
    context = browser.new_context(
        viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, reduced_motion='reduce'
    )
    lab = Student(context, url).open('assembly')
    lab.page.locator('.areas-bar').get_by_role('button', name='Codice').tap()
    lab.ui('#watch').tap()
    expect(lab.ui('.machine-scene .machine-drawing.tall')).to_be_visible()
    expect(lab.ui('.phase[aria-pressed=true]')).to_have_text('Write back', timeout=30000)
    lab.ui('#near-steps').get_by_role('button', name='Pausa').tap()
    expect(lab.ui('#status')).to_contain_text('In pausa')
    assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    lab.page.locator('.areas-bar').get_by_role('button', name='Percorso').tap()
    lab.page.locator('.areas-bar').get_by_role('button', name='Risultato').tap()
    expect(lab.ui('.machine-scene .machine-drawing')).to_be_visible()
    assert not lab.errors, lab.errors
    context.close()
    report('machine: slow motion, phases, time bar, questions, breakpoints and mistakes; laptop and phone')


def screens(browser, url):
    reachable = """ids => ids.map(id => { const b = document.getElementById(id), r = b.getBoundingClientRect();
      b.scrollIntoView({block: 'nearest'}); const s = b.getBoundingClientRect(), e = document.elementFromPoint(s.x + s.width / 2, s.y + s.height / 2);
      return b === e || b.contains(e) ? '' : id; }).filter(Boolean)"""
    for width, height, language in (
        (1024, 600, 'python'),
        (1366, 625, 'assembly'),
        (1280, 560, 'java'),
        (1600, 600, 'assembly'),
    ):
        context = browser.new_context(viewport={'width': width, 'height': height})
        lab = Student(context, url).open(language)
        covered = lab.page.evaluate(reachable, ['run', 'tab-output', 'tab-input', 'clear'])
        assert not covered, (width, height, language, covered)
        context.close()
    for width, height in ((844, 340), (667, 320), (375, 667)):
        context = browser.new_context(
            viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True
        )
        lab = Student(context, url).open('python')
        for area in ('Codice', 'Risultato', 'Percorso', 'Codice'):
            lab.page.locator('.areas-bar').get_by_role('button', name=area).tap(timeout=3000)
        assert lab.ui('#editor').bounding_box()['height'] >= 90, (width, height)
        lab.write('while True:\n    pass\n')
        lab.ui('#run').tap()
        expect(lab.ui('#status')).to_contain_text('In esecuzione', timeout=60000)
        lab.ui('#stop-here').tap()
        lab.ended()
        assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        context.close()
    report('screens: nothing covered in a low window or on a phone held sideways; Stop beside the result')


def first_visit(browser, url):
    context = browser.new_context()
    lab = Student(context, url).open('assembly')
    lab.page.evaluate('navigator.serviceWorker.ready.then(() => 1)')
    lab.lessons(1)
    lab.page.wait_for_function(
        """async () => { const cache = await caches.open((await caches.keys()).find(key => key.endsWith(':laboratori')) ?? 'x:laboratori');
      return (await cache.keys()).some(request => request.url.endsWith('/lab.html')) && (await cache.keys()).some(request => request.url.endsWith('/page/main.mjs')); }""",
        timeout=20000,
    )
    context.set_offline(True)
    lab.page.reload()
    expect(lab.ui('#status')).to_contain_text('Pronto')
    assert (
        lab.run('section .text\nglobal _start\n_start:\n    mov rax, 60\n    mov rdi, 3\n    syscall\n')
        is not None
    )
    expect(lab.ui('#status')).to_contain_text('codice 3')
    context.close()
    report('offline: a laboratory opened directly works without network from the second visit')


GROUPS = {
    'work': work,
    'running': running,
    'python': python,
    'cpp': cpp,
    'java': java,
    'assembly': assembly,
    'machine': machine,
    'screens': screens,
    'offline': first_visit,
}


def main():
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        for name in sys.argv[1:] or GROUPS:
            if name in ('machine', 'screens', 'offline'):
                GROUPS[name](browser, url)
                continue
            context = browser.new_context(viewport={'width': 1366, 'height': 820}, accept_downloads=True)
            GROUPS[name](context, url)
            context.close()
        browser.close()
    print('PASS: navigazione nei laboratori')


if __name__ == '__main__':
    main()
