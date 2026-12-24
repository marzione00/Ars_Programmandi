---
titolo: Data and memory
obiettivo: Declaring data, reading them with ldr and writing them with str.
---
Calculations happen only between registers. To use a piece of data that is in memory three steps are needed: bringing it into a register with `ldr`, computing, taking the result back to memory with `str`. It is the feature that distinguishes ARM from x86 processors, where an arithmetic instruction can read memory directly.

```esempio
// Reads two values from memory, computes the difference and writes it in memory.

// From here on there are the data, already written in memory at the start.
.data
// .quad reserves eight bytes that contain 42; price is the name of their address.
price: .quad 42
// Another eight bytes, which contain 7.
discount: .quad 7

// From here on there is reserved memory, which is zero at the start.
.bss
// .zero 8 reserves eight bytes equal to zero.
final: .zero 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The sign = puts the address of price in x1.
    ldr x1, =price
    // The square brackets mean “what is at this address”: it reads 42.
    ldr x2, [x1]
    // The address of discount.
    ldr x1, =discount
    // Reads 7.
    ldr x3, [x1]
    // Computes the difference: ARM does calculations only between registers.
    sub x19, x2, x3
    // The address of final.
    ldr x1, =final
    // str writes in memory: the register comes first, the address after.
    str x19, [x1]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 35
```

`ldr x1, =price` puts an address in the register; `ldr x2, [x1]`, with the square brackets, puts in the register the content of the memory at that address. In `str` the order of the operands does not change: the register to write is still the first.

| Declaration | Bytes per value | Reading | Writing |
|---|---|---|---|
| `.byte` | 1 | `ldrb w0` | `strb w0` |
| `.hword` | 2 | `ldrh w0` | `strh w0` |
| `.word` | 4 | `ldr w0` | `str w0` |
| `.quad` | 8 | `ldr x0` | `str x0` |

`ldrb` and `ldrh` clear the rest of the register. For signed numbers there are `ldrsb`, `ldrsh` and `ldrsw`, which repeat the sign.

## Three ways of giving an address

A distance in bytes can appear beside the register.

```esempio
// Reaches the elements of an array in the four ways available.

// From here on there are the data, already written in memory at the start.
.data
// Four consecutive values, of eight bytes each.
v:  .quad 10, 20, 30, 40

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first element.
    ldr x1, =v
    // Reads eight bytes further on, the second element; x1 does not change.
    ldr x19, [x1, #8]
    // Reads the first element and then moves x1 forward by 8.
    ldr x20, [x1], #8
    // With the exclamation mark x1 moves forward first: it reads the third element.
    ldr x21, [x1, #8]!
    // The index of the wanted element, counting from 0.
    mov x2, #3
    // Takes the initial address again.
    ldr x1, =v
    // Beginning plus index shifted by 3 bits, that is times 8: the fourth element.
    ldr x22, [x1, x2, lsl #3]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 20
x20 = 10
x21 = 30
x22 = 40
```

The form with the distance after the bracket serves to go through a sequence: it reads an element and prepares the address of the next one in a single instruction.

## The order of the bytes

A value of several bytes is kept starting from the least significant byte, in the order called little endian.

```esempio
// Shows in which order the bytes of a number are in memory.

// From here on there are the data, already written in memory at the start.
.data
// .word reserves four bytes.
n:  .word 0x11223344

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the number.
    ldr x1, =n
    // ldrb reads a byte: the first one in memory is 0x44, the least important.
    ldrb w19, [x1]
    // The last one in memory is 0x11, the most important.
    ldrb w20, [x1, #3]
    // strb writes a single byte; wzr is a register that is always zero.
    strb wzr, [x1]
    // Reads the four bytes again: only the end of the number has changed.
    ldr w21, [x1]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0x44
x20 = 0x11
x21 = 0x11223300
```

## An address that is not valid

The register between square brackets must contain an address of the program. If it contains something else, the operating system interrupts the program with a segmentation fault:

