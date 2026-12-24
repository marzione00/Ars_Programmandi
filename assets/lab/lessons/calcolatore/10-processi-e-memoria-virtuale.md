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
# Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

# La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
tabella <- c(7, 3, 9, 5)
# L’indirizzo da tradurre, scritto in base sedici.
indirizzo <- strtoi("2ABC", 16)
# La divisione per 4096 dà il numero della pagina.
pagina <- indirizzo %/% 4096
# Il resto è la distanza dentro la pagina, che non cambia.
distanza <- indirizzo %% 4096
# Cerca la pagina fisica e vi aggiunge la distanza; + 1 perché in R si conta da 1.
fisico <- tabella[pagina + 1] * 4096 + distanza
# %X scrive un numero in base sedici.
sprintf("pagina %d, distanza %X, fisico %X", as.integer(pagina), as.integer(distanza), as.integer(fisico))
```
```uscita
[1] "pagina 2, distanza ABC, fisico 9ABC"
```
:::
:::python
```esempio vista="bit"
# Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

# La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
tabella = [7, 3, 9, 5]
# L’indirizzo da tradurre, scritto in base sedici.
indirizzo = 0x2ABC
# Togliere gli ultimi 12 bit equivale a dividere per 4096: resta il numero della pagina.
pagina = indirizzo >> 12
# Gli ultimi 12 bit sono la distanza dentro la pagina, che non cambia.
distanza = indirizzo & 0xFFF
# Unisce la pagina fisica e la distanza.
fisico = tabella[pagina] << 12 | distanza
# :X scrive un numero in base sedici.
print(f"pagina {pagina}, distanza {distanza:X}, fisico {fisico:X}")
```
```uscita
pagina 2, distanza ABC, fisico 9ABC
```
:::
:::cpp
```esempio vista="bit"
// Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
    unsigned tabella[] = {7, 3, 9, 5};
    // L’indirizzo da tradurre, scritto in base sedici.
    unsigned indirizzo = 0x2ABC;
    // Togliere gli ultimi 12 bit equivale a dividere per 4096: resta il numero della pagina.
    unsigned pagina = indirizzo >> 12;
    // Gli ultimi 12 bit sono la distanza dentro la pagina, che non cambia.
    unsigned distanza = indirizzo & 0xFFF;
    // Unisce la pagina fisica e la distanza.
    unsigned fisico = tabella[pagina] << 12 | distanza;
    // std::hex scrive i numeri in base sedici.
    std::cout << "pagina " << pagina << std::hex << std::uppercase << ", distanza " << distanza << ", fisico " << fisico << "\n";
}
```
```uscita
pagina 2, distanza ABC, fisico 9ABC
```
:::
:::java
```esempio vista="bit"
// Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
        int[] tabella = {7, 3, 9, 5};
        // L’indirizzo da tradurre, scritto in base sedici.
        int indirizzo = 0x2ABC;
        // Togliere gli ultimi 12 bit equivale a dividere per 4096: resta il numero della pagina.
        int pagina = indirizzo >> 12;
        // Gli ultimi 12 bit sono la distanza dentro la pagina, che non cambia.
        int distanza = indirizzo & 0xFFF;
        // Unisce la pagina fisica e la distanza.
        int fisico = tabella[pagina] << 12 | distanza;
        // %X scrive un numero in base sedici.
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
; Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
tabella dq 7, 3, 9, 5

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; L’indirizzo da tradurre.
    mov rax, 0x2ABC
    ; Ne fa una copia.
    mov rbx, rax
    ; Toglie gli ultimi 12 bit: resta il numero della pagina.
    shr rbx, 12
    ; Un’altra copia.
    mov r12, rax
    ; Gli ultimi 12 bit sono la distanza dentro la pagina, che non cambia.
    and r12, 0xFFF
    ; Cerca la pagina fisica nella tabella.
    mov r13, [tabella + rbx*8]
    ; La rimette al suo posto, 12 bit più in alto.
    shl r13, 12
    ; Vi unisce la distanza: ecco l’indirizzo fisico.
    or r13, r12

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Traduce un indirizzo del programma in un indirizzo della memoria vera, come fa il processore a ogni lettura.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La tabella delle pagine: le pagine 0, 1, 2, 3 del programma si trovano nelle pagine fisiche 7, 3, 9, 5.
tabella: .quad 7, 3, 9, 5

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo da tradurre.
    mov x0, #0x2ABC
    // Toglie gli ultimi 12 bit: resta il numero della pagina.
    lsr x19, x0, #12
    // Gli ultimi 12 bit sono la distanza dentro la pagina, che non cambia.
    and x20, x0, #0xFFF
    // L’indirizzo della tabella.
    ldr x1, =tabella
    // Cerca la pagina fisica.
    ldr x21, [x1, x19, lsl #3]
    // La rimette al suo posto e vi unisce la distanza: ecco l’indirizzo fisico.
    orr x21, x20, x21, lsl #12

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
