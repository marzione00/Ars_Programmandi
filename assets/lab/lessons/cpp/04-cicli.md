---
titolo: Ripetere
obiettivo: Usare for e while, accumulare un risultato.
---
Il ciclo `for` riunisce fra parentesi tre parti separate da punto e virgola: il valore iniziale, la condizione per continuare e l’aggiornamento da compiere dopo ogni giro.

```esempio
#include <iostream>

int main() {
    for (int i = 1; i <= 5; i++) {
        std::cout << i << " al quadrato fa " << i * i << "\n";
    }
    return 0;
}
```
```uscita
1 al quadrato fa 1
2 al quadrato fa 4
3 al quadrato fa 9
4 al quadrato fa 16
5 al quadrato fa 25
```

`i++` aumenta `i` di uno. La variabile dichiarata nel `for` esiste soltanto all’interno del ciclo.

## Accumulare

```esempio
#include <iostream>

int main() {
    int somma = 0;
    for (int i = 1; i <= 100; i++) {
        somma += i;
    }
    std::cout << somma << "\n";
    return 0;
}
```
```uscita
5050
```

`somma` è dichiarata prima del ciclo perché deve conservare il valore da un giro all’altro ed essere ancora disponibile alla fine.

## Ripetere finché serve

`while` controlla la condizione prima di ogni giro. `std::cin >> x` può fare da condizione: è vera finché la lettura riesce, quindi il ciclo termina con i dati.

```esempio
#include <iostream>

int main() {
    double x = 0, somma = 0;
    int quanti = 0;
    while (std::cin >> x) {
        somma += x;
        quanti++;
    }
    std::cout << quanti << " valori, media " << somma / quanti << "\n";
    return 0;
}
```
```ingresso
12.5 11.5
13 11
```
```uscita
4 valori, media 12
```

Quando provi questo programma nell’editor, il pulsante **Fine dell’ingresso** segnala che non ci sono altri valori, come la combinazione Ctrl+D in un terminale.

## Cicli uno dentro l’altro

Per ogni giro del ciclo esterno, quello interno si svolge per intero.

```esempio
#include <iostream>

int main() {
    for (int riga = 1; riga <= 4; riga++) {
        for (int i = 0; i < riga; i++) std::cout << "*";
        std::cout << "\n";
    }
    return 0;
}
```
```uscita
*
**
***
****
```

## Esercizio: Fattoriale {#fattoriale}
Leggi un numero intero `n` fra 0 e 20 e stampa il suo fattoriale, cioè il prodotto dei numeri da 1 a `n`. Il fattoriale di 0 è 1. Scegli con cura il tipo del risultato: il fattoriale di 20 ha 19 cifre.

```inizio
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int risultato = 1;

    std::cout << risultato << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    long long risultato = 1;
    for (int i = 2; i <= n; i++) {
        risultato *= i;
    }
    std::cout << risultato << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int risultato = 1;
    for (int i = 2; i <= n; i++) {
        risultato *= i;
    }
    std::cout << risultato << "\n";
    return 0;
}
```
```prova ingresso="5\n"
120
```
```prova nome="Il caso dello zero." ingresso="0\n"
1
```
```prova nome="Un risultato di 19 cifre." ingresso="20\n"
2432902008176640000
```
```suggerimento
Il risultato parte da 1 e a ogni giro viene moltiplicato per `i`.
```
```suggerimento
Un `int` arriva a circa due miliardi: per il risultato serve `long long`.
```

## Esercizio: Successione di Collatz {#collatz}
Dato un intero positivo, se è pari lo si divide per 2, se è dispari lo si moltiplica per 3 e si aggiunge 1; il procedimento si ripete finché si arriva a 1. Leggi il numero iniziale e stampa quanti passi servono. Partendo da 6 i passi sono 8.

```inizio
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int passi = 0;

    std::cout << passi << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int passi = 0;
    while (n != 1) {
        if (n % 2 == 0) {
            n = n / 2;
        } else {
            n = 3 * n + 1;
        }
        passi++;
    }
    std::cout << passi << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int passi = 1;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        passi++;
    }
    std::cout << passi << "\n";
    return 0;
}
```
```prova ingresso="6\n"
8
```
```prova ingresso="27\n"
111
```
```prova nome="Il numero di partenza è già 1." ingresso="1\n"
0
```
```regola richiede="\b(?:while|for)\b"
Serve un ciclo che continui finché il numero è diverso da 1.
```
```suggerimento
La condizione per continuare è che `n` sia diverso da 1.
```
