---
titolo: Functions and stack
obiettivo: Calling a function, passing arguments and saving registers.
---
`bl` jumps to a label and puts in `x30` the address of the next instruction; `ret` resumes from that address. A function that calls no others does not touch memory.

```esempio
// Defines a function that computes the square of a number and calls it twice.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// square: receives a number in x0, returns its square in x0
square:
    // Multiplies the number by itself: the result stays in x0.
    mul x0, x0, x0
    // ret goes back to the instruction after the call.
    ret

// The program begins here.
_start:
    // Prepares the first argument.
    mov x0, #9
    // bl jumps to the function and puts in x30 the address to go back to.
    bl square
    // Keeps the first result, 81.
    mov x19, x0
    // Prepares the second argument.
    mov x0, #4
    // Calls the function again.
    bl square
    // Adds the second result: 81 + 16.
    add x19, x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 97
```

## The convention

So that functions written by different people can work together, a common convention is followed.

| Use | Registers |
|---|---|
| arguments, in order | from `x0` to `x7` |
| result | `x0` |
| to be given back as they were | from `x19` to `x28`, `x29` |
| return address | `x30` |
| free to be changed | the others, `x0`–`x7` included |

## Saving the registers

A second call writes `x30` again. A function that calls another one must therefore keep it on the stack, an area of memory in which the last value left is the first to be taken back. The register `sp` points to its top and must stay a multiple of 16: this is why two registers are saved at a time, with `stp` and `ldp`.

```esempio
// A function that calls another one and keeps safe the registers it needs.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// sum_squares: x0 squared plus x1 squared
sum_squares:
    // Reserves 32 bytes on the stack and saves two registers there; x30 is the return address, which the next call would change.
    stp x29, x30, [sp, #-32]!
    // Saves two more registers, which belong to the caller.
    stp x19, x20, [sp, #16]
    // The second argument will be needed after the call.
    mov x19, x1
    // Computes the square of the first argument, already in x0.
    bl square
    // Keeps the result.
    mov x20, x0
    // Prepares the second argument.
    mov x0, x19
    // Computes the second square.
    bl square
    // Adds the two results.
    add x0, x0, x20
    // Puts the registers back as they were.
    ldp x19, x20, [sp, #16]
    // Takes the return address back and gives back the space of the stack.
    ldp x29, x30, [sp], #32
    // Goes back to the caller.
    ret

// The function that computes a square.
square:
    // Multiplies the number by itself.
    mul x0, x0, x0
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // A value that must not be lost.
    mov x19, #1000
    // The first argument.
    mov x0, #3
    // The second argument.
    mov x1, #4
    // Calls the function.
    bl sum_squares
    // The result is 25, and x19 is still 1000.
    mov x21, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x21 = 25
x19 = 1000
```

`stp x29, x30, [sp, #-32]!` does two things at once: it lowers `sp` by 32 bytes and writes the two registers. The instruction that closes the function does them in reverse. When running one step at a time, the **Step by step** tab shows the content of the stack.

What happens without saving `x30`? The function goes back to the instruction that follows its own last call, and the program never ends or jumps elsewhere. It is the most common mistake of beginners.

## Recursion

A function can call itself, because every call leaves its own return address and its own data on the stack.

```esempio
// Computes the factorial of 5 with a function that calls itself.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// factorial: n in x0, result in x0
factorial:
    // Compares the number with 1.
    cmp x0, #1
    // If it is larger another call is needed.
    b.gt 1f
    // The case that is solved at once: the factorial of 1 is 1.
    mov x0, #1
    // Goes back to the caller.
    ret
// Puts on the stack the number and the return address: the call would change them.
1:  stp x0, x30, [sp, #-16]!
    // The previous number.
    sub x0, x0, #1
    // The factorial of the previous number arrives in x0.
    bl factorial
    // Takes back the number and the return address.
    ldp x1, x30, [sp], #16
    // Multiplies the number by the result.
    mul x0, x0, x1
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The number whose factorial is to be computed.
    mov x0, #5
    // Calls the function.
    bl factorial
    // Keeps the result, 120.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 120
```

## Esercizio: The largest of three {#massimo3}
The function `largest` is already written: it returns the larger of `x0` and `x1`. Write `largest3`, which receives three numbers in `x0`, `x1`, `x2` and calls `largest` twice. The function `largest` can change `x2`, so the third number has to be kept.

```inizio
.text
.global _start

largest:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0                  // x2 is free to be changed
    ret

largest3:
    ret

_start:
    mov x0, #4
    mov x1, #9
    mov x2, #6
    bl largest3

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

largest:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0                  // x2 is free to be changed
    ret

largest3:
    stp x2, x30, [sp, #-16]!
    bl largest
    ldr x1, [sp]
    bl largest
    ldp x2, x30, [sp], #16
    ret

_start:
    mov x0, #4
    mov x1, #9
    mov x2, #6
    bl largest3

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

largest:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0
    ret

largest3:
    mov x9, x30
    bl largest
    mov x1, x2
    bl largest
    mov x30, x9
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

largest:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0
    ret

largest3:
    mov x19, x2
    mov x20, x30
    bl largest
    mov x1, x19
    bl largest
    mov x30, x20
    ret

_start:
    mov x8, #93
    svc #0
```
```prova nome="The largest is the third" chiama=largest3 x0=4 x1=9 x2=26 atteso-x0=26
```
```prova nome="The largest is the first" chiama=largest3 x0=40 x1=9 x2=26 atteso-x0=40
```
```prova nome="Negative numbers" chiama=largest3 x0=-5 x1=-3 x2=-4 atteso-x0=-3
```
```prova nome="The registers x19 and x20 must come back as they were" chiama=largest3 x0=4 x1=9 x2=26 x19=777 x20=888 atteso-x0=26 atteso-x19=777 atteso-x20=888
```
```regola richiede="\bbl\s+largest\b"
The exercise asks you to use the function largest.
```
```suggerimento
Before the call save the third number and the return address together: `stp x2, x30, [sp, #-16]!`.
```
```suggerimento
After the first call the third number is on top of the stack: `ldr x1, [sp]`.
```

## Esercizio: Fibonacci sequence {#fibonacci}
Write the function `fib`, which receives `n` in `x0` and returns in `x0` the element with index `n` of the sequence 0, 1, 1, 2, 3, 5, 8… in which every number is the sum of the two before it. You can use a loop or recursion.

```inizio
.text
.global _start

fib:
    mov x0, #0
    ret

_start:
    mov x0, #10
    bl fib

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

fib:
    mov x1, #0                  // current element
    mov x2, #1                  // next element
1:  cbz x0, 2f
    add x3, x1, x2
    mov x1, x2
    mov x2, x3
    sub x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x0, #10
    bl fib

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

fib:
    mov x1, #0
    mov x19, #1
1:  cbz x0, 2f
    add x3, x1, x19
    mov x1, x19
    mov x19, x3
    sub x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=fib x0=10 atteso-x0=55
```
```prova chiama=fib x0=0 atteso-x0=0
```
```prova chiama=fib x0=1 atteso-x0=1
```
```prova nome="The registers x19 and x20 must come back as they were" chiama=fib x0=20 x19=777 x20=888 atteso-x0=6765 atteso-x19=777 atteso-x20=888
```
```suggerimento
Keep two consecutive numbers in two registers and at every pass move to the next two.
```
```suggerimento
With `n` equal to 0 the loop must not make any pass: check `x0` at the beginning.
```
