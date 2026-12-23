---
titolo: Codice sicuro
obiettivo: Indici, traboccamenti, memoria liberata: gli errori tipici e la forma corretta.
---

## Un indice fuori posto {#indice}
Oltre l’ultimo elemento c’è memoria che appartiene ad altro. Il laboratorio se ne accorge e ferma il programma; altrove l’errore può passare inosservato.

```esempio errore="out of bounds"
#include <iostream>

int main() {
    int v[4] = {1, 2, 3, 4};
    int posizione = 0;
    std::cin >> posizione;
    std::cout << v[posizione] << "\n";
}
```
```ingresso
9
```

## L’indice controllato {#indice-controllato}
Ciò che arriva da fuori si verifica prima dell’uso.

```esempio
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3, 4};
    for (std::size_t posizione; std::cin >> posizione;) {
        if (posizione < v.size()) std::cout << v[posizione] << "\n";
        else std::cout << "posizione " << posizione << " rifiutata\n";
    }
}
```
```ingresso
2
9
```
```uscita
3
posizione 9 rifiutata
```

## Somma senza traboccare {#somma}
Per un intero con segno superare il massimo è un comportamento non definito: si controlla prima di sommare.

```esempio
#include <iostream>
#include <string>
#include <optional>
#include <utility>
#include <limits>

std::optional<int> somma(int a, int b) {
    constexpr int massimo = std::numeric_limits<int>::max(), minimo = std::numeric_limits<int>::min();
    if ((b > 0 && a > massimo - b) || (b < 0 && a < minimo - b)) return std::nullopt;
    return a + b;
}

int main() {
    for (auto [a, b] : {std::pair{2, 3}, {2147483647, 1}, {-2147483647, -5}}) {
        auto s = somma(a, b);
        std::cout << a << " + " << b << (s ? " = " + std::to_string(*s) : " non è rappresentabile") << "\n";
    }
}
```
```uscita
2 + 3 = 5
2147483647 + 1 non è rappresentabile
-2147483647 + -5 non è rappresentabile
```

## Il numero senza segno che diventa enorme {#senza-segno}
La dimensione di un vettore è senza segno: togliendo 1 da zero si ottiene il massimo possibile.

```esempio
#include <iostream>
#include <vector>
#include <limits>

int main() {
    std::vector<int> vuoto;
    std::size_t ultimo = vuoto.size() - 1;
    std::cout << std::boolalpha << (ultimo == std::numeric_limits<std::size_t>::max()) << "\n";
    int esaminati = 0;
    for (std::size_t i = 0; i + 1 < vuoto.size(); ++i) ++esaminati;
    std::cout << esaminati << " confronti\n";
}
```
```uscita
true
0 confronti
```

## Copiare un testo in uno spazio fisso {#copia}
`std::string` prende lo spazio che serve. Se la dimensione è imposta, si copia al massimo ciò che entra e si dice che il testo è stato tagliato.

```esempio
#include <iostream>
#include <algorithm>
#include <string_view>
#include <span>

bool copia(std::span<char> destinazione, std::string_view origine) {
    std::size_t n = std::min(origine.size(), destinazione.size() - 1);
    std::copy_n(origine.begin(), n, destinazione.begin());
    destinazione[n] = '\0';
    return n == origine.size();
}

int main() {
    char nome[8];
    for (std::string_view testo : {"Ada", "Massimiliano"}) {
        bool intero = copia(nome, testo);
        std::cout << nome << (intero ? "" : " (tagliato)") << "\n";
    }
}
```
```uscita
Ada
Massimi (tagliato)
```

## Memoria liberata due volte {#proprieta}
Con `unique_ptr` c’è un solo proprietario: copiarlo non si può, cederlo sì, e la liberazione avviene una volta.

```esempio
#include <iostream>
#include <utility>

int main() {
    auto primo = std::make_unique<int>(42);
    auto secondo = std::move(primo);
    std::cout << *secondo << " " << (primo ? "ancora valido" : "ceduto") << "\n";
}
```
```uscita
42 ceduto
```

## Riferimenti che restano validi {#riferimento}
Aggiungendo elementi un `vector` può spostarsi, e i puntatori ai vecchi elementi non valgono più. Un indice resta valido.

```esempio
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    std::size_t scelto = 1;
    const int* prima = v.data();
    for (int i = 0; i < 100; ++i) v.push_back(i);
    std::cout << (v.data() == prima ? "stesso blocco" : "il blocco si è spostato") << "\n";
    std::cout << "elemento scelto: " << v[scelto] << "\n";
}
```
```uscita
il blocco si è spostato
elemento scelto: 2
```

## Leggere un numero fino in fondo {#validare}
Il numero deve occupare tutta la riga e stare nell’intervallo previsto.

```esempio
#include <iostream>
#include <string>
#include <optional>

std::optional<int> leggi_porta(const std::string& testo) {
    std::size_t letti = 0;
    try {
        int n = std::stoi(testo, &letti);
        if (letti == testo.size() && n >= 1 && n <= 65535) return n;
    } catch (const std::exception&) {}
    return std::nullopt;
}

int main() {
    for (std::string riga; std::getline(std::cin, riga);)
        std::cout << riga << ": " << (leggi_porta(riga) ? "accettata" : "rifiutata") << "\n";
}
```
```ingresso
8080
80; ls
99999
-1
```
```uscita
8080: accettata
80; ls: rifiutata
99999: rifiutata
-1: rifiutata
```

## Confronto a tempo costante {#tempo-costante}
Un confronto che si ferma alla prima differenza rivela, con il tempo, quanti caratteri erano giusti. Qui si esaminano sempre tutti.

```esempio
#include <iostream>
#include <string_view>

bool uguali(std::string_view a, std::string_view b) {
    if (a.size() != b.size()) return false;
    unsigned char differenze = 0;
    for (std::size_t i = 0; i < a.size(); ++i)
        differenze |= static_cast<unsigned char>(a[i] ^ b[i]);
    return differenze == 0;
}

int main() {
    std::cout << std::boolalpha << uguali("a1b2c3", "a1b2c3") << " " << uguali("a1b2c3", "a1b2c4") << "\n";
}
```
```uscita
true false
```
