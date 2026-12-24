"""The execution of a program followed one step at a time, in the laboratories that record it.

Every example of the lessons, every solution and a set of difficult programs must behave as in an ordinary
run; then a visit to the page: slow motion, bar of the time, questions, breakpoints, long programs, phone.
Arguments choose the languages, for example: python3 tests/browser/recordings.py python
A second word after a colon restricts the programs: python3 tests/browser/recordings.py python:gen
With en/ the programs of the English pages are followed and every sentence must be in English: python3 tests/browser/recordings.py en/java
"""

import os
import re
import runpy
import shutil
import sys

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

common = runpy.run_path(str(ROOT / 'tests/browser/navigation.py'))
Student, serve, report = (common[name] for name in ('Student', 'serve', 'report'))
# A scene lasts as long as its sentence takes to be read.
expect.set_options(timeout=20000)


def follow(browser, url, language, only, tongue=''):
    page = browser.new_page()
    page.goto(url + tongue + ('r.html' if language == 'banco' else f'lab.html?linguaggio={language}'))
    result = page.evaluate(
        "async ([id, only]) => { const runs = await import(new URL((document.documentElement.lang === 'en' ? '../' : '') + 'tests/browser/pages/programs.mjs', location.href).href); return id === 'banco' ? runs.followScripts(only) : ['assembly', 'arm'].includes(id) ? runs.followProcessor(id, only) : runs.follow(id, only); }",
        [language, only],
    )
    page.close()
    assert not result['problems'], '\n'.join(result['problems'])
    count = result['count']
    report(
        f'{language}{" in inglese" if tongue else ""}: {count["programs"]} programmi, {count["steps"]} passaggi come in un’esecuzione ordinaria, con tutte le viste'
    )


class Follower(Student):
    def slide(self, n):
        self.ui('.time').evaluate("(e, n) => { e.value = n; e.dispatchEvent(new Event('input')); }", n)

    def pace(self, name):
        self.ui('.machine-bar select').select_option(name)

    def stop_at(self, text):
        self.ui('#editor').evaluate(
            '(e, text) => { e.focus(); const at = e.value.indexOf(text); e.setSelectionRange(at, at); }', text
        )
        self.page.keyboard.press('F9')

    def phase(self, name):
        return self.ui('.phases').get_by_role('button', name=name, exact=True)

    def words(self, text, **more):
        expect(self.ui('.step-words')).to_contain_text(text, **more)

    def says(self, text, **more):
        expect(self.ui('#status')).to_contain_text(text, **more)

    def row(self, name):
        """The value of a name in the tables under the drawing."""
        return (
            self.page.locator('#inspector .data tr')
            .filter(has=self.page.get_by_role('rowheader', name=name, exact=True))
            .locator('.value')
            .first
        )


PYTHON = """def media(v):
    s = 0
    for x in v:
        s = s + x
    return s / len(v)

a = [7, 9]
b = a
b.append(8)
print("media", media(a))
"""


LEVELS = [
    ['Disegno', 'Perché', 'Lavoro'],
    ['Istruzioni', 'Bit', 'Nucleo'],
    ['Cache', 'RAM'],
    ['Sistema operativo'],
    ['Disco', 'Schermo', 'Tastiera'],
    ['Scheda madre', 'Corrente', 'Tempi', 'Accensione'],
]


def beside(page, name):
    """Opens one of the views, from the level that contains it, and gives its text."""
    view = page.locator('.lens-bar .views button', has_text=re.compile(f'^{name}$'))
    if not view.is_visible():
        page.locator('.level').nth(LEVELS.index(next(level for level in LEVELS if name in level))).click()
    view.click()
    return page.locator('.lens')


def road(page, text):
    """What the strip says of the way of a line."""
    expect(page.locator('.road-scene .machine-drawing')).to_contain_text(text, timeout=30000)


LANGUAGE_ERROR = """def media(v):
    return sum(v) / len(v)

print("inizio", end="")
print(".")
try:
    media([])
except ZeroDivisionError:
    print("vuota")
print(somma)
"""


def below_python(lab):
    """A script, its interpreter, its requests to the kernel and its exceptions."""
    page, ui = lab.page, lab.ui
    lab.write(LANGUAGE_ERROR)
    ui('#step').click()
    lab.words('Lo script è pronto', timeout=60000)
    road(page, 'Interprete Python')
    road(page, '10 righe')
    view = beside(page, 'Sistema operativo')
    expect(view).to_contain_text('execve("python3"')
    lab.slide(2)
    expect(view).to_contain_text('Il testo resta nel buffer')
    lab.slide(3)
    expect(view).to_contain_text('write(1, "inizio.\\n", 8) = 8')
    road(page, 'riga 5 di 10')
    road(page, 'scrive .')
    # A write goes through the kernel and reaches the screen: both levels say so.
    expect(ui('.level.busy')).to_have_text(['Sistema', 'Dispositivi'])
    lab.slide(6)
    expect(view).to_contain_text('ZeroDivisionError nasce in media()')
    lab.slide(7)
    expect(view).to_contain_text('media() non gestisce ZeroDivisionError')
    lab.slide(8)
    expect(view).to_contain_text('Lo script raccoglie ZeroDivisionError')
    lab.slide(10)
    expect(view).to_contain_text('NameError nasce nello script')
    expect(view).to_contain_text('exit_group(1)')
    # The levels of the memory: a number of Python is an object apart from its name.
    view = beside(page, 'Cache')
    lab.slide(5)
    expect(view).to_contain_text('il nuovo oggetto')
    expect(view.locator('.found tr')).to_have_count(4)
    expect(view).to_contain_text('Python non mostra gli indirizzi')
    beside(page, 'Disegno')
    expect(ui('.lens')).to_be_hidden()


