---
titolo: Screen and keyboard
obiettivo: Asking the operating system for services, converting numbers and texts.
---

## A greeting {#a-greeting}
Service 64 writes on the screen: the address in `x1`, the number of bytes in `x2`.

```esempio
// Writes a word on the screen. A program can do it only by asking the operating system.

// From here on there are the data, already written in memory at the start.
.data
// The text, one byte per character; \n starts a new line.
text: .ascii "Good morning\n"
// The point says where the assembler is: minus the beginning of the text it gives the length.
length = . - text

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // x0 says where to write: 1 is the screen.
    mov x0, #1
    // x1 contains the address of the text.
    ldr x1, =text
    // x2 says how many bytes to write.
    mov x2, #length
    // x8 says which request: number 64 is writing.
    mov x8, #64
    // svc passes the request to the operating system.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
Good morning
```

## Alphabet {#alphabet}
The codes of the letters are consecutive: adding 1 is enough.

```esempio
// Prepares in memory the letters from a to z and then writes them with a single request.

// From here on there is reserved memory, which is zero at the start.
.bss
// .zero reserves 27 bytes: twenty-six letters and the new line.
row: .zero 27

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the row.
    ldr x1, =row
    // A copy, which will move forward.
    mov x3, x1
    // The first letter.
    mov w4, #'a'
// The beginning of the loop: strb writes a byte and then moves the address forward.
1:  strb w4, [x3], #1
    // Goes to the next letter.
    add w4, w4, #1
    // Checks whether it has gone beyond z.
    cmp w4, #'z'
    // b.ls goes on as long as it is less than or equal.
    b.ls 1b
    // The character 10 starts a new line.
    mov w4, #10
    // Writes it at the end.
    strb w4, [x3]
    // Where to write: on the screen.
    mov x0, #1
    // Twenty-seven bytes.
    mov x2, #27
    // Request number 64: writing.
    mov x8, #64
    // Passes the request to the system.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Writing a number {#writing-a-number}
The remainder of the division by 10 is the last digit: the text is filled from the bottom.

```esempio
// Writes a number on the screen. The screen accepts only characters, so the number has to be divided into its digits.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for the digits.
digits: .zero 20
// The name of the point right after the space.
bottom:

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function receives in x0 the number to write.
write:
    // The digits are found from the last to the first: it begins from the bottom.
    ldr x1, =bottom
    // Remembers where the space ends.
    mov x5, x1
    // The character that starts a new line.
    mov w4, #10
    // Moves back by one byte and writes it: the exclamation mark updates the address before using it.
    strb w4, [x1, #-1]!
    // The divisor is 10.
    mov x3, #10
// The loop of the digits: computes the quotient.
1:  udiv x6, x0, x3
    // Computes the remainder, that is the last digit.
    msub x7, x6, x3, x0
    // Adds the code of the character 0: the digit becomes a character.
    add w7, w7, #'0'
    // Moves back and writes it.
    strb w7, [x1, #-1]!
    // Goes on with the quotient.
    mov x0, x6
    // If it is not zero starts again.
    cbnz x0, 1b
    // The end minus the beginning gives the number of bytes to write.
    sub x2, x5, x1
    // Where to write: on the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // Passes the request to the system.
    svc #0
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The first number; it is large, so it is loaded with the sign =.
    ldr x0, =90210
    // Writes it.
    bl write
    // The second number.
    mov x0, #7
    // Writes it.
    bl write

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
90210
7
```

## Reading a name {#reading-a-name}
Service 63 reads from the keyboard and answers in `x0` how many bytes have arrived.

```esempio
// Reads a name from the keyboard and answers with a greeting.

// From here on there are the data, already written in memory at the start.
.data
// The first part of the greeting, six characters.
greeting: .ascii "Hello "
// From here on there is reserved memory, which is zero at the start.
.bss
// The space for the name.
name: .zero 50

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Where to read from: 0 is the keyboard.
    mov x0, #0
    // The address where what is typed will go.
    ldr x1, =name
    // At most 50 bytes, the size of the space.
    mov x2, #50
    // Request number 63: reading.
    mov x8, #63
    // Passes the request and waits for Enter to be pressed.
    svc #0
    // x0 contains how many bytes have arrived: keeps them.
    mov x19, x0
    // Where to write: on the screen.
    mov x0, #1
    // The greeting.
    ldr x1, =greeting
    // Six bytes.
    mov x2, #6
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0
    // On the screen again.
    mov x0, #1
    // The name that was read.
    ldr x1, =name
    // As many bytes as have arrived.
    mov x2, x19
    // Passes the request; x8 still contains 64.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```ingresso
Ada
```
```uscita
Hello Ada
```

## Adding two numbers from the keyboard {#adding-two-numbers-from-the-keyboard}
Every row becomes a number by multiplying by 10 and adding a digit.

```esempio
// Reads two numbers from the keyboard and adds them. The result stays in x19.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for a row.
row: .zero 20

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function reads a row and returns in x0 the number it contains.
read:
    // Where to read from: the keyboard.
    mov x0, #0
    // Where to put the characters.
    ldr x1, =row
    // At most 20.
    mov x2, #20
    // Request number 63: reading.
    mov x8, #63
    // Passes the request.
    svc #0
    // The number starts from zero.
    mov x0, #0
    // It will be used to shift the digits by one place.
    mov x3, #10
// The loop of the digits: reads a character and moves forward.
1:  ldrb w2, [x1], #1
    // Takes away the code of 0: the value of the digit is left.
    sub w2, w2, #'0'
    // Compares with 9.
    cmp w2, #9
    // If it is larger it was a character that is not a digit, such as the new line: it is done.
    b.hi 2f
    // madd multiplies by 10 what has already been read and adds the new digit.
    madd x0, x0, x3, x2
    // Starts again.
    b 1b
// Goes back to the caller.
2:  ret

// The program begins here.
_start:
    // Reads the first number.
    bl read
    // Keeps it.
    mov x19, x0
    // Reads the second one.
    bl read
    // Adds it.
    add x19, x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```ingresso
30
12
```
```registri
x19 = 42
```

## In hexadecimal {#in-hexadecimal}
Four bits at a time choose a character from a table.

```esempio
// Writes the number 2026 in base 16, where every digit corresponds to four bits.

// From here on there are the data, already written in memory at the start.
.data
// The sixteen digits of base 16.
digits: .ascii "0123456789ABCDEF"
// The space for the result: four digits and the new line.
row:  .ascii "0000\n"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to write.
    mov x0, #2026
    // The address of the row.
    ldr x1, =row
    // The address of the list of the digits.
    ldr x2, =digits
    // Begins from the last digit, in position 3.
    mov x3, #3
// The loop of the digits: and with 15 keeps the last four bits.
1:  and x4, x0, #15
    // Uses them as a position in the list and takes the character.
    ldrb w5, [x2, x4]
    // Writes it in the row.
    strb w5, [x1, x3]
    // Shifts to the right by four bits: goes to the next digit.
    lsr x0, x0, #4
    // Moves back by one place.
    subs x3, x3, #1
    // b.pl goes on until the position becomes negative.
    b.pl 1b
    // Where to write: on the screen.
    mov x0, #1
    // Five bytes; the address is already in x1.
    mov x2, #5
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
```uscita
07EA
```

## Capital letters {#capital-letters}
In ASCII letters bit 5 tells lowercase from uppercase: turning it off is enough.

```esempio
// Turns a word into uppercase by changing a single bit per letter. In the character codes an uppercase
// letter and its lowercase one differ only in the bit that is worth 32.

// From here on there are the data, already written in memory at the start.
.data
// The word and the new line.
text: .ascii "assembly\n"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the word.
    ldr x1, =text
    // Eight letters to transform.
    mov x3, #8
    // The bit to turn off.
    mov w5, #32
    // A copy of the address, which will move forward.
    mov x4, x1
// The beginning of the loop: reads a letter.
1:  ldrb w2, [x4]
    // bic turns off that bit.
    bic w2, w2, w5
    // Writes the letter back and moves forward.
    strb w2, [x4], #1
    // One letter less.
    subs x3, x3, #1
    // Goes on as long as some are left.
    b.ne 1b
    // Where to write: on the screen.
    mov x0, #1
    // Nine bytes, new line included.
    mov x2, #9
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
```uscita
ASSEMBLY
```
