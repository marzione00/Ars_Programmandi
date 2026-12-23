---
titolo: Struttura di un programma
obiettivo: Compilare, eseguire e scrivere sullo schermo.
---
Il C++ è un linguaggio compilato. Il compilatore legge l’intero programma, lo controlla e lo traduce in istruzioni per il processore; l’esecuzione comincia soltanto se la traduzione è riuscita. Gli errori di scrittura emergono quindi prima che il programma parta.

```esempio
// Il primo programma: scrive un saluto e il risultato di una somma.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // std::cout è lo schermo e << vi manda ciò che segue; \n manda a capo.
    std::cout << "Benvenuti nel laboratorio\n";
    // Un calcolo senza virgolette: si scrive il risultato.
    std::cout << 7 + 5 << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Benvenuti nel laboratorio
12
```

Ogni parte ha un compito preciso.

| Parte | Compito |
|---|---|
| `#include <iostream>` | rende disponibili le funzioni di ingresso e uscita |
| `int main()` | funzione da cui comincia il programma |
| `{` e `}` | delimitano il gruppo di istruzioni che appartengono a `main` |
| `std::cout <<` | invia allo schermo ciò che segue |
| `;` | termina ogni istruzione |
| `return 0;` | comunica al sistema che il programma è terminato senza errori |

Il prefisso `std::` indica che `cout` appartiene alla libreria standard. Molti testi scrivono `using namespace std;` dopo le inclusioni e omettono il prefisso: entrambe le forme sono corrette, e la prima evita conflitti fra i nomi della libreria e quelli del programma.

## Andare a capo e comporre una riga

`\n` è il carattere che termina la riga. Il simbolo `<<` si può ripetere per scrivere più valori uno dopo l’altro, senza spazi aggiunti.

```esempio
// Scrive tre calcoli e mostra che la divisione fra interi perde i decimali.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le parti separate da << finiscono sulla stessa riga
    std::cout << "7 + 5 = " << 7 + 5 << "\n";
    // Fra due numeri interi la divisione dà un intero: 3.
    std::cout << "7 / 2 = " << 7 / 2 << "\n";
    // Se uno dei due ha la virgola il risultato è 3.5.
    std::cout << "7.0 / 2 = " << 7.0 / 2 << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
7 + 5 = 12
7 / 2 = 3
7.0 / 2 = 3.5
```

Il secondo risultato merita attenzione: la divisione fra due numeri interi dà un numero intero e scarta la parte decimale. Basta che uno dei due numeri abbia la virgola perché il calcolo avvenga con i decimali.

## Leggere un errore di compilazione

Togli un punto e virgola dal primo esempio ed esegui. Il messaggio indica il file, la riga e la colonna in cui il compilatore ha trovato qualcosa di inatteso; per un punto e virgola mancante la freccia indica la fine dell’istruzione che non lo ha.

## Esercizio: Due righe {#due_righe}
Scrivi un programma che stampa `Risultato:` nella prima riga e il prodotto di 123 e 45, calcolato dal programma, nella seconda.

```inizio
#include <iostream>

int main() {
    // Scrivi qui le istruzioni
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    std::cout << "Risultato:\n";
    std::cout << 123 * 45 << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    std::cout << "Risultato:";
    std::cout << 123 * 45 << "\n";
    return 0;
}
```
```prova
Risultato:
5535
```
```regola vieta="5535" ovunque=si
Il prodotto deve essere calcolato dal programma: scrivi l’operazione, non il risultato già pronto.
```
```suggerimento
Per andare a capo aggiungi `\n` alla fine del testo, prima delle virgolette di chiusura.
```

## Esercizio: Ore e minuti {#minuti}
Un film dura 137 minuti. Stampa `2 ore e 17 minuti`, calcolando le ore con la divisione intera e i minuti con il resto, che si scrive `%`.

```inizio
#include <iostream>

int main() {
    std::cout << 137 / 60;
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    std::cout << 137 / 60 << " ore e " << 137 % 60 << " minuti\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    std::cout << 137 / 60 << "ore e" << 137 % 60 << "minuti\n";
    return 0;
}
```
```prova
2 ore e 17 minuti
```
```regola vieta="\b17\b" ovunque=si
I minuti devono essere calcolati dal programma: scrivi l’operazione, non il risultato già pronto.
```
```regola richiede="%"
I minuti rimanenti sono il resto della divisione per 60, che si calcola con l’operatore %.
```
```suggerimento
Gli spazi non vengono aggiunti da soli: scrivili dentro le virgolette, come in `" ore e "`.
```
