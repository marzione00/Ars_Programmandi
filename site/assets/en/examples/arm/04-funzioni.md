---
titolo: Functions and stack
obiettivo: Calls, arguments, registers to save, recursion.
---

## A function with two arguments {#a-function-with-two-arguments}
The arguments arrive in `x0` and `x1`, the result comes back in `x0`; the return address is in `x30`.

```esempio
// Writes a function that computes the area of a rectangle and calls it. The result ends up in x19. By
// convention the arguments of a function arrive in x0, x1 and so on, and the result comes back in x0.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The name of the function marks the point where it begins.
area:
    // Multiplies the two arguments.
    mul x0, x0, x1
    // ret goes back to the point the function was called from.
    ret

// The program begins here.
_start:
    // The first argument.
    mov x0, #12
    // The second one.
    mov x1, #8
    // bl jumps to the function and remembers in x30 where to come back.
    bl area
    // Keeps the result, 96.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 96
```

## Saving two registers {#saving-two-registers}
The function uses `x19` and gives it back as it was. Two registers are always saved at a time, so that `sp` stays a multiple of 16.

```esempio
// Computes a cube using x19 inside the function, but gives it back to the caller as it was before. x19
// must keep 777, the result arrives in x20.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function that computes the cube.
cube:
    // stp sets two registers aside on top of the stack, an area of memory used like a pile.
    stp x19, x30, [sp, #-16]!
    // Now it can use x19: it copies the number into it.
    mov x19, x0
    // The number times itself.
    mul x0, x0, x19
    // Once more: it is the cube.
    mul x0, x0, x19
    // ldp takes back the two values set aside.
    ldp x19, x30, [sp], #16
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // A value that must not be lost.
    mov x19, #777
    // The argument.
    mov x0, #5
    // Calls the function.
    bl cube
    // Keeps the result, 125.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 777
x20 = 125
```

## Recursive factorial {#recursive-factorial}
Every call leaves on the stack its own `n` together with the return address.

```esempio
// Computes the factorial of 10, the product of the numbers from 1 to 10, with a function that calls itself.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function receives the number n in x0.
factorial:
    // Compares n with 1.
    cmp x0, #1
    // If it is less than or equal goes to the final case.
    b.le 1f
    // Sets aside n and the return address: the next call will change both.
    stp x0, x30, [sp, #-16]!
    // Prepares n − 1.
    sub x0, x0, #1
    // Calls itself for n − 1.
    bl factorial
    // Takes back n, in x1, and the return address.
    ldp x1, x30, [sp], #16
    // Multiplies the result by n.
    mul x0, x0, x1
    // Goes back to the caller.
    ret
// The final case: the result is 1.
1:  mov x0, #1
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The number whose factorial we want.
    mov x0, #10
    // Calls the function.
    bl factorial
    // Keeps the result, 3628800.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 3628800
```

## Recursive Fibonacci {#recursive-fibonacci}
Two calls for every level: elegant and very slow. The Work view shows how many times the same calculation is repeated.

```esempio
// Computes the twelfth Fibonacci number: each one is the sum of the two before it. The function calls itself twice.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function receives the position n in x0.
fib:
    // Compares n with 2.
    cmp x0, #2
    // The first two numbers are equal to their position: the result is already in x0.
    b.lt 1f
    // Sets aside x19 and the return address.
    stp x19, x30, [sp, #-16]!
    // Sets x20 aside too.
    stp x20, xzr, [sp, #-16]!
    // Keeps n in x19.
    mov x19, x0
    // Prepares n − 1.
    sub x0, x0, #1
    // Computes the number before it.
    bl fib
    // Keeps it in x20.
    mov x20, x0
    // Prepares n − 2.
    sub x0, x19, #2
    // Computes the number before that.
    bl fib
    // Adds the two.
    add x0, x0, x20
    // Puts x20 back in place.
    ldp x20, xzr, [sp], #16
    // Puts x19 and the return address back in place.
    ldp x19, x30, [sp], #16
// Goes back to the caller.
1:  ret

// The program begins here.
_start:
    // The position being looked for.
    mov x0, #12
    // Calls the function.
    bl fib
    // Keeps the result, 144.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 144
```

