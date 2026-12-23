---
titolo: Aritmetica e flag
obiettivo: Moltiplicare, dividere, combinare spostamenti e capire che cosa registrano i flag.
---
Le quattro operazioni hanno tutte la stessa forma: una destinazione e due registri.

```esempio
.text
.global _start

_start:
    mov x1, #6
    mov x2, #7
    mul x19, x1, x2             // 6 * 7
    madd x20, x1, x2, x19       // 6 * 7 + 42 in una sola istruzione
    neg x21, x20                // cambia segno

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 42
x20 = 84
x21 = -84
```

`mul` lavora fra registri: per moltiplicare per un numero occorre prima metterlo in un registro.

## La divisione

`sdiv` divide con segno, `udiv` senza segno. Il quoziente perde i decimali e il resto non viene calcolato: si ottiene con `msub`, che sottrae un prodotto da un registro.

```esempio
.text
.global _start

_start:
    mov x1, #137                // minuti
    mov x2, #60
    sdiv x19, x1, x2            // ore
    msub x20, x19, x2, x1       // resto: x1 - x19 * x2

    sdiv x21, x1, xzr           // dividere per zero dà 0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 17
x21 = 0
```

Su x86 la divisione per zero interrompe il programma, su ARM produce 0 e il programma prosegue. Chi scrive il programma deve quindi controllare il divisore: il linguaggio C, per esempio, non promette alcun risultato in questo caso.

## Uno spostamento compreso nel prezzo

Il secondo operando può essere spostato di alcuni posti prima di arrivare all’unità aritmetica. Spostare a sinistra di `n` posti significa moltiplicare per $2^n$, quindi una sola istruzione calcola espressioni come `a + b * 8`.

```esempio
.text
.global _start

_start:
    mov x1, #10
    mov x2, #3
    add x19, x1, x2, lsl #3     // 10 + 3 * 8
    add x20, x2, x2, lsl #2     // 3 + 3 * 4, cioè 3 * 5
    sub x21, x1, x2, lsl #1     // 10 - 3 * 2

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 34
x20 = 15
x21 = 4
```

## I flag

Quattro bit annotano le proprietà di un risultato.

| Flag | Vale 1 quando |
|---|---|
| `N` | il risultato, letto con segno, è negativo |
| `Z` | il risultato è zero |
| `C` | la somma senza segno ha prodotto un riporto, oppure la sottrazione non ha avuto bisogno di un prestito |
| `V` | il risultato di un’operazione con segno non entra nel registro |

`add` e `sub` lasciano i flag come sono. Per aggiornarli si usa la forma con la `s` finale, `adds` e `subs`. L’esempio somma 1 al massimo valore con segno a 32 bit: il risultato non è rappresentabile e `V` diventa 1.

```esempio
.text
.global _start

_start:
    mov w1, #0x7fffffff         // il più grande numero con segno a 32 bit
    adds w19, w1, #1
    cset x20, vs                // 1 se V vale 1
    cset x21, mi                // 1 se N vale 1
    cset x22, cs                // 1 se C vale 1

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0x80000000
x20 = 1
x21 = 1
x22 = 0
```

La differenza da ricordare riguarda `C` dopo una sottrazione: su ARM vale 1 quando il prestito **non** c’è, su x86 vale 1 quando c’è.

## Esercizio: Polinomio {#polinomio}
Scrivi la funzione `polinomio`, che riceve `x` in `x0` e restituisce in `x0` il valore di $3x^2 - 5x + 2$.

```inizio
.text
.global _start

polinomio:
    ret

_start:
    mov x0, #4
    bl polinomio

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

polinomio:
    mul x1, x0, x0              // x al quadrato
    add x1, x1, x1, lsl #1      // per 3
    add x2, x0, x0, lsl #2      // 5 x
    sub x0, x1, x2
    add x0, x0, #2
    ret

_start:
    mov x0, #4
    bl polinomio

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

polinomio:
    add x1, x0, x0, lsl #1
    mul x1, x1, x1
    add x2, x0, x0, lsl #2
    sub x0, x1, x2
    add x0, x0, #2
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=polinomio x0=4 atteso-x0=30
```
```prova chiama=polinomio x0=0 atteso-x0=2
```
```prova chiama=polinomio x0=-2 atteso-x0=24
```
```suggerimento
Calcola prima $x^2$ in `x1`, moltiplicalo per 3, poi calcola $5x$ in un altro registro.
```
```suggerimento
Per moltiplicare per 3 puoi mettere 3 in un registro e usare `mul`, oppure scrivere `add x1, x1, x1, lsl #1`.
```

## Esercizio: Il resto {#resto}
Scrivi la funzione `resto`, che restituisce in `x0` il resto della divisione con segno di `x0` per `x1`. Se il divisore è zero restituisci il dividendo.

```inizio
.text
.global _start

resto:
    ret

_start:
    mov x0, #47
    mov x1, #10
    bl resto

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

resto:
    sdiv x2, x0, x1             // con x1 = 0 il quoziente è 0
    msub x0, x2, x1, x0
    ret

_start:
    mov x0, #47
    mov x1, #10
    bl resto

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

resto:
    udiv x2, x0, x1
    msub x0, x2, x1, x0
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

resto:
    sdiv x0, x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=resto x0=47 x1=10 atteso-x0=7
```
```prova nome="Un dividendo negativo" chiama=resto x0=-47 x1=10 atteso-x0=-7
```
```prova nome="Il divisore è zero" chiama=resto x0=47 x1=0 atteso-x0=47
```
```suggerimento
Il resto è `dividendo - quoziente * divisore`: `msub` lo calcola in una sola istruzione.
```
