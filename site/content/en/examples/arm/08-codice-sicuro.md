---
titolo: Secure code
obiettivo: Checking indexes, sizes and the answers of the operating system.
---

## An index to check {#an-index-to-check}
A single comparison without sign excludes both the indexes that are too large and the negative ones, which become huge when read this way.

```esempio
// Reads an element of an array only if the requested position exists. x19 keeps the value, or −1 if it was refused.

// From here on there are the data, already written in memory at the start.
.data
// Four values.
v: .quad 10, 20, 30, 40
// How many there are.
how_many = (. - v) / 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The position received from outside: it is wrong.
    mov x0, #-1
    // Prepares the answer in case of refusal.
    mov x19, #-1
    // The number of elements.
    mov x2, #how_many
    // Compares the position with that number.
    cmp x0, x2
    // b.hs compares without sign: −1 becomes a huge number, so it is refused too.
    b.hs finish
    // The position is valid: takes the address of the array.
    ldr x1, =v
    // Reads the element.
    ldr x19, [x1, x0, lsl #3]
// The end.
finish:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -1
```

## Reading at most the space available {#reading-at-most-the-space-available}
The size of the reserved space is also the limit passed to the operating system: the extra bytes stay waiting.

```esempio
// Reads a name into a space of 8 bytes without ever going beyond it.

// From here on there is reserved memory, which is zero at the start.
.bss
// The reserved space.
name: .zero 8
// Its size, computed by the assembler.
space = . - name

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Where to read from: the keyboard.
    mov x0, #0
    // Where to put the characters.
    ldr x1, =name
    // The maximum number of bytes is exactly the size of the space.
    mov x2, #space
    // Request number 63: reading.
    mov x8, #63
    // Passes the request.
    svc #0
    // x0 says how many bytes have arrived: it will write the same number.
    mov x2, x0
    // Where to write: on the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```ingresso
Massimiliano
```
```uscita
Massimil
```

## The answer of the operating system {#the-answer-of-the-operating-system}
A negative number in `x0` is an error: here descriptor 7 is not open. Ignoring it means believing that the text was written.

```esempio
// Checks the answer of the operating system after a wrong request. The error code stays in x19.

// From here on there are the data, already written in memory at the start.
.data
// A text to write.
text: .ascii "hello"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Descriptor 7 has not been opened: the request will fail.
    mov x0, #7
    // The address of the text.
    ldr x1, =text
    // Four bytes.
    mov x2, #4
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0
    // Compares the answer with zero.
    cmp x0, #0
    // If it is negative it is an error and it keeps it: here −9, that is descriptor not open. Otherwise it puts zero.
    csel x19, x0, xzr, lt

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -9
```

## Addition with a check {#addition-with-a-check}
`b.vs` jumps if the signed result does not fit in the register: the program can react instead of going on with a wrong number.

```esempio
// Adds 1 to the largest possible number and notices that the result is not valid.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The largest signed integer of 64 bits.
    mov x0, #0x7fffffffffffffff
    // adds adds and updates the flags: the limit is exceeded and V turns on.
    adds x19, x0, #1
    // b.vc jumps only if that flag is off.
    b.vc finish
    // The number is too large: reports the error with −1.
    mov x19, #-1
// The end.
finish:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -1
```

## The division that gives no warning {#the-division-that-gives-no-warning}
Dividing by zero on ARM gives 0 without any error: an explicit check avoids mistaking it for a result.

```esempio
// Shows that ARM divides by zero without protest: the check is up to the program.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to divide.
    mov x0, #100
    // The divisor: it is zero.
    mov x1, #0
    // The division gives 0 without any warning.
    udiv x19, x0, x1
    // Prepares an answer that reports the error.
    mov x20, #-1
    // If the divisor is zero skips the division.
    cbz x1, finish
    // This division is carried out only with a valid divisor.
    udiv x20, x0, x1
// The end.
finish:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
x20 = -1
```

## Erasing a secret {#erasing-a-secret}
After use the memory that contained the key is cleared: `stp` with `xzr` writes 16 bytes of zeros.

```esempio
// Erases a secret key from memory as soon as it is no longer needed, so nobody can find it.

// From here on there are the data, already written in memory at the start.
.data
// The key: two values of eight bytes.
key: .quad 0x1122334455667788, 0x99AABBCCDDEEFF00

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the key.
    ldr x0, =key
    // xzr is always zero: stp writes 16 bytes of zeros all at once.
    stp xzr, xzr, [x0]
    // Reads the two parts again.
    ldp x1, x2, [x0]
    // Joins them: the result is zero only if both are.
    orr x19, x1, x2

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
```

## Constant-time comparison {#constant-time-comparison}
All the bytes are always examined, even after a difference: the number of instructions does not reveal how many were right.

```esempio vista="lavoro"
// Compares two codes always looking at them in full, so the time taken does not reveal where they differ.

// From here on there are the data, already written in memory at the start.
.data
// The right code.
right: .ascii "a1b2c3d4"
// The one received, wrong in the second half.
test:  .ascii "a1b2XXXX"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x0, =right
    // The address of the second one.
    ldr x1, =test
    // Eight characters to compare.
    mov x2, #8
    // It will gather all the differences.
    mov w3, #0
// The beginning of the loop: reads a character of the right code.
1:  ldrb w4, [x0], #1
    // Reads the corresponding one of the other.
    ldrb w5, [x1], #1
    // eor gives zero if they are equal.
    eor w4, w4, w5
    // orr accumulates the difference.
    orr w3, w3, w4
    // One character less.
    subs x2, x2, #1
    // Goes on in any case to the end.
    b.ne 1b
    // Checks whether there were any differences.
    cmp w3, #0
    // Puts 1 if there was none. Here 0 stays.
    cset x19, eq

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
```

## The number of the process {#the-number-of-the-process}
`getpid` is one of the simplest services: no arguments, a number in answer. The Operating system view shows the passage to the kernel.

```esempio vista="sistema"
// Asks the operating system for the number of the process, that is of the running program.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Request number 172: giving the number of the process.
    mov x8, #172
    // Passes the request.
    svc #0
    // The answer arrives in x0: keeps it.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1000
```
