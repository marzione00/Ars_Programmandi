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
tabella <- c(0, 1, 2)          # dove si trova ciascun blocco: numeri di pagina
libera <- 3                    # prima pagina mai usata
vecchie <- 0
for (blocco in c(1, 1, 2)) {
  tabella[blocco + 1] <- libera
  libera <- libera + 1
  vecchie <- vecchie + 1
}
cat("tabella", tabella, "\n")
cat("pagine vecchie", vecchie, "\n")
```
```uscita
tabella 0 4 5 
pagine vecchie 3 
```
:::
:::python
```esempio vista="perche"
tabella = [0, 1, 2]            # dove si trova ciascun blocco: numeri di pagina
libera = 3                     # prima pagina mai usata
vecchie = 0
for blocco in [1, 1, 2]:
    tabella[blocco] = libera
    libera += 1
    vecchie += 1
print("tabella", tabella)
print("pagine vecchie", vecchie)
```
```uscita
tabella [0, 4, 5]
pagine vecchie 3
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>

int main() {
    int tabella[] = {0, 1, 2};     // dove si trova ciascun blocco: numeri di pagina
    int libera = 3;                // prima pagina mai usata
    int vecchie = 0;
    for (int blocco : {1, 1, 2}) {
        tabella[blocco] = libera;
        ++libera;
        ++vecchie;
    }
    std::cout << "tabella " << tabella[0] << " " << tabella[1] << " " << tabella[2] << "\n";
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
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] tabella = {0, 1, 2};     // dove si trova ciascun blocco: numeri di pagina
        int libera = 3;                // prima pagina mai usata
        int vecchie = 0;
        for (int blocco : new int[]{1, 1, 2}) {
            tabella[blocco] = libera;
            libera++;
            vecchie++;
        }
        System.out.println("tabella " + Arrays.toString(tabella));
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
section .data
tabella dq 0, 1, 2              ; dove si trova ciascun blocco: numeri di pagina
scritture dq 1, 1, 2            ; i blocchi che il programma riscrive

section .text
global _start

_start:
    mov r12, 3                  ; prima pagina mai usata
    mov r13, 0                  ; pagine vecchie
    mov rcx, 0
scrivi:
    mov rbx, [scritture + rcx*8]
    mov [tabella + rbx*8], r12
    inc r12
    inc r13
    inc rcx
    cmp rcx, 3
    jne scrivi
    mov r14, [tabella + 8]      ; dove si trova ora il blocco 1
    mov r15, [tabella + 16]     ; e il blocco 2

    mov rax, 60
    mov rdi, 0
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
.data
tabella: .quad 0, 1, 2          // dove si trova ciascun blocco: numeri di pagina
scritture: .quad 1, 1, 2        // i blocchi che il programma riscrive

.text
.global _start

_start:
    ldr x1, =tabella
    ldr x2, =scritture
    mov x19, #3                 // prima pagina mai usata
    mov x20, #0                 // pagine vecchie
    mov x3, #0
scrivi:
    ldr x4, [x2, x3, lsl #3]
    str x19, [x1, x4, lsl #3]
    add x19, x19, #1
    add x20, x20, #1
    add x3, x3, #1
    cmp x3, #3
    b.ne scrivi
    ldr x21, [x1, #8]           // dove si trova ora il blocco 1
    ldr x22, [x1, #16]          // e il blocco 2

    mov x0, #0
    mov x8, #93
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
