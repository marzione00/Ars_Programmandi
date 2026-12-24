---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici scritti per intero.
---

## Ricerca binaria {#binaria}
Ogni confronto elimina metà dei valori rimasti. `basso + (alto - basso) / 2` evita che la somma superi il massimo di un intero.

```esempio
// Cerca un numero fra un milione di numeri ordinati, dimezzando a ogni passo la parte da guardare.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Riceve l’elenco, il valore cercato e un contatore che può modificare.
int cerca(const std::vector<int>& v, int obiettivo, int& passi) {
    // La zona da esaminare va dalla prima all’ultima posizione.
    int basso = 0, alto = static_cast<int>(v.size()) - 1;
    // Continua finché la zona non è vuota.
    while (basso <= alto) {
        // Conta un passo.
        ++passi;
        // Trova la posizione a metà; scritta così la somma non può superare il massimo degli interi.
        int centro = basso + (alto - basso) / 2;
        // Trovato: restituisce la posizione.
        if (v[centro] == obiettivo) return centro;
        // Se l’elemento è più piccolo, cerca nella metà destra.
        if (v[centro] < obiettivo) basso = centro + 1;
        // Altrimenti nella metà sinistra.
        else alto = centro - 1;
    }
    // Il valore non c’è.
    return -1;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prepara un milione di posti.
    std::vector<int> pari(1000000);
    // Li riempie con i numeri pari, già in ordine.
    for (std::size_t i = 0; i < pari.size(); ++i) pari[i] = 2 * static_cast<int>(i);
    // Il contatore parte da zero.
    int passi = 0;
    // Bastano una ventina di passi.
    std::cout << cerca(pari, 777778, passi) << " in " << passi << " passi\n";
}
```
```uscita
388889 in 20 passi
```

## Ordinamento per selezione {#selezione}
A ogni giro il più piccolo dei rimasti va al proprio posto.

```esempio
// Mette in ordine un elenco: ogni volta cerca il più piccolo fra i rimasti e lo porta davanti.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I numeri da ordinare.
    std::vector<int> v{29, 10, 14, 37, 13};
    // i è il posto da riempire, a partire dal primo.
    for (std::size_t i = 0; i + 1 < v.size(); ++i) {
        // Suppone che il più piccolo sia quello che si trova lì.
        std::size_t minimo = i;
        // Guarda tutti quelli che seguono.
        for (std::size_t j = i + 1; j < v.size(); ++j)
            // Se ne trova uno più piccolo ne ricorda la posizione.
            if (v[j] < v[minimo]) minimo = j;
        // swap() scambia i due valori.
        std::swap(v[i], v[minimo]);
        // Scrive l’elenco dopo ogni passaggio.
        for (int n : v) std::cout << n << " ";
        // Va a capo.
        std::cout << "\n";
    }
}
```
```uscita
10 29 14 37 13 
10 13 14 37 29 
10 13 14 37 29 
10 13 14 29 37 
```

## Quicksort {#quicksort}
La partizione porta a sinistra del perno i valori minori, poi le due parti si ordinano allo stesso modo.

```esempio
// Mette in ordine un elenco scegliendo un valore, il perno, e separando i più piccoli dai più grandi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Riceve l’elenco e la parte da ordinare, dalla posizione da alla posizione a.
void quicksort(std::vector<int>& v, int da, int a) {
    // Una parte con meno di due elementi è già in ordine.
    if (da >= a) return;
    // Il perno è l’ultimo valore; confine segna dove finiscono i più piccoli.
    int perno = v[a], confine = da;
    // Passa gli altri valori.
    for (int i = da; i < a; ++i)
        // Quelli più piccoli del perno li sposta prima del confine.
        if (v[i] < perno) std::swap(v[i], v[confine++]);
    // Mette il perno al suo posto definitivo.
    std::swap(v[confine], v[a]);
    // Ordina la parte sinistra allo stesso modo.
    quicksort(v, da, confine - 1);
    // Ordina la parte destra.
    quicksort(v, confine + 1, a);
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I numeri da ordinare.
    std::vector<int> v{33, 4, 15, 8, 42, 8, 1};
    // Chiede di ordinare tutto l’elenco.
    quicksort(v, 0, static_cast<int>(v.size()) - 1);
    // Lo scrive.
    for (int n : v) std::cout << n << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
1 4 8 8 15 33 42 
```

## Massimo comun divisore {#mcd}
L’algoritmo di Euclide, controllato con la funzione della libreria.

