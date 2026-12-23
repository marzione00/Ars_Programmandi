---
titolo: Molte istruzioni insieme
obiettivo: Capire come un processore sovrappone le istruzioni e perché un salto sbagliato costa.
---
Le fasi di un’istruzione occupano parti diverse del processore: mentre l’unità aritmetica esegue la prima, i circuiti di decodifica sono liberi. Un processore reale li usa per la seconda, e intanto preleva la terza. È il principio della catena di montaggio, che nei processori si chiama pipeline.

| Ciclo | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| prima | Fetch | Decode | Execute | Write back | | |
| seconda | | Fetch | Decode | Execute | Write back | |
| terza | | | Fetch | Decode | Execute | Write back |

Ogni istruzione impiega lo stesso tempo di prima, ma a regime ne termina una a ogni ciclo. I processori attuali hanno pipeline di dieci o venti stadi e ne tengono parecchie affiancate: possono completare quattro, sei o anche più istruzioni per ciclo. Il disegno del laboratorio ne mostra una alla volta, perché così si vede che cosa fa ciascuna.

## Quando una istruzione aspetta l’altra

Se la seconda istruzione usa il risultato della prima deve aspettarlo. Il processore cerca allora più avanti altre istruzioni che non dipendono da nulla e le esegue nel frattempo; alla fine rimette i risultati nell’ordine del programma, così che nessuno se ne accorga. Una lettura dalla RAM, che dura centinaia di cicli, viene spesso nascosta in questo modo.

## Indovinare la strada

Un salto condizionato mette in difficoltà la catena: finché il confronto non è concluso non si sa quale istruzione prelevare. Il processore fa una previsione e comincia a eseguire la strada più probabile. Se ha indovinato non ha perso nulla; se ha sbagliato butta il lavoro e riparte, con una perdita di dieci o venti cicli.

La previsione più semplice conserva per ogni salto un contatore da 0 a 3: sale quando il salto avviene, scende quando non avviene, e si prevede il salto se vale almeno 2. Il programma lo applica a due sequenze di confronti: una ordinata, come quella che si ottiene da dati ordinati, e una alternata.
:::r
```esempio vista="perche"
errori <- function(salti) {
  contatore <- 2
  sbagliate <- 0
  for (avviene in salti) {
    if ((contatore >= 2) != avviene) sbagliate <- sbagliate + 1
    contatore <- if (avviene) min(3, contatore + 1) else max(0, contatore - 1)
  }
  sbagliate
}
ordinata <- c(rep(TRUE, 10), rep(FALSE, 10))
alternata <- rep(c(TRUE, FALSE), 10)
c(ordinata = errori(ordinata), alternata = errori(alternata))
```
```uscita
 ordinata alternata 
        2        10
```
:::
:::python
```esempio vista="perche"
def errori(salti):
    contatore, sbagliate = 2, 0
    for avviene in salti:
        if (contatore >= 2) != avviene:
            sbagliate += 1
        contatore = min(3, contatore + 1) if avviene else max(0, contatore - 1)
    return sbagliate

ordinata = [True] * 10 + [False] * 10
alternata = [True, False] * 10
print("ordinata", errori(ordinata), "alternata", errori(alternata))
```
```uscita
ordinata 2 alternata 10
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <vector>
#include <algorithm>

int errori(const std::vector<bool>& salti) {
    int contatore = 2, sbagliate = 0;
    for (bool avviene : salti) {
        if ((contatore >= 2) != avviene) ++sbagliate;
        contatore = avviene ? std::min(3, contatore + 1) : std::max(0, contatore - 1);
    }
    return sbagliate;
}

int main() {
    std::vector<bool> ordinata(20), alternata(20);
    for (int i = 0; i < 20; ++i) {
        ordinata[i] = i < 10;
        alternata[i] = i % 2 == 0;
    }
    std::cout << "ordinata " << errori(ordinata) << " alternata " << errori(alternata) << "\n";
}
```
```uscita
ordinata 2 alternata 10
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int errori(boolean[] salti) {
        int contatore = 2, sbagliate = 0;
        for (boolean avviene : salti) {
            if ((contatore >= 2) != avviene) sbagliate++;
            contatore = avviene ? Math.min(3, contatore + 1) : Math.max(0, contatore - 1);
        }
        return sbagliate;
    }

    public static void main(String[] args) {
        boolean[] ordinata = new boolean[20], alternata = new boolean[20];
        for (int i = 0; i < 20; i++) {
            ordinata[i] = i < 10;
            alternata[i] = i % 2 == 0;
        }
        System.out.println("ordinata " + errori(ordinata) + " alternata " + errori(alternata));
    }
}
```
```uscita
ordinata 2 alternata 10
```
:::
:::assembly
```esempio vista="perche"
section .data
ordinata  db 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
alternata db 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

section .text
global _start

; errori: previsioni sbagliate per i 20 salti che cominciano a rdi
errori:
    mov rax, 0
    mov rsi, 2              ; contatore
    mov rcx, 0
.giro:
    movzx rdx, byte [rdi + rcx]
    cmp rsi, 2
    setae r8b               ; previsione: 1 se il salto è probabile
    cmp r8b, dl
    je .giusta
    inc rax
.giusta:
    lea rsi, [rsi + rdx*2 - 1]  ; più uno o meno uno
    mov r9, 3
    cmp rsi, r9
    cmovg rsi, r9
    mov r9, 0
    cmp rsi, r9
    cmovl rsi, r9
    inc rcx
    cmp rcx, 20
    jl .giro
    ret

_start:
    mov rdi, ordinata
    call errori
    mov rbx, rax
    mov rdi, alternata
    call errori
    mov r12, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 2
r12 = 10
```
:::
:::arm
```esempio vista="perche"
.data
ordinata:  .byte 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
alternata: .byte 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

.text
.global _start

// errori: previsioni sbagliate per i 20 salti che cominciano a x0
errori:
    mov x1, #0
    mov x2, #2              // contatore
    mov x3, #20
    mov x7, #3
1:  ldrb w4, [x0], #1
    cmp x2, #2
    cset x5, ge             // previsione: 1 se il salto è probabile
    cmp x5, x4
    cinc x1, x1, ne
    add x2, x2, x4, lsl #1  // più uno o meno uno
    sub x2, x2, #1
    cmp x2, #3
    csel x2, x7, x2, gt
    cmp x2, #0
    csel x2, xzr, x2, lt
    subs x3, x3, #1
    b.ne 1b
    mov x0, x1
    ret

_start:
    ldr x0, =ordinata
    bl errori
    mov x19, x0
    ldr x0, =alternata
    bl errori
    mov x20, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 10
```
:::
Con i dati ordinati la previsione sbaglia due volte, nel punto in cui il comportamento cambia; con quelli alternati sbaglia una volta su due. I processori attuali ricordano anche la storia dei salti precedenti e riconoscono uno schema regolare come quello alternato. Resta imprevedibile un esito davvero casuale: in quel caso conviene scegliere il risultato senza saltare.
:::assembly
Le istruzioni `cmov` e `set` servono a questo: calcolano entrambe le possibilità e ne conservano una, senza cambiare strada.
:::
:::arm
Le istruzioni `csel`, `cset` e `cinc` servono a questo: calcolano entrambe le possibilità e ne conservano una, senza cambiare strada.
:::
## Molti dati insieme

