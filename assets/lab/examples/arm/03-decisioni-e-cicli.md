---
titolo: Decisioni e cicli
obiettivo: Confronti, salti e ripetizioni.
---

## Il maggiore di due numeri {#maggiore}
`csel` sceglie fra due registri senza saltare.

```esempio
.text
.global _start

_start:
    mov x0, #12
    mov x1, #30
    cmp x0, x1
    csel x19, x0, x1, gt

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 30
```

## Somma da 1 a 100 {#gauss}
`subs` diminuisce il contatore e aggiorna i flag: un’istruzione in meno a ogni giro.

```esempio
.text
.global _start

_start:
    mov x19, #0
    mov x1, #100
1:  add x19, x19, x1
    subs x1, x1, #1
    b.ne 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 5050
```

## Pari o dispari {#pari}
L’ultimo bit di un numero pari vale zero.

```esempio
.text
.global _start

_start:
    mov x0, #2026
    tst x0, #1
    cset x19, eq                // 1 se il numero è pari

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
```

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno.

```esempio
.text
.global _start

_start:
    mov x0, #27
    mov x19, #0                 // passi
    mov x20, x0                 // valore più alto
1:  cmp x0, #1
    b.eq 3f
    tbz x0, #0, pari
    add x0, x0, x0, lsl #1      // per tre
    add x0, x0, #1
    b 2f
pari:
    lsr x0, x0, #1
2:  add x19, x19, #1
    cmp x0, x20
    csel x20, x0, x20, hi
    b 1b
3:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 111
x20 = 9232
```

## Anno bisestile {#bisestile}
Divisibile per 4 si vede dai due bit bassi; per 100 e per 400 serve il resto.

```esempio
.text
.global _start

_start:
    mov x0, #2024
    mov x19, #0
    tst x0, #3
    b.ne fine                   // non divisibile per 4
    mov x1, #100
    udiv x2, x0, x1
    msub x3, x2, x1, x0         // resto della divisione per 100
    cbnz x3, bisestile
    tst x2, #3                  // il quoziente dev'essere divisibile per 4
    b.ne fine
bisestile:
    mov x19, #1
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
```

## Confrontare con segno e senza {#segno}
Gli stessi bit: −1 con segno è minore di 1, senza segno è il numero più grande.

```esempio
.text
.global _start

_start:
    mov x0, #-1
    cmp x0, #1
    cset x19, lt                // minore, con segno
    cset x20, lo                // minore, senza segno

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = 0
```

## Scegliere da una tabella di indirizzi {#tabella}
L’indice sceglie l’indirizzo a cui saltare: è il modo in cui un compilatore può tradurre `switch`.

```esempio
.data
casi: .quad uno, due, tre

.text
.global _start

_start:
    mov x0, #1
    ldr x1, =casi
    ldr x2, [x1, x0, lsl #3]
    br x2
uno:
    mov x19, #100
    b fine
due:
    mov x19, #200
    b fine
tre:
    mov x19, #300
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 200
```

## Due condizioni insieme {#intervallo}
`ccmp` confronta soltanto se la prima condizione è vera: «maggiore o uguale a 18 e minore o uguale a 30» senza salti.

```esempio
.text
.global _start

_start:
    mov x0, #25
    cmp x0, #18
    ccmp x0, #30, #0, ge        // se x0 >= 18 confronta con 30, altrimenti N e V a zero
    cset x19, le
    mov x0, #12
    cmp x0, #18
    ccmp x0, #30, #0, ge
    cset x20, le

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = 0
```