```esempio
// Trova il massimo comun divisore di due numeri con il metodo di Euclide.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i calcoli su intere sequenze, come la somma.
#include <numeric>

// Riceve i due numeri.
int mcd(int a, int b) {
    // Continua finché il secondo è diverso da zero.
    while (b != 0) {
        // Calcola il resto della divisione.
        int resto = a % b;
        // Il primo numero diventa il secondo.
        a = b;
        // Il secondo diventa il resto.
        b = resto;
    }
    // Quando il resto è zero, il primo è il risultato.
    return a;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Confronta il risultato con gcd(), la funzione già pronta.
    std::cout << mcd(1071, 462) << " " << std::gcd(1071, 462) << "\n";
}
```
```uscita
21 21
```

## Crivello di Eratostene {#crivello}
Un vettore di veri e falsi per ogni numero; i multipli dei primi si cancellano.

```esempio
// Conta i numeri primi fino a centomila cancellando i multipli di ogni primo trovato.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il limite; const dice che non cambierà.
    const int limite = 100000;
    // Un vero o falso per ogni numero: all’inizio tutti sono candidati.
    std::vector<bool> primo(limite + 1, true);
    // Lo 0 e l’1 non sono primi.
    primo[0] = primo[1] = false;
    // Prova i numeri fino alla radice quadrata del limite.
    for (int n = 2; n * n <= limite; ++n)
        // Se n non è stato cancellato, è primo.
        if (primo[n])
            // Cancella i suoi multipli, a partire da n per n.
            for (int m = n * n; m <= limite; m += n) primo[m] = false;
    // count() conta quanti sono rimasti veri.
    std::cout << std::count(primo.begin(), primo.end(), true) << " numeri primi fino a " << limite << "\n";
}
```
```uscita
9592 numeri primi fino a 100000
```

## Parentesi equilibrate {#parentesi}
Una pila ricorda le parentesi aperte nell’ordine giusto.

```esempio
// Controlla che in un testo ogni parentesi aperta venga chiusa, e nell’ordine giusto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge la pila.
#include <stack>

// Riceve il testo e risponde vero o falso.
bool equilibrate(const std::string& testo) {
    // Una pila con le parentesi ancora aperte.
    std::stack<char> aperte;
    // Guarda un carattere alla volta.
    for (char c : testo) {
        // Una parentesi che si apre va in cima alla pila.
        if (c == '(' || c == '[' || c == '{') aperte.push(c);
        // Una che si chiude va controllata.
        else if (c == ')' || c == ']' || c == '}') {
            // Trova l’apertura che le corrisponde.
            char attesa = c == ')' ? '(' : c == ']' ? '[' : '{';
            // Se l’ultima aperta è un’altra, o non ce n’è nessuna, il testo è sbagliato.
            if (aperte.empty() || aperte.top() != attesa) return false;
            // Corrisponde: la toglie dalla pila.
            aperte.pop();
        }
    }
    // Alla fine non deve restare niente di aperto.
    return aperte.empty();
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un testo corretto e uno sbagliato.
    std::cout << std::boolalpha << equilibrate("f(a[2], {x})") << " " << equilibrate("f(a[2)]") << "\n";
}
```
```uscita
true false
```

## Labirinto {#labirinto}
La visita in ampiezza trova il percorso più breve; la coda contiene le caselle da esaminare.

```esempio
// Trova la via più breve per uscire da un labirinto, esplorando prima le caselle vicine e poi quelle lontane.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge le code.
#include <queue>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La mappa: S è la partenza, E l’uscita, # un muro.
    std::vector<std::string> mappa{"S.#.", "..#.", "#...", "#.#E"};
    // Per ogni casella la distanza dalla partenza; −1 significa «mai vista».
    std::vector<std::vector<int>> distanza(4, std::vector<int>(4, -1));
    // La coda delle caselle da esplorare, ciascuna con riga e colonna.
    std::queue<std::pair<int, int>> coda;
    // Comincia dalla partenza.
    coda.push({0, 0});
    // Che dista zero.
    distanza[0][0] = 0;
    // Finché ci sono caselle da esplorare.
    while (!coda.empty()) {
        // Guarda la prima della coda.
        auto [r, c] = coda.front();
        // La toglie.
        coda.pop();
        // Se è l’uscita scrive la distanza.
        if (mappa[r][c] == 'E') std::cout << "uscita in " << distanza[r][c] << " passi\n";
        // Prova le quattro direzioni: giù, su, destra, sinistra.
        for (auto [dr, dc] : {std::pair{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
            // Calcola la casella vicina.
            int nr = r + dr, nc = c + dc;
            // continue salta le caselle fuori dalla mappa, i muri e quelle già viste.
            if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || mappa[nr][nc] == '#' || distanza[nr][nc] >= 0) continue;
            // La vicina dista un passo in più.
            distanza[nr][nc] = distanza[r][c] + 1;
            // La mette in coda.
            coda.push({nr, nc});
        }
    }
}
```
```uscita
uscita in 6 passi
```

