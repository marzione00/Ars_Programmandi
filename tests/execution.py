"""The execution of a program followed one step at a time, in the laboratories that record it.

Every example of the lessons, every solution and a set of difficult programs must behave as in an ordinary
run; then a visit to the page: slow motion, bar of the time, questions, breakpoints, long programs, phone.
Arguments choose the languages, for example: python3 tests/execution.py python
A second word after a colon restricts the programs: python3 tests/execution.py python:gen
"""
import os
import runpy
import shutil
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(os.environ.get('LAB_R_ROOT', Path(__file__).resolve().parents[1])).resolve()
common = runpy.run_path(str(ROOT / 'tests/navigation.py'))
Student, serve, report = (common[name] for name in ('Student', 'serve', 'report'))


def follow(browser, url, language, only):
    page = browser.new_page()
    page.goto(f'{url}lab.html?linguaggio={language}')
    result = page.evaluate("async ([id, only]) => (await import(new URL('tests/lessons-run.mjs', location.href).href)).follow(id, only)", [language, only])
    page.close()
    assert not result['problems'], '\n'.join(result['problems'])
    count = result['count']
    report(f"{language}: {count['programs']} programmi, {count['steps']} passaggi come in un’esecuzione ordinaria")


class Follower(Student):
    def slide(self, n):
        self.ui('.time').evaluate("(e, n) => { e.value = n; e.dispatchEvent(new Event('input')); }", n)

    def pace(self, name):
        self.ui('.machine-bar select').select_option(name)

    def stop_at(self, text):
        self.ui('#editor').evaluate('(e, text) => { e.focus(); const at = e.value.indexOf(text); e.setSelectionRange(at, at); }', text)
        self.page.keyboard.press('F9')

    def phase(self, name):
        return self.ui('.phases').get_by_role('button', name=name, exact=True)

    def words(self, text, **more):
        expect(self.ui('.step-words')).to_contain_text(text, **more)

    def says(self, text, **more):
        expect(self.ui('#status')).to_contain_text(text, **more)

    def row(self, name):
        """The value of a name in the tables under the drawing."""
        return self.page.locator('#inspector .data tr').filter(has=self.page.get_by_role('rowheader', name=name, exact=True)).locator('.value').first


PYTHON = '''def media(v):
    s = 0
    for x in v:
        s = s + x
    return s / len(v)

a = [7, 9]
b = a
b.append(8)
print("media", media(a))
'''


def python(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('python')
    ui, page = lab.ui, lab.page
    lab.write(PYTHON)
    # Slow motion: phases with their colours, sentences with the values of this program.
    ui('#watch').click()
    expect(ui('#watch')).to_have_text('Pausa', timeout=90000)
    expect(ui('#study')).to_be_hidden()
    lab.words('Python registra la funzione media')
    lab.words('Nasce in memoria una lista con 2 elementi', timeout=8000)
    names = ui('.phases .phase').all_text_contents()
    assert names == ['Legge, non usata', 'Valuta, non usata', 'Chiama, non usata', 'Crea', 'Assegna', 'Stampa, non usata'], names
    assert len(set(ui('.phases .phase').evaluate_all("all => all.map(e => getComputedStyle(e).getPropertyValue('--phase'))"))) == 6
    lab.words('b indica la lista: lo stesso oggetto di a', timeout=12000)
    ui('#watch').click()
    lab.says('In pausa alla riga 9')
    # One step, then any point of the time; the names of the same object change together.
    ui('#step').click()
    lab.words('La modifica si vede da a e b', timeout=8000)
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
    expect(ui('.machine-drawing')).to_be_hidden()
    ui('#tab-output').click()
    ui('#console-field').fill('media([1, 2])')
    ui('#console-field').press('Enter')
    expect(ui('#output')).to_contain_text('1.5')

    # Questions: the execution goes on from where it was, without repeating what is on the screen.
    lab.write('n = int(input("Quanti? "))\nt = 0\nfor i in range(n):\n    t += int(input(f"Valore {i}: "))\nprint("totale", t)\n')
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
    # An error: where it starts, how it goes through the calls, and its explanation as in an ordinary run.
    lab.write('def f(x):\n    return 10 / x\n\ntry:\n    f(0)\nexcept ZeroDivisionError:\n    print("zero")\nf("a")\n')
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
    context = browser.new_context(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    lab = Follower(context, url).open('python')
    lab.page.locator('.areas-bar').get_by_role('button', name='Codice').tap()
    lab.write(PYTHON)
    lab.ui('#watch').tap()
    expect(lab.ui('.machine-drawing.tall')).to_be_visible(timeout=90000)
    lab.ui('#near-steps').get_by_role('button', name='Pausa').tap()
    lab.says('In pausa')
    assert lab.page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not lab.errors, lab.errors
    context.close()
    report('python: rallentatore, tempo, domande, punti di arresto, programmi lunghi, errori, moduli; portatile e telefono')


CPP = '''#include <iostream>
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
'''


def cpp(browser, url):
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    lab = Follower(context, url).open('cpp')
    ui = lab.ui
    lab.write(CPP)
    ui('#step').click()
    expect(ui('.count')).to_have_text('Passaggio 0 di 16', timeout=120000)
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
    lab.write('#include <iostream>\nint main() {\n    int v[3] = {1, 2, 3}, i = 3;\n    std::cout << "prima\\n";\n    std::cout << v[i];\n}\n')
    ui('#step').click()
    lab.pace('rapida')
    ui('#watch').click()
    lab.says('Il programma si è interrotto con un errore', timeout=60000)
    expect(lab.phase('Errore')).to_be_visible()
    ui('#tab-output').click()
    text = ui('#output').inner_text()
    assert 'main.cpp:5:18: runtime error: index 3 out of bounds' in text, text
    # Questions, breakpoints, and a program with an error of the compiler.
    lab.write('#include <iostream>\nint main() {\n    int n, t = 0, x;\n    std::cout << "Quanti? ";\n    std::cin >> n;\n    for (int i = 0; i < n; i++) {\n        std::cin >> x;\n        t += x;\n    }\n    std::cout << "totale " << t;\n}\n')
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


VISITS = {'python': python, 'cpp': cpp}


def main():
    with serve(ROOT) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
                                             args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin])
        for choice in sys.argv[1:] or VISITS:
            language, _, only = choice.partition(':')
            if only != 'visita':
                follow(browser, url, language, only)
            if not only or only == 'visita':
                VISITS[language](browser, url)
        browser.close()
    print('PASS: esecuzione passo per passo')


if __name__ == '__main__':
    main()
