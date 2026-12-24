"""The entry page and the laboratories of R, Python, C++, Java and assembly (x86 and ARM), in Chromium with the real engines.

The pages are served over HTTPS under /Ars_Programmandi/, as on GitHub Pages, so that the service worker is active.
The lessons have their own suite, tests/browser/lessons.py.
"""

import io
import os
import re
import runpy
import shutil
import zipfile

from playwright.sync_api import expect, sync_playwright
from served import ROOT, SITE

serve = runpy.run_path(str(ROOT / 'tests/browser/bench_engine.py'))['serve']
NAMES = {
    'r': 'R',
    'python': 'Python',
    'cpp': 'C++',
    'java': 'Java',
    'assembly': 'Assembly x86',
    'arm': 'Assembly ARM',
}
# The boxes under the languages in the entry page: a language to open them with, and what they bring into sight.
SECTIONS = {
    'calcolatore': ('arm', '#panel-path h3:text-is("Come funziona un calcolatore")'),
    'sicurezza': ('cpp', '#panel-path h3:text-is("Scrivere codice sicuro")'),
    'esempi': ('python', '#example-search'),
}
ENDED = re.compile(r'^(?:Programma terminato|Programma fermato|Il programma (?:si è interrotto|non è stato))')
ANSWER = {
    'r': 'cat(6 * 7, "\\n")\n',
    'python': 'print(6 * 7)\n',
    'cpp': '#include <iostream>\nint main() { std::cout << 6 * 7 << "\\n"; }\n',
    'java': 'public class Main {\n    public static void main(String[] args) { System.out.println(6 * 7); }\n}\n',
    'assembly': 'section .data\nt db "42", 10\nsection .text\nglobal _start\n_start:\n mov rax, 1\n mov rdi, 1\n mov rsi, t\n mov rdx, 3\n syscall\n mov rax, 60\n mov rdi, 0\n syscall\n',
    'arm': '.data\nt: .ascii "42\\n"\n.text\n.global _start\n_start:\n mov x8, #64\n mov x0, #1\n ldr x1, =t\n mov x2, #3\n svc #0\n mov x8, #93\n mov x0, #0\n svc #0\n',
}
LOOP = {
    'r': 'repeat {\n}\n',
    'python': 'while True:\n    pass\n',
    'cpp': 'int main() { volatile int i = 0; while (true) i = i + 1; }\n',
    'java': 'public class Main {\n    public static void main(String[] args) { int i = 0; while (true) i++; }\n}\n',
    'assembly': 'section .text\nglobal _start\n_start:\n jmp _start\n',
    'arm': '.text\n.global _start\n_start:\n b _start\n',
}
# A program that writes without end, a short line at a time.
FLOOD = {
    'r': 'while (TRUE) print("acqua")\n',
    'python': 'while True:\n    print("acqua")\n',
    'cpp': '#include <iostream>\nint main() { while (true) std::cout << "acqua\\n"; }\n',
    'java': 'public class Main {\n    public static void main(String[] args) { while (true) System.out.println("acqua"); }\n}\n',
    'assembly': 'section .data\nt db "acqua", 10\nsection .text\nglobal _start\n_start:\n mov rax, 1\n mov rdi, 1\n mov rsi, t\n mov rdx, 6\n syscall\n jmp _start\n',
    'arm': '.data\nt: .ascii "acqua\\n"\n.text\n.global _start\n_start:\n mov x8, #64\n mov x0, #1\n ldr x1, =t\n mov x2, #6\n svc #0\n b _start\n',
}
# A mistake, the line it is on and the title of the explanation.
MISTAKE = {
    'r': ('x <- c(1, 2)\nprint(y)\n', 2, 'Nome sconosciuto'),
    'python': ('x = [1, 2]\nprint(x[5])\n', 2, 'Indice fuori'),
    'cpp': (
        '#include <iostream>\nint main() {\n    int a = 5\n    std::cout << a;\n}\n',
        3,
        'Manca un punto e virgola',
    ),
    'java': (
        'public class Main {\n    public static void main(String[] args) {\n        int[] v = new int[2];\n        v[2] = 1;\n    }\n}\n',
        4,
        'Indice fuori',
    ),
    'assembly': ('section .text\nglobal _start\n_start:\n mov rax, [rbx]\n', 4, ''),
    'arm': ('.text\n.global _start\n_start:\n ldr x0, [x1]\n', 4, ''),
}


