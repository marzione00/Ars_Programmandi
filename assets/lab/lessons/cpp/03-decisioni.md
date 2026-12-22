---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi con if, else e switch.
---
`if` esegue un blocco soltanto se la condizione fra parentesi è vera; `else` indica che cosa fare nel caso contrario. Il blocco è delimitato dalle parentesi graffe, mentre il rientro serve soltanto a chi legge.

```esempio
#include <iostream>

int main() {
    int voto = 0;
    std::cin >> voto;
    if (voto >= 18) {
        std::cout << "Esame superato\n";
    } else {
        std::cout << "Esame da ripetere\n";
    }
    return 0;
}
```
```ingresso
17
```
```uscita
Esame da ripetere
```

I confronti sono `==`, `!=`, `<`, `<=`, `>`, `>=`. Le condizioni si combinano con `&&` (entrambe vere), `||` (almeno una vera) e `!` (contrario).

## Più casi in ordine

```esempio
#include <iostream>

int main() {
    double temperatura = 12;
    if (temperatura < 0) {
        std::cout << "gelo\n";
    } else if (temperatura < 15) {
        std::cout << "freddo\n";
    } else if (temperatura < 25) {
        std::cout << "mite\n";
    } else {
        std::cout << "caldo\n";
    }
    return 0;
}
```
```uscita
freddo
```

Le condizioni vengono esaminate dall’alto e la prima vera esclude tutte le successive.

## Un errore frequente

Scrivere `=` al posto di `==` è permesso dal linguaggio, perché l’assegnazione è un’espressione con un valore. Il compilatore lo segnala con un avviso:

```esempio avviso
#include <iostream>

int main() {
    int x = 3;
    if (x = 5) {
        std::cout << "x vale " << x << "\n";
    }
    return 0;
}
```
```uscita
x vale 5
```

La condizione ha cambiato `x` ed è risultata vera, dato che ogni numero diverso da zero vale `true`. Gli avvisi del compilatore vanno letti anche quando il programma funziona.

## Scegliere fra valori precisi

`switch` confronta un intero o un carattere con un elenco di valori. Ogni caso termina con `break`: se manca, l’esecuzione prosegue nel caso successivo.

```esempio
#include <iostream>

int main() {
    char operazione = '*';
    double a = 6, b = 4;
    switch (operazione) {
        case '+': std::cout << a + b << "\n"; break;
        case '-': std::cout << a - b << "\n"; break;
        case '*': std::cout << a * b << "\n"; break;
        default: std::cout << "operazione sconosciuta\n";
    }
    return 0;
}
```
```uscita
24
```

## Esercizio: Anno bisestile {#bisestile}
Leggi un anno e stampa `bisestile` oppure `comune`. Un anno è bisestile se è divisibile per 4; gli anni divisibili per 100 lo sono soltanto se divisibili anche per 400.

```inizio
#include <iostream>

int main() {
    int anno = 0;
    std::cin >> anno;

    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int anno = 0;
    std::cin >> anno;
    if (anno % 400 == 0 || (anno % 4 == 0 && anno % 100 != 0)) {
        std::cout << "bisestile\n";
    } else {
        std::cout << "comune\n";
    }
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int anno = 0;
    std::cin >> anno;
    if (anno % 4 == 0) {
        std::cout << "bisestile\n";
    } else {
        std::cout << "comune\n";
    }
    return 0;
}
```
```prova ingresso="2024\n"
bisestile
```
```prova ingresso="2023\n"
comune
```
```prova nome="Un anno divisibile per 100 e non per 400." ingresso="1900\n"
comune
```
```prova nome="Un anno divisibile per 400." ingresso="2000\n"
bisestile
```
```suggerimento
`anno % 4 == 0` è vero quando l’anno è divisibile per 4.
```
```suggerimento
Unisci le condizioni con `&&` e `||`, e usa le parentesi per rendere evidente l’ordine.
```

## Esercizio: Il più grande di tre {#massimo}
Leggi tre numeri interi e stampa il più grande. Non usare `std::max`.

```inizio
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;

    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    int grande = a;
    if (b > grande) grande = b;
    if (c > grande) grande = c;
    std::cout << grande << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    if (a > b && a > c) std::cout << a << "\n";
    else if (b > a && b > c) std::cout << b << "\n";
    else if (c > a && c > b) std::cout << c << "\n";
    return 0;
}
```
```prova ingresso="4 9 2\n"
9
```
```prova nome="Il più grande è il primo." ingresso="12 3 7\n"
12
```
```prova nome="Due valori uguali." ingresso="5 5 1\n"
5
```
```prova nome="Numeri negativi." ingresso="-8 -3 -5\n"
-3
```
```regola vieta="\bstd\s*::\s*(?:ranges\s*::\s*)?max|\bmax_element\b|^(?![\s\S]*\bint\s+max\s*\()[\s\S]*(?<![\w:.])max\s*\("
L’esercizio chiede di confrontare i valori con if, senza le funzioni della libreria.
```
```suggerimento
Tieni in una variabile il più grande visto finora, partendo dal primo numero.
```
