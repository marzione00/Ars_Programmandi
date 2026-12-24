---
titolo: Comparisons and jumps
obiettivo: Building a decision with cmp, conditional jumps and csel.
---
The processor executes the instructions in the order in which they are written, until a jump points to another place. `b` always jumps; `b.lt`, `b.eq` and the other conditional jumps read the flags and jump only if the condition is true. `cmp a, b` prepares the flags by computing `a - b` without keeping the result.

```esempio
// Finds the larger of two numbers with a jump.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x0, #12
    // The second number.
    mov x1, #30
    // For now the first one is assumed to be the larger.
    mov x19, x0
    // Compares the second one with the chosen one: cmp sets the flags.
    cmp x1, x19
    // b.le jumps if the second one is not larger: there is nothing else to do.
    b.le finish
    // Otherwise the larger is the second one.
    mov x19, x1
// A label: the name of this point of the program.
finish:
    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 30
```

| Condition | With sign | Without sign |
|---|---|---|
| equal, different | `b.eq`, `b.ne` | `b.eq`, `b.ne` |
| less | `b.lt` | `b.lo` |
| less than or equal | `b.le` | `b.ls` |
| greater | `b.gt` | `b.hi` |
| greater than or equal | `b.ge` | `b.hs` |

The distinction is necessary because the same bits can represent different numbers: the value with all its bits at one is -1 if read with sign, the largest possible if read without sign.

## Comparing with zero

Comparison with zero is so frequent that it has instructions of its own: `cbz` jumps if the register is zero, `cbnz` if it is not. `tbz` and `tbnz` check a single bit. None of them uses the flags.

```esempio
// Says whether a number is odd by looking at its last bit.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to examine.
    mov x0, #17
    // tbz jumps if the given bit is zero: bit 0 is zero in even numbers.
    tbz x0, #0, even
    // It arrives here if the number is odd.
    mov x19, #1
    // Jumps past the other case.
    b finish
// The case of the even number.
even:
    // The answer is 0.
    mov x19, #0
// Here the two cases join.
finish:
    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
```

The structure “if… otherwise” requires two jumps: a conditional one, which leads to the second case, and an unconditional one, which at the end of the first case avoids running the second one too.

## Choosing without jumping

`csel` copies one of two registers according to a condition. `cset` writes 1 or 0. The first example becomes shorter and execution always follows the same path:

```esempio
// Finds the larger of two numbers without jumps.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x0, #12
    // The second number.
    mov x1, #30
    // Compares them.
    cmp x0, x1
    // csel chooses the first if it is greater, otherwise the second.
    csel x19, x0, x1, gt
    // cset puts 1 if they were equal, otherwise 0.
    cset x20, eq

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 30
x20 = 0
```

A real processor tries to guess the outcome of the jumps before knowing it, and a mistake costs it about ten cycles. With `csel` there is nothing to guess: it is the better choice when the decision depends on irregular data.

## Esercizio: Absolute value {#assoluto}
Write the function `abs_value`, which receives a signed number in `x0` and returns its absolute value in `x0`.

```inizio
.text
.global _start

abs_value:
    ret

_start:
    mov x0, #-9
    bl abs_value

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

abs_value:
    cmp x0, #0
    b.ge 1f
    neg x0, x0
1:  ret

_start:
    mov x0, #-9
    bl abs_value

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

abs_value:
    neg x0, x0
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

abs_value:
    cmp x0, #0
    b.hs 1f
    neg x0, x0
1:  ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=abs_value x0=-9 atteso-x0=9
```
```prova chiama=abs_value x0=14 atteso-x0=14
```
```prova chiama=abs_value x0=0 atteso-x0=0
```
```prova nome="A number that does not fit in 32 bits" chiama=abs_value x0=-5000000000 atteso-x0=5000000000
```
```suggerimento
If the number is greater than or equal to zero jump over the instruction `neg`.
```
```suggerimento
The numeric label `1:` is reached with `1f` if it is further on, with `1b` if it comes before.
```

## Esercizio: Limiting a value {#limita}
Write the function `clamp`, which receives a value in `x0`, a minimum in `x1` and a maximum in `x2`. It returns the value in `x0`, replaced by the minimum if it is smaller and by the maximum if it is larger.

```inizio
.text
.global _start

clamp:
    ret

_start:
    mov x0, #150
    mov x1, #0
    mov x2, #100
    bl clamp

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

clamp:
    cmp x0, x1
    csel x0, x1, x0, lt
    cmp x0, x2
    csel x0, x2, x0, gt
    ret

_start:
    mov x0, #150
    mov x1, #0
    mov x2, #100
    bl clamp

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

clamp:
    cmp x0, x1
    csel x0, x1, x0, gt
    cmp x0, x2
    csel x0, x2, x0, lt
    ret

_start:
    mov x8, #93
    svc #0
```
```prova nome="The value goes beyond the maximum" chiama=clamp x0=150 x1=0 x2=100 atteso-x0=100
```
```prova nome="The value is below the minimum" chiama=clamp x0=-7 x1=0 x2=100 atteso-x0=0
```
```prova nome="The value is in the interval" chiama=clamp x0=42 x1=0 x2=100 atteso-x0=42
```
```prova nome="An interval of negative numbers" chiama=clamp x0=-50 x1=-100 x2=-60 atteso-x0=-60
```
```suggerimento
There are two decisions one after the other: first the comparison with the minimum, then the one with the maximum.
```
```suggerimento
`csel x0, x1, x0, lt` copies `x1` into `x0` if the condition is true, otherwise it leaves `x0` as it is.
```
