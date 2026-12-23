---
titolo: Dentro il calcolatore
obiettivo: Bit, byte, allineamento, un processore in miniatura.
---

## Bit di un numero {#bitset}
`std::bitset` mostra le cifre binarie e ne conta gli uno.

```esempio
// Mostra come due numeri, uno positivo e uno negativo, sono scritti in bit.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge bitset, che mostra un numero come fila di bit.
#include <bitset>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // bitset<8> scrive il numero con otto bit; i negativi cominciano con 1.
    for (int n : {5, -5}) std::cout << n << " = " << std::bitset<8>(n) << "\n";
    // count() conta i bit accesi di 2026.
    std::cout << std::bitset<16>(2026).count() << " bit a uno in 2026\n";
}
```
```uscita
5 = 00000101
-5 = 11111011
8 bit a uno in 2026
```

## Maschere {#maschere}
AND isola, OR accende, XOR inverte, AND con il complemento spegne.

```esempio
// Conserva tre permessi in un solo numero, un bit per ciascuno, e li accende o li spegne.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge bitset, che mostra un numero come fila di bit.
#include <bitset>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Ogni permesso è una potenza di 2, cioè un bit diverso.
    constexpr unsigned LETTURA = 4, SCRITTURA = 2, ESECUZIONE = 1;
    // | accende due bit.
    unsigned permessi = LETTURA | ESECUZIONE;
    // |= accende anche la scrittura.
    permessi |= SCRITTURA;
    // ~ rovescia i bit e &= li spegne: toglie l’esecuzione.
    permessi &= ~ESECUZIONE;
    // Scrive il numero e i suoi tre bit.
    std::cout << permessi << " " << std::bitset<3>(permessi) << "\n";
}
```
```uscita
6 110
```

## L’ordine dei byte {#endian}
Un intero visto come sequenza di byte: il meno significativo viene prima.

```esempio
// Mostra in quale ordine i quattro byte di un numero stanno in memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un numero in base 16, con quattro byte facili da riconoscere.
    std::uint32_t n = 0x11223344;
    // Guarda lo stesso numero come una fila di byte.
    const auto* byte = reinterpret_cast<const unsigned char*>(&n);
    // Li scrive nell’ordine in cui si trovano: il meno importante è il primo.
    for (int i = 0; i < 4; ++i) std::cout << std::hex << int(byte[i]) << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
44 33 22 11 
```

## Spazi fra i campi {#allineamento}
Un `double` deve cominciare a un multiplo di 8: il compilatore inserisce byte vuoti. L’ordine dei campi cambia la dimensione.

```esempio
// Mostra che l’ordine dei campi cambia lo spazio occupato da una struttura.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Un carattere, un numero di otto byte, un altro carattere: restano dei vuoti in mezzo.
struct Sparsa { char a; double b; char c; };
// Gli stessi campi con il più grande davanti: i vuoti si riducono.
struct Compatta { double b; char a, c; };

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Scrive le due dimensioni in byte.
    std::cout << sizeof(Sparsa) << " " << sizeof(Compatta) << "\n";
}
```
```uscita
24 16
```

## Com’è fatto un float {#float}
Segno, esponente e mantissa si leggono copiando i bit in un intero.

```esempio
// Apre un numero con la virgola e mostra le tre parti con cui è conservato: segno, esponente, mantissa.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge bitset, che mostra un numero come fila di bit.
#include <bitset>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>
// Aggiunge le funzioni per i testi in stile C.
#include <cstring>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un numero di quattro byte; la f indica il tipo float.
    float x = -6.25f;
    // Un intero della stessa dimensione.
    std::uint32_t bit;
    // memcpy() copia i byte così come sono.
    std::memcpy(&bit, &x, sizeof bit);
    // Il primo bit è il segno; gli otto seguenti sono l’esponente, conservato con 127 in più.
    std::cout << "segno " << (bit >> 31) << ", esponente " << int(bit >> 23 & 255) - 127
              // Gli ultimi 23 bit sono le cifre dopo la virgola.
              << ", mantissa " << std::bitset<23>(bit) << "\n";
}
```
```uscita
segno 1, esponente 2, mantissa 10010000000000000000000
```

