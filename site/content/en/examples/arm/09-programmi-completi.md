---
titolo: Complete programs
obiettivo: Longer programs, divided into functions, that read, compute and write.
---

## A temperature report {#a-temperature-report}
From the data to the written result: two functions take care of the screen, the program takes care of the calculations.

```esempio
// Analyzes seven temperatures: it finds the average and the maximum and writes them on the screen. The
// function write shows a text, the function number turns a number into digits and shows it.

// From here on there are the data, already written in memory at the start.
.data
// The seven measurements, 8 bytes each.
degrees: .quad 17, 19, 16, 23, 15, 18, 21
// How many there are: the length in bytes divided by 8.
how_many = (. - degrees) / 8
// The first text to show.
average: .ascii "Average: "
// Its length.
mean_l = . - average
// The second text.
maximum: .ascii "Maximum: "
// Its length.
maximum_l = . - maximum

// From here on there is reserved memory, which is zero at the start.
.bss
// The space where the digits of a number are composed.
digits: .zero 20

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// Writes a text. Receives the address in x1 and the length in x2. The function write begins here.
write:
    // Where: 1 is the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // Passes the request to the operating system.
    svc #0
    // Goes back to the caller: the return address is in x30.
    ret

// Writes a number and starts a new line. Receives the number in x0. The function number begins here.
number:
    // This function will call another one, which will change x30: it keeps it on the stack.
    str x30, [sp, #-16]!
    // Starts from the last byte of the space: the digits are found from right to left.
    ldr x1, =digits + 19
    // 10 is the code of the new line and also the number to divide by.
    mov w3, #10
    // Puts the new line at the end.
    strb w3, [x1]
// The beginning of the loop of the digits.
digit:
    // The quotient of the division by 10.
    udiv x4, x0, x3
    // The number minus quotient times 10: it is the remainder, that is one digit.
    msub x5, x4, x3, x0
    // From the value of the digit to its character.
    add w5, w5, #'0'
    // Moves back by one byte and writes the character there.
    strb w5, [x1, #-1]!
    // Goes on with the quotient.
    mov x0, x4
    // If it is not zero other digits are left.
    cbnz x0, digit
    // The end of the space…
    ldr x2, =digits + 20
    // … minus the beginning of the digits gives how many bytes to write.
    sub x2, x2, x1
    // Shows the digits.
    bl write
    // Takes the return address back.
    ldr x30, [sp], #16
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The address of the first measurement.
    ldr x9, =degrees
    // How many measurements are left.
    mov x10, #how_many
    // The sum starts from zero.
    mov x19, #0
    // The maximum, for now, is the first measurement.
    ldr x20, [x9]
// The beginning of the loop over the measurements.
cycle:
    // Reads a measurement and moves forward by 8 bytes.
    ldr x11, [x9], #8
    // Adds it to the sum.
    add x19, x19, x11
    // Compares it with the maximum.
    cmp x11, x20
    // Chooses the larger of the two, without jumps.
    csel x20, x11, x20, gt
    // One measurement less.
    subs x10, x10, #1
    // If some are left, repeats.
    b.ne cycle

    // Prepares the first text: the address…
    ldr x1, =average
    // … and the length.
    mov x2, #mean_l
    // Shows it.
    bl write
    // The divisor is the number of measurements.
    mov x3, #how_many
    // The average, without decimals.
    udiv x0, x19, x3
    // Shows it.
    bl number
    // Prepares the second text.
    ldr x1, =maximum
    // Its length.
    mov x2, #maximum_l
    // Shows it.
    bl write
    // The maximum.
    mov x0, x20
    // Shows it.
    bl number

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
Average: 18
Maximum: 23
```

## A calculator {#a-calculator}
Reads a row such as 84 / 6, understands numbers and sign, computes and answers.

