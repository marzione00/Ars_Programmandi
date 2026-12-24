---
titolo: Algorithms
obiettivo: Searching, sorting, computing: the classic procedures one instruction at a time.
---

## Greatest common divisor {#greatest-common-divisor}
Euclid: the pair becomes divisor and remainder, until the remainder is zero.

```esempio
; Finds the greatest common divisor of 1071 and 462 with Euclid’s method. The result ends up in rbx.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number.
    mov rax, 1071
    ; The second one.
    mov rcx, 462
; The beginning of the loop.
cycle:
    ; Clears the high part of the number to divide.
    mov rdx, 0
    ; Divides the first by the second: the remainder goes to rdx.
    div rcx
    ; The second number takes the place of the first.
    mov rax, rcx
    ; The remainder takes the place of the second.
    mov rcx, rdx
    ; Checks whether the remainder is zero.
    test rcx, rcx
    ; If it is not, goes on.
    jnz cycle
    ; The first number is the result, 21.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 21
```

## Binary search {#binary-search}
At every pass the interval is halved: `rbx` is the position found, `r12` the number of comparisons.

```esempio
; Searches for 57 in a sorted list by halving the part to look at each time. The position stays in rbx, the number of attempts in r12.

; From here on there are the data, already written in memory at the start.
section .data
; Eight values already in order.
v dq 3, 8, 15, 21, 42, 57, 64, 91
; The length in bytes divided by 8 gives the number of values.
how_many equ ($ - v) / 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first position of the area to look at.
    mov rsi, 0
    ; The last one.
    mov rdi, how_many - 1
    ; The answer, if the value is not there, will be −1.
    mov rbx, -1
    ; The count of the attempts.
    mov r12, 0
; The beginning of the loop.
cycle:
    ; Compares the ends of the area.
    cmp rsi, rdi
    ; If they have passed each other the area is empty.
    jg finish
    ; Counts an attempt.
    inc r12
    ; Adds the two ends…
    lea rax, [rsi + rdi]
    ; … and divides by 2 by shifting the bits: this is the middle position.
    shr rax, 1
    ; Reads the value that is there.
    mov rcx, [v + rax*8]
    ; Compares it with the one being looked for.
    cmp rcx, 57
    ; This is the one.
    je found
    ; It is smaller: the search goes on to the right.
    jl right
    ; It is larger: the area ends right before the middle.
    lea rdi, [rax - 1]
    ; Starts again.
    jmp cycle
; The right part.
right:
    ; The area begins right after the middle.
    lea rsi, [rax + 1]
    ; Starts again.
    jmp cycle
; The value has been found.
found:
    ; Keeps the position, 5.
    mov rbx, rax
; The end.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 5
r12 = 2
```

## Insertion sort {#insertion-sort}
Every value slides to the left as far as its own place. At the end: the first, the second and the last.

```esempio
; Puts five numbers in order: it takes one at a time and inserts it in its place among the previous ones.

; From here on there are the data, already written in memory at the start.
section .data
; The numbers to sort.
v dq 5, 2, 4, 6, 1
; How many there are.
how_many equ ($ - v) / 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Begins from the second one, in position 1.
    mov rcx, 1
; The loop that chooses the number to place.
outer:
    ; Takes the number.
    mov rax, [v + rcx*8]
    ; Remembers the position where it could go.
    mov rdx, rcx
; The loop that makes room for it.
inner:
    ; Checks whether it has reached the beginning.
    test rdx, rdx
    ; In that case the place is found.
    jz place
    ; Compares the number before it with the one to place.
    cmp [v + rdx*8 - 8], rax
    ; If it is less than or equal the place is found.
    jle place
    ; Otherwise takes the number before it…
    mov rsi, [v + rdx*8 - 8]
    ; … and moves it one place to the right.
    mov [v + rdx*8], rsi
    ; Moves back by one position.
    dec rdx
    ; Goes on.
    jmp inner
; The place is found.
place:
    ; Writes the number there.
    mov [v + rdx*8], rax
    ; Goes to the next number.
    inc rcx
    ; Checks whether they are finished.
    cmp rcx, how_many
    ; Goes on as long as there are some.
    jl outer
    ; Reads the first number, 1.
    mov rbx, [v]
    ; Reads the second one, 2.
    mov r12, [v + 8]
    ; Reads the last one, 6.
    mov r13, [v + (how_many - 1)*8]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
r12 = 2
r13 = 6
```

## Sieve of Eratosthenes {#sieve-of-eratosthenes}
One byte for every number up to 100: the multiples are marked with 1, the zeros left are counted.

