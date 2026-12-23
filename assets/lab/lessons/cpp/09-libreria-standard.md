---
titolo: Libreria standard
obiettivo: Ordinare, cercare e contare con algoritmi e contenitori.
---
La libreria standard contiene algoritmi già scritti e verificati. Lavorano su un intervallo, indicato da un punto iniziale e da uno finale: per un vettore intero sono `v.begin()` e `v.end()`.

```esempio
// Ordina, somma e cerca con le funzioni già pronte della libreria.

// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i calcoli su intere sequenze, come la somma.
#include <numeric>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Cinque numeri in disordine.
    std::vector<int> v{4, 9, 1, 7, 3};
    // begin() e end() indicano l’inizio e la fine: sort() ordina tutto ciò che sta in mezzo.
    std::sort(v.begin(), v.end());
    // Scrive i numeri, ora in ordine.
    for (int x : v) std::cout << x << " ";
    // Va a capo.
    std::cout << "\n";
    // accumulate() somma partendo da 0.
    std::cout << std::accumulate(v.begin(), v.end(), 0) << "\n";
    // max_element() dà la posizione del massimo; l’asterisco ne prende il valore.
    std::cout << *std::max_element(v.begin(), v.end()) << "\n";
    // binary_search() cerca in un elenco ordinato: 1 significa trovato.
    std::cout << std::binary_search(v.begin(), v.end(), 7) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
1 3 4 7 9 
24
9
1
```

`max_element` restituisce la posizione dell’elemento, per questo l’asterisco è necessario per ottenerne il valore.

## Funzioni come argomenti

Molti algoritmi accettano una funzione che stabilisce il criterio. La si può scrivere sul posto: `[]` introduce una funzione senza nome, detta lambda.

```esempio
// Ordina e conta usando criteri scritti sul posto, senza dare un nome alla funzione.

// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro nomi.
    std::vector<std::string> nomi{"Grace", "Ada", "Barbara", "Alan"};
    // Il terzo argomento è una funzione senza nome che dice quale dei due viene prima: il più corto.
    std::sort(nomi.begin(), nomi.end(), [](const std::string& a, const std::string& b) {
        return a.size() < b.size();
    });
    // Scrive i nomi in ordine di lunghezza.
    for (const auto& n : nomi) std::cout << n << " ";
    // Va a capo.
    std::cout << "\n";
    // Una variabile da usare nel prossimo criterio.
    int limite = 4;
    // Fra parentesi quadre si indica quali variabili esterne la funzione può leggere.
    std::cout << std::count_if(nomi.begin(), nomi.end(), [limite](const std::string& n) {
        return static_cast<int>(n.size()) > limite;
    }) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Ada Alan Grace Barbara 
2
```

Fra le parentesi quadre si elencano le variabili esterne che la funzione può usare.

## Associare valori a chiavi

`std::map` associa un valore a ogni chiave e mantiene le chiavi in ordine. La scrittura `conteggi[parola]` crea l’elemento, con valore zero, se la chiave non è ancora presente.

```esempio
// Conta quante volte compare ogni parola del testo in ingresso.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // map associa a ogni parola un numero e tiene le parole in ordine alfabetico.
    std::map<std::string, int> conteggi;
    // La parola letta.
    std::string parola;
    // Legge una parola alla volta; [ ] crea il conto a zero la prima volta, ++ lo aumenta.
    while (std::cin >> parola) conteggi[parola]++;
    // Ogni elemento è una coppia: la chiave e il suo valore.
    for (const auto& [chiave, quante] : conteggi) {
        // Scrive la parola e il suo conto.
        std::cout << chiave << ": " << quante << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```ingresso
il gatto e il topo
```
```uscita
e: 1
gatto: 1
il: 2
topo: 1
```

| Contenitore | Uso tipico |
|---|---|
| `std::vector` | sequenza a cui si accede per posizione |
| `std::map` | valori associati a chiavi, in ordine |
| `std::unordered_map` | come `map`, più rapida e senza ordine |
| `std::set` | insieme di valori distinti, in ordine |

## Esercizio: Mediana {#mediana}
Scrivi la funzione `double mediana(std::vector<double> v)`. La mediana è il valore centrale dei dati ordinati; se il numero di dati è pari è la media dei due valori centrali. Si può supporre che il vettore contenga almeno un elemento.

```inizio
#include <algorithm>
#include <iostream>
#include <vector>

double mediana(std::vector<double> v) {
    return 0;
}

int main() {
    std::cout << mediana({5, 1, 3}) << "\n";
    std::cout << mediana({4, 1, 3, 2}) << "\n";
    return 0;
}
```
```soluzione
#include <algorithm>
#include <iostream>
#include <vector>

double mediana(std::vector<double> v) {
    std::sort(v.begin(), v.end());
    int n = v.size();
    if (n % 2 == 1) return v[n / 2];
    return (v[n / 2 - 1] + v[n / 2]) / 2;
}

int main() {
    std::cout << mediana({5, 1, 3}) << "\n";
    std::cout << mediana({4, 1, 3, 2}) << "\n";
    return 0;
}
```
```sbagliata
#include <algorithm>
#include <vector>

double mediana(std::vector<double> v) {
    std::sort(v.begin(), v.end());
    return v[v.size() / 2];
}

int main() { return 0; }
```
```sbagliata
#include <vector>

double mediana(std::vector<double> v) {
    int n = v.size();
    if (n % 2 == 1) return v[n / 2];
    return (v[n / 2 - 1] + v[n / 2]) / 2;
}

int main() { return 0; }
```
```verifica nome="Numero dispari di dati: 5, 1, 3" uscita="3"
#include <iostream>
int main() { std::cout << mediana({5, 1, 3}) << "\n"; }
```
```verifica nome="Numero pari di dati: 4, 1, 3, 2" uscita="2.5"
#include <iostream>
int main() { std::cout << mediana({4, 1, 3, 2}) << "\n"; }
```
```verifica nome="Un solo dato" uscita="7"
#include <iostream>
int main() { std::cout << mediana({7}) << "\n"; }
```
```suggerimento
Prima ordina con `std::sort`. Con `n` dati ordinati e `n` dispari, il centrale ha indice `n / 2`.
```
```suggerimento
Con `n` pari i due valori centrali hanno indice `n / 2 - 1` e `n / 2`.
```

## Esercizio: Valori distinti {#distinti}
Leggi numeri interi finché l’ingresso termina e stampa quanti valori distinti ci sono, poi i valori in ordine crescente sulla riga successiva, separati da uno spazio.

```inizio
#include <iostream>
#include <set>

int main() {
    int x = 0;
    while (std::cin >> x) {
    }
    return 0;
}
```
```soluzione
#include <iostream>
#include <set>

int main() {
    std::set<int> valori;
    int x = 0;
    while (std::cin >> x) valori.insert(x);
    std::cout << valori.size() << "\n";
    for (int v : valori) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <vector>

int main() {
    std::vector<int> valori;
    int x = 0;
    while (std::cin >> x) valori.push_back(x);
    std::cout << valori.size() << "\n";
    for (int v : valori) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}
```
```prova ingresso="4 1 4 2 1 9\n"
4
1 2 4 9
```
```prova nome="Un valore ripetuto." ingresso="5 5 5\n"
1
5
```
```suggerimento
`std::set` conserva ogni valore una sola volta e in ordine: basta `insert`.
```
