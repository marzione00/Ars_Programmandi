---
titolo: Libreria standard
obiettivo: Contenitori e algoritmi già pronti e collaudati.
---

## Una rubrica {#map}
`std::map` tiene le chiavi in ordine; `find` cerca senza creare voci nuove.

```esempio
#include <iostream>
#include <string>
#include <map>

int main() {
    std::map<std::string, std::string> rubrica{{"Alan", "555 02"}, {"Ada", "555 01"}};
    rubrica["Grace"] = "555 03";
    for (const auto& [nome, numero] : rubrica) std::cout << nome << " " << numero << "\n";
    std::cout << (rubrica.find("Edsger") == rubrica.end() ? "non trovato" : "trovato") << "\n";
}
```
```uscita
Ada 555 01
Alan 555 02
Grace 555 03
non trovato
```

## Contare le parole {#conta}
`conteggio[parola]` crea la voce con valore zero se manca.

```esempio
#include <iostream>
#include <string>
#include <map>

int main() {
    std::map<std::string, int> conteggio;
    for (std::string parola; std::cin >> parola;) ++conteggio[parola];
    for (const auto& [parola, volte] : conteggio)
        if (volte > 1) std::cout << parola << " " << volte << "\n";
}
```
```ingresso
il gatto e il cane e il topo
```
```uscita
e 2
il 3
```

## Insiemi {#set}
Un insieme conserva ogni valore una volta sola.

```esempio
#include <iostream>
#include <set>

int main() {
    std::set<int> codici{7, 3, 7, 9, 3, 1};
    for (int c : codici) std::cout << c << " ";
    std::cout << "\n" << std::boolalpha << codici.contains(9) << " " << codici.contains(5) << "\n";
}
```
```uscita
1 3 7 9 
true false
```

## Somme e prodotti {#accumulate}
`accumulate` parte da un valore iniziale e combina gli elementi uno alla volta.

```esempio
#include <iostream>
#include <vector>
#include <numeric>

int main() {
    std::vector<int> v{3, 8, 5, 12, 7};
    std::cout << std::accumulate(v.begin(), v.end(), 0) << " "
              << std::accumulate(v.begin(), v.end(), 1LL, [](long long a, int b) { return a * b; }) << "\n";
}
```
```uscita
35 10080
```

## Coda di priorità {#priorita}
Con `std::greater` esce per primo il valore più piccolo.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <functional>
#include <queue>
#include <utility>

int main() {
    std::priority_queue<std::pair<int, std::string>, std::vector<std::pair<int, std::string>>, std::greater<>> attesa;
    attesa.push({3, "controllo"});
    attesa.push({1, "emergenza"});
    attesa.push({2, "febbre"});
    for (; !attesa.empty(); attesa.pop()) std::cout << attesa.top().first << " " << attesa.top().second << "\n";
}
```
```uscita
1 emergenza
2 febbre
3 controllo
```

## Coda e pila {#coda-pila}
La coda serve chi è arrivato prima, la pila chi è arrivato per ultimo.

```esempio
#include <iostream>
#include <queue>
#include <stack>

int main() {
    std::queue<int> coda;
    std::stack<int> pila;
    for (int n : {1, 2, 3}) { coda.push(n); pila.push(n); }
    for (; !coda.empty(); coda.pop()) std::cout << coda.front() << " ";
    std::cout << "| ";
    for (; !pila.empty(); pila.pop()) std::cout << pila.top() << " ";
    std::cout << "\n";
}
```
```uscita
1 2 3 | 3 2 1 
```

## Trasformare e filtrare {#ranges}
Le viste di C++20 descrivono i passaggi in ordine e calcolano soltanto quando si percorre il risultato.

```esempio
#include <iostream>
#include <vector>
#include <ranges>

int main() {
    std::vector<double> prezzi{12.0, 7.5, 30.0, 4.2};
    for (double p : prezzi | std::views::filter([](double p) { return p > 5; })
                           | std::views::transform([](double p) { return p * 0.9; }))
        std::cout << p << " ";
    std::cout << "\n";
}
```
```uscita
10.8 6.75 27 
```

## Numeri casuali ripetibili {#casuali}
Lo stesso seme dà la stessa sequenza. Per password e chiavi serve invece il generatore del sistema.

```esempio
#include <iostream>
#include <iomanip>
#include <random>

int main() {
    std::mt19937 generatore(7);
    std::uniform_int_distribution<int> dado(1, 6);
    int somma = 0;
    for (int i = 0; i < 10000; ++i) somma += dado(generatore);
    std::cout << std::fixed << std::setprecision(1) << somma / 10000.0 << "\n";
}
```
```uscita
3.5
```

## Ricerca in un vettore ordinato {#binaria}
`lower_bound` trova in pochi passi il primo elemento non minore di quello cercato.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> v{3, 8, 15, 21, 42};
    auto it = std::lower_bound(v.begin(), v.end(), 16);
    std::cout << *it << " in posizione " << it - v.begin() << " "
              << std::boolalpha << std::binary_search(v.begin(), v.end(), 21) << "\n";
}
```
```uscita
21 in posizione 3 true
```

## Tutte le permutazioni {#permutazioni}
`next_permutation` passa alla disposizione seguente e risponde falso dopo l’ultima.

```esempio
#include <iostream>
#include <string>
#include <algorithm>

int main() {
    std::string s = "abc";
    do std::cout << s << " "; while (std::next_permutation(s.begin(), s.end()));
    std::cout << "\n";
}
```
```uscita
abc acb bac bca cab cba 
```

## Raggruppare {#gruppi}
Una mappa di vettori: ogni iniziale raccoglie le proprie parole.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <map>

int main() {
    std::map<char, std::vector<std::string>> gruppi;
    for (std::string parola : {"sole", "luna", "stella", "lago", "mare"}) gruppi[parola[0]].push_back(parola);
    for (const auto& [iniziale, parole] : gruppi) {
        std::cout << iniziale << ":";
        for (const auto& parola : parole) std::cout << " " << parola;
        std::cout << "\n";
    }
}
```
```uscita
l: luna lago
m: mare
s: sole stella
```
