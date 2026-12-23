---
titolo: Classi
obiettivo: Dati protetti, costruttori, operatori, ereditarietà.
---

## Conto corrente {#conto}
Il saldo è privato: cambia soltanto attraverso le funzioni della classe.

```esempio
#include <iostream>

class Conto {
    double saldo_ = 0;
public:
    void versa(double importo) { if (importo > 0) saldo_ += importo; }
    bool preleva(double importo) {
        if (importo > saldo_) return false;
        saldo_ -= importo;
        return true;
    }
    double saldo() const { return saldo_; }
};

int main() {
    Conto conto;
    conto.versa(100);
    std::cout << std::boolalpha << conto.preleva(30) << " " << conto.preleva(500) << " " << conto.saldo() << "\n";
}
```
```uscita
true false 70
```

## Operatori su un tipo proprio {#vettore}
Definendo `+` e `<<` un tipo nuovo si usa come quelli già pronti.

```esempio
#include <iostream>

struct Vettore {
    double x, y;
    Vettore operator+(const Vettore& altro) const { return {x + altro.x, y + altro.y}; }
    Vettore operator*(double k) const { return {x * k, y * k}; }
};
std::ostream& operator<<(std::ostream& uscita, const Vettore& v) {
    return uscita << "(" << v.x << ", " << v.y << ")";
}

int main() {
    Vettore a{1, 2}, b{3, -1};
    std::cout << a + b << " " << a * 10 << "\n";
}
```
```uscita
(4, 1) (10, 20)
```

## Ereditarietà e funzioni virtuali {#figure}
Il puntatore è di tipo `Figura`, ma viene chiamata la funzione della classe vera.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>
#include <memory>
#include <numbers>

struct Figura {
    virtual ~Figura() = default;
    virtual double area() const = 0;
};
struct Cerchio : Figura {
    double raggio;
    explicit Cerchio(double r) : raggio(r) {}
    double area() const override { return std::numbers::pi * raggio * raggio; }
};
struct Rettangolo : Figura {
    double base, altezza;
    Rettangolo(double b, double h) : base(b), altezza(h) {}
    double area() const override { return base * altezza; }
};

int main() {
    std::vector<std::unique_ptr<Figura>> figure;
    figure.push_back(std::make_unique<Cerchio>(1));
    figure.push_back(std::make_unique<Rettangolo>(3, 4));
    for (const auto& f : figure) std::cout << f->area() << "\n";
}
```
```uscita
3.14159
12
```

## Nascita e morte di un oggetto {#raii}
Il distruttore viene eseguito all’uscita dal blocco, nell’ordine inverso dei costruttori: è il modo sicuro di restituire una risorsa.

```esempio
#include <iostream>

struct Risorsa {
    char nome;
    explicit Risorsa(char n) : nome(n) { std::cout << "+" << nome << " "; }
    ~Risorsa() { std::cout << "-" << nome << " "; }
};

int main() {
    Risorsa a('a');
    {
        Risorsa b('b');
        Risorsa c('c');
    }
    std::cout << "| ";
}
```
```uscita
+a +b +c -c -b | -a 
```

## Un contenitore generico {#pila}
La pila vale per qualunque tipo; il compilatore crea la versione che serve.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <stdexcept>
#include <utility>

template <typename T>
class Pila {
    std::vector<T> elementi_;
public:
    void spingi(T x) { elementi_.push_back(std::move(x)); }
    T togli() {
        if (elementi_.empty()) throw std::out_of_range("pila vuota");
        T cima = std::move(elementi_.back());
        elementi_.pop_back();
        return cima;
    }
    bool vuota() const { return elementi_.empty(); }
};

int main() {
    Pila<std::string> modifiche;
    modifiche.spingi("titolo");
    modifiche.spingi("immagine");
    while (!modifiche.vuota()) std::cout << "annullata: " << modifiche.togli() << "\n";
}
```
```uscita
annullata: immagine
annullata: titolo
```

## Frazioni {#frazione}
Il costruttore riduce la frazione ai minimi termini: ogni oggetto nasce già corretto.

```esempio
#include <iostream>
#include <numeric>

class Frazione {
    int n_, d_;
public:
    Frazione(int n, int d) : n_(n / std::gcd(n, d)), d_(d / std::gcd(n, d)) {}
    friend Frazione operator+(Frazione a, Frazione b) { return {a.n_ * b.d_ + b.n_ * a.d_, a.d_ * b.d_}; }
    friend std::ostream& operator<<(std::ostream& u, Frazione f) { return u << f.n_ << "/" << f.d_; }
};

int main() {
    std::cout << Frazione(1, 3) + Frazione(1, 6) << " " << Frazione(6, 8) << "\n";
}
```
```uscita
1/2 3/4
```

## Confronti automatici {#confronti}
Con `<=>` il compilatore scrive tutti i confronti, un membro dopo l’altro.

```esempio
#include <iostream>
#include <compare>

struct Versione {
    int maggiore, minore, correzione;
    auto operator<=>(const Versione&) const = default;
};

int main() {
    Versione a{3, 8, 1}, b{4, 0, 0};
    std::cout << std::boolalpha << (a < b) << " " << (a == Versione{3, 8, 1}) << "\n";
}
```
```uscita
true true
```

## Un membro comune {#statico}
Una variabile statica appartiene alla classe: tutti gli oggetti condividono la stessa.

```esempio
#include <iostream>

class Biglietto {
    static inline int emessi_ = 0;
    int numero_;
public:
    Biglietto() : numero_(++emessi_) {}
    int numero() const { return numero_; }
    static int emessi() { return emessi_; }
};

int main() {
    Biglietto a, b, c;
    std::cout << a.numero() << " " << c.numero() << " " << Biglietto::emessi() << "\n";
}
```
```uscita
1 3 3
```

## Uno fra più tipi {#variant}
`std::variant` contiene un valore di uno dei tipi elencati; `visit` sceglie l’azione adatta.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <variant>

using Valore = std::variant<int, double, std::string>;

int main() {
    std::vector<Valore> valori{7, 2.5, std::string("testo")};
    for (const auto& valore : valori) {
        std::visit([](const auto& v) { std::cout << v << " "; }, valore);
        std::cout << "(tipo " << valore.index() << ") ";
    }
    std::cout << "\n";
}
```
```uscita
7 (tipo 0) 2.5 (tipo 1) testo (tipo 2) 
```
