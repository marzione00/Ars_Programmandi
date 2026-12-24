"""Records the execution of a program one step at a time, for the drawing of the laboratory.

It runs in the same module as lab.py. The program is compiled from its own syntax tree, in which every
statement announces itself and every expression hands over its value: the positions stay those of the
source, so that errors and tracebacks do not change. Nothing here calls the methods of the objects of the
user, which could have effects of their own.
"""

import collections
import enum
import json
import opcode
import time
import warnings

LIMIT = 2000  # steps of a recording: to go further it starts again from there
SECONDS = 12
OBJECTS = 40
ITEMS = 40
NAMES = 30
FRAMES = 6
VALUES = 60
SEND = opcode.opmap['SEND']

SPOKEN = (
    ast.Name,
    ast.Attribute,
    ast.Subscript,
    ast.BinOp,
    ast.UnaryOp,
    ast.BoolOp,
    ast.Compare,
    ast.Call,
    ast.IfExp,
    ast.JoinedStr,
    ast.NamedExpr,
)
WHOLE = (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp, ast.Lambda)
FUNCTIONS = (ast.FunctionDef, ast.AsyncFunctionDef)


def again(*given, **options):
    """compile(), for a text whose warnings have already been given."""
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')
        return compile(*given, **options)


class Instrument(ast.NodeTransformer):
    """Adds the announcements to the tree of a file."""

    def __init__(self, observer, path, text):
        self.observer, self.path = observer, path
        self.rows = [line.encode() for line in text.split('\n')]
        self.statement = -1

    # Columns are counted in bytes by the tree and in characters by the page.
    def column(self, line, offset):
        row = self.rows[line - 1] if line <= len(self.rows) else b''
        return len(row[:offset].decode(errors='replace'))

    def place(self, node):
        return (
            node.lineno,
            self.column(node.lineno, node.col_offset),
            node.end_lineno,
            self.column(node.end_lineno, node.end_col_offset),
        )

    def add(self, node, kind, detail=None, until=None):
        line, column, end, last = self.place(node)
        number = len(self.observer.statements)
        self.observer.statements.append((self.path, line, column, end, last, kind, detail))
        for row in range(line, (until or end) + 1):
            self.observer.lines.setdefault((self.path, row), number)
        return number

    @staticmethod
    def call(name, number, node, *arguments):
        made = ast.Call(ast.Name(name, ast.Load()), [ast.Constant(number), *arguments], [])
        return ast.fix_missing_locations(ast.copy_location(made, node))

    def announce(self, number, node):
        return ast.copy_location(ast.Expr(self.call('__lab_s__', number, node)), node)

    def first(self, number, node):
        """The statement announces itself before this expression: __lab_s__ gives None."""
        return ast.copy_location(ast.BoolOp(ast.Or(), [self.call('__lab_s__', number, node), node]), node)

    # Expressions
    def visit(self, node):
        if isinstance(node, WHOLE):
            if isinstance(node, (ast.GeneratorExp, ast.Lambda)):
                return node
            return self.spoken(node, node)
        if isinstance(node, SPOKEN) and isinstance(getattr(node, 'ctx', None), (ast.Load, type(None))):
            if isinstance(node, ast.UnaryOp) and isinstance(node.operand, ast.Constant):
                return node
            place = node, getattr(node, 'value', None), getattr(node, 'slice', None)
            return self.spoken(self.inside(node), *place)
        return self.generic_visit(node)

    def inside(self, node):
        if isinstance(node, ast.Call):
            # The function itself is not a value to show; the object of a method is.
            if isinstance(node.func, ast.Attribute):
                node.func.value = self.visit(node.func.value)
            elif not isinstance(node.func, ast.Name):
                node.func = self.visit(node.func)
            node.args = [self.visit(item) for item in node.args]
            for word in node.keywords:
                word.value = self.visit(word.value)
            return node
        return self.generic_visit(node)

    # base and index: the parts of voti[2] or of anna.voto, to find the place in the object.
    def spoken(self, made, node, base=None, index=None):
        detail = None
        if isinstance(node, ast.Attribute):
            detail = [self.number_of(base), node.attr]
        elif isinstance(node, ast.Subscript):
            detail = [self.number_of(base), self.key(index)]
        number = len(self.observer.nodes)
        self.observer.nodes.append((self.statement, *self.place(node), type(node).__name__, detail))
        self.numbers[id(node)] = number
        return self.call('__lab_v__', number, node, made)

    def number_of(self, node):
        return self.numbers.get(id(node), -1)

    def key(self, node):
        """The number of the expression used as an index, or the text of a constant."""
        if isinstance(node, ast.Constant):
            return short(node.value)
        if isinstance(node, ast.UnaryOp) and isinstance(node.operand, ast.Constant):
            return ast.unparse(node)
        return self.number_of(node)

    # Statements
    def body(self, items):
        made = []
        for node in items:
            made.extend(self.one(node))
        return made

    def parts(self, node, *names):
        for name in names:
            value = getattr(node, name)
            if value is not None:
                setattr(
                    node,
                    name,
                    self.visit(value) if isinstance(value, ast.AST) else [self.visit(item) for item in value],
                )

    def one(self, node):
        kind = type(node).__name__
        if (
            isinstance(node, (ast.Global, ast.Nonlocal))
            or isinstance(node, ast.ImportFrom)
            and node.module == '__future__'
        ):
            return [node]
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
            return [node]
        blocks = [
            name for name in ('body', 'orelse', 'finalbody', 'handlers', 'cases') if getattr(node, name, None)
        ]
        header = (
            max(
                node.lineno,
                min(getattr(getattr(node, name)[0], 'lineno', node.lineno + 1) for name in blocks) - 1,
            )
            if blocks
            else None
        )
        outer, self.statement = self.statement, len(self.observer.statements)
        self.numbers = {}
        number = self.add(node, kind, None, header)
        if isinstance(node, FUNCTIONS):
            first = min([node.lineno, *(item.lineno for item in node.decorator_list)])
            self.observer.functions[self.path, first, node.name] = number
            self.finish(number, [node.name])
            node.body = self.body(node.body)
        elif isinstance(node, ast.ClassDef):
            self.finish(number, [node.name])
            self.methods(node)
        elif isinstance(node, (ast.For, ast.AsyncFor)):
            node.iter = self.visit(node.iter)
            self.finish(number, self.targets(node.target))
            node.iter = self.first(number, node.iter)
            if isinstance(node, ast.For):
                node.iter = self.call('__lab_f__', number, node.iter, node.iter)
            self.blocks(node)
            self.statement = outer
            return [node]
        elif isinstance(node, ast.While):
            node.test = self.first(number, self.visit(node.test))
            self.blocks(node)
            self.statement = outer
            return [node]
        elif isinstance(node, ast.If):
            node.test = self.visit(node.test)
            self.blocks(node)
        elif isinstance(node, ast.Match):
            node.subject = self.visit(node.subject)
            for case in node.cases:
                case.body = self.body(case.body)
        elif isinstance(node, (ast.Try, ast.TryStar)):
            for handler in node.handlers:
                caught = self.add(
                    handler,
                    'Except',
                    [[handler.name] if handler.name else [], None],
                    max(handler.lineno, handler.body[0].lineno - 1),
                )
                handler.body = [self.announce(caught, handler), *self.body(handler.body)]
            self.blocks(node)
            self.statement = outer
            return [node]
        elif isinstance(node, (ast.With, ast.AsyncWith)):
            for item in node.items:
                item.context_expr = self.visit(item.context_expr)
            self.finish(
                number,
                [
                    name
                    for item in node.items
                    if item.optional_vars
                    for name in self.targets(item.optional_vars)
                ],
            )
            node.body = self.body(node.body)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            self.finish(
                number,
                [],
                ', '.join(item.name for item in node.names)
                if isinstance(node, ast.Import)
                else node.module or '.',
            )
        else:
            targets = getattr(node, 'targets', None) or [
                target for target in [getattr(node, 'target', None)] if target is not None
            ]
            operation = type(node.op).__name__ if isinstance(node, ast.AugAssign) else None
            changed = [place for target in targets for place in self.places(target)]
            node = self.generic_visit(node)
            self.finish(number, [name for target in targets for name in self.targets(target)], operation)
            self.observer.changes[number] = [
                (self.number_of(base), key if isinstance(key, str) else self.key(key))
                for base, key in changed
            ]
        self.statement = outer
        return [self.announce(number, node), node]

    def blocks(self, node):
        for name in ('body', 'orelse', 'finalbody'):
            if getattr(node, name, None):
                setattr(node, name, self.body(getattr(node, name)))

    def methods(self, node):
        for item in node.body:
            if isinstance(item, FUNCTIONS):
                first = min([item.lineno, *(part.lineno for part in item.decorator_list)])
                self.observer.functions[self.path, first, item.name] = self.add(
                    item, 'FunctionDef', [[item.name], None], max(item.lineno, item.body[0].lineno - 1)
                )
                item.body = self.body(item.body)
            elif isinstance(item, ast.ClassDef):
                self.methods(item)

    def finish(self, number, names, more=None):
        path, line, column, end, last, kind, _ = self.observer.statements[number]
        self.observer.statements[number] = path, line, column, end, last, kind, [names, more]

    @staticmethod
    def targets(node):
        return [
            item.id
            for item in ast.walk(node)
            if isinstance(item, ast.Name) and not isinstance(item.ctx, ast.Load)
        ]

    @staticmethod
    def places(node):
        """Elements and attributes that receive a value: the object, and which part of it."""
        return [
            (item.value, item.attr if isinstance(item, ast.Attribute) else item.slice)
            for item in ast.walk(node)
            if isinstance(item, (ast.Attribute, ast.Subscript)) and not isinstance(item.ctx, ast.Load)
        ]


