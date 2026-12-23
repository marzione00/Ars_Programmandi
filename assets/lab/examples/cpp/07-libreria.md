---
titolo: Libreria standard
obiettivo: Contenitori e algoritmi già pronti e collaudati.
---

## Una rubrica {#map}
`std::map` tiene le chiavi in ordine; `find` cerca senza creare voci nuove.

```esempio
// Conserva dei numeri di telefono: a ogni nome corrisponde un numero.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // map associa una chiave, il nome, a un valore, il numero. Le voci restano in ordine di chiave.
    std::map<std::string, std::string> rubrica{{"Alan", "555 02"}, {"Ada", "555 01"}};
    // Assegnare a una chiave nuova aggiunge una voce.
    rubrica["Grace"] = "555 03";
    // Percorre le voci e separa ognuna in nome e numero.
    for (const auto& [nome, numero] : rubrica) std::cout << nome << " " << numero << "\n";
    // find() cerca una chiave; se dà end() la chiave non c’è.
    std::cout << (rubrica.find("Edsger") == rubrica.end() ? "non trovato" : "trovato") << "\n";
}
```
```uscita
Ada 555 01
Alan 555 02
Grace 555 03
non trovato
```

## Contare le parole {#conta}
`conteggio[parola]` crea la voce con valore zero se manca.

```esempio
// Conta le parole lette e scrive quelle che compaiono più di una volta.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // A ogni parola associa un numero, che parte da zero.
    std::map<std::string, int> conteggio;
    // Legge una parola alla volta finché ce ne sono, e aumenta il suo conto.
    for (std::string parola; std::cin >> parola;) ++conteggio[parola];
    // Percorre le parole in ordine alfabetico.
    for (const auto& [parola, volte] : conteggio)
        // Scrive soltanto quelle ripetute.
        if (volte > 1) std::cout << parola << " " << volte << "\n";
}
```
```ingresso
il gatto e il cane e il topo
```
```uscita
e 2
il 3
```

## Insiemi {#set}
Un insieme conserva ogni valore una volta sola.

```esempio
// Toglie i doppioni da un elenco di codici e li mette in ordine.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge set, un insieme ordinato senza doppioni.
#include <set>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // set tiene ogni valore una volta sola e sempre in ordine.
    std::set<int> codici{7, 3, 7, 9, 3, 1};
    // Scrive i valori rimasti.
    for (int c : codici) std::cout << c << " ";
    // contains() dice se un valore è presente.
    std::cout << "\n" << std::boolalpha << codici.contains(9) << " " << codici.contains(5) << "\n";
}
```
```uscita
1 3 7 9 
true false
```

## Somme e prodotti {#accumulate}
`accumulate` parte da un valore iniziale e combina gli elementi uno alla volta.

```esempio
// Calcola la somma e il prodotto degli stessi numeri con una funzione della libreria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge i calcoli su intere sequenze, come la somma.
#include <numeric>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I numeri di partenza.
    std::vector<int> v{3, 8, 5, 12, 7};
    // accumulate() parte da 0 e somma ogni elemento.
    std::cout << std::accumulate(v.begin(), v.end(), 0) << " "
              // Con una funzione propria combina gli elementi in altro modo: qui parte da 1 e moltiplica.
              << std::accumulate(v.begin(), v.end(), 1LL, [](long long a, int b) { return a * b; }) << "\n";
}
```
```uscita
35 10080
```

## Coda di priorità {#priorita}
Con `std::greater` esce per primo il valore più piccolo.

```esempio
// Serve i pazienti secondo l’urgenza e non secondo l’arrivo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge i tipi che contengono una funzione.
#include <functional>
// Aggiunge le code.
#include <queue>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una coda di coppie, urgenza e motivo; greater mette davanti il numero più piccolo.
    std::priority_queue<std::pair<int, std::string>, std::vector<std::pair<int, std::string>>, std::greater<>> attesa;
    // Arriva un controllo, urgenza 3.
    attesa.push({3, "controllo"});
    // Arriva un’emergenza, urgenza 1.
    attesa.push({1, "emergenza"});
    // Arriva una febbre, urgenza 2.
    attesa.push({2, "febbre"});
    // top() guarda il più urgente, pop() lo toglie; continua finché la coda è vuota.
    for (; !attesa.empty(); attesa.pop()) std::cout << attesa.top().first << " " << attesa.top().second << "\n";
}
```
```uscita
1 emergenza
2 febbre
3 controllo
```

## Coda e pila {#coda-pila}
La coda serve chi è arrivato prima, la pila chi è arrivato per ultimo.

