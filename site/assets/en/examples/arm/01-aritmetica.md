---
titolo: Registers and arithmetic
obiettivo: Moving values, adding, multiplying, dividing.
---

## An addition {#an-addition}
Three registers: the destination is separate from the two operands, which stay unchanged.

```esempio
// The simplest program: it adds two numbers. The result stays in the register x21. Registers are the
// cells where the processor keeps the values it works on; each one contains 64 bits.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // mov copies a value: it puts 40 in x19. The sign # marks a number written in the instruction.
    mov x19, #40
    // Puts 2 in x20.
    mov x20, #2
    // add adds the two registers on the right and writes the result in the first one: 42.
    add x21, x19, x20

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 40
x20 = 2
x21 = 42
```

## Multiplying with a shift {#multiplying-with-a-shift}
The second operand can be shifted before the addition: one instruction multiplies by 5, another by 9, and a third adds 1.

```esempio
// Multiplies 7 by 5 and by 9 with an addition and a bit shift, without multiplications.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Puts 7 in x0.
    mov x0, #7
    // lsl #2 shifts to the left by two places, that is it multiplies by 4: 7 + 28 is 35.
    add x19, x0, x0, lsl #2
    // lsl #3 multiplies by 8: 7 + 56 is 63.
    add x20, x0, x0, lsl #3
    // Adds 1: 64.
    add x20, x20, #1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 35
x20 = 64
```

## Quotient and remainder {#quotient-and-remainder}
`udiv` gives the quotient; the remainder is obtained with `msub`, which subtracts a product.

```esempio
// Turns 137 minutes into hours and minutes with a division. The hours stay in x19, the minutes in x20.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to divide.
    mov x0, #137
    // The divisor.
    mov x1, #60
    // udiv divides without sign and gives only the quotient: 2 hours.
    udiv x19, x0, x1
    // msub multiplies and subtracts: 137 − 2 × 60 is the remainder, 17 minutes.
    msub x20, x19, x1, x0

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
```

## Signed division {#signed-division}
The quotient is rounded toward zero and the remainder takes the sign of the dividend.

```esempio
// Divides a negative number. The quotient ends up in x19, the remainder in x20.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to divide.
    mov x0, #-17
    // The divisor.
    mov x1, #5
    // sdiv divides taking the sign into account and truncates toward zero: −3.
    sdiv x19, x0, x1
    // msub computes the remainder: −17 − (−3) × 5 is −2.
    msub x20, x19, x1, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -3
x20 = -2
```

## Swapping two registers {#swapping-two-registers}
AArch64 has no instruction that swaps two registers: a support register is needed.

```esempio
// Swaps the content of two registers using a third one as support.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first register contains 1.
    mov x19, #1
    // The second one contains 2.
    mov x20, #2
    // Sets the first value aside.
    mov x0, x19
    // Copies the second one into the first.
    mov x19, x20
    // Puts the value kept aside into the second one.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2
x20 = 1
```

## Extending a small number {#extending-a-small-number}
The same byte read without sign and with sign: 200 or −56.

```esempio
// Reads the same byte in two ways: as an unsigned number and as a signed number.

// From here on there are the data, already written in memory at the start.
.data
// .byte reserves a byte and puts 200 in it.
n: .byte 200

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // ldr with the sign = loads the address of the piece of data into x1.
    ldr x1, =n
    // ldrb reads a byte and fills the rest with zeros: 200. w19 is the low half of x19.
    ldrb w19, [x1]
    // ldrsb repeats the sign bit: the same bits are −56.
    ldrsb x20, [x1]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 200
x20 = -56
```

## A 128-bit product {#a-128-bit-product}
`mul` gives the low half of the product, `umulh` the high one.

```esempio
// Multiplies by 2 the largest number that fits in 64 bits. The result needs 65 of them.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // −1 has all 64 bits on: read without sign it is the largest number.
    mov x0, #-1
    // The second factor.
    mov x1, #2
    // umulh gives the high half of the product: it contains the extra bit, that is 1.
    umulh x19, x0, x1
    // mul gives the low half.
    mul x20, x0, x1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = -2
```

## Absolute value without jumps {#absolute-value-without-jumps}
`cneg` changes the sign only if the condition is true.

```esempio
// Computes the absolute value of a number, that is the number without its sign, avoiding jumps.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The starting number.
    mov x0, #-9
    // cmp compares it with zero and remembers the outcome in the flags, small signals of the processor.
    cmp x0, #0
    // cneg changes the sign only if the condition is true: lt means “less”. The result is 9.
    cneg x19, x0, lt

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

## Adding 128-bit numbers {#adding-128-bit-numbers}
`adds` leaves the carry in C, `adc` adds it to the next addition.

```esempio
// Adds 1 to a 128-bit number, kept in two registers of 64.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The low half, with all its bits on.
    mov x0, #-1
    // The high half.
    mov x1, #1
    // The number to add.
    mov x2, #1
    // adds adds and remembers the carry: the result goes beyond 64 bits and goes back to zero.
    adds x19, x0, x2
    // adc also adds the carry to the high half, which becomes 2. xzr is a register that is always zero.
    adc x20, x1, xzr

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
x20 = 2
```
