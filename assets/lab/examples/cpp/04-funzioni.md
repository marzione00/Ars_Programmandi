---
titolo: Funzioni
obiettivo: Argomenti, riferimenti, modelli generici e ricorsione.
---

## Copia e riferimento {#riferimento}
Con `&` la funzione lavora sulla variabile di chi chiama; senza, su una copia.

```esempio
// Mostra la differenza fra dare a una funzione una copia del valore e darle la variabile stessa.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// n è una copia: le modifiche restano dentro la funzione. void significa che non restituisce niente.
void copia(int n) { n += 99; std::cout << "dentro " << n << "\n"; }
// int& è un riferimento: n è un altro nome della variabile di chi chiama.
void originale(int& n) { n += 99; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due variabili con lo stesso valore.
    int a = 1, b = 1;
    // La funzione lavora sulla copia: a resta 1.
    copia(a);
    // La funzione lavora sull’originale: b diventa 100.
    originale(b);
    // Scrive i due valori.
    std::cout << "fuori " << a << " e " << b << "\n";
}
```
```uscita
dentro 100
fuori 1 e 100
```

## Riferimenti costanti {#const}
Un `vector` si passa per riferimento costante: nessuna copia e nessuna modifica possibile.

```esempio
// Calcola una media ricevendo l’elenco senza copiarlo e promettendo di non modificarlo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// const vieta le modifiche, & evita la copia.
double media(const std::vector<double>& v) {
    // La somma parte da zero.
    double somma = 0;
    // Aggiunge ogni valore.
    for (double x : v) somma += x;
    // Se l’elenco è vuoto dà 0, altrimenti la somma divisa per quanti sono.
    return v.empty() ? 0 : somma / v.size();
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Chiama la funzione con tre misure scritte sul posto.
    std::cout << media({12.1, 11.8, 12.4}) << "\n";
}
```
```uscita
12.1
```

## Valori predefiniti {#predefiniti}
Gli argomenti mancanti prendono il valore scritto nella dichiarazione.

```esempio
// Calcola un prezzo finale. Sconto e imposta hanno un valore già pronto, che si può cambiare.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Se la chiamata non li indica, lo sconto vale 0 e l’imposta 22.
double prezzo_finale(double prezzo, double sconto = 0, double iva = 22) {
    // Toglie lo sconto e aggiunge l’imposta, scritti in percentuale.
    return prezzo * (1 - sconto / 100) * (1 + iva / 100);
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre chiamate: con il solo prezzo, con lo sconto, con sconto e imposta.
    std::cout << prezzo_finale(100) << " " << prezzo_finale(100, 20) << " " << prezzo_finale(100, 20, 10) << "\n";
}
```
```uscita
122 97.6 88
```

## Stesso nome, tipi diversi {#sovraccarico}
Il compilatore sceglie la versione adatta agli argomenti.

```esempio
// Tre funzioni con lo stesso nome: il compilatore sceglie quella adatta al tipo del dato.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Quella per gli interi.
std::string descrivi(int n) { return "intero " + std::to_string(n); }
// Quella per i testi.
std::string descrivi(const std::string& t) { return "testo di " + std::to_string(t.size()) + " caratteri"; }
// Quella per i valori vero e falso.
std::string descrivi(bool b) { return b ? "vero" : "falso"; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre chiamate con tre tipi diversi.
    std::cout << descrivi(7) << ", " << descrivi(std::string("ciao")) << ", " << descrivi(true) << "\n";
}
```
```uscita
intero 7, testo di 4 caratteri, vero
```

## Modelli generici {#template}
Il compilatore scrive una versione della funzione per ogni tipo usato.

```esempio
// Una sola funzione che trova il maggiore fra due valori di qualunque tipo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// template introduce un modello: T sta per un tipo da stabilire.
template <typename T>
// Confronta i due valori e restituisce il maggiore. Il tipo deve permettere il confronto con <.
T maggiore(T a, T b) { return b < a ? a : b; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il compilatore ne ricava tre versioni: per interi, per numeri con la virgola e per testi, confrontati in ordine alfabetico.
    std::cout << maggiore(3, 8) << " " << maggiore(2.5, 1.5) << " " << maggiore(std::string("mare"), std::string("monte")) << "\n";
}
```
```uscita
8 2.5 monte
```

