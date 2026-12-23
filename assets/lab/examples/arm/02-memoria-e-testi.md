---
titolo: Memoria e testi
obiettivo: Leggere e scrivere dati, percorrere array e stringhe.
---

## Leggere, calcolare, scrivere {#variabili}
Il calcolo avviene sempre in un registro: la memoria si legge con `ldr` e si scrive con `str`.

```esempio
.data
prezzo: .quad 42
sconto: .quad 7

.text
.global _start

_start:
    ldr x0, =prezzo
    ldr x1, [x0]
    ldr x2, [x0, #8]            // il valore seguente
    sub x1, x1, x2
    str x1, [x0]
    ldr x19, [x0]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 35
```

## Elementi di un array {#array}
L’indice si moltiplica per otto con uno spostamento di tre posti.

```esempio
.data
v: .quad 10, 20, 30, 40

.text
.global _start

_start:
    ldr x0, =v
    mov x1, #2
    ldr x19, [x0, x1, lsl #3]
    mov x2, #99
    str x2, [x0, x1, lsl #3]
    ldr x20, [x0, #16]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 30
x20 = 99
```

## Lunghezza di un testo {#lunghezza}
L’indirizzo avanza a ogni lettura; alla fine si sottrae quello di partenza.

```esempio
.data
testo: .asciz "Ars Programmandi"

.text
.global _start

_start:
    ldr x0, =testo
    mov x1, x0
1:  ldrb w2, [x1], #1
    cbnz w2, 1b
    sub x19, x1, x0
    sub x19, x19, #1            // il byte zero non conta

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 16
```

## Contare le vocali {#vocali}
Le 26 lettere diventano 26 bit: la maschera ha un uno per ogni vocale.

```esempio
.data
testo: .asciz "La biblioteca apre alle nove"

.text
.global _start

_start:
    mov x19, #0
    ldr x0, =testo
    ldr w3, =0x104111           // bit 0, 4, 8, 14, 20: a, e, i, o, u
1:  ldrb w1, [x0], #1
    cbz w1, 2f
    orr w1, w1, #32             // minuscola
    sub w1, w1, #'a'
    cmp w1, #25
    b.hi 1b                     // non è una lettera
    lsr w2, w3, w1
    and w2, w2, #1
    add x19, x19, x2
    b 1b
2:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 12
```

## Rovesciare un testo {#rovescia}
Due indirizzi partono dagli estremi e si avvicinano scambiando i caratteri.

```esempio
.data
testo: .ascii "lezione"
lunghezza = . - testo
.ascii "\n"

.text
.global _start

_start:
    ldr x1, =testo
    add x2, x1, #lunghezza - 1
1:  cmp x1, x2
    b.hs 2f
    ldrb w3, [x1]
    ldrb w4, [x2]
    strb w4, [x1], #1
    strb w3, [x2], #-1
    b 1b
2:  mov x0, #1
    ldr x1, =testo
    mov x2, #lunghezza + 1
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
enoizel
```

## Copiare un blocco {#copia}
`ldp` e `stp` spostano 16 byte per volta.

```esempio
.data
origine: .quad 1, 2, 3, 4
.bss
destinazione: .zero 32

.text
.global _start

_start:
    ldr x0, =origine
    ldr x1, =destinazione
    mov x2, #2
1:  ldp x3, x4, [x0], #16
    stp x3, x4, [x1], #16
    subs x2, x2, #1
    b.ne 1b
    ldr x19, [x1, #-8]          // l'ultimo valore copiato

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 4
```

## L’ordine dei byte {#endian}
Il byte meno significativo occupa l’indirizzo più basso; `rev` li rovescia.

```esempio
.data
n: .word 0x11223344

.text
.global _start

_start:
    ldr x0, =n
    ldrb w19, [x0]
    ldr w1, [x0]
    rev w1, w1
    uxtb w20, w1

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 68
x20 = 17
```

## Una tabella a due dimensioni {#tabella}
La posizione è riga × numero di colonne + colonna: `madd` la calcola in una volta.

```esempio
.data
tabella: .quad 1, 2, 3
         .quad 4, 5, 6

.text
.global _start

_start:
    mov x0, #1                  // riga
    mov x1, #2                  // colonna
    mov x2, #3                  // colonne in una riga
    madd x3, x0, x2, x1
    ldr x4, =tabella
    ldr x19, [x4, x3, lsl #3]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 6
```