def report(text):
    print('PASS ' + text, flush=True)


class Lab:
    def __init__(self, context, url):
        self.page, self.url, self.errors, self.outside, self.dialogs, self.accept = (
            context.new_page(),
            url,
            [],
            [],
            [],
            True,
        )
        self.ui = self.page.locator
        self.page.on('pageerror', lambda error: self.errors.append(str(error)))
        self.page.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' else None)
        self.page.on(
            'request',
            lambda r: self.outside.append(r.url) if not r.url.startswith((url, 'blob:', 'data:')) else None,
        )
        self.page.on('dialog', self.dialog)

    def dialog(self, dialog):
        self.dialogs.append(dialog.message)
        if dialog.type == 'prompt':
            dialog.accept(self.answer)
        else:
            dialog.accept() if self.accept else dialog.dismiss()

    def open(self, language):
        self.page.goto(f'{self.url}lab.html?linguaggio={language}')
        expect(self.ui('#status')).to_contain_text('Pronto')
        return self

    def write(self, code):
        self.ui('#editor').fill(code)

    def ended(self):
        expect(self.ui('#status')).to_have_text(ENDED, timeout=90000)
        return self.ui('#output').inner_text()

    def run(self, code=None):
        if code is not None:
            self.write(code)
        self.ui('#run').click()
        return self.ended()

    def saved(self):
        expect(self.ui('#saved')).to_have_text('Salvato nel browser')
        self.page.wait_for_timeout(600)

    def lesson(self, name):
        # The laboratory opens on the lesson of the exercise left open, if there is one.
        if self.button('← Percorso').count():
            self.button('← Percorso').click()
        self.button(name).click()

    def button(self, name, exact=False):
        return self.page.get_by_role('button', name=name, exact=exact)


def entry(lab):
    page = lab.page
    page.goto(lab.url)
    links = page.locator('#scelta h2 a')
    assert [links.nth(i).inner_text() for i in range(links.count())] == [*NAMES.values()]
    expect(page.locator('#again')).to_be_hidden()
    page.locator('#scelta-java').click(position={'x': 700, 'y': 60})
    expect(page).to_have_url(lab.url + 'lab.html?linguaggio=java')
    expect(page).to_have_title(re.compile('^Java'))
    page.goto(lab.url)
    expect(page.locator('#again')).to_have_text('Riprendi con Java')
    # The common lessons and the examples open from their boxes, in the last language or in the one that is chosen.
    last = 'java'
    for section, (chosen, place) in SECTIONS.items():
        box = page.locator('.machine-path').filter(has=page.locator('#' + section))
        for language in (last, chosen):
            page.goto(lab.url)
            expect(box.locator('.usual')).to_have_text(NAMES[last])
            if language == chosen:
                box.get_by_role('link', name=NAMES[chosen], exact=True).click()
            else:
                box.click(position={'x': 30, 'y': 30})
            expect(page).to_have_url(f'{lab.url}lab.html?linguaggio={language}&sezione={section}')
            expect(page.locator(place)).to_be_in_viewport()
        last = chosen
    # Addresses of the R workbench published before the choice of the language existed.
    for old, new in (('#guida', 'r.html#guida'), ('?notebook=1&v=2.3.2', 'r.html?notebook=1&v=2.3.2')):
        page.goto('about:blank')
        page.goto(lab.url + old)
        page.wait_for_url(lab.url + new)
    page.goto(lab.url + 'lab.html?linguaggio=cobol')
    page.wait_for_url(lab.url)
    # The theme lasts from one page to the next.
    page.locator('#theme').click()
    lab.open('python')
    assert page.locator('html').get_attribute('data-theme') == 'chiaro'
    page.locator('#theme').click()
    assert page.locator('html').get_attribute('data-theme') is None
    report(
        'entry page: six languages, the last one remembered, common lessons and examples, old addresses and theme kept'
    )


