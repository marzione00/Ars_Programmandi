---
titolo: Bits
obiettivo: Masks, fields, counts and small tricks.
---

## Turning on, turning off, inverting {#turning-on-turning-off-inverting}
OR turns on bit 0, `bic` turns off bit 4, XOR inverts bit 1.

```esempio
// Changes a single bit of a number at a time with three operations: turning on, turning off, inverting.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // 0b introduces a number written in base 2.
    mov x0, #0b11010110
    // orr with 1 turns on the last bit and leaves the others as they are.
    orr x19, x0, #1
    // The mask: only the bit to turn off is on.
    mov x1, #0b00010000
    // bic turns off in the first number the bits that are on in the mask.
    bic x20, x0, x1
    // eor inverts the given bit: here it was on and it goes off.
    eor x21, x0, #0b00000010

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 215
x20 = 198
x21 = 212
```

## Counting the bits that are one {#counting-the-bits-that-are-one}
`n AND (n − 1)` turns off the last bit that is on: the loop makes one pass for every one.

```esempio
// Counts the bits of a number that are on by turning off one at every pass. The count ends up in x19.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to examine, with six bits on.
    mov x0, #0b10110111
    // The count starts from zero.
    mov x19, #0
// The beginning of the loop: if the number has become zero goes to the end.
1:  cbz x0, 2f
    // Computes the number minus 1.
    sub x1, x0, #1
    // and between the two turns off the rightmost bit that is on.
    and x0, x0, x1
    // Counts one bit.
    add x19, x19, #1
    // Starts again.
    b 1b
// The end.
2:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 6
```

## Extracting and replacing a field {#extracting-and-replacing-a-field}
`ubfx` extracts the green from a color, `bfi` replaces it.

```esempio
// A color fits in three bytes: red, green, blue. The program extracts the green and then replaces it.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The color in base 16: 3A is the red, 7F the green, C2 the blue.
    ldr w0, =0x3A7FC2
    // ubfx takes 8 bits starting from number 8: it is the green.
    ubfx w19, w0, #8, #8
    // The new value of the green.
    mov w1, #0x10
    // bfi inserts those 8 bits in the same place without touching the others.
    bfi w0, w1, #8, #8
    // Keeps the modified color.
    mov w20, w0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 127
x20 = 3805378
```

## Power of two {#power-of-two}
A power of two has a single bit on.

```esempio
// Checks whether a number is a power of 2, that is whether it has a single bit on. x19 is left with 1 if it is.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to check.
    mov x0, #64
    // Computes the number minus 1: in a power of 2 all the lower bits turn on.
    sub x1, x0, #1
    // tst looks at the bits the two have in common.
    tst x0, x1
    // If there are none puts 1.
    cset x19, eq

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

## How many binary digits {#how-many-binary-digits}
`clz` counts the initial zeros: the rest of the 64 places is taken by the number.

```esempio
// Counts how many digits are needed to write 2026 in base 2.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number.
    mov x0, #2026
    // clz counts the zeros before the leftmost bit that is on.
    clz x1, x0
    // A register has 64 bits.
    mov x2, #64
    // Taking away the zeros leaves the digits: 11.
    sub x19, x2, x1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 11
```

## Mirroring the bits {#mirroring-the-bits}
`rbit` reverses the order of the bits; together with `clz` it finds the lowest bit that is on.

```esempio
// Reverses the order of the bits of a number and uses the result to find the first bit that is on from the right.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The starting number.
    mov w0, #0b1011000
    // rbit swaps the first bit with the last, the second with the one before the last, and so on.
    rbit w19, w0
    // After the reversal, the zeros on the left are those that were on the right: 3.
    clz w20, w19

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 436207616
x20 = 3
```

## Multiplying with shifts {#multiplying-with-shifts}
The product comes from adding the first number, shifted, once for every bit of the second one that is on.

```esempio
// Multiplies 123 by 45 using only additions and bit shifts, as in long multiplication with the digits 0 and 1.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first factor.
    mov x0, #123
    // The second factor.
    mov x1, #45
    // The result starts from zero.
    mov x19, #0
// The beginning of the loop: if the second factor is finished goes to the end.
1:  cbz x1, 3f
    // tbz looks at its last bit: if it is 0 there is nothing to add.
    tbz x1, #0, 2f
    // If it is 1 adds the first factor.
    add x19, x19, x0
// lsl shifts to the left: it doubles the first factor.
2:  lsl x0, x0, #1
    // lsr shifts to the right: it goes to the next bit of the second one.
    lsr x1, x1, #1
    // Starts again.
    b 1b
// The end: x19 is 5535.
3:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 5535
```

## An adder made of logic gates {#an-adder-made-of-logic-gates}
XOR gives the sum without carries, AND the carries, to be shifted by one place: repeat until none are left.

```esempio
// Adds 77 and 55 without using add, with the same operations as the circuits of the processor.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x19, #77
    // The second one.
    mov x1, #55
// The beginning of the loop: and finds the positions where both bits are on, where a carry is born.
1:  and x2, x19, x1
    // eor adds the bits without counting the carries.
    eor x19, x19, x1
    // The carries count one position further to the left, so double.
    lsl x1, x2, #1
    // If there are still some, it adds them in the next pass. At the end x19 is 132.
    cbnz x1, 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 132
```
