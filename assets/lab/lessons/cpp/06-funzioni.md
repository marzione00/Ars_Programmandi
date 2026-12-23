---
titolo: Funzioni e riferimenti
obiettivo: Suddividere un programma e passare dati per valore o per riferimento.
---
Una funzione ha un tipo di ritorno, un nome e un elenco di parametri, ciascuno con il proprio tipo. `return` consegna il risultato e termina la funzione.

```esempio
// Definisce due funzioni e le usa: una restituisce un valore, l’altra scrive soltanto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il tipo prima del nome è quello del risultato, quello fra parentesi è del parametro.
double area_cerchio(double raggio) {
    // return consegna il risultato a chi ha chiamato la funzione.
    return 3.14159 * raggio * raggio;
}

// void significa che la funzione non restituisce nulla.
void saluta(int volte) {
    // Ripete la parola quante volte è stato chiesto.
    for (int i = 0; i < volte; i++) std::cout << "ciao ";
    // Va a capo.
    std::cout << "\n";
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Chiama la funzione con raggio 1.
    std::cout << area_cerchio(1) << "\n";
    // La stessa funzione con un altro valore.
    std::cout << area_cerchio(2) << "\n";
    // Chiama la seconda funzione.
    saluta(3);
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
3.14159
12.5664
ciao ciao ciao 
```

`void` indica che la funzione compie un’azione e non restituisce un valore. Una funzione deve essere dichiarata prima del punto in cui viene usata.

## Per valore e per riferimento

Di norma la funzione riceve una copia dell’argomento: modificarla non ha effetto sulla variabile di partenza. Il simbolo `&` dopo il tipo crea invece un riferimento, cioè un altro nome per la stessa variabile.

```esempio avviso
// Mostra la differenza fra ricevere una copia e ricevere la variabile vera.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Riceve una copia: azzerarla non cambia l’originale.
void azzera_copia(int x) { x = 0; }
// Il segno & fa di x un altro nome della variabile originale.
void azzera(int& x) { x = 0; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due variabili uguali.
    int a = 7, b = 7;
    // a non cambia.
    azzera_copia(a);
    // b diventa zero.
    azzera(b);
    // Scrive 7 e 0.
    std::cout << a << " " << b << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
7 0
```

La prima funzione non ha alcun effetto, e il compilatore lo segnala con un avviso: il parametro riceve un valore che nessuno legge.

## Riferimenti costanti

Copiare un vettore di un milione di elementi richiede tempo. `const std::vector<double>&` evita la copia e garantisce che la funzione non modifichi il contenuto: è la forma consueta per i parametri di grandi dimensioni.

```esempio
// Una funzione che calcola la media di un elenco senza copiarlo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// const promette di non modificare l’elenco, & evita di copiarlo.
double media(const std::vector<double>& v) {
    // La somma parte da zero.
    double somma = 0;
    // Aggiunge ogni elemento.
    for (double x : v) somma += x;
    // Divide per il numero degli elementi.
    return somma / v.size();
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // L’elenco si può scrivere direttamente nella chiamata.
    std::cout << media({2.0, 4.0, 9.0}) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
5
```

## Funzioni con lo stesso nome

Due funzioni possono avere lo stesso nome se i parametri sono diversi: il compilatore sceglie in base agli argomenti.

```esempio
// Due funzioni con lo stesso nome e parametri di tipo diverso.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// La versione per i numeri.
int doppio(int n) { return 2 * n; }
// La versione per i testi: il segno + li unisce.
std::string doppio(const std::string& s) { return s + s; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il compilatore sceglie la versione guardando il tipo dell’argomento.
    std::cout << doppio(21) << " " << doppio("bis") << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
42 bisbis
```

## Esercizio: Numeri primi {#primo}
Scrivi la funzione `bool primo(int n)`, vera se `n` è un numero primo. Un numero primo è maggiore di 1 e ha come divisori soltanto 1 e se stesso. La funzione `main` già presente serve a provare; la verifica usa la tua funzione con altri numeri.

```inizio
#include <iostream>

bool primo(int n) {
    return false;
}

int main() {
    for (int n = 0; n <= 20; n++) {
        if (primo(n)) std::cout << n << " ";
    }
    std::cout << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

bool primo(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    for (int n = 0; n <= 20; n++) {
        if (primo(n)) std::cout << n << " ";
    }
    std::cout << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

bool primo(int n) {
    for (int d = 2; d < n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

bool primo(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d < n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() { return 0; }
```
```verifica nome="I numeri primi fino a 30" uscita="2 3 5 7 11 13 17 19 23 29 "
#include <iostream>
int main() {
    for (int n = 2; n <= 30; n++) if (primo(n)) std::cout << n << " ";
    return 0;
}
```
```verifica nome="0 e 1 non sono primi" uscita="0 0"
#include <iostream>
int main() {
    std::cout << primo(0) << " " << primo(1) << "\n";
    return 0;
}
```
```verifica nome="Il quadrato di un primo: 49, 121, 169" uscita="0 0 0"
#include <iostream>
int main() {
    std::cout << primo(49) << " " << primo(121) << " " << primo(169) << "\n";
    return 0;
}
```
```verifica nome="Numeri più grandi: 97, 7919, 7917" uscita="1 1 0"
#include <iostream>
int main() {
    std::cout << primo(97) << " " << primo(7919) << " " << primo(7917) << "\n";
    return 0;
}
```
```suggerimento
Tratta prima i numeri minori di 2, poi cerca un divisore.
```
```suggerimento
Se trovi un divisore puoi terminare subito con `return false;`. `return true;` va dopo il ciclo.
```

## Esercizio: Scambiare due valori {#scambia}
Scrivi la funzione `scambia`, che riceve due variabili intere e ne scambia i valori. Non usare `std::swap`.

```inizio
#include <iostream>

void scambia(int a, int b) {
}

int main() {
    int x = 1, y = 2;
    scambia(x, y);
    std::cout << x << " " << y << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

void scambia(int& a, int& b) {
    int copia = a;
    a = b;
    b = copia;
}

int main() {
    int x = 1, y = 2;
    scambia(x, y);
    std::cout << x << " " << y << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

void scambia(int a, int b) {
    int copia = a;
    a = b;
    b = copia;
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

void scambia(int& a, int& b) {
    a = b;
    b = a;
}

int main() { return 0; }
```
```verifica nome="Scambio di 10 e 25" uscita="25 10"
#include <iostream>
int main() {
    int p = 10, q = 25;
    scambia(p, q);
    std::cout << p << " " << q << "\n";
    return 0;
}
```
```regola vieta="\bstd\s*::\s*swap|^(?![\s\S]*\bvoid\s+swap\s*\()[\s\S]*(?<![\w:.])swap\s*\("
Scrivi lo scambio con una variabile di appoggio, senza std::swap.
```
```suggerimento
La funzione deve lavorare sulle variabili originali: serve `&` dopo il tipo dei parametri.
```
```suggerimento
Prima di sovrascrivere `a` occorre conservarne il valore.
```
