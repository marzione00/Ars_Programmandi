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
};