Una parte del processore lavora su registri larghi, che contengono quattro, otto o sedici numeri affiancati: una sola istruzione li somma tutti. Queste istruzioni si chiamano vettoriali, o SIMD, e si usano per immagini, suoni, calcolo scientifico.
:::python
In Python le usa NumPy: `v * 2` su un vettore viene eseguito da codice già tradotto, che moltiplica più elementi per volta.
:::
:::r
In R le usano molte funzioni di base e le librerie di algebra lineare: è uno dei motivi per cui un’operazione su un vettore intero è più rapida di un ciclo.
:::
:::cpp
Il compilatore le inserisce da sé, quando le ottimizzazioni sono attive e il ciclo è semplice: elementi consecutivi, nessuna dipendenza fra un giro e l’altro.
:::
:::java
La macchina virtuale le inserisce da sé nei cicli semplici ed eseguiti molte volte.
:::
:::assembly
In x86 lavorano sui registri `xmm`, larghi 16 byte: `paddd` li considera quattro interi di 32 bit e li somma tutti insieme.

```esempio vista="perche"
section .data
align 16
a dd 1, 2, 3, 4
b dd 10, 20, 30, 40

section .text
global _start

_start:
    movdqa xmm0, [a]        ; quattro numeri con una lettura
    paddd xmm0, [b]         ; quattro somme con un'istruzione
    movdqa [a], xmm0
    mov ebx, [a]            ; il primo
    mov r12d, [a+12]        ; il quarto

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 11
r12 = 44
```
:::
:::arm
Su ARM lavorano sui registri da `v0` a `v31`, larghi 16 byte: `add v0.4s, v0.4s, v1.4s` li considera quattro interi di 32 bit e li somma tutti insieme. Il simulatore comprende gli stessi registri usati per un numero solo, con i nomi `d0` e `s0`, e non queste istruzioni.
:::
## Un effetto inatteso

Il lavoro eseguito sulla strada sbagliata viene annullato, ma lascia una traccia: i dati che ha letto restano nella cache, e misurando il tempo di una lettura si può capire quali fossero. Nel 2018 due studi, noti come Spectre e Meltdown, mostrarono che in questo modo un programma poteva ricostruire dati che non aveva il permesso di leggere. Da allora processori, sistemi operativi e browser hanno aggiunto protezioni apposite.
