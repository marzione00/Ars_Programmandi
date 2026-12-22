"""Runs the programs of the laboratory inside Pyodide: scripts, console, files, errors, figures."""
import ast
import builtins
import copy
import gc
import importlib
import importlib.util
import io
import linecache
import os
import random
import sys
import traceback
import types

HOME = '/progetto'
HERE = '<laboratorio>'
CONSOLE = '<console>'


class NeedInput(BaseException):
    """input() was called and the answer is not there yet: the program runs again after it is typed."""


class Leaving:
    """Takes a program that waits for input out of its code, whatever it does with the exceptions.

    An except: without a type, or a loop around it, would catch NeedInput and go on without the answer.
    From the moment the input is missing, every line that is about to run raises NeedInput again.
    """

    TOOL = 3

    def __init__(self):
        self.on = False
        sys.monitoring.use_tool_id(self.TOOL, 'laboratorio')
        sys.monitoring.register_callback(self.TOOL, sys.monitoring.events.LINE, self.line)

    @staticmethod
    def line(code, number):
        if code.co_filename == HERE:
            return sys.monitoring.DISABLE
        raise NeedInput

    def start(self):
        self.on = True
        sys.monitoring.set_events(self.TOOL, sys.monitoring.events.LINE)

    def stop(self):
        if self.on:
            sys.monitoring.set_events(self.TOOL, 0)
            sys.monitoring.restart_events()
            self.on = False


