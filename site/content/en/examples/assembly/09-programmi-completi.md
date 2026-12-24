---
titolo: Complete programs
obiettivo: Longer programs, divided into functions, that read, compute and write.
---

## A temperature report {#a-temperature-report}
From the data to the written result: two functions take care of the screen, the program takes care of the calculations.

```esempio
; Analyzes seven temperatures: it finds the average and the maximum and writes them on the screen. The
; function write shows a text, the function number turns a number into digits and shows it.

; From here on there are the data, already written in memory at the start.
section .data
; The seven measurements, 8 bytes each.
degrees dq 17, 19, 16, 23, 15, 18, 21
; How many there are: the length in bytes divided by 8.
how_many equ ($ - degrees) / 8
; The first text to show.
average db "Average: "
; Its length.
mean_l equ $ - average
; The second text.
maximum db "Maximum: "
; Its length.
maximum_l equ $ - maximum

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space where the digits of a number are composed.
digits resb 20

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; Writes a text. Receives the address in rsi and the length in rdx. The function write begins here.
write:
    ; Request number 1: writing.
    mov rax, 1
    ; Where: 1 is the screen.
    mov rdi, 1
    ; Passes the request to the operating system.
    syscall
    ; Goes back to the caller.
    ret

; Writes a number and starts a new line. Receives the number in rax. The function number begins here.
number:
    ; Starts from the last byte of the space: the digits are found from right to left.
    mov rsi, digits + 19
    ; At the end puts the code 10, which starts a new line.
    mov byte [rsi], 10
    ; Dividing by 10 separates the last digit.
    mov rcx, 10
; The beginning of the loop of the digits.
digit:
    ; Clears the high part of the number to divide.
    mov rdx, 0
    ; The quotient stays in rax, the remainder in rdx, that is one digit.
    div rcx
    ; From the value of the digit to its character.
    add rdx, '0'
    ; Moves back by one byte.
    dec rsi
    ; Writes the character in memory.
    mov [rsi], dl
    ; Checks whether digits are left.
    test rax, rax
    ; If the quotient is not zero goes on.
    jnz digit
    ; The end of the space…
    mov rdx, digits + 20
    ; … minus the beginning of the digits gives how many bytes to write.
    sub rdx, rsi
    ; Shows the digits.
    call write
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The position of the measurement to read.
    mov rbx, 0
    ; The sum starts from zero.
    mov r12, 0
    ; The maximum, for now, is the first measurement.
    mov r13, [degrees]
; The beginning of the loop over the measurements.
cycle:
    ; Reads a measurement: every number takes 8 bytes.
    mov rax, [degrees + rbx*8]
    ; Adds it to the sum.
    add r12, rax
    ; Compares it with the maximum.
    cmp rax, r13
    ; If it is not larger leaves everything as it is.
    jle forward
    ; Otherwise it is the new maximum.
    mov r13, rax
; The point where the two cases join.
forward:
    ; Goes to the next measurement.
    inc rbx
    ; Checks whether they are finished.
    cmp rbx, how_many
    ; If some are left, repeats.
    jl cycle

    ; Prepares the first text: the address…
    mov rsi, average
    ; … and the length.
    mov rdx, mean_l
    ; Shows it.
    call write
    ; The sum to divide.
    mov rax, r12
    ; Clears the high part.
    mov rdx, 0
    ; The divisor is the number of measurements.
    mov rcx, how_many
    ; The average is in rax, without decimals.
    div rcx
    ; Shows it.
    call number
    ; Prepares the second text.
    mov rsi, maximum
    ; Its length.
    mov rdx, maximum_l
    ; Shows it.
    call write
    ; The maximum.
    mov rax, r13
    ; Shows it.
    call number

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
Average: 18
Maximum: 23
```

## A calculator {#a-calculator}
Reads a row such as 84 / 6, understands numbers and sign, computes and answers.

