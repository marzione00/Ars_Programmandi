---
titolo: Dai numeri ai punti dello schermo
obiettivo: Seguire un carattere fino ai punti luminosi che lo disegnano.
---
Un programma non disegna lettere: consegna numeri. Per scrivere una A manda allo schermo il numero 65. Fra quel numero e la figura che si vede lavorano il terminale, la scheda grafica e lo schermo.

## La forma di una lettera

Un carattere tipografico è un archivio di forme. Nei primi calcolatori ogni forma era una piccola griglia di punti accesi e spenti, e una riga della griglia stava in un byte. Oggi le forme sono descritte da curve, che valgono per ogni grandezza, ma prima di arrivare allo schermo diventano comunque punti.

Il programma disegna una A da sette numeri. In binario 14 è `01110` e 17 è `10001`: ogni 1 è un punto acceso.
:::r
```esempio vista="schermo"
forma <- c(14, 17, 17, 31, 17, 17, 17)       # le sette righe della lettera A
for (riga in forma) {
  accesi <- bitwAnd(bitwShiftR(riga, 4:0), 1) == 1
  cat(ifelse(accesi, "#", "."), "\n", sep = "")
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::python
```esempio vista="schermo"
forma = [14, 17, 17, 31, 17, 17, 17]     # le sette righe della lettera A
for riga in forma:
    punti = ""
    for colonna in range(4, -1, -1):
        punti += "#" if riga >> colonna & 1 else "."
    print(punti)
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::cpp
```esempio vista="schermo"
#include <iostream>

int main() {
    int forma[] = {14, 17, 17, 31, 17, 17, 17};     // le sette righe della lettera A
    for (int riga : forma) {
        for (int colonna = 4; colonna >= 0; --colonna)
            std::cout << (riga >> colonna & 1 ? '#' : '.');
        std::cout << "\n";
    }
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::java
```esempio vista="schermo"
public class Main {
    public static void main(String[] args) {
        int[] forma = {14, 17, 17, 31, 17, 17, 17};     // le sette righe della lettera A
        for (int riga : forma) {
            String punti = "";
            for (int colonna = 4; colonna >= 0; colonna--)
                punti += (riga >> colonna & 1) == 1 ? "#" : ".";
            System.out.println(punti);
        }
    }
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::assembly
```esempio vista="schermo"
section .data
forma db 14, 17, 17, 31, 17, 17, 17     ; le sette righe della lettera A
punti db ".....", 10

section .text
global _start

_start:
    mov r12, 0                  ; riga della lettera
riga:
    movzx rax, byte [forma + r12]
    mov rcx, 5                  ; cinque punti, a partire dall’ultimo
punto:
    mov dl, '.'
    test al, 1
    jz scrivi
    mov dl, '#'
scrivi:
    mov [punti + rcx - 1], dl
    shr al, 1
    dec rcx
    jnz punto

    mov rax, 1
    mov rdi, 1
    mov rsi, punti
    mov rdx, 6
    syscall
    inc r12
    cmp r12, 7
    jne riga

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::arm
```esempio vista="schermo"
.data
forma: .byte 14, 17, 17, 31, 17, 17, 17     // le sette righe della lettera A
punti: .ascii ".....\n"

.text
.global _start

_start:
    ldr x19, =forma
    ldr x20, =punti
    mov x21, #0                 // riga della lettera
riga:
    ldrb w0, [x19, x21]
    mov x1, #5                  // cinque punti, a partire dall’ultimo
punto:
    mov w2, #'.'
    tbz w0, #0, scrivi
    mov w2, #'#'
scrivi:
    sub x1, x1, #1
    strb w2, [x20, x1]
    lsr w0, w0, #1
    cbnz x1, punto

    mov x0, #1
    mov x1, x20
    mov x2, #6
    mov x8, #64
    svc #0
    add x21, x21, #1
    cmp x21, #7
    b.ne riga

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::

La vista **Schermo** mostra gli stessi punti per il testo che il tuo programma scrive.

## Un’immagine è una tabella

L’immagine sullo schermo sta in memoria come una lunga fila di numeri, il *framebuffer*: tre byte per ogni punto, uno per il rosso, uno per il verde, uno per il blu. Il colore `F2B648` ha molto rosso, un po’ meno verde, poco blu, ed è il giallo di queste pagine. Il punto nella colonna 10 della riga 2, su uno schermo largo 1920, comincia dal byte (2 · 1920 + 10) · 3 = 11.550.

| Schermo | Punti | Byte per immagine |
|---|---|---|
| 1920 × 1080 | 2 milioni | 6 milioni |
| 3840 × 2160 | 8 milioni | 25 milioni |

Lo schermo non conserva l’immagine: la rilegge dall’inizio alla fine, almeno sessanta volte al secondo. Per il primo formato sono 373 milioni di byte al secondo, anche quando nulla si muove.

## La scheda grafica

Calcolare milioni di punti sessanta volte al secondo è un lavoro ripetitivo: le stesse operazioni, su dati diversi, senza che un punto debba aspettare l’altro. Un processore ha pochi nuclei molto elaborati, adatti a programmi pieni di scelte. Una scheda grafica ha migliaia di unità semplici, che eseguono a gruppi la stessa istruzione. Per la stessa ragione viene usata per l’apprendimento automatico, che moltiplica grandi tabelle di numeri.

Il programma non parla direttamente con la scheda: consegna testo o figure a una libreria, la libreria prepara elenchi di comandi e il driver li mette in una coda nella RAM. La scheda li preleva da sola, come il disco con le proprie richieste.

## Due immagini

Se la scheda modificasse l’immagine mentre lo schermo la sta leggendo, si vedrebbe la metà superiore di una e quella inferiore dell’altra. Se ne usano allora due: una viene mostrata, l’altra viene preparata, e si scambiano alla fine di una lettura. Per questo ciò che un programma scrive compare al massimo un sessantesimo di secondo più tardi.
