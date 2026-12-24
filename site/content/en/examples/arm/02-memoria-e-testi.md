---
titolo: Memory and texts
obiettivo: Reading and writing data, going through arrays and strings.
---

## Reading, computing, writing {#reading-computing-writing}
The calculation always happens in a register: memory is read with `ldr` and written with `str`.

```esempio
// Takes the discount away from a price that is in memory. The result ends up in x19. An ARM processor
// computes only between registers: it reads from memory, computes, writes back.

// From here on there are the data, already written in memory at the start.
.data
// .quad reserves eight bytes in memory and puts 42 in them; the name price marks that point.
price: .quad 42
// Right after it, the discount.
discount: .quad 7

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Loads the address of the price into x0.
    ldr x0, =price
    // The square brackets read the memory at that address: the price.
    ldr x1, [x0]
    // Eight bytes further on there is the discount.
    ldr x2, [x0, #8]
    // sub subtracts the second one from the first.
    sub x1, x1, x2
    // str writes the result in memory, in place of the price.
    str x1, [x0]
    // Reads it again: 35.
    ldr x19, [x0]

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

## Elements of an array {#elements-of-an-array}
The index is multiplied by eight with a shift of three places.

```esempio
// Reads an element of an array, replaces it and reads it again.

// From here on there are the data, already written in memory at the start.
.data
// Four values of eight bytes, one after the other in memory.
v: .quad 10, 20, 30, 40

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first element.
    ldr x0, =v
    // The position of the element, counted from 0.
    mov x1, #2
    // The address is the initial one plus the position times 8, that is shifted by 3 bits: it reads 30.
    ldr x19, [x0, x1, lsl #3]
    // The new value.
    mov x2, #99
    // Writes it in the same place.
    str x2, [x0, x1, lsl #3]
    // Reads it again by writing the distance in bytes: 16.
    ldr x20, [x0, #16]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 30
x20 = 99
```

## Length of a text {#length-of-a-text}
The address moves forward at every read; at the end the initial one is subtracted.

```esempio
// Counts the characters of a text that ends with a byte equal to zero. The count ends up in x19.

// From here on there are the data, already written in memory at the start.
.data
// .asciz writes the characters and adds the final zero.
text: .asciz "Ars Programmandi"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the text.
    ldr x0, =text
    // A copy, which will move forward.
    mov x1, x0
// 1: is a short name for this point. ldrb reads a character and then, with #1, moves the address forward.
1:  ldrb w2, [x1], #1
    // cbnz jumps if the character is not zero; 1b means “to point 1 that is behind”.
    cbnz w2, 1b
    // The distance covered.
    sub x19, x1, x0
    // Takes away 1, because the final zero is not a character of the text.
    sub x19, x19, #1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 16
```

## Counting the vowels {#counting-the-vowels}
The 26 letters become 26 bits: the mask has a one for every vowel.

```esempio
// Counts the vowels of a sentence using a number as a table: one bit on for every vowel. The count ends up in x19.

// From here on there are the data, already written in memory at the start.
.data
// The sentence, closed by a zero.
text: .asciz "The library opens at nine"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The count starts from zero.
    mov x19, #0
    // The address of the sentence.
    ldr x0, =text
    // The bits that are on are 0, 4, 8, 14 and 20: the positions of a, e, i, o, u in the alphabet.
    ldr w3, =0x104111
// The beginning of the loop: reads a character and moves forward.
1:  ldrb w1, [x0], #1
    // cbz jumps if it is the final zero; 2f means “to point 2 that is further on”.
    cbz w1, 2f
    // Turning on the bit that is worth 32 turns an uppercase letter into a lowercase one.
    orr w1, w1, #32
    // Takes away the code of a: the position in the alphabet is left.
    sub w1, w1, #'a'
    // Checks whether the position is between 0 and 25.
    cmp w1, #25
    // If it is higher it is not a letter: goes to the next character.
    b.hi 1b
    // Shifts the table until the bit of that letter reaches the end.
    lsr w2, w3, w1
    // Keeps only that bit: 1 if it is a vowel.
    and w2, w2, #1
    // Adds it to the count.
    add x19, x19, x2
    // Starts again.
    b 1b
// The end of the sentence.
2:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 8
```

## Reversing a text {#reversing-a-text}
Two addresses start from the ends and approach each other, swapping the characters.

```esempio
// Reverses a word by swapping the first character with the last, the second with the one before the last, and writes it on the screen.

// From here on there are the data, already written in memory at the start.
.data
// The word to reverse.
text: .ascii "lesson"
// The point says where the assembler is: minus the beginning it gives the length.
length = . - text
// The new line.
.ascii "\n"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // x1 points to the first character.
    ldr x1, =text
    // x2 points to the last one.
    add x2, x1, #length - 1
// The beginning of the loop: compares the two addresses.
1:  cmp x1, x2
    // b.hs jumps when they have met: the swapping is over.
    b.hs 2f
    // Reads the character on the left.
    ldrb w3, [x1]
    // Reads the one on the right.
    ldrb w4, [x2]
    // Writes the right one on the left and moves forward by one byte.
    strb w4, [x1], #1
    // Writes the left one on the right and moves back by one byte.
    strb w3, [x2], #-1
    // Starts again.
    b 1b
// Prepares the writing. x0 says where: 1 is the screen.
2:  mov x0, #1
    // The address of the text.
    ldr x1, =text
    // How many bytes to write: the word and the new line.
    mov x2, #length + 1
    // The number of the system request: 64 is writing.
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
nossel
```

## Copying a block {#copying-a-block}
`ldp` and `stp` move 16 bytes at a time.

```esempio
// Copies 32 bytes from one area of memory to another, 16 at a time.

// From here on there are the data, already written in memory at the start.
.data
// Four values of eight bytes.
source: .quad 1, 2, 3, 4
// From here on there is reserved memory, which is zero at the start.
.bss
// The space to copy them into, full of zeros.
target: .zero 32

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The source address.
    ldr x0, =source
    // The destination address.
    ldr x1, =target
    // How many times to repeat.
    mov x2, #2
// ldp reads two registers together, 16 bytes, and moves the address forward.
1:  ldp x3, x4, [x0], #16
    // stp writes two registers together and moves forward.
    stp x3, x4, [x1], #16
    // subs takes away 1 and remembers whether the result is zero.
    subs x2, x2, #1
    // b.ne starts again as long as it is not zero.
    b.ne 1b
    // Reads the last value copied, 8 bytes before the point it has reached: 4.
    ldr x19, [x1, #-8]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 4
```

## The order of the bytes {#the-order-of-the-bytes}
The least significant byte takes the lowest address; `rev` reverses them.

```esempio
// Shows in which order the four bytes of a number are in memory.

// From here on there are the data, already written in memory at the start.
.data
// .word reserves four bytes. In base 16 every pair of digits is a byte: 11, 22, 33, 44.
n: .word 0x11223344

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the number.
    ldr x0, =n
    // The first byte in memory is 44, the least important.
    ldrb w19, [x0]
    // Reads the whole number.
    ldr w1, [x0]
    // rev reverses the order of its bytes.
    rev w1, w1
    // uxtb keeps only the last byte: now it is 11.
    uxtb w20, w1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 68
x20 = 17
```

## A two-dimensional table {#a-two-dimensional-table}
The position is row × number of columns + column: `madd` computes it in one go.

```esempio
// Reads an element of a table with two rows and three columns, kept in memory one row after the other.

// From here on there are the data, already written in memory at the start.
.data
// The first row.
table: .quad 1, 2, 3
         // The second one, right after the first.
         .quad 4, 5, 6

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The row being looked for, counted from 0.
    mov x0, #1
    // The column, counted from 0 too.
    mov x1, #2
    // How many columns a row has.
    mov x2, #3
    // madd multiplies and adds: row × 3 + column is the position of the element.
    madd x3, x0, x2, x1
    // The address of the table.
    ldr x4, =table
    // Reads the element, which is 6.
    ldr x19, [x4, x3, lsl #3]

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
