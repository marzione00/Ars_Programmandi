---
titolo: Calcoli e tipi
obiettivo: Interi, numeri con la virgola, conversioni e formato dell’uscita.
---

## Area di un cerchio {#cerchio}
`std::numbers::pi` è una costante della libreria; `setprecision` sceglie quante cifre mostrare.

```esempio
// Calcola l’area di un cerchio conoscendo il suo raggio.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>
// Aggiunge le costanti matematiche, come pi greco.
#include <numbers>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea la variabile raggio. double è il tipo dei numeri con la virgola; il separatore è il punto.
    double raggio = 2.5;
    // L’area è pi greco per il raggio al quadrato. std:: indica ciò che appartiene alla libreria standard.
    double area = std::numbers::pi * raggio * raggio;
    // std::cout scrive sullo schermo ciò che segue i segni <<. fixed e setprecision(3) chiedono tre cifre decimali; "\n" va a capo.
    std::cout << std::fixed << std::setprecision(3) << area << "\n";
}
```
```uscita
19.635
```

## Divisione fra interi {#divisione}
Fra due interi il risultato perde i decimali. Basta convertire un operando per conservarli.

```esempio
// Mostra che la divisione fra due interi perde i decimali, e come conservarli.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // int è il tipo dei numeri interi: crea due variabili in una sola riga.
    int punti = 7, prove = 2;
    // Fra interi / dà la parte intera, 3, e % il resto, 1.
    std::cout << punti / prove << " resto " << punti % prove << "\n";
    // static_cast<double> trasforma il primo numero in uno con la virgola: ora il risultato è 3.5.
    std::cout << static_cast<double>(punti) / prove << "\n";
}
```
```uscita
3 resto 1
3.5
```

## Ore, minuti, secondi {#tempo}
Il resto di una divisione passa all’unità più piccola; `setfill` aggiunge gli zeri.

```esempio
// Trasforma 7384 secondi in ore, minuti e secondi, scritti come in un orologio.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I secondi da convertire.
    int secondi = 7384;
    // La parte intera della divisione per 3600 dice quante ore complete ci sono.
    int ore = secondi / 3600;
    // Dal resto, diviso per 60, si ottengono i minuti.
    int minuti = secondi % 3600 / 60;
    // setw(2) riserva due posti e setfill('0') li riempie con uno zero quando serve: 3 diventa 03.
    std::cout << std::setfill('0') << ore << ":" << std::setw(2) << minuti
              // I secondi rimasti sono il resto della divisione per 60.
              << ":" << std::setw(2) << secondi % 60 << "\n";
}
```
```uscita
2:03:04
```

## Leggere due numeri {#leggere}
`std::cin` salta gli spazi e si ferma al primo carattere che non appartiene al numero.

```esempio
// Chiede due numeri e calcola l’area di un rettangolo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prepara due variabili, per ora senza un valore.
    double base, altezza;
    // std::cin legge dalla tastiera: il primo numero va in base, il secondo in altezza.
    std::cin >> base >> altezza;
    // Scrive il prodotto.
    std::cout << "Area: " << base * altezza << "\n";
}
```
```ingresso
12.5 8
```
```uscita
Area: 100
```

## Quanto è grande un tipo {#dimensioni}
Il massimo di un intero dipende dal numero di bit.

```esempio
// Mostra quanti byte occupano tre tipi numerici e fin dove arrivano.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i valori estremi di ogni tipo.
#include <limits>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // sizeof dà i byte occupati; numeric_limits dà il valore più grande che il tipo può contenere.
    std::cout << "int " << sizeof(int) << " byte, massimo " << std::numeric_limits<int>::max() << "\n";
    // long long è un intero più grande: otto byte invece di quattro.
    std::cout << "long long " << sizeof(long long) << " byte, massimo " << std::numeric_limits<long long>::max() << "\n";
    // double contiene numeri con la virgola; digits10 dice quante cifre sono affidabili.
    std::cout << "double " << sizeof(double) << " byte, cifre " << std::numeric_limits<double>::digits10 << "\n";
}
```
```uscita
int 4 byte, massimo 2147483647
long long 8 byte, massimo 9223372036854775807
double 8 byte, cifre 15
```

## Caratteri e codici {#caratteri}
Un `char` è un numero: sommando 1 si passa al carattere seguente.

```esempio
// Scrive le lettere da A a F con il numero che le rappresenta in memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Parte da 'A' e passa alla lettera seguente, ++c, finché non supera 'F'. Un carattere si scrive fra apici.
    for (char c = 'A'; c <= 'F'; ++c) {
        // Scrive la lettera e poi, con int(c), il suo numero.
        std::cout << c << "=" << int(c) << " ";
    }
    // Alla fine va a capo.
    std::cout << "\n";
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```

## Confrontare numeri con la virgola {#confronto}
La differenza va confrontata con una tolleranza.

```esempio
// Mostra che 0.1 + 0.2 per il calcolatore non è esattamente 0.3, e come si confrontano due numeri decimali.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>
// Aggiunge le funzioni matematiche, come la radice quadrata.
#include <cmath>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Calcola la somma.
    double somma = 0.1 + 0.2;
    // boolalpha scrive true e false. Il confronto con == dà falso; quello giusto chiede se la differenza è minuscola.
    std::cout << std::boolalpha << (somma == 0.3) << " " << (std::abs(somma - 0.3) < 1e-9) << "\n";
    // Scrive la somma con 17 cifre: si vede lo scarto.
    std::cout << std::setprecision(17) << somma << "\n";
}
```
```uscita
false true
0.30000000000000004
```

## Costanti note al compilatore {#constexpr}
Una funzione `constexpr` può essere calcolata durante la compilazione: il risultato è già nel programma.

```esempio
// Fa calcolare un quadrato al compilatore, prima ancora che il programma parta.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// constexpr permette al compilatore di eseguire la funzione da sé.
constexpr int quadrato(int n) { return n * n; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una costante: il suo valore non può cambiare.
    constexpr int lato = 12;
    // static_assert controlla durante la compilazione: se fosse falso il programma non nascerebbe.
    static_assert(quadrato(lato) == 144);
    // Scrive il risultato, già pronto.
    std::cout << quadrato(lato) << "\n";
}
```
```uscita
144
```
