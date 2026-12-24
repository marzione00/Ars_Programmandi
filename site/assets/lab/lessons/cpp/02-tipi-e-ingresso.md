---
titolo: Tipi e ingresso
obiettivo: Dichiarare variabili, leggere valori e scegliere il tipo adatto.
---
Una variabile è uno spazio di memoria con un nome e un tipo. Il tipo si scrive nella dichiarazione e resta lo stesso per tutta la vita della variabile.

```esempio
// Crea una variabile per ciascuno dei tipi più usati e le scrive.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // int contiene un numero intero.
    int anni = 21;
    // double contiene un numero con la virgola.
    double altezza = 1.72;
    // char contiene un solo carattere, fra apici semplici.
    char iniziale = 'A';
    // bool contiene vero o falso.
    bool iscritto = true;
    // std::string contiene un testo, fra virgolette doppie.
    std::string nome = "Ada";
    // Scrive i cinque valori; true compare come 1.
    std::cout << nome << " " << iniziale << " " << anni << " " << altezza << " " << iscritto << "\n";
    // Il valore di una variabile può cambiare, il suo tipo no.
    anni = anni + 1;
    // Scrive il valore nuovo.
    std::cout << anni << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Ada A 21 1.72 1
22
```

| Tipo | Contenuto | Memoria |
|---|---|---|
| `int` | interi fra circa -2,1 e 2,1 miliardi | 4 byte |
| `long long` | interi fino a circa $9 \cdot 10^{18}$ | 8 byte |
| `double` | numeri con la virgola, 15 cifre significative | 8 byte |
| `char` | un carattere, fra apici semplici | 1 byte |
| `bool` | `true` oppure `false` | 1 byte |
| `std::string` | un testo, fra virgolette | variabile |

Una variabile locale dichiarata senza valore contiene un dato imprevedibile. Conviene assegnare sempre un valore iniziale.

## Leggere dalla tastiera

`std::cin >>` legge un valore e lo converte nel tipo della variabile che lo riceve. Spazi e righe vuote separano i valori.

```esempio
// Chiede base e altezza di un triangolo e ne calcola l’area.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prepara due variabili; un valore iniziale evita sorprese.
    double base = 0, altezza = 0;
    // Scrive la domanda.
    std::cout << "Base e altezza: ";
    // std::cin è la tastiera e >> mette in ogni variabile un valore letto.
    std::cin >> base >> altezza;
    // Calcola e scrive l’area.
    std::cout << "Area: " << base * altezza / 2 << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```ingresso
6 4.5
```
```uscita
Base e altezza: Area: 13.5
```

Per leggere una riga intera, spazi compresi, si usa `std::getline(std::cin, testo)`.

## Scegliere il numero di decimali

`std::fixed` e `std::setprecision`, che si trova nell’intestazione `iomanip`, stabiliscono insieme quante cifre scrivere dopo la virgola.

```esempio
// Scrive un prezzo sempre con due decimali.

// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il prezzo di un libro.
    double prezzo = 12.5;
    // Quanti libri.
    int quantita = 3;
    // fixed con setprecision(2) chiede due cifre dopo la virgola, da qui in poi.
    std::cout << std::fixed << std::setprecision(2);
    // Scrive la frase con il totale.
    std::cout << quantita << " libri costano " << prezzo * quantita << " euro\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
3 libri costano 37.50 euro
```

## Quando il numero non entra nel tipo

Il prodotto di due `int` è un `int`, anche se il risultato non può esservi contenuto. Lo standard considera questo caso un errore del programma: su un computer reale il valore stampato è privo di senso e nessun messaggio lo segnala. Anche nel laboratorio il programma prosegue e stampa un valore errato, ma una nota indica la riga del calcolo.

```esempio errore="signed integer overflow"
// Mostra un errore frequente: un prodotto troppo grande per il tipo int.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Sessanta milioni entrano in un int.
    int popolazione = 60000000;
    // Anche 2500.
    int spesa = 2500;
    // Il prodotto viene calcolato fra due int, prima di essere messo in totale: supera il limite di circa due miliardi.
    long long totale = popolazione * spesa;
    // Il programma non arriva fin qui: il laboratorio segnala l’errore.
    std::cout << totale << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```

Per correggerlo basta che almeno un fattore sia `long long`, in modo che il calcolo avvenga con otto byte: `long long totale = static_cast<long long>(popolazione) * spesa;`.

## Esercizio: Perimetro e area {#rettangolo}
Leggi base e altezza di un rettangolo, che possono avere decimali, scritti con il punto come in 2.5, e stampa perimetro e area su due righe con due cifre decimali, nel formato `Perimetro: 11.00` e `Area: 7.50`. Il programma non deve scrivere altro: togli le domande, se le hai aggiunte.

```inizio
#include <iomanip>
#include <iostream>

int main() {
    double base = 0, altezza = 0;
    std::cin >> base >> altezza;

    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>

int main() {
    double base = 0, altezza = 0;
    std::cin >> base >> altezza;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Perimetro: " << 2 * (base + altezza) << "\n";
    std::cout << "Area: " << base * altezza << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>

int main() {
    int base = 0, altezza = 0;
    std::cin >> base >> altezza;
    std::cout << "Perimetro: " << 2 * (base + altezza) << ".00\n";
    std::cout << "Area: " << base * altezza << ".00\n";
    return 0;
}
```
```prova ingresso="3 2.5\n"
Perimetro: 11.00
Area: 7.50
```
```prova ingresso="10\n4\n"
Perimetro: 28.00
Area: 40.00
```
```suggerimento
Il perimetro è il doppio della somma dei due lati: servono le parentesi.
```
```suggerimento
`std::fixed` e `std::setprecision(2)` si scrivono una volta sola, prima dei valori.
```

## Esercizio: Media di tre voti {#media}
Leggi tre voti interi e stampa la loro media con due cifre decimali.

```inizio
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double media = (a + b + c) / 3;
    std::cout << std::fixed << std::setprecision(2) << media << "\n";
    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double media = (a + b + c) / 3.0;
    std::cout << std::fixed << std::setprecision(2) << media << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double media = a + b + c / 3.0;
    std::cout << std::fixed << std::setprecision(2) << media << "\n";
    return 0;
}
```
```prova ingresso="24 27 28\n"
26.33
```
```prova nome="Una media intera." ingresso="30 30 30\n"
30.00
```
```suggerimento
Esegui il programma iniziale con 24, 27 e 28: il risultato perde i decimali. Quale operazione è fra due interi?
```
```suggerimento
Scrivere `3.0` al posto di `3` trasforma la divisione.
```