```esempio
// A calculator: it reads an operation between two integers and writes the result. It works in three
// moments: it reads the row, divides it into number, sign, number, then computes.

// From here on there are the data, already written in memory at the start.
.data
// The message for the impossible division; \n starts a new line.
zero: .ascii "Cannot divide by zero\n"
// Its length.
zero_l = . - zero
// The message for an unexpected sign.
unknown: .ascii "Unknown sign\n"
// Its length.
unknown_l = . - unknown

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for the row typed on the keyboard.
row: .zero 64
// The space where the result is composed.
digits: .zero 24

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// Reads a number from the text. Receives the address in x1; returns the number in x0 and the point
// reached in x1. The function begins here.
read_number:
    // The number starts from zero.
    mov x0, #0
    // It will be used to shift the digits by one place.
    mov x3, #10
// First skips the spaces.
skip_spaces:
    // Reads a character.
    ldrb w2, [x1]
    // Is it a space?
    cmp w2, #' '
    // If it is not, begins to read the digits.
    b.ne next_one
    // Otherwise goes to the next character.
    add x1, x1, #1
    // Checks again.
    b skip_spaces
// The loop of the digits.
next_one:
    // Reads a character; the rest of the register becomes zero.
    ldrb w2, [x1]
    // Takes away the code of zero: a digit becomes a value from 0 to 9.
    sub w2, w2, #'0'
    // Compares with 9.
    cmp w2, #9
    // Outside 0-9 the number is over: hi reads the values as positive, so it also discards those below zero.
    b.hi read
    // Multiplies by 10 the digits already read and adds the new one.
    madd x0, x0, x3, x2
    // Goes to the next character.
    add x1, x1, #1
    // Goes on.
    b next_one
// The number is complete.
read:
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // Where to read from: 0 is the keyboard.
    mov x0, #0
    // Where to put the characters.
    ldr x1, =row
    // At most 63, one less than the space: the last byte stays zero.
    mov x2, #63
    // Request number 63: reading.
    mov x8, #63
    // Waits for the row.
    svc #0

    // Begins from the first character.
    ldr x1, =row
    // Reads the first number.
    bl read_number
    // Keeps it.
    mov x19, x0
// Skips the spaces before the sign.
spaces:
    // Reads a character and moves forward.
    ldrb w20, [x1], #1
    // Is it a space?
    cmp w20, #' '
    // If it is, reads another one. At the end w20 contains the sign.
    b.eq spaces
    // Reads the second number, which stays in x0.
    bl read_number

    // Is the sign a plus?
    cmp w20, #'+'
    // Goes to the addition.
    b.eq total
    // Is it a minus?
    cmp w20, #'-'
    // Goes to the difference.
    b.eq difference
    // Is it an asterisk?
    cmp w20, #'*'
    // Goes to the product.
    b.eq product
    // Is it a slash?
    cmp w20, #'/'
    // Goes to the division.
    b.eq division
    // None of the four: prepares the message.
    ldr x1, =unknown
    // Its length.
    mov x2, #unknown_l
    // Goes to show it.
    b show

// The case of the addition.
total:
    // Adds the second number.
    add x19, x19, x0
    // Goes to write the result.
    b result
// The case of the difference.
difference:
    // Takes away the second number: the result can be negative.
    sub x19, x19, x0
    // Goes to write the result.
    b result
// The case of the product.
product:
    // Multiplies.
    mul x19, x19, x0
    // Goes to write the result.
    b result
// The case of the division.
division:
    // If the divisor is zero it does not divide: ARM would give zero without warning.
    cbz x0, by_zero
    // Computes the quotient.
    udiv x19, x19, x0
    // Goes to write the result.
    b result
// The impossible division.
by_zero:
    // Prepares the message.
    ldr x1, =zero
    // Its length.
    mov x2, #zero_l
    // Goes to show it.
    b show

// Turns x19 into digits, from right to left.
result:
    // Is it negative?
    cmp x19, #0
    // If it is, changes sign: the digits are computed on the positive value.
    cneg x0, x19, lt
    // The last byte of the space.
    ldr x1, =digits + 23
    // 10 is the new line and the divisor.
    mov w3, #10
    // Puts the new line at the end.
    strb w3, [x1]
// The loop of the digits.
digit:
    // Divides by 10.
    udiv x4, x0, x3
    // The remainder is the last digit.
    msub x5, x4, x3, x0
    // Turns it into a character.
    add w5, w5, #'0'
    // Moves back by one byte and writes it.
    strb w5, [x1, #-1]!
    // Goes on with the quotient.
    mov x0, x4
    // If digits are left goes on.
    cbnz x0, digit
    // Bit 63 is the sign: if it is zero the number is positive and everything is ready.
    tbz x19, #63, ready
    // Otherwise prepares the minus sign…
    mov w5, #'-'
    // … and puts it in front of the digits.
    strb w5, [x1, #-1]!
// The digits are ready.
ready:
    // The end of the space…
    ldr x2, =digits + 24
    // … minus the beginning gives the length.
    sub x2, x2, x1
// Shows what x1 and x2 point to.
show:
    // On the screen.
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
84 - 126
```
```uscita
-42
```