def basics(lab, language):
    ui = lab.ui
    lab.open(language)
    assert lab.run(ANSWER[language]).startswith('42'), ui('#output').inner_text()
    # A program without end is stopped and the next one runs.
    lab.write(LOOP[language])
    ui('#run').click()
    expect(ui('#status')).to_contain_text('In esecuzione', timeout=60000)
    ui('#stop').click()
    lab.ended()
    assert 'Programma fermato.' in ui('#output').inner_text()
    assert lab.run(ANSWER[language]).startswith('42')
    # So does one that never stops writing, without waiting for the reader.
    lab.write(FLOOD[language])
    ui('#run').click()
    expect(ui('#status')).to_contain_text('troppa uscita', timeout=90000)
    assert 'ha scritto' in ui('#output').inner_text()[-300:], ui('#output').inner_text()[-300:]
    assert lab.run(ANSWER[language]).startswith('42')
    code, line, title = MISTAKE[language]
    lab.run(code)
    expect(ui('#status')).to_have_attribute('data-error', 'true')
    expect(ui('#notes')).to_contain_text(title)
    lab.button(f'Vai alla riga {line}').click()
    assert ui('#editor').evaluate("e => e.value.slice(0, e.selectionStart).split('\\n').length") == line
    lab.saved()
    lab.page.reload()
    expect(ui('#editor')).to_have_value(code)
    report(f'{NAMES[language]}: run, stop, explained error, work found after a reload')


def keyboard_input(lab):
    ui = lab.ui
    programs = {
        'r': 'n <- as.integer(readline("n? "))\ncat(n * 2, " ", runif(1) < 2, "\\n", sep = "")\nm <- as.integer(readline("m? "))\ncat(n + m, "\\n", sep = "")\n',
        'python': 'import random\nn = int(input("n? "))\nprint(n * 2, random.random() < 2)\nm = int(input("m? "))\nprint(n + m)\n',
        'cpp': '#include <iostream>\nint main() {\n    int n, m;\n    std::cout << "n? ";\n    std::cin >> n;\n    std::cout << n * 2 << " 1\\nm? ";\n    std::cin >> m;\n    std::cout << n + m << "\\n";\n}\n',
        'java': 'import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner t = new Scanner(System.in);\n        System.out.print("n? ");\n        int n = t.nextInt();\n        System.out.print(n * 2 + " true\\nm? ");\n        System.out.println(n + t.nextInt());\n    }\n}\n',
    }
    for language, code in programs.items():
        lab.open(language)
        lab.write(code)
        ui('#run').click()
        for value in ('20', '3'):
            expect(ui('#answer')).to_be_visible(timeout=90000)
            ui('#answer-field').fill(value)
            ui('#answer-field').press('Enter')
        text = lab.ended()
        assert re.fullmatch(r'n\? 20\n40 \w+\nm\? 3\n23\n?', text, re.I), repr(text)
        # The values can also be prepared, and a program that waits can be abandoned.
        ui('#tab-input').click()
        ui('#input-field').fill('1\n2')
        assert lab.run().rstrip().endswith('3')
        ui('#tab-input').click()
        ui('#input-field').fill('')
        ui('#run').click()
        expect(ui('#answer')).to_be_visible(timeout=30000)
        ui('#stop').click()
        lab.ended()
    report('input: asked during the run, prepared in advance, abandoned')


