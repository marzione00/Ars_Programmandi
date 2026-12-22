// Programs that put the recorder to the test: errors, recursion, generators, classes that change the usual
// meaning of an operation, modules, input. Each one must behave as in an ordinary run.
export const PROGRAMS={
  python:[
    {name:"err div",code:`def f(a, b):
    return a / b

def g(x):
    y = f(x,
          0)
    return y

try:
    g(3)
except ZeroDivisionError as e:
    print("preso", e)
g(1 + 2)
`},
    {name:"err syntax",code:`x = (1
`},
    {name:"err codegen",code:`def f():
    x = 1
    nonlocal y
`},
    {name:"return fuori",code:`x = 1
return x
`},
    {name:"caret",code:`voti = [1, 2]
n = 3
x = voti[0] + voti[n] * 2
`},
    {name:"caret2",code:`a = {"x": {"y": None}}
print(a["x"]["y"]["z"])
`},
    {name:"caret3",code:`for x in 5:
    pass
`},
    {name:"caret4",code:`x = int("a" + "b") + 1
`},
    {name:"caret5",code:`class A:
    def m(self):
        return self.n.z
A().m()
`},
    {name:"caret6",code:`while x > 3:
    pass
`},
    {name:"ricorsione2",code:`def fatt(n):
    if n <= 1:
        return 1
    return n * fatt(n - 1)
print(fatt(5), fatt(50))
`},
    {name:"gen",code:`def conta(n):
    i = 0
    while i < n:
        yield i
        i += 1
for k in conta(3):
    print(k)
g = conta(2)
print(next(g), next(g))
try:
    next(g)
except StopIteration:
    print("fine")
print(list(conta(4)), sum(x*x for x in conta(4)))
`},
    {name:"classi",code:`from dataclasses import dataclass, field
from enum import Enum
class Colore(Enum):
    ROSSO = 1
@dataclass
class P:
    x: int
    y: int = 0
    v: list = field(default_factory=list)
    def sposta(self, d):
        self.x += d
        return self
class Q(P):
    __slots__ = ("k",)
    def __init__(self, x):
        super().__init__(x)
        self.k = Colore.ROSSO
    def __repr__(self):
        return f"Q<{self.x}>"
p = P(1, 2).sposta(3)
q = Q(5)
p.v.append(q)
q.v.append(p)
print(p, q)
`},
    {name:"repr effetti",code:`class C:
    n = 0
    def __repr__(self):
        C.n += 1
        return str(C.n)
    def __len__(self):
        C.n += 10
        return 3
    def __eq__(self, o):
        print("eq")
        return True
    __hash__ = None
    def __getattr__(self, name):
        print("getattr", name)
        raise AttributeError(name)
c = C()
d = [c, C()]
print(c == 3, C.n)
print(d)
`},
    {name:"sottoclassi",code:`class L(list):
    def __iter__(self):
        print("iter")
        return super().__iter__()
    def __repr__(self):
        return "L!"
class D(dict):
    def __missing__(self, k):
        return 0
class I(int):
    def __repr__(self):
        print("repr")
        return "I"
x = L([1, 2])
for v in x:
    print(v)
d = D()
d["a"] += 1
i = I(4)
print(i + 1, d, x)
`},
    {name:"match",code:`def tipo(x):
    match x:
        case [a, b]:
            return a + b
        case {"k": v}:
            return v
        case _:
            return None
print(tipo([1, 2]), tipo({"k": 5}), tipo(3))
`},
    {name:"elif",code:`for x in range(4):
    if x == 0:
        print("zero")
    elif x == 1:
        print("uno")
    elif x == 2:
        continue
    else:
        break
else:
    print("mai")
n = 0
while n < 2:
    n += 1
else:
    print("fine")
`},
    {name:"stesso rigo",code:`x = 1; y = 2; print(x, y)
if x: y = 3; x = 4
print(x, y)
`},
    {name:"docstring",code:`"""Modulo."""
from __future__ import annotations
def f():
    """Aiuto."""
    return 1
print(__doc__, f.__doc__, f())
`},
    {name:"lambda",code:`v = sorted([("b", 2), ("a", 3)], key=lambda t: t[1])
f = lambda x: x + 1
print(v, f(2), list(map(f, [1, 2])))
`},
    {name:"walrus",code:`v = [1, 5, 8]
if (n := len(v)) > 2 and (m := max(v)) > 5:
    print(n, m, [y := x for x in v], y)
`},
    {name:"with",code:`class A:
    def __enter__(self):
        print("entra")
        return 7
    def __exit__(self, *e):
        print("esce", e[0])
        return True
with A() as x, A() as y:
    print(x, y)
    1 / 0
print("dopo")
with open("f.txt", "w") as f:
    f.write("ciao\\n")
print(open("f.txt").read())
`},
    {name:"finally",code:`def f():
    try:
        raise ValueError("a")
    except ValueError as e:
        print(repr(e))
        raise KeyError("b") from e
    finally:
        print("sempre")
try:
    f()
except KeyError as k:
    print(k, k.__cause__)
f()
`},
    {name:"moduli",code:`import geo
from geo import area
print(area(2, 3), geo.PI)
geo.rotto(0)
`,files:{"geo.py":`PI = 3
def area(a, b):
    r = a * b
    return r
def rotto(x):
    return 1 / x
`}},
    {name:"exit",code:`import sys
print("a")
sys.exit(3)
`},
    {name:"exit2",code:`import sys
sys.exit("male")
`},
    {name:"sys",code:`import sys, inspect, traceback
def f():
    return sys._getframe().f_code.co_name, sys._getframe(1).f_lineno
print(f())
print(inspect.getsource(f))
x = 5
print(sorted(k for k in locals() if not k.startswith("__")))
print(eval("x + 1"))
exec("y = x * 2")
print(y, dir())
`},
    {name:"closure",code:`def fuori():
    n = 0
    def dentro():
        nonlocal n
        n += 1
        return n
    return dentro
c = fuori()
c(); print(c())
`},
    {name:"decor",code:`import functools
def d(f):
    @functools.wraps(f)
    def g(*a, **k):
        print("prima", a, k)
        return f(*a, **k)
    return g
@d
def somma(a, b=2):
    return a + b
print(somma(1), somma(1, b=5))
@functools.lru_cache
def fib(n):
    return n if n < 2 else fib(n-1) + fib(n-2)
print(fib(30))
`},
    {name:"accenti",code:`perché = "è già così"
lunghézza = len(perché); print(perché + "!", lunghézza + "x")
`},
    {name:"del",code:`v = [1, 2, 3]
del v[0]
d = {"a": 1}
del d["a"]
x = 1
del x
print(v, d)
print(x)
`},
    {name:"unpack",code:`a, *b = [1, 2, 3]
(c, d), e = (1, 2), 3
x = y = []
v = [0] * 3
v[1:2] = [9, 9]
v[-1] = 4
m = [[0] * 2 for _ in range(2)]
m[1][0] = 5
print(a, b, c, d, e, x is y, v, m)
`},
    {name:"async",code:`import asyncio
async def f(x):
    await asyncio.sleep(0)
    return x + 1
async def g():
    async for i in h():
        print(i, await f(i))
async def h():
    yield 1
    yield 2
print(type(f))
c = g()
try:
    c.send(None)
    c.send(None)
except StopIteration:
    pass
c.close()
`},
    {name:"ciclo lungo",code:`t = 0
for i in range(3000):
    t += i
print(t)
`},
    {name:"infinito stampa",code:`n = 0
while n < 5000:
    n += 1
    if n % 500 == 0:
        print(n)
`},
    {name:"namedtuple",code:`from collections import namedtuple, Counter, defaultdict, deque, OrderedDict
P = namedtuple("P", "x y")
p = P(1, y=2)
c = Counter("abca")
d = defaultdict(list)
d["k"].append(1)
q = deque([1, 2], maxlen=2)
q.append(3)
print(p, p.x, c, d, q, OrderedDict(a=1))
from fractions import Fraction
from decimal import Decimal
from datetime import date
print(Fraction(1, 3) + 1, Decimal("0.1") * 3, date(2026, 12, 22))
`},
    {name:"ingresso",code:`n = int(input("n? "))
t = 0
while n:
    t += n
    n = int(input("n? "))
print(t)
`,input:"3\n4\n0\n"},
    {name:"ingresso rotto",code:`n = int(input("n? "))
print(n)
m = input()
`,input:"x\n"},
    {name:"grande",code:`x = 2 ** 5000
y = "a" * 1000
z = list(range(1000))
print(len(y), len(z), x % 7)
`},
    {name:"alias",code:`a = [1]
a.append(a)
print(a)
d = {}
d["io"] = d
print(d)
`},
    {name:"metaclasse",code:`class M(type):
    def __call__(cls, *a):
        print("call")
        return super().__call__(*a)
    def __getattribute__(cls, n):
        return super().__getattribute__(n)
class A(metaclass=M):
    def __init__(self):
        self.x = 1
a = A()
print(a.x)
class B:
    @property
    def __class__(self):
        print("class!")
        return int
    def __getattribute__(self, n):
        print("attr", n)
        return object.__getattribute__(self, n)
b = B()
c = b
print("ok")
`},
    {name:"eccezione utente",code:`class Vuota(Exception):
    def __init__(self, dove):
        super().__init__(f"pila vuota in {dove}")
        self.dove = dove
    def __str__(self):
        print("str!")
        return "S:" + self.dove
class Pila:
    def __init__(self):
        self.v = []
    def togli(self):
        if not self.v:
            raise Vuota("togli")
        return self.v.pop()
p = Pila()
try:
    p.togli()
except Vuota as e:
    print(e, e.dove)
assert p.v, "vuota"
`},
    {name:"fstring",code:`x = 3.14159
n = "Ada"
print(f"{n!r:>8} {x:.2f} {x=} {n + "!"}")
print(f"{'a' if x > 3 else 'b'}")
`},
    {name:"numpy",code:`import numpy as np
a = np.arange(6).reshape(2, 3)
b = a * 2
b[0, 1] = 7
m = b.mean(axis=0)
print(a, b, m, a[1].sum())
`},
  ],
};