## The Caesar cipher {#the-caesar-cipher}
Every letter moves forward by three places; spaces and punctuation stay where they are.

```esempio
// Reads a sentence and encrypts it with Caesar’s method: every letter is replaced by the one three
// places further on. It is a historical method, easy to break: today it only serves to understand the
// idea.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for the sentence.
sentence: .zero 100

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start
// The program begins here.
_start:
    // Where to read from: the keyboard.
    mov x0, #0
    // Where to put the sentence.
    ldr x1, =sentence
    // At most 100 characters.
    mov x2, #100
    // Request number 63: reading.
    mov x8, #63
    // Waits for the sentence.
    svc #0
    // x0 says how many characters have arrived: keeps them.
    mov x19, x0
    // The address of the character to encrypt.
    ldr x9, =sentence
    // How many are left.
    mov x10, x19

// The beginning of the loop over the characters.
cycle:
    // If they are finished goes to write.
    cbz x10, write
    // Reads a character.
    ldrb w3, [x9]
    // In a copy turns on the bit that marks lowercase letters: this way A and a give the same value.
    orr w4, w3, #0x20
    // Computes the place in the alphabet: 0 for a, 25 for z.
    sub w4, w4, #'a'
    // Is it a letter?
    cmp w4, #25
    // If it is not, leaves it as it is.
    b.hi forward
    // Moves the letter forward by three places.
    add w3, w3, #3
    // Was it one of the last three, x, y or z?
    cmp w4, #23
    // If it was not, the result is ready.
    b.lt save
    // Otherwise starts again from the beginning of the alphabet.
    sub w3, w3, #26
// The encrypted character is ready.
save:
    // Writes it in place of the original.
    strb w3, [x9]
// Goes to the next one.
forward:
    // Moves forward by one byte.
    add x9, x9, #1
    // One character less.
    sub x10, x10, #1
    // Goes on.
    b cycle

// Shows the encrypted sentence.
write:
    // On the screen.
    mov x0, #1
    // The sentence, now encrypted.
    ldr x1, =sentence
    // As long as before.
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
See you at 9, Zoe
```
```uscita
Vhh brx dw 9, Crh
```

## A bar chart {#a-bar-chart}
A loop inside another: the outer one chooses the value, the inner one draws the bar.

