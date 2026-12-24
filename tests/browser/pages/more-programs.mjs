// Programs that put the recorder to the test: errors, recursion, generators, classes that change the usual
// meaning of an operation, modules, input. Each one must behave as in an ordinary run.
export const PROGRAMS = {
  python: [
    {
      name: 'file aperti in piu modi',
      code: `from pathlib import Path

def scrivi(nome, righe):
    with open(nome, "w") as f:
        for r in righe:
            print(r, file=f)

def conta(nome):
    f = open(nome)
    n = 0
    for r in f:
        n += 1
    f.close()
    return n

scrivi("a.txt", ["uno", "due"])
print(conta("a.txt"))
with open("a.txt") as ingresso, open("b.txt", "w") as uscita:
    for riga in ingresso:
        uscita.write(riga.upper())
print(Path("b.txt").read_text())
try:
    with open("manca.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("manca")
`,
    },
    {
      name: 'err div',
      code: `def f(a, b):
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
`,
    },
    {
      name: 'err syntax',
      code: `x = (1
`,
    },
    {
      name: 'err codegen',
      code: `def f():
    x = 1
    nonlocal y
`,
    },
    {
      name: 'return fuori',
      code: `x = 1
return x
`,
    },
    {
      name: 'caret',
      code: `voti = [1, 2]
n = 3
x = voti[0] + voti[n] * 2
`,
    },
    {
      name: 'caret2',
      code: `a = {"x": {"y": None}}
print(a["x"]["y"]["z"])
`,
    },
    {
      name: 'caret3',
      code: `for x in 5:
    pass
`,
    },
    {
      name: 'caret4',
      code: `x = int("a" + "b") + 1
`,
    },
    {
      name: 'caret5',
      code: `class A:
    def m(self):
        return self.n.z
A().m()
`,
    },
    {
      name: 'caret6',
      code: `while x > 3:
    pass
`,
    },
    {
      name: 'ricorsione2',
      code: `def fatt(n):
    if n <= 1:
        return 1
    return n * fatt(n - 1)
print(fatt(5), fatt(50))
`,
    },
    {
      name: 'gen',
      code: `def conta(n):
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
`,
    },
    {
      name: 'classi',
      code: `from dataclasses import dataclass, field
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
`,
    },
    {
      name: 'repr effetti',
      code: `class C:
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
`,
    },
    {
      name: 'sottoclassi',
      code: `class L(list):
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
`,
    },
    {
      name: 'match',
      code: `def tipo(x):
    match x:
        case [a, b]:
            return a + b
        case {"k": v}:
            return v
        case _:
            return None
print(tipo([1, 2]), tipo({"k": 5}), tipo(3))
`,
    },
    {
      name: 'elif',
      code: `for x in range(4):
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
`,
    },
    {
      name: 'stesso rigo',
      code: `x = 1; y = 2; print(x, y)
if x: y = 3; x = 4
print(x, y)
`,
    },
    {
      name: 'docstring',
      code: `"""Modulo."""
from __future__ import annotations
def f():
    """Aiuto."""
    return 1
print(__doc__, f.__doc__, f())
`,
    },
    {
      name: 'lambda',
      code: `v = sorted([("b", 2), ("a", 3)], key=lambda t: t[1])
f = lambda x: x + 1
print(v, f(2), list(map(f, [1, 2])))
`,
    },
    {
      name: 'walrus',
      code: `v = [1, 5, 8]
if (n := len(v)) > 2 and (m := max(v)) > 5:
    print(n, m, [y := x for x in v], y)
`,
    },
    {
      name: 'with',
      code: `class A:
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
`,
    },
    {
      name: 'finally',
      code: `def f():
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
`,
    },
    {
      name: 'moduli',
      code: `import geo
from geo import area
print(area(2, 3), geo.PI)
geo.rotto(0)
`,
      files: {
        'geo.py': `PI = 3
def area(a, b):
    r = a * b
    return r
def rotto(x):
    return 1 / x
`,
      },
    },
    {
      name: 'exit',
      code: `import sys
print("a")
sys.exit(3)
`,
    },
    {
      name: 'exit2',
      code: `import sys
sys.exit("male")
`,
    },
    {
      name: 'sys',
      code: `import sys, inspect, traceback
def f():
    return sys._getframe().f_code.co_name, sys._getframe(1).f_lineno
print(f())
print(inspect.getsource(f))
x = 5
print(sorted(k for k in locals() if not k.startswith("__")))
print(eval("x + 1"))
exec("y = x * 2")
print(y, dir())
`,
    },
    {
      name: 'closure',
      code: `def fuori():
    n = 0
    def dentro():
        nonlocal n
        n += 1
        return n
    return dentro
c = fuori()
c(); print(c())
`,
    },
    {
      name: 'decor',
      code: `import functools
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
`,
    },
    {
      name: 'accenti',
      code: `perché = "è già così"
lunghézza = len(perché); print(perché + "!", lunghézza + "x")
`,
    },
    {
      name: 'del',
      code: `v = [1, 2, 3]
del v[0]
d = {"a": 1}
del d["a"]
x = 1
del x
print(v, d)
print(x)
`,
    },
    {
      name: 'unpack',
      code: `a, *b = [1, 2, 3]
(c, d), e = (1, 2), 3
x = y = []
v = [0] * 3
v[1:2] = [9, 9]
v[-1] = 4
m = [[0] * 2 for _ in range(2)]
m[1][0] = 5
print(a, b, c, d, e, x is y, v, m)
`,
    },
    {
      name: 'async',
      code: `import asyncio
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
`,
    },
    {
      name: 'ciclo lungo',
      code: `t = 0
for i in range(3000):
    t += i
print(t)
`,
    },
    {
      name: 'infinito stampa',
      code: `n = 0
while n < 5000:
    n += 1
    if n % 500 == 0:
        print(n)
`,
    },
    {
      name: 'namedtuple',
      code: `from collections import namedtuple, Counter, defaultdict, deque, OrderedDict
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
`,
    },
    {
      name: 'ingresso',
      code: `n = int(input("n? "))
t = 0
while n:
    t += n
    n = int(input("n? "))
print(t)
`,
      input: '3\n4\n0\n',
    },
    {
      name: 'ingresso rotto',
      code: `n = int(input("n? "))
print(n)
m = input()
`,
      input: 'x\n',
    },
    {
      name: 'grande',
      code: `x = 2 ** 5000
y = "a" * 1000
z = list(range(1000))
print(len(y), len(z), x % 7)
`,
    },
    {
      name: 'alias',
      code: `a = [1]
a.append(a)
print(a)
d = {}
d["io"] = d
print(d)
`,
    },
    {
      name: 'metaclasse',
      code: `class M(type):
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
`,
    },
    {
      name: 'eccezione utente',
      code: `class Vuota(Exception):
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
`,
    },
    {
      name: 'fstring',
      code: `x = 3.14159
n = "Ada"
print(f"{n!r:>8} {x:.2f} {x=} {n + "!"}")
print(f"{'a' if x > 3 else 'b'}")
`,
    },
    {
      name: 'numpy',
      code: `import numpy as np
a = np.arange(6).reshape(2, 3)
b = a * 2
b[0, 1] = 7
m = b.mean(axis=0)
print(a, b, m, a[1].sum())
`,
    },
    {
      name: 'oggetti che non rispondono',
      code: `class A:
    def __repr__(self): raise ValueError("no")
class B:
    def __len__(self): raise ValueError("no")
    def __eq__(self,o): raise ValueError("no")
    __hash__=None
class C:
    def __getattr__(self,n): raise RuntimeError(n)
class D:
    __slots__=("x","y")
    def __init__(self): self.x=1
class E(dict): 
    def __iter__(self): raise RuntimeError
class F(list):
    def __getitem__(self,i): raise RuntimeError
class G:
    @property
    def __class__(self): return int
class H:
    def __getattribute__(self,n): raise RuntimeError("mai")
a=A();b=B();c=C();d=D();e=E(a=1);f=F([1,2]);g=G();h=H()
l=[a,b,c,d,e,f,g,h]
s={1:a,(1,2):b}
l.append(l);s["s"]=s
print(len(l))
`,
      expected: `9
`,
    },
    {
      name: 'avvisi',
      code: `x=1000
print("\\W", x is 1000)
`,
    },
    {
      name: 'tipi della libreria',
      code: `import enum,dataclasses,collections,datetime,decimal,fractions,array,io,re,types,typing,functools,itertools,weakref,uuid,random,string,math
class Colore(enum.Enum): ROSSO=1; BLU="b"
class Fl(enum.Flag): A=1; B=2
@dataclasses.dataclass
class P: x:int=0; y:list=dataclasses.field(default_factory=list)
@dataclasses.dataclass(frozen=True,slots=True)
class Q: z:float=1.5
N=collections.namedtuple("N","a b");T=typing.NamedTuple("T",[("u",int)])
v=[Colore.ROSSO,Fl.A|Fl.B,P(1,[2]),Q(),N(1,2),T(3)]
c=collections.Counter("banana");dd=collections.defaultdict(list,{1:[2]});od=collections.OrderedDict(a=1);dq=collections.deque([1,2],maxlen=3);cm=collections.ChainMap({1:2},{3:4})
dt=datetime.datetime(2024,1,2);td=datetime.timedelta(days=1);de=decimal.Decimal("1.10");fr=fractions.Fraction(1,3)
ar=array.array("d",[1.5,2.5]);by=b"ab\\x00";ba=bytearray(by);mv=memoryview(ba);ios=io.StringIO("x");rx=re.compile("a+");m=rx.match("aab")
co=1+2j;big=2**200;neg=-0.0;inf=float("inf");nan=float("nan");fs=frozenset({1,2});r=range(10**12);sl=slice(1,None,2);el=...;ni=NotImplemented
g=(i for i in range(3));it=iter([1,2]);z=zip([1],[2]);en=enumerate("ab");mp=map(str,[1]);next(g)
f=lambda x,*a,k=1,**kw:x;pf=functools.partial(f,1);mt="".join;bu=len;ty=int;mo=math;w=weakref.ref(P)
def gen():
    x=yield 1
    print("ricevuto",x)
    yield from range(2)
k=gen();next(k);k.send(5);list(k)
print(c.most_common(1),dt+td,de*2,fr+1,co*co,big%97,[*r[:3]],m.group(),sorted(fs))
`,
    },
    {
      name: 'costruzioni',
      code: `import contextlib,asyncio,sys
@contextlib.contextmanager
def ctx(n):
    print("dentro",n)
    try: yield n*2
    finally: print("fuori")
with ctx(1) as a, ctx(2) as b: print(a+b)
def m(x):
    match x:
        case 0: return "zero"
        case [a,*resto] if a>0: return resto
        case {"k":v}: return v
        case str() as s: return s.upper()
        case _: return None
print([m(x) for x in (0,[1,2,3],{"k":9},"ciao",3.5)])
if (n:=len("abc"))>2: print(n)
x,*y,(z,w)=1,2,3,(4,5);print(x,y,z,w)
i=0
while i<3:
    i+=1
    if i==2: continue
else: print("fine while")
for j in range(2):
    if j==5: break
else: print("fine for")
try:
    try: 1/0
    except ZeroDivisionError as e: raise KeyError("k") from e
    finally: print("f")
except (KeyError,ValueError) as e: print(type(e).__name__,e.__cause__)
try: raise ExceptionGroup("g",[ValueError(1),TypeError(2)])
except* ValueError as eg: print("V",eg.exceptions)
except* TypeError: print("T")
def out():
    c=0
    def inn():
        nonlocal c
        c+=1
        return c
    return inn
q=out();q();print(q())
class M(type):
    def __new__(m,n,b,d): d["nato"]=n; return super().__new__(m,n,b,d)
class K(metaclass=M):
    cont=0
    def __init__(self): K.cont+=1; self._v=1
    @property
    def v(self): return self._v
    @v.setter
    def v(self,n): self._v=n
    @staticmethod
    def st(): return "st"
    @classmethod
    def cl(cls): return cls.nato
    def __add__(self,o): return self._v+o._v
    def __enter__(self): return self
    def __exit__(self,*a): return True
o=K();o.v=5;print(o.v,K.st(),K.cl(),o+o,K.cont)
with o: raise ValueError
exec("zz=1");print(eval("zz+1"));del zz
async def main():
    await asyncio.sleep(0)
    async def g():
        for i in range(2): yield i
    print([i async for i in g()])
    r=await asyncio.gather(asyncio.sleep(0,1),asyncio.sleep(0,2));print(r)
asyncio.run(main())
print(f"{3.14159:.2f} {'a'!r:>5} {n=}",*map(str,range(3)),sep="|",end="!\\n")
type Alias=list[int]
def gg[T](x:T)->T: return x
print(gg(3),[a for a in range(5) if a%2],{a:a*a for a in range(3)},{*"aab"})
a=b=[1];a+=[2];b[0]=9;a[1:]=[7,8];del a[0];print(a,b)
assert True,"no"
lam=(lambda x:(lambda y:x+y));print(lam(1)(2))
global_=1
def ff():
    global global_
    global_+=1
ff();print(global_)
print("a" "b", 1 if 0 else 2, not 1, 3<4<5, 7//-2, 7%-2, 2**-1, 1_000, 0x1f, "\\N{BULLET}")
`,
    },
    {
      name: 'coroutine',
      code: `import asyncio,time
async def passo(n,t):
    print("comincia",n)
    await asyncio.sleep(t)
    print("finisce",n)
    return n*2
async def main():
    a=asyncio.create_task(passo(1,.02));b=asyncio.create_task(passo(2,.01))
    print(await a,await b)
    async with asyncio.TaskGroup() as g:
        for i in range(3): g.create_task(passo(i,.001*i))
    q=asyncio.Queue()
    async def prod():
        for i in range(3): await q.put(i)
        await q.put(None)
    async def cons():
        s=0
        while (x:=await q.get()) is not None: s+=x
        return s
    print(await asyncio.gather(prod(),cons()))
    try: await asyncio.wait_for(asyncio.sleep(1),.01)
    except TimeoutError: print("tempo scaduto")
    print(await asyncio.to_thread(sum,[1,2]))
asyncio.run(main())
loop=asyncio.new_event_loop();print(loop.run_until_complete(passo(7,0)));loop.close()
grande=list(range(10**6));d={i:i for i in range(1000)};r=range(10**12);r2=range(10,0,-3)
`,
    },
    {
      name: 'lettere accentate',
      code: `class Città:
    def __init__(sé, età): sé.età = età
    def più(sé): return sé.età + 1
perché = Città(3); quantità = [1, 2]
for però in quantità: perché.età += però
print(perché.più(), {"è": "😀"}, f"{perché.età=}")
`,
    },
  ],
  cpp: [
    {
      name: 'file aperti in piu modi',
      code: `#include <fstream>
#include <iostream>
#include <string>

int righe(const std::string& nome) {
    std::ifstream f(nome);
    std::string r;
    int n = 0;
    while (std::getline(f, r)) {
        n++;
    }
    return n;
}

int main() {
    std::ofstream f;
    f.open("a.txt");
    f << "uno\\n";
    f << "due\\n" << std::flush;
    f.close();
    std::cout << righe("a.txt") << "\\n";
    std::ifstream g("manca.txt");
    if (!g) {
        std::cout << "manca\\n";
    }
    return 0;
}
`,
    },
    {
      name: 'copie',
      code: `#include <iostream>
#include <string>
#include <vector>
struct A { int x; A(int v):x(v){std::cout<<"c"<<x<<" ";} A(const A& o):x(o.x){std::cout<<"copia"<<x<<" ";} A(A&& o):x(o.x){o.x=-1;std::cout<<"sposta"<<x<<" ";} ~A(){std::cout<<"d"<<x<<" ";} };
A crea(int n){ A a(n); return a; }
A crea2(int n){ return A(n); }
A scegli(bool b){ A p(1), q(2); if (b) return p; return q; }
int main(){ A a = crea(5); A b = crea2(6); A c = scegli(true); std::vector<A> v; v.push_back(a); v.push_back(crea(9)); A d = std::move(b); std::cout << d.x << "\\n"; }
`,
    },
    {
      name: 'template',
      code: `#include <iostream>
#include <string>
#include <vector>
template <class T> T massimo(T a, T b) { if (a > b) return a; return b; }
template <class T> class Pila { std::vector<T> v; public: void metti(const T& x) { v.push_back(x); } T togli() { T x = v.back(); v.pop_back(); return x; } bool vuota() const { return v.empty(); } };
template <class... A> int conta(A... a) { int n = 0; ((n += a), ...); return n; }
int main() {
    std::cout << massimo(3, 4) << massimo(2.5, 1.5) << massimo<std::string>("a", "b") << "\\n";
    Pila<int> p; p.metti(1); p.metti(2);
    while (!p.vuota()) std::cout << p.togli() << " ";
    std::cout << conta(1, 2, 3) << "\\n";
}
`,
    },
    {
      name: 'lista',
      code: `#include <iostream>
#include <string>
#include <vector>
struct Nodo { int valore; Nodo* prossimo; };
int main() {
    Nodo* testa = nullptr;
    for (int i = 3; i > 0; i--) testa = new Nodo{i, testa};
    for (Nodo* p = testa; p != nullptr; p = p->prossimo) std::cout << p->valore << " ";
    while (testa) { Nodo* via = testa; testa = testa->prossimo; delete via; }
    std::cout << "\\n";
}
`,
    },
    {
      name: 'puntatori',
      code: `#include <iostream>
#include <string>
#include <vector>
void scambia(int* a, int* b) { int t = *a; *a = *b; *b = t; }
void scambia(int& a, int& b) { int t = a; a = b; b = t; }
int main() {
    int x = 1, y = 2;
    scambia(&x, &y); scambia(x, y);
    int v[4] = {1, 2, 3, 4};
    int* p = v; p++; *p = 9; *(p + 1) += 5; int** q = &p; **q = 7;
    const char* s = "ciao"; char c[] = "abc"; c[0] = 'z';
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    m[1][2] = v[0]-- - --v[3];
    int* d = new int[3]{7, 8, 9}; d[1] = 0; delete[] d;
    std::cout << x << y << v[1] << v[2] << s << c << m[1][2] << p - v << sizeof(v) / sizeof(v[0]) << "\\n";
    int (*f)(int) = [](int z) { return z + 1; };
    std::cout << f(2) << "\\n";
}
`,
    },
    {
      name: 'polimorfismo',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <memory>
class Forma { public: virtual ~Forma() = default; virtual double area() const = 0; std::string nome = "forma"; };
class Cerchio : public Forma { double r; public: explicit Cerchio(double raggio) : r(raggio) { nome = "cerchio"; } double area() const override { return 3 * r * r; } };
class Quadrato : public Forma { double l; public: Quadrato(double lato) : l{lato} {} double area() const override { return l * l; } };
int main() {
    std::vector<std::unique_ptr<Forma>> f;
    f.push_back(std::make_unique<Cerchio>(2)); f.push_back(std::make_unique<Quadrato>(3));
    double t = 0;
    for (const auto& x : f) { t += x->area(); std::cout << x->nome << " "; }
    Forma* g = new Quadrato(1); std::cout << g->area() + t << "\\n"; delete g;
    std::shared_ptr<int> a = std::make_shared<int>(4), b = a; *b += 1; std::cout << *a << a.use_count() << "\\n";
}
`,
    },
    {
      name: 'contenitori',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <set>
#include <unordered_map>
#include <stack>
#include <queue>
#include <list>
#include <deque>
#include <array>
#include <optional>
#include <tuple>
#include <variant>
#include <bitset>
int main() {
    std::map<std::string, int> m{{"a", 1}}; m["b"]++; m["a"] += 2;
    std::set<int> s{3, 1, 2}; std::unordered_map<int, char> u{{1, 'x'}};
    std::stack<int> p; p.push(1); p.push(2); std::queue<std::string> q; q.push("z"); std::priority_queue<int> pq; pq.push(3); pq.push(9);
    std::list<double> l{1.5, 2}; std::deque<bool> d{true}; std::array<int, 3> a{1, 2, 3}; std::vector<bool> vb{true, false};
    std::optional<int> o; o = 4; std::tuple<int, std::string> t{1, "due"}; std::variant<int, std::string> w = "tre"; std::bitset<4> b(5);
    std::pair<int, int> pr{1, 2}; auto [x, y] = pr; auto& [k, z] = *m.begin(); z = 100;
    for (const auto& [chiave, valore] : m) std::cout << chiave << valore << " ";
    std::cout << s.size() << p.top() << q.front() << pq.top() << l.back() << d[0] << a[2] << vb[1] << *o << std::get<1>(t) << std::get<1>(w) << b << x << y << k << "\\n";
}
`,
    },
    {
      name: 'flusso',
      code: `#include <iostream>
#include <string>
#include <vector>
int f(int n) { switch (n) { case 1: return 10; case 2: { int z = 5; return z; } case 3: case 4: n++; break; default: n = 0; } return n; }
int main() {
    int i = 0;
    do { i++; if (i == 2) continue; if (i > 4) break; else if (i == 3) std::cout << "tre"; else std::cout << i; } while (i < 10);
    for (;;) { if (i-- < 0) break; }
    for (int a = 0, b = 10; a < b; a += 3, --b) std::cout << a << b << " ";
    if (int k = f(3); k > 2) std::cout << k; else std::cout << "no";
    while (int r = i + 3) { std::cout << r; i--; }
    int n = 3; goto fine; 
fine:
    std::cout << f(1) << f(2) << f(9) << (n > 2 ? "si" : "no") << (n, 4) << "\\n";
    return 3;
}
`,
    },
    {
      name: 'errore ubsan',
      code: `#include <iostream>
#include <string>
#include <vector>
int main() {
    int v[3] = {1, 2, 3};
    int i = 3;
    std::cout << "prima\\n";
    std::cout << v[i] << "\\n";
}
`,
    },
    {
      name: 'errore zero',
      code: `#include <iostream>
int dividi(int a, int b) { return a / b; }
int main() { int z = 0; std::cout << dividi(4, 2) << std::endl;   int k = 1 + dividi(1, z); }
`,
    },
    {
      name: 'traboccamento',
      code: `#include <iostream>
int main() { int x = 2147483647; x = x + 1; std::cout << x << "\\n"; }
`,
    },
    {
      name: 'nullo',
      code: `struct P { int x; };
int main() { P* p = nullptr; int y = 2; return p->x + y; }
`,
    },
    {
      name: 'assert',
      code: `#include <cassert>
#include <iostream>
int main() { int x = 3; assert(x > 2 && "ok"); std::cout << "a\\n"; assert(x == 4); }
`,
    },
    {
      name: 'eccezioni',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <stdexcept>
struct Mia : std::runtime_error { int c; Mia(int k) : std::runtime_error("mia"), c(k) {} };
struct G { std::string n; ~G() { std::cout << "~" << n << " "; } };
int f(int x) { G g{"f"}; if (x > 1) throw Mia(x); if (x == 1) throw 5; return x; }
int main() {
    for (int i = 0; i < 4; i++) try { G g{"m"}; std::cout << f(i) << " "; } catch (const Mia& e) { std::cout << e.what() << e.c << " "; } catch (int k) { std::cout << "int" << k << " "; }
    std::vector<int> v{1}; try { v.at(5) = 1; } catch (std::exception& e) { std::cout << "fuori\\n"; } catch (...) { }
    f(7);
}
`,
    },
    {
      name: 'ricorsione',
      code: `#include <iostream>
long long fatt(int n) { if (n <= 1) return 1; return n * fatt(n - 1); }
int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
void hanoi(int n, char a, char b, char c) { if (!n) return; hanoi(n - 1, a, c, b); std::cout << a << c << " "; hanoi(n - 1, b, a, c); }
int main() { std::cout << fatt(10) << " " << fib(7) << "\\n"; hanoi(3, 'A', 'B', 'C'); }
`,
    },
    {
      name: 'infinita',
      code: `int f(int n) { return f(n + 1) + 1; }
int main() { return f(0); }
`,
    },
    {
      name: 'oggetti globali',
      code: `#include <iostream>
#include <vector>
struct Punto { int x; Punto(int x): x(x) { } ~Punto() { std::cout << "via " << x << "\\n"; } };
Punto origine(1);
int raddoppia(int n) { return 2 * n; }
int base = raddoppia(4);
int main() {
  int y = base + origine.x;
  y = raddoppia(y);
  std::cout << y << "\\n";
}
`,
      expected: `18
via 1
`,
    },
    {
      name: 'intestazioni di altri sistemi',
      code: `#include <iostream>
#ifdef _WIN32
#include <windows.h>
#else
#include <unistd.h>
#endif
#ifdef _OPENMP
#include <omp.h>
#endif
int main() {
#ifdef _WIN32
  Sleep(1);
#else
  int n = 1;
#endif
  std::cout << n << "\\n";
}
`,
      expected: `1
`,
    },
    {
      name: 'intestazione di GCC',
      code: `#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v{3, 1, 2};
  sort(v.begin(), v.end());
  complex<double> z(1, 2);
  regex r("a+");
  cout << v[0] << " " << norm(z) << " " << regex_match("aaa", r) << endl;
}
`,
      expected: `1 5 1
`,
    },
    {
      name: 'nomi tolti dallo standard',
      code: `#include <algorithm>
#include <functional>
#include <iostream>
#include <memory>
#include <vector>
int main() {
  std::vector<int> v{1, 2, 3, 4};
  std::random_shuffle(v.begin(), v.end());
  std::auto_ptr<int> p(new int(5));
  register int n = 0;
  uint u = 7;
  for (std::size_t i = 0; i < v.size(); i++) n += v[i];
  std::cout << n + *p + u << " " << std::count_if(v.begin(), v.end(), std::bind2nd(std::greater<int>(), 2)) << "\\n";
}
`,
      expected: `22 2
`,
    },
    {
      name: 'globali',
      code: `#include <iostream>
#include <string>
#include <vector>
int contatore = 0; const double PI = 3.14; std::vector<int> tutti; static int nascosto = 4;
namespace geo { int zoom = 2; int doppio(int x) { return x * zoom; } struct P { int a = 1; }; }
enum class Colore { ROSSO, VERDE = 5, BLU }; enum Giorno { LUN, MAR };
int prossimo() { static int n = 10; n++; contatore++; return n; }
int main() { prossimo(); prossimo(); geo::P p; Colore c = Colore::BLU; Giorno g = MAR; if (c == Colore::BLU && g != LUN) tutti.push_back(geo::doppio(contatore)); std::cout << prossimo() << tutti[0] << p.a << static_cast<int>(c) << g << nascosto << PI << "\\n"; }
`,
    },
    {
      name: 'operatori',
      code: `#include <iostream>
#include <string>
#include <vector>
struct Vett { double x = 0, y = 0; Vett operator+(const Vett& o) const { return {x + o.x, y + o.y}; } Vett& operator+=(const Vett& o) { x += o.x; y += o.y; return *this; } double operator[](int i) const { return i ? y : x; } bool operator==(const Vett&) const = default; explicit operator bool() const { return x != 0; } friend std::ostream& operator<<(std::ostream& o, const Vett& v) { return o << "(" << v.x << ", " << v.y << ")"; } };
int main() { Vett a{1, 2}, b{3, 4}; Vett c = a + b; c += a; if (c) std::cout << c << c[1] << (a == b) << "\\n"; auto s = std::string("a") + "b" + std::to_string(3); s[0] = 'z'; std::cout << s << s.size() << "\\n"; }
`,
    },
    {
      name: 'algoritmi',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <numeric>
#include <functional>
#include <format>
#include <ranges>
int main() {
    std::vector<int> v{5, 3, 8, 1}; int soglia = 2;
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    auto n = std::count_if(v.begin(), v.end(), [&](int x) { return x > soglia; });
    std::function<int(int)> quad = [](int x) { return x * x; };
    std::transform(v.begin(), v.end(), v.begin(), quad);
    auto it = std::find(v.begin(), v.end(), 9); if (it != v.end()) *it = 0;
    std::cout << n << std::accumulate(v.begin(), v.end(), 0) << std::format("{:>5}|{:.2f}", v[0], 2.5) << "\\n";
    for (int x : v | std::views::filter([](int k) { return k % 2 == 0; })) std::cout << x << " ";
    auto conta = [c = 0]() mutable { return ++c; }; conta(); std::cout << conta() << "\\n";
    auto g = [](auto a, auto b) { return a + b; }; std::cout << g(1, 2.5) << "\\n";
}
`,
    },
    {
      name: 'costanti',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <array>
constexpr int quadrato(int x) { int r = x * x; return r; }
consteval int tre() { return 3; }
const int N = 4;
int main() { int a[N] = {}; std::array<int, quadrato(2)> b{}; static_assert(quadrato(3) == 9); constexpr int k = quadrato(5); switch (k) { case quadrato(5): a[N - 1] = tre(); } char c{N}; int x{a[3]}; double d = x; long l = d; unsigned u = 5u - 2; float f = 1.5f; bool t = !x || u; std::cout << a[3] << b.size() << k << int(c) << d << l << u << f << t << (long)f << "\\n"; if constexpr (sizeof(int) == 4) std::cout << "4\\n"; else std::cout << "?"; }
`,
    },
    {
      name: 'campi',
      code: `#include <iostream>
#include <string>
#include <vector>
struct B { unsigned a : 3; unsigned b : 5; }; union U { int i; float f; }; struct Ext { struct In { int k; } in; int v[2]; std::string s; };
class Conto { double saldo = 0; static int quanti; public: Conto() { quanti++; } void versa(double x) { saldo += x; } double leggi() const { return saldo; } static int n() { return quanti; } };
int Conto::quanti = 0;
int main() { B b{1, 2}; b.a = b.b + 1; U u; u.i = 3; Ext e{{1}, {2, 3}, "x"}; e.in.k++; e.v[1] = e.in.k; Conto c; c.versa(5); struct Loc { int z; } l{4}; l.z *= 2; std::cout << b.a << u.i << e.v[1] << e.s << c.leggi() << Conto::n() << l.z << "\\n"; }
`,
    },
    {
      name: 'ingresso',
      code: `#include <iostream>
#include <string>
#include <vector>
int main() { int n; std::string s; std::cout << "n? "; std::cin >> n; int t = 0, x; for (int i = 0; i < n && std::cin >> x; i++) t += x; std::cin.ignore(); std::getline(std::cin, s); std::cout << t << s << "\\n"; int y; if (std::cin >> y) std::cout << y; else std::cout << "fine\\n"; }
`,
      input: '2\n3\n4\nciao a te\nx\n',
    },
    {
      name: 'uscita',
      code: `#include <cstdlib>
#include <iostream>
void g() { std::cout << "a"; std::exit(4); }
int main() { g(); }
`,
    },
    {
      name: 'piu file',
      code: `#include "geo.h"
#include <iostream>
int main() { Punto p{1, 2}; std::cout << somma(p) << raddoppia(4) << "\\n"; }
`,
      files: {
        'geo.h': `#pragma once
struct Punto { int x, y; int s() const { return x + y; } };
int somma(const Punto& p);
inline int raddoppia(int k) {
    return 2 * k;
}
`,
        'geo.cpp': `#include "geo.h"
int somma(const Punto& p) {
    int t = p.s();
    return t + raddoppia(1);
}
`,
      },
    },
    {
      name: 'accenti',
      code: `#include <iostream>
#include <string>
#include <vector>
int main() { std::string città = "è già"; int perché = 3; std::cout << città << perché + 1 << "\\n"; /* ò */ int z = perché; z++; }
`,
    },
    {
      name: 'macro',
      code: `#include <cstdio>
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define STAMPA(x) printf("%d\\n", x)
#define PER(i, n) for (int i = 0; i < n; i++)
int main() { int a = 3, b = 4; int m = MAX(a, b); STAMPA(m); PER(k, 3) STAMPA(k); if (a) STAMPA(MAX(a, 9)); return 0; }
`,
    },
    {
      name: 'ciclo lungo',
      code: `#include <iostream>
int main() { long t = 0; for (int i = 0; i < 100000; i++) { t += i; } std::cout << t << "\\n"; }
`,
    },
    {
      name: 'mossa',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <memory>
struct R { std::unique_ptr<int> p = std::make_unique<int>(3); std::vector<std::vector<int>> g{{1}, {2, 3}}; };
R fai() { R r; *r.p = 8; return r; }
int prendi(std::unique_ptr<int> q) { return *q; }
int main() { R a = fai(); auto q = std::move(a.p); std::cout << (a.p == nullptr) << *q << prendi(std::move(q)) << a.g[1][1] << "\\n"; auto s = std::make_unique<int[]>(3); s[0] = 4; std::cout << s[0] << "\\n"; }
`,
    },
    {
      name: 'liberata',
      code: `#include <iostream>
int main() { int* p = new int(5); int* q = p; delete p; p = nullptr; std::cout << (q != nullptr) << "\\n"; int* perso = new int(1); perso = nullptr; return 0; }
`,
    },
    {
      name: 'ritorni',
      code: `#include <iostream>
#include <string>
#include <vector>
std::string saluta(std::string n) { std::string s = "ciao " + n; return s; }
std::vector<int> pari(int n) { std::vector<int> r; for (int i = 0; i < n; i++) if (i % 2 == 0) r.push_back(i); return r; }
std::string brevi() { return "x"; }
void niente(int) { return; }
auto coppia() { return std::pair{1, 2.5}; }
int& primo(std::vector<int>& v) { return v[0]; }
int main() { auto v = pari(5); primo(v) = 9; niente(1); std::cout << saluta("Ada") << v.size() << v[0] << brevi() << coppia().second << "\\n"; }
`,
    },
    {
      name: 'tipi della libreria',
      code: `#include <bitset>
#include <chrono>
#include <complex>
#include <expected>
#include <filesystem>
#include <iostream>
#include <list>
#include <ranges>
#include <span>
#include <vector>
#include <any>
#include <thread>
#include <coroutine>
#include <map>
#include <mutex>
#include <regex>
using namespace std;
expected<int,string> half(int n){if(n%2)return unexpected("dispari");return n/2;}
struct Naturali{struct It{int n;int operator*()const{return n;}It& operator++(){++n;return *this;}bool operator!=(const It& o)const{return n!=o.n;}};using value_type=int;int m;It begin()const{return {0};}It end()const{return {m};}};
union Doppio{int a;float b;};
template<class T> struct Nodo{T valore;unique_ptr<Nodo> dopo;};
struct Privato{private:int x=3;friend int legge(const Privato&);public:virtual ~Privato()=default;};
int legge(const Privato& p){return p.x;}
struct Figlio:private Privato{int y=4;};
struct SenzaCopia{SenzaCopia()=default;SenzaCopia(const SenzaCopia&)=delete;int z=1;};
#define QUADRATO(x) ((x)*(x))
int main(){
  bitset<8> b(37);b.flip(0);
  complex<double> z(1,2);z*=z;
  auto d=chrono::milliseconds(1500);
  auto r=half(10),q=half(3);
  filesystem::path p="casa/file.txt";
  vector<int> v{4,5,6};auto it=v.begin();++it;*it=9;
  list<int> l{1,2};auto k=l.begin();
  span<int> s(v);
  auto pari=v|views::filter([](int x){return x%2==0;});
  for(int x:pari)cout<<x<<' ';
  Naturali n{4};for(int x:n)cout<<x;
  Doppio u{3};u.b=1.5f;
  vector<bool> bb{true,false};
  any a=5;reference_wrapper<int> w=v[0];
  map<string,vector<pair<int,double>>> m;m["a"].push_back({1,2.5});
  Nodo<int> testa{1,make_unique<Nodo<int>>(Nodo<int>{2,nullptr})};
  Figlio f;SenzaCopia sc;mutex mm;regex re("a+");
  auto [x,y]=pair{1,2};
  cout<<QUADRATO(x+y)<<' '<<b<<z<<d.count()<<*r<<q.error()<<p<<*it<<*k<<s.size()<<any_cast<int>(a)<<w.get()<<bb[0]<<u.a<<testa.dopo->valore<<legge(Privato{})<<f.y<<sc.z<<regex_search("baa",re)<<endl;
  int array[2][3]={{1,2,3},{4,5,6}};int (*riga)[3]=array;cout<<riga[1][2]<<endl;
  struct {int h;} anonimo{3};cout<<anonimo.h<<endl;
}
`,
    },
    {
      name: 'nomi della libreria',
      code: `#include <iostream>
#include <vector>
using namespace std;
int log2(int n){int k=0;while(n>1){n/=2;k++;}return k;}
double round(double x,int d){return x+d;}
struct gcd{int a,b;};
int main(){vector<int> v{1,2,9};for(int x:v)cout<<log2(x)<<' ';gcd g{1,2};cout<<g.a<<round(2.0,1)<<endl;}
`,
      expected: `0 1 3 13
`,
    },
    {
      name: 'lettere accentate',
      code: `#include <iostream>
#include <vector>
#include <map>
struct Città { int età = 3; std::string più() const { return "è"; } };
int perché(int già) { return già + 1; }
int main() { Città c; std::vector<int> quantità{1, 2}; std::map<std::string, int> m{{"è", 1}}; for (int però : quantità) c.età += però; auto λ = [&](int x) { return x + c.età; }; std::cout << perché(c.età) << c.più() << λ(1) << m["è"] << "\\n"; }
`,
      expected: `7è71
`,
    },
  ],
  java: [
    {
      name: 'file in un metodo',
      code: `import java.io.*;
import java.util.*;

public class Main {
    static int leggi(String nome) throws IOException {
        try (Scanner s = new Scanner(new File(nome))) {
            return s.nextInt();
        }
    }
    static class Conto {
        int n = 3;
        void stampa(String... a) throws IOException {
            try (StringReader s = new StringReader("abc")) {
                if (a.length > 1) { System.out.println("tanti"); return; }
                System.out.println(a[0] + n + (char) s.read());
            }
        }
    }
    static class Altro extends Conto {
        @Override void stampa(String... a) throws IOException {
            try (StringReader s = new StringReader("x")) { if (a.length == 0) return; }
            super.stampa(a);
        }
    }
    static <X> X preso(List<X> v, final int k) {
        while (true) {
            try (StringReader s = new StringReader("x")) { return v.get(k); }
        }
    }
    public static void main(String[] args) throws IOException {
        try (PrintWriter w = new PrintWriter(new FileWriter("numeri.txt"))) {
            w.println(41);
            w.println(42);
        }
        System.out.println(leggi("numeri.txt"));
        try {
            System.out.println(leggi("manca.txt"));
        } catch (IOException e) {
            System.out.println("manca");
        }
        new Altro().stampa("uno");
        new Altro().stampa("uno", "due");
        System.out.println(preso(List.of("a", "b"), 1));
    }
}
`,
    },
    {
      name: 'oggetti e metodi',
      code: `import java.util.*;
public class Main {
    static class Conto {
        private double saldo; private final String nome; static int quanti = 0;
        Conto(String nome, double saldo) { this.nome = nome; this.saldo = saldo; quanti++; }
        Conto(String nome) { this(nome, 0); }
        void versa(double q) { if (q <= 0) throw new IllegalArgumentException("importo non valido: " + q); saldo += q; }
        double saldo() { return saldo; }
        @Override public String toString() { return nome + ": " + saldo; }
    }
    static class ContoPremio extends Conto {
        int punti;
        ContoPremio(String n) { super(n, 10); punti = 1; }
        @Override void versa(double q) { super.versa(q); punti += (int) q / 10; }
    }
    public static void main(String[] args) {
        Conto a = new Conto("Ada", 5), b = a;
        b.versa(20);
        Conto c = new ContoPremio("Ugo");
        c.versa(35);
        System.out.println(a + " " + c + " " + Conto.quanti);
        try { a.versa(-1); } catch (IllegalArgumentException e) { System.out.println("preso " + e.getMessage()); } finally { System.out.println("fine"); }
        System.out.println(c instanceof ContoPremio p ? p.punti : -1);
        if (c instanceof ContoPremio q && q.punti > 2) System.out.println(q.punti);
        if (!(a instanceof ContoPremio r)) System.out.println("no"); else System.out.println(r.punti);
        a = null;
        a.versa(1);
    }
}
`,
    },
    {
      name: 'cicli strani',
      code: `public class Main {
    public static void main(String[] args) {
        esterno:
        for (int i = 0, j = 10; i < j; i++, j--) {
            for (int k = 0; ; k++) {
                if (k == 3) break;
                if (i == 2) continue esterno;
                if (i == 4) break esterno;
                System.out.print(i * k + " ");
            }
        }
        System.out.println();
        int n = 5;
        while (n-- > 0) if (n % 2 == 0) System.out.print(n);
        do n++; while (n < 3);
        System.out.println(" " + n);
        for (;;) { n *= 2; if (n > 50) break; }
        int[] v = new int[3]; int p = 0;
        v[p++] = 7; v[p++] += 2; v[--p]--; v[2] = v[0] = 9;
        for (int x : v) System.out.print(x + ",");
        for (char ch = 'a'; ch <= 'e'; ch += 2) System.out.print(ch);
        byte b = 5; b += 3; b++; short s = b; long l = 1L << 35; l >>>= 3; int q = (int) l; float f = 1 / 3f; double d = 1e-7;
        System.out.println(b + " " + s + " " + l + " " + q + " " + f + " " + d + " " + (char) (ch(3)) + (5 & 3 | 8 ^ 2) + ~7 + (-n) + (true ^ false));
        while (true) { if (n > 0) { n = 0; continue; } break; }
        int a = 3, z = a = 4; a = z == 4 ? a > 3 ? 1 : 2 : 3; System.out.println(a + z);
        final int K = 2; switch (a + 1) { case K: System.out.println("due"); case 3: System.out.println("tre"); break; default: System.out.println("altro"); }
    }
    static int ch(int x) { return 'a' + x; }
}
`,
    },
    {
      name: 'switch',
      code: `import java.util.*;
public class Main {
    enum Giorno { LUN, MAR, DOM; boolean festa() { return this == DOM; } }
    sealed interface Forma permits Cerchio, Quadrato {}
    record Cerchio(double r) implements Forma {}
    record Quadrato(double lato) implements Forma { Quadrato { if (lato < 0) throw new IllegalArgumentException("lato"); } double area() { return lato * lato; } }
    static double area(Forma f) {
        return switch (f) {
            case Cerchio c when c.r() > 100 -> -1;
            case Cerchio(double r) -> Math.PI * r * r;
            case Quadrato q -> { double l = q.lato(); yield l * l; }
        };
    }
    public static void main(String[] args) {
        for (Giorno g : Giorno.values()) {
            String t = switch (g) { case LUN, MAR -> "lavoro"; case DOM -> { String x = "ri"; yield x + "poso"; } };
            switch (g) { case LUN -> System.out.println("inizio"); case DOM -> { System.out.println("fine"); } default -> {} }
            System.out.println(g + " " + t + " " + g.festa() + g.ordinal());
        }
        String s = "b";
        switch (s) { case "a": System.out.println(1); break; case "b": int y = 2; System.out.println(y); default: System.out.println(3); }
        System.out.printf("%.2f %.1f%n", area(new Cerchio(1)), area(new Quadrato(2)));
        System.out.println(new Quadrato(3) + " " + new Quadrato(3).equals(new Quadrato(3)));
        new Quadrato(-1);
    }
}
`,
    },
    {
      name: 'raccolte',
      code: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
public class Main {
    static <T extends Comparable<T>> T massimo(List<T> l) { T m = l.get(0); for (T x : l) if (x.compareTo(m) > 0) m = x; return m; }
    public static void main(String[] args) {
        List<Integer> l = new ArrayList<>(List.of(5, 3, 8));
        l.add(1, 7); l.remove(0); l.remove(Integer.valueOf(8));
        Map<String, Integer> m = new HashMap<>();
        for (String p : "a b a c b a".split(" ")) m.put(p, m.getOrDefault(p, 0) + 1);
        m.merge("a", 10, Integer::sum);
        System.out.println(l + " " + m + " " + massimo(l));
        Set<String> s = new TreeSet<>(m.keySet()); s.add("z");
        Deque<Integer> d = new ArrayDeque<>(); d.push(1); d.addLast(2); System.out.println(d.pop() + " " + d);
        l.sort((a, b) -> b - a);
        l.forEach(x -> { int q = x * x; System.out.print(q + ";"); });
        System.out.println(l.stream().filter(x -> x > 3).map(x -> "n" + x).collect(Collectors.joining(",")));
        Function<Integer, Integer> raddoppia = x -> { return x * 2; }; Supplier<List<String>> crea = ArrayList::new;
        System.out.println(raddoppia.apply(4) + raddoppia.andThen(x -> x + 1).apply(5) + crea.get().size());
        int[][] t = {{1, 2}, {3, 4, 5}}; int tot = 0; for (int[] r : t) for (int x : r) tot += x; t[1][2]++; System.out.println(tot + Arrays.toString(t[1]) + t.length + t[1].length);
        for (Map.Entry<String, Integer> e : m.entrySet()) System.out.print(e.getKey() + e.getValue());
        Iterator<Integer> it = l.iterator(); while (it.hasNext()) if (it.next() > 3) it.remove(); System.out.println(l);
        var copia = new ArrayList<>(l); copia.add(99); System.out.println(l.size() + " " + copia.size());
        for (Integer x : l) l.add(x);
    }
}
`,
    },
    {
      name: 'eccezioni',
      code: `import java.util.*;
public class Main {
    static class Fondi extends Exception { final int manca; Fondi(int m) { super("mancano " + m); manca = m; } }
    static class Risorsa implements AutoCloseable { String n; Risorsa(String n) { this.n = n; System.out.println("apre " + n); } public void close() { System.out.println("chiude " + n); } }
    static int prova(int x) throws Fondi { try { if (x > 2) throw new Fondi(x); return x; } finally { System.out.println("finally " + x); } }
    static int tutto() { try { return 1; } finally { System.out.println("f"); } }
    public static void main(String[] args) throws Exception {
        for (int i = 1; i < 4; i += 2) try { System.out.println(prova(i)); } catch (Fondi e) { System.out.println(e.getMessage() + e.manca); }
        try (Risorsa a = new Risorsa("a"); Risorsa b = new Risorsa("b")) { System.out.println(a.n + b.n); throw new IllegalStateException("dentro"); } catch (IllegalStateException | NullPointerException e) { System.out.println(e); }
        System.out.println(tutto());
        try { Object o = "x"; Integer i = (Integer) o; } catch (ClassCastException e) { System.out.println("cast"); }
        try { Integer.parseInt("due"); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
        try { try { int z = 0; System.out.println(1 / z); } catch (ArithmeticException e) { throw new RuntimeException("sopra", e); } } catch (RuntimeException e) { System.out.println(e.getMessage() + " " + e.getCause().getMessage()); }
        prova(9);
    }
}
`,
    },
    {
      name: 'ricorsione',
      code: `public class Main {
    static long fatt(int n) { return n <= 1 ? 1 : n * fatt(n - 1); }
    static int fib(int n) { if (n < 2) return n; return fib(n - 1) + fib(n - 2); }
    static void hanoi(int n, char a, char b, char c) { if (n == 0) return; hanoi(n - 1, a, c, b); System.out.print(a + "" + c + " "); hanoi(n - 1, b, a, c); }
    public static void main(String[] args) { System.out.println(fatt(10) + " " + fib(6)); hanoi(3, 'A', 'B', 'C'); System.out.println(); System.out.println(fatt(300)); }
}
`,
    },
    {
      name: 'ricorsione senza fine',
      code: `public class Main { static int giu(int n) { return giu(n + 1) + 1; } public static void main(String[] args) { System.out.println("via"); giu(0); } }
`,
    },
    {
      name: 'lungo',
      code: `public class Main { public static void main(String[] args) { long s = 0; for (int i = 0; i < 200000; i++) { s += i % 7; } System.out.println(s); } }
`,
    },
    {
      name: 'interfacce e anonime',
      code: `import java.util.*;
public class Main {
    interface Saluto { String di(String n); default String forte(String n) { return di(n).toUpperCase(); } static Saluto base() { return n -> "ciao " + n; } }
    static abstract class Animale { String nome; Animale(String n) { nome = n; } abstract String verso(); public String toString() { return nome + " fa " + verso(); } }
    static class Cane extends Animale { Cane() { super("cane"); } String verso() { return "bau"; } }
    class Interna { int k = valore * 2; int dammi() { return k + valore; } }
    int valore = 4;
    static int contatore; static final int MAX = 3; static List<String> registro = new ArrayList<>();
    static { contatore = 10; registro.add("pronto"); }
    { valore++; }
    public static void main(String[] args) {
        Saluto s = new Saluto() { int volte = 0; public String di(String n) { volte++; return "salve " + n + volte; } };
        System.out.println(s.di("Ada") + s.forte("Ugo") + Saluto.base().forte("Lia"));
        List<Animale> zoo = List.of(new Cane(), new Animale("gatto") { String verso() { return "miao"; } });
        for (Animale a : zoo) System.out.println(a);
        Main m = new Main(); Main.Interna i = m.new Interna(); System.out.println(i.dammi() + contatore++ + MAX + registro.get(0));
        contatore += 5; System.out.println(contatore); registro.add("x"); m.valore--; System.out.println(m.valore);
        class Locale { int doppio(int x) { return x * 2 + contatore; } } System.out.println(new Locale().doppio(3));
        Comparator<String> c = Comparator.comparing(String::length); System.out.println(c.compare("a", "bb"));
    }
}
`,
    },
    {
      name: 'tipi e stringhe',
      code: `public class Main {
    static void f(int x) { System.out.print("int "); } static void f(long x) { System.out.print("long "); } static void f(double x) { System.out.print("double "); } static void f(Object x) { System.out.print("Object "); } static void f(char x) { System.out.print("char "); } static void f(Integer x) { System.out.print("Integer "); }
    static double media(int... v) { double s = 0; for (int x : v) s += x; return v.length == 0 ? 0 : s / v.length; }
    static Integer forse(boolean b) { return b ? null : 5; }
    static int unisci(Integer a) { return a; }
    public static void main(String[] args) {
        int i = 1; long l = 2; double d = 3; char c = 'x'; Integer w = 7; short s = 4; Object o = i; float g = 2.5f; byte b = 1;
        f(i); f(l); f(d); f(c); f(w); f(s); f(o); f(g); f(b); f("a"); f(i + l); f(c + 1); f((char) (c + 1)); System.out.println();
        System.out.println(media() + media(1, 2) + 7 / 2 + 7 / 2.0 + 7 % 3 + "" + c + 1 + (c + 1));
        String t = "Ciao"; t += 1; t += 'c'; t = t.toUpperCase() + t.charAt(0) + t.length() + t.substring(1, 3) + t.equals("x") + (t == t);
        System.out.println(t + " perché " + null + " €" + "\\"q\\"\\n\\ttab");
        StringBuilder sb = new StringBuilder(); for (int k = 0; k < 3; k++) sb.append(k).append(','); sb.setLength(sb.length() - 1); System.out.println(sb.reverse());
        System.out.println(forse(false) + " " + forse(true)); System.out.println(Integer.MAX_VALUE + 1); System.out.println(0.1 + 0.2); System.out.println((int) 3.99 + (long) -2.5);
        String testo = """
            riga "uno"
            due""";
        System.out.println(testo.lines().count());
        final int K = 3; byte q = K; q = (byte) 300; System.out.println(q); boolean x = i > 0 || 1 / (i - 1) > 0; x &= true; System.out.println(x ? "si" : "no");
        System.err.println("avviso");
    }
}
`,
    },
    {
      name: 'senza classe',
      code: `int doppio(int x) { return x * 2; }
void main() {
    int a = doppio(4);
    System.out.println("a = " + a);
    var nomi = new ArrayList<String>();
    nomi.add("Ada");
    for (String n : nomi) System.out.println(n);
}
`,
    },
    {
      name: 'uscita',
      code: `public class Main { public static void main(String[] args) { for (int i = 0; ; i++) { System.out.println(i); if (i == 3) System.exit(4); } } }
`,
    },
    {
      name: 'ingresso',
      code: `import java.util.Scanner;
public class Main { public static void main(String[] args) { Scanner in = new Scanner(System.in); System.out.print("Quanti? "); int n = in.nextInt(), t = 0; for (int i = 0; i < n; i++) { System.out.print("v" + i + "? "); t += in.nextInt(); } System.out.println("totale " + t); String r = in.nextLine(); System.out.println("[" + r + "]" + in.hasNextLine()); } }
`,
      input: '2\n10\n5\n6\n7\n',
    },
    {
      name: 'generici',
      code: `import java.util.*;
public class Main {
    static class Nodo<T> { T valore; Nodo<T> dopo; Nodo(T v, Nodo<T> d) { valore = v; dopo = d; } }
    static class Pila<T> implements Iterable<T> {
        private Nodo<T> cima; private int n;
        void metti(T v) { cima = new Nodo<>(v, cima); n++; }
        T togli() { if (cima == null) throw new RuntimeException("vuota"); T v = cima.valore; cima = cima.dopo; n--; return v; }
        public Iterator<T> iterator() { return new Iterator<T>() { Nodo<T> qui = cima; public boolean hasNext() { return qui != null; } public T next() { T v = qui.valore; qui = qui.dopo; return v; } }; }
    }
    static <A, B extends A> void copia(List<? super A> a, List<B> b) { for (B x : b) a.add(x); }
    public static void main(String[] args) {
        Pila<String> p = new Pila<>(); p.metti("a"); p.metti("b"); p.metti("c"); System.out.println(p.togli() + p.n);
        for (String s : p) System.out.print(s); System.out.println();
        List<Object> o = new ArrayList<>(); copia(o, List.of(1, 2)); System.out.println(o);
        Nodo<Integer> giro = new Nodo<>(1, null); giro.dopo = giro; System.out.println(giro.dopo.dopo.valore);
        p.togli(); p.togli(); p.togli();
    }
}
`,
    },
    {
      name: 'array nullo',
      code: `public class Main { int[] dati; String nome; public static void main(String[] args) { Main m = new Main(); int[][] g = new int[2][]; g[0] = new int[]{1, 2}; System.out.println(g[0][1]); System.out.println(m.nome); int[] vuoto = null; try { System.out.println(vuoto.length); } catch (NullPointerException e) { System.out.println("null"); } System.out.println(m.dati[0]); } }
`,
    },
    {
      name: 'toString chiamati',
      code: `public class Main { static int c = 0; static class P { int x = ++c; public String toString() { c += 10; return "P" + x; } public boolean equals(Object o) { return o instanceof P p && p.x == x; } public int hashCode() { System.out.print("h"); return x; } } public static void main(String[] a) { P p = new P(), q = new P(); System.out.println(p + "" + q + p.equals(q)); var s = new java.util.HashSet<P>(); s.add(p); s.add(p); s.add(q); System.out.println(s.size() + " " + c); } }
`,
    },
    {
      name: 'errore di compilazione',
      code: `public class Main { public static void main(String[] args) { int x = "a"; } }
`,
    },
    {
      name: 'due file',
      code: `public class Main { public static void main(String[] args) { Punto p = new Punto(1, 2); p.sposta(3, 4); System.out.println(p.x + "," + p.y + " " + Punto.fatti); } }
`,
      files: {
        'Punto.java': `public class Punto { int x, y; static int fatti; public Punto(int x, int y) { this.x = x; this.y = y; fatti++; } public void sposta(int dx, int dy) { x += dx; y += dy; } }
`,
      },
    },
    {
      name: 'caso',
      code: `import java.util.*;
public class Main { public static void main(String[] a) { Random r = new Random(7); int s = 0; for (int i = 0; i < 5; i++) { int d = 1 + r.nextInt(6); s += d; } System.out.println(s); long t = System.currentTimeMillis(); System.out.println(t > 0); int m = (int) (Math.random() * 3); System.out.println(m < 3); } }
`,
    },
    {
      name: 'tris',
      code: `import java.util.*;
public class Main {
    static char[][] g = new char[3][3];
    static boolean vince(char c) { for (int i = 0; i < 3; i++) { if (g[i][0] == c && g[i][1] == c && g[i][2] == c) return true; if (g[0][i] == c && g[1][i] == c && g[2][i] == c) return true; } return g[0][0] == c && g[1][1] == c && g[2][2] == c || g[0][2] == c && g[1][1] == c && g[2][0] == c; }
    public static void main(String[] args) { for (char[] r : g) Arrays.fill(r, '.'); int[] m = {4, 0, 2, 6, 3, 5, 1, 7, 8}; char t = 'X'; for (int k : m) { g[k / 3][k % 3] = t; if (vince(t)) { System.out.println("vince " + t); break; } t = t == 'X' ? 'O' : 'X'; } for (char[] r : g) System.out.println(new String(r)); }
}
`,
    },
    {
      name: 'eccezioni rilanciate',
      code: `public class Main {
    static int a(String s) { try { try { return Integer.parseInt(s); } catch (IllegalArgumentException e) { System.out.println("dentro"); throw new RuntimeException("d", e); } } catch (RuntimeException e) { System.out.println("ok " + e.getMessage()); } return 0; }
    static int b(String s) { try { return Integer.parseInt(s); } catch (Throwable e) { System.out.println("dentro"); throw e; } finally { System.out.println("fin"); } }
    static String c(String s) { try { try { return "" + Integer.parseInt(s); } finally { System.out.println("f1"); } } catch (RuntimeException e) { return "r"; } finally { System.out.println("f2"); } }
    static int gira(boolean x) { return 1; }
    static int d(int k) throws Exception { try { if (k > 1) throw new Exception("k"); return k; } catch (RuntimeException e) { return -1; } }
    static void e(int k) { for (int i = 0; i < 2; i++) { try { try { if (i == k) throw new IllegalStateException("i" + i); System.out.println("va " + i); } catch (IllegalStateException x) { throw new RuntimeException("da " + x.getMessage()); } } catch (RuntimeException x) { System.out.println("ok " + x.getMessage()); } } }
    public static void main(String[] args) { System.out.println(a("1") + a("x")); try { b("x"); } catch (RuntimeException e) { System.out.println("ok b"); } System.out.println(c("2") + c("x") + gira(false)); try { d(2); } catch (Exception e) { System.out.println("ok " + e.getMessage()); } e(1); Altri.prove(); }
}
class Altri {
    static int uno(String s) { int x; try { try { x = Integer.parseInt(s); } catch (NumberFormatException e) { System.out.println("u"); throw new RuntimeException("d", e); } } catch (IllegalStateException e) { x = -1; } return x; }
    static String due(String s) { String x; try { try { x = s.trim(); if (x.isEmpty()) throw new IllegalStateException("vuoto"); } catch (NullPointerException e) { System.out.println("n"); throw new IllegalStateException("nullo"); } } catch (IllegalStateException e) { x = e.getMessage(); } return x; }
    static void tre() { try { try { try { throw new RuntimeException("1"); } catch (RuntimeException e) { throw new RuntimeException(e.getMessage() + "2"); } } catch (RuntimeException e) { throw new RuntimeException(e.getMessage() + "3"); } } catch (RuntimeException e) { System.out.println(e.getMessage()); } }
    static long quattro(int k) { long t = 0; for (int i = 0; i < 3; i++) try { try { if (i == k) throw new Error("e"); t += i; } finally { t += 10; } } catch (Error e) { t += 100; } return t; }
    static void cinque() { try { try { throw new Exception("a"); } catch (Exception e) { System.out.println("c"); throw new IllegalStateException("b"); } } catch (NullPointerException e) { System.out.println("mai"); } }
    static void prove() { System.out.println(uno("4")); try { uno("x"); } catch (RuntimeException e) { System.out.println("fuori " + e.getMessage()); } System.out.println(due(" a ") + due(" ")); tre(); System.out.println(quattro(1)); try { cinque(); } catch (IllegalStateException e) { System.out.println("fuori " + e.getMessage()); } }
}
`,
    },
    {
      name: 'eccezioni annidate',
      code: `public class Main {
    static int k = 0;
    static void m() { k++; throw new IllegalStateException("m" + k); }
    static void p(String s) { System.out.print(s + " "); }
    static void uno() { try { try { m(); } catch (RuntimeException t) { p("c"); m(); } } finally { p("g"); } p("dopo"); }
    static void due() { for (int i = 0; i < 2; i++) { try { try { m(); } catch (RuntimeException t) { p("c"); m(); } } finally { p("g"); } } }
    static void tre() { try { m(); } catch (RuntimeException e) { p("c"); if (k == 0) throw e; try { m(); } catch (RuntimeException u) { p("d"); m(); } m(); } finally { p("g"); } p("dopo"); }
    static void quattro() { try { try { try { m(); } catch (RuntimeException t) { p("c"); m(); } } catch (RuntimeException z) { p("d"); m(); } } finally { p("g"); } k++; }
    static void cinque() { Object o = new Object(); try { synchronized (o) { m(); } } catch (RuntimeException t) { p("c"); throw t; } finally { p("g"); } }
    static int sei() { int x = 1; try { x = 2; m(); } catch (RuntimeException t) { x += 10; try { m(); } finally { x += 100; p("x" + x); } } finally { p("g" + x); } return x; }
    static void prova(Runnable r) { try { r.run(); } catch (RuntimeException e) { p("fuori " + e.getMessage()); } System.out.println(); }
    public static void main(String[] args) { prova(Main::uno); prova(Main::due); prova(Main::tre); prova(Main::quattro); prova(Main::cinque); prova(Main::sei); }
}
`,
      expected: `c g fuori m2 
c g fuori m4 
c d g fuori m7 
c d g fuori m10 
c g fuori m11 
x112 g112 fuori m13 
`,
    },
    {
      name: 'thread',
      code: `import java.util.*;
class Conto { int saldo = 0; synchronized void versa(int n) { int prima = saldo; saldo = prima + n; } }
class Main {
    static Conto conto = new Conto();
    static class Lavoro extends Thread {
        private final int quanti;
        Lavoro(int quanti) { this.quanti = quanti; }
        @Override public void run() {
            for (int i = 0; i < quanti; i++) {
                conto.versa(10);
                try { Thread.sleep(5); } catch (InterruptedException e) { return; }
            }
            System.out.println(getName() + " finito");
        }
    }
    public static void main(String[] args) throws InterruptedException {
        List<Thread> tutti = new ArrayList<>();
        for (int k = 1; k <= 2; k++) tutti.add(new Lavoro(k + 1));
        Thread altro = new Thread(() -> { int x = 3; System.out.println("lambda " + x); }, "aiutante");
        tutti.add(altro);
        for (Thread t : tutti) t.start();
        for (Thread t : tutti) t.join();
        System.out.println("Saldo " + conto.saldo);
    }
}
`,
      expected: `lambda 3
Thread-0 finito
Thread-1 finito
Saldo 50
`,
    },
    {
      name: 'gruppi di thread',
      code: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.*;
import java.security.MessageDigest;

public class Main {
  static int saldo = 0;
  static final Lock chiave = new ReentrantLock();
  static class Somma extends RecursiveTask<Long> {
    final int da, a;
    Somma(int da, int a) { this.da = da; this.a = a; }
    @Override protected Long compute() {
      if (a - da <= 10) { long s = 0; for (int i = da; i < a; i++) s += i; return s; }
      Somma sinistra = new Somma(da, (da + a) / 2), destra = new Somma((da + a) / 2, a);
      sinistra.fork();
      return destra.compute() + sinistra.join();
    }
  }
  public static void main(String[] args) throws Exception {
    ExecutorService gruppo = Executors.newFixedThreadPool(3);
    List<Future<Integer>> risposte = new ArrayList<>();
    for (int i = 1; i <= 5; i++) { final int n = i; risposte.add(gruppo.submit(() -> { Thread.sleep(5); return n * n; })); }
    int totale = 0;
    for (Future<Integer> f : risposte) totale += f.get();
    System.out.println("totale " + totale);
    Future<?> guasto = gruppo.submit(() -> { throw new IllegalStateException("no"); });
    try { guasto.get(); } catch (ExecutionException e) { System.out.println(e + " / " + e.getCause()); }
    CountDownLatch pronti = new CountDownLatch(3);
    for (int i = 0; i < 3; i++) gruppo.execute(() -> { chiave.lock(); try { saldo += 10; } finally { chiave.unlock(); } pronti.countDown(); });
    pronti.await();
    System.out.println("saldo " + saldo + " " + Thread.currentThread().getName());
    gruppo.execute(() -> System.out.println(Thread.currentThread().getName().startsWith("pool-1-thread-")));
    gruppo.shutdown();
    System.out.println(gruppo.awaitTermination(1, TimeUnit.SECONDS) + " " + gruppo.isTerminated());
    CompletableFuture<String> catena = CompletableFuture.supplyAsync(() -> 20).thenApply(x -> x + 1).thenCombine(CompletableFuture.supplyAsync(() -> 2), (a, b) -> "vale " + a * b);
    System.out.println(catena.get() + " " + catena.join());
    System.out.println(CompletableFuture.supplyAsync(() -> { if (true) throw new RuntimeException("male"); return 1; }).exceptionally(e -> { System.out.println(e); return -1; }).join());
    System.out.println(new ForkJoinPool().invoke(new Somma(0, 1000)) + " " + ForkJoinPool.commonPool().invoke(new Somma(0, 100)));
    BlockingQueue<Integer> nastro = new LinkedBlockingQueue<>(2);
    Thread produttore = new Thread(() -> { try { for (int i = 0; i < 5; i++) nastro.put(i); nastro.put(-1); } catch (InterruptedException e) { } });
    produttore.start();
    int letti = 0; for (int x = nastro.take(); x >= 0; x = nastro.take()) letti += x;
    System.out.println("letti " + letti);
    Semaphore posti = new Semaphore(2); posti.acquire(); System.out.println(posti.tryAcquire() + " " + posti.tryAcquire() + " " + posti.availablePermits());
    CyclicBarrier arrivo = new CyclicBarrier(2, () -> System.out.println("insieme"));
    Thread altro = new Thread(() -> { try { arrivo.await(); } catch (Exception e) { System.out.println(e); } }); altro.start(); arrivo.await(); altro.join();
    ScheduledExecutorService orologio = Executors.newScheduledThreadPool(1);
    AtomicInteger battiti = new AtomicInteger();
    ScheduledFuture<?> ogni = orologio.scheduleAtFixedRate(() -> battiti.incrementAndGet(), 0, 5, TimeUnit.MILLISECONDS);
    Thread.sleep(40); ogni.cancel(false); orologio.shutdown(); System.out.println(battiti.get() >= 4);
    for (String nome : new String[] {"MD5", "SHA-1", "SHA-256", "SHA-512", "SHA-224", "SHA-384"}) {
      byte[] impronta = MessageDigest.getInstance(nome).digest("abc".getBytes());
      StringBuilder testo = new StringBuilder(); for (byte b : impronta) testo.append(String.format("%02x", b));
      System.out.println(nome + " " + testo + " " + HexFormat.of().formatHex(impronta).equals(testo.toString()));
    }
    System.out.println(gruppo.getClass().getName() + " " + (ThreadLocalRandom.current().nextInt(3, 5) >= 3));
    Condition vuota = chiave.newCondition(); chiave.lock();
    Thread sveglia = new Thread(() -> { chiave.lock(); vuota.signalAll(); chiave.unlock(); }); sveglia.start(); vuota.await(); chiave.unlock(); System.out.println("svegliato");
    ExecutorService aperto = Executors.newSingleThreadExecutor(); aperto.submit(() -> System.out.println("chiuso")); aperto.close();
  }
}
`,
      expected: `totale 55
java.util.concurrent.ExecutionException: java.lang.IllegalStateException: no / java.lang.IllegalStateException: no
saldo 30 main
true
true true
vale 42 vale 42
java.util.concurrent.CompletionException: java.lang.RuntimeException: male
-1
499500 4950
letti 10
true false 0
insieme
true
MD5 900150983cd24fb0d6963f7d28e17f72 true
SHA-1 a9993e364706816aba3e25717850c26c9cd0d89d true
SHA-256 ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad true
SHA-512 ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f true
SHA-224 23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7 true
SHA-384 cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7 true
java.util.concurrent.ThreadPoolExecutor true
svegliato
chiuso
`,
    },
    {
      name: 'cause',
      code: `import java.util.concurrent.*;
public class Main {
  static class Mia extends RuntimeException { Mia(Throwable c) { super(c); } }
  static class Altra extends Exception { Altra(String m, Throwable c) { super(m, c); } }
  public static void main(String[] args) {
    Exception base = new java.io.IOException("disco");
    System.out.println(new RuntimeException(base));
    System.out.println(new RuntimeException(base).getMessage());
    System.out.println(new Mia(base));
    System.out.println(new Mia(null).getMessage() + " " + new Error(base));
    System.out.println(new Altra(null, base) + " " + new Altra("m", base).getCause());
    System.out.println(new ExecutionException(base) + " " + new IllegalStateException(base) + " " + new java.io.UncheckedIOException(new java.io.IOException("u")));
    System.out.println(new AssertionError(base) + " " + new AssertionError(5));
  }
}
`,
      expected: `java.lang.RuntimeException: java.io.IOException: disco
java.io.IOException: disco
Main$Mia: java.io.IOException: disco
null java.lang.Error: java.io.IOException: disco
Main$Altra java.io.IOException: disco
java.util.concurrent.ExecutionException: java.io.IOException: disco java.lang.IllegalStateException: java.io.IOException: disco java.io.UncheckedIOException: java.io.IOException: u
java.lang.AssertionError: java.io.IOException: disco java.lang.AssertionError: 5
`,
    },
    {
      name: 'metodi aggiunti',
      code: `import java.math.*;
import java.util.*;
import java.util.stream.*;
public class Main {
  record P(String n, int e) { }
  public static void main(String[] args) throws Exception {
    System.out.println(IntStream.rangeClosed(1, 100).parallel().sum() + " " + LongStream.range(0, 5).parallel().map(x -> x * x).sum() + " " + DoubleStream.of(1, 2).sequential().sum());
    System.out.println(new BigDecimal("2").sqrt(new MathContext(30)) + " " + new BigDecimal("16").sqrt(MathContext.UNLIMITED) + " " + new BigDecimal("0.0400").sqrt(MathContext.DECIMAL64) + " " + new BigDecimal("1E+3").sqrt(new MathContext(5)) + " " + new BigDecimal("100").sqrt(new MathContext(10))+ " " + new BigDecimal("1.44").sqrt(new MathContext(10)));
    System.out.println(Integer.parseUnsignedInt("4294967295") + " " + Long.parseUnsignedLong("ffffffffffffffff", 16) + " " + Long.parseUnsignedLong("18446744073709551615"));
    P[] tutti = {new P("b", 2), new P("a", 1)}; Arrays.parallelSort(tutti, (x, y) -> x.n().compareTo(y.n())); System.out.println(Arrays.toString(tutti));
    String[] s = {"z", "m"}; Arrays.parallelSort(s); System.out.println(String.join(",", s));
    int[] v = {3, 1, 2}; Arrays.parallelPrefix(v, Integer::sum); System.out.println(Arrays.toString(v)); Arrays.parallelSetAll(v, i -> i * i); System.out.println(Arrays.toString(v));
    System.out.println(new java.io.File("a/b.txt").toPath().getFileName());
    try { Integer.parseUnsignedInt("-1"); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
    try { Long.parseUnsignedLong("18446744073709551616"); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
    Thread.startVirtualThread(() -> System.out.println("virtuale")).join();
    List<Integer> l = List.of(1, 2, 3); System.out.println(l.parallelStream().mapToInt(x -> x).sum() + " " + l.stream().parallel().count());
  }
}
`,
      expected: `5050 30 3.0
1.41421356237309504880168872421 4 0.20 31.623 10 1.2
-1 -1 -1
[P[n=a, e=1], P[n=b, e=2]]
m,z
[3, 4, 6]
[0, 1, 4]
b.txt
Illegal leading minus sign on unsigned string -1.
String value 18446744073709551616 exceeds range of unsigned long.
virtuale
6 3
`,
    },
    {
      name: 'deadlock',
      code: `public class Main {
  static final Object a = new Object(), b = new Object();
  static void prendi(Object primo, Object secondo, String chi) {
    synchronized (primo) { System.out.println(chi + " ha il primo"); try { Thread.sleep(10); } catch (InterruptedException e) { } synchronized (secondo) { System.out.println(chi + " ha tutto"); } }
  }
  public static void main(String[] args) {
    new Thread(() -> prendi(a, b, "Ada")).start();
    new Thread(() -> prendi(b, a, "Bo")).start();
    System.out.println("fine di main");
  }
}
`,
      expected: `fine di main
Ada ha il primo
Bo ha il primo
`,
    },
    {
      name: 'thread di servizio',
      code: `public class Main {
  public static void main(String[] args) throws Exception {
    Thread orologio = new Thread(() -> { while (true) { try { Thread.sleep(3); } catch (InterruptedException e) { return; } } });
    orologio.setDaemon(true); orologio.start();
    Thread lavoro = new Thread(() -> { try { Thread.sleep(30); } catch (InterruptedException e) { } System.out.println("lavoro finito"); }); lavoro.start();
    System.out.println(lavoro.isAlive() + " " + new Thread(() -> { }).isAlive());
    throw new IllegalStateException(new java.io.IOException("x"));
  }
}
`,
    },
    {
      name: 'oggetti della libreria',
      code: `import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;
import java.nio.file.*;
public class Main {
  static class P { static int n = 0; int k = ++n; public String toString() { n += 100; return "P" + k; } }
  public static void main(String[] args) throws Exception {
    LocalDate d = LocalDate.of(2026, 12, 23);
    Duration u = Duration.ofMinutes(90);
    Path f = Path.of("dati", "x.txt");
    Optional<P> p = Optional.of(new P());
    Optional<String> v = Optional.empty();
    AtomicReference<P> r = new AtomicReference<>(new P());
    AtomicInteger c = new AtomicInteger(4);
    AtomicBoolean b = new AtomicBoolean(true);
    ReentrantLock l = new ReentrantLock();
    l.lock();
    Semaphore s = new Semaphore(3);
    CountDownLatch w = new CountDownLatch(2);
    ExecutorService e = Executors.newFixedThreadPool(2);
    CompletableFuture<Integer> g = new CompletableFuture<>();
    Random q = new Random(3);
    e.shutdown();
    System.out.println(P.n);
  }
}
`,
      expected: `2
`,
    },
    {
      name: 'timer',
      code: `import java.util.*;
public class Main {
  public static void main(String[] args) throws Exception {
    Timer t = new Timer();
    int[] n = {0};
    t.schedule(new TimerTask() { public void run() { System.out.println("tic " + ++n[0]); if (n[0] == 3) { cancel(); t.cancel(); } } }, 150, 100);
    System.out.println("avviato");
  }
}
`,
      expected: `avviato
tic 1
tic 2
tic 3
`,
    },
    {
      name: 'traccia dello stack',
      code: `import java.util.*;
public class Main {
  static List<String> carica(String nome) {
    List<String> out = new ArrayList<>();
    try (Scanner s = new Scanner(new java.io.File(nome))) {
      while (s.hasNext()) out.add(s.next());
    } catch (java.io.FileNotFoundException e) {
      e.printStackTrace();
      e.printStackTrace(System.out);
    }
    return out;
  }
  static int conta(int n) {
    try {
      if (n == 0) return Integer.parseInt("x");
      return conta(n - 1);
    } finally {
      System.out.println("fine " + n);
    }
  }
  public static void main(String[] args) {
    System.out.println(carica("manca.txt").size());
    conta(2);
  }
}
`,
      expected: `java.io.FileNotFoundException: File not found: manca.txt
	at java.io.FileInputStream.<init>(TFileInputStream.java:37)
	at Main.carica(Main.java:5)
	at Main.main(Main.java:22)
java.io.FileNotFoundException: File not found: manca.txt
	at java.io.FileInputStream.<init>(TFileInputStream.java:37)
	at Main.carica(Main.java:5)
	at Main.main(Main.java:22)
0
fine 0
fine 1
fine 2
Exception in thread "main" java.lang.NumberFormatException: For input string: "x"
	at Main.conta(Main.java:15)
	at Main.conta(Main.java:16)
	at Main.conta(Main.java:16)
	at Main.main(Main.java:23)
`,
    },
    {
      name: 'cartelle e Scanner',
      code: `import module java.base;

public class Main {
  static int visti = 0;
  public static void main(String[] args) throws Exception {
    Path base = Path.of("prova_lab");
    Files.createDirectories(base.resolve("a/b"));
    Files.createFile(base.resolve("a/uno.txt"));
    Files.write(base.resolve("a/b/due.txt"), List.of("ciao", "mondo"), StandardCharsets.UTF_8);
    try (OutputStream o = Files.newOutputStream(base.resolve("tre.bin"))) { o.write(new byte[] {1, 2, 3}); }
    try (InputStream i = Files.newInputStream(base.resolve("tre.bin"))) { System.out.println(i.readAllBytes().length); }
    try (Stream<Path> s = Files.walk(base)) { s.map(x -> x.toString().replace('\\\\', '/')).sorted().forEach(System.out::println); }
    try (Stream<Path> s = Files.find(base, 9, (x, y) -> y.isRegularFile() && y.size() > 0)) { System.out.println(s.count()); }
    Files.walkFileTree(base, new SimpleFileVisitor<Path>() {
      @Override public FileVisitResult visitFile(Path f, BasicFileAttributes a) throws IOException { visti++; Files.delete(f); return FileVisitResult.CONTINUE; }
      @Override public FileVisitResult postVisitDirectory(Path d, IOException e) throws IOException { Files.delete(d); return FileVisitResult.CONTINUE; }
    });
    System.out.println(visti + " " + Files.exists(base));
    try { Files.createDirectory(Path.of("no/dentro")); } catch (IOException e) { System.out.println("niente"); }
    Scanner s = new Scanner("12 ff alfa 3,5;7\\nriga due\\nx=5 y=6 tre");
    System.out.println(s.nextInt() + " " + s.nextInt(16) + " " + s.hasNext("[a-z]+") + " " + s.next("[a-z]+") + " " + s.findInLine("(\\\\d),(\\\\d)") + " " + s.match().group(2));
    s.nextLine(); System.out.println(s.nextLine() + " " + s.hasNextInt() + " " + s.findWithinHorizon("y=(\\\\d)", 0) + " " + s.tokens().toList());
    Scanner c = new Scanner("a, b,c").useDelimiter(",\\\\s*"); System.out.println(c.next() + c.next() + c.next() + c.delimiter());
    Scanner n = new Scanner("7 8.5 99999999999999999999 zz"); System.out.println(n.nextShort() + " " + n.hasNextInt() + n.hasNextFloat() + " " + n.nextFloat() + " " + n.hasNextLong() + n.hasNextBigInteger() + " " + n.nextBigInteger() + " " + n.hasNextBigDecimal());
    Function<Integer, Integer> doppio = x -> 2 * x; System.out.println(doppio.apply(4));
  }
}
`,
      expected: `3
prova_lab
prova_lab/a
prova_lab/a/b
prova_lab/a/b/due.txt
prova_lab/a/uno.txt
prova_lab/tre.bin
2
3 false
niente
12 255 true alfa 3,5 5
riga due false y=6 [tre]
abc,\\s*
7 falsetrue 8.5 falsetrue 99999999999999999999 false
8
`,
    },
    {
      name: 'thread che aspettano',
      code: `import java.util.*;
import java.util.concurrent.*;
public class Produttore {
    static final Queue<Integer> coda = new LinkedList<>();
    public static void main(String[] a) throws Exception {
        Thread p = new Thread(() -> {
            for (int i = 0; i < 4; i++) { synchronized (coda) { while (coda.size() == 2) { try { coda.wait(); } catch (InterruptedException e) {} } coda.add(i); coda.notifyAll(); } }
        });
        Thread c = new Thread(() -> {
            int somma = 0;
            for (int i = 0; i < 4; i++) { synchronized (coda) { while (coda.isEmpty()) { try { coda.wait(); } catch (InterruptedException e) {} } somma += coda.remove(); coda.notifyAll(); } }
            System.out.println("somma " + somma);
            throw new IllegalStateException("fine");
        });
        p.start(); c.start();
        System.out.println("main ha finito");
    }
}
`,
    },
    {
      name: 'in un pacchetto',
      code: `package it.unimi.prova;
import java.util.*;
class Uno { protected int[] dati = null; }
public class Pacco extends Uno {
    private static int divisore = 3;
    public static void main(String... args) {
        int[] vuoto = null; String[][] altri = null;
        Pacco p = new Pacco();
        System.out.println(p.getClass().getName() + (vuoto == null) + (altri == null) + 7 / 2 + IO.class.getName() + 7 % divisore + p.dati);
        System.out.println(String.format("%5.2f|%-6s|%04d", 3.14159, "ab", 42) + String.join("-", List.of("a", "b")));
        Scanner s = new Scanner("1 2 3"); int t = 0; while (s.hasNextInt()) t += s.nextInt(); System.out.println(t);
        try { System.out.println(vuoto.length); } catch (NullPointerException e) { System.out.println("NPE"); }
        try { System.out.println(5 / (divisore - 3)); } catch (ArithmeticException e) { System.out.println(e.getMessage()); }
        try { Object o = new int[2]; System.out.println(((int[]) o)[2]); } catch (ArrayIndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
        IO.println("io"); System.out.println(5 / 0);
    }
}
`,
    },
    {
      name: 'costruzioni',
      code: `import java.util.*;
class Main{
  static int n=0;static String next(){return n<4?"r"+n++:null;}
  static class Vuota{Vuota(){} void niente(){} int a=1;}
  static class Stack extends java.util.Stack<Integer>{Stack(){super();}}
  public static void main(String[] args){
    int[][][] a=new int[2+1][3][n+4];int[][][][] b=new int[2][][][];
    String line;
    while((line=next())!=null&&line.length()<9)System.out.println(line);
    n=0;String t;
    do{t=next();}while((line=next())!=null&&t!=null);
    System.out.println(line+t);
    for(String q;(q="x"+n)!=null&&n<6;n++)System.out.println(q);
    for(int i=0;i<3&&(line="k"+i)!=null;i++)System.out.println(line);
    Integer boxed=3;int k=boxed>2?0:-boxed;Integer z=boxed==3?boxed:null;
    Object o=k==0?"testo":5;
    new Vuota().niente();Stack s=new Stack();s.push(3);
    if(o instanceof String w&&w.length()>2)System.out.println(w+a.length+b.length+z+k+s);
    int v;if((v=boxed)>2&&n>0)System.out.println(v);
    boolean ok;if(!(ok=v>1)||n>100)System.out.println("no");else System.out.println(ok);
    int[] conta={1,2,3},copia[]={{1},{2,3}};conta[copia[1][0]]+=2;
    long big=conta[2]>3?conta[2]:big(2);char c=boxed>2?'a':'b';c+=1;System.out.println(big+""+c+(char)(c+1));
    etichetta:for(int[] r:copia)for(int x:r){if(x==2)continue etichetta;System.out.println(x);}
    Runnable r=()->{};r.run();Comparator<Integer> m=(x,y)->y-x;List<Integer> l=new ArrayList<>(List.of(1,2,3));l.sort(m);System.out.println(l);
  }
  static long big(int x){return x;}
}
`,
    },
    {
      name: 'tutto su una riga',
      code: `class Main{static int k;Main(){}void n(){}
public static void main(String[] a){for(int n=0;n<2;n++)for(int j=0;j<2;j++){k+=n+j;try{new Main().n();}finally{k++;}}if(k>0)System.out.println(k);}}
`,
      expected: `8
`,
    },
    {
      name: 'lettere accentate',
      code: `import java.util.*;
public class Accenti { static int k; static class Città { int età; Città(int età) { this.età = età; } int più() { return età + 1; } }
    enum Città2 { FORLÌ, CEFALÙ }
    public static void main(String[] args) { Città perché = new Città(3); List<Integer> quantità = new ArrayList<>(List.of(1, 2)); for (int però : quantità) perché.età += però; Map<String, Integer> m = new HashMap<>(); m.put("è", 1);
        System.out.println(perché.più() + " " + m + " 😀 " + Città2.FORLÌ); try { Object o = null; o.hashCode(); } catch (NullPointerException è) { System.out.println("vuoto"); } throw new IllegalStateException("già"); } }
`,
    },
    {
      name: 'metodi per nome e terminale',
      code: `import java.io.Console;
import java.util.*;
import java.util.function.*;
import java.util.stream.*;
public class Varie {
    static char vuoto = '\\u0000';
    public static void main(String[] args) {
        char c = '\\u0000'; String s = "a\\u0000b";
        System.out.println((int) c + " " + (c == vuoto) + " " + s.length() + " " + (int) '\\u0041');
        System.out.println("ciao".chars().mapToObj(Character::toString).collect(Collectors.joining("-")));
        BiFunction<String, Integer, Character> f = String::charAt; Function<String, Integer> g = Integer::parseInt; ToDoubleFunction<String> h = Double::parseDouble;
        System.out.println(f.apply("abc", 1) + "" + g.apply("12") + h.applyAsDouble("2.5"));
        try { g.apply("x"); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
        try { f.apply("abc", 9); } catch (StringIndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
        Console k = System.console();
        String nome = k.readLine("Nome %d: ", 1), altro = System.console().readLine();
        k.printf("%s e %s%n", nome, altro);
        System.out.println(Stream.of("b", "a").map(String::toUpperCase).sorted(String::compareTo).toList());
    }
}
`,
    },
  ],
  r: [
    {
      name: 'riciclo',
      code: `x <- c(1, 2, 3, 4, 5, 6)
x + 10
x * c(1, 0)
x + c(1, 2, 3, 4)
altezza_cm <- c(170, 182, 165)
round(altezza_cm / 100, 2)
`,
    },
    {
      name: 'filtri',
      code: `eta <- c(23, 35, 41, 19, 52)
eta[eta > 30]
eta[-1]
eta[c(1, 3)]
which(eta > 30)
sum(eta > 30)
mean(eta[eta > 30])
eta[eta > 100]
`,
    },
    {
      name: 'nomi',
      code: `voti <- c(anna = 28, luca = 25, sara = 30)
voti["luca"]
voti[["sara"]]
names(voti)[2] <- "marco"
voti
sort(voti, decreasing = TRUE)
voti[voti >= 28]
`,
    },
    {
      name: 'copia',
      code: `a <- c(1, 2, 3)
b <- a
b[2] <- 99
a
b
a[5] <- 7
a
`,
    },
    {
      name: 'mancanti',
      code: `x <- c(4, NA, 6)
mean(x)
mean(x, na.rm = TRUE)
is.na(x)
x[is.na(x)] <- 0
x
`,
    },
    {
      name: 'logici',
      code: `p <- c(TRUE, FALSE, NA)
p & TRUE
p | FALSE
!p
any(p, na.rm = TRUE)
xor(TRUE, FALSE)
if (isTRUE(p[1]) && !p[2]) print("ok")
`,
    },
    {
      name: 'testi',
      code: `nome <- "Ars Programmandi"
toupper(nome)
nchar(nome)
strsplit(nome, " ")[[1]]
paste("R", 1:3, sep = "-")
paste0(c("a", "b"), collapse = "+")
sprintf("%.2f euro", 3.14159)
sub("Ars", "ARS", nome)
rev(strsplit("ciao", "")[[1]])
`,
    },
    {
      name: 'funzioni',
      code: `area <- function(base, altezza = base) {
  base * altezza
}
area(3)
area(3, 4)
area(altezza = 2, base = 5)
quadrati <- function(v) {
  risultato <- numeric(length(v))
  for (i in seq_along(v)) risultato[i] <- v[i]^2
  risultato
}
quadrati(c(2, 4, 6))
`,
    },
    {
      name: 'fattoriale',
      code: `fattoriale <- function(n) {
  if (n <= 1) {
    return(1)
  }
  n * fattoriale(n - 1)
}
fattoriale(5)
sapply(1:5, fattoriale)
`,
    },
    {
      name: 'fibonacci',
      code: `fib <- function(n) if (n < 2) n else fib(n - 1) + fib(n - 2)
for (k in 0:6) cat(fib(k), "")
cat("\\n")
`,
    },
    {
      name: 'cicli',
      code: `totale <- 0
for (v in c(3, 5, 7)) {
  if (v == 5) next
  totale <- totale + v
}
totale
n <- 27; passi <- 0
while (n != 1) {
  if (n %% 2 == 0) n <- n / 2 else n <- 3 * n + 1
  passi <- passi + 1
  if (passi > 20) break
}
passi
repeat {
  passi <- passi - 5
  if (passi < 0) break
}
passi
for (nome in c("a", "b")) print(nome)
for (e in list(1, "due", TRUE)) str(e)
`,
    },
    {
      name: 'liste',
      code: `studente <- list(nome = "Ada", voti = c(28, 30), corso = list(nome = "R", anno = 2026))
studente$nome
studente$voti[2]
studente$corso$anno <- 2027
studente[["corso"]][["nome"]]
studente$nuovo <- NULL
studente$matricola <- 7
length(studente)
str(studente)
lapply(studente$voti, function(v) v + 1)
`,
    },
    {
      name: 'tabella',
      code: `esami <- data.frame(
  nome = c("Ada", "Ugo", "Lia", "Teo"),
  voto = c(28, 19, 30, 24),
  corso = c("R", "R", "C", "C")
)
esami
nrow(esami)
esami$voto
esami[esami$voto >= 24, ]
esami[order(-esami$voto), "nome"]
esami$promosso <- esami$voto >= 20
esami[2, "voto"] <- 21
esami[["voto"]][1]
colnames(esami)
mean(esami$voto)
aggregate(voto ~ corso, data = esami, FUN = mean)
tapply(esami$voto, esami$corso, mean)
subset(esami, corso == "R", select = c(nome, voto))
esami <- rbind(esami, data.frame(nome = "Zoe", voto = 27, corso = "R", promosso = TRUE))
summary(esami)
table(esami$corso, esami$promosso)
`,
    },
    {
      name: 'matrici',
      code: `m <- matrix(1:6, nrow = 2, byrow = TRUE)
m
dim(m)
t(m)
m %*% t(m)
m[2, 3]
m[, 2]
m[1, 2] <- 0L
rowSums(m)
apply(m, 2, max)
solve(matrix(c(2, 0, 0, 4), 2))
`,
    },
    {
      name: 'fattori',
      code: `colore <- factor(c("rosso", "blu", "rosso", "verde"), levels = c("blu", "rosso", "verde"))
levels(colore)
table(colore)
as.integer(colore)
colore[2]
droplevels(colore[colore != "verde"])
`,
    },
    {
      name: 'applicazioni',
      code: `sapply(list(1:3, 4:9), length)
Map(function(a, b) a + b, 1:2, 3:4)
Reduce(\`+\`, 1:4, accumulate = TRUE)
Filter(function(z) z > 2, c(1, 3, 5))
do.call(rbind, list(1:2, 3:4))
vapply(c(a = 1, b = 2), function(z) z * 2, numeric(1))
mapply(rep, 1:3, 3:1)
`,
    },
    {
      name: 'caso',
      code: `set.seed(42)
x <- rnorm(20, mean = 20, sd = 4)
summary(x)
sd(x)
hist(x, main = "Distribuzione")
abline(v = mean(x), lwd = 2)
sample(1:6, 3)
`,
    },
    {
      name: 'modello',
      code: `modello <- lm(mpg ~ wt, data = mtcars)
modello
coef(modello)
summary(modello)
plot(mtcars$wt, mtcars$mpg, pch = 19)
abline(modello)
predict(modello, data.frame(wt = 3))
anova(modello)
`,
    },
    {
      name: 'dati di esempio',
      code: `head(mtcars, 3)
mean(mtcars$mpg[mtcars$cyl == 4])
boxplot(mpg ~ cyl, data = mtcars)
with(mtcars, tapply(mpg, cyl, median))
cor(mtcars$mpg, mtcars$hp)
colMeans(iris[, 1:4])
barplot(table(iris$Species))
`,
    },
    {
      name: 'prove',
      code: `x <- c(5.1, 4.9, 6.2, 5.8, 5.5)
y <- c(6.1, 5.9, 7.2, 6.8, 6.4)
t.test(x, y)
p <- t.test(x, y)$p.value
if (p < 0.05) "significativo" else "non significativo"
quantile(x)
var(x); median(x)
`,
    },
    {
      name: 'errori catturati',
      code: `dividi <- function(a, b) {
  if (b == 0) stop("divisione per zero")
  a / b
}
dividi(6, 3)
tryCatch(dividi(1, 0), error = function(e) print(e))
esito <- try(dividi(2, 0), silent = TRUE)
class(esito)
cat(esito)
risultato <- tryCatch({
  dividi(4, 0)
}, error = function(e) conditionMessage(e), finally = cat("fatto\\n"))
risultato
`,
    },
    {
      name: 'avvisi',
      code: `as.numeric("tre")
x <- c(1, 2, 3) + c(1, 2)
f <- function(v) { warning("attento: ", v); v * 2 }
f(3)
suppressWarnings(f(4))
withCallingHandlers(f(5), warning = function(w) { cat("preso:", conditionMessage(w), "\\n"); invokeRestart("muffleWarning") })
`,
    },
    {
      name: 'un’altra cartella',
      code: `cat(file.exists(file.path(tempdir(), "nota.txt")), "\\n")
setwd(tempdir())
writeLines(c("uno", "due"), "nota.txt")
dir.create("dentro")
cat(basename(list.files(pattern = "txt$|^dentro$")), "\\n")
rev(readLines("nota.txt"))
`,
      expected: 'FALSE \ndentro nota.txt \n[1] "due" "uno"\n',
    },
    {
      name: 'avvisi ed errori dentro le funzioni',
      code: `radice <- function(v) { if (v < 0) warning("valore negativo: ", v); sqrt(abs(v)) }
radici <- function(v, giri = 2) { for (i in seq_len(giri)) v <- radice(v - 1); v }
radici(3)
radici(radice(-4))
divide <- function(a, b) { if (b == 0) stop("divisione per zero"); a / b }
divide(8, 2)
divide(radice(9), 0)
`,
    },
    {
      name: 'messaggi',
      code: `message("inizio")
print("a")
message("fine")
`,
    },
    {
      name: 'errore',
      code: `x <- 1:3
x[[5]]
print("mai")
`,
    },
    {
      name: 'errore in funzione',
      code: `esterna <- function(z) interna(z + 1)
interna <- function(w) {
  if (w > 2) stop("troppo grande: ", w)
  w
}
esterna(1)
esterna(5)
`,
    },
    {
      name: 'oggetto assente',
      code: `a <- 1
b + 1
`,
    },
    {
      name: 'chiusure',
      code: `contatore <- function() {
  i <- 0
  function() {
    i <<- i + 1
    i
  }
}
conta <- contatore()
conta()
conta()
altra <- contatore()
altra()
`,
    },
    {
      name: 'classi S3',
      code: `print.punto <- function(x, ...) cat("<", x$x, ",", x$y, ">\\n")
nuovo <- function(x, y) structure(list(x = x, y = y), class = "punto")
p <- nuovo(1, 2)
p
toString(unclass(p))
"+.punto" <- function(a, b) nuovo(a$x + b$x, a$y + b$y)
p + nuovo(3, 4)
summary(p)
`,
    },
    {
      name: 'classi S4',
      code: `setClass("Conto", representation(saldo = "numeric"))
setGeneric("versa", function(conto, quanto) standardGeneric("versa"))
setMethod("versa", "Conto", function(conto, quanto) { conto@saldo <- conto@saldo + quanto; conto })
conto <- new("Conto", saldo = 10)
conto <- versa(conto, 5)
conto@saldo
conto
`,
    },
    {
      name: 'riferimenti',
      code: `Conto <- setRefClass("Conto", fields = list(saldo = "numeric"), methods = list(versa = function(q) { saldo <<- saldo + q; invisible(.self) }))
k <- Conto$new(saldo = 1)
k$versa(4)
k$saldo
`,
    },
    {
      name: 'argomenti',
      code: `f <- function(...) {
  altri <- list(...)
  length(altri) + ..1
}
f(3, 4, 5)
g <- function(x, y) {
  if (missing(y)) "manca y" else x + y
}
g(1)
g(1, 2)
h <- function(x) deparse(substitute(x))
h(a + b)
pigra <- function(a, b) { if (a) "non serve" else b }
pigra(TRUE, stop("mai valutato"))
chiama <- function(...) match.call()
chiama(1, z = 2)
`,
    },
    {
      name: 'stampa parziale',
      code: `cat("uno ")
cat("due ")
cat("tre")
cat("\\n")
print(c(a = 1.5, b = 2))
print("x", quote = FALSE)
invisible(5)
(invisible(6))
x <- 5; x
(y <- 7)
`,
    },
    {
      name: 'date',
      code: `g <- as.Date("2026-12-22")
g + 10
format(g, "%d/%m/%Y")
seq(g, by = "month", length.out = 3)
difftime(as.Date("2027-01-01"), g, units = "days")
g2 <- c(g, g + 1)
weekdays(g2) == weekdays(g)
`,
    },
    {
      name: 'insiemi',
      code: `union(1:3, 2:5)
3 %in% c(1, 3)
unique(c(1, 1, 2))
duplicated(c(1, 1, 2))
cumsum(1:5)
diff(c(1, 4, 9))
rev(1:3)
range(c(3, 1, 2))
seq(0, 1, by = 0.25)
seq_len(4)
rep(c("a", "b"), times = 2, each = 2)
`,
    },
    {
      name: 'switch',
      code: `giorno <- "mar"
switch(giorno, lun = 1, mar = 2, 0)
tipo <- function(x) switch(class(x)[1], numeric = "numero", character = "testo", "altro")
tipo(3); tipo("a"); tipo(TRUE)
`,
    },
    {
      name: 'pipe',
      code: `c(1, 4, 9) |> sqrt() |> sum()
quadrato <- function(x) x^2
4 |> quadrato()
(\\(x) x + 1)(2)
`,
    },
    {
      name: 'assegnazioni diverse',
      code: `x = 5
10 -> y
assign("z", 3)
x + y + z
a <- b <- 2
a; b
rm(a)
exists("a")
`,
    },
    {
      name: 'grande',
      code: `x <- seq(0, 1, length.out = 50000)
sum(x)
y <- x * 2
length(y[y > 1])
m <- matrix(runif(10000), 100)
dim(m %*% m)
`,
    },
    {
      name: 'ordinamento',
      code: `ordina <- function(v) {
  n <- length(v)
  for (i in 1:(n - 1)) {
    for (j in 1:(n - i)) {
      if (v[j] > v[j + 1]) {
        t <- v[j]; v[j] <- v[j + 1]; v[j + 1] <- t
      }
    }
  }
  v
}
ordina(c(5, 2, 8, 1))
`,
    },
    {
      name: 'ricerca',
      code: `cerca <- function(v, x) {
  a <- 1; b <- length(v)
  while (a <= b) {
    m <- (a + b) %/% 2
    if (v[m] == x) return(m)
    if (v[m] < x) a <- m + 1 else b <- m - 1
  }
  NA
}
cerca(c(1, 3, 5, 7, 9), 7)
cerca(c(1, 3, 5, 7, 9), 4)
`,
    },
    {
      name: 'unione',
      code: `a <- data.frame(id = 1:3, x = c(10, 20, 30))
b <- data.frame(id = c(1, 3), y = c("p", "q"))
merge(a, b)
cbind(a, z = 3:1)
a[a$id %in% b$id, ]
split(a, a$x > 15)
apply(as.matrix(a), 1, sum)
`,
    },
    {
      name: 'file',
      code: `write.csv(data.frame(a = 1:2, b = c("x", "y")), "prova.csv", row.names = FALSE)
d <- read.csv("prova.csv")
d
readLines("prova.csv")
unlink("prova.csv")
`,
    },
    {
      name: 'sink',
      code: `sink("s.txt"); print(1:3); cat("dentro\\n"); sink()
readLines("s.txt")
capture.output(print(5))
unlink("s.txt")
`,
    },
    {
      name: 'opzioni',
      code: `op <- options(digits = 3); pi; options(op); pi
Sys.getenv("NON_C_E")
nchar(Sys.time() |> format()) > 5
`,
    },
    {
      name: 'accenti',
      code: `città <- c("Forlì", "Cefalù")
città[1]
nchar(città)
print("€ 5 – perché")
`,
    },
    {
      name: 'ricorsione profonda',
      code: `giu <- function(n) if (n == 0) 0 else 1 + giu(n - 1)
giu(60)
`,
    },
    {
      name: 'on.exit',
      code: `f <- function() { on.exit(cat("ciao\\n")); cat("dentro\\n"); invisible(1) }
f()
Recall
`,
    },
    {
      name: 'parent',
      code: `f <- function() { x <- 2; g <- function() parent.frame(); identical(g(), environment()) }
f()
f2 <- function() { y <- 1; sys.function() }
class(f2())
nargs2 <- function(a, b, c) nargs()
nargs2(1, 2)
`,
    },
    {
      name: 'grafici insieme',
      code: `par(mfrow = c(1, 2))
plot(1:10, (1:10)^2, type = "b")
lines(1:10, 1:10, col = "red")
legend("topleft", legend = "a")
curve(sin, 0, pi)
layout(1)
`,
    },
    {
      name: 'espressioni',
      code: `e <- quote(a + b)
class(e)
a <- 2; b <- 3
eval(e)
f <- y ~ x + z
all.vars(f)
body(function(x) x + 1)
`,
    },
    {
      name: 'commenti e righe vuote',
      code: `
# solo un commento

x <- 1 # in coda

x
`,
    },
    {
      name: 'blocchi',
      code: `{
  a <- 1
  a + 1
}
if (a > 0) {
  "positivo"
} else {
  "negativo"
}
if (FALSE) 1
f <- function() NULL
f()
`,
    },
    {
      name: 'sostituzioni',
      code: `x <- 1:6
dim(x) <- c(2, 3)
x
dimnames(x) <- list(c("a", "b"), NULL)
x
levels(x) <- NULL
attr(x, "nota") <- "ciao"
attributes(x)$nota
is.na(x) <- 2
x
`,
    },
    {
      name: 'stringhe multiple',
      code: `testo <- "riga uno
riga due"
cat(testo, "\\n")
sprintf("%s ha %d anni", c("Ada", "Ugo"), c(30L, 41L))
formatC(3.14159, digits = 3, format = "f")
format(1234567.891, big.mark = ".")
`,
    },
    {
      name: 'interi e tipi',
      code: `class(5L); class(5); class("a"); class(TRUE); class(NULL); class(sum)
5L / 2L
5L %/% 2L
.1 + .2 == .3
isTRUE(all.equal(.1 + .2, .3))
as.integer("12") + 1L
typeof(1:3 + 0.5)
1 / 0; -1 / 0; 0 / 0
sqrt(2)^2 == 2
`,
    },
    {
      name: 'primo script',
      code: `altezza <- c(1.62, 1.75, 1.80, 1.68)
peso <- c(55, 72, 80, 61)
bmi <- peso / altezza^2
bmi
round(mean(bmi), 1)
alti <- peso[altezza > 1.7]
y <- peso
y[2] <- 0
media <- function(v, n = length(v)) {
  s <- sum(v)
  s / n
}
m <- media(peso)
cat("media", m, "\\n")
for (i in 1:3) {
  if (i %% 2 == 0) cat(i, "pari\\n") else cat(i, "dispari\\n")
}
d <- data.frame(nome = c("Ada", "Ugo"), eta = c(30, 41))
d$eta <- d$eta + 1
d
log(-1)
stop("basta")
`,
    },
    {
      name: 'molti passaggi',
      code: `v <- numeric(20)
s <- 0
for (i in 1:300) {
  k <- i %% 20 + 1
  v[k] <- v[k] + i
  s <- s + v[k]
}
s
`,
    },
    {
      name: 'istruzioni diverse',
      code: `fatt <- function(n) {
  if (n <= 1) return(1)
  n * fatt(n - 1)
}
fatt(3)
zitta <- function() invisible(3)
zitta()
x <- zitta()
dop <- function(v) {
  v[1] <- 100
  v
}
w <- c(a = 1, b = 2, c = 3)
z <- dop(w)
rompi <- function(q) stop("no: ", q)
r <- tryCatch(rompi(7), error = function(e) print(conditionCall(e)))
sapply(1:3, function(k) k^2)
l <- list(nome = "Ada", voti = c(28, 30))
l$voti[2] <- 29
l[["nome"]]
m <- matrix(1:6, nrow = 2)
m[2, ] * 2
d <- data.frame(g = c("a", "b", "a"), y = c(1, 5, 3))
d[d$y > 2, ]
d[order(d$y), "y"]
d$z <- ifelse(d$y > 2, "alto", "basso")
tapply(d$y, d$g, mean)
message("ciao")
x <- 1:6 + c(10, 20)
x[-1]
x[c(TRUE, FALSE)]
f <- factor(c("si", "no", "si"))
table(f)
i <- 0
while (TRUE) { i <- i + 1; if (i > 2) break }
repeat { i <- i - 1; if (i == 0) break else next }
s <- "perché \\"no\\"\\\\n"
nchar(s)
rm(s)
NULL
summary(lm(y ~ z, d))$r.squared
rompi(8)
`,
    },
    {
      name: 'condizioni',
      code: `rompi <- function(q) stop("no: ", q)
r <- tryCatch(rompi(7), error = function(e) print(e))
tryCatch(stop("qui"), error = function(e) print(e))
try(rompi(8), silent = FALSE)
f <- function(x) { if (x < 0) return(invisible(-1)); warning("piano"); x }
f(-1)
withCallingHandlers(f(2), warning = function(w) { print(w); invokeRestart("muffleWarning") })
g <- function(n) { if (n == 0) "fine" else g(n - 1) }
g(2)
tryCatch({ warning("w1"); 1 }, warning = function(w) print(w), finally = cat("chiuso\\n"))
tryCatch({ log("a") }, error = function(e) print(e))
h <- function() { x <- 1; k <- function() x <<- x + 1; k(); x }
h()
rompi(9)
`,
    },
    {
      name: 'profondità',
      code: `giu <- function(n) if (n == 0) 0 else 1 + giu(n - 1)
for (n in c(20, 30, 40, 50, 60, 80, 100, 130)) cat(n, tryCatch(giu(n), error = function(e) conditionMessage(e)), '\\n')
`,
    },
    {
      name: 'argomenti pigri',
      code: `g <- function(n) { cat("g", n, "\\n"); n * 10 }
f <- function(n, x) if (n == 0) x else f(n - 1, g(n))
f(3, g(9))
due <- function(a, b) { print("prima"); a + b }
due(g(1), g(2))
due(b = g(1), a = 5)
usa <- function(v, quando) { if (quando) mean(v) else "mai" }
usa(g(3), FALSE)
usa(g(3), TRUE)
z <- due(g(1), g(g(2)))
z
data.frame(g(3))
table(g(1) > 5)
sapply(1:2, g)
tryCatch({
  k <- g(5)
  k + "a"
}, error = function(e) print(e))
w <- c(1, 2)
cambia <- function(v) { v[2] <- 0; w[1] <<- 7; v }
cambia(w)
w
`,
    },
    {
      name: 'testo delle funzioni',
      code: `f <- function(x)   x+1   # nota
f
print(f)
g <- function(a) { # apre
  a*2 }
g
identical(attributes(f), attributes(g))
is.null(attr(f, "srcref"))
`,
    },
    {
      name: 'tabelle e riciclo',
      code: `esami <- data.frame(
  nome = c("Ada", "Ugo", "Lia", "Teo"),
  voto = c(28, 19, 30, 24),
  corso = c("R", "R", "C", "C")
)
esami[esami$voto >= 24, ]
esami$promosso <- esami$voto >= 20
mean(esami$voto)
x <- 1:6 + c(10, 20)
studente <- list(nome = "Ada", voti = c(28, 30))
f <- function(v, k) { v[1] <- 0; v * k }
y <- f(x, max(3, f(2, 1)))
m <- matrix(1:12, 3)
hist(x)
abline(v = 12)
head(mtcars)
`,
    },
    {
      name: 'ricorsione senza fine',
      code: `f <- function() f()
f()
`,
    },
    {
      name: 'ricorsione presa',
      code: `f <- function(n) { x <- n + 1; f(x) }
tryCatch(f(1), error = function(e) cat("preso:", conditionMessage(e), "\\n"))
print("dopo")
`,
    },
    {
      name: 'ambienti',
      code: `e <- new.env()
e$x <- 5
assign("y", 2, envir = e)
sort(ls(e))
get("x", envir = e) + e[["y"]]
exists("z", envir = e)
rm(e)
`,
    },
    {
      name: 'valori mancanti',
      code: `w <- lapply(strsplit(c("a b", "c"), " "), function(x) { length(x) <- 2; x })
m <- matrix(unlist(w), 2, byrow = TRUE)
f <- factor(c("a", NA, "b"))
d <- data.frame(n = c(1, NA), t = c(NA, "x"))
i <- c(NA_integer_, 1L); z <- c(NA, 1+2i); g <- as.Date(c("2024-01-01", NA))
lungo <- strrep("abc", 5000); emo <- "\\u00e8 \\U1F600"
print(d)
`,
    },
    {
      name: 'scritture dirette',
      code: `d <- data.frame(a = 1:2, b = c("x", "\\u00e8"))
write.csv(d, row.names = FALSE)
cat("prima\\n"); message("in mezzo"); cat("dopo\\n")
write.table(d)
dput(d)
dump("d", "")
writeLines(c("u", "v"))
f <- function() { cat("dentro\\n"); warning("attento"); cat("ancora\\n") }
f()
`,
    },
    {
      name: 'limite durante una stampa',
      code: `f <- function(n) { s <- 0; for (i in 1:n) s <- s + i; s }
cat("totale", f(900), "\\n")
cat("fine\\n")
`,
    },
    {
      name: 'promesse',
      code: `delayedAssign("pigro", { cat("calcolato\\n"); 5 })
x <- 1
x <- x + pigro
y <- list(1, "a", NULL)
g <- function(a, b) { if (missing(b)) a else a + b }
g(2)
g(2, { cat("ora\\n"); 3 })
`,
    },
    {
      name: 'blocchi di codice',
      code: `rm(list = ls())
misura <- function(espr) { prima <- 1; r <- espr; cat('fatto', r, '\\n'); invisible(r) }
x <- 5
misura({ y <- x * 2; y + 1 })
z <- y
h <- function(n) { m <- 1; misura <- function(e) { cat('a\\n'); v <- e; v * 2 }; w <- misura({ m <- m + n; m }); w + m }
h(3)
f <- function(x) { x }
g <- function(y) { y + 1 }
f(g({ k <- 2; k }))
tryCatch({ a <- 1; f({ stop('uh') }) }, error = function(e) { cat('preso\\n') }, finally = { cat('fine\\n') })
a
ripeti <- function(n, codice) { codice <- substitute(codice); for (i in seq_len(n)) eval(codice, parent.frame()) }
t <- 0
ripeti(3, { t <- t + 1 })
t
w <- function(e) suppressWarnings({ e })
w({ as.numeric('a') })
local({ p <- 1; q <- function(u) { u * p }; q({ p + 1 }) })
sapply(1:2, function(i) { i * 2 })
`,
    },
  ],
};
