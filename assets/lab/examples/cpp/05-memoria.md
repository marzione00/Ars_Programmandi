---
titolo: Puntatori e memoria
obiettivo: Indirizzi, oggetti nello heap, proprietà e liste collegate.
---

## Indirizzo e contenuto {#indirizzo}
`&` dà l’indirizzo, `*` raggiunge ciò che si trova a quell’indirizzo.

```esempio
#include <iostream>

int main() {
    int prezzo = 42;
    int* p = &prezzo;
    *p = 50;
    std::cout << prezzo << " " << (p == &prezzo ? "stesso indirizzo" : "indirizzi diversi") << "\n";
}
```
```uscita
50 stesso indirizzo
```

## Scambiare due variabili {#scambio}
La funzione riceve gli indirizzi e modifica le variabili originali.

```esempio
#include <iostream>

void scambia(int* a, int* b) {
    int appoggio = *a;
    *a = *b;
    *b = appoggio;
}

int main() {
    int x = 3, y = 8;
    scambia(&x, &y);
    std::cout << x << " " << y << "\n";
}
```
```uscita
8 3
```

## Percorrere un array {#aritmetica}
Sommare 1 a un puntatore significa avanzare di un elemento, qualunque sia la sua dimensione.

```esempio
#include <iostream>

int main() {
    int v[] = {10, 20, 30, 40};
    for (const int* p = v; p != v + 4; ++p) std::cout << *p << "@" << (p - v) << " ";
    std::cout << "\n";
}
```
```uscita
10@0 20@1 30@2 40@3 
```

## Un oggetto nello heap {#unique}
`unique_ptr` libera l’oggetto da sé quando esce di scena: nessun `delete` da ricordare.

```esempio
#include <iostream>
#include <string>
#include <utility>

struct Sensore {
    std::string nome;
    Sensore(std::string n) : nome(std::move(n)) { std::cout << "acceso " << nome << "\n"; }
    ~Sensore() { std::cout << "spento " << nome << "\n"; }
};

int main() {
    {
        auto s = std::make_unique<Sensore>("temperatura");
        std::cout << "lettura da " << s->nome << "\n";
    }
    std::cout << "fine\n";
}
```
```uscita
acceso temperatura
lettura da temperatura
spento temperatura
fine
```

## Un oggetto con più proprietari {#shared}
`shared_ptr` conta i proprietari; l’oggetto sparisce con l’ultimo.

```esempio
#include <iostream>
#include <string>

int main() {
    auto documento = std::make_shared<std::string>("verbale");
    std::cout << documento.use_count() << " ";
    {
        auto copia = documento;
        *copia += " firmato";
        std::cout << documento.use_count() << " ";
    }
    std::cout << documento.use_count() << " " << *documento << "\n";
}
```
```uscita
1 2 1 verbale firmato
```

## Spostare invece di copiare {#move}
`std::move` cede il contenuto: il nuovo vettore prende il blocco già pronto e quello vecchio resta vuoto.

```esempio
#include <iostream>
#include <vector>
#include <utility>

int main() {
    std::vector<int> origine(1000, 7);
    const int* blocco = origine.data();
    std::vector<int> destinazione = std::move(origine);
    std::cout << std::boolalpha << (destinazione.data() == blocco) << " " << origine.size() << " " << destinazione.size() << "\n";
}
```
```uscita
true 0 1000
```

## Lista collegata {#lista}
Ogni nodo possiede il seguente: distruggendo il primo si libera tutta la catena.

```esempio
#include <iostream>
#include <algorithm>
#include <memory>
#include <utility>

struct Nodo {
    int valore;
    std::unique_ptr<Nodo> prossimo;
};

int main() {
    std::unique_ptr<Nodo> testa;
    for (int n : {3, 2, 1}) testa = std::make_unique<Nodo>(n, std::move(testa));
    for (const Nodo* p = testa.get(); p != nullptr; p = p->prossimo.get()) std::cout << p->valore << " → ";
    std::cout << "fine\n";
}
```
```uscita
1 → 2 → 3 → fine
```

## Albero di ricerca {#albero}
I valori più piccoli vanno a sinistra, gli altri a destra: la visita li restituisce in ordine.

```esempio
#include <iostream>
#include <algorithm>
#include <memory>

struct Nodo {
    int valore;
    std::unique_ptr<Nodo> sinistra, destra;
};
void inserisci(std::unique_ptr<Nodo>& nodo, int valore) {
    if (!nodo) nodo = std::make_unique<Nodo>(valore);
    else inserisci(valore < nodo->valore ? nodo->sinistra : nodo->destra, valore);
}
void visita(const Nodo* nodo) {
    if (!nodo) return;
    visita(nodo->sinistra.get());
    std::cout << nodo->valore << " ";
    visita(nodo->destra.get());
}

int main() {
    std::unique_ptr<Nodo> radice;
    for (int n : {50, 30, 70, 20, 40, 60}) inserisci(radice, n);
    visita(radice.get());
    std::cout << "\n";
}
```
```uscita
20 30 40 50 60 70 
```

## Stack e heap {#stack-heap}
La variabile locale sta nel riquadro della funzione, l’oggetto creato con `new` nello heap finché qualcuno lo libera.

```esempio vista="perche"
#include <iostream>

int main() {
    int locale = 1;
    int* lontano = new int(2);
    std::cout << locale + *lontano << "\n";
    delete lontano;
    lontano = nullptr;
    std::cout << (lontano == nullptr ? "puntatore azzerato" : "") << "\n";
}
```
```uscita
3
puntatore azzerato
```
