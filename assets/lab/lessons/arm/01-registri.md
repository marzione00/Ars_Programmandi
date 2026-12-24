---
titolo: Registri e istruzioni
obiettivo: Eseguire un programma un’istruzione alla volta e leggere i registri.
---
I processori ARM lavorano nei telefoni, nei tablet, in molti portatili e nei server. Il laboratorio simula la loro versione a 64 bit, chiamata AArch64. Il processore ha 31 registri da 64 bit, da `x0` a `x30`, e un’istruzione nomina quasi sempre tre di essi: prima la destinazione, poi i due operandi.

```esempio
// Due calcoli con i registri, le caselle in cui il processore tiene i numeri su cui lavora.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Mette 7 nel registro x19.
    mov x19, #7
    // Mette 5 nel registro x20.
    mov x20, #5
    // Somma i due e mette il risultato in un terzo registro: 12.
    add x21, x19, x20
    // Toglie 2 da x20 e vi rimette il risultato: 3.
    sub x20, x20, #2

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 7
x20 = 3
x21 = 12
```

Dopo `add` i due operandi sono ancora nei loro registri, perché il risultato ha una destinazione propria. Un numero scritto nell’istruzione è preceduto da `#`; tutto ciò che segue `//` è un commento.

Premi **Al rallentatore** per seguire il programma in un disegno. **Passo** esegue un’istruzione e si ferma, **Indietro** la annulla. Il disegno mostra sedici registri, scelti fra quelli che il programma usa; la tabella in fondo alla scheda **Passo passo** li contiene tutti.

Un programma non termina da solo: deve chiederlo al sistema operativo con il servizio 93.

## Un registro, due nomi

Lo stesso registro si chiama `x5` quando si usa per intero e `w5` quando se ne usano i 32 bit bassi. Scrivere in `w5` azzera la metà alta di `x5`.

```esempio
// Mostra che cosa cambia quando si usa la metà di un registro.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero −1 ha tutti i 64 bit a 1.
    mov x19, #-1
    // w19 e w20 sono le metà basse, di 32 bit: scrivere in w20 azzera la metà alta di x20.
    mov w20, w19
    // Copia l’intero registro, per controllo.
    mov x21, x20

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = -1
x20 = 0xffffffff
x21 = 0xffffffff
```

Due nomi hanno un ruolo speciale. `xzr` vale sempre zero: leggerlo dà 0, e ciò che vi si scrive va perduto. `sp` indica la cima dello stack, una zona di memoria descritta in una lezione successiva.

## Numeri grandi

Ogni istruzione occupa 32 bit, quindi un numero di 64 bit non può starvi dentro. `mov` accetta i numeri da 0 a 65535, i loro opposti e alcune altre forme regolari. Per tutti gli altri si scrive `ldr x0, =numero`: l’assemblatore conserva il numero accanto al codice e l’istruzione lo legge dalla memoria.

```esempio
// Mette in un registro numeri troppo grandi per una sola istruzione.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il segno = chiede all’assemblatore di trovare il modo: conserva il numero in memoria e lo legge da lì.
    ldr x19, =1234567890123
    // I 16 bit più bassi; gli altri diventano zero.
    mov x20, #0x5678
    // movk scrive i 16 bit seguenti e lascia gli altri com’erano.
    movk x20, #0x1234, lsl #16

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1234567890123
x20 = 0x12345678
```

`movk` è l’alternativa senza memoria: compone il numero a pezzi di 16 bit.

## Esercizio: Un’espressione {#espressione}
Calcola in `x19` il valore di `40 + 25 - 13`, usando `mov`, `add` e `sub`, poi termina il programma con codice 0.

```inizio
.text
.global _start

_start:
    mov x19, #40

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

_start:
    mov x19, #40
    add x19, x19, #25
    sub x19, x19, #13

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

_start:
    mov x19, #40
    add x19, x19, #25
    mov x20, #13
    sub x19, x20, x19

    mov x0, #0
    mov x8, #93
    svc #0
```
```prova atteso-x19=52 codice=0
```
```regola richiede="\badd\b"
Per la somma usa add.
```
```regola vieta="\b52\b"
Il risultato deve essere calcolato dalle istruzioni.
```
```regola richiede="\bsub\b"
Per la sottrazione usa sub.
```
```suggerimento
La destinazione è sempre il primo registro: `sub x19, x19, #13` toglie 13 da `x19`.
```

## Esercizio: Scambiare due registri {#scambio}
Scrivi la funzione `scambia`, che scambia i contenuti di `x0` e `x1` usando un terzo registro. La funzione termina con `ret`.

```inizio
.text
.global _start

scambia:
    ret

_start:
    mov x0, #3
    mov x1, #8
    bl scambia

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

scambia:
    mov x2, x0
    mov x0, x1
    mov x1, x2
    ret

_start:
    mov x0, #3
    mov x1, #8
    bl scambia

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

scambia:
    mov x0, x1
    mov x1, x0
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=scambia x0=3 x1=8 atteso-x0=8 atteso-x1=3
```
```prova chiama=scambia x0=-1 x1=1000000000000 atteso-x0=1000000000000 atteso-x1=-1
```
```suggerimento
Dopo `mov x0, x1` il vecchio valore di `x0` è perduto: va conservato prima in un altro registro, per esempio `x2`.
```
