---
titolo: Numeri che traboccano
obiettivo: Riconoscere un calcolo che supera il massimo e le conseguenze di una dimensione sbagliata.
---
Un registro ha un numero fisso di bit. Se un risultato non vi entra, i bit in più vanno perduti e resta un numero più piccolo, spesso del tutto plausibile. Il programma prosegue convinto di avere la risposta giusta.
:::python
In Python un `int` cresce quanto serve, quindi il problema non si presenta. Ricompare appena si usano dati di dimensione fissa: file binari, NumPy, protocolli di rete, codice scritto in altri linguaggi.
:::
:::r
In R un intero che supera il massimo diventa `NA` e un avviso lo segnala. I numeri ordinari hanno la virgola: oltre $2^{53}$ perdono le unità, senza alcun avviso.
:::
:::cpp
In C++ un tipo senza segno ricomincia da zero; superare il massimo di un tipo con segno è invece un comportamento non definito, su cui non si può contare in alcun modo.
:::
:::java
In Java un `int` ricomincia dal valore più negativo, sempre e senza avvisare.
:::
:::assembly arm
Il processore esegue l’operazione e annota l’accaduto nei flag. Guardarli è compito del programma.
:::
## Il caso classico

Un programma riceve il numero degli elementi, lo moltiplica per la dimensione di ciascuno e chiede al sistema la memoria necessaria. Con numeri a 32 bit basta un valore scelto con cura perché il prodotto torni piccolo: la memoria concessa è poca, gli elementi da scrivere sono moltissimi, e si ricade nell’errore della lezione precedente.
:::r
```esempio vista="perche"
elementi <- 1073741825                       # 2^30 + 1, un numero ricevuto da fuori
byte <- elementi * 4
byte
byte %% 2^32                                 # quanto resterebbe in 32 bit
```
```uscita
[1] 4294967300
[1] 4
```
:::
:::python
```esempio vista="bit"
elementi = 1_073_741_825            # 2**30 + 1, un numero ricevuto da fuori
byte = elementi * 4
print("byte necessari:", byte)
print("in 32 bit resta:", byte & 0xFFFFFFFF)
```
```uscita
byte necessari: 4294967300
in 32 bit resta: 4
```
:::
:::cpp
```esempio vista="bit"
#include <iostream>
#include <cstdint>

int main() {
    std::uint32_t elementi = 1073741825;      // 2^30 + 1, un numero ricevuto da fuori
    std::uint32_t byte = elementi * 4;
    std::cout << "byte richiesti: " << byte << "\n";
    std::cout << "byte necessari: " << std::uint64_t{elementi} * 4 << "\n";
}
```
```uscita
byte richiesti: 4
byte necessari: 4294967300
```
:::
:::java
```esempio vista="bit"
public class Main {
    public static void main(String[] args) {
        int elementi = 1_073_741_825;         // 2^30 + 1, un numero ricevuto da fuori
        int byteRichiesti = elementi * 4;
        System.out.println("byte richiesti: " + byteRichiesti);
        System.out.println("byte necessari: " + (long) elementi * 4);
    }
}
```
```uscita
byte richiesti: 4
byte necessari: 4294967300
```
:::
:::assembly
```esempio vista="bit"
section .text
global _start

_start:
    mov eax, 1073741825         ; 2^30 + 1, un numero ricevuto da fuori
    imul ecx, eax, 4            ; prodotto a 32 bit
    mov rbx, rcx                ; quello che resta
    mov r12, rax
    shl r12, 2                  ; quello che serviva, a 64 bit

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 4
r12 = 4294967300
```
:::
:::arm
```esempio vista="bit"
.text
.global _start

_start:
    ldr w0, =1073741825         // 2^30 + 1, un numero ricevuto da fuori
    mov w1, #4
    mul w19, w0, w1             // prodotto a 32 bit: quello che resta
    umull x20, w0, w1           // quello che serviva, a 64 bit

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 4
x20 = 4294967300
```
:::
Quattro byte al posto di quattro miliardi.

