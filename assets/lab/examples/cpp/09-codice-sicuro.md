---
titolo: Codice sicuro
obiettivo: Indici, traboccamenti, memoria liberata: gli errori tipici e la forma corretta.
---

## Un indice fuori posto {#indice}
Oltre l’ultimo elemento c’è memoria che appartiene ad altro. Il laboratorio se ne accorge e ferma il programma; altrove l’errore può passare inosservato.

```esempio errore="out of bounds"
// Mostra un errore pericoloso: usa come posizione un numero scritto da altri senza controllarlo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un array di quattro elementi, nelle posizioni da 0 a 3.
    int v[4] = {1, 2, 3, 4};
    // La posizione da leggere.
    int posizione = 0;
    // La riceve dalla tastiera.
    std::cin >> posizione;
    // Con una posizione fuori dall’array legge memoria che non gli appartiene. Qui un controllo del laboratorio ferma il programma.
    std::cout << v[posizione] << "\n";
}
```
```ingresso
9
```

## L’indice controllato {#indice-controllato}
Ciò che arriva da fuori si verifica prima dell’uso.

```esempio
// La versione corretta: controlla la posizione prima di usarla.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector di quattro elementi.
    std::vector<int> v{1, 2, 3, 4};
    // Legge una posizione alla volta finché ce ne sono.
    for (std::size_t posizione; std::cin >> posizione;) {
        // La usa soltanto se è minore della lunghezza.
        if (posizione < v.size()) std::cout << v[posizione] << "\n";
        // Altrimenti la rifiuta.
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
// Somma due interi e si accorge in anticipo quando il risultato non entra nel tipo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge optional, un valore che può mancare.
#include <optional>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>
// Aggiunge i valori estremi di ogni tipo.
#include <limits>

// Restituisce la somma, oppure niente.
std::optional<int> somma(int a, int b) {
    // Il più grande e il più piccolo intero possibile.
    constexpr int massimo = std::numeric_limits<int>::max(), minimo = std::numeric_limits<int>::min();
    // Controlla prima di sommare, con una sottrazione che non può uscire dai limiti.
    if ((b > 0 && a > massimo - b) || (b < 0 && a < minimo - b)) return std::nullopt;
    // Il risultato entra: lo restituisce.
    return a + b;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova tre coppie di numeri.
    for (auto [a, b] : {std::pair{2, 3}, {2147483647, 1}, {-2147483647, -5}}) {
        // Calcola la somma.
        auto s = somma(a, b);
        // Scrive il risultato, oppure che non è rappresentabile.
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
// Mostra che cosa succede sottraendo 1 da un numero senza segno che vale zero.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge i valori estremi di ogni tipo.
#include <limits>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco vuoto.
    std::vector<int> vuoto;
    // size() vale 0 ed è senza segno: 0 − 1 diventa il numero più grande possibile.
    std::size_t ultimo = vuoto.size() - 1;
    // Lo conferma.
    std::cout << std::boolalpha << (ultimo == std::numeric_limits<std::size_t>::max()) << "\n";
    // Conta quanti confronti verrebbero fatti.
    int esaminati = 0;
    // Scrivendo i + 1 < size() il ciclo non parte: è la forma giusta.
    for (std::size_t i = 0; i + 1 < vuoto.size(); ++i) ++esaminati;
    // Scrive il conto.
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
// Copia un testo in uno spazio fisso senza mai uscirne.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge string_view, che guarda un testo senza copiarlo.
#include <string_view>
// Aggiunge span, che guarda una sequenza senza copiarla.
#include <span>

// span conosce la lunghezza dello spazio, string_view quella del testo. Risponde se è entrato tutto.
bool copia(std::span<char> destinazione, std::string_view origine) {
    // Copia al massimo quanto entra, lasciando un posto per la fine.
    std::size_t n = std::min(origine.size(), destinazione.size() - 1);
    // Copia n caratteri.
    std::copy_n(origine.begin(), n, destinazione.begin());
    // Il carattere '\0' segna la fine del testo.
    destinazione[n] = '\0';
    // Vero se il testo è entrato per intero.
    return n == origine.size();
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Uno spazio di otto caratteri.
    char nome[8];
    // Prova un nome corto e uno lungo.
    for (std::string_view testo : {"Ada", "Massimiliano"}) {
        // Lo copia.
        bool intero = copia(nome, testo);
        // Scrive il risultato e dice se è stato tagliato.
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
// Mostra come un solo proprietario evita di liberare due volte la stessa memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea un intero nello heap; primo ne è il proprietario.
    auto primo = std::make_unique<int>(42);
    // La proprietà passa a secondo; una copia non sarebbe permessa.
    auto secondo = std::move(primo);
    // Il valore è ancora lì, ma primo non indica più niente. La memoria verrà liberata una volta sola.
    std::cout << *secondo << " " << (primo ? "ancora valido" : "ceduto") << "\n";
}
```
```uscita
42 ceduto
```

