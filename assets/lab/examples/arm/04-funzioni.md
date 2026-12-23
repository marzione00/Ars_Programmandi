---
titolo: Funzioni e stack
obiettivo: Chiamate, argomenti, registri da salvare, ricorsione.
---

## Una funzione con due argomenti {#area}
Gli argomenti arrivano in `x0` e `x1`, il risultato torna in `x0`; l’indirizzo di ritorno sta in `x30`.

```esempio
.text
.global _start

area:
    mul x0, x0, x1
    ret

_start:
    mov x0, #12
    mov x1, #8
    bl area
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 96
```

## Salvare due registri {#salvare}
La funzione usa `x19` e lo restituisce com’era. Si salvano sempre due registri per volta, perché `sp` resti un multiplo di 16.

```esempio
.text
.global _start

cubo:
    stp x19, x30, [sp, #-16]!
    mov x19, x0
    mul x0, x0, x19
    mul x0, x0, x19
    ldp x19, x30, [sp], #16
    ret

_start:
    mov x19, #777
    mov x0, #5
    bl cubo
    mov x20, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 777
x20 = 125
```

## Fattoriale ricorsivo {#fattoriale}
Ogni chiamata deposita sullo stack il proprio `n` insieme all’indirizzo di ritorno.

```esempio
.text
.global _start

fattoriale:
    cmp x0, #1
    b.le 1f
    stp x0, x30, [sp, #-16]!
    sub x0, x0, #1
    bl fattoriale
    ldp x1, x30, [sp], #16
    mul x0, x0, x1
    ret
1:  mov x0, #1
    ret

_start:
    mov x0, #10
    bl fattoriale
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 3628800
```

## Fibonacci ricorsivo {#fibonacci}
Due chiamate per ogni livello: elegante e lentissimo. La vista Lavoro mostra quante volte si ripete lo stesso calcolo.

```esempio
.text
.global _start

fib:
    cmp x0, #2
    b.lt 1f
    stp x19, x30, [sp, #-16]!
    stp x20, xzr, [sp, #-16]!
    mov x19, x0
    sub x0, x0, #1
    bl fib                  // fib(n - 1)
    mov x20, x0
    sub x0, x19, #2
    bl fib                  // fib(n - 2)
    add x0, x0, x20
    ldp x20, xzr, [sp], #16
    ldp x19, x30, [sp], #16
1:  ret

_start:
    mov x0, #12
    bl fib
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 144
```

## Invertire una sequenza con lo stack {#invertire}
L’ultimo valore depositato è il primo a uscire; ogni deposito occupa 16 byte.

```esempio
.text
.global _start

_start:
    mov x0, #1
    mov x1, #2
    mov x2, #3
    str x0, [sp, #-16]!
    str x1, [sp, #-16]!
    str x2, [sp, #-16]!
    ldr x19, [sp], #16
    ldr x20, [sp], #16
    ldr x21, [sp], #16

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 3
x20 = 2
x21 = 1
```

## Variabili locali {#riquadro}
Il riquadro contiene `x29`, `x30` e lo spazio per le variabili; `x29` ne indica l’inizio.

```esempio
.text
.global _start

ipotenusa2:
    stp x29, x30, [sp, #-32]!
    mov x29, sp
    mul x0, x0, x0
    str x0, [x29, #16]      // primo quadrato
    mul x1, x1, x1
    str x1, [x29, #24]      // secondo quadrato
    ldp x0, x1, [x29, #16]
    add x0, x0, x1
    ldp x29, x30, [sp], #32
    ret

_start:
    mov x0, #3
    mov x1, #4
    bl ipotenusa2
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 25
```

## Una funzione come argomento {#puntatore}
L’indirizzo della funzione viaggia in un registro: `blr` salta all’indirizzo che contiene.

```esempio
.text
.global _start

quadrato:
    mul x0, x0, x0
    ret

applica_due_volte:
    stp x19, x30, [sp, #-16]!
    mov x19, x1
    blr x19
    blr x19
    ldp x19, x30, [sp], #16
    ret

_start:
    mov x0, #9
    ldr x1, =quadrato
    bl applica_due_volte
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 6561
```

## Torre di Hanoi {#hanoi}
Il numero delle mosse: due volte quelle di n−1 dischi, più una.

```esempio
.text
.global _start

mosse:
    cbz x0, 1f
    str x30, [sp, #-16]!
    sub x0, x0, #1
    bl mosse
    lsl x0, x0, #1
    add x0, x0, #1
    ldr x30, [sp], #16
1:  ret

_start:
    mov x0, #10
    bl mosse
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1023
```