def is_a(value, *kinds):
    """Like isinstance, which however may ask the object, and so run the code of the user."""
    return issubclass(type(value), kinds)


def about(kind, what):
    """An attribute of a class as Python keeps it, whatever its metaclass answers."""
    return type.__dict__[what].__get__(kind)


def short(value, room=40, depth=0):
    """The text of a value, without calling the methods written by the user."""
    kind = type(value)
    if value is None or kind is bool or value is Ellipsis:
        return repr(value)
    if is_a(value, enum.Enum):
        return f'{about(kind, "__name__")}.{object.__getattribute__(value, "_name_")}'
    if is_a(value, int):
        if int.bit_length(value) > 400:
            return f'intero di {int(int.bit_length(value) * 0.30103) + 1} cifre circa'
        text = int.__repr__(value)
        return text if len(text) <= room else text[: room - 1] + '…'
    if is_a(value, float):
        return float.__repr__(value)
    if is_a(value, complex):
        return complex.__repr__(value)
    if is_a(value, str, bytes):
        base = str if is_a(value, str) else bytes
        cut = base.__len__(value) > room
        text = base.__repr__(base.__getitem__(value, slice(0, room)))
        return text[:-1] + '…' + text[-1] if cut else text
    if is_a(value, type):
        return 'classe ' + about(value, '__name__')
    if kind is types.FunctionType:
        return 'funzione'
    if kind in (types.MethodType, types.BuiltinFunctionType, types.MethodWrapperType):
        return 'metodo' if kind is types.MethodType else 'funzione di Python'
    if is_a(value, BaseException):
        return failure(value)
    numpy = sys.modules.get('numpy')
    if numpy is not None and is_a(value, numpy.generic):
        return short(value.item(), room, depth)
    name, module = about(kind, '__name__'), about(kind, '__module__')
    if (module, name) in SAFE:
        return cut_text(repr(value), room)
    parts = sequence(value)
    if parts is not None:
        opening, closing, items, size = parts
        if depth > 1:
            return opening + ('…' if size else '') + closing
        texts, used = [], 0
        for item in items:
            text = short(item, 16, depth + 1)
            if used + len(text) > room - 6:
                break
            texts.append(text)
            used += len(text) + 2
        rest = '…' if len(texts) < size else ',' if kind is tuple and size == 1 else ''
        return opening + ', '.join(texts) + (', ' if texts and rest == '…' else '') + rest + closing
    pairs = mapping(value)
    if pairs is not None:
        if depth:
            return '{…}' if pairs else '{}'
        texts, used = [], 0
        for key, item in pairs.items():
            text = f'{short(key, 14, 2)}: {short(item, 14, 2)}'
            if used + len(text) > room - 6:
                texts.append('…')
                break
            texts.append(text)
            used += len(text) + 2
        return '{' + ', '.join(texts) + '}'
    if name in ('DataFrame', 'Series') and str(module).startswith('pandas.'):
        return f'{name} ' + ' × '.join(map(str, value.shape))
    return name


