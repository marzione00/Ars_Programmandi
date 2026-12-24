---
titolo: Algorithms
obiettivo: Searching, sorting, computing: the classic procedures one instruction at a time.
---

## Greatest common divisor {#greatest-common-divisor}
Euclid: the pair becomes divisor and remainder, until the remainder is zero.

```esempio
// Finds the greatest common divisor of 1071 and 462 with Euclid’s method. The result ends up in x19.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x0, #1071
    // The second one.
    mov x1, #462
// The beginning of the loop: computes the quotient.
1:  udiv x2, x0, x1
    // Computes the remainder of the division.
    msub x3, x2, x1, x0
    // The second number takes the place of the first.
    mov x0, x1
    // The remainder takes the place of the second.
    mov x1, x3
    // If the remainder is not zero goes on.
    cbnz x1, 1b
    // The first number is the result, 21.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 21
```

## Binary search {#binary-search}
At every pass the interval is halved: `x19` is the position found, `x20` the number of comparisons.

```esempio
// Searches for 57 in a sorted list by halving the part to look at each time. The position stays in x19, the number of attempts in x20.

// From here on there are the data, already written in memory at the start.
.data
// Eight values already in order.
v: .quad 3, 8, 15, 21, 42, 57, 64, 91
// The length in bytes divided by 8 gives the number of values.
how_many = (. - v) / 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the list.
    ldr x9, =v
    // The first position of the area to look at.
    mov x0, #0
    // The last one.
    mov x1, #how_many - 1
    // The answer, if the value is not there, will be −1.
    mov x19, #-1
    // The count of the attempts.
    mov x20, #0
// The beginning of the loop: compares the ends of the area.
1:  cmp x0, x1
    // If they have passed each other the area is empty.
    b.gt finish
    // Counts an attempt.
    add x20, x20, #1
    // Adds the two ends…
    add x2, x0, x1
    // … and divides by 2 by shifting the bits: this is the middle position.
    lsr x2, x2, #1
    // Reads the value that is there.
    ldr x3, [x9, x2, lsl #3]
    // Compares it with the one being looked for.
    cmp x3, #57
    // This is the one.
    b.eq found
    // It is smaller: the search goes on to the right.
    b.lt right
    // It is larger: the area ends right before the middle.
    sub x1, x2, #1
    // Starts again.
    b 1b
// The right part.
right:
    // The area begins right after the middle.
    add x0, x2, #1
    // Starts again.
    b 1b
// The value has been found.
found:
    // Keeps the position, 5.
    mov x19, x2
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
x19 = 5
x20 = 2
```

## Insertion sort {#insertion-sort}
Every value slides to the left as far as its own place. At the end: the first, the second and the last.

```esempio
// Puts five numbers in order: it takes one at a time and inserts it in its place among the previous ones.

// From here on there are the data, already written in memory at the start.
.data
// The numbers to sort.
v: .quad 5, 2, 4, 6, 1
// How many there are.
how_many = (. - v) / 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x9, =v
    // The number of values.
    mov x10, #how_many
    // Begins from the second one, in position 1.
    mov x1, #1
// The loop that chooses the number to place.
outer:
    // Takes the number.
    ldr x2, [x9, x1, lsl #3]
    // Computes the address where it is.
    add x3, x9, x1, lsl #3
// The loop that makes room for it.
inner:
    // Checks whether it has reached the beginning.
    cmp x3, x9
    // In that case the place is found.
    b.eq place
    // Reads the number before it.
    ldr x4, [x3, #-8]
    // Compares it with the one to place.
    cmp x4, x2
    // If it is less than or equal the place is found.
    b.le place
    // Otherwise moves it one place to the right and moves back.
    str x4, [x3], #-8
    // Goes on.
    b inner
// The place is found.
place:
    // Writes the number there.
    str x2, [x3]
    // Goes to the next number.
    add x1, x1, #1
    // Checks whether they are finished.
    cmp x1, x10
    // Goes on as long as there are some.
    b.lt outer
    // Reads the first two numbers: 1 and 2.
    ldp x19, x20, [x9]
    // Computes the address right after the last one.
    add x5, x9, x10, lsl #3
    // Reads the last number, 6.
    ldr x21, [x5, #-8]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = 2
x21 = 6
```

## Sieve of Eratosthenes {#sieve-of-eratosthenes}
One byte for every number up to 100: the multiples are marked with 1, the zeros left are counted.

