---
titolo: Funzioni
obiettivo: Argomenti, riferimenti, modelli generici e ricorsione.
---

## Copia e riferimento {#riferimento}
Con `&` la funzione lavora sulla variabile di chi chiama; senza, su una copia.

```esempio
#include <iostream>

void copia(int n) { n += 99; std::cout << "dentro " << n << "\n"; }
void originale(int& n) { n += 99; }

int main() {
    int a = 1, b = 1;
    copia(a);
    originale(b);
    std::cout << "fuori " << a << " e " << b << "\n";
}
```
```uscita
dentro 100
fuori 1 e 100
```

## Riferimenti costanti {#const}
Un `vector` si passa per riferimento costante: nessuna copia e nessuna modifica possibile.

```esempio
#include <iostream>
#include <vector>

double media(const std::vector<double>& v) {
    double somma = 0;
    for (double x : v) somma += x;
    return v.empty() ? 0 : somma / v.size();
}

int main() {
    std::cout << media({12.1, 11.8, 12.4}) << "\n";
}
```
```uscita
12.1
```

## Valori predefiniti {#predefiniti}
Gli argomenti mancanti prendono il valore scritto nella dichiarazione.

```esempio
#include <iostream>

double prezzo_finale(double prezzo, double sconto = 0, double iva = 22) {
    return prezzo * (1 - sconto / 100) * (1 + iva / 100);
}

int main() {
    std::cout << prezzo_finale(100) << " " << prezzo_finale(100, 20) << " " << prezzo_finale(100, 20, 10) << "\n";
}
```
```uscita
122 97.6 88
```

## Stesso nome, tipi diversi {#sovraccarico}
Il compilatore sceglie la versione adatta agli argomenti.

```esempio
#include <iostream>
#include <string>

std::string descrivi(int n) { return "intero " + std::to_string(n); }
std::string descrivi(const std::string& t) { return "testo di " + std::to_string(t.size()) + " caratteri"; }
std::string descrivi(bool b) { return b ? "vero" : "falso"; }

int main() {
    std::cout << descrivi(7) << ", " << descrivi(std::string("ciao")) << ", " << descrivi(true) << "\n";
}
```
```uscita
intero 7, testo di 4 caratteri, vero
```

## Modelli generici {#template}
Il compilatore scrive una versione della funzione per ogni tipo usato.

```esempio
#include <iostream>
#include <string>

template <typename T>
T maggiore(T a, T b) { return b < a ? a : b; }

int main() {
    std::cout << maggiore(3, 8) << " " << maggiore(2.5, 1.5) << " " << maggiore(std::string("mare"), std::string("monte")) << "\n";
}
```
```uscita
8 2.5 monte
```

## Restituire più valori {#coppia}
Una coppia si divide in due variabili con le parentesi quadre.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>
#include <utility>

std::pair<int, int> estremi(const std::vector<int>& v) {
    auto [minimo, massimo] = std::minmax_element(v.begin(), v.end());
    return {*minimo, *massimo};
}

int main() {
    auto [basso, alto] = estremi({18, 25, 21, 30});
    std::cout << "da " << basso << " a " << alto << "\n";
}
```
```uscita
da 18 a 30
```

## Un risultato che può mancare {#optional}
`std::optional` obbliga a considerare il caso in cui non c’è risposta.

```esempio
#include <iostream>
#include <vector>
#include <optional>

std::optional<int> cerca(const std::vector<int>& v, int obiettivo) {
    for (std::size_t i = 0; i < v.size(); ++i)
        if (v[i] == obiettivo) return static_cast<int>(i);
    return std::nullopt;
}

int main() {
    std::vector<int> v{8, 3, 9};
    for (int n : {9, 5}) {
        if (auto posizione = cerca(v, n)) std::cout << n << " in posizione " << *posizione << "\n";
        else std::cout << n << " non c'è\n";
    }
}
```
```uscita
9 in posizione 2
5 non c'è
```

## Funzioni senza nome {#lambda}
Una lambda cattura le variabili indicate fra parentesi quadre, per copia o per riferimento.

```esempio
#include <iostream>

int main() {
    int soglia = 20, contati = 0;
    auto alta = [soglia](int n) { return n > soglia; };
    for (int n : {18, 25, 21, 30})
        if (alta(n)) ++contati;
    auto azzera = [&contati] { contati = 0; };
    std::cout << contati << " ";
    azzera();
    std::cout << contati << "\n";
}
```
```uscita
3 0
```

## Torre di Hanoi {#hanoi}
Per spostare n dischi se ne spostano n−1, poi il più grande, poi di nuovo gli n−1.

```esempio
#include <iostream>

int hanoi(int n, char da, char verso, char appoggio) {
    if (n == 0) return 0;
    int prima = hanoi(n - 1, da, appoggio, verso);
    std::cout << n << ":" << da << verso << " ";
    return prima + 1 + hanoi(n - 1, appoggio, verso, da);
}

int main() {
    int mosse = hanoi(3, 'A', 'C', 'B');
    std::cout << "\n" << mosse << " mosse\n";
}
```
```uscita
1:AC 2:AB 1:CB 3:AC 1:BA 2:BC 1:AC 
7 mosse
```