## Controllare prima

Il controllo non può avvenire dopo il calcolo, quando l’informazione è già perduta. Si divide il massimo per uno dei fattori e si confronta con l’altro: la divisione non può traboccare.
:::r
```esempio vista="perche"
dimensione <- function(elementi, ciascuno, massimo = 2^32 - 1) {
  if (elementi > massimo %/% ciascuno) return(NA)
  elementi * ciascuno
}
dimensione(1000, 4)
dimensione(1073741825, 4)
```
```uscita
[1] 4000
[1] NA
```
:::
:::python
```esempio vista="perche"
def dimensione(elementi, ciascuno, massimo=2**32 - 1):
    if elementi > massimo // ciascuno:
        return None
    return elementi * ciascuno

print(dimensione(1000, 4))
print(dimensione(1_073_741_825, 4))
```
```uscita
4000
None
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <string>
#include <optional>
#include <cstdint>
#include <limits>

std::optional<std::uint32_t> dimensione(std::uint32_t elementi, std::uint32_t ciascuno) {
    if (ciascuno != 0 && elementi > std::numeric_limits<std::uint32_t>::max() / ciascuno) return std::nullopt;
    return elementi * ciascuno;
}

int main() {
    for (std::uint32_t elementi : {1000u, 1073741825u}) {
        auto byte = dimensione(elementi, 4);
        std::cout << elementi << ": " << (byte ? std::to_string(*byte) : "rifiutato") << "\n";
    }
}
```
```uscita
1000: 4000
1073741825: rifiutato
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int dimensione(int elementi, int ciascuno) {
        return Math.multiplyExact(elementi, ciascuno);     // eccezione se non entra
    }

    public static void main(String[] args) {
        for (int elementi : new int[] {1000, 1_073_741_825}) {
            try {
                System.out.println(elementi + ": " + dimensione(elementi, 4));
            } catch (ArithmeticException errore) {
                System.out.println(elementi + ": rifiutato");
            }
        }
    }
}
```
```uscita
1000: 4000
1073741825: rifiutato
```
:::
:::assembly
```esempio vista="perche"
section .text
global _start

; dimensione: edi * 4 a 32 bit, oppure -1 se il prodotto non entra
dimensione:
    mov eax, edi
    mov ecx, 4
    mul ecx                 ; edx riceve la metà alta del prodotto
    jc .rifiuta             ; CF = 1: la metà alta non è vuota
    ret
.rifiuta:
    mov rax, -1
    ret

_start:
    mov edi, 1000
    call dimensione
    mov rbx, rax
    mov edi, 1073741825
    call dimensione
    mov r12, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 4000
r12 = -1
```
:::
:::arm
```esempio vista="perche"
.text
.global _start

// dimensione: w0 * 4 a 32 bit, oppure -1 se il prodotto non entra
dimensione:
    mov w1, #4
    umull x0, w0, w1        // prodotto intero, a 64 bit
    lsr x2, x0, #32
    cbz x2, 1f              // metà alta vuota: entra
    mov x0, #-1
1:  ret

_start:
    mov w0, #1000
    bl dimensione
    mov x19, x0
    ldr w0, =1073741825
    bl dimensione
    mov x20, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 4000
x20 = -1
```
:::
## Altri casi frequenti

- **Un numero negativo dove si aspettava una quantità.** Se la lunghezza è un intero con segno, −1 supera il controllo «minore di 100» e, letto poi senza segno, diventa il numero più grande possibile.
- **Una conversione che accorcia.** Copiare un valore a 64 bit in una variabile a 32 ne butta la metà alta: 4 294 967 297 diventa 1.
- **Un contatore che ricomincia.** Un contatore a 32 bit di millisecondi torna a zero dopo circa 49 giorni: i programmi che confrontano due istanti devono prevederlo.
- **La virgola nei soldi.** Gli importi si contano in centesimi, con numeri interi, oppure con un tipo decimale.
