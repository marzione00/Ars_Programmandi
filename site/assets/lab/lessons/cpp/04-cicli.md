---
titolo: Ripetere
obiettivo: Usare for e while, accumulare un risultato.
---
Il ciclo `for` riunisce fra parentesi tre parti separate da punto e virgola: il valore iniziale, la condizione per continuare e l’aggiornamento da compiere dopo ogni giro.

```esempio
// Scrive i quadrati dei numeri da 1 a 5.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre parti: si comincia da 1, si continua finché i è al massimo 5, a ogni giro i aumenta di 1.
    for (int i = 1; i <= 5; i++) {
        // Si ripete a ogni giro.
        std::cout << i << " al quadrato fa " << i * i << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Somma i numeri da 1 a 100.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La somma parte da zero, prima del ciclo.
    int somma = 0;
    // Percorre i numeri da 1 a 100.
    for (int i = 1; i <= 100; i++) {
        // += aggiunge il numero alla somma.
        somma += i;
    }
    // Scrive il risultato una volta sola, dopo il ciclo.
    std::cout << somma << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Legge numeri finché ce ne sono e ne calcola la media.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero letto e la somma.
    double x = 0, somma = 0;
    // Il conto dei numeri.
    int quanti = 0;
    // La lettura è anche la condizione: diventa falsa quando i numeri finiscono.
    while (std::cin >> x) {
        // Aggiunge il numero alla somma.
        somma += x;
        // Conta un numero in più.
        quanti++;
    }
    // Scrive quanti erano e la loro media.
    std::cout << quanti << " valori, media " << somma / quanti << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Disegna un triangolo di asterischi con due cicli, uno dentro l’altro.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il ciclo esterno sceglie la riga.
    for (int riga = 1; riga <= 4; riga++) {
        // Quello interno scrive tanti asterischi quanto vale il numero della riga.
        for (int i = 0; i < riga; i++) std::cout << "*";
        // Alla fine di ogni riga va a capo.
        std::cout << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