def cut_text(text, room):
    return text if len(text) <= room else text[: room - 1] + '…'


def failure(error):
    """The name of an error with its message, when the message is made of simple values."""
    name = about(type(error), '__name__')
    values = BaseException.args.__get__(error)
    if not values:
        return name
    if is_a(error, KeyError):
        return f'{name}: {short(values[0], 80)}'
    if is_a(error, OSError) and len(values) > 1:
        return f'{name}: {values[1]}'
    return f'{name}: ' + ', '.join(
        str.__str__(item)[:160] if is_a(item, str) else short(item, 80) for item in values[:3]
    )


# Objects of the library whose text is made without the help of the program.
SAFE = {
    ('datetime', 'date'),
    ('datetime', 'datetime'),
    ('datetime', 'timedelta'),
    ('datetime', 'time'),
    ('decimal', 'Decimal'),
    ('fractions', 'Fraction'),
    ('pathlib', 'PosixPath'),
    ('builtins', 'range'),
    ('builtins', 'slice'),
}


def sequence(value):
    """How a sequence or a set is written, its first elements and how many they are."""
    for base, opening, closing in ((list, '[', ']'), (tuple, '(', ')'), (collections.deque, 'deque([', '])')):
        if is_a(value, base):
            size = base.__len__(value)
            return opening, closing, [item for item, _ in zip(base.__iter__(value), range(ITEMS))], size
    for base in (set, frozenset):
        if is_a(value, base):
            size = base.__len__(value)
            return (
                '{' if size else 'set(',
                '}' if size else ')',
                [item for item, _ in zip(base.__iter__(value), range(ITEMS))],
                size,
            )
    numpy = sys.modules.get('numpy')
    if numpy is not None and type(value) is numpy.ndarray:
        rows = value[:ITEMS].tolist() if value.ndim else [value.item()]
        return 'array([', '])', rows, len(value) if value.ndim else 1
    return None