```esempio
; A calculator: it reads an operation between two integers and writes the result. It works in three
; moments: it reads the row, divides it into number, sign, number, then computes.

; From here on there are the data, already written in memory at the start.
section .data
; The message for the impossible division; 10 starts a new line.
zero db "Cannot divide by zero", 10
; Its length.
zero_l equ $ - zero
; The message for an unexpected sign.
unknown db "Unknown sign", 10
; Its length.
unknown_l equ $ - unknown

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for the row typed on the keyboard.
row resb 64
; The space where the result is composed.
digits resb 24

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; Reads a number from the text. Receives the address in rsi; returns the number in rax and the point
; reached in rsi. The function begins here.
read_number:
    ; The number starts from zero.
    mov rax, 0
; First skips the spaces.
skip_spaces:
    ; Is the character a space?
    cmp byte [rsi], ' '
    ; If it is not, begins to read the digits.
    jne next_one
    ; Otherwise goes to the next character.
    inc rsi
    ; Checks again.
    jmp skip_spaces
; The loop of the digits.
next_one:
    ; Reads a character and fills the rest of the register with zeros.
    movzx rcx, byte [rsi]
    ; Takes away the code of zero: a digit becomes a value from 0 to 9.
    sub rcx, '0'
    ; Compares with 9.
    cmp rcx, 9
    ; Outside 0-9 the number is over: ja reads the values as positive, so it also discards those below zero.
    ja read
    ; Shifts the digits already read by one place to the left.
    imul rax, 10
    ; Adds the new one.
    add rax, rcx
    ; Goes to the next character.
    inc rsi
    ; Goes on.
    jmp next_one
; The number is complete.
read:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Request number 0: reading.
    mov rax, 0
    ; From where: 0 is the keyboard.
    mov rdi, 0
    ; Where to put the characters.
    mov rsi, row
    ; At most 63, one less than the space: the last byte stays zero.
    mov rdx, 63
    ; Waits for the row.
    syscall

    ; Begins from the first character.
    mov rsi, row
    ; Reads the first number.
    call read_number
    ; Keeps it.
    mov r12, rax
; Skips the spaces before the sign.
spaces:
    ; Reads a character.
    movzx r13, byte [rsi]
    ; Moves forward.
    inc rsi
    ; Is it a space?
    cmp r13, ' '
    ; If it is, reads another one. At the end r13 contains the sign.
    je spaces
    ; Reads the second number.
    call read_number
    ; Puts it in rcx.
    mov rcx, rax
    ; The first number goes back to rax, where the calculations will be done.
    mov rax, r12

    ; Is the sign a plus?
    cmp r13, '+'
    ; Goes to the addition.
    je total
    ; Is it a minus?
    cmp r13, '-'
    ; Goes to the difference.
    je difference
    ; Is it an asterisk?
    cmp r13, '*'
    ; Goes to the product.
    je product
    ; Is it a slash?
    cmp r13, '/'
    ; Goes to the division.
    je division
    ; None of the four: prepares the message.
    mov rsi, unknown
    ; Its length.
    mov rdx, unknown_l
    ; Goes to show it.
    jmp show

; The case of the addition.
total:
    ; Adds the second number.
    add rax, rcx
    ; Goes to write the result.
    jmp result
; The case of the difference.
difference:
    ; Takes away the second number: the result can be negative.
    sub rax, rcx
    ; Goes to write the result.
    jmp result
; The case of the product.
product:
    ; Multiplies.
    imul rax, rcx
    ; Goes to write the result.
    jmp result
; The case of the division.
division:
    ; Checks the divisor before dividing.
    test rcx, rcx
    ; If it is zero it does not divide: the processor would stop the program.
    jz by_zero
    ; Clears the high part.
    mov rdx, 0
    ; Computes the quotient.
    div rcx
    ; Goes to write the result.
    jmp result
; The impossible division.
by_zero:
    ; Prepares the message.
    mov rsi, zero
    ; Its length.
    mov rdx, zero_l
    ; Goes to show it.
    jmp show

; Turns rax into digits, from right to left.
result:
    ; Keeps the value with its sign.
    mov r14, rax
    ; Checks whether it is negative.
    test rax, rax
    ; If it is not, skips the next row.
    jns positive
    ; Changes sign: the digits are computed on the positive value.
    neg rax
; From here on rax is not negative.
positive:
    ; The last byte of the space.
    mov rsi, digits + 23
    ; Puts the new line there.
    mov byte [rsi], 10
    ; Division is by 10.
    mov rcx, 10
; The loop of the digits.
digit:
    ; Clears the high part.
    mov rdx, 0
    ; The remainder is the last digit.
    div rcx
    ; Turns it into a character.
    add rdx, '0'
    ; Moves back by one byte.
    dec rsi
    ; Writes it in memory.
    mov [rsi], dl
    ; Are digits left?
    test rax, rax
    ; If some are left goes on.
    jnz digit
    ; Was the initial number negative?
    test r14, r14
    ; If it was not, everything is ready.
    jns ready
    ; Otherwise makes room…
    dec rsi
    ; … for the minus sign.
    mov byte [rsi], '-'
; The digits are ready.
ready:
    ; The end of the space…
    mov rdx, digits + 24
    ; … minus the beginning gives the length.
    sub rdx, rsi
; Shows what rsi and rdx point to.
show:
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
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
; Reads a sentence and encrypts it with Caesar’s method: every letter is replaced by the one three
; places further on. It is a historical method, easy to break: today it only serves to understand the
; idea.

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for the sentence.
sentence resb 100

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start
; The program begins here.
_start:
    ; Request number 0: reading.
    mov rax, 0
    ; From the keyboard.
    mov rdi, 0
    ; Where to put the sentence.
    mov rsi, sentence
    ; At most 100 characters.
    mov rdx, 100
    ; Waits for the sentence.
    syscall
    ; rax says how many characters have arrived: keeps them.
    mov r12, rax
    ; The position of the character to encrypt.
    mov rbx, 0

; The beginning of the loop over the characters.
cycle:
    ; Are they finished?
    cmp rbx, r12
    ; If they are finished goes to write.
    jge write
    ; Reads a character.
    movzx rax, byte [sentence + rbx]
    ; Makes a copy of it.
    mov rcx, rax
    ; In the copy turns on the bit that marks lowercase letters: this way A and a give the same value.
    or rcx, 0x20
    ; Computes the place in the alphabet: 0 for a, 25 for z.
    sub rcx, 'a'
    ; Is it a letter?
    cmp rcx, 25
    ; If it is not, leaves it as it is.
    ja forward
    ; Moves the letter forward by three places.
    add rax, 3
    ; Was it one of the last three, x, y or z?
    cmp rcx, 23
    ; If it was not, the result is ready.
    jl save
    ; Otherwise starts again from the beginning of the alphabet.
    sub rax, 26
; The encrypted character is ready.
save:
    ; Writes it in place of the original.
    mov [sentence + rbx], al
; Goes to the next one.
forward:
    ; Increases the position.
    inc rbx
    ; Goes on.
    jmp cycle

; Shows the encrypted sentence.
write:
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The sentence, now encrypted.
    mov rsi, sentence
    ; As long as before.
    mov rdx, r12
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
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
; Draws a bar chart: a row of asterisks for every value. It composes the whole drawing in memory and
; writes it with a single request: calling the system takes time.

; From here on there are the data, already written in memory at the start.
section .data
; The values, one byte each.
values db 3, 7, 12, 9, 4
; How many there are.
how_many equ $ - values

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space where the drawing is composed.
drawing resb 200

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start
; The program begins here.
_start:
    ; The address where the next character will be written.
    mov rdi, drawing
    ; The position of the value.
    mov rbx, 0
; The outer loop: one row per value.
row:
    ; How many asterisks are needed.
    movzx rcx, byte [values + rbx]
    ; Prepares the number of the row…
    mov rax, rbx
    ; … as a character, starting from 1.
    add rax, '1'
    ; Writes it in the drawing.
    mov [rdi], al
    ; After the number a space.
    mov byte [rdi + 1], ' '
    ; Moves forward by two characters.
    add rdi, 2
; The inner loop: one asterisk at a time.
asterisk:
    ; Writes an asterisk.
    mov byte [rdi], '*'
    ; Moves forward.
    inc rdi
    ; One less to write.
    dec rcx
    ; Goes on as long as some are left.
    jnz asterisk
    ; At the end of the row starts a new line.
    mov byte [rdi], 10
    ; Moves forward.
    inc rdi
    ; Goes to the next value.
    inc rbx
    ; Are they finished?
    cmp rbx, how_many
    ; If some are left starts again.
    jl row

    ; The beginning of the drawing.
    mov rsi, drawing
    ; The point it has reached…
    mov rdx, rdi
    ; … minus the beginning gives the length.
    sub rdx, rsi
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; A single request for the whole drawing.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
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
; The game of the hidden number: at every attempt the program answers larger, smaller or found.

; From here on there are the data, already written in memory at the start.
section .data
; The first hint.
large db "The hidden number is larger", 10
; Its length.
large_l equ $ - large
; The second hint.
small db "The hidden number is smaller", 10
; Its length.
small_l equ $ - small
; The final message.
found db "Found!", 10
; Its length.
found_l equ $ - found
; The number to guess: equ gives a name to a value.
hidden equ 37

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for an attempt.
row resb 20

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; Writes a text. Receives the address in rsi and the length in rdx. The function write begins here.
write:
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; Passes the request.
    syscall
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Counts the attempts.
    mov rbx, 0
; Every pass is an attempt.
attempt:
    ; Request number 0: reading.
    mov rax, 0
    ; From the keyboard.
    mov rdi, 0
    ; Where to put the characters.
    mov rsi, row
    ; At most 20.
    mov rdx, 20
    ; Waits for a row.
    syscall
    ; Zero characters means that nothing else will arrive.
    cmp rax, 0
    ; In that case closes.
    jle finish
    ; Counts the attempt.
    inc rbx

    ; The number read starts from zero.
    mov rax, 0
    ; Begins from the first character.
    mov rsi, row
; The loop of the digits.
digit:
    ; Reads a character.
    movzx rcx, byte [rsi]
    ; Turns it into a value.
    sub rcx, '0'
    ; Is it a digit?
    cmp rcx, 9
    ; If it is not, the number is complete.
    ja compare
    ; Shifts the previous digits.
    imul rax, 10
    ; Adds the new one.
    add rax, rcx
    ; Moves forward.
    inc rsi
    ; Goes on.
    jmp digit

; Now rax contains the attempt.
compare:
    ; Compares it with the hidden number.
    cmp rax, hidden
    ; Equal: the player has won.
    je won
    ; Smaller: the hidden one is larger.
    jl too_low
    ; Larger: the hidden one is smaller.
    mov rsi, small
    ; The length of the hint.
    mov rdx, small_l
    ; Shows it.
    call write
    ; Waits for another attempt.
    jmp attempt
; The attempt was too low.
too_low:
    ; The other hint.
    mov rsi, large
    ; Its length.
    mov rdx, large_l
    ; Shows it.
    call write
    ; Waits for another attempt.
    jmp attempt
; The number is right. rbx says in how many attempts.
won:
    ; The final message.
    mov rsi, found
    ; Its length.
    mov rdx, found_l
    ; Shows it.
    call write
; The end of the program.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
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
rbx = 3
```