class Session:
    def __init__(self):
        self.namespace = self.fresh()
        self.input = ''
        self.position = 0
        self.closed = False
        self.count = 0
        self.image = None
        self.written = None  # characters written so far
        self.asked = None  # called when the program waits for a value, while it is recorded
        self.again = False
        self.saved = None
        self.leaving = Leaving()
        self.streams = sys.stdin, sys.stdout, sys.stderr
        self.limit = sys.getrecursionlimit()

    @staticmethod
    def fresh():
        module = types.ModuleType('__main__')
        module.__dict__['__builtins__'] = builtins
        sys.modules['__main__'] = module
        return module.__dict__

    # Standard input
    def read_line(self):
        if self.position >= len(self.input):
            if self.closed:
                return ''
            if self.asked:
                self.asked()
            self.leaving.start()
            raise NeedInput
        end = self.input.find('\n', self.position)
        end = len(self.input) if end < 0 else end + 1
        line = self.input[self.position:end]
        self.position = end
        return line

    def ask(self, prompt=''):
        sys.stdout.write(str(prompt))
        sys.stdout.flush()
        line = self.read_line()
        if not line:
            raise EOFError('EOF when reading a line')
        return line.rstrip('\n')

    # Files
    def put_files(self, files):
        wanted = set()
        for path, data in files:
            full = os.path.join(HOME, path)
            wanted.add(path)
            os.makedirs(os.path.dirname(full), exist_ok=True)
            data = bytes(data)
            try:
                with open(full, 'rb') as current:
                    if current.read() == data:
                        continue
            except OSError:
                pass
            with open(full, 'wb') as out:
                out.write(data)
        for path in self.files():
            if path not in wanted:
                os.remove(os.path.join(HOME, path))
        # Folders are not kept: a program that creates one finds the same situation when it runs again.
        for folder, names, entries in os.walk(HOME, topdown=False):
            if folder != HOME and not os.listdir(folder):
                os.rmdir(folder)
        self.stamps = self.files()

    def files(self):
        found = {}
        for folder, names, entries in os.walk(HOME):
            names[:] = [name for name in names if name != '__pycache__']
            for name in entries:
                full = os.path.join(folder, name)
                info = os.stat(full)
                found[os.path.relpath(full, HOME)] = (info.st_mtime_ns, info.st_size, info.st_ino)
        return found

    def changed(self):
        now = self.files()
        written = []
        for path, stamp in now.items():
            if self.stamps.get(path) != stamp:
                with open(os.path.join(HOME, path), 'rb') as data:
                    written.append((path, data.read()))
        return written, [path for path in self.stamps if path not in now]

    # What a program changes in the interpreter does not reach the next one. The random numbers start from
    # the tape of the page: a program that runs again after an answer meets the same ones.
    def restore(self):
        sys.stdin, sys.stdout, sys.stderr = self.streams
        builtins.input = self.ask
        sys.setrecursionlimit(self.limit)
        random.seed()
        numpy = sys.modules.get('numpy')
        if numpy is not None:
            numpy.random.seed()

    # Python writes the files still open when the program ends; here the interpreter goes on.
    @staticmethod
    def flush_files():
        kinds = (io.TextIOWrapper, io.BufferedWriter, io.BufferedRandom)
        for item in gc.get_objects():
            if type(item) in kinds:
                try:
                    if not item.closed and item.writable():
                        item.flush()
                except Exception:
                    pass

    # A command of the console works on variables that already exist. Before one that may ask for a value
    # they are set aside, so that running it again after the answer does not repeat its effects.
    def asks(self, text):
        if 'input' in text or 'stdin' in text:
            return True
        return any('input' in value.__code__.co_names for value in self.namespace.values() if type(value) is types.FunctionType)

    def set_aside(self):
        memo, kept = {id(self.namespace): self.namespace}, {}
        for name, value in self.namespace.items():
            try:
                kept[name] = value if isinstance(value, types.ModuleType) else copy.deepcopy(value, memo)
            except Exception:
                kept[name] = value
        return kept, random.getstate()

    def forget_modules(self):
        """The modules of the project are read again at every run, like the script."""
        for name, module in list(sys.modules.items()):
            origin = getattr(module, '__file__', None) or ''
            if origin.startswith(HOME + '/'):
                del sys.modules[name]
        importlib.invalidate_caches()
        linecache.clearcache()

    # Execution
    def prepare(self, entry):
        """A new program finds the interpreter as if it had just started."""
        self.restore()
        self.forget_modules()
        self.close_figures()
        self.namespace = self.fresh()
        self.namespace['__file__'] = entry
        os.chdir(HOME)
        folder = os.path.dirname(os.path.join(HOME, entry))
        sys.path[:] = [folder] + [p for p in sys.path if not p.startswith(HOME)]
        sys.argv = [entry]

    def script(self, entry, text):
        self.prepare(entry)
        return self.execute(lambda: self.compile(text, entry), self.namespace)

    def console(self, text):
        if self.again and self.saved:
            kept, state = self.saved
            self.namespace.clear()
            self.namespace.update(kept)
            random.setstate(state)
        else:
            self.count += 1
        self.saved = self.set_aside() if self.asks(text) else None
        name = f'<console {self.count}>'
        linecache.cache[name] = (len(text), None, [line + '\n' for line in text.split('\n')], name)
        os.chdir(HOME)
        return self.execute(lambda: self.compile(text, name, show=True), self.namespace)

    @staticmethod
    def compile(text, name, show=False):
        tree = compile(text, name, 'exec', ast.PyCF_ONLY_AST, dont_inherit=True)
        parts = []
        if show and tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Interactive([tree.body.pop()])
            parts.append(compile(tree, name, 'exec', dont_inherit=True))
            parts.append(compile(last, name, 'single', dont_inherit=True))
        else:
            parts.append(compile(tree, name, 'exec', dont_inherit=True))
        return parts

    def execute(self, prepare, namespace):
        status, code = 'ok', 0
        try:
            for part in prepare():
                exec(part, namespace)
            if self.leaving.on:
                raise NeedInput
            self.show_figures()
        except NeedInput:
            return 'input', 0, ''
        except BaseException as error:
            if self.leaving.on:
                return 'input', 0, ''
            return self.stopped(error)
        finally:
            self.leaving.stop()
            self.flush_files()
            for stream in self.streams[1:]:
                stream.flush()
        return status, code, ''

    def stopped(self, error):
        if isinstance(error, SystemExit):
            if error.code is None or isinstance(error.code, int):
                return 'ok', error.code or 0, ''
            print(error.code, file=self.streams[2])
            return 'ok', 1, ''
        if isinstance(error, KeyboardInterrupt):
            return 'limit', 1, ''
        self.report(error)
        return 'error', 1, self.missing(error)

    @staticmethod
    def missing(error):
        """Name of a package to install, when an import of the user failed for that."""
        if isinstance(error, ModuleNotFoundError) and error.name:
            return error.name.split('.')[0]
        return ''

    def report(self, error):
        seen = set()

        def clean(item):
            if item is None or id(item) in seen:
                return
            seen.add(id(item))
            frames = [f for f in item.stack if f.filename != HERE and '/_pyodide/' not in f.filename and '/pyodide/' not in f.filename]
            for frame in frames:
                if frame.filename.startswith(HOME + '/'):
                    frame.filename = frame.filename[len(HOME) + 1:]
            item.stack = traceback.StackSummary.from_list(frames) if not frames else self.summary(frames)
            if (getattr(item, 'filename', None) or '').startswith(HOME + '/'):  # a syntax error in a module
                item.filename = item.filename[len(HOME) + 1:]
            clean(item.__cause__)
            clean(item.__context__)
            for inner in getattr(item, 'exceptions', None) or ():
                clean(inner)

        trace = traceback.TracebackException.from_exception(error, compact=True)
        clean(trace)
        self.streams[2].write(''.join(trace.format(colorize=False)))

    @staticmethod
    def summary(frames):
        summary = traceback.StackSummary()
        summary.extend(frames)
        return summary

    # Variables, for the panel
    def variables(self):
        rows = []
        for name, value in self.namespace.items():
            if name.startswith('__') or isinstance(value, types.ModuleType):
                continue
            kind = type(value).__name__
            if isinstance(value, type):
                kind, text = 'classe', ''
            elif type(value) is types.FunctionType:
                code = value.__code__
                kind, text = 'funzione', '(' + ', '.join(code.co_varnames[:code.co_argcount]) + ')'
            else:
                try:
                    text = repr(value)
                except Exception as error:
                    text = f'<{type(error).__name__}>'
            try:
                shape = getattr(value, 'shape', None)
            except Exception:  # __getattr__ of the user can fail in any way
                shape = None
            size = ' × '.join(map(str, shape)) if isinstance(shape, tuple) else str(len(value)) if isinstance(value, (str, bytes, list, tuple, dict, set, frozenset, range)) else ''
            rows.append((name, kind, size, ' '.join(text.split())[:200]))
            if len(rows) >= 300:
                break
        return rows

    # Figures of matplotlib
    def show_figures(self):
        plots = sys.modules.get('matplotlib.pyplot')
        if plots is None or self.image is None:
            return
        for number in plots.get_fignums():
            buffer = io.BytesIO()
            plots.figure(number).savefig(buffer, format='png', dpi=110, bbox_inches='tight')
            self.image(buffer.getvalue())
        self.close_figures()

    @staticmethod
    def close_figures():
        plots = sys.modules.get('matplotlib.pyplot')
        if plots is not None:
            plots.close('all')


