---
titolo: Dentro il calcolatore
obiettivo: Bit, byte, allineamento, un processore in miniatura.
---

## Bit di un numero {#bitset}
`std::bitset` mostra le cifre binarie e ne conta gli uno.

```esempio
#include <iostream>
#include <bitset>

int main() {
    for (int n : {5, -5}) std::cout << n << " = " << std::bitset<8>(n) << "\n";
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
#include <iostream>
#include <bitset>

int main() {
    constexpr unsigned LETTURA = 4, SCRITTURA = 2, ESECUZIONE = 1;
    unsigned permessi = LETTURA | ESECUZIONE;
    permessi |= SCRITTURA;
    permessi &= ~ESECUZIONE;
    std::cout << permessi << " " << std::bitset<3>(permessi) << "\n";
}
```
```uscita
6 110
```

## L’ordine dei byte {#endian}
Un intero visto come sequenza di byte: il meno significativo viene prima.

```esempio
#include <iostream>
#include <cstdint>

int main() {
    std::uint32_t n = 0x11223344;
    const auto* byte = reinterpret_cast<const unsigned char*>(&n);
    for (int i = 0; i < 4; ++i) std::cout << std::hex << int(byte[i]) << " ";
    std::cout << "\n";
}
```
```uscita
44 33 22 11 
```

## Spazi fra i campi {#allineamento}
Un `double` deve cominciare a un multiplo di 8: il compilatore inserisce byte vuoti. L’ordine dei campi cambia la dimensione.

```esempio
#include <iostream>

struct Sparsa { char a; double b; char c; };
struct Compatta { double b; char a, c; };

int main() {
    std::cout << sizeof(Sparsa) << " " << sizeof(Compatta) << "\n";
}
```
```uscita
24 16
```

## Com’è fatto un float {#float}
Segno, esponente e mantissa si leggono copiando i bit in un intero.

```esempio
#include <iostream>
#include <bitset>
#include <cstdint>
#include <cstring>

int main() {
    float x = -6.25f;
    std::uint32_t bit;
    std::memcpy(&bit, &x, sizeof bit);
    std::cout << "segno " << (bit >> 31) << ", esponente " << int(bit >> 23 & 255) - 127
              << ", mantissa " << std::bitset<23>(bit) << "\n";
}
```
```uscita
segno 1, esponente 2, mantissa 10010000000000000000000
```

## Interi che ricominciano {#traboccamento}
Un tipo senza segno di 8 bit ha 256 valori: dopo 255 viene 0.

```esempio
#include <iostream>
#include <cstdint>

int main() {
    std::uint8_t n = 250;
    for (int i = 0; i < 8; ++i) std::cout << int(n++) << " ";
    std::cout << "\n";
}
```
```uscita
250 251 252 253 254 255 0 1 
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la cifra, AND e OR il riporto: un bit alla volta si ricostruisce la somma.

```esempio
#include <iostream>

int somma(int a, int b) {
    int riporto = 0, risultato = 0;
    for (int k = 0; k < 16; ++k) {
        int x = a >> k & 1, y = b >> k & 1;
        risultato |= (x ^ y ^ riporto) << k;
        riporto = (x & y) | (riporto & (x ^ y));
    }
    return risultato;
}

int main() {
    std::cout << somma(77, 55) << " " << somma(1234, 4321) << "\n";
}
```
```uscita
132 5555
```

## Un processore in miniatura {#processore}
Il ciclo prendi, riconosci, esegui su un programma di quattro istruzioni, con due registri.

```esempio
#include <iostream>
#include <vector>

enum class Op { Moltiplica, Sottrai, SaltaSeNonZero, Fine };
struct Istruzione { Op op; int valore; };

int main() {
    std::vector<Istruzione> programma{{Op::Moltiplica, 0}, {Op::Sottrai, 1}, {Op::SaltaSeNonZero, 0}, {Op::Fine, 0}};
    int a = 1, n = 5, passi = 0;
    for (std::size_t pc = 0; programma[pc].op != Op::Fine; ++passi) {
        auto [op, valore] = programma[pc++];
        if (op == Op::Moltiplica) a *= n;
        else if (op == Op::Sottrai) n -= valore;
        else if (n != 0) pc = valore;
    }
    std::cout << a << " in " << passi << " passi\n";
}
```
```uscita
120 in 15 passi
```

## Righe o colonne {#cache}
La stessa somma percorre la tabella in due modi. Per righe gli elementi vicini arrivano insieme nella cache.

```esempio vista="cache"
#include <iostream>

static int tabella[16][16];

int main() {
    int somma = 0;
    for (int r = 0; r < 16; ++r)
        for (int c = 0; c < 16; ++c) tabella[r][c] = r + c;
    for (int r = 0; r < 16; ++r)
        for (int c = 0; c < 16; ++c) somma += tabella[r][c];
    std::cout << somma << "\n";
}
```
```uscita
3840
```