```esempio
// Counts the prime numbers up to 100 by crossing out the multiples of every prime found. The count ends up in x19.

// From here on there is reserved memory, which is zero at the start.
.bss
// One byte for every number from 0 to 100: zero means “not crossed out”.
composite: .zero 101

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the table.
    ldr x9, =composite
    // The count of the primes.
    mov x19, #0
    // Begins from the number 2.
    mov x1, #2
    // The mark to write beside the numbers crossed out.
    mov w5, #1
// The loop that goes through the numbers.
number:
    // Reads the mark of the number.
    ldrb w2, [x9, x1]
    // If it is already crossed out goes to the next one.
    cbnz w2, next_one
    // Otherwise it is prime: counts it.
    add x19, x19, #1
    // The first multiple to cross out is the double.
    lsl x3, x1, #1
// The loop of the multiples.
multiples:
    // Checks whether it has gone beyond 100.
    cmp x3, #100
    // In that case goes to the next number.
    b.gt next_one
    // Marks the multiple as crossed out.
    strb w5, [x9, x3]
    // Goes to the next multiple.
    add x3, x3, x1
    // Goes on.
    b multiples
// The next number.
next_one:
    // Increases by 1.
    add x1, x1, #1
    // Checks whether it has gone beyond 100.
    cmp x1, #100
    // Goes on until it goes beyond it. At the end x19 is 25.
    b.le number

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

## Fast power {#fast-power}
Squaring doubles the exponent: for 3 to the 13th four passes are enough.

```esempio
// Computes 3 to the 13th power with few multiplications: every bit of the exponent says whether or not to use a square.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The base.
    mov x0, #3
    // The exponent, 13, is 1101 in base 2.
    mov x1, #13
    // The result starts from 1.
    mov x19, #1
// The beginning of the loop: if the last bit of the exponent is zero skips the multiplication.
1:  tbz x1, #0, 2f
    // If it is 1 multiplies the result by the base.
    mul x19, x19, x0
// Squares the base.
2:  mul x0, x0, x0
    // Goes to the next bit of the exponent.
    lsr x1, x1, #1
    // Goes on as long as some are left. At the end x19 is 1594323.
    cbnz x1, 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1594323
```

## Integer square root {#integer-square-root}
Newton’s method averages an estimate and the quotient; it stops when the estimate no longer decreases.

```esempio
// Computes the integer part of the square root of 2026 by improving an estimate, with Newton’s method.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number.
    mov x0, #2026
    // The first estimate is the number itself.
    mov x19, x0
// The beginning of the loop: divides the number by the estimate.
1:  udiv x1, x0, x19
    // Adds the estimate.
    add x1, x1, x19
    // Divides by 2: the new estimate is the average of the two.
    lsr x1, x1, #1
    // Compares it with the previous one.
    cmp x1, x19
    // If it is not smaller it is done.
    b.hs 2f
    // Otherwise keeps it.
    mov x19, x1
    // Starts again.
    b 1b
// The end: x19 is 45.
2:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 45
```

## Checksum {#checksum}
A reduced version of the Fletcher algorithm: the second sum depends on the order of the bytes, so it also reveals swaps.

```esempio
// Computes a checksum of a text: whoever receives it repeats the calculation and notices whether a character has changed.

// From here on there are the data, already written in memory at the start.
.data
// The text to check.
text: .ascii "data"
// Its length.
length = . - text

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the text.
    ldr x0, =text
    // How many characters are left.
    mov x1, #length
    // The first sum, that of the characters.
    mov w2, #0
    // The second one, which adds up the first as it grows: this way the order counts too.
    mov w3, #0
// The beginning of the loop: reads a character and moves forward.
1:  ldrb w4, [x0], #1
    // Adds it to the first sum.
    add w2, w2, w4
    // Adds the first sum to the second.
    add w3, w3, w2
    // One character less.
    subs x1, x1, #1
    // Goes on as long as some are left.
    b.ne 1b
    // Keeps the last 8 bits of the first sum.
    and w2, w2, #0xff
    // And those of the second one.
    and w3, w3, #0xff
    // Shifts the second one by 8 bits to the left and joins the two in a single number.
    orr w19, w2, w3, lsl #8

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 64666
```

## Dot product {#dot-product}
`madd` multiplies and adds together: it is the operation repeated billions of times in scientific computing.

```esempio
// Computes the dot product of two vectors: it multiplies the elements in the same position and adds the products.

// From here on there are the data, already written in memory at the start.
.data
// The first vector.
a: .quad 1, 2, 3, 4
// The second one.
b: .quad 10, 20, 30, 40

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x0, =a
    // The address of the second one.
    ldr x1, =b
    // Four pairs to process.
    mov x2, #4
    // The sum starts from zero.
    mov x19, #0
// The beginning of the loop: reads an element of the first one and moves forward by 8 bytes.
1:  ldr x3, [x0], #8
    // Reads the corresponding element of the second one.
    ldr x4, [x1], #8
    // madd multiplies them and adds the product to the sum.
    madd x19, x3, x4, x19
    // One pair less.
    subs x2, x2, #1
    // Goes on as long as some are left. At the end x19 is 300.
    b.ne 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 300
```
