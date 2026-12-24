---
titolo: Input and output
obiettivo: Writing and reading through the operating system, converting a number into text.
---
A program does not access the screen or the keyboard directly: it asks the operating system for a service with the instruction `svc #0`. The number of the service goes in `x8`, the arguments in `x0`, `x1` and `x2`; the answer comes back in `x0`, the other registers stay as they were.

| Service | `x8` | `x0` | `x1` | `x2` |
|---|---|---|---|---|
| reading | 63 | 0, the keyboard | address to write to | bytes available |
| writing | 64 | 1, the screen | address of the text | number of bytes |
| ending | 93 | exit code | | |

The numbers are those of Linux on ARM. On x86 the same system uses 0, 1 and 60: an assembly program is valid only for the processor and the system it is written for.

```esempio
// Writes a text on the screen by asking the operating system.

// From here on there are the data, already written in memory at the start.
.data
// .ascii puts the characters in memory one after the other; \n starts a new line.
text:  .ascii "Welcome to the laboratory\n"
        // The point marks the current position: minus the beginning it gives the length of the text.
        length = . - text

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Where: 1 is the screen.
    mov x0, #1
    // The address of the text.
    ldr x1, =text
    // How many bytes to write.
    mov x2, #length
    // Request number 64: writing.
    mov x8, #64
    // Passes the request to the operating system.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
Welcome to the laboratory
```

## Reading a line

After the reading `x0` contains the number of bytes received, including the character that ends the line. The following program turns lowercase letters into uppercase ones: in the ASCII encoding the two series are 32 apart.

```esempio
// Reads a line from the keyboard and writes it back in uppercase.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for one hundred characters.
row:   .zero 100

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // From where: 0 is the keyboard.
    mov x0, #0
    // Where to put the characters.
    ldr x1, =row
    // One hundred at most.
    mov x2, #100
    // Request number 63: reading.
    mov x8, #63
    // Waits for the row.
    svc #0
    // x0 says how many bytes have arrived: keeps them.
    mov x19, x0

    // The index of the character to examine.
    mov x3, #0
// The beginning of the loop: compares the index with the number of characters.
1:  cmp x3, x19
    // If they are finished goes to write.
    b.ge 2f
    // Reads a character.
    ldrb w4, [x1, x3]
    // Takes away the code of the letter a: a lowercase letter gives a number from 0 to 25.
    sub w5, w4, #'a'
    // Compares with 25.
    cmp w5, #25
    // hi reads the numbers as positive, so it also excludes what comes before a.
    b.hi 3f
    // Between a lowercase letter and its uppercase one there are 32 places.
    sub w4, w4, #32
    // Writes the changed character.
    strb w4, [x1, x3]
// Goes to the next one.
3:  add x3, x3, #1
    // Goes on.
    b 1b

// The line is ready: it is written on the screen. x1 still contains its address.
2:  mov x0, #1
    // As many characters as have arrived.
    mov x2, x19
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
hello, world 2026
```
```uscita
HELLO, WORLD 2026
```

A single comparison is enough to tell whether a character is between `a` and `z`: after the subtraction the characters that come before `a` become huge numbers, if read without sign.

## From number to text

The screen receives characters, so a number has to be converted into its digits. Dividing by 10 gives the last digit as the remainder; adding 48, the code of the character `0`, turns it into a character. The digits emerge from the last to the first, so the text is filled starting from the bottom.

```esempio
// Writes a number: first it turns it into characters, one digit at a time.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for the digits.
digits:  .zero 20
// The name of the point that follows the last byte.
bottom:

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to write.
    mov x3, #4096
    // It begins from the end: the digits are found from right to left.
    ldr x1, =bottom
    // The code of the new line.
    mov w4, #10
    // Moves back by one byte and writes it.
    strb w4, [x1, #-1]!
    // Dividing by 10 separates the last digit.
    mov x5, #10
// The beginning of the loop: computes the quotient.
1:  udiv x6, x3, x5
    // The remainder of the division is one digit.
    msub x7, x6, x5, x3
    // From the value of the digit to its character.
    add w7, w7, #'0'
    // Moves back by one byte and writes it.
    strb w7, [x1, #-1]!
    // Goes on with the quotient.
    mov x3, x6
    // If it is not zero other digits are left.
    cbnz x3, 1b

    // The end of the space…
    ldr x2, =bottom
    // … minus the beginning of the digits gives the number of characters.
    sub x2, x2, x1
    // On the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // Passes the request; x1 already points to the first digit.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
4096
```

## Esercizio: Echo {#eco}
Read a line of at most 100 bytes and write it twice. With the input `hello` the output contains two lines, both `hello`. Write only the bytes that were actually read.

```inizio
.bss
row:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =row
    mov x2, #100
    mov x8, #63
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.bss
row:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =row
    mov x2, #100
    mov x8, #63
    svc #0
    mov x2, x0                  // from here on: the bytes read

    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #1
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.bss
row:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =row
    mov x2, #100
    mov x8, #63
    svc #0
    mov x2, x0
    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.bss
row:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =row
    mov x2, #100
    mov x8, #63
    svc #0
    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #1
    svc #0
    mov x0, #0
    mov x8, #93
    svc #0
```
```prova ingresso="hello\n" codice=0
hello
hello
```
```prova ingresso="a line with spaces\n" codice=0
a line with spaces
a line with spaces
```
```suggerimento
After the reading `x0` contains the number of bytes: copy it into `x2` before using `x0` for something else.
```

## Esercizio: From text to number {#converti}
Write the function `convert`, which receives in `x0` the address of a text made of digits and ended by a byte that is not a digit, and returns the corresponding number in `x0`. For every digit the result is multiplied by 10 and the digit is added.

```inizio
.data
text:  .asciz "1815"

.text
.global _start

convert:
    mov x0, #0
    ret

_start:
    ldr x0, =text
    bl convert
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.data
text:  .asciz "1815"

.text
.global _start

convert:
    mov x1, #0
    mov x2, #10
1:  ldrb w3, [x0], #1
    sub w3, w3, #'0'
    cmp w3, #9
    b.hi 2f                     // it is not a digit
    madd x1, x1, x2, x3
    b 1b
2:  mov x0, x1
    ret

_start:
    ldr x0, =text
    bl convert
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.data
text:  .asciz "1815"

.text
.global _start

convert:
    mov x1, #0
    mov x2, #10
1:  ldrb w3, [x0], #1
    cbz w3, 2f
    madd x1, x1, x2, x3
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="The text 90210" chiama=_test atteso-x0=90210
_test:
    ldr x0, =_text
    b convert
.data
_text: .asciz "90210"
```
```verifica nome="The text 7 followed by the end of the line" chiama=_test atteso-x0=7
_test:
    ldr x0, =_text
    b convert
.data
_text: .ascii "7\n5"
```
```verifica nome="The register x19 must come back as it was" chiama=_test x19=777 atteso-x0=305 atteso-x19=777
_test:
    ldr x0, =_text
    b convert
.data
_text: .ascii "305 "
```
```suggerimento
`ldrb w3, [x0], #1` reads a character and moves to the next one; taking away `'0'` gives the digit.
```
```suggerimento
After the subtraction a character that is not a digit is greater than 9 if read without sign: a single `b.hi` is enough.
```
