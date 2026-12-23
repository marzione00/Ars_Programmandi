---
titolo: Vettori e testi
obiettivo: Sequenze di valori e di caratteri con vector, array e string.
---

## Aggiungere e percorrere {#vector}
Un `vector` cresce quando serve; il ciclo per riferimento evita di copiare gli elementi.

```esempio
// Crea una lista della spesa, aggiunge una voce e la scrive.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector di testi, con due elementi. Fra i segni < > c’è il tipo degli elementi.
    std::vector<std::string> spesa{"pane", "latte"};
    // push_back() aggiunge in fondo.
    spesa.push_back("mele");
    // Percorre tutti gli elementi; const auto& li guarda senza copiarli.
    for (const auto& voce : spesa) std::cout << voce << "\n";
    // size() dice quanti sono.
    std::cout << spesa.size() << " voci\n";
}
```
```uscita
pane
latte
mele
3 voci
```

## Massimo e posizione {#massimo}
`max_element` restituisce un iteratore: la distanza dall’inizio è l’indice.

```esempio
// Trova la misura più grande e la sua posizione.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector di interi.
    std::vector<int> misure{18, 25, 21, 30, 27};
    // max_element() cerca fra l’inizio e la fine e indica dove si trova il più grande.
    auto massimo = std::max_element(misure.begin(), misure.end());
    // L’asterisco dà il valore indicato; la distanza dall’inizio è la posizione, contata da 0.
    std::cout << *massimo << " in posizione " << massimo - misure.begin() << "\n";
}
```
```uscita
30 in posizione 3
```

## Tabella {#matrice}
Un vettore di righe, ciascuna un vettore.

```esempio
// Scrive una tabella scambiando righe e colonne.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una tabella è un vector di righe, e ogni riga è un vector.
    std::vector<std::vector<int>> tabella{{1, 2, 3}, {4, 5, 6}};
    // Sceglie una colonna alla volta; size_t è il tipo usato per le posizioni.
    for (std::size_t c = 0; c < 3; ++c) {
        // Di ogni riga scrive l’elemento in quella colonna.
        for (const auto& riga : tabella) std::cout << riga[c] << " ";
        // Finita la colonna va a capo.
        std::cout << "\n";
    }
}
```
```uscita
1 4 
2 5 
3 6 
```

## Ordinare con un criterio {#ordinare}
La funzione passata a `sort` dice quale dei due viene prima.

```esempio
// Ordina alcune città dalla più popolosa alla meno popolosa.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// struct riunisce due dati in un tipo nuovo: il nome e gli abitanti, in migliaia.
struct Citta { std::string nome; int abitanti; };

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea tre città.
    std::vector<Citta> citta{{"Milano", 1371}, {"Roma", 2755}, {"Torino", 846}};
    // sort() ordina. L’ultimo argomento è una piccola funzione che dice quando a va messa prima di b.
    std::sort(citta.begin(), citta.end(), [](const Citta& a, const Citta& b) { return a.abitanti > b.abitanti; });
    // Separa ogni città nei suoi due dati e li scrive.
    for (const auto& [nome, abitanti] : citta) std::cout << nome << " " << abitanti << "\n";
}
```
```uscita
Roma 2755
Milano 1371
Torino 846
```

## Un array di dimensione fissa {#array}
La dimensione fa parte del tipo; `at` controlla l’indice e segnala l’errore.

```esempio
// Legge un array con una posizione giusta e con una sbagliata.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge array, un elenco di lunghezza fissa.
#include <array>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco di quattro interi: la lunghezza fa parte del tipo e non cambia.
    std::array<int, 4> v{4, 9, 1, 7};
    try {
        // at() controlla la posizione: la 2 esiste e contiene 1.
        std::cout << v.at(2) << "\n";
        // La posizione 9 non esiste: at() segnala un errore.
        std::cout << v.at(9) << "\n";
    // catch raccoglie quell’errore.
    } catch (const std::out_of_range&) {
        // Lo dice sullo schermo.
        std::cout << "indice fuori dall'array\n";
    }
}
```
```uscita
1
indice fuori dall'array
```

## Contare le vocali {#vocali}
`find` restituisce `npos` quando il carattere non compare.

