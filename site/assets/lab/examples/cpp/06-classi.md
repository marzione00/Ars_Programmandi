---
titolo: Classi
obiettivo: Dati protetti, costruttori, operatori, ereditarietà.
---

## Conto corrente {#conto}
Il saldo è privato: cambia soltanto attraverso le funzioni della classe.

```esempio
// Descrive un conto corrente con una classe: riunisce il saldo e le sole operazioni che possono modificarlo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// class crea un tipo nuovo, Conto.
class Conto {
    // Il saldo parte da zero. Ciò che precede public è privato: da fuori non si può toccare.
    double saldo_ = 0;
public:
    // versa aggiunge l’importo, ma soltanto se è positivo.
    void versa(double importo) { if (importo > 0) saldo_ += importo; }
    // preleva risponde vero o falso.
    bool preleva(double importo) {
        // Se il denaro non basta risponde falso e lascia il saldo com’è.
        if (importo > saldo_) return false;
        // Altrimenti toglie l’importo.
        saldo_ -= importo;
        // Risponde vero.
        return true;
    }
    // saldo permette di leggere il valore; const promette di non modificare il conto.
    double saldo() const { return saldo_; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea un conto vuoto.
    Conto conto;
    // Versa 100: prima del punto l’oggetto, dopo il punto l’operazione.
    conto.versa(100);
    // Un prelievo riesce, l’altro no; alla fine restano 70.
    std::cout << std::boolalpha << conto.preleva(30) << " " << conto.preleva(500) << " " << conto.saldo() << "\n";
}
```
```uscita
true false 70
```

## Operatori su un tipo proprio {#vettore}
Definendo `+` e `<<` un tipo nuovo si usa come quelli già pronti.

```esempio
// Crea un tipo Vettore che si può sommare e moltiplicare con i segni + e *.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// struct è una classe in cui tutto è pubblico.
struct Vettore {
    // Le due componenti.
    double x, y;
    // Dice che cosa fare quando si scrive a + b: un vettore nuovo con le componenti sommate.
    Vettore operator+(const Vettore& altro) const { return {x + altro.x, y + altro.y}; }
    // Dice che cosa fare quando si scrive a * numero.
    Vettore operator*(double k) const { return {x * k, y * k}; }
};
// Dice come scrivere un vettore con <<.
std::ostream& operator<<(std::ostream& uscita, const Vettore& v) {
    // Lo scrive fra parentesi e restituisce il flusso, così si può continuare con altri <<.
    return uscita << "(" << v.x << ", " << v.y << ")";
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due vettori.
    Vettore a{1, 2}, b{3, -1};
    // Usa i segni come con i numeri.
    std::cout << a + b << " " << a * 10 << "\n";
}
```
```uscita
(4, 1) (10, 20)
```

## Ereditarietà e funzioni virtuali {#figure}
Il puntatore è di tipo `Figura`, ma viene chiamata la funzione della classe vera.

```esempio
// Calcola l’area di figure diverse chiamando per tutte la stessa funzione.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge i puntatori che liberano la memoria da soli.
#include <memory>
// Aggiunge le costanti matematiche, come pi greco.
#include <numbers>

// Una figura generica.
struct Figura {
    // Permette di distruggere correttamente ogni tipo di figura.
    virtual ~Figura() = default;
    // = 0 dichiara una funzione senza calcolo: ogni figura concreta deve fornire il proprio.
    virtual double area() const = 0;
};
// Cerchio è una Figura: lo dicono i due punti.
struct Cerchio : Figura {
    // Ha un raggio.
    double raggio;
    // Il costruttore lo riceve e lo conserva.
    explicit Cerchio(double r) : raggio(r) {}
    // Il suo modo di calcolare l’area; override controlla che corrisponda a quella generica.
    double area() const override { return std::numbers::pi * raggio * raggio; }
};
// Anche Rettangolo è una Figura.
struct Rettangolo : Figura {
    // Ha due lati.
    double base, altezza;
    // Il costruttore li conserva.
    Rettangolo(double b, double h) : base(b), altezza(h) {}
    // Il suo modo di calcolare l’area.
    double area() const override { return base * altezza; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco di puntatori a figure di qualunque tipo.
    std::vector<std::unique_ptr<Figura>> figure;
    // Aggiunge un cerchio di raggio 1.
    figure.push_back(std::make_unique<Cerchio>(1));
    // Aggiunge un rettangolo di 3 per 4.
    figure.push_back(std::make_unique<Rettangolo>(3, 4));
    // Chiede l’area a ciascuna: il programma sceglie il calcolo secondo l’oggetto.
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
// Mostra in quale ordine gli oggetti nascono e spariscono: + alla nascita, − alla fine.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Un oggetto che annuncia la propria vita.
struct Risorsa {
    // Il suo nome, una lettera.
    char nome;
    // Il costruttore viene eseguito alla nascita.
    explicit Risorsa(char n) : nome(n) { std::cout << "+" << nome << " "; }
    // Il distruttore, con la tilde, viene eseguito quando l’oggetto sparisce.
    ~Risorsa() { std::cout << "-" << nome << " "; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Nasce a.
    Risorsa a('a');
    // Apre un blocco.
    {
        // Dentro nasce b.
        Risorsa b('b');
        // E poi c. Alla chiusura del blocco spariscono, prima l’ultimo nato.
        Risorsa c('c');
    }
    // a è ancora qui: sparirà alla fine del programma.
    std::cout << "| ";
}
```
```uscita
+a +b +c -c -b | -a 
```

