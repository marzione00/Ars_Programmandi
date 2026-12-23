---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi con if, else e switch.
---
`if` esegue un blocco soltanto se la condizione fra parentesi è vera; `else` indica che cosa fare nel caso contrario. Il blocco è delimitato dalle parentesi graffe, mentre il rientro serve soltanto a chi legge.

```esempio
// Legge un voto e dice se l’esame è superato.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La variabile che riceverà il voto.
    int voto = 0;
    // Legge il voto dalla tastiera.
    std::cin >> voto;
    // La condizione sta fra parentesi tonde.
    if (voto >= 18) {
        // Il primo blocco si esegue se la condizione è vera.
        std::cout << "Esame superato\n";
    } else {
        // Il blocco di else si esegue se è falsa.
        std::cout << "Esame da ripetere\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Descrive una temperatura con una parola, scegliendo fra quattro casi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La temperatura da descrivere.
    double temperatura = 12;
    // Il primo caso: sotto zero.
    if (temperatura < 0) {
        // Si scrive soltanto se il primo caso è vero.
        std::cout << "gelo\n";
    // «Altrimenti, se»: si controlla quando il primo è falso.
    } else if (temperatura < 15) {
        // Il secondo caso.
        std::cout << "freddo\n";
    // Il terzo controllo.
    } else if (temperatura < 25) {
        // Il terzo caso.
        std::cout << "mite\n";
    } else {
        // Nessuna delle condizioni era vera.
        std::cout << "caldo\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Mostra un errore di battitura: un solo segno di uguale dentro la condizione.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il valore di partenza.
    int x = 3;
    // Un = assegna: x diventa 5, e un numero diverso da zero conta come vero. Il confronto si scrive ==.
    if (x = 5) {
        // Si arriva sempre qui, e x non vale più 3.
        std::cout << "x vale " << x << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Una piccola calcolatrice che sceglie l’operazione con switch.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il segno dell’operazione.
    char operazione = '*';
    // I due numeri.
    double a = 6, b = 4;
    // switch confronta il valore con ogni caso.
    switch (operazione) {
        // Il caso della somma; break esce dallo switch.
        case '+': std::cout << a + b << "\n"; break;
        // Il caso della differenza.
        case '-': std::cout << a - b << "\n"; break;
        // Il caso del prodotto: è quello scelto.
        case '*': std::cout << a * b << "\n"; break;
        // default raccoglie tutti gli altri valori.
        default: std::cout << "operazione sconosciuta\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
