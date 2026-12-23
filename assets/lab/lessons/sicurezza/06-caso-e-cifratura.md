---
titolo: Il caso e la cifratura
obiettivo: Distinguere i numeri casuali dai numeri imprevedibili e vedere come si nasconde un messaggio.
---
Un calcolatore esegue istruzioni: dati gli stessi valori di partenza arriva sempre allo stesso risultato. I numeri «casuali» di quasi tutti i linguaggi escono da una formula che parte da un numero, il seme. Per una simulazione è un vantaggio, perché l’esperimento si può ripetere. Per un codice segreto è un disastro.

## Prevedere il prossimo numero

Il generatore dell’esempio moltiplica il valore precedente, aggiunge una costante e conserva 31 bit. Chi conosce la formula, che è pubblica, e osserva un solo valore, sa calcolare tutti i seguenti.
:::r
```esempio vista="perche"
# x * 1103515245 + 12345, ultimi 31 bit: a pezzi, per non perdere cifre
prossimo <- function(x) {
  alto <- x %/% 65536
  basso <- x %% 65536
  ((alto * 1103515245) %% 32768 * 65536 + basso * 1103515245 + 12345) %% 2^31
}
osservato <- prossimo(2026)
previsto <- prossimo(osservato)              # chi osserva conosce la formula
effettivo <- prossimo(prossimo(2026))
c(osservato, previsto, effettivo)
```
```uscita
[1] 191421147 783686008 783686008
```
:::
:::python
```esempio vista="perche"
def prossimo(x):
    return (x * 1103515245 + 12345) % 2**31

osservato = prossimo(2026)
previsto = prossimo(osservato)          # chi osserva conosce la formula
effettivo = prossimo(prossimo(2026))
print(osservato, previsto, effettivo, previsto == effettivo)
```
```uscita
191421147 783686008 783686008 True
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <cstdint>

std::uint32_t prossimo(std::uint32_t x) { return (x * 1103515245u + 12345u) & 0x7FFFFFFF; }

int main() {
    std::uint32_t osservato = prossimo(2026);
    std::uint32_t previsto = prossimo(osservato);      // chi osserva conosce la formula
    std::uint32_t effettivo = prossimo(prossimo(2026));
    std::cout << osservato << " " << previsto << " " << effettivo << "\n";
}
```
```uscita
191421147 783686008 783686008
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int prossimo(int x) { return (x * 1103515245 + 12345) & 0x7FFFFFFF; }

    public static void main(String[] args) {
        int osservato = prossimo(2026);
        int previsto = prossimo(osservato);          // chi osserva conosce la formula
        int effettivo = prossimo(prossimo(2026));
        System.out.println(osservato + " " + previsto + " " + effettivo);
    }
}
```
```uscita
191421147 783686008 783686008
```
:::
:::assembly
```esempio vista="perche"
section .text
global _start

prossimo:
    imul eax, edi, 1103515245
    add eax, 12345
    and eax, 0x7FFFFFFF
    ret

_start:
    mov edi, 2026
    call prossimo
    mov rbx, rax                ; osservato
    mov edi, eax
    call prossimo
    mov r12, rax                ; previsto da chi conosce la formula
    mov edi, 2026
    call prossimo
    mov edi, eax
    call prossimo
    mov r13, rax                ; effettivo

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 191421147
r12 = 783686008
r13 = 783686008
```
:::
:::arm
```esempio vista="perche"
.text
.global _start

prossimo:
    ldr w1, =1103515245
    ldr w2, =12345
    madd w0, w0, w1, w2
    and w0, w0, #0x7FFFFFFF
    ret

_start:
    mov w0, #2026
    bl prossimo
    mov w19, w0                 // osservato
    bl prossimo
    mov w20, w0                 // previsto da chi conosce la formula
    mov w0, #2026
    bl prossimo
    bl prossimo
    mov w21, w0                 // effettivo

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 191421147
x20 = 783686008
x21 = 783686008
```
:::
Per codici di accesso, chiavi e password provvisorie serve un generatore crittografico. Il sistema operativo lo alimenta con fenomeni che nessuno può prevedere, come gli istanti esatti delle interruzioni e il rumore di alcuni circuiti.
:::python
In Python è il modulo `secrets`; `random` è per i giochi e le simulazioni.
:::
:::java
In Java è la classe `SecureRandom`; `Random` e `Math.random` sono prevedibili.
:::
:::cpp
In C++ la libreria standard non lo garantisce: si usa una funzione del sistema, come `getrandom` su Linux, oppure una libreria crittografica.
:::
:::r
In R si usa il pacchetto `openssl`, con `rand_bytes`; `sample` e `runif` sono per la statistica.
:::
:::assembly
Su Linux il servizio 318, `getrandom`, riempie un’area di memoria con byte imprevedibili e risponde quanti ne ha scritti. A ogni esecuzione il segreto è diverso.

```esempio vista="sistema"
section .bss
segreto resb 8

section .text
global _start

_start:
    mov rax, 318            ; getrandom
    mov rdi, segreto
    mov rsi, 8              ; quanti byte
    mov rdx, 0
    syscall
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 8
```
:::
:::arm
Su Linux il servizio 278, `getrandom`, riempie un’area di memoria con byte imprevedibili e risponde quanti ne ha scritti. A ogni esecuzione il segreto è diverso.