## Interi che ricominciano {#traboccamento}
Un tipo senza segno di 8 bit ha 256 valori: dopo 255 viene 0.

```esempio
// Mostra che cosa succede quando un intero di otto bit supera il suo massimo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // uint8_t va da 0 a 255.
    std::uint8_t n = 250;
    // Scrive il numero e lo aumenta, otto volte: dopo 255 ricomincia da 0.
    for (int i = 0; i < 8; ++i) std::cout << int(n++) << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
250 251 252 253 254 255 0 1 
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la cifra, AND e OR il riporto: un bit alla volta si ricostruisce la somma.

```esempio
// Somma due numeri come fanno i circuiti: un bit alla volta, con il riporto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Riceve i due numeri.
int somma(int a, int b) {
    // All’inizio il riporto è 0 e il risultato è vuoto.
    int riporto = 0, risultato = 0;
    // Lavora dal bit meno importante al più importante.
    for (int k = 0; k < 16; ++k) {
        // Prende il bit k di ciascun numero.
        int x = a >> k & 1, y = b >> k & 1;
        // Il bit della somma è acceso se fra i due bit e il riporto ce n’è un numero dispari.
        risultato |= (x ^ y ^ riporto) << k;
        // C’è riporto se almeno due sono accesi.
        riporto = (x & y) | (riporto & (x ^ y));
    }
    // Restituisce la somma.
    return risultato;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova due somme.
    std::cout << somma(77, 55) << " " << somma(1234, 4321) << "\n";
}
```
```uscita
132 5555
```

## Un processore in miniatura {#processore}
Il ciclo prendi, riconosci, esegui su un programma di quattro istruzioni, con due registri.

```esempio
// Simula un processore in miniatura che calcola il fattoriale di 5 con tre tipi di istruzioni.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// enum class elenca le operazioni possibili.
enum class Op { Moltiplica, Sottrai, SaltaSeNonZero, Fine };
// Un’istruzione è fatta di un’operazione e di un valore.
struct Istruzione { Op op; int valore; };

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il programma: moltiplica, sottrae 1, torna all’inizio se n non è zero, poi finisce.
    std::vector<Istruzione> programma{{Op::Moltiplica, 0}, {Op::Sottrai, 1}, {Op::SaltaSeNonZero, 0}, {Op::Fine, 0}};
    // I registri a e n, e il conto dei passi.
    int a = 1, n = 5, passi = 0;
    // pc indica la prossima istruzione; continua fino a Fine.
    for (std::size_t pc = 0; programma[pc].op != Op::Fine; ++passi) {
        // Preleva l’istruzione e avanza.
        auto [op, valore] = programma[pc++];
        // Moltiplica a per n.
        if (op == Op::Moltiplica) a *= n;
        // Toglie il valore da n.
        else if (op == Op::Sottrai) n -= valore;
        // Il salto cambia pc: la prossima istruzione sarà quella indicata.
        else if (n != 0) pc = valore;
    }
    // Scrive il risultato e quanti passi sono serviti.
    std::cout << a << " in " << passi << " passi\n";
}
```
```uscita
120 in 15 passi
```

## Righe o colonne {#cache}
La stessa somma percorre la tabella in due modi. Per righe gli elementi vicini arrivano insieme nella cache.

```esempio vista="cache"
// Riempie una tabella e la somma riga per riga, l’ordine in cui i dati stanno in memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Una tabella di 16 per 16 interi, una riga dopo l’altra in memoria.
static int tabella[16][16];

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La somma parte da zero.
    int somma = 0;
    // Percorre le righe.
    for (int r = 0; r < 16; ++r)
        // Dentro ogni riga percorre le colonne e scrive un valore.
        for (int c = 0; c < 16; ++c) tabella[r][c] = r + c;
    // Percorre di nuovo le righe.
    for (int r = 0; r < 16; ++r)
        // Leggendo elementi vicini, la cache ha già pronti quelli che seguono.
        for (int c = 0; c < 16; ++c) somma += tabella[r][c];
    // Scrive la somma.
    std::cout << somma << "\n";
}
```
```uscita
3840
```