```esempio
// Draws a bar chart: a row of asterisks for every value. It composes the whole drawing in memory and
// writes it with a single request: calling the system takes time.

// From here on there are the data, already written in memory at the start.
.data
// The values, one byte each.
values: .byte 3, 7, 12, 9, 4
// How many there are.
how_many = . - values

// From here on there is reserved memory, which is zero at the start.
.bss
// The space where the drawing is composed.
drawing: .zero 200

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start
// The program begins here.
_start:
    // The address of the values.
    ldr x9, =values
    // The address where the next character will be written.
    ldr x1, =drawing
    // The position of the value.
    mov x10, #0
    // How many values there are.
    mov x11, #how_many
    // Keeps ready the three characters that are often needed: the space…
    mov w5, #' '
    // … the asterisk…
    mov w6, #'*'
    // … and the new line.
    mov w7, #10
// The outer loop: one row per value.
row:
    // How many asterisks are needed.
    ldrb w3, [x9, x10]
    // The number of the row as a character, starting from 1.
    add w4, w10, #'1'
    // Writes it in the drawing and moves forward.
    strb w4, [x1], #1
    // After the number a space.
    strb w5, [x1], #1
// The inner loop: one asterisk at a time.
asterisk:
    // Writes an asterisk and moves forward.
    strb w6, [x1], #1
    // One less to write.
    subs w3, w3, #1
    // Goes on as long as some are left.
    b.ne asterisk
    // At the end of the row starts a new line.
    strb w7, [x1], #1
    // Goes to the next value.
    add x10, x10, #1
    // Are they finished?
    cmp x10, x11
    // If some are left starts again.
    b.lt row

    // The point it has reached…
    mov x2, x1
    // … the beginning of the drawing…
    ldr x1, =drawing
    // … and the difference, that is the length.
    sub x2, x2, x1
    // On the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // A single request for the whole drawing.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
1 ***
2 *******
3 ************
4 *********
5 ****
```

## Guess the number {#guess-the-number}
A complete game: it reads the attempts, gives a hint, stops when the number is right.

```esempio
// The game of the hidden number: at every attempt the program answers larger, smaller or found.

// From here on there are the data, already written in memory at the start.
.data
// The first hint.
large: .ascii "The hidden number is larger\n"
// Its length.
large_l = . - large
// The second hint.
small: .ascii "The hidden number is smaller\n"
// Its length.
small_l = . - small
// The final message.
found: .ascii "Found!\n"
// Its length.
found_l = . - found
// The number to guess: the sign = gives a name to a value.
hidden = 37

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for an attempt.
row: .zero 20

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// Writes a text. Receives the address in x1 and the length in x2. The function write begins here.
write:
    // On the screen.
    mov x0, #1
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // Counts the attempts.
    mov x19, #0
// Every pass is an attempt.
attempt:
    // Where to read from: the keyboard.
    mov x0, #0
    // Where to put the characters.
    ldr x1, =row
    // At most 20.
    mov x2, #20
    // Request number 63: reading.
    mov x8, #63
    // Waits for a row.
    svc #0
    // Zero characters means that nothing else will arrive.
    cmp x0, #0
    // In that case closes.
    b.le finish
    // Counts the attempt.
    add x19, x19, #1

    // The number read starts from zero.
    mov x0, #0
    // It will be used to shift the digits.
    mov x3, #10
    // Begins from the first character.
    ldr x1, =row
// The loop of the digits.
digit:
    // Reads a character and moves forward.
    ldrb w2, [x1], #1
    // Turns it into a value.
    sub w2, w2, #'0'
    // Is it a digit?
    cmp w2, #9
    // If it is not, the number is complete.
    b.hi compare
    // Multiplies by 10 what is there and adds the digit.
    madd x0, x0, x3, x2
    // Goes on.
    b digit

// Now x0 contains the attempt.
compare:
    // Compares it with the hidden number.
    cmp x0, #hidden
    // Equal: the player has won.
    b.eq won
    // Smaller: the hidden one is larger.
    b.lt too_low
    // Larger: the hidden one is smaller.
    ldr x1, =small
    // The length of the hint.
    mov x2, #small_l
    // Shows it.
    bl write
    // Waits for another attempt.
    b attempt
// The attempt was too low.
too_low:
    // The other hint.
    ldr x1, =large
    // Its length.
    mov x2, #large_l
    // Shows it.
    bl write
    // Waits for another attempt.
    b attempt
// The number is right. x19 says in how many attempts.
won:
    // The final message.
    ldr x1, =found
    // Its length.
    mov x2, #found_l
    // Shows it.
    bl write
// The end of the program.
finish:

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```ingresso
50
25
37
```
```uscita
The hidden number is smaller
The hidden number is larger
Found!
```
```registri
x19 = 3
```

## A triangle from a rule {#a-triangle-from-a-rule}
Every square depends on two neighbors of the previous row: a regular figure is born from a single square that is on.

```esempio
// A cellular automaton: a row of squares turns into the next one with a very simple rule. A square
// turns on if only one of its two neighbors was on: it is the XOR operation, which ARM calls eor.

