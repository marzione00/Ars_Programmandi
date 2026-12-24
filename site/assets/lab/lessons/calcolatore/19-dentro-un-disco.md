---
titolo: Dentro un disco
obiettivo: Capire come un disco conserva i dati e perché non riscrive mai nello stesso punto.
---
Un disco deve conservare i bit senza corrente. La memoria flash lo fa intrappolando elettroni in una zona isolata di ogni cella: ce ne sono pochi o molti, e la quantità cambia la tensione necessaria per accendere il transistor. Leggere significa provare alcune tensioni e vedere quale basta. Una cella che distingue due livelli contiene un bit; con otto livelli ne contiene tre, con sedici quattro, al prezzo di letture più lente e di una vita più breve.

## Pagine e blocchi

Le celle si leggono e si scrivono a pagine, di solito da 16 KiB, ma si cancellano soltanto a blocchi di centinaia o migliaia di pagine. Una pagina già scritta non si può modificare. Se per cambiare un byte si dovesse cancellare un blocco intero, ogni scrittura costerebbe millesimi di secondo.

Il controllore del disco risolve il problema con una tabella. Il sistema operativo vede blocchi numerati, sempre negli stessi posti. Quando ne riscrive uno, il controllore mette i dati in una pagina libera, annota nella tabella la nuova posizione e segna la pagina di prima come vecchia.

Il programma riscrive tre volte: due volte il blocco 1, poi il blocco 2.
:::r
```esempio vista="perche"
# Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

# Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
tabella <- c(0, 1, 2)
# La prima pagina mai usata.
libera <- 3
# Quante pagine contengono dati vecchi.
vecchie <- 0
# Il programma riscrive il blocco 1 due volte e il blocco 2 una volta.
for (blocco in c(1, 1, 2)) {
  # Il dato nuovo va nella pagina libera, e la tabella lo ricorda; + 1 perché in R si conta da 1.
  tabella[blocco + 1] <- libera
  # La prossima pagina libera.
  libera <- libera + 1
  # La pagina di prima contiene ora un dato vecchio.
  vecchie <- vecchie + 1
}
# Dove si trova adesso ogni blocco.
cat("tabella", tabella, "\n")
# Lo spazio da recuperare più tardi.
cat("pagine vecchie", vecchie, "\n")
```
```uscita
tabella 0 4 5 
pagine vecchie 3 
```
:::
:::python
```esempio vista="perche"
# Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

# Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
tabella = [0, 1, 2]
# La prima pagina mai usata.
libera = 3
# Quante pagine contengono dati vecchi.
vecchie = 0
# Il programma riscrive il blocco 1 due volte e il blocco 2 una volta.
for blocco in [1, 1, 2]:
    # Il dato nuovo va nella pagina libera, e la tabella lo ricorda.
    tabella[blocco] = libera
    # La prossima pagina libera.
    libera += 1
    # La pagina di prima contiene ora un dato vecchio.
    vecchie += 1
# Dove si trova adesso ogni blocco.
print("tabella", tabella)
# Lo spazio da recuperare più tardi.
print("pagine vecchie", vecchie)
```
```uscita
tabella [0, 4, 5]
pagine vecchie 3
```
:::
:::cpp
```esempio vista="perche"
// Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
    int tabella[] = {0, 1, 2};
    // La prima pagina mai usata.
    int libera = 3;
    // Quante pagine contengono dati vecchi.
    int vecchie = 0;
    // Il programma riscrive il blocco 1 due volte e il blocco 2 una volta.
    for (int blocco : {1, 1, 2}) {
        // Il dato nuovo va nella pagina libera, e la tabella lo ricorda.
        tabella[blocco] = libera;
        // La prossima pagina libera.
        ++libera;
        // La pagina di prima contiene ora un dato vecchio.
        ++vecchie;
    }
    // Dove si trova adesso ogni blocco.
    std::cout << "tabella " << tabella[0] << " " << tabella[1] << " " << tabella[2] << "\n";
    // Lo spazio da recuperare più tardi.
    std::cout << "pagine vecchie " << vecchie << "\n";
}
```
```uscita
tabella 0 4 5
pagine vecchie 3
```
:::
:::java
```esempio vista="perche"
// Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

// Rende disponibili gli strumenti per gli array.
import java.util.Arrays;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
        int[] tabella = {0, 1, 2};
        // La prima pagina mai usata.
        int libera = 3;
        // Quante pagine contengono dati vecchi.
        int vecchie = 0;
        // Il programma riscrive il blocco 1 due volte e il blocco 2 una volta.
        for (int blocco : new int[]{1, 1, 2}) {
            // Il dato nuovo va nella pagina libera, e la tabella lo ricorda.
            tabella[blocco] = libera;
            // La prossima pagina libera.
            libera++;
            // La pagina di prima contiene ora un dato vecchio.
            vecchie++;
        }
        // Dove si trova adesso ogni blocco.
        System.out.println("tabella " + Arrays.toString(tabella));
        // Lo spazio da recuperare più tardi.
        System.out.println("pagine vecchie " + vecchie);
    }
}
```
```uscita
tabella [0, 4, 5]
pagine vecchie 3
```
:::
:::assembly
```esempio vista="perche"
; Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
tabella dq 0, 1, 2
; I blocchi che il programma riscrive.
scritture dq 1, 1, 2

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La prima pagina mai usata.
    mov r12, 3
    ; Quante pagine contengono dati vecchi.
    mov r13, 0
    ; La posizione nell’elenco delle scritture.
    mov rcx, 0
; L’inizio del ciclo.
scrivi:
    ; Quale blocco riscrivere.
    mov rbx, [scritture + rcx*8]
    ; Il dato nuovo va nella pagina libera, e la tabella lo ricorda.
    mov [tabella + rbx*8], r12
    ; La prossima pagina libera.
    inc r12
    ; La pagina di prima contiene ora un dato vecchio.
    inc r13
    ; Passa alla scrittura seguente.
    inc rcx
    ; Confronta con 3.
    cmp rcx, 3
    ; Se ne restano ripete.
    jne scrivi
    ; Dove si trova ora il blocco 1.
    mov r14, [tabella + 8]
    ; E il blocco 2.
    mov r15, [tabella + 16]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
r13 = 3
r14 = 4
r15 = 5
```
:::
:::arm
```esempio vista="perche"
// Imita un disco a stato solido: una pagina non si riscrive, il dato nuovo va in una pagina libera.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Dove si trova ciascun blocco: per ora nelle pagine 0, 1 e 2.
tabella: .quad 0, 1, 2
// I blocchi che il programma riscrive.
scritture: .quad 1, 1, 2

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della tabella.
    ldr x1, =tabella
    // L’indirizzo delle scritture.
    ldr x2, =scritture
    // La prima pagina mai usata.
    mov x19, #3
    // Quante pagine contengono dati vecchi.
    mov x20, #0
    // La posizione nell’elenco delle scritture.
    mov x3, #0
// L’inizio del ciclo.
scrivi:
    // Quale blocco riscrivere.
    ldr x4, [x2, x3, lsl #3]
    // Il dato nuovo va nella pagina libera, e la tabella lo ricorda.
    str x19, [x1, x4, lsl #3]
    // La prossima pagina libera.
    add x19, x19, #1
    // La pagina di prima contiene ora un dato vecchio.
    add x20, x20, #1
    // Passa alla scrittura seguente.
    add x3, x3, #1
    // Confronta con 3.
    cmp x3, #3
    // Se ne restano ripete.
    b.ne scrivi
    // Dove si trova ora il blocco 1.
    ldr x21, [x1, #8]
    // E il blocco 2.
    ldr x22, [x1, #16]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x20 = 3
x21 = 4
x22 = 5
```
:::

