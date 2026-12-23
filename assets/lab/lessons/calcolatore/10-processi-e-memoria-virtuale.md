---
titolo: Processi e memoria virtuale
obiettivo: Tradurre un indirizzo virtuale e capire che cosa separa un programma dall’altro.
---
Decine di programmi sono in memoria nello stesso momento, eppure ciascuno si comporta come se la RAM fosse tutta sua. L’indirizzo che un programma usa è virtuale: prima di raggiungere la RAM viene tradotto in un indirizzo fisico. Due programmi possono usare lo stesso indirizzo virtuale e trovarvi dati diversi.

## Pagine

La memoria è divisa in pagine, di solito da 4096 byte. Un indirizzo si divide quindi in due parti: i 12 bit bassi dicono la posizione dentro la pagina e non cambiano, gli altri sono il numero della pagina virtuale. Il sistema operativo tiene per ogni processo una tabella che associa a ogni pagina virtuale una pagina fisica. La traduzione è affidata a un circuito del processore, l’unità di gestione della memoria.

Il programma traduce l’indirizzo `0x2ABC` con una tabella di quattro pagine.
:::r
```esempio vista="perche"
tabella <- c(7, 3, 9, 5)                     # pagine fisiche delle pagine 0, 1, 2, 3
indirizzo <- strtoi("2ABC", 16)
pagina <- indirizzo %/% 4096
distanza <- indirizzo %% 4096
fisico <- tabella[pagina + 1] * 4096 + distanza
sprintf("pagina %d, distanza %X, fisico %X", as.integer(pagina), as.integer(distanza), as.integer(fisico))
```
```uscita
[1] "pagina 2, distanza ABC, fisico 9ABC"
```
:::
:::python
```esempio vista="bit"
tabella = [7, 3, 9, 5]          # pagine fisiche delle pagine 0, 1, 2, 3
indirizzo = 0x2ABC
pagina = indirizzo >> 12
distanza = indirizzo & 0xFFF
fisico = tabella[pagina] << 12 | distanza
print(f"pagina {pagina}, distanza {distanza:X}, fisico {fisico:X}")
```
```uscita
pagina 2, distanza ABC, fisico 9ABC
```
:::
:::cpp
```esempio vista="bit"
#include <iostream>
#include <algorithm>

int main() {
    unsigned tabella[] = {7, 3, 9, 5};    // pagine fisiche delle pagine 0, 1, 2, 3
    unsigned indirizzo = 0x2ABC;
    unsigned pagina = indirizzo >> 12;
    unsigned distanza = indirizzo & 0xFFF;
    unsigned fisico = tabella[pagina] << 12 | distanza;
    std::cout << "pagina " << pagina << std::hex << std::uppercase << ", distanza " << distanza << ", fisico " << fisico << "\n";
}
```
```uscita
pagina 2, distanza ABC, fisico 9ABC
```
:::
:::java
```esempio vista="bit"
public class Main {
    public static void main(String[] args) {
        int[] tabella = {7, 3, 9, 5};     // pagine fisiche delle pagine 0, 1, 2, 3
        int indirizzo = 0x2ABC;
        int pagina = indirizzo >> 12;
        int distanza = indirizzo & 0xFFF;
        int fisico = tabella[pagina] << 12 | distanza;
        System.out.println(String.format("pagina %d, distanza %X, fisico %X", pagina, distanza, fisico));
    }
}
```
```uscita
pagina 2, distanza ABC, fisico 9ABC
```
:::
:::assembly
```esempio vista="bit"
section .data
tabella dq 7, 3, 9, 5       ; pagine fisiche delle pagine 0, 1, 2, 3

section .text
global _start

_start:
    mov rax, 0x2ABC
    mov rbx, rax
    shr rbx, 12                 ; numero della pagina virtuale
    mov r12, rax
    and r12, 0xFFF              ; distanza dentro la pagina
    mov r13, [tabella + rbx*8]
    shl r13, 12
    or r13, r12                 ; indirizzo fisico

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 2
r12 = 2748
r13 = 39612
```
:::
:::arm
```esempio vista="bit"
.data
tabella: .quad 7, 3, 9, 5   // pagine fisiche delle pagine 0, 1, 2, 3

.text
.global _start

_start:
    mov x0, #0x2ABC
    lsr x19, x0, #12            // numero della pagina virtuale
    and x20, x0, #0xFFF         // distanza dentro la pagina
    ldr x1, =tabella
    ldr x21, [x1, x19, lsl #3]
    orr x21, x20, x21, lsl #12  // indirizzo fisico

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 2748
x21 = 39612
```
:::
:::assembly arm
Il terzo registro contiene 39612, cioè `0x9ABC`: la distanza è rimasta `ABC`, la pagina 2 è diventata la 9.
:::
:::r python cpp java
La distanza `ABC` è rimasta uguale, la pagina 2 è diventata la 9.
:::
Consultare la tabella a ogni accesso raddoppierebbe le letture. Il processore conserva perciò le ultime traduzioni in una piccola memoria velocissima, il TLB: quasi sempre la traduzione è già lì.

## Una tabella che protegge

Accanto a ogni pagina la tabella annota che cosa è permesso: leggere, scrivere, eseguire. Un programma non può nominare la memoria di un altro, perché nella sua tabella quelle pagine non compaiono. Le pagine delle istruzioni ammettono lettura ed esecuzione, quelle dei dati lettura e scrittura: nessuna pagina ordinaria permette insieme di scrivere e di eseguire. Quando un accesso viola queste regole il processore genera un’eccezione e il kernel chiude il programma: è l’errore di segmentazione.

Il sistema operativo colloca inoltre stack, heap e librerie a indirizzi scelti a caso a ogni avvio. Chi volesse sfruttare un errore di memoria non sa dove si trovi ciò che cerca.

## Più memoria di quella che c’è

Una pagina può non essere nella RAM. Il primo accesso genera un’eccezione, il kernel legge la pagina dal disco, aggiorna la tabella e fa ripetere l’istruzione; il programma non se ne accorge. In questo modo un file eseguibile viene caricato un pezzo alla volta e, quando la RAM è piena, le pagine meno usate vanno sul disco. Un disco veloce è comunque centinaia di volte più lento della RAM: se la memoria richiesta supera di molto quella disponibile il calcolatore passa il tempo a spostare pagine.

## Che cos’è un processo

Un processo è un programma in esecuzione con tutto ciò che gli appartiene: la tabella delle pagine, i file aperti, i valori dei registri, un numero che lo identifica. Quando il suo turno finisce il kernel salva i registri, carica quelli di un altro processo e ne attiva la tabella. Lo scambio dura pochi milionesimi di secondo e avviene molte volte al secondo: per questo sembra che tutti lavorino insieme anche con un solo nucleo.