// The number of squares: 31 visible and one at the edge on each side.
wide = 33

// From here on there is reserved memory, which is zero at the start.
.bss
// The current row: 0 is off, 1 is on.
now: .zero wide
// The next row, prepared apart because the calculations use the current one.
after: .zero wide
// The 31 characters to show and the new line.
text: .zero 32

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start
// The program begins here.
_start:
    // Keeps the three addresses ready: the current row…
    ldr x9, =now
    // … the next row…
    ldr x10, =after
    // … and the text to show.
    ldr x11, =text
    // The value of a square that is on.
    mov w3, #1
    // Turns on the central square.
    strb w3, [x9, #16]
    // The code of the new line.
    mov w3, #10
    // Puts it at the end of the text, once and for all.
    strb w3, [x11, #31]
    // Sixteen rows to draw.
    mov x19, #16

// The loop of the rows.
row:
    // The first visible square.
    mov x12, #1
// The loop of the squares.
square:
    // Reads the square.
    ldrb w3, [x9, x12]
    // The mark of a square that is on.
    mov w4, #'#'
    // That of a square that is off.
    mov w5, #' '
    // Is it off?
    cmp w3, #0
    // Chooses the right mark, without jumps.
    csel w4, w5, w4, eq
    // The position of the neighbor on the left, which is also the place in the text.
    sub x13, x12, #1
    // Puts the mark in the text.
    strb w4, [x11, x13]
    // Reads the neighbor on the left.
    ldrb w6, [x9, x13]
    // The position of the neighbor on the right.
    add x14, x12, #1
    // Reads it.
    ldrb w7, [x9, x14]
    // Combines them: 1 only if they are different.
    eor w6, w6, w7
    // It is the state of the square in the next row.
    strb w6, [x10, x12]
    // Goes to the next square.
    mov x12, x14
    // Has it reached the edge?
    cmp x12, #wide - 1
    // If it has not, goes on.
    b.lt square

    // On the screen.
    mov x0, #1
    // The drawn row.
    mov x1, x11
    // 31 squares and the new line.
    mov x2, #32
    // Request number 64: writing.
    mov x8, #64
    // Shows it.
    svc #0

    // The new row becomes the current one. Instead of copying it, swapping the addresses is enough:
    mov x15, x9
    // the next one becomes the current one…
    mov x9, x10
    // … and the space of the old one will be used for the next.
    mov x10, x15
    // One row less.
    subs x19, x19, #1
    // Goes on as long as some are left.
    b.ne row

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
               #               
              # #              
             #   #             
            # # # #            
           #       #           
          # #     # #          
         #   #   #   #         
        # # # # # # # #        
       #               #       
      # #             # #      
     #   #           #   #     
    # # # #         # # # #    
   #       #       #       #   
  # #     # #     # #     # #  
 #   #   #   #   #   #   #   # 
# # # # # # # # # # # # # # # #
```

## A table with printf {#a-table-with-printf}
Calling a function of the C library: prepare the arguments in the expected registers and jump.

```esempio
// Writes a conversion table between degrees Celsius and Fahrenheit using printf, a function of the C library.

// From here on there are the data, already written in memory at the start.
.data
// The title. .asciz adds the zero with which the C library recognizes the end.
title: .asciz "Celsius  Fahrenheit\n"
// The model of a row: two integers aligned to the right.
model: .asciz "%7d  %10d\n"

// From here on there are the instructions of the program.
.text
// With the C library the starting point is called main.
.global main
// The program begins here.
main:
    // Keeps on the stack x19, which must be given back as it was, and the return address.
    stp x19, x30, [sp, #-16]!
    // The first argument of printf: the text.
    ldr x0, =title
    // Calls the function.
    bl printf
    // The first value in degrees Celsius.
    mov w19, #-10
// The loop of the rows.
cycle:
    // The number to multiply by.
    mov w3, #9
    // Degrees times 9…
    mul w2, w19, w3
    // … to be divided by 5…
    mov w3, #5
    // … taking the sign into account.
    sdiv w2, w2, w3
    // Adds 32: the result is already in the third argument.
    add w2, w2, #32
    // The second argument: the degrees Celsius.
    mov w1, w19
    // The first argument: the model.
    ldr x0, =model
    // Writes the row. printf can change many registers, but it leaves x19 alone.
    bl printf
    // Ten degrees more.
    add w19, w19, #10
    // Compares with 40.
    cmp w19, #40
    // Goes on until it goes beyond it.
    b.le cycle
    // The value returned by main: all is well.
    mov w0, #0
    // Puts the two registers back as they were.
    ldp x19, x30, [sp], #16
    // Returning from main ends the program.
    ret
```
```uscita
Celsius  Fahrenheit
    -10          14
      0          32
     10          50
     20          68
     30          86
     40         104
```

## A list in the heap {#a-list-in-the-heap}
Memory requested during execution: every element contains a number and the address of the next one.

```esempio
// Builds a linked list: it asks for memory for every element, goes through the list, then gives the
// memory back. Every element takes 16 bytes: 8 for the number and 8 for the address of the next one.

// From here on there are the data, already written in memory at the start.
.data
// The model for a number.
entry: .asciz "%d "
// The model for the sum.
total: .asciz "sum %d\n"

// From here on there are the instructions of the program.
.text
// The starting point for the C library.
.global main
// The program begins here.
main:
    // Keeps the registers it will use and must give back as they were.
    stp x19, x20, [sp, #-32]!
    // The third one and the return address too.
    stp x21, x30, [sp, #16]
    // The beginning of the list: zero means empty.
    mov x19, #0
    // The first number to insert.
    mov x20, #1
// The loop that creates the elements.
create:
    // How many bytes are needed.
    mov x0, #16
    // The address of the memory obtained arrives in x0.
    bl malloc
    // Zero would mean that the memory has run out: gives up.
    cbz x0, finish
    // The number multiplied by itself.
    mul x1, x20, x20
    // Writes the number in the first half and, in the second, the address of the one that was first until now.
    stp x1, x19, [x0]
    // The new element becomes the first.
    mov x19, x0
    // Goes to the next number.
    add x20, x20, #1
    // Compares with 5.
    cmp x20, #5
    // Goes on until it goes beyond it.
    b.le create

    // Now x20 counts the sum.
    mov x20, #0
// The loop that goes through the list.
walk:
    // If the address is zero the list is over.
    cbz x19, write_sum
    // Reads together the number and the address of the next one, before freeing this one.
    ldp x1, x21, [x19]
    // Adds the number to the total.
    add x20, x20, x1
    // The model; the number to write is already in x1.
    ldr x0, =entry
    // Writes it.
    bl printf
    // The element to free.
    mov x0, x19
    // Gives its memory back: from here on it must no longer be used.
    bl free
    // Goes to the next one.
    mov x19, x21
    // Goes on.
    b walk
// The list is over.
write_sum:
    // The model of the sum.
    ldr x0, =total
    // The sum.
    mov x1, x20
    // Writes it.
    bl printf
// The end.
finish:
    // Everything went well.
    mov w0, #0
    // Puts the registers back as they were.
    ldp x21, x30, [sp, #16]
    // The other two, and gives back the space on the stack.
    ldp x19, x20, [sp], #32
    // Ends the program.
    ret
```
```uscita
25 16 9 4 1 sum 55
```