## Un contenitore generico {#pila}
La pila vale per qualunque tipo; il compilatore crea la versione che serve.

```esempio
// Costruisce una pila per valori di qualunque tipo: l’ultimo messo è il primo a uscire.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// T sta per il tipo degli elementi, deciso da chi usa la pila.
template <typename T>
// La classe Pila.
class Pila {
    // Gli elementi stanno in un vector privato.
    std::vector<T> elementi_;
public:
    // spingi mette un elemento in cima; move evita una copia.
    void spingi(T x) { elementi_.push_back(std::move(x)); }
    // togli restituisce l’elemento in cima.
    T togli() {
        // Se la pila è vuota segnala un errore.
        if (elementi_.empty()) throw std::out_of_range("pila vuota");
        // Prende l’ultimo elemento.
        T cima = std::move(elementi_.back());
        // Lo toglie dal vector.
        elementi_.pop_back();
        // Lo restituisce.
        return cima;
    }
    // vuota dice se non c’è più niente.
    bool vuota() const { return elementi_.empty(); }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una pila di testi per le modifiche a un documento.
    Pila<std::string> modifiche;
    // La prima modifica.
    modifiche.spingi("titolo");
    // La seconda.
    modifiche.spingi("immagine");
    // Le annulla una alla volta: la più recente per prima.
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
// Crea un tipo Frazione che si semplifica da solo e si somma con +.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i calcoli su intere sequenze, come la somma.
#include <numeric>

// La classe Frazione.
class Frazione {
    // Numeratore e denominatore.
    int n_, d_;
public:
    // Il costruttore divide entrambi per il loro massimo comun divisore, gcd.
    Frazione(int n, int d) : n_(n / std::gcd(n, d)), d_(d / std::gcd(n, d)) {}
    // La somma di due frazioni, con il denominatore comune.
    friend Frazione operator+(Frazione a, Frazione b) { return {a.n_ * b.d_ + b.n_ * a.d_, a.d_ * b.d_}; }
    // Come scriverla: numeratore, barra, denominatore.
    friend std::ostream& operator<<(std::ostream& u, Frazione f) { return u << f.n_ << "/" << f.d_; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // 1/3 + 1/6 fa 1/2; 6/8 diventa 3/4.
    std::cout << Frazione(1, 3) + Frazione(1, 6) << " " << Frazione(6, 8) << "\n";
}
```
```uscita
1/2 3/4
```

## Confronti automatici {#confronti}
Con `<=>` il compilatore scrive tutti i confronti, un membro dopo l’altro.

```esempio
// Confronta due versioni di un programma: prima il numero maggiore, poi il minore, poi la correzione.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge gli strumenti per i confronti.
#include <compare>

// Una versione è fatta di tre numeri.
struct Versione {
    // L’ordine in cui sono scritti è quello del confronto.
    int maggiore, minore, correzione;
    // Chiede al compilatore di scrivere da sé tutti i confronti.
    auto operator<=>(const Versione&) const = default;
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le versioni 3.8.1 e 4.0.0.
    Versione a{3, 8, 1}, b{4, 0, 0};
    // La prima viene prima della seconda, ed è uguale a un’altra 3.8.1.
    std::cout << std::boolalpha << (a < b) << " " << (a == Versione{3, 8, 1}) << "\n";
}
```
```uscita
true true
```

## Un membro comune {#statico}
Una variabile statica appartiene alla classe: tutti gli oggetti condividono la stessa.

```esempio
// Numera i biglietti: il conto appartiene alla classe, il numero a ogni biglietto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// La classe Biglietto.
class Biglietto {
    // static: questo dato è uno solo, comune a tutti i biglietti.
    static inline int emessi_ = 0;
    // Questo invece è proprio di ogni biglietto.
    int numero_;
public:
    // Alla nascita aumenta il conto comune e lo usa come numero.
    Biglietto() : numero_(++emessi_) {}
    // Legge il numero di un biglietto.
    int numero() const { return numero_; }
    // Legge il conto comune.
    static int emessi() { return emessi_; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea tre biglietti.
    Biglietto a, b, c;
    // Scrive il primo numero, il terzo e quanti ne sono stati emessi.
    std::cout << a.numero() << " " << c.numero() << " " << Biglietto::emessi() << "\n";
}
```
```uscita
1 3 3
```

## Uno fra più tipi {#variant}
`std::variant` contiene un valore di uno dei tipi elencati; `visit` sceglie l’azione adatta.

```esempio
// Conserva nello stesso elenco valori di tipo diverso: un intero, un numero con la virgola, un testo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge variant, un valore che può avere tipi diversi.
#include <variant>

// using dà il nome Valore a un tipo che può contenere uno dei tre.
using Valore = std::variant<int, double, std::string>;

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco con un valore per ciascun tipo.
    std::vector<Valore> valori{7, 2.5, std::string("testo")};
    // Li percorre.
    for (const auto& valore : valori) {
        // visit() chiama la piccola funzione con il valore contenuto, qualunque sia il tipo.
        std::visit([](const auto& v) { std::cout << v << " "; }, valore);
        // index() dice quale dei tre tipi è presente, contando da 0.
        std::cout << "(tipo " << valore.index() << ") ";
    }
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
7 (tipo 0) 2.5 (tipo 1) testo (tipo 2) 
```