Dopo tre scritture il blocco 1 si trova nella pagina 4 e tre pagine contengono dati che non servono più. Il controllore le recupera nei momenti tranquilli: sposta altrove ciò che è ancora valido e cancella il blocco intero. Se il disco è quasi pieno questo lavoro ricade sulle scritture nuove, e il disco rallenta.

## Una vita contata

Ogni cancellazione consuma un poco l’isolante delle celle, che ne sopporta da qualche centinaio a qualche migliaio. Il controllore distribuisce le scritture su tutto il disco, così nessun blocco si esaurisce prima degli altri. Quando un file viene cancellato il sistema operativo può avvisare il disco, con un comando che si chiama TRIM: quelle pagine non andranno più conservate.

La vista **Disco** mostra questo percorso ogni volta che un programma usa un file. In lettura il controllore cerca il blocco nella tabella, legge la pagina e la deposita nella RAM; in scrittura sceglie una pagina libera.

## I dischi magnetici

In un disco magnetico i dati stanno su piatti che girano, da cinquemila a quindicimila volte al minuto, e una testina si sposta da una traccia all’altra. Leggere dati vicini è abbastanza veloce. Per un dato lontano bisogna muovere la testina e aspettare che il punto giusto passi sotto: circa dieci millesimi di secondo, il tempo in cui un disco a memoria flash completa più di cento letture. Restano convenienti dove contano la quantità e il prezzo, come negli archivi.

## Che cosa cambia per chi programma

Poche letture grandi costano meno di molte piccole, su qualunque disco. Le librerie se ne occupano con i loro buffer, purché non le si costringa a consegnare ogni riga. Un file scritto non è ancora sul disco: resta nella RAM del kernel per qualche secondo, e un programma che deve esserne certo lo chiede in modo esplicito.
