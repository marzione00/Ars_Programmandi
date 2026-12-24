---
titolo: Registers and instructions
obiettivo: Running a program one instruction at a time and reading the registers.
---
ARM processors work in phones, in tablets, in many laptops and in servers. The laboratory simulates their 64-bit version, called AArch64. The processor has 31 registers of 64 bits, from `x0` to `x30`, and an instruction almost always names three of them: first the destination, then the two operands.

```esempio
// Two calculations with the registers, the cells where the processor keeps the numbers it works on.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Puts 7 in the register x19.
    mov x19, #7
    // Puts 5 in the register x20.
    mov x20, #5
    // Adds the two and puts the result in a third register: 12.
    add x21, x19, x20
    // Takes 2 away from x20 and puts the result back in it: 3.
    sub x20, x20, #2

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 7
x20 = 3
x21 = 12
```

After `add` the two operands are still in their registers, because the result has a destination of its own. A number written in the instruction is preceded by `#`; everything that follows `//` is a comment.

Press **Slow motion** to follow the program in a drawing. **Step** executes one instruction and stops, **Back** undoes it. The drawing shows sixteen registers, chosen among those the program uses; the table at the bottom of the **Step by step** tab contains them all.

A program does not end by itself: it has to ask the operating system with service 93.

## One register, two names

The same register is called `x5` when it is used whole and `w5` when its low 32 bits are used. Writing in `w5` clears the high half of `x5`.

```esempio
// Shows what changes when half of a register is used.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number −1 has all 64 bits at 1.
    mov x19, #-1
    // w19 and w20 are the low halves, of 32 bits: writing in w20 clears the high half of x20.
    mov w20, w19
    // Copies the whole register, as a check.
    mov x21, x20

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -1
x20 = 0xffffffff
x21 = 0xffffffff
```

Two names have a special role. `xzr` is always zero: reading it gives 0, and what is written there is lost. `sp` points to the top of the stack, an area of memory described in a later lesson.

## Large numbers

Every instruction takes 32 bits, so a 64-bit number cannot fit inside it. `mov` accepts the numbers from 0 to 65535, their opposites and some other regular forms. For all the others write `ldr x0, =number`: the assembler keeps the number beside the code and the instruction reads it from memory.

```esempio
// Puts in a register numbers that are too large for a single instruction.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The sign = asks the assembler to find the way: it keeps the number in memory and reads it from there.
    ldr x19, =1234567890123
    // The 16 lowest bits; the others become zero.
    mov x20, #0x5678
    // movk writes the next 16 bits and leaves the others as they were.
    movk x20, #0x1234, lsl #16

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1234567890123
x20 = 0x12345678
```

`movk` is the alternative without memory: it composes the number in pieces of 16 bits.

## Esercizio: An expression {#espressione}
Compute in `x19` the value of `40 + 25 - 13`, using `mov`, `add` and `sub`, then end the program with code 0.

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
For the addition use add.
```
```regola vieta="\b52\b"
The result must be computed by the instructions.
```
```regola richiede="\bsub\b"
For the subtraction use sub.
```
```suggerimento
The destination is always the first register: `sub x19, x19, #13` takes 13 away from `x19`.
```

## Esercizio: Swapping two registers {#scambio}
Write the function `swap`, which swaps the contents of `x0` and `x1` using a third register. The function ends with `ret`.

```inizio
.text
.global _start

swap:
    ret

_start:
    mov x0, #3
    mov x1, #8
    bl swap

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

swap:
    mov x2, x0
    mov x0, x1
    mov x1, x2
    ret

_start:
    mov x0, #3
    mov x1, #8
    bl swap

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

swap:
    mov x0, x1
    mov x1, x0
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=swap x0=3 x1=8 atteso-x0=8 atteso-x1=3
```
```prova chiama=swap x0=-1 x1=1000000000000 atteso-x0=1000000000000 atteso-x1=-1
```
```suggerimento
After `mov x0, x1` the old value of `x0` is lost: it has to be kept first in another register, for example `x2`.
```
