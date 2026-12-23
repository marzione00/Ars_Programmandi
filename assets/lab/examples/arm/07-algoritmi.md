---
titolo: Algoritmi
obiettivo: Cercare, ordinare, calcolare: i procedimenti classici un’istruzione alla volta.
---

## Massimo comun divisore {#mcd}
Euclide: la coppia diventa divisore e resto, finché il resto è zero.

```esempio
.text
.global _start

_start:
    mov x0, #1071
    mov x1, #462
1:  udiv x2, x0, x1
    msub x3, x2, x1, x0         // resto
    mov x0, x1
    mov x1, x3
    cbnz x1, 1b
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 21
```

## Ricerca binaria {#binaria}
A ogni giro l’intervallo si dimezza: `x19` è la posizione trovata, `x20` il numero dei confronti.

```esempio
.data
v: .quad 3, 8, 15, 21, 42, 57, 64, 91
quanti = (. - v) / 8

.text
.global _start

_start:
    ldr x9, =v
    mov x0, #0                  // primo
    mov x1, #quanti - 1         // ultimo
    mov x19, #-1
    mov x20, #0
1:  cmp x0, x1
    b.gt fine
    add x20, x20, #1
    add x2, x0, x1
    lsr x2, x2, #1              // posizione centrale
    ldr x3, [x9, x2, lsl #3]
    cmp x3, #57
    b.eq trovato
    b.lt destra
    sub x1, x2, #1
    b 1b
destra:
    add x0, x2, #1
    b 1b
trovato:
    mov x19, x2
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 5
x20 = 2
```

## Ordinamento per inserzione {#inserzione}
Ogni valore scorre a sinistra fino al proprio posto. Alla fine: il primo, il secondo e l’ultimo.

```esempio
.data
v: .quad 5, 2, 4, 6, 1
quanti = (. - v) / 8

.text
.global _start

_start:
    ldr x9, =v
    mov x10, #quanti
    mov x1, #1
esterno:
    ldr x2, [x9, x1, lsl #3]    // valore da sistemare
    add x3, x9, x1, lsl #3      // il suo indirizzo
interno:
    cmp x3, x9
    b.eq posto
    ldr x4, [x3, #-8]
    cmp x4, x2
    b.le posto
    str x4, [x3], #-8           // sposta a destra
    b interno
posto:
    str x2, [x3]
    add x1, x1, #1
    cmp x1, x10
    b.lt esterno
    ldp x19, x20, [x9]
    add x5, x9, x10, lsl #3     // subito dopo l'ultimo
    ldr x21, [x5, #-8]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = 2
x21 = 6
```

## Crivello di Eratostene {#crivello}
Un byte per ogni numero fino a 100: i multipli si segnano con 1, si contano gli zeri rimasti.

```esempio
.bss
composto: .zero 101

.text
.global _start

_start:
    ldr x9, =composto
    mov x19, #0
    mov x1, #2
    mov w5, #1
numero:
    ldrb w2, [x9, x1]
    cbnz w2, prossimo
    add x19, x19, #1            // x1 è primo
    lsl x3, x1, #1
multipli:
    cmp x3, #100
    b.gt prossimo
    strb w5, [x9, x3]
    add x3, x3, x1
    b multipli
prossimo:
    add x1, x1, #1
    cmp x1, #100
    b.le numero

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 25
```

## Potenza veloce {#potenza}
Elevando al quadrato si raddoppia l’esponente: per 3 alla 13 bastano quattro giri.

```esempio
.text
.global _start

_start:
    mov x0, #3                  // base
    mov x1, #13                 // esponente
    mov x19, #1
1:  tbz x1, #0, 2f
    mul x19, x19, x0
2:  mul x0, x0, x0
    lsr x1, x1, #1
    cbnz x1, 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1594323
```

## Radice quadrata intera {#radice}
Il metodo di Newton fa la media fra una stima e il quoziente; si ferma quando la stima non diminuisce più.

```esempio
.text
.global _start

_start:
    mov x0, #2026
    mov x19, x0                 // prima stima
1:  udiv x1, x0, x19
    add x1, x1, x19
    lsr x1, x1, #1              // nuova stima
    cmp x1, x19
    b.hs 2f
    mov x19, x1
    b 1b
2:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 45
```

## Somma di controllo {#controllo}
Una versione ridotta dell’algoritmo di Fletcher: la seconda somma dipende dall’ordine dei byte, quindi rivela anche gli scambi.

```esempio
.data
testo: .ascii "dati"
lunghezza = . - testo

.text
.global _start

_start:
    ldr x0, =testo
    mov x1, #lunghezza
    mov w2, #0
    mov w3, #0
1:  ldrb w4, [x0], #1
    add w2, w2, w4
    add w3, w3, w2
    subs x1, x1, #1
    b.ne 1b
    and w2, w2, #0xff
    and w3, w3, #0xff
    orr w19, w2, w3, lsl #8

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1186
```

## Prodotto scalare {#scalare}
`madd` moltiplica e somma insieme: è l’operazione che si ripete miliardi di volte nel calcolo scientifico.

```esempio
.data
a: .quad 1, 2, 3, 4
b: .quad 10, 20, 30, 40

.text
.global _start

_start:
    ldr x0, =a
    ldr x1, =b
    mov x2, #4
    mov x19, #0
1:  ldr x3, [x0], #8
    ldr x4, [x1], #8
    madd x19, x3, x4, x19
    subs x2, x2, #1
    b.ne 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 300
```
