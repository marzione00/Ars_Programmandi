---
titolo: Arithmetic and flags
obiettivo: Multiplying, dividing, combining shifts and understanding what the flags record.
---
The four operations all have the same form: a destination and two registers.

```esempio
// Multiplies, adds and changes sign.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x1, #6
    // The second number.
    mov x2, #7
    // The product, 42.
    mul x19, x1, x2
    // madd multiplies the first two and adds the third: 84.
    madd x20, x1, x2, x19
    // neg changes sign: −84.
    neg x21, x20

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 42
x20 = 84
x21 = -84
```

`mul` works between registers: to multiply by a number, first it has to be put in a register.

## Division

`sdiv` divides with sign, `udiv` without sign. The quotient loses the decimals and the remainder is not computed: it is obtained with `msub`, which subtracts a product from a register.

```esempio
// Turns 137 minutes into hours and minutes with a division.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The minutes.
    mov x1, #137
    // The divisor.
    mov x2, #60
    // The quotient: 2 hours.
    sdiv x19, x1, x2
    // ARM does not give the remainder: it is computed by taking away quotient times divisor. It is 17 minutes.
    msub x20, x19, x2, x1

    // xzr is always zero: dividing by zero gives 0, without any error.
    sdiv x21, x1, xzr

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2
x20 = 17
x21 = 0
```

On x86 division by zero interrupts the program, on ARM it produces 0 and the program goes on. Whoever writes the program must therefore check the divisor: the C language, for example, promises no result in this case.

## A shift included in the price

The second operand can be shifted by some places before reaching the arithmetic unit. Shifting to the left by `n` places means multiplying by $2^n$, so a single instruction computes expressions such as `a + b * 8`.

```esempio
// Shifts the second operand while doing the calculation.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x1, #10
    // The second number.
    mov x2, #3
    // Shifts 3 by three bits, that is multiplies it by 8, then adds: 34.
    add x19, x1, x2, lsl #3
    // 3 plus 3 times 4: it is a way of multiplying by 5.
    add x20, x2, x2, lsl #2
    // 10 minus 3 times 2: 4.
    sub x21, x1, x2, lsl #1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 34
x20 = 15
x21 = 4
```

## The flags

Four bits note down the properties of a result.

| Flag | It is 1 when |
|---|---|
| `N` | the result, read with sign, is negative |
| `Z` | the result is zero |
| `C` | the unsigned addition produced a carry, or the subtraction did not need a borrow |
| `V` | the result of a signed operation does not fit in the register |

`add` and `sub` leave the flags as they are. To update them, use the form with a final `s`, `adds` and `subs`. The example adds 1 to the maximum signed value of 32 bits: the result cannot be represented and `V` becomes 1.

```esempio
// Goes beyond the limit of a 32-bit number and finds out with the flags.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The largest signed number in 32 bits.
    mov w1, #0x7fffffff
    // adds adds 1 and updates the flags: the result becomes negative.
    adds w19, w1, #1
    // V is 1: the limit of signed numbers has been exceeded.
    cset x20, vs
    // N is 1: the result is negative.
    cset x21, mi
    // C is 0: as unsigned numbers the result is right.
    cset x22, cs

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0x80000000
x20 = 1
x21 = 1
x22 = 0
```

The difference to remember concerns `C` after a subtraction: on ARM it is 1 when there is **no** borrow, on x86 it is 1 when there is one.

## Esercizio: Polynomial {#polinomio}
Write the function `polynomial`, which receives `x` in `x0` and returns in `x0` the value of $3x^2 - 5x + 2$.

```inizio
.text
.global _start

polynomial:
    ret

_start:
    mov x0, #4
    bl polynomial

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

polynomial:
    mul x1, x0, x0              // x squared
    add x1, x1, x1, lsl #1      // times 3
    add x2, x0, x0, lsl #2      // 5 x
    sub x0, x1, x2
    add x0, x0, #2
    ret

_start:
    mov x0, #4
    bl polynomial

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

polynomial:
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
```prova chiama=polynomial x0=4 atteso-x0=30
```
```prova chiama=polynomial x0=0 atteso-x0=2
```
```prova chiama=polynomial x0=-2 atteso-x0=24
```
```suggerimento
First compute $x^2$ in `x1`, multiply it by 3, then compute $5x$ in another register.
```
```suggerimento
To multiply by 3 you can put 3 in a register and use `mul`, or write `add x1, x1, x1, lsl #1`.
```

## Esercizio: The remainder {#resto}
Write the function `remainder`, which returns in `x0` the remainder of the signed division of `x0` by `x1`. If the divisor is zero return the dividend.

```inizio
.text
.global _start

remainder:
    ret

_start:
    mov x0, #47
    mov x1, #10
    bl remainder

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

remainder:
    sdiv x2, x0, x1             // with x1 = 0 the quotient is 0
    msub x0, x2, x1, x0
    ret

_start:
    mov x0, #47
    mov x1, #10
    bl remainder

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

remainder:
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

remainder:
    sdiv x0, x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=remainder x0=47 x1=10 atteso-x0=7
```
```prova nome="A negative dividend" chiama=remainder x0=-47 x1=10 atteso-x0=-7
```
```prova nome="The divisor is zero" chiama=remainder x0=47 x1=0 atteso-x0=47
```
```suggerimento
The remainder is `dividend - quotient * divisor`: `msub` computes it in a single instruction.
```