## Riferimenti che restano validi {#riferimento}
Aggiungendo elementi un `vector` può spostarsi, e i puntatori ai vecchi elementi non valgono più. Un indice resta valido.

```esempio
// Mostra perché non conviene conservare l’indirizzo di un elemento di un vector che cresce.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre elementi.
    std::vector<int> v{1, 2, 3};
    // Ricorda la posizione dell’elemento scelto, che resta valida.
    std::size_t scelto = 1;
    // Ricorda l’indirizzo dei dati, per il confronto.
    const int* prima = v.data();
    // Aggiunge cento elementi: il vector può spostarsi altrove.
    for (int i = 0; i < 100; ++i) v.push_back(i);
    // Confronta l’indirizzo di prima con quello di adesso.
    std::cout << (v.data() == prima ? "stesso blocco" : "il blocco si è spostato") << "\n";
    // La posizione trova ancora l’elemento giusto.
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
// Accetta un numero di porta soltanto se tutto il testo è un numero fra 1 e 65535.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge optional, un valore che può mancare.
#include <optional>

// Restituisce il numero, oppure niente.
std::optional<int> leggi_porta(const std::string& testo) {
    // Conterà quanti caratteri sono stati letti.
    std::size_t letti = 0;
    try {
        // Converte il testo; letti dice dove si è fermato.
        int n = std::stoi(testo, &letti);
        // Lo accetta se ha letto tutto e il numero è nei limiti.
        if (letti == testo.size() && n >= 1 && n <= 65535) return n;
    // Se la conversione fallisce non fa niente e prosegue.
    } catch (const std::exception&) {}
    // Risponde che il testo non è valido.
    return std::nullopt;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Legge una riga alla volta.
    for (std::string riga; std::getline(std::cin, riga);)
        // Scrive se è stata accettata.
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
// Confronta due codici segreti impiegando sempre lo stesso tempo, così la durata non rivela dove differiscono.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string_view, che guarda un testo senza copiarlo.
#include <string_view>

// Riceve i due testi.
bool uguali(std::string_view a, std::string_view b) {
    // Lunghezze diverse: non sono uguali.
    if (a.size() != b.size()) return false;
    // Raccoglierà tutte le differenze.
    unsigned char differenze = 0;
    // Percorre i testi fino in fondo, anche dopo una differenza.
    for (std::size_t i = 0; i < a.size(); ++i)
        // ^ dà zero se i due caratteri sono uguali; |= accumula le differenze.
        differenze |= static_cast<unsigned char>(a[i] ^ b[i]);
    // Sono uguali se non se n’è raccolta nessuna.
    return differenze == 0;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due confronti: codici uguali e codici diversi nell’ultimo carattere.
    std::cout << std::boolalpha << uguali("a1b2c3", "a1b2c3") << " " << uguali("a1b2c3", "a1b2c4") << "\n";
}
```
```uscita
true false
```
