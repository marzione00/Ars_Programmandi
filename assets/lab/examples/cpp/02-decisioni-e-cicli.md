---
titolo: Decisioni e cicli
obiettivo: Scegliere, ripetere, fermarsi.
---

## Dal voto al giudizio {#giudizio}
Vale la prima condizione vera.

```esempio
#include <iostream>
#include <string>

std::string giudizio(double voto) {
    if (voto >= 9) return "ottimo";
    if (voto >= 7) return "buono";
    if (voto >= 6) return "sufficiente";
    return "da recuperare";
}

int main() {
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
#include <iostream>

int main() {
    for (int giorno : {1, 6, 9}) {
        switch (giorno) {
            case 6:
            case 7: std::cout << "fine settimana\n"; break;
            case 1: case 2: case 3: case 4: case 5: std::cout << "giorno di lavoro\n"; break;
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
#include <iostream>
#include <iomanip>

int main() {
    for (int riga = 1; riga <= 5; ++riga) {
        for (int colonna = 1; colonna <= 5; ++colonna) std::cout << std::setw(4) << riga * colonna;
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
#include <iostream>

int main() {
    double valore, somma = 0;
    int quanti = 0;
    while (std::cin >> valore) {
        somma += valore;
        ++quanti;
    }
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
#include <iostream>
#include <algorithm>

int main() {
    long long n = 27, massimo = n;
    int passi = 0;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        massimo = std::max(massimo, n);
        ++passi;
    }
    std::cout << passi << " passi, valore più alto " << massimo << "\n";
}
```
```uscita
111 passi, valore più alto 9232
```

## Numero primo {#primo}
Basta cercare i divisori fino alla radice quadrata.

```esempio
#include <iostream>

bool primo(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; ++d)
        if (n % d == 0) return false;
    return true;
}

int main() {
    for (int n = 90; n <= 110; ++n)
        if (primo(n)) std::cout << n << " ";
    std::cout << "\n";
}
```
```uscita
97 101 103 107 109 
```

## Leggere almeno una volta {#do-while}
Con `do … while` la condizione si controlla dopo il primo giro.

```esempio
#include <iostream>

int main() {
    int voto;
    do {
        std::cin >> voto;
        if (voto < 0 || voto > 10) std::cout << voto << " non è ammesso\n";
    } while (voto < 0 || voto > 10);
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
#include <iostream>
#include <string>

int main() {
    int altezza = 5;
    for (int riga = 1; riga <= altezza; ++riga)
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
#include <iostream>

int main() {
    int n = 90210, somma = 0;
    for (int resto = n; resto > 0; resto /= 10) {
        std::cout << resto % 10 << " ";
        somma += resto % 10;
    }
    std::cout << "\nsomma " << somma << "\n";
}
```
```uscita
0 1 2 0 9 
somma 12
```