```esempio
; Counts the prime numbers up to 100 by crossing out the multiples of every prime found. The count ends up in rbx.

; From here on there is reserved memory, which is zero at the start.
section .bss
; One byte for every number from 0 to 100: zero means “not crossed out”.
composite resb 101

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The count of the primes.
    mov rbx, 0
    ; Begins from the number 2.
    mov rcx, 2
; The loop that goes through the numbers.
number:
    ; Checks whether the number has been crossed out.
    cmp byte [composite + rcx], 0
    ; In that case goes to the next one.
    jne next_one
    ; Otherwise it is prime: counts it.
    inc rbx
    ; The first multiple to cross out is the double.
    lea rdx, [rcx + rcx]
; The loop of the multiples.
multiples:
    ; Checks whether it has gone beyond 100.
    cmp rdx, 100
    ; In that case goes to the next number.
    jg next_one
    ; Marks the multiple as crossed out.
    mov byte [composite + rdx], 1
    ; Goes to the next multiple.
    add rdx, rcx
    ; Goes on.
    jmp multiples
; The next number.
next_one:
    ; Increases by 1.
    inc rcx
    ; Checks whether it has gone beyond 100.
    cmp rcx, 100
    ; Goes on until it goes beyond it. At the end rbx is 25.
    jle number

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 25
```

## Fast power {#fast-power}
Squaring doubles the exponent: for 3 to the 13th four passes are enough.

```esempio
; Computes 3 to the 13th power with few multiplications: every bit of the exponent says whether or not to use a square.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The base.
    mov rax, 3
    ; The exponent, 13, is 1101 in base 2.
    mov rcx, 13
    ; The result starts from 1.
    mov rbx, 1
; The beginning of the loop.
cycle:
    ; Looks at the last bit of the exponent.
    test rcx, 1
    ; If it is zero skips the multiplication.
    jz square
    ; If it is 1 multiplies the result by the base.
    imul rbx, rax
; It goes through here in any case.
square:
    ; Squares the base.
    imul rax, rax
    ; Goes to the next bit of the exponent.
    shr rcx, 1
    ; Goes on as long as some are left. At the end rbx is 1594323.
    jnz cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1594323
```

## Integer square root {#integer-square-root}
Newton’s method averages an estimate and the quotient; it stops when the estimate no longer decreases.

```esempio
; Computes the integer part of the square root of 2026 by improving an estimate, with Newton’s method.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number.
    mov rdi, 2026
    ; The first estimate is the number itself.
    mov rbx, rdi
; The beginning of the loop.
cycle:
    ; Puts the number in rax in order to divide it.
    mov rax, rdi
    ; Clears the high part.
    mov rdx, 0
    ; Divides it by the estimate.
    div rbx
    ; Adds the estimate.
    add rax, rbx
    ; Divides by 2: the new estimate is the average of the two.
    shr rax, 1
    ; Compares it with the previous one.
    cmp rax, rbx
    ; If it is not smaller it is done.
    jae finish
    ; Otherwise keeps it.
    mov rbx, rax
    ; Starts again.
    jmp cycle
; The end: rbx is 45.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 45
```

## Checksum {#checksum}
A reduced version of the Fletcher algorithm: the second sum depends on the order of the bytes, so it also reveals swaps.

```esempio
; Computes a checksum of a text: whoever receives it repeats the calculation and notices whether a character has changed.

; From here on there are the data, already written in memory at the start.
section .data
; The text to check.
text db "data"
; Its length.
length equ $ - text

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first sum, that of the characters.
    mov rsi, 0
    ; The second one, which adds up the first as it grows: this way the order counts too.
    mov rdi, 0
    ; The position of the character.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Reads a character.
    movzx rax, byte [text + rcx]
    ; Adds it to the first sum.
    add rsi, rax
    ; Adds the first sum to the second.
    add rdi, rsi
    ; Goes to the next character.
    inc rcx
    ; Checks whether the text is over.
    cmp rcx, length
    ; Goes on as long as there is some.
    jl cycle
    ; Keeps the last 8 bits of the first sum.
    and rsi, 0xFF
    ; And those of the second one.
    and rdi, 0xFF
    ; Shifts the second one by 8 bits to the left.
    shl rdi, 8
    ; Joins them in a single number.
    lea rbx, [rdi + rsi]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 64666
```

## Random numbers {#random-numbers}
A linear generator: it multiplies, adds, keeps 31 bits. The same seed always gives the same sequence, so it is not suitable for secrets.

```esempio
; Generates two rolls of a die with a calculation that looks random but can be repeated exactly.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function updates the seed, in rax, and returns in rdx a number from 1 to 6.
die:
    ; Multiplies the seed by a large number.
    imul rax, rax, 1103515245
    ; Adds a constant.
    add rax, 12345
    ; Keeps 31 bits.
    and rax, 0x7FFFFFFF
    ; Sets the new seed aside.
    push rax
    ; Uses the highest bits, which repeat less.
    shr rax, 16
    ; Clears the high part of the number to divide.
    mov rdx, 0
    ; The divisor is 6.
    mov rcx, 6
    ; The remainder of the division goes from 0 to 5.
    div rcx
    ; Adds 1: from 1 to 6.
    inc rdx
    ; Takes the seed back.
    pop rax
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The initial seed: changing it changes the rolls.
    mov rax, 7
    ; The first roll.
    call die
    ; Keeps it.
    mov rbx, rdx
    ; The second roll.
    call die
    ; Keeps it.
    mov r12, rdx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 5
r12 = 3
```
