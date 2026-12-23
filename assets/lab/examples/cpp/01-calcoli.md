---
titolo: Calcoli e tipi
obiettivo: Interi, numeri con la virgola, conversioni e formato dell’uscita.
---

## Area di un cerchio {#cerchio}
`std::numbers::pi` è una costante della libreria; `setprecision` sceglie quante cifre mostrare.

```esempio
#include <iostream>
#include <iomanip>
#include <numbers>

int main() {
    double raggio = 2.5;
    double area = std::numbers::pi * raggio * raggio;
    std::cout << std::fixed << std::setprecision(3) << area << "\n";
}
```
```uscita
19.635
```

## Divisione fra interi {#divisione}
Fra due interi il risultato perde i decimali. Basta convertire un operando per conservarli.

```esempio
#include <iostream>

int main() {
    int punti = 7, prove = 2;
    std::cout << punti / prove << " resto " << punti % prove << "\n";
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
#include <iostream>
#include <iomanip>

int main() {
    int secondi = 7384;
    int ore = secondi / 3600;
    int minuti = secondi % 3600 / 60;
    std::cout << std::setfill('0') << ore << ":" << std::setw(2) << minuti
              << ":" << std::setw(2) << secondi % 60 << "\n";
}
```
```uscita
2:03:04
```

## Leggere due numeri {#leggere}
`std::cin` salta gli spazi e si ferma al primo carattere che non appartiene al numero.

```esempio
#include <iostream>

int main() {
    double base, altezza;
    std::cin >> base >> altezza;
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
#include <iostream>
#include <limits>

int main() {
    std::cout << "int " << sizeof(int) << " byte, massimo " << std::numeric_limits<int>::max() << "\n";
    std::cout << "long long " << sizeof(long long) << " byte, massimo " << std::numeric_limits<long long>::max() << "\n";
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
#include <iostream>

int main() {
    for (char c = 'A'; c <= 'F'; ++c) {
        std::cout << c << "=" << int(c) << " ";
    }
    std::cout << "\n";
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```

## Confrontare numeri con la virgola {#confronto}
La differenza va confrontata con una tolleranza.

```esempio
#include <iostream>
#include <iomanip>
#include <cmath>

int main() {
    double somma = 0.1 + 0.2;
    std::cout << std::boolalpha << (somma == 0.3) << " " << (std::abs(somma - 0.3) < 1e-9) << "\n";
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
#include <iostream>

constexpr int quadrato(int n) { return n * n; }

int main() {
    constexpr int lato = 12;
    static_assert(quadrato(lato) == 144);
    std::cout << quadrato(lato) << "\n";
}
```
```uscita
144
```