```esempio vista="sistema"
.bss
segreto: .skip 8

.text
.global _start

_start:
    mov x8, #278                // getrandom
    ldr x0, =segreto
    mov x1, #8                  // quanti byte
    mov x2, #0
    svc #0
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 8
```
:::
## Nascondere un messaggio

Lo XOR ha una proprietà utile: applicato due volte con la stessa chiave restituisce il valore di partenza. Se la chiave è casuale, lunga quanto il messaggio e usata una volta sola, il testo cifrato non contiene alcuna informazione sul messaggio.
:::r
```esempio vista="bit"
messaggio <- charToRaw("domani")
chiave <- as.raw(c(23, 201, 88, 14, 170, 61))
cifrato <- xor(messaggio, chiave)
cifrato
rawToChar(xor(cifrato, chiave))
```
```uscita
[1] 73 a6 35 6f c4 54
[1] "domani"
```
:::
:::python
```esempio vista="bit"
messaggio = b"domani"
chiave = bytes([23, 201, 88, 14, 170, 61])
cifrato = bytes(m ^ c for m, c in zip(messaggio, chiave))
print(cifrato.hex(" "))
print(bytes(x ^ c for x, c in zip(cifrato, chiave)).decode())
```
```uscita
73 a6 35 6f c4 54
domani
```
:::
:::cpp
```esempio vista="bit"
#include <iostream>
#include <string>

int main() {
    std::string testo = "domani";
    const unsigned char chiave[] = {23, 201, 88, 14, 170, 61};
    for (int i = 0; i < 6; ++i) testo[i] ^= chiave[i];
    for (unsigned char c : testo) std::cout << std::hex << int(c) << " ";
    for (int i = 0; i < 6; ++i) testo[i] ^= chiave[i];
    std::cout << "\n" << testo << "\n";
}
```
```uscita
73 a6 35 6f c4 54 
domani
```
:::
:::java
```esempio vista="bit"
public class Main {
    public static void main(String[] args) {
        byte[] testo = "domani".getBytes();
        int[] chiave = {23, 201, 88, 14, 170, 61};
        for (int i = 0; i < 6; i++) testo[i] ^= chiave[i];
        for (byte b : testo) System.out.print(Integer.toHexString(b & 255) + " ");
        for (int i = 0; i < 6; i++) testo[i] ^= chiave[i];
        System.out.println("\n" + new String(testo));
    }
}
```
```uscita
73 a6 35 6f c4 54 
domani
```
:::
:::assembly
```esempio vista="bit"
section .data
testo db "domani", 10
chiave db 23, 201, 88, 14, 170, 61

section .text
global _start

cifra:
    mov rcx, 0
.giro:
    mov al, [chiave + rcx]
    xor [testo + rcx], al
    inc rcx
    cmp rcx, 6
    jl .giro
    ret

_start:
    call cifra
    mov rbx, [testo]            ; ora è illeggibile
    call cifra                  ; la stessa operazione lo riporta com'era
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, 7
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
domani
```
:::
:::arm
```esempio vista="bit"
.data
testo: .ascii "domani\n"
chiave: .byte 23, 201, 88, 14, 170, 61

.text
.global _start

cifra:
    ldr x1, =testo
    ldr x2, =chiave
    mov x3, #6
1:  ldrb w4, [x1]
    ldrb w5, [x2], #1
    eor w4, w4, w5
    strb w4, [x1], #1
    subs x3, x3, #1
    b.ne 1b
    ret

_start:
    bl cifra
    ldr x1, =testo
    ldr w19, [x1]               // ora è illeggibile
    bl cifra                    // la stessa operazione lo riporta com'era
    mov x0, #1
    ldr x1, =testo
    mov x2, #7
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
domani
```
:::
Se la stessa chiave viene usata per due messaggi la protezione crolla: lo XOR dei due testi cifrati elimina la chiave e lascia lo XOR dei due messaggi, da cui spesso si ricostruiscono entrambi. È accaduto più volte nella storia.

## Come si fa davvero

Una chiave lunga quanto il messaggio è scomoda. I cifrari moderni, come AES e ChaCha20, partono da una chiave breve, per esempio di 256 bit, e da un numero diverso per ogni messaggio, e ne ricavano una sequenza che nessuno sa distinguere dal caso. Aggiungono un codice di autenticazione, che rivela qualunque modifica.

Per scambiarsi la chiave senza essersi mai incontrati si usa la crittografia a chiave pubblica: ognuno ha una chiave da diffondere e una da tenere nascosta, e ciò che si cifra con la prima si legge soltanto con la seconda. La sicurezza poggia su problemi matematici per cui non si conosce una soluzione rapida. Un calcolatore quantistico abbastanza grande ne risolverebbe alcuni: per questo sono già in uso nuovi metodi, detti post-quantistici.

La regola pratica è una sola: gli algoritmi si prendono da una libreria conosciuta. Un cifrario inventato da soli sembra sicuro al suo autore perché l’autore non sa come romperlo.
