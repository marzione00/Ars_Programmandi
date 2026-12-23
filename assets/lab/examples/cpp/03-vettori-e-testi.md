---
titolo: Vettori e testi
obiettivo: Sequenze di valori e di caratteri con vector, array e string.
---

## Aggiungere e percorrere {#vector}
Un `vector` cresce quando serve; il ciclo per riferimento evita di copiare gli elementi.

```esempio
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> spesa{"pane", "latte"};
    spesa.push_back("mele");
    for (const auto& voce : spesa) std::cout << voce << "\n";
    std::cout << spesa.size() << " voci\n";
}
```
```uscita
pane
latte
mele
3 voci
```

## Massimo e posizione {#massimo}
`max_element` restituisce un iteratore: la distanza dall’inizio è l’indice.

```esempio
#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> misure{18, 25, 21, 30, 27};
    auto massimo = std::max_element(misure.begin(), misure.end());
    std::cout << *massimo << " in posizione " << massimo - misure.begin() << "\n";
}
```
```uscita
30 in posizione 3
```

## Tabella {#matrice}
Un vettore di righe, ciascuna un vettore.

```esempio
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> tabella{{1, 2, 3}, {4, 5, 6}};
    for (std::size_t c = 0; c < 3; ++c) {
        for (const auto& riga : tabella) std::cout << riga[c] << " ";
        std::cout << "\n";
    }
}
```
```uscita
1 4 
2 5 
3 6 
```

## Ordinare con un criterio {#ordinare}
La funzione passata a `sort` dice quale dei due viene prima.

```esempio
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>

struct Citta { std::string nome; int abitanti; };

int main() {
    std::vector<Citta> citta{{"Milano", 1371}, {"Roma", 2755}, {"Torino", 846}};
    std::sort(citta.begin(), citta.end(), [](const Citta& a, const Citta& b) { return a.abitanti > b.abitanti; });
    for (const auto& [nome, abitanti] : citta) std::cout << nome << " " << abitanti << "\n";
}
```
```uscita
Roma 2755
Milano 1371
Torino 846
```

## Un array di dimensione fissa {#array}
La dimensione fa parte del tipo; `at` controlla l’indice e segnala l’errore.

```esempio
#include <iostream>
#include <array>
#include <stdexcept>

int main() {
    std::array<int, 4> v{4, 9, 1, 7};
    try {
        std::cout << v.at(2) << "\n";
        std::cout << v.at(9) << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "indice fuori dall'array\n";
    }
}
```
```uscita
1
indice fuori dall'array
```

## Contare le vocali {#vocali}
`find` restituisce `npos` quando il carattere non compare.

```esempio
#include <iostream>
#include <string>

int main() {
    std::string testo = "La biblioteca apre alle nove";
    int vocali = 0;
    for (char c : testo)
        if (std::string("aeiouAEIOU").find(c) != std::string::npos) ++vocali;
    std::cout << vocali << " vocali su " << testo.size() << " caratteri\n";
}
```
```uscita
12 vocali su 28 caratteri
```

## Palindromo {#palindromo}
Due indici partono dagli estremi e si incontrano al centro.

```esempio
#include <iostream>
#include <string>

bool palindromo(const std::string& parola) {
    for (std::size_t i = 0, j = parola.size(); i < j; ++i)
        if (parola[i] != parola[--j]) return false;
    return true;
}

int main() {
    std::cout << std::boolalpha << palindromo("anilina") << " " << palindromo("lezione") << "\n";
}
```
```uscita
true false
```

## Dividere una riga {#dividere}
Un `stringstream` si legge come l’ingresso, con il separatore che si preferisce.

```esempio
#include <iostream>
#include <string>
#include <sstream>

int main() {
    std::stringstream riga("Ada;28;30");
    std::string campo;
    while (std::getline(riga, campo, ';')) std::cout << "[" << campo << "] ";
    std::cout << "\n";
}
```
```uscita
[Ada] [28] [30] 
```

## Testo e numeri {#conversioni}
`stoi` legge il numero all’inizio del testo e segnala un errore se non c’è.

```esempio
#include <iostream>
#include <string>
#include <stdexcept>

int main() {
    for (std::string testo : {"42", "7 metri", "sette"}) {
        try {
            std::cout << std::stoi(testo) + 1 << "\n";
        } catch (const std::invalid_argument&) {
            std::cout << "«" << testo << "» non è un numero\n";
        }
    }
    std::cout << "totale " + std::to_string(50) << "\n";
}
```
```uscita
43
8
«sette» non è un numero
totale 50
```

## Quanto spazio è già pronto {#capacita}
La capacità cresce a salti: così le aggiunte che costringono a copiare tutto sono poche.

```esempio
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    std::size_t precedente = 0;
    for (int i = 0; i < 100; ++i) {
        v.push_back(i);
        if (v.capacity() != precedente) {
            precedente = v.capacity();
            std::cout << precedente << " ";
        }
    }
    std::cout << "\n";
}
```
```uscita
1 2 4 8 16 32 64 128 
```

## Togliere elementi {#togliere}
`std::erase_if` elimina tutti gli elementi che soddisfano una condizione.

```esempio
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, -1, 4, -1, 5, -9};
    std::erase_if(v, [](int n) { return n < 0; });
    for (int n : v) std::cout << n << " ";
    std::cout << "\n";
}
```
```uscita
3 4 5 
```