```esempio errore="address"
// Shows what happens when reading at an address that does not belong to the program.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Any number.
    mov x1, #5
    // Uses it as an address: the operating system stops the program.
    ldr x0, [x1]
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```

## Esercizio: Sum of three values {#somma}
The function `total` receives in `x0` the address of three consecutive values of eight bytes and must return their sum in `x0`.

```inizio
.data
data: .quad 4, 9, 30

.text
.global _start

total:
    ret

_start:
    ldr x0, =data
    bl total

    mov x8, #93
    svc #0
```
```soluzione
.data
data: .quad 4, 9, 30

.text
.global _start

total:
    ldr x1, [x0]
    ldr x2, [x0, #8]
    ldr x3, [x0, #16]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    ldr x0, =data
    bl total

    mov x8, #93
    svc #0
```
```sbagliata
.data
data: .quad 4, 9, 30

.text
.global _start

total:
    ldr x1, [x0]
    ldr x2, [x0, #1]
    ldr x3, [x0, #2]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
data: .quad 4, 9, 30

.text
.global _start

total:
    ldr x0, =data
    ldr x1, [x0]
    ldr x2, [x0, #8]
    ldr x3, [x0, #16]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Sum of 100, -30 and 7" chiama=_test atteso-x0=77
_test:
    ldr x0, =_data
    b total
.data
_data: .quad 100, -30, 7
```
```verifica nome="Values that do not fit in four bytes" chiama=_test atteso-x0=15000000001
_test:
    ldr x0, =_data
    b total
.data
_data: .quad 5000000000, 1, 10000000000
```
```suggerimento
Every value takes eight bytes, so the second one is at `[x0, #8]`.
```
```suggerimento
Use the address that arrives in `x0`: the check passes other data. Read the three values before changing `x0`.
```

## Esercizio: Reversing the bytes {#byte}
The function `reverse` receives in `x0` the address of four bytes and reverses their order in memory: the first becomes the last, the second becomes the third.

```inizio
.data
four: .byte 1, 2, 3, 4

.text
.global _start

reverse:
    ret

_start:
    ldr x0, =four
    bl reverse
    ldr x1, =four
    ldr w19, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.data
four: .byte 1, 2, 3, 4

.text
.global _start

reverse:
    ldr w1, [x0]
    rev w1, w1
    str w1, [x0]
    ret

_start:
    ldr x0, =four
    bl reverse
    ldr x1, =four
    ldr w19, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.data
four: .byte 1, 2, 3, 4

.text
.global _start

reverse:
    ldrb w1, [x0]
    ldrb w2, [x0, #3]
    strb w2, [x0]
    strb w1, [x0, #3]
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
four: .byte 1, 2, 3, 4

.text
.global _start

reverse:
    ldr x1, [x0]
    rev x1, x1
    str x1, [x0]
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="The bytes 0x11, 0x22, 0x33, 0x44" chiama=_test atteso-x0=0x11223344
_test:
    stp x29, x30, [sp, #-16]!
    ldr x0, =_data
    bl reverse
    ldr x1, =_data
    ldr w0, [x1]
    ldp x29, x30, [sp], #16
    ret
.data
_data: .byte 0x11, 0x22, 0x33, 0x44, 0x55, 0, 0, 0
```
```verifica nome="The next byte stays unchanged" chiama=_test atteso-x0=0x55
_test:
    stp x29, x30, [sp, #-16]!
    ldr x0, =_data
    bl reverse
    ldr x1, =_data
    ldrb w0, [x1, #4]
    ldp x29, x30, [sp], #16
    ret
.data
_data: .byte 0x11, 0x22, 0x33, 0x44, 0x55, 0, 0, 0
```
```suggerimento
With `ldrb` read the four bytes into four different registers, then write them with `strb` in the opposite positions.
```
```suggerimento
There is also an instruction that reverses the bytes of a register: `rev w1, w1`.
```
