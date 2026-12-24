---
titolo: Loops and arrays
obiettivo: Repeating a group of instructions and going through a sequence of values.
---
A loop is a backward jump. It needs a counter, the instructions to repeat and a condition that sooner or later stops being true.

```esempio
// Adds the numbers from 100 to 1.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The sum starts from zero.
    mov x19, #0
    // The counter starts from 100 and goes down.
    mov x1, #100
// The beginning of the loop.
cycle:
    // Adds the counter to the sum.
    add x19, x19, x1
    // Takes 1 away from the counter and updates the flags.
    subs x1, x1, #1
    // b.ne goes back to the beginning until the counter reaches zero.
    b.ne cycle

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 5050
```

Counting downward saves an instruction: `subs` by itself prepares the flags that the jump reads.

Click on the number of a line to insert a breakpoint, then press **Run**: the program stops every time it arrives at that line and **Resume** makes it go on.

## Going through an array

The form `[x1], #8` reads an element and moves the address to the next one. A loop that goes through an array thus becomes very short.

```esempio
// Finds the largest number of an array.

// From here on there are the data, already written in memory at the start.
.data
// Five numbers of eight bytes.
v:  .quad 4, 9, 1, 7, 3
    // The point marks the current position: the length in bytes divided by 8 gives the number of elements.
    how_many = (. - v) / 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first element.
    ldr x1, =v
    // How many elements are left to examine.
    mov x2, #how_many
    // The largest one seen so far is the first.
    ldr x19, [x1]
// The beginning of the loop: reads an element and moves forward by 8 bytes.
1:  ldr x3, [x1], #8
    // Compares it with the largest one.
    cmp x3, x19
    // Chooses the larger of the two.
    csel x19, x3, x19, gt
    // One element less.
    subs x2, x2, #1
    // Goes on as long as some are left; 1b is the nearest label 1 going back.
    b.ne 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 9
```

The point marks the current position: the difference `. - v` is the number of bytes taken by the array.

## With an index

When the position is needed too, keep an index and multiply it by the size of an element with `lsl`: by 3 places for eight bytes, by 2 for four.

```esempio
// Finds the position of the last negative value of an array.

// From here on there are the data, already written in memory at the start.
.data
// Five numbers of four bytes.
v:  .word 12, -5, 8, -1, 20

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x1, =v
    // The index.
    mov x2, #0
    // The position found; −1 means “none”.
    mov x19, #-1
// The beginning of the loop: compares the index with 5.
1:  cmp x2, #5
    // If they are finished it leaves; 2f is the nearest label 2 going forward.
    b.ge 2f
    // Reads four bytes and keeps their sign.
    ldrsw x3, [x1, x2, lsl #2]
    // Compares the value with zero.
    cmp x3, #0
    // If it is negative keeps the index, otherwise leaves the answer as it is.
    csel x19, x2, x19, lt
    // Goes to the next one.
    add x2, x2, #1
    // Goes back to the beginning.
    b 1b
// The end of the loop.
2:
    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 3
```

The check is at the beginning of the loop, so the program is correct for an array without elements too.

## Esercizio: Sum of an array {#somma}
Write the function `total`, which receives in `x0` the address of an array of values of eight bytes and in `x1` the number of elements, and returns the sum in `x0`. For an array without elements the result is 0.

```inizio
.data
data: .quad 5, 10, 15

.text
.global _start

total:
    mov x0, #0
    ret

_start:
    ldr x0, =data
    mov x1, #3
    bl total

    mov x8, #93
    svc #0
```
```soluzione
.data
data: .quad 5, 10, 15

.text
.global _start

total:
    mov x2, #0
1:  cbz x1, 2f
    ldr x3, [x0], #8
    add x2, x2, x3
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    ldr x0, =data
    mov x1, #3
    bl total

    mov x8, #93
    svc #0
```
```sbagliata
.data
data: .quad 5, 10, 15

.text
.global _start

total:
    mov x2, #0
1:  ldr x3, [x0], #8
    add x2, x2, x3
    subs x1, x1, #1
    b.gt 1b
    mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
data: .quad 5, 10, 15

.text
.global _start

total:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    add x2, x2, x3
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Four elements: 100, -30, 7, 1" chiama=_test atteso-x0=78
_test:
    ldr x0, =_data
    mov x1, #4
    b total
.data
_data: .quad 100, -30, 7, 1, 5000
```
```verifica nome="No elements" chiama=_test atteso-x0=0
_test:
    ldr x0, =_data
    mov x1, #0
    b total
.data
_data: .quad 5000, 5000
```
```verifica nome="A single element" chiama=_test atteso-x0=5000000000
_test:
    ldr x0, =_data
    mov x1, #1
    b total
.data
_data: .quad 5000000000, 1
```
```suggerimento
Keep the sum in `x2`: `x0` is needed for the address until the end.
```
```suggerimento
Check `x1` with `cbz` at the beginning of the loop, before reading.
```

## Esercizio: Counting the negative values {#negativi}
Write the function `negatives`, which receives in `x0` the address of an array of signed values of **four** bytes and in `x1` the number of elements, and returns in `x0` how many elements are negative.

```inizio
.data
data: .word 3, -1, 0, -8

.text
.global _start

negatives:
    mov x0, #0
    ret

_start:
    ldr x0, =data
    mov x1, #4
    bl negatives

    mov x8, #93
    svc #0
```
```soluzione
.data
data: .word 3, -1, 0, -8

.text
.global _start

negatives:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    cmp w3, #0
    cinc x2, x2, lt             // adds 1 if the value is negative
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    ldr x0, =data
    mov x1, #4
    bl negatives

    mov x8, #93
    svc #0
```
```sbagliata
.data
data: .word 3, -1, 0, -8

.text
.global _start

negatives:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    cmp x3, #0
    cinc x2, x2, lt
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="The elements 3, -1, 0, -8, -2" chiama=_test atteso-x0=3
_test:
    ldr x0, =_data
    mov x1, #5
    b negatives
.data
_data: .word 3, -1, 0, -8, -2, -7, -7, -7, -7, -7
```
```verifica nome="No negative value" chiama=_test atteso-x0=0
_test:
    ldr x0, =_data
    mov x1, #3
    b negatives
.data
_data: .word 0, 1, 2, -3
```
```suggerimento
`ldr w3` clears the high half of `x3`: the comparison has to be done on `w3`, which contains the sign, or the value has to be read with `ldrsw`.
```
```suggerimento
`cinc x2, x2, lt` increases the counter only if the condition is true.
```
