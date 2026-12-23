---
titolo: Due famiglie di processori
obiettivo: Confrontare x86 e ARM sullo stesso calcolo.
---
Quasi tutti i calcolatori usano uno di due insiemi di istruzioni. x86 nasce nel 1978 con un processore Intel e domina i computer da scrivania e i server; ARM nasce a metà degli anni Ottanta a Cambridge e lavora nei telefoni, nei tablet, in molti portatili e in un numero crescente di server. Un programma tradotto per l’uno non funziona sull’altro.

| | x86-64 | AArch64 |
|---|---|---|
| lunghezza di un’istruzione | da 1 a 15 byte | sempre 4 byte |
| registri di uso generale | 16 | 31 |
| operandi di una somma | due: `add rax, rbx` | tre: `add x0, x1, x2` |
| memoria nei calcoli | ammessa: `add rax, [v]` | esclusa: prima `ldr`, poi `add` |
| indirizzo di ritorno | sullo stack | nel registro `x30` |
| divisione per zero | eccezione | risultato 0 |

## Due filosofie

Negli anni Settanta la memoria era poca e i programmi si scrivevano spesso a mano: conveniva avere istruzioni ricche, che facessero molto in pochi byte. Questa impostazione fu chiamata CISC. Negli anni Ottanta alcuni gruppi di ricerca osservarono che i compilatori usavano quasi sempre le istruzioni più semplici, e proposero processori con poche istruzioni regolari, facili da eseguire in fretta: è l’impostazione RISC, da cui viene la R di ARM.

Oggi la distanza si è ridotta. Un processore x86 divide le istruzioni complesse in operazioni elementari simili a quelle RISC, e ARM ha aggiunto istruzioni composte. Le prestazioni dipendono molto più dal progetto interno che dall’insieme di istruzioni. Resta un vantaggio per la decodifica: con una lunghezza fissa il processore sa dove comincia ogni istruzione senza averla letta.

## Lo stesso calcolo

La somma di tre valori in memoria mostra le differenze della tabella.
:::r python cpp java
Il programma è identico su entrambi i processori: a cambiare sono le istruzioni prodotte dal compilatore o contenute nell’interprete. Per vederle si può aprire lo stesso esempio nei laboratori Assembly x86 e Assembly ARM.
:::
:::r
```esempio vista="istruzioni"
v <- c(121, 118, 124)
somma <- 0
for (x in v) somma <- somma + x
somma
```
```uscita
[1] 363
```
:::
:::python
```esempio vista="istruzioni"
v = [121, 118, 124]
somma = 0
for x in v:
    somma += x
print(somma)
```
```uscita
363
```
:::
:::cpp
```esempio vista="istruzioni"
#include <iostream>

int main() {
    int v[] = {121, 118, 124};
    int somma = 0;
    for (int x : v) somma += x;
    std::cout << somma << "\n";
}
```
```uscita
363
```
:::
:::java
```esempio vista="istruzioni"
public class Main {
    public static void main(String[] args) {
        int[] v = {121, 118, 124};
        int somma = 0;
        for (int x : v) somma += x;
        System.out.println(somma);
    }
}
```
```uscita
363
```
:::
:::assembly
```esempio vista="istruzioni"
section .data
v dq 121, 118, 124

section .text
global _start

_start:
    mov rbx, [v]                ; 8 byte
    add rbx, [v + 8]            ; legge e somma in una sola istruzione
    add rbx, [v + 16]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 363
```
:::
:::arm
```esempio vista="istruzioni"
.data
v: .quad 121, 118, 124

.text
.global _start

_start:
    ldr x0, =v                  // l'indirizzo non entra in un'istruzione
    ldp x1, x2, [x0]            // due letture in una volta
    ldr x3, [x0, #16]
    add x19, x1, x2             // i calcoli avvengono fra registri
    add x19, x19, x3

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 363
```
:::
:::assembly
Qui bastano tre istruzioni di 8 byte, 24 byte in tutto. In ARM ne servono cinque di 4 byte, più gli 8 byte dell’indirizzo di `v`: la vista **Istruzioni** mostra come si dividono.
:::
:::arm
Qui servono cinque istruzioni di 4 byte, più gli 8 byte dell’indirizzo di `v`. In x86 ne bastano tre di 8 byte: la vista **Istruzioni** mostra come si dividono.
:::
## Eseguire l’altro

Un programma per x86 può girare su un computer ARM se qualcuno traduce le sue istruzioni, prima dell’avvio oppure un pezzo alla volta durante l’esecuzione. È ciò che fanno i sistemi che accompagnano il passaggio da una famiglia all’altra. Un simulatore, come quello di questo laboratorio, compie invece in un programma ciò che il processore farebbe con i circuiti: è più lento e mostra ogni passaggio.
