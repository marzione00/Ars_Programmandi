---
titolo: Decisioni e cicli
obiettivo: Scegliere, ripetere, fermarsi.
---

## Dal voto al giudizio {#giudizio}
Vale la prima condizione vera.

```esempio
// Trasforma un voto in un giudizio a parole.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Una funzione che riceve un numero e restituisce un testo.
std::string giudizio(double voto) {
    // Se il voto è almeno 9 restituisce ottimo e la funzione finisce qui.
    if (voto >= 9) return "ottimo";
    // Altrimenti, se è almeno 7.
    if (voto >= 7) return "buono";
    // Altrimenti, se è almeno 6.
    if (voto >= 6) return "sufficiente";
    // In tutti gli altri casi.
    return "da recuperare";
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prende uno alla volta i quattro voti e scrive il giudizio di ciascuno.
    for (double voto : {10.0, 7.5, 6.0, 4.0}) std::cout << voto << " " << giudizio(voto) << "\n";
}
```
```uscita
10 ottimo
7.5 buono
6 sufficiente
4 da recuperare
```

## Scegliere con switch {#switch}
Ogni caso termina con `break`, altrimenti l’esecuzione prosegue nel caso seguente.

```esempio
// Riconosce il tipo di giornata dal numero del giorno.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova tre numeri, uno alla volta.
    for (int giorno : {1, 6, 9}) {
        // switch confronta il numero con i casi elencati.
        switch (giorno) {
            // Il caso 6 non ha istruzioni proprie: prosegue nel successivo.
            case 6:
            // Vale quindi per 6 e per 7; break esce dallo switch.
            case 7: std::cout << "fine settimana\n"; break;
            // Cinque casi con la stessa risposta.
            case 1: case 2: case 3: case 4: case 5: std::cout << "giorno di lavoro\n"; break;
            // default vale per ogni altro numero.
            default: std::cout << "giorno inesistente\n";
        }
    }
}
```
```uscita
giorno di lavoro
fine settimana
giorno inesistente
```

## Tavola pitagorica {#tavola}
Il ciclo interno completa una riga per ogni giro di quello esterno.

```esempio
// Scrive la tavola pitagorica dei numeri da 1 a 5.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il ciclo esterno sceglie la riga: parte da 1, si ripete finché non supera 5, aumenta di 1 ogni volta.
    for (int riga = 1; riga <= 5; ++riga) {
        // Il ciclo interno passa le colonne e scrive ogni prodotto su quattro posti.
        for (int colonna = 1; colonna <= 5; ++colonna) std::cout << std::setw(4) << riga * colonna;
        // Finita la riga va a capo.
        std::cout << "\n";
    }
}
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Somma dei valori in ingresso {#somma}
La lettura vale falso quando l’ingresso finisce: il ciclo si ferma da sé.

```esempio
// Legge numeri finché ce ne sono e ne calcola la media.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // valore conterrà il numero appena letto, somma parte da zero.
    double valore, somma = 0;
    // Il conto dei numeri letti.
    int quanti = 0;
    // La lettura è anche la condizione: diventa falsa quando i numeri finiscono.
    while (std::cin >> valore) {
        // Aggiunge il numero alla somma.
        somma += valore;
        // Conta un numero in più.
        ++quanti;
    }
    // Scrive quanti sono e la media.
    std::cout << quanti << " valori, media " << somma / quanti << "\n";
}
```
```ingresso
12.1
11.8
12.4
```
```uscita
3 valori, media 12.1
```

## Congettura di Collatz {#collatz}
`long long` evita che i valori intermedi superino il massimo di un `int`.

```esempio
// Segue la regola di Collatz: se un numero è pari lo dimezza, se è dispari lo triplica e aggiunge 1, finché arriva a 1.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero di partenza e il valore più alto incontrato; long long è un intero molto grande.
    long long n = 27, massimo = n;
    // Il conto dei passi.
    int passi = 0;
    // != significa «diverso da»: continua finché n non è 1.
    while (n != 1) {
        // La domanda prima del ? decide: se n è pari vale n / 2, altrimenti 3 * n + 1.
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        // Tiene il più grande dei due.
        massimo = std::max(massimo, n);
        // Conta un passo in più.
        ++passi;
    }
    // Scrive il risultato.
    std::cout << passi << " passi, valore più alto " << massimo << "\n";
}
```
```uscita
111 passi, valore più alto 9232
```

## Numero primo {#primo}
Basta cercare i divisori fino alla radice quadrata.

```esempio
// Trova i numeri primi fra 90 e 110.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// bool è il tipo che contiene vero o falso: la funzione risponde se n è primo.
bool primo(int n) {
    // I numeri sotto il 2 non sono primi.
    if (n < 2) return false;
    // Prova i divisori finché d per d non supera n: oltre non serve.
    for (int d = 2; d * d <= n; ++d)
        // Se la divisione non ha resto, n ha un divisore e la risposta è falso.
        if (n % d == 0) return false;
    // Nessun divisore trovato: è primo.
    return true;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Passa tutti i numeri da 90 a 110.
    for (int n = 90; n <= 110; ++n)
        // Scrive soltanto quelli per cui la funzione risponde vero.
        if (primo(n)) std::cout << n << " ";
    // Alla fine va a capo.
    std::cout << "\n";
}
```
```uscita
97 101 103 107 109 
```

## Leggere almeno una volta {#do-while}
Con `do … while` la condizione si controlla dopo il primo giro.

```esempio
// Chiede un voto e lo chiede ancora finché non è compreso fra 0 e 10.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La variabile che conterrà il voto.
    int voto;
    do {
        // do esegue le righe almeno una volta: qui legge un numero.
        std::cin >> voto;
        // || significa «oppure»: se il voto è fuori dai limiti lo dice.
        if (voto < 0 || voto > 10) std::cout << voto << " non è ammesso\n";
    // Ripete finché il voto non è valido.
    } while (voto < 0 || voto > 10);
    // Uscito dal ciclo, il voto è buono.
    std::cout << "voto " << voto << "\n";
}
```
```ingresso
15
-2
8
```
```uscita
15 non è ammesso
-2 non è ammesso
voto 8
```

## Triangolo {#triangolo}
Il costruttore `std::string(n, c)` ripete un carattere.

```esempio
// Disegna un triangolo di asterischi alto cinque righe.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero di righe.
    int altezza = 5;
    // Passa le righe da 1 a 5.
    for (int riga = 1; riga <= altezza; ++riga)
        // std::string(quanti, carattere) crea un testo ripetendo il carattere: prima gli spazi, poi gli asterischi.
        std::cout << std::string(altezza - riga, ' ') << std::string(2 * riga - 1, '*') << "\n";
}
```
```uscita
    *
   ***
  *****
 *******
*********
```

## Cifre di un numero {#cifre}
Il resto della divisione per dieci è l’ultima cifra.

```esempio
// Separa le cifre di un numero, dall’ultima alla prima, e le somma.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero da esaminare e la somma delle cifre.
    int n = 90210, somma = 0;
    // A ogni giro divide per 10, togliendo l’ultima cifra, finché non resta niente.
    for (int resto = n; resto > 0; resto /= 10) {
        // Il resto della divisione per 10 è l’ultima cifra.
        std::cout << resto % 10 << " ";
        // La aggiunge alla somma.
        somma += resto % 10;
    }
    // Va a capo e scrive la somma.
    std::cout << "\nsomma " << somma << "\n";
}
```
```uscita
0 1 2 0 9 
somma 12
```