def mapping(value):
    if is_a(value, dict):
        return {key: dict.__getitem__(value, key) for key, _ in zip(dict.__iter__(value), range(ITEMS))}
    return None


def attributes(value):
    """What an object of a class of the user contains, or None for the objects of the libraries."""
    kind = type(value)
    module = about(kind, '__module__')
    if kind is not types.SimpleNamespace and module != '__main__':
        source = getattr(sys.modules.get(module), '__file__', None) or ''
        if not source.startswith(HOME + '/'):
            return None
    found = {}
    for base in reversed(about(kind, '__mro__')):
        slots = about(base, '__dict__').get('__slots__', ())
        for name in (slots,) if isinstance(slots, str) else tuple(slots):
            hidden = (
                f'_{about(base, "__name__").lstrip("_")}{name}'
                if name.startswith('__') and not name.endswith('__')
                else name
            )
            if name not in ('__dict__', '__weakref__'):
                try:
                    found[name] = object.__getattribute__(value, hidden)
                except AttributeError:
                    pass
    try:
        inside = object.__getattribute__(value, '__dict__')
    except AttributeError:
        inside = {}
    if type(inside) is dict:
        found.update((name, item) for name, item in inside.items() if isinstance(name, str))
    return found


TITLES = (
    (list, 'lista'),
    (tuple, 'tupla'),
    (collections.deque, 'coda'),
    (set, 'insieme'),
    (frozenset, 'insieme'),
    (dict, 'dizionario'),
)


