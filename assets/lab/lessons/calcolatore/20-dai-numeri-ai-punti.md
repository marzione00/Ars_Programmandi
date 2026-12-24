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
# Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

# Le sette righe della lettera: 14 in base due è 01110.
forma <- c(14, 17, 17, 31, 17, 17, 17)
# Disegna una riga alla volta.
for (riga in forma) {
  # Esamina i cinque bit, da sinistra: TRUE dove il bit vale 1.
  accesi <- bitwAnd(bitwShiftR(riga, 4:0), 1) == 1
  # Scrive un cancelletto per i punti accesi e un punto per gli altri.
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
# Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

# Le sette righe della lettera: 14 in base due è 01110.
forma = [14, 17, 17, 31, 17, 17, 17]
# Disegna una riga alla volta.
for riga in forma:
    # La riga da comporre, per ora vuota.
    punti = ""
    # I cinque bit, da sinistra: 4, 3, 2, 1, 0.
    for colonna in range(4, -1, -1):
        # Se il bit vale 1 il punto è acceso.
        punti += "#" if riga >> colonna & 1 else "."
    # Mostra la riga.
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
// Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le sette righe della lettera: 14 in base due è 01110.
    int forma[] = {14, 17, 17, 31, 17, 17, 17};
    // Disegna una riga alla volta.
    for (int riga : forma) {
        // I cinque bit, da sinistra.
        for (int colonna = 4; colonna >= 0; --colonna)
            // Se il bit vale 1 il punto è acceso.
            std::cout << (riga >> colonna & 1 ? '#' : '.');
        // Va a capo.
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
// Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Le sette righe della lettera: 14 in base due è 01110.
        int[] forma = {14, 17, 17, 31, 17, 17, 17};
        // Disegna una riga alla volta.
        for (int riga : forma) {
            // La riga da comporre, per ora vuota.
            String punti = "";
            // I cinque bit, da sinistra.
            for (int colonna = 4; colonna >= 0; colonna--)
                // Se il bit vale 1 il punto è acceso.
                punti += (riga >> colonna & 1) == 1 ? "#" : ".";
            // Mostra la riga.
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
; Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Le sette righe della lettera: 14 in base due è 01110.
forma db 14, 17, 17, 31, 17, 17, 17
; La riga da mostrare: cinque punti e l’a capo.
punti db ".....", 10

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Quale riga della lettera.
    mov r12, 0
; Il ciclo delle righe.
riga:
    ; Legge i bit della riga.
    movzx rax, byte [forma + r12]
    ; Cinque punti, a partire dall’ultimo.
    mov rcx, 5
; Il ciclo dei punti.
punto:
    ; Il segno di un punto spento.
    mov dl, '.'
    ; Esamina l’ultimo bit.
    test al, 1
    ; Se è zero il segno va bene.
    jz scrivi
    ; Altrimenti il punto è acceso.
    mov dl, '#'
; Il segno è deciso.
scrivi:
    ; Lo mette al suo posto nella riga.
    mov [punti + rcx - 1], dl
    ; Porta in fondo il bit seguente.
    shr al, 1
    ; Un punto in meno.
    dec rcx
    ; Se ne restano ripete.
    jnz punto

    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; La riga composta.
    mov rsi, punti
    ; Sei byte.
    mov rdx, 6
    ; Passa la richiesta.
    syscall
    ; Passa alla riga seguente.
    inc r12
    ; Confronta con 7.
    cmp r12, 7
    ; Se ne restano ripete.
    jne riga

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Disegna la lettera A punto per punto: ogni riga della lettera è un numero, e i suoi bit dicono quali punti accendere.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Le sette righe della lettera: 14 in base due è 01110.
forma: .byte 14, 17, 17, 31, 17, 17, 17
// La riga da mostrare: cinque punti e l’a capo.
punti: .ascii ".....\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della lettera.
    ldr x19, =forma
    // L’indirizzo della riga da comporre.
    ldr x20, =punti
    // Quale riga della lettera.
    mov x21, #0
// Il ciclo delle righe.
riga:
    // Legge i bit della riga.
    ldrb w0, [x19, x21]
    // Cinque punti, a partire dall’ultimo.
    mov x1, #5
// Il ciclo dei punti.
punto:
    // Il segno di un punto spento.
    mov w2, #'.'
    // Se l’ultimo bit è zero il segno va bene.
    tbz w0, #0, scrivi
    // Altrimenti il punto è acceso.
    mov w2, #'#'
// Il segno è deciso.
scrivi:
    // Un punto in meno.
    sub x1, x1, #1
    // Mette il segno al suo posto nella riga.
    strb w2, [x20, x1]
    // Porta in fondo il bit seguente.
    lsr w0, w0, #1
    // Se restano punti ripete.
    cbnz x1, punto

    // Sullo schermo.
    mov x0, #1
    // La riga composta.
    mov x1, x20
    // Sei byte.
    mov x2, #6
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0
    // Passa alla riga seguente.
    add x21, x21, #1
    // Confronta con 7.
    cmp x21, #7
    // Se ne restano ripete.
    b.ne riga

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
