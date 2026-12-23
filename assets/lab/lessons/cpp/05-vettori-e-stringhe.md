---
titolo: Vettori e stringhe
obiettivo: Raccogliere valori in un vector ed elaborare testi.
---
`std::vector` contiene una sequenza di valori dello stesso tipo, indicato fra parentesi angolari. La sua lunghezza può crescere durante l’esecuzione.

```esempio
// Crea un elenco di misure, lo modifica e lo percorre.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector di numeri con la virgola: il tipo degli elementi sta fra < e >.
    std::vector<double> misure{12.1, 11.8, 12.4};
    // push_back() aggiunge un elemento in fondo.
    misure.push_back(12.0);
    // Il secondo elemento ha posizione 1, perché si comincia da 0.
    misure[1] = 11.7;
    // Il primo elemento, l’ultimo e il numero degli elementi.
    std::cout << misure[0] << " " << misure.back() << " " << misure.size() << "\n";
    // A ogni giro m è un elemento dell’elenco.
    for (double m : misure) {
        // Lo scrive.
        std::cout << m << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
12.1 12 4
12.1
11.7
12.4
12
```

Il primo elemento ha indice 0, l’ultimo `size() - 1`. Il ciclo `for (double m : misure)` assegna a `m`, uno dopo l’altro, tutti gli elementi.

## Un indice che non esiste

Leggere oltre la fine di un vettore è un errore che il linguaggio non obbliga a segnalare: su un computer il programma può proseguire con un valore privo di senso. In questo laboratorio la libreria è compilata con i controlli attivi, quindi il programma si ferma.

```esempio errore="Hardening assertion"
// Mostra un errore frequente: un giro di troppo, oltre la fine dell’elenco.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre elementi, nelle posizioni 0, 1 e 2.
    std::vector<int> v{3, 1, 2};
    // Il segno <= fa arrivare i fino a 3: per fermarsi in tempo servirebbe <.
    for (int i = 0; i <= 3; i++) {
        // La posizione 3 non esiste: il laboratorio ferma il programma.
        std::cout << v[i] << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```

La condizione corretta è `i < 3`, oppure `i < static_cast<int>(v.size())`. Il metodo `v.at(i)` esegue lo stesso controllo con qualunque compilatore e lancia un’eccezione.

## Testi

`std::string` è una sequenza di caratteri. Si unisce con `+`, si confronta con `==` e si percorre come un vettore.

```esempio
// Esamina una parola: lettere, vocali, parti.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La parola da esaminare.
    std::string parola = "laboratorio";
    // Il conto delle vocali.
    int vocali = 0;
    // Una parola si percorre una lettera alla volta.
    for (char c : parola) {
        // || significa «oppure»: se la lettera è una vocale il conto aumenta.
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') vocali++;
    }
    // size() dà il numero delle lettere.
    std::cout << parola.size() << " lettere, " << vocali << " vocali\n";
    // substr(0, 6) prende sei lettere dalla posizione 0.
    std::cout << parola.substr(0, 6) << "\n";
    // find() dà la posizione in cui comincia il testo cercato.
    std::cout << parola.find("rato") << "\n";
    // += aggiunge un testo in fondo.
    parola += " aperto";
    // Scrive il risultato.
    std::cout << parola << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
11 lettere, 6 vocali
labora
4
laboratorio aperto
```

`substr(inizio, quanti)` copia una parte del testo, `find` restituisce la posizione della prima occorrenza.

## Esercizio: Sopra la media {#media}
Leggi numeri finché l’ingresso termina, poi stampa la media con due decimali e, nella riga successiva, quanti valori la superano. Si può supporre che ci sia almeno un numero.

```inizio
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> valori;
    double x = 0;
    while (std::cin >> x) {
        valori.push_back(x);
    }

    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> valori;
    double x = 0;
    while (std::cin >> x) {
        valori.push_back(x);
    }
    double somma = 0;
    for (double v : valori) somma += v;
    double media = somma / valori.size();
    int sopra = 0;
    for (double v : valori) {
        if (v > media) sopra++;
    }
    std::cout << std::fixed << std::setprecision(2) << media << "\n" << sopra << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> valori;
    double x = 0;
    while (std::cin >> x) valori.push_back(x);
    double somma = 0;
    int sopra = 0;
    for (double v : valori) {
        somma += v;
        if (v > somma / valori.size()) sopra++;
    }
    std::cout << std::fixed << std::setprecision(2) << somma / valori.size() << "\n" << sopra << "\n";
    return 0;
}
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="Valori tutti uguali." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
Servono due cicli: il primo calcola la somma, il secondo conta gli elementi quando la media è già nota.
```

## Esercizio: Palindromo {#palindromo}
Leggi una parola in minuscolo e stampa `si` se si legge allo stesso modo nei due versi, `no` altrimenti. Confronta i caratteri con un ciclo.

```inizio
#include <iostream>
#include <string>

int main() {
    std::string parola;
    std::cin >> parola;

    return 0;
}
```
```soluzione
#include <iostream>
#include <string>

int main() {
    std::string parola;
    std::cin >> parola;
    bool uguale = true;
    int n = parola.size();
    for (int i = 0; i < n / 2; i++) {
        if (parola[i] != parola[n - 1 - i]) uguale = false;
    }
    std::cout << (uguale ? "si" : "no") << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string parola;
    std::cin >> parola;
    if (parola.front() == parola.back()) std::cout << "si\n";
    else std::cout << "no\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string parola;
    std::cin >> parola;
    bool uguale = true;
    int n = parola.size();
    for (int i = 0; i < n / 2; i++) {
        if (parola[i] != parola[n - i]) uguale = false;
    }
    std::cout << (uguale ? "si" : "no") << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string parola;
    std::cin >> parola;
    bool uguale = true;
    int n = parola.size();
    for (int i = 0; i < n / 2; i++) {
        if (parola[i] == parola[n - 1 - i]) uguale = true;
        else uguale = false;
    }
    std::cout << (uguale ? "si" : "no") << "\n";
    return 0;
}
```
```prova ingresso="anna\n"
si
```
```prova nome="Lunghezza dispari." ingresso="radar\n"
si
```
```prova nome="Uguali soltanto la prima e l’ultima lettera." ingresso="alta\n"
no
```
```prova nome="Le lettere centrali sono uguali, le altre no." ingresso="bcca\n"
no
```
```prova nome="È diversa soltanto la coppia centrale." ingresso="abcdba\n"
no
```
```prova nome="Una sola lettera." ingresso="a\n"
si
```
```suggerimento
Il carattere che corrisponde a `parola[i]` partendo dal fondo è `parola[n - 1 - i]`.
```
```suggerimento
Bastano i confronti della prima metà della parola.
```
