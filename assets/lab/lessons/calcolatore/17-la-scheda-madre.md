---
titolo: La scheda madre e le sue strade
obiettivo: Riconoscere i componenti di un calcolatore e le linee che li collegano.
---
Un processore da solo non può fare nulla: gli servono una memoria da cui leggere, un disco che conservi i programmi, qualcosa che mostri i risultati. La scheda madre tiene insieme questi pezzi. È una lastra di fibra di vetro con diversi strati di rame, e in ogni strato sono incise le piste che portano segnali e corrente da un componente all’altro.

| Componente | Compito |
|---|---|
| processore | esegue le istruzioni; contiene i nuclei, le cache e i controllori di memoria e di PCI Express |
| moduli di RAM | tengono programmi e dati in uso |
| disco | conserva programmi e dati senza corrente |
| scheda grafica | calcola i punti dell’immagine |
| chipset | raccoglie i dispositivi lenti: tastiera, rete, suono, altri dischi |
| firmware | contiene il primo programma eseguito all’accensione |
| regolatori | trasformano i 12 volt dell’alimentatore nelle tensioni dei chip |

Nella vista **Scheda madre** questi componenti si accendono quando il programma li fa lavorare. Un tocco su uno di essi ne mostra l’interno.

## Le strade

Un tempo tutti i componenti condividevano lo stesso gruppo di fili, il bus, e parlavano uno alla volta. Oggi quasi ogni coppia ha un collegamento proprio.

- **Il canale di memoria** ha 64 fili di dati per modulo, che lavorano insieme, più quelli per indirizzi e comandi. È il più veloce, e le sue piste devono essere corte e tutte della stessa lunghezza: per questo la RAM sta accanto al processore.
- **PCI Express** collega scheda grafica e dischi. È fatto di corsie indipendenti: ognuna trasmette un bit dopo l’altro su una coppia di fili per ciascuna direzione, e chi ha bisogno di più ne usa di più. Un disco ne ha quattro, una scheda grafica sedici.
- **USB** arriva fino all’esterno e accetta dispositivi collegati a calcolatore acceso.

Il programma calcola quanto impiegano due gigabyte a percorrere quattro strade, alla velocità massima di ciascuna.
:::r
```esempio vista="scheda"
# Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

# I megabyte da spostare.
dati <- 2000
# Quanti megabyte al secondo passano su ogni strada.
strade <- c(ram = 89600, disco = 7800, usb3 = 500, usb2 = 60)
# Dati diviso velocità dà i secondi; per 1000 diventano millesimi.
round(dati * 1000 / strade)
```
```uscita
  ram disco  usb3  usb2 
   22   256  4000 33333 
```
:::
:::python
```esempio vista="scheda"
# Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

# I megabyte da spostare.
dati = 2000
# Quanti megabyte al secondo passano su ogni strada.
strade = {"RAM": 89600, "disco": 7800, "USB 3": 500, "USB 2": 60}
# Esamina una strada alla volta.
for nome, velocita in strade.items():
    # Dati diviso velocità dà i secondi; per 1000 diventano millesimi.
    print(nome, dati * 1000 // velocita, "ms")
```
```uscita
RAM 22 ms
disco 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::cpp
```esempio vista="scheda"
// Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I nomi delle strade.
    const char* nomi[] = {"RAM", "disco", "USB 3", "USB 2"};
    // Quanti megabyte al secondo passano su ciascuna.
    int velocita[] = {89600, 7800, 500, 60};
    // I megabyte da spostare.
    int dati = 2000;
    // Esamina una strada alla volta.
    for (int i = 0; i < 4; ++i)
        // Dati diviso velocità dà i secondi; per 1000 diventano millesimi.
        std::cout << nomi[i] << " " << dati * 1000 / velocita[i] << " ms\n";
}
```
```uscita
RAM 22 ms
disco 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::java
```esempio vista="scheda"
// Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I nomi delle strade.
        String[] nomi = {"RAM", "disco", "USB 3", "USB 2"};
        // Quanti megabyte al secondo passano su ciascuna.
        int[] velocita = {89600, 7800, 500, 60};
        // I megabyte da spostare.
        int dati = 2000;
        // Esamina una strada alla volta.
        for (int i = 0; i < nomi.length; i++)
            // Dati diviso velocità dà i secondi; per 1000 diventano millesimi.
            System.out.println(nomi[i] + " " + dati * 1000 / velocita[i] + " ms");
    }
}
```
```uscita
RAM 22 ms
disco 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::assembly
```esempio vista="scheda"
; Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; I megabyte al secondo di RAM, disco, USB 3 e USB 2.
velocita dq 89600, 7800, 500, 60

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; 2000 megabyte per 1000: così il risultato è già in millesimi di secondo.
    mov rbx, 2000000
    ; Il numero da dividere va in rax.
    mov rax, rbx
    ; Azzera la parte alta: un registro in XOR con sé stesso dà zero.
    xor rdx, rdx
    ; Divide per la velocità della RAM.
    div qword [velocita]
    ; Il tempo della RAM, 22 millesimi.
    mov r12, rax
    ; Riprende il numero da dividere.
    mov rax, rbx
    ; Azzera la parte alta.
    xor rdx, rdx
    ; Divide per la velocità del disco.
    div qword [velocita + 8]
    ; Il tempo del disco.
    mov r13, rax
    ; Riprende il numero da dividere.
    mov rax, rbx
    ; Azzera la parte alta.
    xor rdx, rdx
    ; Divide per la velocità di USB 3.
    div qword [velocita + 16]
    ; Il tempo di USB 3.
    mov r14, rax
    ; Riprende il numero da dividere.
    mov rax, rbx
    ; Azzera la parte alta.
    xor rdx, rdx
    ; Divide per la velocità di USB 2.
    div qword [velocita + 24]
    ; Il tempo di USB 2: più di mezzo minuto.
    mov r15, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
