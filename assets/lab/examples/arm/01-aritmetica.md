---
titolo: Registri e aritmetica
obiettivo: Spostare valori, sommare, moltiplicare, dividere.
---

## Una somma {#somma}
Tre registri: la destinazione è separata dai due operandi, che restano invariati.

```esempio
.text
.global _start

_start:
    mov x19, #40
    mov x20, #2
    add x21, x19, x20

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 40
x20 = 2
x21 = 42
```

## Moltiplicare con uno spostamento {#spostamento}
Il secondo operando si può spostare prima della somma: un’istruzione moltiplica per 5, un’altra per 9 e aggiunge 1.

```esempio
.text
.global _start

_start:
    mov x0, #7
    add x19, x0, x0, lsl #2     // 7 + 7 * 4
    add x20, x0, x0, lsl #3     // 7 + 7 * 8
    add x20, x20, #1

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 35
x20 = 64
```

## Quoziente e resto {#divisione}
`udiv` dà il quoziente; il resto si ricava con `msub`, che sottrae un prodotto.

```esempio
.text
.global _start

_start:
    mov x0, #137
    mov x1, #60
    udiv x19, x0, x1            // ore
    msub x20, x19, x1, x0       // minuti: 137 - 2 * 60

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 17
```

## Divisione con segno {#segno}
Il quoziente si arrotonda verso lo zero e il resto prende il segno del dividendo.

```esempio
.text
.global _start

_start:
    mov x0, #-17
    mov x1, #5
    sdiv x19, x0, x1
    msub x20, x19, x1, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -3
x20 = -2
```

## Scambiare due registri {#scambio}
AArch64 non ha un’istruzione che scambia due registri: serve un registro di appoggio.

```esempio
.text
.global _start

_start:
    mov x19, #1
    mov x20, #2
    mov x0, x19
    mov x19, x20
    mov x20, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 1
```

## Estendere un numero piccolo {#estendere}
Lo stesso byte letto senza segno e con segno: 200 oppure −56.

```esempio
.data
n: .byte 200

.text
.global _start

_start:
    ldr x1, =n
    ldrb w19, [x1]
    ldrsb x20, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 200
x20 = -56
```

## Un prodotto di 128 bit {#prodotto}
`mul` dà la metà bassa del prodotto, `umulh` quella alta.

```esempio
.text
.global _start

_start:
    mov x0, #-1                 // il più grande numero senza segno
    mov x1, #2
    umulh x19, x0, x1           // metà alta
    mul x20, x0, x1             // metà bassa

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = -2
```

## Valore assoluto senza salti {#assoluto}
`cneg` cambia il segno soltanto se la condizione è vera.

```esempio
.text
.global _start

_start:
    mov x0, #-9
    cmp x0, #0
    cneg x19, x0, lt

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 9
```

## Sommare numeri a 128 bit {#riporto}
`adds` lascia il riporto in C, `adc` lo aggiunge alla somma seguente.

```esempio
.text
.global _start

_start:
    mov x0, #-1                 // metà bassa del primo numero
    mov x1, #1                  // metà alta
    mov x2, #1                  // secondo numero
    adds x19, x0, x2            // genera un riporto
    adc x20, x1, xzr

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0
x20 = 2
```
