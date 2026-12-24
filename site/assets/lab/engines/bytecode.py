"""The instructions that the interpreter executes for each line of a program.

It runs in the same module as lab.py. The program is only compiled, as Python does before running it.
"""

import dis
import types

# Instructions that only prepare the interpreter, or take the room of others.
SILENT = {
    'RESUME',
    'NOP',
    'CACHE',
    'EXTENDED_ARG',
    'NOT_TAKEN',
    'PUSH_NULL',
    'COPY_FREE_VARS',
    'MAKE_CELL',
    'RETURN_GENERATOR',
}

OWN = {
    '__module__',
    '__qualname__',
    '__firstlineno__',
    '__static_attributes__',
    '__classdictcell__',
    '__conditional_annotations__',
}


def shown(item):
    """The argument of an instruction as the page writes it."""
    if isinstance(item.argval, types.CodeType):
        return item.argval.co_name
    text = item.argrepr.replace(' + NULL|self', '').replace(' + NULL', '')
    if item.opname == 'LOAD_SMALL_INT':
        text = str(item.arg)
    elif item.opname == 'COMPARE_OP':
        text = text.removeprefix('bool(').removesuffix(')') if text.startswith('bool(') else text
    elif (
        not text
        and item.arg is not None
        and item.opname
        in (
            'CALL',
            'CALL_KW',
            'BUILD_LIST',
            'BUILD_TUPLE',
            'BUILD_SET',
            'BUILD_MAP',
            'BUILD_STRING',
            'BUILD_SLICE',
            'UNPACK_SEQUENCE',
            'RAISE_VARARGS',
            'SWAP',
            'COPY',
        )
    ):
        text = str(item.arg)
    return text if len(text) <= 60 else text[:59] + '…'


def bytecode(sources):
    """sources: path and text of each file. For each block of code: file, name, and its instructions as [line, column, name, argument]."""
    found = []

    def walk(code, path):
        items = list(dis.get_instructions(code))
        lines = {item.offset: item.positions.lineno or 0 for item in items}
        rows = []
        for item in items:
            line, column = item.positions.lineno or 0, item.positions.col_offset or 0
            if item.opname in SILENT or not line:
                continue
            text = shown(item) if item.jump_target is None else f'riga {lines.get(item.jump_target, 0)}'
            # What a class writes about itself, each time with the value just before.
            if item.opname == 'STORE_NAME' and text in OWN:
                rows.pop()
                continue
            rows.append([line, column, item.opname, text])
        if rows:
            found.append([path, '' if code.co_name == '<module>' else code.co_qualname, rows])
        for constant in code.co_consts:
            if isinstance(constant, types.CodeType):
                walk(constant, path)

    for path, text in sources:
        try:
            walk(compile(text, path, 'exec', dont_inherit=True), path)
        except SyntaxError:
            pass
    return json.dumps(found[:400])