## Zaino {#zaino}
Programmazione dinamica: per ogni capacità si conserva il valore migliore trovato finora.

```esempio
// Sceglie quali oggetti mettere in uno zaino da 7 chili per portare il valore più alto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Ogni oggetto ha un peso e un valore.
struct Oggetto { int peso, valore; };

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Gli oggetti a disposizione.
    std::vector<Oggetto> oggetti{{1, 1}, {3, 4}, {4, 5}, {5, 7}};
    // migliore[c] è il valore più alto che si può portare con c chili; parte da zero.
    std::vector<int> migliore(8, 0);
    // Considera un oggetto alla volta.
    for (auto [peso, valore] : oggetti)
        // Percorre le capacità dalla più grande, così ogni oggetto si usa una volta sola.
        for (int capacita = 7; capacita >= peso; --capacita)
            // Sceglie se è meglio lasciarlo o prenderlo, sommando il suo valore a quello dello spazio rimasto.
            migliore[capacita] = std::max(migliore[capacita], migliore[capacita - peso] + valore);
    // Scrive il risultato per 7 chili.
    std::cout << "valore massimo con 7 kg: " << migliore[7] << "\n";
}
```
```uscita
valore massimo con 7 kg: 9
```

## Otto regine {#regine}
Si prova una riga alla volta e si torna indietro quando nessuna colonna è libera.

```esempio
// Conta in quanti modi si possono mettere otto regine su una scacchiera senza che si minaccino.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge le funzioni matematiche, come la radice quadrata.
#include <cmath>

// riga è quella da riempire; colonne ricorda dove stanno le regine già messe.
int regine(int n, int riga, std::vector<int>& colonne) {
    // Tutte le righe sono piene: ha trovato una soluzione.
    if (riga == n) return 1;
    // Il conto delle soluzioni.
    int trovate = 0;
    // Prova ogni colonna.
    for (int c = 0; c < n; ++c) {
        // Suppone che la casella sia libera.
        bool libera = true;
        // Controlla le regine delle righe precedenti.
        for (int r = 0; r < riga; ++r)
            // La casella è minacciata se la colonna è la stessa o la diagonale è la stessa.
            if (colonne[r] == c || std::abs(colonne[r] - c) == riga - r) libera = false;
        // Se è minacciata passa alla colonna seguente.
        if (!libera) continue;
        // Mette la regina.
        colonne[riga] = c;
        // Riempie le righe successive e somma le soluzioni trovate.
        trovate += regine(n, riga + 1, colonne);
    }
    // Restituisce il totale.
    return trovate;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Otto posti, uno per riga.
    std::vector<int> colonne(8);
    // Comincia dalla prima riga.
    std::cout << regine(8, 0, colonne) << " soluzioni\n";
}
```
```uscita
92 soluzioni
```

## Radice quadrata per bisezione {#bisezione}
L’intervallo che contiene la soluzione si dimezza finché è abbastanza piccolo.

```esempio
// Calcola la radice quadrata di 2 dimezzando più volte l’intervallo che la contiene.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La radice sta fra 1 e 2.
    double basso = 1, alto = 2;
    // Il conto dei passi.
    int passi = 0;
    // Continua finché l’intervallo è più largo di un decimiliardesimo.
    while (alto - basso > 1e-10) {
        // Prende il punto di mezzo.
        double centro = (basso + alto) / 2;
        // Se il suo quadrato è minore di 2 diventa il nuovo estremo basso, altrimenti quello alto.
        (centro * centro < 2 ? basso : alto) = centro;
        // Conta un passo.
        ++passi;
    }
    // Scrive il risultato con dieci cifre.
    std::cout << std::setprecision(10) << basso << " in " << passi << " passi\n";
}
```
```uscita
1.414213562 in 34 passi
```
