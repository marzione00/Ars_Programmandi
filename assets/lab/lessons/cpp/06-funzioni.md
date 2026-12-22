---
titolo: Funzioni e riferimenti
obiettivo: Suddividere un programma e passare dati per valore o per riferimento.
---
Una funzione ha un tipo di ritorno, un nome e un elenco di parametri, ciascuno con il proprio tipo. `return` consegna il risultato e termina la funzione.

```esempio
#include <iostream>

double area_cerchio(double raggio) {
    return 3.14159 * raggio * raggio;
}

void saluta(int volte) {
    for (int i = 0; i < volte; i++) std::cout << "ciao ";
    std::cout << "\n";
}

int main() {
    std::cout << area_cerchio(1) << "\n";
    std::cout << area_cerchio(2) << "\n";
    saluta(3);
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
#include <iostream>

void azzera_copia(int x) { x = 0; }
void azzera(int& x) { x = 0; }

int main() {
    int a = 7, b = 7;
    azzera_copia(a);
    azzera(b);
    std::cout << a << " " << b << "\n";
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
#include <iostream>
#include <vector>

double media(const std::vector<double>& v) {
    double somma = 0;
    for (double x : v) somma += x;
    return somma / v.size();
}

int main() {
    std::cout << media({2.0, 4.0, 9.0}) << "\n";
    return 0;
}
```
```uscita
5
```

## Funzioni con lo stesso nome

Due funzioni possono avere lo stesso nome se i parametri sono diversi: il compilatore sceglie in base agli argomenti.

```esempio
#include <iostream>
#include <string>

int doppio(int n) { return 2 * n; }
std::string doppio(const std::string& s) { return s + s; }

int main() {
    std::cout << doppio(21) << " " << doppio("bis") << "\n";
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