```esempio
// Mette gli stessi numeri in una coda e in una pila: escono in ordine opposto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge le code.
#include <queue>
// Aggiunge la pila.
#include <stack>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Nella coda il primo entrato è il primo a uscire.
    std::queue<int> coda;
    // Nella pila l’ultimo entrato è il primo a uscire.
    std::stack<int> pila;
    // Aggiunge 1, 2 e 3 a entrambe.
    for (int n : {1, 2, 3}) { coda.push(n); pila.push(n); }
    // Svuota la coda: 1, 2, 3.
    for (; !coda.empty(); coda.pop()) std::cout << coda.front() << " ";
    // Un segno per separare.
    std::cout << "| ";
    // Svuota la pila: 3, 2, 1.
    for (; !pila.empty(); pila.pop()) std::cout << pila.top() << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
1 2 3 | 3 2 1 
```

## Trasformare e filtrare {#ranges}
Le viste di C++20 descrivono i passaggi in ordine e calcolano soltanto quando si percorre il risultato.

```esempio
// Tiene i prezzi sopra 5 euro e applica uno sconto del 10 per cento, senza creare altri elenchi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge le operazioni su intere sequenze.
#include <ranges>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I prezzi di partenza.
    std::vector<double> prezzi{12.0, 7.5, 30.0, 4.2};
    // Il segno | passa la sequenza al lavoro che segue: filter tiene i prezzi maggiori di 5.
    for (double p : prezzi | std::views::filter([](double p) { return p > 5; })
                           // transform moltiplica per 0.9 quelli rimasti.
                           | std::views::transform([](double p) { return p * 0.9; }))
        // Scrive ogni prezzo scontato.
        std::cout << p << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
10.8 6.75 27 
```

## Numeri casuali ripetibili {#casuali}
Lo stesso seme dà la stessa sequenza. Per password e chiavi serve invece il generatore del sistema.

```esempio
// Lancia un dado diecimila volte e ne calcola la media.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>
// Aggiunge i generatori di numeri casuali.
#include <random>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il generatore di numeri casuali parte da 7: con la stessa partenza dà sempre gli stessi numeri.
    std::mt19937 generatore(7);
    // Trasforma i numeri del generatore in lanci da 1 a 6, tutti ugualmente probabili.
    std::uniform_int_distribution<int> dado(1, 6);
    // La somma dei lanci.
    int somma = 0;
    // Lancia diecimila volte.
    for (int i = 0; i < 10000; ++i) somma += dado(generatore);
    // Scrive la media con un decimale: vicina a 3.5.
    std::cout << std::fixed << std::setprecision(1) << somma / 10000.0 << "\n";
}
```
```uscita
3.5
```

## Ricerca in un vettore ordinato {#binaria}
`lower_bound` trova in pochi passi il primo elemento non minore di quello cercato.

```esempio
// Cerca in un elenco ordinato dimezzando ogni volta la parte da guardare.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco già in ordine.
    std::vector<int> v{3, 8, 15, 21, 42};
    // lower_bound() trova il primo elemento che non è minore di 16.
    auto it = std::lower_bound(v.begin(), v.end(), 16);
    // Lo scrive con la sua posizione.
    std::cout << *it << " in posizione " << it - v.begin() << " "
              // binary_search() risponde soltanto se il valore c’è.
              << std::boolalpha << std::binary_search(v.begin(), v.end(), 21) << "\n";
}
```
```uscita
21 in posizione 3 true
```

## Tutte le permutazioni {#permutazioni}
`next_permutation` passa alla disposizione seguente e risponde falso dopo l’ultima.

```esempio
// Scrive tutti i modi di disporre tre lettere.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le lettere, nel primo ordine alfabetico.
    std::string s = "abc";
    // next_permutation() passa alla disposizione seguente e risponde falso quando sono finite.
    do std::cout << s << " "; while (std::next_permutation(s.begin(), s.end()));
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
abc acb bac bca cab cba 
```

## Raggruppare {#gruppi}
Una mappa di vettori: ogni iniziale raccoglie le proprie parole.

```esempio
// Raggruppa alcune parole secondo la loro iniziale.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // A ogni lettera associa un elenco di parole.
    std::map<char, std::vector<std::string>> gruppi;
    // Prende una parola alla volta e la aggiunge all’elenco della sua prima lettera.
    for (std::string parola : {"sole", "luna", "stella", "lago", "mare"}) gruppi[parola[0]].push_back(parola);
    // Percorre i gruppi in ordine alfabetico.
    for (const auto& [iniziale, parole] : gruppi) {
        // Scrive l’iniziale.
        std::cout << iniziale << ":";
        // Scrive le parole del gruppo.
        for (const auto& parola : parole) std::cout << " " << parola;
        // Va a capo.
        std::cout << "\n";
    }
}
```
```uscita
l: luna lago
m: mare
s: sole stella
```