```esempio
// Conta quante vocali contiene una frase.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La frase da esaminare.
    std::string testo = "La biblioteca apre alle nove";
    // Il conto parte da zero.
    int vocali = 0;
    // Prende un carattere alla volta.
    for (char c : testo)
        // find() cerca il carattere fra le vocali; npos vuol dire «non trovato».
        if (std::string("aeiouAEIOU").find(c) != std::string::npos) ++vocali;
    // Scrive il conteggio e la lunghezza della frase.
    std::cout << vocali << " vocali su " << testo.size() << " caratteri\n";
}
```
```uscita
12 vocali su 28 caratteri
```

## Palindromo {#palindromo}
Due indici partono dagli estremi e si incontrano al centro.

```esempio
// Controlla se una parola si legge uguale anche al contrario.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// La funzione riceve la parola senza copiarla e risponde vero o falso.
bool palindromo(const std::string& parola) {
    // i parte dall’inizio e avanza, j parte dalla fine e arretra, finché si incontrano.
    for (std::size_t i = 0, j = parola.size(); i < j; ++i)
        // Se due lettere simmetriche sono diverse la risposta è falso.
        if (parola[i] != parola[--j]) return false;
    // Tutte uguali: è un palindromo.
    return true;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova due parole.
    std::cout << std::boolalpha << palindromo("anilina") << " " << palindromo("lezione") << "\n";
}
```
```uscita
true false
```

## Dividere una riga {#dividere}
Un `stringstream` si legge come l’ingresso, con il separatore che si preferisce.

```esempio
// Divide una riga nei suoi campi, separati da punto e virgola.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge i flussi che leggono e scrivono dentro un testo.
#include <sstream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // stringstream permette di leggere un testo come se arrivasse dalla tastiera.
    std::stringstream riga("Ada;28;30");
    // Conterrà un campo alla volta.
    std::string campo;
    // getline() legge fino al prossimo punto e virgola; quando il testo finisce il ciclo si ferma.
    while (std::getline(riga, campo, ';')) std::cout << "[" << campo << "] ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
[Ada] [28] [30] 
```

## Testo e numeri {#conversioni}
`stoi` legge il numero all’inizio del testo e segnala un errore se non c’è.

```esempio
// Trasforma dei testi in numeri e riconosce quelli che non lo permettono.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova tre testi.
    for (std::string testo : {"42", "7 metri", "sette"}) {
        try {
            // stoi() legge il numero all’inizio del testo e ignora il resto.
            std::cout << std::stoi(testo) + 1 << "\n";
        // Se non trova nessuna cifra segnala un errore, raccolto qui.
        } catch (const std::invalid_argument&) {
            // Dice quale testo non è un numero.
            std::cout << "«" << testo << "» non è un numero\n";
        }
    }
    // to_string() fa la strada inversa: trasforma il numero in testo, che si può unire con +.
    std::cout << "totale " + std::to_string(50) << "\n";
}
```
```uscita
43
8
«sette» non è un numero
totale 50
```

## Quanto spazio è già pronto {#capacita}
La capacità cresce a salti: così le aggiunte che costringono a copiare tutto sono poche.

```esempio
// Mostra quando un vector riserva altro spazio mentre cresce.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector vuoto.
    std::vector<int> v;
    // Ricorda la capacità precedente.
    std::size_t precedente = 0;
    // Aggiunge cento elementi.
    for (int i = 0; i < 100; ++i) {
        // Aggiunge il numero in fondo.
        v.push_back(i);
        // capacity() dice quanti elementi entrano nello spazio già riservato: controlla se è cambiata.
        if (v.capacity() != precedente) {
            // Ricorda la nuova capacità.
            precedente = v.capacity();
            // La scrive: cresce raddoppiando, così gli elementi vengono spostati poche volte.
            std::cout << precedente << " ";
        }
    }
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
1 2 4 8 16 32 64 128 
```

## Togliere elementi {#togliere}
`std::erase_if` elimina tutti gli elementi che soddisfano una condizione.

```esempio
// Toglie da un elenco tutti i numeri negativi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector con tre numeri negativi.
    std::vector<int> v{3, -1, 4, -1, 5, -9};
    // erase_if() toglie gli elementi per cui la piccola funzione risponde vero.
    std::erase_if(v, [](int n) { return n < 0; });
    // Scrive quelli rimasti.
    for (int n : v) std::cout << n << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
3 4 5 
```