def files(lab):
    ui, page = lab.ui, lab.page
    lab.open('python')
    lab.write(
        'with open("esito.txt", "w") as f:\n    f.write("quarantadue")\nimport aiuto\nprint(aiuto.doppio(21))\n'
    )
    lab.answer = 'aiuto.py'
    ui('#tab-files').click()
    lab.button('Nuovo file').click()
    lab.write('def doppio(n):\n    return 2 * n\n')
    lab.button('Apri programma.py').click()
    assert lab.run().startswith('42')
    expect(ui('#file-list')).to_contain_text('esito.txt')
    with page.expect_download() as download:
        lab.button('Scarica esito.txt').click()
    assert download.value.path().read_text() == 'quarantadue'
    with page.expect_download() as download:
        lab.button('Scarica progetto ZIP').click()
    archive = zipfile.ZipFile(download.value.path())
    assert {'programma.py', 'aiuto.py', 'esito.txt'} <= set(archive.namelist()), archive.namelist()
    # An archive made elsewhere: compressed, inside a folder, with files of the operating system.
    other = io.BytesIO()
    with zipfile.ZipFile(other, 'w', zipfile.ZIP_DEFLATED) as out:
        out.writestr('compito/programma.py', 'print("dal computer")\n')
        out.writestr('compito/dati/numeri.txt', '1 2 3\n' * 500)
        out.writestr('__MACOSX/compito/._programma.py', b'\0\1')
    lab.accept = False
    ui('#project-picker').set_input_files(
        {'name': 'compito.zip', 'mimeType': 'application/zip', 'buffer': other.getvalue()}
    )
    page.wait_for_timeout(300)
    expect(ui('#file-list')).to_contain_text('esito.txt')
    lab.accept = True
    ui('#project-picker').set_input_files(
        {'name': 'compito.zip', 'mimeType': 'application/zip', 'buffer': other.getvalue()}
    )
    expect(ui('#status')).to_have_text('Progetto aperto.')
    expect(ui('#file-list')).not_to_contain_text('esito.txt')
    assert lab.run().startswith('dal computer')
    for name, content in (('danno.zip', other.getvalue()[:-40]), ('testo.zip', b'non sono uno zip' * 10)):
        ui('#project-picker').set_input_files(
            {'name': name, 'mimeType': 'application/zip', 'buffer': content}
        )
        expect(ui('#status')).to_contain_text('archivio ZIP leggibile')
    expect(ui('#file-list')).to_contain_text('programma.py')
    report('files: new, imported module, written by a program, downloaded; ZIP saved and opened')


def exercises(lab):
    ui, page = lab.ui, lab.page
    for language, lesson, number, wrong, right in (
        (
            'python',
            'Prendere decisioni',
            0,
            'n = int(input())\nprint("positivo")\n',
            'n = int(input())\nprint("positivo" if n > 0 else "negativo" if n < 0 else "zero")\n',
        ),
        (
            'java',
            'Metodi',
            1,
            None,
            'public class Main {\n    static int vocali(String t) {\n        int n = 0;\n        for (char c : t.toLowerCase().toCharArray()) if ("aeiou".indexOf(c) >= 0) n++;\n        return n;\n    }\n    public static void main(String[] a) {}\n}\n',
        ),
        (
            'assembly',
            'Registri e istruzioni',
            1,
            None,
            'section .text\nglobal _start\nscambia:\n mov rax, rdi\n mov rdi, rsi\n mov rsi, rax\n ret\n_start:\n mov rax, 60\n syscall\n',
        ),
    ):
        lab.open(language)
        lab.lesson(lesson)
        exercise = page.locator('.exercise').nth(number)
        exercise.get_by_role('button', name='Apri nell’editor').click()
        expect(ui('#check')).to_be_visible()
        if wrong:
            lab.write(wrong)
        ui('#check').click()
        expect(exercise.locator('.failed')).to_be_visible(timeout=90000)
        expect(exercise.locator('.passed')).to_have_count(0)
        lab.write(right)
        ui('#check').click()
        expect(exercise.locator('.passed')).to_be_visible(timeout=90000)
        # After a reload the exercise is still the one being solved.
        lab.saved()
        page.reload()
        expect(ui('#check')).to_be_visible()
        expect(ui('#editor')).to_have_value(right)
    lab.button('Suggerimento').first.click()
    expect(page.locator('.hints li')).to_have_count(1)
    solution = lab.button('Mostra la soluzione').first
    solution.click()
    expect(lab.button('Nascondi la soluzione')).to_have_attribute('aria-expanded', 'true')
    report('exercises: refused, solved, found after a reload; hints and solution on request')


