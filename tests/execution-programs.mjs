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
  cpp:[
    {name:"copie",code:`#include <iostream>
#include <string>
#include <vector>
struct A { int x; A(int v):x(v){std::cout<<"c"<<x<<" ";} A(const A& o):x(o.x){std::cout<<"copia"<<x<<" ";} A(A&& o):x(o.x){o.x=-1;std::cout<<"sposta"<<x<<" ";} ~A(){std::cout<<"d"<<x<<" ";} };
A crea(int n){ A a(n); return a; }
A crea2(int n){ return A(n); }
A scegli(bool b){ A p(1), q(2); if (b) return p; return q; }
int main(){ A a = crea(5); A b = crea2(6); A c = scegli(true); std::vector<A> v; v.push_back(a); v.push_back(crea(9)); A d = std::move(b); std::cout << d.x << "\\n"; }
`},
    {name:"template",code:`#include <iostream>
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
`},
    {name:"lista",code:`#include <iostream>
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
`},
    {name:"puntatori",code:`#include <iostream>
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
`},
    {name:"polimorfismo",code:`#include <iostream>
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
`},
    {name:"contenitori",code:`#include <iostream>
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
`},
    {name:"flusso",code:`#include <iostream>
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
`},
    {name:"errore ubsan",code:`#include <iostream>
#include <string>
#include <vector>
int main() {
    int v[3] = {1, 2, 3};
    int i = 3;
    std::cout << "prima\\n";
    std::cout << v[i] << "\\n";
}
`},
    {name:"errore zero",code:`#include <iostream>
int dividi(int a, int b) { return a / b; }
int main() { int z = 0; std::cout << dividi(4, 2) << std::endl;   int k = 1 + dividi(1, z); }
`},
    {name:"traboccamento",code:`#include <iostream>
int main() { int x = 2147483647; x = x + 1; std::cout << x << "\\n"; }
`},
    {name:"nullo",code:`struct P { int x; };
int main() { P* p = nullptr; int y = 2; return p->x + y; }
`},
    {name:"assert",code:`#include <cassert>
#include <iostream>
int main() { int x = 3; assert(x > 2 && "ok"); std::cout << "a\\n"; assert(x == 4); }
`},
    {name:"eccezioni",code:`#include <iostream>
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
`},
    {name:"ricorsione",code:`#include <iostream>
long long fatt(int n) { if (n <= 1) return 1; return n * fatt(n - 1); }
int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
void hanoi(int n, char a, char b, char c) { if (!n) return; hanoi(n - 1, a, c, b); std::cout << a << c << " "; hanoi(n - 1, b, a, c); }
int main() { std::cout << fatt(10) << " " << fib(7) << "\\n"; hanoi(3, 'A', 'B', 'C'); }
`},
    {name:"infinita",code:`int f(int n) { return f(n + 1) + 1; }
int main() { return f(0); }
`},
    {name:"globali",code:`#include <iostream>
#include <string>
#include <vector>
int contatore = 0; const double PI = 3.14; std::vector<int> tutti; static int nascosto = 4;
namespace geo { int zoom = 2; int doppio(int x) { return x * zoom; } struct P { int a = 1; }; }
enum class Colore { ROSSO, VERDE = 5, BLU }; enum Giorno { LUN, MAR };
int prossimo() { static int n = 10; n++; contatore++; return n; }
int main() { prossimo(); prossimo(); geo::P p; Colore c = Colore::BLU; Giorno g = MAR; if (c == Colore::BLU && g != LUN) tutti.push_back(geo::doppio(contatore)); std::cout << prossimo() << tutti[0] << p.a << static_cast<int>(c) << g << nascosto << PI << "\\n"; }
`},
    {name:"operatori",code:`#include <iostream>
#include <string>
#include <vector>
struct Vett { double x = 0, y = 0; Vett operator+(const Vett& o) const { return {x + o.x, y + o.y}; } Vett& operator+=(const Vett& o) { x += o.x; y += o.y; return *this; } double operator[](int i) const { return i ? y : x; } bool operator==(const Vett&) const = default; explicit operator bool() const { return x != 0; } friend std::ostream& operator<<(std::ostream& o, const Vett& v) { return o << "(" << v.x << ", " << v.y << ")"; } };
int main() { Vett a{1, 2}, b{3, 4}; Vett c = a + b; c += a; if (c) std::cout << c << c[1] << (a == b) << "\\n"; auto s = std::string("a") + "b" + std::to_string(3); s[0] = 'z'; std::cout << s << s.size() << "\\n"; }
`},
    {name:"algoritmi",code:`#include <iostream>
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
`},
    {name:"costanti",code:`#include <iostream>
#include <string>
#include <vector>
#include <array>
constexpr int quadrato(int x) { int r = x * x; return r; }
consteval int tre() { return 3; }
const int N = 4;
int main() { int a[N] = {}; std::array<int, quadrato(2)> b{}; static_assert(quadrato(3) == 9); constexpr int k = quadrato(5); switch (k) { case quadrato(5): a[N - 1] = tre(); } char c{N}; int x{a[3]}; double d = x; long l = d; unsigned u = 5u - 2; float f = 1.5f; bool t = !x || u; std::cout << a[3] << b.size() << k << int(c) << d << l << u << f << t << (long)f << "\\n"; if constexpr (sizeof(int) == 4) std::cout << "4\\n"; else std::cout << "?"; }
`},
    {name:"campi",code:`#include <iostream>
#include <string>
#include <vector>
struct B { unsigned a : 3; unsigned b : 5; }; union U { int i; float f; }; struct Ext { struct In { int k; } in; int v[2]; std::string s; };
class Conto { double saldo = 0; static int quanti; public: Conto() { quanti++; } void versa(double x) { saldo += x; } double leggi() const { return saldo; } static int n() { return quanti; } };
int Conto::quanti = 0;
int main() { B b{1, 2}; b.a = b.b + 1; U u; u.i = 3; Ext e{{1}, {2, 3}, "x"}; e.in.k++; e.v[1] = e.in.k; Conto c; c.versa(5); struct Loc { int z; } l{4}; l.z *= 2; std::cout << b.a << u.i << e.v[1] << e.s << c.leggi() << Conto::n() << l.z << "\\n"; }
`},
    {name:"ingresso",code:`#include <iostream>
#include <string>
#include <vector>
int main() { int n; std::string s; std::cout << "n? "; std::cin >> n; int t = 0, x; for (int i = 0; i < n && std::cin >> x; i++) t += x; std::cin.ignore(); std::getline(std::cin, s); std::cout << t << s << "\\n"; int y; if (std::cin >> y) std::cout << y; else std::cout << "fine\\n"; }
`,input:"2\n3\n4\nciao a te\nx\n"},
    {name:"uscita",code:`#include <cstdlib>
#include <iostream>
void g() { std::cout << "a"; std::exit(4); }
int main() { g(); }
`},
    {name:"piu file",code:`#include "geo.h"
#include <iostream>
int main() { Punto p{1, 2}; std::cout << somma(p) << raddoppia(4) << "\\n"; }
`,files:{"geo.h":`#pragma once
struct Punto { int x, y; int s() const { return x + y; } };
int somma(const Punto& p);
inline int raddoppia(int k) {
    return 2 * k;
}
`,"geo.cpp":`#include "geo.h"
int somma(const Punto& p) {
    int t = p.s();
    return t + raddoppia(1);
}
`}},
    {name:"accenti",code:`#include <iostream>
#include <string>
#include <vector>
int main() { std::string città = "è già"; int perché = 3; std::cout << città << perché + 1 << "\\n"; /* ò */ int z = perché; z++; }
`},
    {name:"macro",code:`#include <cstdio>
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define STAMPA(x) printf("%d\\n", x)
#define PER(i, n) for (int i = 0; i < n; i++)
int main() { int a = 3, b = 4; int m = MAX(a, b); STAMPA(m); PER(k, 3) STAMPA(k); if (a) STAMPA(MAX(a, 9)); return 0; }
`},
    {name:"ciclo lungo",code:`#include <iostream>
int main() { long t = 0; for (int i = 0; i < 100000; i++) { t += i; } std::cout << t << "\\n"; }
`},
    {name:"mossa",code:`#include <iostream>
#include <string>
#include <vector>
#include <memory>
struct R { std::unique_ptr<int> p = std::make_unique<int>(3); std::vector<std::vector<int>> g{{1}, {2, 3}}; };
R fai() { R r; *r.p = 8; return r; }
int prendi(std::unique_ptr<int> q) { return *q; }
int main() { R a = fai(); auto q = std::move(a.p); std::cout << (a.p == nullptr) << *q << prendi(std::move(q)) << a.g[1][1] << "\\n"; auto s = std::make_unique<int[]>(3); s[0] = 4; std::cout << s[0] << "\\n"; }
`},
    {name:"liberata",code:`#include <iostream>
int main() { int* p = new int(5); int* q = p; delete p; p = nullptr; std::cout << (q != nullptr) << "\\n"; int* perso = new int(1); perso = nullptr; return 0; }
`},
    {name:"ritorni",code:`#include <iostream>
#include <string>
#include <vector>
std::string saluta(std::string n) { std::string s = "ciao " + n; return s; }
std::vector<int> pari(int n) { std::vector<int> r; for (int i = 0; i < n; i++) if (i % 2 == 0) r.push_back(i); return r; }
std::string brevi() { return "x"; }
void niente(int) { return; }
auto coppia() { return std::pair{1, 2.5}; }
int& primo(std::vector<int>& v) { return v[0]; }
int main() { auto v = pari(5); primo(v) = 9; niente(1); std::cout << saluta("Ada") << v.size() << v[0] << brevi() << coppia().second << "\\n"; }
`},
  ],
  r:[
    {name:"riciclo",code:`x <- c(1, 2, 3, 4, 5, 6)
x + 10
x * c(1, 0)
x + c(1, 2, 3, 4)
altezza_cm <- c(170, 182, 165)
round(altezza_cm / 100, 2)
`},
    {name:"filtri",code:`eta <- c(23, 35, 41, 19, 52)
eta[eta > 30]
eta[-1]
eta[c(1, 3)]
which(eta > 30)
sum(eta > 30)
mean(eta[eta > 30])
eta[eta > 100]
`},
    {name:"nomi",code:`voti <- c(anna = 28, luca = 25, sara = 30)
voti["luca"]
voti[["sara"]]
names(voti)[2] <- "marco"
voti
sort(voti, decreasing = TRUE)
voti[voti >= 28]
`},
    {name:"copia",code:`a <- c(1, 2, 3)
b <- a
b[2] <- 99
a
b
a[5] <- 7
a
`},
    {name:"mancanti",code:`x <- c(4, NA, 6)
mean(x)
mean(x, na.rm = TRUE)
is.na(x)
x[is.na(x)] <- 0
x
`},
    {name:"logici",code:`p <- c(TRUE, FALSE, NA)
p & TRUE
p | FALSE
!p
any(p, na.rm = TRUE)
xor(TRUE, FALSE)
if (isTRUE(p[1]) && !p[2]) print("ok")
`},
    {name:"testi",code:`nome <- "Ars Programmandi"
toupper(nome)
nchar(nome)
strsplit(nome, " ")[[1]]
paste("R", 1:3, sep = "-")
paste0(c("a", "b"), collapse = "+")
sprintf("%.2f euro", 3.14159)
sub("Ars", "ARS", nome)
rev(strsplit("ciao", "")[[1]])
`},
    {name:"funzioni",code:`area <- function(base, altezza = base) {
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
`},
    {name:"fattoriale",code:`fattoriale <- function(n) {
  if (n <= 1) {
    return(1)
  }
  n * fattoriale(n - 1)
}
fattoriale(5)
sapply(1:5, fattoriale)
`},
    {name:"fibonacci",code:`fib <- function(n) if (n < 2) n else fib(n - 1) + fib(n - 2)
for (k in 0:6) cat(fib(k), "")
cat("\\n")
`},
    {name:"cicli",code:`totale <- 0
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
`},
    {name:"liste",code:`studente <- list(nome = "Ada", voti = c(28, 30), corso = list(nome = "R", anno = 2026))
studente$nome
studente$voti[2]
studente$corso$anno <- 2027
studente[["corso"]][["nome"]]
studente$nuovo <- NULL
studente$matricola <- 7
length(studente)
str(studente)
lapply(studente$voti, function(v) v + 1)
`},
    {name:"tabella",code:`esami <- data.frame(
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
`},
    {name:"matrici",code:`m <- matrix(1:6, nrow = 2, byrow = TRUE)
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
`},
    {name:"fattori",code:`colore <- factor(c("rosso", "blu", "rosso", "verde"), levels = c("blu", "rosso", "verde"))
levels(colore)
table(colore)
as.integer(colore)
colore[2]
droplevels(colore[colore != "verde"])
`},
    {name:"applicazioni",code:`sapply(list(1:3, 4:9), length)
Map(function(a, b) a + b, 1:2, 3:4)
Reduce(\`+\`, 1:4, accumulate = TRUE)
Filter(function(z) z > 2, c(1, 3, 5))
do.call(rbind, list(1:2, 3:4))
vapply(c(a = 1, b = 2), function(z) z * 2, numeric(1))
mapply(rep, 1:3, 3:1)
`},
    {name:"caso",code:`set.seed(42)
x <- rnorm(20, mean = 20, sd = 4)
summary(x)
sd(x)
hist(x, main = "Distribuzione")
abline(v = mean(x), lwd = 2)
sample(1:6, 3)
`},
    {name:"modello",code:`modello <- lm(mpg ~ wt, data = mtcars)
modello
coef(modello)
summary(modello)
plot(mtcars$wt, mtcars$mpg, pch = 19)
abline(modello)
predict(modello, data.frame(wt = 3))
anova(modello)
`},
    {name:"dati di esempio",code:`head(mtcars, 3)
mean(mtcars$mpg[mtcars$cyl == 4])
boxplot(mpg ~ cyl, data = mtcars)
with(mtcars, tapply(mpg, cyl, median))
cor(mtcars$mpg, mtcars$hp)
colMeans(iris[, 1:4])
barplot(table(iris$Species))
`},
    {name:"prove",code:`x <- c(5.1, 4.9, 6.2, 5.8, 5.5)
y <- c(6.1, 5.9, 7.2, 6.8, 6.4)
t.test(x, y)
p <- t.test(x, y)$p.value
if (p < 0.05) "significativo" else "non significativo"
quantile(x)
var(x); median(x)
`},
    {name:"errori catturati",code:`dividi <- function(a, b) {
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
`},
    {name:"avvisi",code:`as.numeric("tre")
x <- c(1, 2, 3) + c(1, 2)
f <- function(v) { warning("attento: ", v); v * 2 }
f(3)
suppressWarnings(f(4))
withCallingHandlers(f(5), warning = function(w) { cat("preso:", conditionMessage(w), "\\n"); invokeRestart("muffleWarning") })
`},
    {name:"messaggi",code:`message("inizio")
print("a")
message("fine")
`},
    {name:"errore",code:`x <- 1:3
x[[5]]
print("mai")
`},
    {name:"errore in funzione",code:`esterna <- function(z) interna(z + 1)
interna <- function(w) {
  if (w > 2) stop("troppo grande: ", w)
  w
}
esterna(1)
esterna(5)
`},
    {name:"oggetto assente",code:`a <- 1
b + 1
`},
    {name:"chiusure",code:`contatore <- function() {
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
`},
    {name:"classi S3",code:`print.punto <- function(x, ...) cat("<", x$x, ",", x$y, ">\\n")
nuovo <- function(x, y) structure(list(x = x, y = y), class = "punto")
p <- nuovo(1, 2)
p
toString(unclass(p))
"+.punto" <- function(a, b) nuovo(a$x + b$x, a$y + b$y)
p + nuovo(3, 4)
summary(p)
`},
    {name:"classi S4",code:`setClass("Conto", representation(saldo = "numeric"))
setGeneric("versa", function(conto, quanto) standardGeneric("versa"))
setMethod("versa", "Conto", function(conto, quanto) { conto@saldo <- conto@saldo + quanto; conto })
conto <- new("Conto", saldo = 10)
conto <- versa(conto, 5)
conto@saldo
conto
`},
    {name:"riferimenti",code:`Conto <- setRefClass("Conto", fields = list(saldo = "numeric"), methods = list(versa = function(q) { saldo <<- saldo + q; invisible(.self) }))
k <- Conto$new(saldo = 1)
k$versa(4)
k$saldo
`},
    {name:"argomenti",code:`f <- function(...) {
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
`},
    {name:"stampa parziale",code:`cat("uno ")
cat("due ")
cat("tre")
cat("\\n")
print(c(a = 1.5, b = 2))
print("x", quote = FALSE)
invisible(5)
(invisible(6))
x <- 5; x
(y <- 7)
`},
    {name:"date",code:`g <- as.Date("2026-12-22")
g + 10
format(g, "%d/%m/%Y")
seq(g, by = "month", length.out = 3)
difftime(as.Date("2027-01-01"), g, units = "days")
g2 <- c(g, g + 1)
weekdays(g2) == weekdays(g)
`},
    {name:"insiemi",code:`union(1:3, 2:5)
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
`},
    {name:"switch",code:`giorno <- "mar"
switch(giorno, lun = 1, mar = 2, 0)
tipo <- function(x) switch(class(x)[1], numeric = "numero", character = "testo", "altro")
tipo(3); tipo("a"); tipo(TRUE)
`},
    {name:"pipe",code:`c(1, 4, 9) |> sqrt() |> sum()
quadrato <- function(x) x^2
4 |> quadrato()
(\\(x) x + 1)(2)
`},
    {name:"assegnazioni diverse",code:`x = 5
10 -> y
assign("z", 3)
x + y + z
a <- b <- 2
a; b
rm(a)
exists("a")
`},
    {name:"grande",code:`x <- seq(0, 1, length.out = 50000)
sum(x)
y <- x * 2
length(y[y > 1])
m <- matrix(runif(10000), 100)
dim(m %*% m)
`},
    {name:"ordinamento",code:`ordina <- function(v) {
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
`},
    {name:"ricerca",code:`cerca <- function(v, x) {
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
`},
    {name:"unione",code:`a <- data.frame(id = 1:3, x = c(10, 20, 30))
b <- data.frame(id = c(1, 3), y = c("p", "q"))
merge(a, b)
cbind(a, z = 3:1)
a[a$id %in% b$id, ]
split(a, a$x > 15)
apply(as.matrix(a), 1, sum)
`},
    {name:"file",code:`write.csv(data.frame(a = 1:2, b = c("x", "y")), "prova.csv", row.names = FALSE)
d <- read.csv("prova.csv")
d
readLines("prova.csv")
unlink("prova.csv")
`},
    {name:"sink",code:`sink("s.txt"); print(1:3); cat("dentro\\n"); sink()
readLines("s.txt")
capture.output(print(5))
unlink("s.txt")
`},
    {name:"opzioni",code:`op <- options(digits = 3); pi; options(op); pi
Sys.getenv("NON_C_E")
nchar(Sys.time() |> format()) > 5
`},
    {name:"accenti",code:`città <- c("Forlì", "Cefalù")
città[1]
nchar(città)
print("€ 5 – perché")
`},
    {name:"ricorsione profonda",code:`giu <- function(n) if (n == 0) 0 else 1 + giu(n - 1)
giu(60)
`},
    {name:"on.exit",code:`f <- function() { on.exit(cat("ciao\\n")); cat("dentro\\n"); invisible(1) }
f()
Recall
`},
    {name:"parent",code:`f <- function() { x <- 2; g <- function() parent.frame(); identical(g(), environment()) }
f()
f2 <- function() { y <- 1; sys.function() }
class(f2())
nargs2 <- function(a, b, c) nargs()
nargs2(1, 2)
`},
    {name:"grafici insieme",code:`par(mfrow = c(1, 2))
plot(1:10, (1:10)^2, type = "b")
lines(1:10, 1:10, col = "red")
legend("topleft", legend = "a")
curve(sin, 0, pi)
layout(1)
`},
    {name:"espressioni",code:`e <- quote(a + b)
class(e)
a <- 2; b <- 3
eval(e)
f <- y ~ x + z
all.vars(f)
body(function(x) x + 1)
`},
    {name:"commenti e righe vuote",code:`
# solo un commento

x <- 1 # in coda

x
`},
    {name:"blocchi",code:`{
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
`},
    {name:"sostituzioni",code:`x <- 1:6
dim(x) <- c(2, 3)
x
dimnames(x) <- list(c("a", "b"), NULL)
x
levels(x) <- NULL
attr(x, "nota") <- "ciao"
attributes(x)$nota
is.na(x) <- 2
x
`},
    {name:"stringhe multiple",code:`testo <- "riga uno
riga due"
cat(testo, "\\n")
sprintf("%s ha %d anni", c("Ada", "Ugo"), c(30L, 41L))
formatC(3.14159, digits = 3, format = "f")
format(1234567.891, big.mark = ".")
`},
    {name:"interi e tipi",code:`class(5L); class(5); class("a"); class(TRUE); class(NULL); class(sum)
5L / 2L
5L %/% 2L
.1 + .2 == .3
isTRUE(all.equal(.1 + .2, .3))
as.integer("12") + 1L
typeof(1:3 + 0.5)
1 / 0; -1 / 0; 0 / 0
sqrt(2)^2 == 2
`},
    {name:"primo script",code:`altezza <- c(1.62, 1.75, 1.80, 1.68)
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
`},
    {name:"molti passaggi",code:`v <- numeric(20)
s <- 0
for (i in 1:300) {
  k <- i %% 20 + 1
  v[k] <- v[k] + i
  s <- s + v[k]
}
s
`},
    {name:"istruzioni diverse",code:`fatt <- function(n) {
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
`},
    {name:"condizioni",code:`rompi <- function(q) stop("no: ", q)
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
`},
    {name:"profondità",code:`giu <- function(n) if (n == 0) 0 else 1 + giu(n - 1)
for (n in c(20, 30, 40, 50, 60, 80, 100, 130)) cat(n, tryCatch(giu(n), error = function(e) conditionMessage(e)), '\\n')
`},
    {name:"argomenti pigri",code:`g <- function(n) { cat("g", n, "\\n"); n * 10 }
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
`},
    {name:"testo delle funzioni",code:`f <- function(x)   x+1   # nota
f
print(f)
g <- function(a) { # apre
  a*2 }
g
identical(attributes(f), attributes(g))
is.null(attr(f, "srcref"))
`},
    {name:"tabelle e riciclo",code:`esami <- data.frame(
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
`},
    {name:"ricorsione senza fine",code:`f <- function() f()
f()
`},
    {name:"ricorsione presa",code:`f <- function(n) { x <- n + 1; f(x) }
tryCatch(f(1), error = function(e) cat("preso:", conditionMessage(e), "\\n"))
print("dopo")
`},
    {name:"ambienti",code:`e <- new.env()
e$x <- 5
assign("y", 2, envir = e)
sort(ls(e))
get("x", envir = e) + e[["y"]]
exists("z", envir = e)
rm(e)
`},
  ],
};
