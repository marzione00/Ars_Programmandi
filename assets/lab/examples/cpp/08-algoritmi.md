---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici scritti per intero.
---

## Ricerca binaria {#binaria}
Ogni confronto elimina metà dei valori rimasti. `basso + (alto - basso) / 2` evita che la somma superi il massimo di un intero.

```esempio
#include <iostream>
#include <vector>

int cerca(const std::vector<int>& v, int obiettivo, int& passi) {
    int basso = 0, alto = static_cast<int>(v.size()) - 1;
    while (basso <= alto) {
        ++passi;
        int centro = basso + (alto - basso) / 2;
        if (v[centro] == obiettivo) return centro;
        if (v[centro] < obiettivo) basso = centro + 1;
        else alto = centro - 1;
    }
    return -1;
}

int main() {
    std::vector<int> pari(1000000);
    for (std::size_t i = 0; i < pari.size(); ++i) pari[i] = 2 * static_cast<int>(i);
    int passi = 0;
    std::cout << cerca(pari, 777778, passi) << " in " << passi << " passi\n";
}
```
```uscita
388889 in 20 passi
```

## Ordinamento per selezione {#selezione}
A ogni giro il più piccolo dei rimasti va al proprio posto.

```esempio
#include <iostream>
#include <vector>
#include <utility>

int main() {
    std::vector<int> v{29, 10, 14, 37, 13};
    for (std::size_t i = 0; i + 1 < v.size(); ++i) {
        std::size_t minimo = i;
        for (std::size_t j = i + 1; j < v.size(); ++j)
            if (v[j] < v[minimo]) minimo = j;
        std::swap(v[i], v[minimo]);
        for (int n : v) std::cout << n << " ";
        std::cout << "\n";
    }
}
```
```uscita
10 29 14 37 13 
10 13 14 37 29 
10 13 14 37 29 
10 13 14 29 37 
```

## Quicksort {#quicksort}
La partizione porta a sinistra del perno i valori minori, poi le due parti si ordinano allo stesso modo.

```esempio
#include <iostream>
#include <vector>
#include <utility>

void quicksort(std::vector<int>& v, int da, int a) {
    if (da >= a) return;
    int perno = v[a], confine = da;
    for (int i = da; i < a; ++i)
        if (v[i] < perno) std::swap(v[i], v[confine++]);
    std::swap(v[confine], v[a]);
    quicksort(v, da, confine - 1);
    quicksort(v, confine + 1, a);
}

int main() {
    std::vector<int> v{33, 4, 15, 8, 42, 8, 1};
    quicksort(v, 0, static_cast<int>(v.size()) - 1);
    for (int n : v) std::cout << n << " ";
    std::cout << "\n";
}
```
```uscita
1 4 8 8 15 33 42 
```

## Massimo comun divisore {#mcd}
L’algoritmo di Euclide, controllato con la funzione della libreria.

```esempio
#include <iostream>
#include <numeric>

int mcd(int a, int b) {
    while (b != 0) {
        int resto = a % b;
        a = b;
        b = resto;
    }
    return a;
}

int main() {
    std::cout << mcd(1071, 462) << " " << std::gcd(1071, 462) << "\n";
}
```
```uscita
21 21
```

## Crivello di Eratostene {#crivello}
Un vettore di veri e falsi per ogni numero; i multipli dei primi si cancellano.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    const int limite = 100000;
    std::vector<bool> primo(limite + 1, true);
    primo[0] = primo[1] = false;
    for (int n = 2; n * n <= limite; ++n)
        if (primo[n])
            for (int m = n * n; m <= limite; m += n) primo[m] = false;
    std::cout << std::count(primo.begin(), primo.end(), true) << " numeri primi fino a " << limite << "\n";
}
```
```uscita
9592 numeri primi fino a 100000
```

## Parentesi equilibrate {#parentesi}
Una pila ricorda le parentesi aperte nell’ordine giusto.

```esempio
#include <iostream>
#include <string>
#include <stack>

bool equilibrate(const std::string& testo) {
    std::stack<char> aperte;
    for (char c : testo) {
        if (c == '(' || c == '[' || c == '{') aperte.push(c);
        else if (c == ')' || c == ']' || c == '}') {
            char attesa = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (aperte.empty() || aperte.top() != attesa) return false;
            aperte.pop();
        }
    }
    return aperte.empty();
}

int main() {
    std::cout << std::boolalpha << equilibrate("f(a[2], {x})") << " " << equilibrate("f(a[2)]") << "\n";
}
```
```uscita
true false
```

## Labirinto {#labirinto}
La visita in ampiezza trova il percorso più breve; la coda contiene le caselle da esaminare.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <utility>

int main() {
    std::vector<std::string> mappa{"S.#.", "..#.", "#...", "#.#E"};
    std::vector<std::vector<int>> distanza(4, std::vector<int>(4, -1));
    std::queue<std::pair<int, int>> coda;
    coda.push({0, 0});
    distanza[0][0] = 0;
    while (!coda.empty()) {
        auto [r, c] = coda.front();
        coda.pop();
        if (mappa[r][c] == 'E') std::cout << "uscita in " << distanza[r][c] << " passi\n";
        for (auto [dr, dc] : {std::pair{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
            int nr = r + dr, nc = c + dc;
            if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || mappa[nr][nc] == '#' || distanza[nr][nc] >= 0) continue;
            distanza[nr][nc] = distanza[r][c] + 1;
            coda.push({nr, nc});
        }
    }
}
```
```uscita
uscita in 6 passi
```

## Zaino {#zaino}
Programmazione dinamica: per ogni capacità si conserva il valore migliore trovato finora.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>

struct Oggetto { int peso, valore; };

int main() {
    std::vector<Oggetto> oggetti{{1, 1}, {3, 4}, {4, 5}, {5, 7}};
    std::vector<int> migliore(8, 0);
    for (auto [peso, valore] : oggetti)
        for (int capacita = 7; capacita >= peso; --capacita)
            migliore[capacita] = std::max(migliore[capacita], migliore[capacita - peso] + valore);
    std::cout << "valore massimo con 7 kg: " << migliore[7] << "\n";
}
```
```uscita
valore massimo con 7 kg: 9
```

## Otto regine {#regine}
Si prova una riga alla volta e si torna indietro quando nessuna colonna è libera.

```esempio
#include <iostream>
#include <vector>
#include <cmath>

int regine(int n, int riga, std::vector<int>& colonne) {
    if (riga == n) return 1;
    int trovate = 0;
    for (int c = 0; c < n; ++c) {
        bool libera = true;
        for (int r = 0; r < riga; ++r)
            if (colonne[r] == c || std::abs(colonne[r] - c) == riga - r) libera = false;
        if (!libera) continue;
        colonne[riga] = c;
        trovate += regine(n, riga + 1, colonne);
    }
    return trovate;
}

int main() {
    std::vector<int> colonne(8);
    std::cout << regine(8, 0, colonne) << " soluzioni\n";
}
```
```uscita
92 soluzioni
```

## Radice quadrata per bisezione {#bisezione}
L’intervallo che contiene la soluzione si dimezza finché è abbastanza piccolo.

```esempio
#include <iostream>
#include <iomanip>

int main() {
    double basso = 1, alto = 2;
    int passi = 0;
    while (alto - basso > 1e-10) {
        double centro = (basso + alto) / 2;
        (centro * centro < 2 ? basso : alto) = centro;
        ++passi;
    }
    std::cout << std::setprecision(10) << basso << " in " << passi << " passi\n";
}
```
```uscita
1.414213562 in 34 passi
```