## Reversing a sequence with the stack {#reversing-a-sequence-with-the-stack}
The last value left is the first to come out; every value left takes 16 bytes.

```esempio
// Shows that the stack gives the values back in reverse order: the last one put in is the first to come out.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first value.
    mov x0, #1
    // The second one.
    mov x1, #2
    // The third one.
    mov x2, #3
    // str with the exclamation mark moves the top of the stack, sp, down by 16 bytes and then writes.
    str x0, [sp, #-16]!
    // Puts the second one above the first.
    str x1, [sp, #-16]!
    // Puts the third one on top.
    str x2, [sp, #-16]!
    // ldr reads the value on top and then moves sp back up: x19 receives 3.
    ldr x19, [sp], #16
    // x20 receives 2.
    ldr x20, [sp], #16
    // x21 receives 1.
    ldr x21, [sp], #16

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 3
x20 = 2
x21 = 1
```

## Local variables {#local-variables}
The frame contains `x29`, `x30` and the space for the variables; `x29` points to its beginning.

```esempio
// Computes 3² + 4² keeping the steps in two local variables, which are on the stack and disappear at the end of the function.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function receives the two numbers in x0 and x1.
hypotenuse2:
    // Reserves 32 bytes and sets aside x29 and the return address.
    stp x29, x30, [sp, #-32]!
    // x29 marks the beginning of the frame of this function.
    mov x29, sp
    // The square of the first number.
    mul x0, x0, x0
    // Keeps it in the first variable, 16 bytes above x29.
    str x0, [x29, #16]
    // The square of the second one.
    mul x1, x1, x1
    // Keeps it in the second variable.
    str x1, [x29, #24]
    // Reads both again.
    ldp x0, x1, [x29, #16]
    // Adds them.
    add x0, x0, x1
    // Puts the registers back in place and frees the space.
    ldp x29, x30, [sp], #32
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The first number.
    mov x0, #3
    // The second one.
    mov x1, #4
    // Calls the function.
    bl hypotenuse2
    // Keeps the result, 25.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 25
```

## A function as an argument {#a-function-as-an-argument}
The address of the function travels in a register: `blr` jumps to the address it contains.

```esempio
// Passes to a function the address of another function, which is called twice: 9 squared, then squared again.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function that computes the square.
square:
    // Multiplies the number by itself.
    mul x0, x0, x0
    // Goes back to the caller.
    ret

// This one receives a number in x0 and the address of a function in x1.
apply_twice:
    // Sets aside x19 and the return address.
    stp x19, x30, [sp, #-16]!
    // Keeps the address of the function.
    mov x19, x1
    // blr calls the function that is at the address contained in the register.
    blr x19
    // Calls it again: the result in x0 is already the new argument.
    blr x19
    // Puts the registers back in place.
    ldp x19, x30, [sp], #16
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The starting number.
    mov x0, #9
    // The address of the function to apply.
    ldr x1, =square
    // Calls the function.
    bl apply_twice
    // Keeps the result, 6561.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 6561
```

## Tower of Hanoi {#tower-of-hanoi}
The number of moves: twice that of n−1 disks, plus one.

```esempio
// Counts how many moves are needed to move 10 disks in the game of the Tower of Hanoi. For n disks it
// takes twice the moves of n − 1 disks, plus one.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function receives the number of disks in x0.
moves:
    // Without disks the moves are zero: the result is already in x0.
    cbz x0, 1f
    // Sets the return address aside.
    str x30, [sp, #-16]!
    // Takes away a disk.
    sub x0, x0, #1
    // Counts the moves for those left.
    bl moves
    // Doubles them by shifting the bits to the left.
    lsl x0, x0, #1
    // Adds 1.
    add x0, x0, #1
    // Takes the return address back.
    ldr x30, [sp], #16
// Goes back to the caller.
1:  ret

// The program begins here.
_start:
    // Ten disks.
    mov x0, #10
    // Calls the function.
    bl moves
    // Keeps the result, 1023.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1023
```