class Input(io.TextIOBase):
    def __init__(self, session):
        self.session = session

    def readable(self):
        return True

    def readline(self, size=-1):
        return self.session.read_line()

    def read(self, size=-1):
        parts = []
        while line := self.session.read_line():
            parts.append(line)
        return ''.join(parts)

    def __iter__(self):
        return self

    def __next__(self):
        line = self.session.read_line()
        if not line:
            raise StopIteration
        return line


class Figures:
    """The backend of matplotlib: plt.show() sends the figures to the page instead of opening a window.

    It is a finder and a loader, so the module exists only when matplotlib asks for it.
    """

    NAME = 'lab_figures'

    @classmethod
    def find_spec(cls, name, path=None, target=None):
        return importlib.util.spec_from_loader(name, cls) if name == cls.NAME else None

    @staticmethod
    def create_module(spec):
        return None

    @staticmethod
    def exec_module(module):
        from matplotlib.backend_bases import FigureManagerBase
        from matplotlib.backends.backend_agg import FigureCanvasAgg

        class FigureManager(FigureManagerBase):
            @classmethod
            def pyplot_show(cls, **options):
                session.show_figures()

        class FigureCanvas(FigureCanvasAgg):
            manager_class = FigureManager

        module.FigureManager, module.FigureCanvas = FigureManager, FigureCanvas


session = Session()
os.makedirs(HOME, exist_ok=True)
os.environ['MPLBACKEND'] = 'module://' + Figures.NAME
sys.stdin = Input(session)
session.streams = sys.stdin, sys.stdout, sys.stderr
builtins.input = session.ask
sys.meta_path.append(Figures)