def python_console(lab):
    ui = lab.ui
    lab.open('python')
    lab.run('valori = [3, 1, 2]\n')
    ui('#tab-inspector').click()
    expect(ui('#inspector')).to_contain_text('valori')
    ui('#tab-output').click()

    def ask(code):
        ui('#console-field').fill(code)
        ui('#console-field').press('Enter')
        expect(ui('#console')).to_be_visible(timeout=30000)
        return ui('#output').inner_text()

    assert '[1, 2, 3]' in ask('sorted(valori)')
    assert 'ZeroDivisionError' in ask('1 / 0')
    # Neither the page nor the network are within reach of the program.
    text = ask(
        'import js; print([n for n in ("document", "fetch", "localStorage", "indexedDB") if hasattr(js, n)])'
    )
    assert text.rstrip().endswith('[]'), text[-300:]
    assert (
        'Error'
        in ask('import urllib.request; urllib.request.urlopen("https://example.com/")').split('>>>')[-1]
    )
    ui('#console-field').press('ArrowUp')
    assert 'urlopen' in ui('#console-field').input_value()
    assert 'numpy' not in ask('import sys; print("numpy" in sys.modules)').split('>>>')[-1].split('\n', 1)[1]
    assert lab.run('import numpy as np\nprint(np.arange(6).reshape(2, 3).sum(axis=0))\n').startswith(
        '[3 5 7]'
    )
    lab.accept = True
    lab.run('import pandas\n')
    expect(ui('#notes')).to_contain_text('Pacchetto da scaricare')
    assert not lab.outside, lab.outside  # nothing is downloaded before the user agrees
    report('Python: console, variables, NumPy, no access to the page or to the network')


def processor(lab):
    ui, page = lab.ui, lab.page
    lab.open('assembly')
    lab.write(
        'section .text\nglobal _start\n_start:\n mov rbx, 3\ngiro:\n dec rbx\n jnz giro\n mov rax, 60\n mov rdi, 7\n syscall\n'
    )
    page.keyboard.press('F10')
    expect(ui('#status')).to_contain_text('Pronto')
    ui('#step').click()
    rbx = page.locator('.registers tr').filter(has=page.get_by_role('rowheader', name='rbx', exact=True))
    expect(rbx.locator('.value')).to_have_text('3')
    ui('#step').click()
    expect(rbx.locator('.value')).to_have_text('2')
    ui('#back').click()
    expect(rbx.locator('.value')).to_have_text('3')
    expect(ui('.mark.current')).to_have_count(1)
    ui('#editor').evaluate("e => { const i = e.value.indexOf('jnz'); e.focus(); e.setSelectionRange(i, i); }")
    page.keyboard.press('F9')
    expect(ui('.mark.stop')).to_have_count(1)
    ui('#run').click()
    expect(ui('#status')).to_contain_text('Fermo alla riga 7')
    expect(rbx.locator('.value')).to_have_text('2')
    ui('#resume').click()
    expect(rbx.locator('.value')).to_have_text('1')
    ui('#breakpoint').click()
    ui('#resume').click()
    lab.ended()
    expect(ui('#status')).to_contain_text('codice 7')
    report('assembly: step, back, breakpoint, resume, exit code')


def arm(lab):
    ui, page = lab.ui, lab.page
    lab.open('arm')
    lab.write(
        '.text\n.global _start\n_start:\n mov x19, #3\ngiro:\n subs x19, x19, #1\n b.ne giro\n mov x8, #93\n mov x0, #7\n svc #0\n'
    )
    ui('#step').click()  # the program is loaded
    expect(ui('#status')).to_contain_text('Pronto')
    ui('#step').click()
    row = page.locator('.registers tr').filter(has=page.get_by_role('rowheader', name='x19', exact=True))
    expect(row.locator('.value')).to_have_text('3')
    ui('#step').click()
    expect(row.locator('.value')).to_have_text('2')
    ui('#back').click()
    expect(row.locator('.value')).to_have_text('3')
    ui('#editor').evaluate(
        "e => { const i = e.value.indexOf('b.ne'); e.focus(); e.setSelectionRange(i, i); }"
    )
    page.keyboard.press('F9')
    ui('#run').click()
    expect(ui('#status')).to_contain_text('Fermo alla riga 7')
    ui('#breakpoint').click()
    ui('#resume').click()
    lab.ended()
    expect(ui('#status')).to_contain_text('codice 7')
    # The processors do not share their projects.
    lab.saved()
    lab.open('assembly')
    assert 'x19' not in ui('#editor').input_value()
    lab.open('arm')
    assert 'x19' in ui('#editor').input_value()
    report('ARM: step, back, breakpoint, resume, exit code, a project of its own')