## A triangle from a rule {#a-triangle-from-a-rule}
Every square depends on two neighbors of the previous row: a regular figure is born from a single square that is on.

```esempio
; A cellular automaton: a row of squares turns into the next one with a very simple rule. A square
; turns on if only one of its two neighbors was on: it is the XOR operation.

; The number of squares: 31 visible and one at the edge on each side.
wide equ 33

; From here on there is reserved memory, which is zero at the start.
section .bss
; The current row: 0 is off, 1 is on.
now resb wide
; The next row, prepared apart because the calculations use the current one.
after resb wide
; The 31 characters to show and the new line.
text resb 32

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start
; The program begins here.
_start:
    ; Turns on the central square.
    mov byte [now + 16], 1
    ; At the end of the text puts the new line, once and for all.
    mov byte [text + 31], 10
    ; Sixteen rows to draw.
    mov r12, 16

; The loop of the rows.
row:
    ; The first visible square.
    mov rbx, 1
; The loop of the squares.
square:
    ; A square that is off is drawn with a space.
    mov al, ' '
    ; Is it off?
    cmp byte [now + rbx], 0
    ; If it is, the character is fine.
    je draw
    ; Otherwise uses the hash sign.
    mov al, '#'
; The character is decided.
draw:
    ; Puts it in the text.
    mov [text + rbx - 1], al
    ; Reads the neighbor on the left…
    mov al, [now + rbx - 1]
    ; … and combines it with the one on the right: 1 only if they are different.
    xor al, [now + rbx + 1]
    ; It is the state of the square in the next row.
    mov [after + rbx], al
    ; Goes to the next square.
    inc rbx
    ; Has it reached the edge?
    cmp rbx, wide - 1
    ; If it has not, goes on.
    jl square

    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The drawn row.
    mov rsi, text
    ; 31 squares and the new line.
    mov rdx, 32
    ; Shows it.
    syscall

    ; Now the new row takes the place of the old one: from here…
    mov rsi, after
    ; … to here.
    mov rdi, now
    ; How many bytes to copy.
    mov rcx, wide
    ; A single instruction, repeated, copies all the bytes.
    rep movsb
    ; One row less.
    dec r12
    ; Goes on as long as some are left.
    jnz row

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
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
; Writes a conversion table between degrees Celsius and Fahrenheit using printf, a function of the C library.

; Declares that printf is elsewhere, in the library.
extern printf

; From here on there are the data, already written in memory at the start.
section .data
; The title. For the C library a text ends with a zero.
title db "Celsius  Fahrenheit", 10, 0
; The model of a row: two integers aligned to the right.
model db "%7d  %10d", 10, 0

; From here on there are the instructions of the program.
section .text
; With the C library the starting point is called main.
global main
; The program begins here.
main:
    ; Whoever uses rbx must give it back as it was: it is set aside. This way the stack is also aligned to 16 bytes.
    push rbx
    ; The first argument of printf: the text.
    mov rdi, title
    ; In eax the number of floating-point arguments: none.
    mov eax, 0
    ; Calls the function.
    call printf
    ; The first value in degrees Celsius.
    mov ebx, -10
; The loop of the rows.
cycle:
    ; Multiplies by 9…
    imul eax, ebx, 9
    ; … extends the sign into edx, necessary to divide negative numbers…
    cdq
    ; … and prepares the divisor 5.
    mov ecx, 5
    ; Divides taking the sign into account.
    idiv ecx
    ; The quotient goes in the third argument…
    mov edx, eax
    ; … with 32 added: these are the degrees Fahrenheit.
    add edx, 32
    ; The second argument: the degrees Celsius.
    mov esi, ebx
    ; The first argument: the model.
    mov rdi, model
    ; No floating-point argument.
    mov eax, 0
    ; Writes the row. printf can change many registers, but it leaves rbx alone.
    call printf
    ; Ten degrees more.
    add ebx, 10
    ; Compares with 40.
    cmp ebx, 40
    ; Goes on until it goes beyond it.
    jle cycle
    ; Puts rbx back as it was.
    pop rbx
    ; The value returned by main: all is well.
    mov eax, 0
    ; Returning from main ends the program.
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
; Builds a linked list: it asks for memory for every element, goes through the list, then gives the
; memory back. Every element takes 16 bytes: 8 for the number and 8 for the address of the next one.

; Asks for memory.
extern malloc
; Returns it.
extern free
; Writes a text.
extern printf

; From here on there are the data, already written in memory at the start.
section .data
; The model for a number.
entry db "%d ", 0
; The model for the sum.
total db "sum %d", 10, 0

; From here on there are the instructions of the program.
section .text
; The starting point for the C library.
global main
; The program begins here.
main:
    ; Sets aside the registers it will use and must give back as they were.
    push rbx
    ; The second one.
    push r12
    ; The third one: three registers leave the stack aligned to 16 bytes.
    push r13
    ; The beginning of the list: zero means empty.
    mov rbx, 0
    ; The first number to insert.
    mov r12, 1
; The loop that creates the elements.
create:
    ; How many bytes are needed.
    mov rdi, 16
    ; The address of the memory obtained arrives in rax.
    call malloc
    ; Zero would mean that the memory has run out.
    test rax, rax
    ; In that case gives up.
    jz finish
    ; The number…
    mov rcx, r12
    ; … multiplied by itself.
    imul rcx, rcx
    ; Writes it in the first half of the element.
    mov [rax], rcx
    ; In the second half puts the address of the one that was first until now.
    mov [rax + 8], rbx
    ; The new element becomes the first.
    mov rbx, rax
    ; Goes to the next number.
    inc r12
    ; Compares with 5.
    cmp r12, 5
    ; Goes on until it goes beyond it.
    jle create

    ; Now r12 counts the sum.
    mov r12, 0
; The loop that goes through the list.
walk:
    ; Is the address zero?
    test rbx, rbx
    ; If it is, the list is over.
    jz write_sum
    ; Adds the number to the total.
    add r12, [rbx]
    ; The model.
    mov rdi, entry
    ; The number to write.
    mov rsi, [rbx]
    ; No floating-point argument.
    mov eax, 0
    ; Writes it.
    call printf
    ; Reads the address of the next one before freeing this one.
    mov r13, [rbx + 8]
    ; The element to free.
    mov rdi, rbx
    ; Gives its memory back: from here on it must no longer be used.
    call free
    ; Goes to the next one.
    mov rbx, r13
    ; Goes on.
    jmp walk
; The list is over.
write_sum:
    ; The model of the sum.
    mov rdi, total
    ; The sum.
    mov rsi, r12
    ; No floating-point argument.
    mov eax, 0
    ; Writes it.
    call printf
; The end.
finish:
    ; Puts the registers back as they were, in reverse order.
    pop r13
    ; The second one.
    pop r12
    ; The first one.
    pop rbx
    ; Everything went well.
    mov eax, 0
    ; Ends the program.
    ret
```
```uscita
25 16 9 4 1 sum 55
```