def python(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('python')
    ui = lab.ui
    lab.write(PYTHON)
    # Slow motion: phases with their colours, sentences with the values of this program.
    ui('#watch').click()
    expect(ui('#watch')).to_have_text('Pausa', timeout=90000)
    expect(ui('#study')).to_be_hidden()
    lab.words('Python registra la funzione media')
    lab.words('Nasce in memoria una lista con 2 elementi', timeout=30000)
    names = ui('.phases .phase').all_text_contents()
    assert names == [
        'Legge, non usata',
        'Valuta, non usata',
        'Chiama, non usata',
        'Crea',
        'Assegna',
        'Stampa, non usata',
    ], names
    assert (
        len(
            set(
                ui('.phases .phase').evaluate_all(
                    "all => all.map(e => getComputedStyle(e).getPropertyValue('--phase'))"
                )
            )
        )
        == 6
    )
    lab.words('b indica la lista: lo stesso oggetto di a', timeout=30000)
    ui('#watch').click()
    lab.says('In pausa alla riga 9')
    # One step, then any point of the time; the names of the same object change together.
    ui('#step').click()
    lab.words('La modifica si vede da a e b', timeout=30000)
    expect(lab.row('a')).to_have_text('[7, 9, 8]')
    expect(ui('.count')).to_have_text('Passaggio 4 di 16')
    lab.slide(11)
    lab.words('7 + 9 dà 16')
    expect(ui('.step-code')).to_contain_text('s = s + x')
    expect(ui('.mark.current')).to_have_count(1)
    assert ui('.trace.ph-fetch').count() and ui('.trace.ph-write').count()
    ui('#back').click()
    lab.words('l’elemento preso dalla sequenza è 9')
    # The text of the program appears when the drawing prints it, once only.
    assert ui('#output').text_content() == '', ui('#output').text_content()
    lab.slide(16)
    lab.says('Programma terminato')
    lab.slide(3)
    lab.slide(16)
    assert ui('#output').text_content().count('media 8.0') == 1, ui('#output').text_content()
    # An ordinary run shows the variables; the console goes on from there.
    lab.run()
    ui('#tab-inspector').click()
    expect(ui('#inspector')).to_contain_text('Elementi')
    expect(ui('.sight > .machine-scene')).to_be_hidden()
    ui('#tab-output').click()
    ui('#console-field').fill('media([1, 2])')
    ui('#console-field').press('Enter')
    expect(ui('#output')).to_contain_text('1.5')

    # Questions: the execution goes on from where it was, without repeating what is on the screen.
    lab.write(
        'n = int(input("Quanti? "))\nt = 0\nfor i in range(n):\n    t += int(input(f"Valore {i}: "))\nprint("totale", t)\n'
    )
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    for value in ('2', '10', '5'):
        expect(ui('#answer')).to_be_visible(timeout=20000)
        ui('#answer-field').fill(value)
        ui('#answer-field').press('Enter')
    lab.says('Programma terminato', timeout=20000)
    text = ui('#output').inner_text()
    assert text.count('Quanti?') == 1 and text.count('Valore 1:') == 1 and 'totale 15' in text, text
    lab.slide(1)
    expect(lab.row('n')).to_have_text('2')

    # Breakpoints, also in a module and in the middle of a program with many steps.
    lab.write('t = 0\nfor i in range(50000):\n    t += i\n    if i == 40000:\n        t = t + 1\nprint(t)\n')
    lab.stop_at('t = t + 1')
    ui('#run').click()
    lab.says('Fermo alla riga 5', timeout=60000)
    expect(lab.row('i')).to_have_text('40000')
    ui('#step').click()
    lab.words('800020000 + 1 dà 800020001')
    ui('#resume').click()
    lab.says('Programma terminato', timeout=60000)
    assert '1249975001' in ui('#output').inner_text()
    # A program that goes beyond the recorded steps continues; one that never ends can be stopped.
    lab.write('n = 0\nwhile True:\n    n += 1\n')
    ui('#step').click()
    expect(ui('.count')).to_have_text('Passaggio 0 di 2000', timeout=20000)
    lab.slide(2000)
    lab.says('Riga 3')
    ui('#step').click()
    expect(ui('.count')).to_contain_text('Passaggio 2001 di 3000', timeout=20000)
    ui('#resume').click()
    lab.page.wait_for_timeout(700)
    ui('#stop').click()
    lab.says('Programma fermato')
    lab.run('print("di nuovo")')
    assert 'di nuovo' in ui('#output').inner_text()
    below_python(lab)
    # An error: where it starts, how it goes through the calls, and its explanation as in an ordinary run.
    lab.write(
        'def f(x):\n    return 10 / x\n\ntry:\n    f(0)\nexcept ZeroDivisionError:\n    print("zero")\nf("a")\n'
    )
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    lab.says('Il programma si è interrotto con un errore', timeout=20000)
    expect(lab.phase('Errore')).to_be_visible()
    ui('#tab-output').click()
    assert 'Tipi che non si combinano' in ui('#notes').inner_text() and 'zero' in ui('#output').inner_text()
    # Files and modules of the project: the text of a module is recorded too, what is written arrives once.
    ui('#widen').click()
    lab.write('import geo\nprint(geo.area(2, 3))\nopen("esito.txt", "a").write("x")\n')
    lab.new_file('geo.py', 'def area(a, b):\n    r = a * b\n    return r\n')
    lab.stop_at('return r')
    lab.tab('programma.py')
    ui('#run').click()
    lab.says('Fermo alla riga 3 di geo.py', timeout=20000)
    expect(ui('.step-next')).to_contain_text('return r')
    ui('#resume').click()
    lab.says('Programma terminato', timeout=20000)
    ui('#tab-files').click()
    expect(ui('#file-list')).to_contain_text('esito.txt')
    assert not lab.errors, lab.errors
    context.close()

    # On a phone, without movement for those who ask for it.
    context = browser.new_context(
        viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, reduced_motion='reduce'
    )
    lab = Follower(context, url).open('python')
    lab.page.locator('.areas-bar').get_by_role('button', name='Codice').tap()
    lab.write(PYTHON)
    lab.ui('#watch').tap()
    expect(lab.ui('.machine-drawing.board.tall')).to_be_visible(timeout=90000)
    lab.ui('#near-steps').get_by_role('button', name='Pausa').tap()
    lab.says('In pausa')
    assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not lab.errors, lab.errors
    context.close()
    report(
        'python: rallentatore, tempo, domande, punti di arresto, programmi lunghi, errori, moduli; portatile e telefono'
    )


CPP = """#include <iostream>
#include <vector>

void scambia(int* a, int& b) {
    int t = *a;
    *a = b;
    b = t;
}

int main() {
    int x = 1, y = 2;
    scambia(&x, y);
    std::vector<int> voti = {27, 30};
    voti.push_back(28);
    int* p = new int(5);
    *p = x + voti[2];
    std::cout << "totale " << *p << "\\n";
    delete p;
    return 0;
}
"""


def cpp(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('cpp')
    ui = lab.ui
    lab.write(CPP)
    ui('#step').click()
    expect(ui('.count')).to_have_text('Passaggio 0 di 16', timeout=120000)
    road(lab.page, 'lavoro finito')
    road(lab.page, 'si parte da main')
    lab.words('Il compilatore ha tradotto tutto il programma')
    # A pointer and a reference reach the variables of the caller, each with its own line.
    lab.slide(4)
    lab.words('a = l’indirizzo di x e b, altro nome di y')
    assert ui('.arrow:not(.alias)').count() == 1 and ui('.arrow.alias').count() == 1
    lab.slide(6)
    lab.words('x passa da 1 a 2')
    expect(lab.row('a')).to_contain_text('0x')
    # A vector that grows, a block of the heap, and an address that is no longer valid.
    lab.slide(10)
    lab.words('gli elementi sono stati copiati in un blocco più grande, da 4')
    lab.slide(11)
    lab.words('Nello heap nasce un int')
    expect(ui('#inspector')).to_contain_text('int, nello heap')
    lab.slide(12)
    lab.words('2 + 28 dà 30')
    lab.slide(14)
    lab.words('p conserva un indirizzo che non è più valido')
    ui('#resume').click()
    lab.says('Programma terminato')
    assert ui('#output').text_content().count('totale 30') == 1
    # A mistake stops the drawing at its line; the message keeps the column of the source.
    lab.write(
        '#include <iostream>\nint main() {\n    int v[3] = {1, 2, 3}, i = 3;\n    std::cout << "prima\\n";\n    std::cout << v[i];\n}\n'
    )
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    lab.says('Il programma si è interrotto con un errore', timeout=60000)
    expect(lab.phase('Errore')).to_be_visible()
    ui('#tab-output').click()
    text = ui('#output').inner_text()
    assert 'main.cpp:5:18: runtime error: index 3 out of bounds' in text, text
    # Questions, breakpoints, and a program with an error of the compiler.
    lab.write(
        '#include <iostream>\nint main() {\n    int n, t = 0, x;\n    std::cout << "Quanti? ";\n    std::cin >> n;\n    for (int i = 0; i < n; i++) {\n        std::cin >> x;\n        t += x;\n    }\n    std::cout << "totale " << t;\n}\n'
    )
    lab.stop_at('t += x')
    ui('#run').click()
    for value in ('2', '10'):
        expect(ui('#answer')).to_be_visible(timeout=60000)
        ui('#answer-field').fill(value)
        ui('#answer-field').press('Enter')
    lab.says('Fermo alla riga 8', timeout=20000)
    expect(lab.row('x')).to_have_text('10')
    ui('#resume').click()
    expect(ui('#answer')).to_be_visible(timeout=20000)
    ui('#answer-field').fill('5')
    ui('#answer-field').press('Enter')
    lab.says('Fermo alla riga 8', timeout=20000)
    ui('#resume').click()
    lab.says('Programma terminato', timeout=20000)
    assert ui('#output').inner_text().count('Quanti?') == 1 and 'totale 15' in ui('#output').inner_text()
    lab.write('int main() { int x = 1 return x; }')
    ui('#step').click()
    lab.says('ci sono errori da correggere', timeout=60000)
    assert not lab.errors, lab.errors
    context.close()
    report('cpp: puntatori e riferimenti, vettori, heap, errori, domande e punti di arresto')


R = """voti <- c(24, 30, 27)
voti + c(1, 2, 3)
alti <- voti[voti > 25]
copia <- voti
copia[1] <- 18
media <- function(v) {
  sum(v) / length(v)
}
m <- media(voti)
for (i in 1:2) cat("giro", i, "\\n")
esami <- data.frame(nome = c("Ada", "Ugo"), voto = c(30, 24))
esami$lode <- esami$voto > 29
hist(voti)
"""


class Reader:
    """The page of R, with the script told one step at a time."""

    def __init__(self, context, url):
        self.page = context.new_page()
        self.errors = []
        self.page.on('pageerror', lambda error: self.errors.append(str(error)))
        self.page.on(
            'console', lambda message: self.errors.append(message.text) if message.type == 'error' else None
        )
        self.page.goto(url + 'r.html')
        self.ui = self.page.locator

    def follow(self, code, button='#run-slow'):
        self.ui('#editor').fill(code)
        self.ui(button).click()

    def slide(self, n):
        self.ui('#trace-view .time').evaluate(
            "(e, n) => { e.value = n; e.dispatchEvent(new Event('input')); }", n
        )

    def words(self, text, **more):
        expect(self.ui('#trace-view .step-words')).to_contain_text(text, **more)


def r(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('r')
    ui, page = lab.ui, lab.page
    # The same laboratory as the others: path, examples, files, guide; code; result and slow motion.
    for name in ('path', 'examples', 'files', 'guide'):
        expect(ui(f'#tab-{name}')).to_be_visible()
    lab.write('# Tre voti.\n' + R)
    ui('#watch').click()
    expect(ui('#watch')).to_have_text('Pausa', timeout=90000)
    lab.words('Nasce in memoria un vettore numerico di 3 elementi', timeout=30000)
    # The words of the author stand beside those of the laboratory.
    expect(ui('.step-note')).to_contain_text('Tre voti.')
    ui('#watch').click()
    lab.says('In pausa')
    lab.slide(2)
    lab.words('lavora elemento per elemento: 24 + 1 dà 25')
    expect(ui('.step-note')).not_to_contain_text('Il commento')
    lab.slide(3)
    lab.words('vale TRUE in 2 posizioni su 3')
    ui('#step').click()
    lab.words('copia indica il vettore numerico: lo stesso di voti')
    ui('#step').click()
    lab.words('prima di cambiarlo R ne fa una copia per copia, e voti resta com’era', timeout=30000)
    ui('#back').click()
    expect(ui('.count')).to_contain_text('Passaggio 4 di')
    lab.slide(8)
    lab.words('Comincia media: nasce un ambiente con v = c(24, 30, 27)')
    road(page, 'Interprete R')
    expect(beside(page, 'Istruzioni')).to_contain_text('Bytecode di R', timeout=60000)
    expect(beside(page, 'Sistema operativo')).not_to_be_empty()
    beside(page, 'Disegno')
    # The output and the figure arrive when the step that makes them is reached.
    assert 'giro' not in ui('#output').text_content()
    ui('#resume').click()
    lab.says('Programma terminato')
    assert ui('#output').inner_text().count('giro 1') == 1
    expect(ui('#output img')).to_have_count(1)
    # The console goes on with the names of the program.
    ui('#tab-output').click()
    ui('#console-field').fill('media(c(1, 3))')
    ui('#console-field').press('Enter')
    expect(ui('#output')).to_contain_text('[1] 2')

    # Questions, with the same random numbers when the program is taken up again.
    lab.write(
        'x <- runif(1)\nn <- as.integer(readline("Quanti? "))\nt <- 0\nfor (i in seq_len(n)) {\n  t <- t + as.numeric(readline(paste0("Valore ", i, ": ")))\n}\ncat("totale", t, "\\n")\n'
    )
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    for value in ('2', '10', '5'):
        expect(ui('#answer')).to_be_visible(timeout=20000)
        ui('#answer-field').fill(value)
        ui('#answer-field').press('Enter')
    lab.says('Programma terminato', timeout=20000)
    text = ui('#output').inner_text()
    assert text.count('Quanti?') == 1 and text.count('Valore 1:') == 1 and 'totale 15' in text, text

    # Breakpoints, a program with more steps than those recorded at a time, one that never ends.
    lab.write('t <- 0\nfor (i in 1:3000) {\n  t <- t + i\n  if (i == 2500) {\n    t <- t + 1\n  }\n}\nt\n')
    lab.stop_at('t <- t + 1')
    ui('#run').click()
    lab.says('Fermo alla riga 5', timeout=60000)
    expect(lab.row('i')).to_contain_text('2500')
    ui('#resume').click()
    lab.says('Programma terminato', timeout=60000)
    assert '4501501' in ui('#output').inner_text()
    lab.stop_at('t <- t + 1')
    ui('#step').click()
    expect(ui('.count')).to_have_text('Passaggio 0 di 1000', timeout=20000)
    lab.slide(1000)
    ui('#step').click()
    expect(ui('.count')).to_contain_text('Passaggio 1001 di 1500', timeout=30000)
    lab.slide(1200)
    lab.words(re.compile(r'Giro (400|401) del ciclo|vale (TRUE|FALSE)|dà \d+'))
    assert 'null' not in ui('#status').inner_text(), ui('#status').inner_text()
    lab.write('n <- 0\nwhile (TRUE) n <- n + 1\n')
    ui('#run').click()
    page.wait_for_timeout(1500)
    ui('#stop').click()
    lab.says('Programma fermato')
    lab.run('cat("di nuovo\\n")')
    assert 'di nuovo' in ui('#output').inner_text()

    # A drawing made of thousands of commands reaches the page whole, as the same drawing made by one.
    drawn = []
    for commands in (
        'for (i in 1:3000) points(x[i], y[i], col = i %% 8 + 1)',
        'points(x, y, col = 1:3000 %% 8 + 1)',
    ):
        lab.run(
            'set.seed(5); x <- runif(3000); y <- runif(3000)\nplot(NA, xlim = 0:1, ylim = 0:1)\n'
            + commands
            + '\n'
        )
        expect(ui('#output img')).to_have_count(1)
        drawn.append(
            page.evaluate("""async () => {
            const image = document.querySelector('#output img'); await image.decode();
            const sheet = new OffscreenCanvas(image.naturalWidth, image.naturalHeight), pen = sheet.getContext('2d');
            pen.drawImage(image, 0, 0); return [...pen.getImageData(0, 0, sheet.width, sheet.height).data.filter((_, i) => i % 41 === 0)];
        }""")
        )
    assert len(drawn[0]) == len(drawn[1]) > 50000 and max(abs(a - b) for a, b in zip(*drawn)) < 16
    # Figures without end: the first ones are shown, and the page says so.
    lab.run('for (i in 1:60) plot(i)\ncat("fine\\n")\n')
    expect(ui('#output img')).to_have_count(40)
    assert 'mostra le prime 40' in ui('#output').inner_text() + ui('#notes').inner_text()

    # An error in a function, and one in the text.
    lab.write('f <- function(x) {\n  10 / x\n}\nf(5)\nf("a")\n')
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    lab.says('Il programma si è interrotto con un errore', timeout=30000)
    expect(lab.phase('Errore')).to_be_visible()
    ui('#tab-output').click()
    assert 'Un testo dentro un calcolo' in ui('#notes').inner_text(), ui('#notes').inner_text()
    lab.write('x <- c(1, 2\ny <- 3\n')
    ui('#step').click()
    lab.says('ci sono errori da correggere', timeout=30000)
    assert not lab.errors, lab.errors
    context.close()

    # On a phone, without movement for those who ask for it.
    context = browser.new_context(
        viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, reduced_motion='reduce'
    )
    lab = Follower(context, url).open('r')
    lab.page.locator('.areas-bar').get_by_role('button', name='Codice').tap()
    lab.write(R)
    lab.ui('#watch').tap()
    expect(lab.ui('.machine-drawing.board.tall')).to_be_visible(timeout=90000)
    lab.ui('#near-steps').get_by_role('button', name='Pausa').tap()
    lab.slide(3)
    lab.words('vale TRUE in 2 posizioni su 3')
    assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not lab.errors, lab.errors
    context.close()
    report(
        'r: vettori, copie, ambienti, figure, domande, punti di arresto, programmi lunghi, errori; portatile e telefono'
    )


def bench(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 800})
    lab = Reader(context, url)
    ui = lab.ui
    expect(ui('#run-slow')).to_be_enabled(timeout=90000)
    lab.follow(R)
    # Slow motion begins by itself; the script has run once and its results are in the console.
    expect(ui('#trace-play')).to_contain_text('Pausa', timeout=60000)
    expect(ui('#tab-trace')).to_have_attribute('aria-selected', 'true')
    lab.words('Nasce in memoria un vettore numerico di 3 elementi')
    expect(ui('#step-line')).to_be_visible()
    ui('#trace-play').click()
    assert ui('#console-output').inner_text().count('giro 1') == 1, ui('#console-output').inner_text()
    # Vectors element by element, a filter, a copy made only when a name changes the vector.
    lab.slide(2)
    lab.words('lavora elemento per elemento: 24 + 1 dà 25')
    assert ui('.bench .solid').count() == 9
    lab.slide(3)
    lab.words('vale TRUE in 2 posizioni su 3')
    lab.words('R lo ripete accanto a ciascuno dei 3 elementi')
    assert ui('.bench .out-of').count() == 2
    ui('#trace-view .phases').get_by_role('button', name='Ricicla', exact=True).click()
    expect(ui('.bench .ghost')).to_have_count(2)
    lab.slide(4)
    lab.words('copia indica il vettore numerico: lo stesso di voti')
    lab.slide(5)
    lab.words('prima di cambiarlo R ne fa una copia per copia, e voti resta com’era')
    # A call: its environment, its value, and the way back.
    lab.slide(8)
    lab.words('Comincia media: nasce un ambiente con v = c(24, 30, 27)')
    assert ui('.call').count() == 2
    ui('#trace-step').click()
    lab.words('81 / 3 dà 27', timeout=30000)
    ui('#trace-step').click()
    lab.words('media restituisce 27', timeout=30000)
    ui('#trace-back').click()
    expect(ui('#trace-view .count')).to_contain_text('Passaggio 9 di')
    ui('#trace-last').click()
    lab.words('disegna un grafico nuovo')
    expect(ui('#step-line')).to_be_hidden()
    lab.slide(17)
    lab.words('entra la colonna lode')
    assert ui('.solid.table').count() == 1
    ui('#tab-plots').click()
    expect(ui('#plot-count')).to_have_text('1 / 1')
    # The workspace is that of an ordinary run: the console goes on from there, and functions are untouched.
    ui('#console-input').fill('media(c(1, 3)); media')
    ui('#console-input').press('Enter')
    expect(ui('#console-output')).to_contain_text('[1] 2')
    expect(ui('#console-output')).to_contain_text('sum(v) / length(v)')
    # A part of the script, with the numbers of its lines; what is edited no longer has a line marked.
    ui('#editor').fill(R + 'voti * 2\n')
    ui('#editor').evaluate(
        "e => { e.focus(); e.setSelectionRange(e.value.indexOf('voti * 2'), e.value.length); }"
    )
    ui('#run-slow').click()
    lab.words('24 * 2 dà 48', timeout=30000)
    expect(ui('#trace-view .step-code')).to_contain_text('riga 14')
    ui('#trace-first').click()
    expect(ui('#step-line')).to_be_visible()
    ui('#editor').press('End')
    ui('#editor').type(' ')
    expect(ui('#step-line')).to_be_hidden()
    # An error, a mistake in the text, and a script longer than its recording.
    lab.follow('x <- c(1, 2)\nlog("a")\n')
    expect(ui('#trace-play')).to_contain_text('Pausa', timeout=30000)
    ui('#trace-last').click()
    lab.words('Errore: non-numeric argument')
    expect(ui('#trace-view .step-next')).to_contain_text('Script interrotto da un errore')
    lab.follow('x <- c(1, 2\ny <- 3\n')
    expect(ui('#console-output')).to_contain_text('unexpected', timeout=30000)
    expect(ui('#tab-trace')).to_have_attribute('aria-selected', 'false')
    lab.follow('s <- 0\nfor (i in 1:3000) s <- s + i\ns\n')
    expect(ui('#trace-play')).to_contain_text('Pausa', timeout=60000)
    ui('#trace-last').click()
    expect(ui('#trace-view .step-next')).to_contain_text('La registrazione si ferma dopo')
    assert '[1] 4501500' in ui('#console-output').inner_text()
    lab.errors[:] = [text for text in lab.errors if 'unexpected' not in text]
    assert not lab.errors, lab.errors
    context.close()

    # On a phone, without movement for those who ask for it.
    context = browser.new_context(
        viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, reduced_motion='reduce'
    )
    lab = Reader(context, url)
    expect(lab.ui('#quick-slow')).to_be_enabled(timeout=90000)
    lab.follow(R, '#quick-slow')
    expect(lab.ui('#trace-play')).to_contain_text('Pausa', timeout=60000)
    lab.ui('#trace-play').tap()
    lab.slide(3)
    expect(lab.ui('.machine-drawing.tall .bench')).to_be_visible()
    assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not lab.errors, lab.errors
    context.close()
    report(
        'r: vettori e banco, filtri, copie, funzioni, tabelle, grafici, errori, script lunghi; portatile e telefono'
    )


JAVA = """import java.util.*;

public class Main {
    static class Punto {
        int x, y;
        Punto(int x, int y) { this.x = x; this.y = y; }
        void sposta(int dx) { x += dx; }
    }
    static class Pixel extends Punto {
        Pixel() { super(0, 0); }
        @Override void sposta(int dx) { x += 10 * dx; }
    }
    public static void main(String[] args) {
        Punto a = new Punto(1, 2), b = a;
        b.sposta(3);
        Punto p = new Pixel();
        p.sposta(1);
        int[] voti = {24, 30};
        voti[0]++;
        a = null;
        b = p;
        for (int v : voti) System.out.println(v);
        try { a.sposta(1); } catch (NullPointerException e) { System.out.println("preso"); }
    }
}
"""


def java(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('java')
    ui = lab.ui
    lab.write(JAVA)
    ui('#step').click()
    expect(ui('.count')).to_contain_text('Passaggio 0 di', timeout=180000)

    def at(line, text):
        """The first step on a line whose sentences contain a text."""
        for n in range(1, int(ui('.time').get_attribute('max')) + 1):
            lab.slide(n)
            if f'riga {line}' in ui('.step-code').inner_text() and text in ui('.step-words').inner_text():
                return n
        raise AssertionError(f'riga {line}: {text}')

    # An object with two names: the constructor, the shared reference, a change seen from both.
    at(6, 'Comincia il costruttore di Punto')
    at(14, 'b riceve un riferimento all’oggetto Punto, lo stesso di a')
    assert ui('.arrow').count() >= 2
    at(7, 'nel campo x il valore 1 diventa 4. La modifica si vede da')
    # The method depends on the object, not on the type of the variable.
    at(11, 'Comincia Pixel.sposta: this porta all’oggetto Pixel')
    at(19, 'in posizione 0 il valore 24 diventa 25')
    at(20, 'a ora vale null')
    at(21, 'il garbage collector può liberare la sua memoria')
    at(23, 'Viene lanciata NullPointerException')
    at(23, 'catch raccoglie NullPointerException')
    ui('#resume').click()
    lab.says('Programma terminato')
    assert ui('#output').text_content().count('preso') == 1, ui('#output').text_content()
    # A question, a breakpoint in the loop that reads, and a mistake of the compiler.
    lab.write(
        'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("Quanti? ");\n        int n = in.nextInt(), t = 0;\n        for (int i = 0; i < n; i++) {\n            int x = in.nextInt();\n            t += x;\n        }\n        System.out.println("totale " + t);\n    }\n}\n'
    )
    lab.stop_at('t += x')
    ui('#run').click()
    for value in ('2', '10'):
        expect(ui('#answer')).to_be_visible(timeout=90000)
        ui('#answer-field').fill(value)
        ui('#answer-field').press('Enter')
    lab.says('Fermo alla riga 9', timeout=30000)
    expect(lab.row('x')).to_have_text('10')
    ui('#resume').click()
    expect(ui('#answer')).to_be_visible(timeout=30000)
    ui('#answer-field').fill('5')
    ui('#answer-field').press('Enter')
    lab.says('Fermo alla riga 9', timeout=30000)
    ui('#resume').click()
    lab.says('Programma terminato', timeout=30000)
    assert ui('#output').inner_text().count('Quanti?') == 1 and 'totale 15' in ui('#output').inner_text()
    lab.write('public class Main { public static void main(String[] args) { int x = "a"; } }')
    ui('#step').click()
    lab.says('ci sono errori da correggere', timeout=90000)
    assert not lab.errors, lab.errors
    context.close()
    report(
        'java: oggetti e riferimenti, polimorfismo, eccezioni, garbage collector, domande e punti di arresto'
    )


MACHINES = {
    'assembly': """section .data
    testo db "ciao", 10
    conto dq 42
section .text
global _start
_start:
    mov rax, [conto]
    add rax, 8
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, 5
    syscall
    mov rax, 60
    mov rdi, 0
    syscall
""",
    'arm': """.data
testo: .ascii "ciao\\n"
conto: .quad 42
.text
.global _start
_start:
    ldr x1, =conto
    ldr x0, [x1]
    mov x0, #1
    ldr x1, =testo
    mov x2, #5
    mov x8, #64
    svc #0
    mov x0, #0
    mov x8, #93
    svc #0
""",
}


def computer(language):
    """The whole computer around a program in assembly: the board, its parts, the times, the start."""
    small = language == 'arm'

    def visit(browser, url):
        context = browser.new_context(viewport={'width': 1366, 'height': 900}, reduced_motion='reduce')
        lab = Follower(context, url).open(language)
        ui, page = lab.ui, lab.page
        lab.write(MACHINES[language])
        ui('#step').click()
        expect(ui('.level')).to_have_text(
            ['Programma', 'Processore', 'Memoria', 'Sistema', 'Dispositivi', 'Calcolatore'], timeout=60000
        )
        expect(ui('.lens')).to_be_hidden()
        view = beside(page, 'Scheda madre')
        expect(view.locator('.legs')).to_contain_text('Il programma arriva dal disco')
        # The names of the parts: another computer for ARM.
        expect(ui('.computer-scene .name-tag[data-part=ssd]')).to_contain_text(
            'Scheda microSD' if small else 'Disco SSD'
        )
        for _ in range(2 if small else 1):
            ui('#step').click()
        expect(view.locator('.legs')).to_contain_text('«conto»')
        expect(view.locator('.legs')).to_contain_text('Fino alla RAM')
        expect(ui('.computer .module.lit')).to_have_count(1)
        # A part of the drawing opens its own view, with the address of the program.
        ui('.computer .module.lit').dispatch_event('click')
        expect(ui('.view-row [data-view=ram]')).to_have_attribute('aria-pressed', 'true')
        expect(ui('.view-row [data-view=ram]')).to_be_focused()
        expect(view).to_contain_text('0x4')
        # The levels do not move when another one is chosen, and each one remembers its view.
        places = set()
        for k in range(6):
            ui('.level').nth(k).click()
            places.add(round(ui('.level').first.evaluate('e => e.offsetTop')))
        assert len(places) == 1, places
        ui('.level').nth(2).click()
        expect(ui('.view-row [data-view=ram]')).to_have_attribute('aria-pressed', 'true')
        # The write reaches the screen; the level of the devices opens on the one at work.
        for _ in range(5 if small else 6):
            ui('#step').click()
        expect(ui('.level.busy')).to_have_text(['Sistema', 'Dispositivi'])
        ui('.level').nth(0).click()
        ui('.level').nth(4).click()
        expect(ui('.view-row [data-view=schermo]')).to_have_attribute('aria-pressed', 'true')
        assert ui('.dots.fresh').count() >= 5, ui('.dots.fresh').count()
        beside(page, 'Scheda madre')
        expect(view.locator('.legs')).to_contain_text('Dal programma allo schermo')
        assert 'ciao' in ui('.computer .shown').all_text_contents()
        beside(page, 'Tempi')
        assert view.locator('tr.now').count() == ui('.times .solid.lit').count() >= 3
        # From the button to the program, seven stages.
        beside(page, 'Accensione')
        expect(view.locator('.stages li')).to_have_count(7)
        view.get_by_role('button', name='La memoria', exact=True).click()
        expect(view.locator('.stage-text')).to_contain_text('Il firmware interroga la RAM')
        view.get_by_role('button', name='Accendi', exact=True).click()
        expect(view.locator('.stage-text')).to_contain_text('./programma')
        assert not lab.errors, lab.errors
        context.close()
        # On a phone the picture follows the value, or shows everything.
        context = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        lab = Follower(context, url).open(language)
        ui, page = lab.ui, lab.page
        page.get_by_role('button', name='Codice', exact=True).click()
        lab.write(MACHINES[language])
        ui('#watch').click()
        expect(ui('.player')).to_be_visible(timeout=60000)
        beside(page, 'Scheda madre')
        expect(ui('.legs > li.now')).to_have_count(1, timeout=30000)
        page.get_by_role('button', name='Pausa', exact=True).locator('visible=true').first.click()
        wide = "document.querySelector('.computer').viewBox.baseVal.width"
        near = page.evaluate(wide)
        ui('.whole-view').click()
        assert page.evaluate(wide) > near * 1.2, (near, page.evaluate(wide))
        assert page.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0
        assert not lab.errors, lab.errors
        context.close()
        report(
            f'{language}: scheda madre, RAM, schermo, tempi e accensione dallo stesso programma, anche sul telefono'
        )

    return visit


VISITS = {
    'python': python,
    'cpp': cpp,
    'java': java,
    'r': r,
    'banco': bench,
    'assembly': computer('assembly'),
    'arm': computer('arm'),
}


def main():
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        for choice in sys.argv[1:] or [
            *VISITS,
            *('en/' + language for language in VISITS if language != 'banco'),
        ]:
            language, _, only = choice.partition(':')
            if language.startswith('en/'):
                follow(browser, url, language[3:], only, 'en/')
                continue
            if only != 'visita':
                follow(browser, url, language, only)
            # The rest of the visit to the simulators of the processor is in navigation.py.
            if not only or only == 'visita':
                VISITS[language](browser, url)
        browser.close()
    print('PASS: esecuzione passo per passo')


if __name__ == '__main__':
    main()