class Observer:
    TOOL = 4

    def __init__(self, session, first=0, stops=(), limit=LIMIT):
        self.session, self.first, self.limit = session, first, limit
        self.stops = set(stops)  # (path, line): the recording starts from the first of them, after `first`
        self.waiting = bool(self.stops)
        self.statements, self.nodes, self.lines, self.functions, self.changes = [], [], {}, {}, {}
        self.names = {}
        self.count = 0  # steps begun, recorded or not
        self.recording = self.busy = False
        self.over = ''
        self.before = self.step = self.root = None
        self.at = -1
        self.steps = []
        self.numbers = 0
        self.known, self.fresh, self.queue = {}, {}, None
        self.frames, self.frame_table, self.object_table = {}, {}, {}
        self.started = time.perf_counter()

    # The program
    def compile(self, text, path):
        compile(text, path, 'exec', dont_inherit=True)  # any error is the one of an ordinary run
        tree = again(text, path, 'exec', ast.PyCF_ONLY_AST, dont_inherit=True)
        full = path if path.startswith('/') else os.path.join(HOME, path)
        name = os.path.relpath(full, HOME)
        self.names[path] = name
        tree.body = Instrument(self, name, text).body(tree.body)
        # A breakpoint on an empty line or on a comment counts for the next statement.
        rows = sorted(line for file, line, *_ in self.statements if file == name)
        self.stops |= {
            (name, next((row for row in rows if row >= line), 0)) for file, line in self.stops if file == name
        }
        return again(tree, path, 'exec', dont_inherit=True)

    def load(self, loader, name):
        """In place of the loader of the modules, for those that belong to the project."""
        if not loader.path.startswith(HOME + '/'):
            return self.loader(loader, name)
        return self.compile(importlib.util.decode_source(loader.get_data(loader.path)), loader.path)

    def __enter__(self):
        from importlib.machinery import SourceFileLoader

        monitoring, events = sys.monitoring, sys.monitoring.events
        self.loader, SourceFileLoader.get_code = (
            SourceFileLoader.get_code,
            lambda loader, name: self.load(loader, name),
        )
        builtins.__lab_s__, builtins.__lab_v__, builtins.__lab_f__ = self.begins, self.value, self.loop
        monitoring.use_tool_id(self.TOOL, 'osservatore')
        for event, action in (
            (events.PY_START, self.enters),
            (events.PY_RESUME, self.enters),
            (events.PY_RETURN, self.returns),
            (events.PY_YIELD, self.yields),
            (events.PY_UNWIND, self.leaves),
            (events.RAISE, self.raises),
        ):
            monitoring.register_callback(self.TOOL, event, action)
        monitoring.set_events(
            self.TOOL,
            events.PY_START
            | events.PY_RESUME
            | events.PY_RETURN
            | events.PY_YIELD
            | events.PY_UNWIND
            | events.RAISE,
        )
        self.setter = SourceFileLoader
        return self

    def __exit__(self, *failure):
        sys.monitoring.set_events(self.TOOL, 0)
        sys.monitoring.restart_events()
        sys.monitoring.free_tool_id(self.TOOL)
        self.setter.get_code = self.loader
        # The functions of the program can still be called, from the console or by the panel of the variables.
        builtins.__lab_s__, builtins.__lab_v__, builtins.__lab_f__ = (
            (lambda number: None),
            (lambda number, value: value),
            (lambda number, items: items),
        )

    # What the program announces
    def begins(self, number):
        """A statement is about to run."""
        if not self.busy:
            self.starts('riga', number, sys._getframe(1))

    def starts(self, event, number, frame):
        if self.root is None:
            self.root = self.near(frame)
        if self.waiting and self.count >= self.first and self.statements[number][:2] in self.stops:
            self.waiting = False
            self.first = self.count
        self.opens(event, number, frame)
        if self.over:
            self.session.leaving.start()
            raise NeedInput

    def value(self, number, value):
        if self.recording and not self.busy and self.step is not None and len(self.step['values']) < VALUES:
            self.step['values'].append((number, *self.describe(value)))
        return value

    def loop(self, number, items):
        return Loop(self, number, items)

    def user(self, code):
        """The statement that defines a function of the program, or None for any other code."""
        path = self.names.get(code.co_filename)
        return None if path is None else self.functions.get((path, code.co_firstlineno, code.co_name))

    def enters(self, code, offset):
        number = self.user(code)
        if number is None:
            return sys.monitoring.DISABLE
        self.opens('entra', number, sys._getframe(1).f_back, name=self.title(code))

    def returns(self, code, offset, value):
        if self.user(code) is None:
            return sys.monitoring.DISABLE
        self.goes_back('torna', code, sys._getframe(1), result=value)

    def yields(self, code, offset, value):
        if self.user(code) is None:
            return sys.monitoring.DISABLE
        self.goes_back('cede', code, sys._getframe(1), result=value)

    def leaves(self, code, offset, error):
        if self.user(code) is not None and not is_a(error, NeedInput):
            self.goes_back('esce', code, sys._getframe(1), error=failure(error))

    def goes_back(self, event, code, frame, **more):
        if self.busy:
            return
        caller = self.near(frame.f_back)
        place = caller and (self.names[caller.f_code.co_filename], caller.f_lineno)
        self.opens(event, self.lines.get(place, -1), frame, name=self.title(code), **more)
        if self.recording and 'result' in more:
            self.step['result'] = self.describe(more['result'])

    def raises(self, code, offset, error):
        step = self.step if self.recording and not self.busy else None
        if (
            step is None
            or code.co_filename not in self.names
            or is_a(error, NeedInput)
            or step['event'] == 'esce'
        ):
            return
        if is_a(error, StopIteration) and not step.get('loop', (0, '', 0, True))[3]:
            return  # the end of a for, which is not an error
        if is_a(error, StopIteration) and code.co_code[offset] == SEND:
            return  # the result of what an await was waiting for
        step['error'] = failure(error)

    def near(self, frame):
        """The function or the file of the program that contains the call."""
        while frame is not None and not (
            frame.f_code.co_filename in self.names
            and (frame.f_code.co_name == '<module>' or self.user(frame.f_code) is not None)
        ):
            frame = frame.f_back
        return frame

    @staticmethod
    def title(code):
        names = code.co_varnames[: code.co_argcount + code.co_kwonlyargcount]
        return code.co_qualname.rpartition('<locals>.')[2] + '(' + ', '.join(names) + ')'

    # Steps
    def opens(self, event, number, frame, **more):
        if self.busy:
            return
        self.busy = True
        try:
            self.closes(frame)
        finally:
            self.busy = False
        self.count += 1
        self.at = number
        if self.recording:
            self.step = {'event': event, 'at': number, 'values': [], **more}

    def closes(self, frame):
        """The state now: what the step under way has produced, and what the next one starts from."""
        if self.waiting or self.count < self.first:
            return
        state = self.state(frame)
        if not self.recording:
            self.recording, self.before = True, state
        elif self.step is not None:
            self.steps.append({**self.step, **state})
            self.step = None
            if (
                len(self.steps) >= self.limit
                or not len(self.steps) % 64
                and time.perf_counter() - self.started > SECONDS
            ):
                self.over = 'oltre'

    def finish(self):
        """After the end of the program, whatever has ended it."""
        if self.root is not None and not self.session.leaving.on:
            self.here()
            self.opens('fine', -1, self.root)
            self.step = None

    def here(self):
        """A recording that has not started yet, because it had to start later, starts from this point."""
        if not self.recording:
            self.waiting, self.first = False, self.count

    def asks(self):
        """The program waits for a value: the page shows it as it is before the statement under way."""
        if not self.recording and self.root is not None:
            self.here()
            self.busy = True
            self.closes(sys._getframe(1))
            self.busy = False
            self.first -= 1

    def state(self, frame):
        for stream in self.session.streams[1:]:
            stream.flush()
        self.now, self.queue = {}, collections.deque()
        seen, stack, hidden = {}, [], 0
        frame = self.near(frame)
        while frame is not None:
            if len(stack) < FRAMES or frame.f_code.co_name == '<module>':
                number = seen[id(frame)] = self.frames.get(id(frame)) or self.next()
                stack.append((number, self.table(self.frame_table, self.frame(frame))))
            else:
                hidden += 1
            frame = self.near(frame.f_back)
        self.frames, heap = seen, []
        while self.queue:
            number, value = self.queue.popleft()
            heap.append((number, self.table(self.object_table, self.content(value))))
        self.known, self.fresh, self.queue = self.now, {}, None
        return {'stack': stack[::-1], 'hidden': hidden, 'heap': sorted(heap), 'out': self.session.written()}

    @staticmethod
    def table(table, item):
        return table.setdefault(item, len(table))

    def next(self):
        self.numbers += 1
        return self.numbers

    def frame(self, frame):
        code, rows, functions = frame.f_code, [], []
        module, name = code.co_name == '<module>', frame.f_globals.get('__name__')
        for label, value in list(frame.f_locals.items()):
            if not is_a(label, str) or label.startswith(('__', '.')) or is_a(value, types.ModuleType):
                continue
            defined = is_a(value, type, types.FunctionType, types.BuiltinFunctionType)
            if (
                module
                and defined
                and (about(value, '__module__') if is_a(value, type) else value.__module__) != name
            ):
                continue  # what comes from a library is not a variable of the program
            (functions if defined else rows).append((label, *self.describe(value)))
        rows += functions
        title = (
            self.title(code)
            if not module
            else 'programma'
            if name == '__main__'
            else self.names[code.co_filename]
        )
        return title, 'file' if module else 'funzione', tuple(rows[:NAMES]), max(0, len(rows) - NAMES)

    # Values
    def describe(self, value):
        """The text of a value and the number of its object, 0 when the value stays inside its box."""
        if (
            is_a(value, *INSIDE)
            or sequence(value) is None
            and mapping(value) is None
            and attributes(value) is None
        ):
            return short(value), 0
        return short(value), self.reference(value)

    def reference(self, value):
        """An object keeps its number as long as the program can reach it."""
        key = id(value), type(value)
        if self.queue is None:
            number = self.known.get(key) or self.fresh.get(key)
            if number is None:
                number = self.fresh[key] = self.next()
            return number
        if key not in self.now:
            if len(self.now) >= OBJECTS:
                return 0
            self.now[key] = self.known.get(key) or self.fresh.get(key) or self.next()
            self.queue.append((self.now[key], value))
        return self.now[key]

    def content(self, value):
        name = about(type(value), '__name__')
        parts, pairs = sequence(value), mapping(value)
        title = next((title for base, title in TITLES if type(value) is base), name)
        if parts is not None:
            _, _, items, size = parts
            if name == 'ndarray':
                return (
                    'sequenza',
                    'array ' + ' × '.join(map(str, value.shape)),
                    size,
                    tuple((str(i), short(item), 0) for i, item in enumerate(items)),
                )
            fields = getattr(type(value), '_fields', None) if is_a(value, tuple) else None
            unordered = is_a(value, set, frozenset)
            rows = tuple(
                (str(fields[i]) if fields else '' if unordered else str(i), *self.describe(item))
                for i, item in enumerate(items)
            )
            return 'campi' if fields else 'insieme' if unordered else 'sequenza', title, size, rows
        if pairs is not None:
            return (
                'chiavi',
                title,
                dict.__len__(value),
                tuple((short(key, 24), *self.describe(item)) for key, item in pairs.items()),
            )
        inside = attributes(value)
        return (
            'campi',
            name,
            len(inside),
            tuple((key, *self.describe(item)) for key, item in list(inside.items())[:ITEMS]),
        )

    def report(self):
        """Everything the page needs, as text."""
        return json.dumps(
            {
                'statements': [[*item, self.changes.get(i, [])] for i, item in enumerate(self.statements)],
                'nodes': self.nodes,
                'frames': list(self.frame_table),
                'objects': list(self.object_table),
                'first': self.first,
                'before': self.before,
                'steps': self.steps,
                'pending': self.at,
            },
            separators=(',', ':'),
        )