def collections(lab):
    ui, page = lab.ui, lab.page
    for language, asked in (
        ('r', 'regressione'),
        ('python', 'fattoriale'),
        ('cpp', 'puntatore'),
        ('java', 'coda'),
        ('assembly', 'stack'),
        ('arm', 'stack'),
    ):
        lab.open(language)
        ui('#tab-examples').click()
        cards = page.locator('#panel-examples .card')
        expect(cards.first).to_be_visible()
        themes = cards.count()
        total = int(page.locator('#panel-examples h2').inner_text().split()[0])
        assert themes >= 7 and total >= 60, (language, themes, total)
        search = page.locator('#example-search')
        search.fill('parola che non compare')
        expect(page.locator('#panel-examples .found')).to_have_text('Nessun esempio con queste parole.')
        search.fill(asked.upper())
        expect(cards.first).to_be_visible()
        # The example found is the one in view, and it opens as a file of its own beside those of the user.
        cards.first.click()
        expect(page.locator('.sample-program').first).to_be_visible()
        name = page.evaluate('document.activeElement.textContent')
        shown = (
            page.locator('.sample-program')
            .filter(has=page.get_by_role('heading', name=name, exact=True))
            .first
        )
        expect(shown).to_be_in_viewport()
        shown.get_by_role('button', name='Prova nell’editor').click()
        # The comments stand beside the code in the page, and inside the program in the editor.
        written = [line.strip() for line in ui('#editor').input_value().split('\n') if line.strip()]
        code = [line for line in written if not re.match(r'#(?!include)|//|;', line)]
        assert len(written) - len(code) >= len(code) / 2, (language, name, 'comments')
        assert code == [
            line.strip()
            for part in shown.locator('.example').last.locator('code').all()
            for line in part.inner_text().split('\n')
            if line.strip()
        ], (language, name)
        lab.run()
        assert ui('#status').get_attribute('data-error') != 'true', (
            language,
            name,
            ui('#output').inner_text(),
        )
        ui('#tab-examples').click()
        shown.get_by_role('button', name='Al rallentatore').first.click()
        expect(ui('#widen')).to_have_text('Mostra lezioni ed esempi', timeout=90000)
        ui('#widen').click()
        expect(shown).to_be_visible()
        page.locator('#panel-examples').get_by_role('button', name='← Temi').click()
        expect(search).to_have_value(asked.upper())  # the search is still the one left
        search.fill('')
        expect(cards).to_have_count(themes)
    report('examples: themes, search, an example open in the editor, run and watched, in six laboratories')


def two_tabs(context, url):
    first, second = Lab(context, url).open('java'), Lab(context, url)
    first.write('// prima\n')
    first.saved()
    second.page.goto(url + 'lab.html?linguaggio=java')
    expect(second.ui('#elsewhere')).to_be_visible(timeout=15000)
    second.write('// seconda\n')
    second.page.wait_for_timeout(700)
    first.write('// prima, modificata\n')
    second.ui('#save-here').click()
    expect(first.ui('#elsewhere')).to_be_visible(timeout=15000)
    expect(second.ui('#elsewhere')).to_be_hidden(timeout=15000)
    expect(second.ui('#editor')).to_have_value('// prima, modificata\n')
    third = Lab(context, url).open('python')  # another language is another record
    expect(third.ui('#elsewhere')).to_be_hidden()
    for lab in (first, second, third):
        assert not lab.errors, lab.errors
        lab.page.close()
    report('two tabs: one saves, the other can take its place without losing the last changes')


