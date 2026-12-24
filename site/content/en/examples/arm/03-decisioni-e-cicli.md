---
titolo: Decisions and loops
obiettivo: Comparisons, jumps and repetitions.
---

## The larger of two numbers {#the-larger-of-two-numbers}
`csel` chooses between two registers without jumping.

```esempio
// Finds the larger of two numbers without jumping. The result ends up in x19.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number.
    mov x0, #12
    // The second one.
    mov x1, #30
    // cmp compares them and remembers the outcome in the flags, small signals of the processor.
    cmp x0, x1
    // csel chooses the first one if the condition is true, otherwise the second one; gt means “greater”.
    csel x19, x0, x1, gt

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 30
```

## Sum from 1 to 100 {#sum-from-1-to-100}
`subs` decreases the counter and updates the flags: one instruction less at every pass.

```esempio
// Adds the numbers from 100 to 1. The total ends up in x19.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The sum starts from zero.
    mov x19, #0
    // The counter starts from 100.
    mov x1, #100
// The beginning of the loop: adds the counter to the sum.
1:  add x19, x19, x1
    // subs takes 1 away from the counter and remembers whether it has reached zero.
    subs x1, x1, #1
    // b.ne goes back as long as it is not zero.
    b.ne 1b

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

## Even or odd {#even-or-odd}
The last bit of an even number is zero.

```esempio
// Checks whether a number is even. x19 is left with 1 if it is, 0 if it is odd.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number to check.
    mov x0, #2026
    // tst looks at the bits in common: with 1 it checks only the last one, which is off in even numbers.
    tst x0, #1
    // cset puts 1 if the condition is true; eq means that the result was zero.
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

## Collatz conjecture {#collatz-conjecture}
An even number is halved, an odd one is tripled and increased by one.

```esempio
// Follows the rule of Collatz: an even number is halved, an odd one is tripled and increased by 1,
// until it reaches 1. The number of steps stays in x19, the highest value met in x20.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The starting number.
    mov x0, #27
    // The count of the steps starts from zero.
    mov x19, #0
    // The highest value, for now, is the initial one.
    mov x20, x0
// The beginning of the loop: compares the number with 1.
1:  cmp x0, #1
    // If they are equal goes to the end.
    b.eq 3f
    // tbz looks at a single bit, number 0: if it is off the number is even.
    tbz x0, #0, even
    // It is odd: n + n × 2 is the triple.
    add x0, x0, x0, lsl #1
    // Adds 1.
    add x0, x0, #1
    // Avoids the part for even numbers.
    b 2f
// The even case.
even:
    // lsr shifts the bits to the right by one place: it divides by 2.
    lsr x0, x0, #1
// Here the two paths join: counts a step.
2:  add x19, x19, #1
    // Compares the number with the maximum.
    cmp x0, x20
    // Keeps the larger of the two.
    csel x20, x0, x20, hi
    // Starts again.
    b 1b
// The number has reached 1.
3:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 111
x20 = 9232
```

## Leap year {#leap-year}
Divisibility by 4 shows in the two low bits; for 100 and for 400 the remainder is needed.

```esempio
// Says whether a year is a leap year: divisible by 4, except the centuries that are not divisible by 400. x19 is left with 1 or 0.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The year to check.
    mov x0, #2024
    // The answer starts from 0, that is no.
    mov x19, #0
    // A number is divisible by 4 if its last two bits are off: 3 checks them together.
    tst x0, #3
    // If they are not, the answer stays no.
    b.ne finish
    // The divisor 100.
    mov x1, #100
    // Computes the quotient.
    udiv x2, x0, x1
    // Computes the remainder.
    msub x3, x2, x1, x0
    // If the remainder is not zero the year is not a century: it is a leap year.
    cbnz x3, leap
    // It is a century: it is divisible by 400 if the quotient is divisible by 4.
    tst x2, #3
    // Otherwise the answer stays no.
    b.ne finish
// Leap years arrive here.
leap:
    // The answer becomes yes.
    mov x19, #1
// The end, shared by all the cases.
finish:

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

## Comparing with sign and without {#comparing-with-sign-and-without}
The same bits: −1 with sign is less than 1, without sign it is the largest number.

```esempio
// Compares the same value with 1 in two ways: reading it with sign and without.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // With sign these 64 bits are −1; without, they are the largest possible number.
    mov x0, #-1
    // A single comparison prepares the flags for both readings.
    cmp x0, #1
    // lt means “less” with sign: −1 is less than 1, so it puts 1.
    cset x19, lt
    // lo means “less” without sign: the huge number is not, so it puts 0.
    cset x20, lo

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = 0
```

## Choosing from a table of addresses {#choosing-from-a-table-of-addresses}
The index chooses the address to jump to: it is how a compiler can translate `switch`.

```esempio
// Chooses which part to run by taking an address from a table, as the switch of other languages does.

// From here on there are the data, already written in memory at the start.
.data
// The addresses of the three points of the program, one after the other.
cases: .quad one, two, three

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The number of the chosen case, counted from 0.
    mov x0, #1
    // The address of the table.
    ldr x1, =cases
    // Reads the chosen entry: each one takes 8 bytes.
    ldr x2, [x1, x0, lsl #3]
    // br jumps to the address contained in the register.
    br x2
// Case 0.
one:
    // Its result.
    mov x19, #100
    // Goes to the end.
    b finish
// Case 1, the chosen one.
two:
    // Its result: x19 is 200.
    mov x19, #200
    // Goes to the end.
    b finish
// Case 2.
three:
    // Its result.
    mov x19, #300
// The end, shared by all the cases.
finish:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 200
```

## Two conditions together {#two-conditions-together}
`ccmp` compares only if the first condition is true: “greater than or equal to 18 and less than or equal to 30” without jumps.

```esempio
// Checks whether a number is between 18 and 30, first with 25 and then with 12, without any jump.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number to check.
    mov x0, #25
    // Compares it with the low limit.
    cmp x0, #18
    // ccmp does the second comparison only if the first one succeeded, that is if the number is at least 18. Otherwise it prepares a false outcome.
    ccmp x0, #30, #0, ge
    // Puts 1 if the number does not go beyond 30: here it is so.
    cset x19, le
    // The second number.
    mov x0, #12
    // Compares it with the low limit: it is smaller.
    cmp x0, #18
    // The second comparison is not done.
    ccmp x0, #30, #0, ge
    // The answer is 0.
    cset x20, le

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = 0
```
