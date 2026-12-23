---
titolo: Puntatori e memoria
obiettivo: Lavorare con gli indirizzi e gestire la memoria dinamica.
---
La memoria è una sequenza di byte numerati e il numero di ciascun byte è il suo indirizzo. Un puntatore è una variabile che contiene un indirizzo. L’operatore `&` fornisce l’indirizzo di una variabile, l’operatore `*` accede al valore che si trova a quell’indirizzo.

```esempio
// Un puntatore contiene l’indirizzo di un’altra variabile.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una variabile normale.
    int x = 5;
    // int* è un puntatore a un intero; &x è l’indirizzo di x.
    int* p = &x;
    // *p è la variabile che si trova a quell’indirizzo: cambia x.
    *p = 7;
    // x e *p sono la stessa cosa, quindi valgono entrambi 7.
    std::cout << x << " " << *p << "\n";
    // Confronta i due indirizzi: 1 significa vero.
    std::cout << (p == &x) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
7 7
1
```

`p` e `x` sono due variabili diverse: la prima contiene l’indirizzo della seconda. Modificare `*p` significa modificare `x`.

## Il puntatore nullo

`nullptr` indica l’assenza di un indirizzo valido. Accedere a `*p` quando `p` è nullo è un errore, che il laboratorio segnala con la riga:

```esempio errore="null pointer"
// Mostra che cosa accade usando un puntatore che non indica niente.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // nullptr è l’indirizzo «nessuno».
    int* p = nullptr;
    // Non c’è nulla da leggere: il laboratorio ferma il programma.
    std::cout << *p << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```

## Array e puntatori

Il nome di un array si converte nell’indirizzo del suo primo elemento, e `p + i` è l’indirizzo dell’elemento che si trova `i` posizioni più avanti. Le scritture `p[i]` e `*(p + i)` hanno lo stesso significato.

```esempio
// Un array e un puntatore al suo primo elemento.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro interi uno accanto all’altro in memoria.
    int v[4] = {10, 20, 30, 40};
    // Il nome dell’array diventa l’indirizzo del primo elemento.
    int* p = v;
    // p + 2 avanza di due elementi; p[3] è un altro modo di scrivere *(p + 3).
    std::cout << *p << " " << *(p + 2) << " " << p[3] << "\n";
    // sizeof dà i byte occupati: 4 per ogni int, 16 in tutto.
    std::cout << sizeof(int) << " byte per elemento, " << sizeof(v) << " in totale\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
10 30 40
4 byte per elemento, 16 in totale
```

## Memoria dinamica

`new` riserva memoria che rimane occupata finché `delete` non la libera. Dimenticare `delete` spreca memoria, usarla dopo averla liberata è un errore. Per questo nei programmi moderni si affida il compito a un puntatore intelligente, che libera la memoria quando esce dal proprio blocco.

```esempio
// Confronta due modi di creare un oggetto: liberarlo a mano o lasciare che accada da solo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i puntatori che liberano la memoria da soli.
#include <memory>

// Un tipo che racconta quando nasce e quando finisce.
struct Sonda {
    // Il suo unico dato.
    int numero;
    // Il costruttore viene eseguito alla nascita.
    Sonda(int n) : numero(n) { std::cout << "creata " << numero << "\n"; }
    // Il distruttore viene eseguito alla fine.
    ~Sonda() { std::cout << "liberata " << numero << "\n"; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // new crea un oggetto nello heap e ne dà l’indirizzo.
    Sonda* a = new Sonda(1);
    // delete lo libera: dimenticarlo lascerebbe la memoria occupata.
    delete a;
    // Una graffa apre un blocco.
    {
        // unique_ptr possiede l’oggetto; auto fa scegliere il tipo al compilatore.
        auto b = std::make_unique<Sonda>(2);
        // -> raggiunge un dato dell’oggetto indicato dal puntatore.
        std::cout << "in uso " << b->numero << "\n";
    }
    // Il blocco è finito, e l’oggetto 2 è già stato liberato da solo.
    std::cout << "fine\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
creata 1
liberata 1
creata 2
in uso 2
liberata 2
fine
```

`b->numero` equivale a `(*b).numero`.