INSIDE = (
    int,
    float,
    complex,
    str,
    bytes,
    types.NoneType,
    type,
    types.FunctionType,
    types.MethodType,
    BaseException,
    enum.Enum,
    range,
)


class Loop:
    """The sequence of a for: every element that is asked for is a step of its own."""

    def __init__(self, observer, number, items):
        self.observer, self.number, self.items, self.round, self.step = (
            observer,
            number,
            iter(items),
            0,
            observer.count,
        )

    def __iter__(self):
        return self

    def __next__(self):
        observer = self.observer
        # The first element belongs to the step that has prepared the loop.
        if self.round or observer.count != self.step:
            observer.starts('giro', self.number, sys._getframe(1))
        self.round += 1
        try:
            value = next(self.items)
        except StopIteration:
            self.note('', 0, False)
            raise
        if observer.recording:
            self.note(*observer.describe(value), True)
        return value

    def note(self, *what):
        if self.observer.recording and self.observer.step is not None:
            self.observer.step['loop'] = (self.round, *what)


def observe(entry, text, first, stops):
    """Runs the script while recording it. The outcome is that of Session.script."""
    observer = Observer(session, first, [(path, line) for path, line in stops])
    session.prepare(entry)
    session.asked = observer.asks
    with observer:
        outcome = session.execute(lambda: [observer.compile(text, entry)], session.namespace)
        if observer.over and outcome[0] == 'input':
            outcome = observer.over, 0, ''
        elif outcome[0] != 'input':
            observer.finish()
    observer.root = session.asked = None
    return *outcome, observer.report()
