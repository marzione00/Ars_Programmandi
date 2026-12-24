---
titolo: Bits and masks
obiettivo: Isolating, setting, shifting and extracting groups of bits.
---
Logical operations work on every pair of bits independently. Combined with a value chosen on purpose, called a mask, they make it possible to act on a part of the register.

| Instruction | Effect | Typical use |
|---|---|---|
| `and` | 1 if both bits are 1 | keeping the bits of the mask and clearing the others |
| `orr` | 1 if at least one bit is 1 | setting the bits of the mask to 1 |
| `eor` | 1 if the bits are different | inverting the bits of the mask |
| `bic` | `and` with the inverted mask | clearing the bits of the mask |
| `mvn` | inverts every bit | |

```esempio
// Turns off, turns on and inverts single bits.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // A number written in base two.
    mov x1, #0b11010110
    // and keeps the bits where the second number has 1: the four lowest are left.
    and x19, x1, #0b00001111
    // orr turns on the bits where the second number has 1: here the last one.
    orr x20, x1, #0b00000001
    // eor inverts the bits where the second number has 1: all eight.
    eor x21, x1, #0b11111111

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0b0110
x20 = 0b11010111
x21 = 0b00101001
```

A 32-bit instruction cannot contain just any mask. The ones allowed are made of a group of consecutive ones, repeated if needed: `0xff`, `0xf0`, `0x00ff00ff`. The mask `0b101` has to be put in a register first.

## Shifting the bits

`lsl` shifts the bits to the left and fills with zeros: every position is equivalent to a multiplication by 2. `lsr` shifts them to the right and divides an unsigned number by 2; `asr` keeps the sign; `ror` brings them back in from the other side.

```esempio
// Multiplies, divides and rotates by shifting the bits.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The starting number.
    mov x1, #5
    // Three places to the left: 5 × 8 = 40.
    lsl x19, x1, #3
    // Another number.
    mov x1, #200
    // Two places to the right: 200 / 4 = 50.
    lsr x20, x1, #2
    // A negative number.
    mov x1, #-40
    // asr keeps the sign: −40 / 8 = −5.
    asr x21, x1, #3
    // The eight lowest bits at 1.
    mov w1, #0x000000ff
    // ror rotates: the bits that go out on one side come back in on the other.
    ror w22, w1, #4

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 40
x20 = 50
x21 = -5
x22 = 0xf000000f
```

## Bit fields

A color can take three bytes: red, green and blue. `ubfx` extracts a group of bits in a single instruction, saying from which position it begins and how many there are; `bfi` does the opposite and inserts it.

```esempio
// Extracts the green from a color written in a single number, then removes it.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Three components of 8 bits: red 3A, green 7F, blue C2.
    ldr w1, =0x3A7FC2
    // ubfx extracts eight bits starting from number 8: the green.
    ubfx w19, w1, #8, #8
    // The value to put in its place.
    mov w2, #0
    // bfi inserts eight bits in that position: the green becomes zero.
    bfi w1, w2, #8, #8
    // Copies the color without green.
    mov w20, w1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0x7F
x20 = 0x3A00C2
```

The processor uses the same technique to read its own instructions: the five lowest bits almost always give the destination register. The **Instructions** view divides every instruction into its fields.

## Esercizio: Counting the bits {#conta}
Write the function `count`, which receives a value in `x0` and returns in `x0` how many of its 64 bits are 1.

```inizio
.text
.global _start

count:
    mov x0, #0
    ret

_start:
    mov x0, #0b10110
    bl count

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

count:
    mov x1, #0
1:  cbz x0, 2f
    and x2, x0, #1              // least significant bit
    add x1, x1, x2
    lsr x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x0, #0b10110
    bl count

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

count:
    mov x1, #0
    mov x3, #32
1:  and x2, x0, #1
    add x1, x1, x2
    lsr x0, x0, #1
    subs x3, x3, #1
    b.ne 1b
    mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=count x0=0b10110 atteso-x0=3
```
```prova chiama=count x0=0 atteso-x0=0
```
```prova nome="All the bits at 1" chiama=count x0=-1 atteso-x0=64
```
```prova nome="The register x19 must come back as it was" chiama=count x0=0x8000000000000001 x19=777 atteso-x0=2 atteso-x19=777
```
```suggerimento
At every pass add the lowest bit, obtained with `and`, and shift the value by one position to the right.
```
```suggerimento
With `lsr` zeros come in from the left, so the value becomes zero in 64 passes at most. With `asr` a negative number would never become zero.
```

## Esercizio: Power of two {#potenza}
Write the function `power2`, which returns 1 in `x0` if the value in `x0`, without sign, is a power of 2, otherwise 0. A number greater than zero is a power of 2 when it has a single bit at 1, and in this case `n AND (n - 1)` is 0.

```inizio
.text
.global _start

power2:
    mov x0, #0
    ret

_start:
    mov x0, #64
    bl power2

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

power2:
    cbz x0, 1f
    sub x1, x0, #1
    tst x0, x1
    cset x0, eq
1:  ret

_start:
    mov x0, #64
    bl power2

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

power2:
    sub x1, x0, #1
    tst x0, x1
    cset x0, eq
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=power2 x0=64 atteso-x0=1
```
```prova chiama=power2 x0=96 atteso-x0=0
```
```prova chiama=power2 x0=1 atteso-x0=1
```
```prova nome="Zero is not a power of 2" chiama=power2 x0=0 atteso-x0=0
```
```prova nome="The largest power" chiama=power2 x0=0x8000000000000000 atteso-x0=1
```
```prova nome="Two distant bits" chiama=power2 x0=0x8000000000000001 atteso-x0=0
```
```suggerimento
Deal with the case of zero separately, then use `tst` between the number and the number minus one. `cset` turns the flag into 1 or 0.
```