## Esercizio: Minimo e massimo {#estremi}
Scrivi la funzione `void estremi(const int* v, int n, int* minimo, int* massimo)`, che esamina gli `n` elementi dell’array `v` e scrive il più piccolo e il più grande agli indirizzi ricevuti. Si può supporre `n` maggiore di zero.

```inizio
#include <iostream>

void estremi(const int* v, int n, int* minimo, int* massimo) {
}

int main() {
    int dati[5] = {4, 9, -2, 7, 3};
    int piccolo = 0, grande = 0;
    estremi(dati, 5, &piccolo, &grande);
    std::cout << piccolo << " " << grande << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

void estremi(const int* v, int n, int* minimo, int* massimo) {
    *minimo = v[0];
    *massimo = v[0];
    for (int i = 1; i < n; i++) {
        if (v[i] < *minimo) *minimo = v[i];
        if (v[i] > *massimo) *massimo = v[i];
    }
}

int main() {
    int dati[5] = {4, 9, -2, 7, 3};
    int piccolo = 0, grande = 0;
    estremi(dati, 5, &piccolo, &grande);
    std::cout << piccolo << " " << grande << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

void estremi(const int* v, int n, int* minimo, int* massimo) {
    for (int i = 0; i < n; i++) {
        if (v[i] < *minimo) *minimo = v[i];
        if (v[i] > *massimo) *massimo = v[i];
    }
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

void estremi(const int* v, int n, int* minimo, int* massimo) {
    *minimo = *massimo = v[0];
    for (int i = 0; i <= n; i++) {
        if (v[i] < *minimo) *minimo = v[i];
        if (v[i] > *massimo) *massimo = v[i];
    }
}

int main() { return 0; }
```
```verifica nome="Cinque numeri" uscita="-2 9"
#include <iostream>
int main() {
    int dati[6] = {4, 9, -2, 7, 3, 1000}, a = 100, b = 100;
    estremi(dati, 5, &a, &b);
    std::cout << a << " " << b << "\n";
    return 0;
}
```
```verifica nome="Tutti negativi, e valori iniziali qualsiasi" uscita="-9 -3"
#include <iostream>
int main() {
    int dati[4] = {-3, -9, -5, 50}, a = 0, b = 0;
    estremi(dati, 3, &a, &b);
    std::cout << a << " " << b << "\n";
    return 0;
}
```
```suggerimento
All’inizio il primo elemento è sia il minimo sia il massimo: `*minimo = v[0];`.
```
```suggerimento
Per leggere e modificare il valore serve l’asterisco: `minimo` è un indirizzo, `*minimo` è il numero.
```

## Esercizio: Lista concatenata {#lista}
Un nodo contiene un valore e il puntatore al nodo successivo, nullo per l’ultimo. Scrivi la funzione `int somma(const Nodo* testa)`, che percorre la lista e restituisce la somma dei valori. La lista vuota è rappresentata da `nullptr` e ha somma 0.

```inizio
#include <iostream>

struct Nodo {
    int valore;
    Nodo* prossimo;
};

int somma(const Nodo* testa) {
    return 0;
}

int main() {
    Nodo c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << somma(&a) << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

struct Nodo {
    int valore;
    Nodo* prossimo;
};

int somma(const Nodo* testa) {
    int totale = 0;
    for (const Nodo* n = testa; n != nullptr; n = n->prossimo) {
        totale += n->valore;
    }
    return totale;
}

int main() {
    Nodo c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << somma(&a) << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

struct Nodo {
    int valore;
    Nodo* prossimo;
};

int somma(const Nodo* testa) {
    int totale = 0;
    while (testa->prossimo != nullptr) {
        totale += testa->valore;
        testa = testa->prossimo;
    }
    return totale;
}

int main() { return 0; }
```
```verifica nome="Una lista di tre nodi" uscita="60"
#include <iostream>
int main() {
    Nodo c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << somma(&a) << "\n";
    return 0;
}
```
```verifica nome="La lista vuota" uscita="0"
#include <iostream>
int main() {
    std::cout << somma(nullptr) << "\n";
    return 0;
}
```
```suggerimento
Usa un puntatore che parte da `testa` e a ogni giro passa a `n->prossimo`.
```
```suggerimento
Il ciclo continua finché il puntatore è diverso da `nullptr`: in questo modo anche la lista vuota è trattata correttamente.
```