r12 = 22
r13 = 256
r14 = 4000
r15 = 33333
```
:::
:::arm
```esempio vista="scheda"
// Calcola quanto dura lo spostamento di due gigabyte lungo le diverse strade della scheda madre.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// I megabyte al secondo di RAM, disco, USB 3 e USB 2.
velocita: .quad 89600, 7800, 500, 60

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // 2000 megabyte per 1000: così il risultato è già in millesimi di secondo.
    ldr x0, =2000000
    // L’indirizzo delle velocità.
    ldr x1, =velocita
    // Legge le prime due.
    ldp x2, x3, [x1]
    // Legge le altre due.
    ldp x4, x5, [x1, #16]
    // Il tempo della RAM, 22 millesimi.
    udiv x19, x0, x2
    // Il tempo del disco.
    udiv x20, x0, x3
    // Il tempo di USB 3.
    udiv x21, x0, x4
    // Il tempo di USB 2: più di mezzo minuto.
    udiv x22, x0, x5

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 22
x20 = 256
x21 = 4000
x22 = 33333
```
:::

Questi numeri riguardano la quantità trasportata in un secondo, la banda. L’attesa prima che arrivi il primo byte è un’altra cosa, e si chiama latenza: la RAM risponde dopo circa cinquanta miliardesimi di secondo, un disco dopo quasi centomila. Una strada può essere larga e lontana nello stesso tempo.

## Anche la distanza conta

In un ciclo di un processore a 4 GHz, un quarto di miliardesimo di secondo, un segnale percorre nel rame circa quattro centimetri. Una domanda alla RAM e la sua risposta costano già alcuni cicli di solo viaggio, senza contare il lavoro del modulo. È uno dei motivi per cui le cache stanno dentro il processore.

## Chi muove i dati

Se ogni byte di un file passasse dai registri, un nucleo resterebbe occupato per tutta la copia. I dispositivi veloci fanno da soli: il kernel indica una zona della RAM, il disco vi deposita i dati e avvisa alla fine con un’interruzione. Si chiama accesso diretto alla memoria, in sigla DMA. Nella vista **Scheda madre**, quando un programma apre un file, il pacchetto va dal disco alla RAM senza toccare i nuclei.

Un dispositivo che può scrivere nella RAM può anche leggere ciò che non gli appartiene. Per questo fra dispositivi e memoria lavora un controllore, detto IOMMU, che lascia raggiungere a ciascuno soltanto le pagine indicate dal kernel.

## Una scheda sola

Un telefono, o uno dei piccoli calcolatori usati per imparare l’elettronica, ha gli stessi componenti disposti in un altro modo. Un solo chip contiene i nuclei, la grafica e quasi tutti i controllori; la RAM è saldata accanto; al posto del disco c’è una piccola scheda di memoria. Le distanze sono minime e i consumi bassi, ma nulla si può sostituire. È il disegno che accompagna i programmi in assembly ARM.