def phone(browser, url):
    context = browser.new_context(viewport={'width': 375, 'height': 760}, has_touch=True, is_mobile=True)
    lab = Lab(context, url)
    lab.page.goto(url)
    wide = 'document.documentElement.scrollWidth <= innerWidth'
    assert lab.page.evaluate(wide)
    lab.open('assembly')
    lab.button('Registri e istruzioni').tap()
    lab.button('Prova nell’editor l’esempio 1').tap()
    expect(lab.ui('#editor')).to_be_visible()
    lab.ui('#step').tap()
    # On a phone the processor covers the editor: its commands are repeated beside the registers.
    expect(lab.ui('.registers')).to_be_visible()
    lab.ui('#near-steps').get_by_role('button', name='Passo').tap()
    expect(lab.ui('.step-text')).to_contain_text('mov rax, 7')
    assert lab.page.evaluate(wide)
    lab.open('python')
    lab.page.locator('.areas-bar').get_by_role('button', name='Codice').tap()
    lab.ui('#editor').fill('')
    lab.ui('#symbols').get_by_role('button', name='Inserisci (', exact=True).tap()
    assert lab.ui('#editor').input_value().startswith('(')
    lab.write('print(input())\n')
    lab.ui('#run').tap()
    expect(lab.ui('#answer')).to_be_visible(timeout=60000)
    assert lab.page.evaluate(wide) and not lab.errors, lab.errors
    context.close()
    report('phone: one part at a time, nothing wider than the screen, commands and symbols within reach')


def offline(context, url):
    lab = Lab(context, url).open('java')
    lab.page.evaluate('navigator.serviceWorker.ready.then(() => 1)')
    lab.open('r')
    assert lab.page.evaluate('Boolean(navigator.serviceWorker.controller)')
    lab.open('java')
    lab.run(ANSWER['java'])
    lab.lesson('Struttura di un programma')
    context.set_offline(True)
    # R asks for the files of its library while it works: without network the page says so and goes on.
    lab.open('r')
    lab.lesson('Primi passi')
    lab.write(ANSWER['r'])
    lab.ui('#run').click()
    expect(lab.ui('#status')).to_contain_text('Controlla la rete', timeout=60000)
    expect(lab.ui('#run')).to_be_enabled()
    lab.open('java')
    assert lab.run(ANSWER['java']).startswith('42')
    lab.lesson('Struttura di un programma')
    expect(lab.page.locator('.prose').first).to_contain_text('metodo')
    lab.page.goto(url)
    expect(lab.page.locator('#scelta')).to_be_visible()
    context.set_offline(False)
    # The local data disappear on request, for every language.
    lab.open('java')
    lab.ui('#tab-files').click()
    lab.ui('#erase').click()
    lab.page.wait_for_url(url)
    left = lab.page.evaluate("""async () => [
      ...(await caches.keys()).filter(key => key.endsWith(':laboratori')), ...['lab-linguaggio', 'lab-tema'].filter(key => localStorage.getItem(key) !== null),
      ...await new Promise(yes => { const open = indexedDB.open('Laboratorio-linguaggi-v1'); open.onsuccess = () => {
        const all = open.result.transaction('progetti').objectStore('progetti').getAllKeys(); all.onsuccess = () => { open.result.close(); yes(all.result); }; }; })]""")
    assert left == [], left
    lab.page.close()
    report('offline: a laboratory already used works without network; local data erased on request')


def main():
    with serve(SITE) as (url, pin), sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--ignore-certificate-errors-spki-list=' + pin],
        )
        context = browser.new_context(viewport={'width': 1366, 'height': 820}, accept_downloads=True)
        lab = Lab(context, url)
        entry(lab)
        for language in NAMES:
            basics(lab, language)
        keyboard_input(lab)
        files(lab)
        exercises(lab)
        python_console(lab)
        processor(lab)
        arm(lab)
        collections(lab)
        assert not lab.errors and not lab.outside, (lab.errors, lab.outside)
        lab.page.close()
        two_tabs(context, url)
        phone(browser, url)
        offline(context, url)
        print('Browser:', browser.version, flush=True)
        browser.close()
    print('PASS: laboratori di R, Python, C++, Java e assembly, x86 e ARM')


if __name__ == '__main__':
    main()