## Restituire più valori {#coppia}
Una coppia si divide in due variabili con le parentesi quadre.

```esempio
// Restituisce insieme il valore più piccolo e il più grande di un elenco.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// pair<int, int> è una coppia di interi.
std::pair<int, int> estremi(const std::vector<int>& v) {
    // minmax_element() trova tutti e due con una sola passata.
    auto [minimo, massimo] = std::minmax_element(v.begin(), v.end());
    // L’asterisco prende i valori indicati; le graffe costruiscono la coppia.
    return {*minimo, *massimo};
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Separa la coppia in due variabili.
    auto [basso, alto] = estremi({18, 25, 21, 30});
    // Le scrive.
    std::cout << "da " << basso << " a " << alto << "\n";
}
```
```uscita
da 18 a 30
```

## Un risultato che può mancare {#optional}
`std::optional` obbliga a considerare il caso in cui non c’è risposta.

```esempio
// Cerca un valore in un elenco e, se manca, restituisce una risposta vuota.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge optional, un valore che può mancare.
#include <optional>

// optional<int> contiene un intero oppure niente.
std::optional<int> cerca(const std::vector<int>& v, int obiettivo) {
    // Passa tutte le posizioni.
    for (std::size_t i = 0; i < v.size(); ++i)
        // Se trova il valore restituisce la posizione.
        if (v[i] == obiettivo) return static_cast<int>(i);
    // nullopt significa «nessun risultato».
    return std::nullopt;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // L’elenco in cui cercare.
    std::vector<int> v{8, 3, 9};
    // Cerca due valori: il 9 c’è, il 5 no.
    for (int n : {9, 5}) {
        // La condizione è vera se la risposta contiene qualcosa; *posizione la legge.
        if (auto posizione = cerca(v, n)) std::cout << n << " in posizione " << *posizione << "\n";
        // Altrimenti dice che il valore manca.
        else std::cout << n << " non c'è\n";
    }
}
```
```uscita
9 in posizione 2
5 non c'è
```

## Funzioni senza nome {#lambda}
Una lambda cattura le variabili indicate fra parentesi quadre, per copia o per riferimento.

```esempio
// Usa due funzioni senza nome che vedono le variabili intorno a loro.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La soglia e un conto.
    int soglia = 20, contati = 0;
    // [soglia] ne fa una copia dentro la funzione, che risponde se n la supera.
    auto alta = [soglia](int n) { return n > soglia; };
    // Passa quattro numeri.
    for (int n : {18, 25, 21, 30})
        // Conta quelli sopra la soglia.
        if (alta(n)) ++contati;
    // [&contati] prende la variabile stessa: la funzione può modificarla.
    auto azzera = [&contati] { contati = 0; };
    // Scrive il conto.
    std::cout << contati << " ";
    // Chiama la seconda funzione, che lo azzera.
    azzera();
    // Lo scrive di nuovo.
    std::cout << contati << "\n";
}
```
```uscita
3 0
```

## Torre di Hanoi {#hanoi}
Per spostare n dischi se ne spostano n−1, poi il più grande, poi di nuovo gli n−1.

```esempio
// Risolve il gioco della torre di Hanoi: spostare una pila di dischi da un piolo a un altro, uno alla volta, senza mai mettere un disco su uno più piccolo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Riceve il numero di dischi e i tre pioli: partenza, arrivo, appoggio. Restituisce quante mosse servono.
int hanoi(int n, char da, char verso, char appoggio) {
    // Senza dischi non c’è niente da fare.
    if (n == 0) return 0;
    // Sposta tutti i dischi tranne il più grande sull’appoggio, chiamando sé stessa.
    int prima = hanoi(n - 1, da, appoggio, verso);
    // Sposta il disco più grande e lo scrive.
    std::cout << n << ":" << da << verso << " ";
    // Riporta gli altri sopra di lui e somma le mosse.
    return prima + 1 + hanoi(n - 1, appoggio, verso, da);
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Risolve il gioco con tre dischi.
    int mosse = hanoi(3, 'A', 'C', 'B');
    // Scrive il totale.
    std::cout << "\n" << mosse << " mosse\n";
}
```
```uscita
1:AC 2:AB 1:CB 3:AC 1:BA 2:BC 1:AC 
7 mosse
```
