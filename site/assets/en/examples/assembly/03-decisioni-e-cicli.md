---
titolo: Decisions and loops
obiettivo: Comparisons, jumps and repetitions.
---

## The larger of two numbers {#the-larger-of-two-numbers}
`cmp` prepares the flags, the jump reads them.

```esempio
; Finds the larger of two numbers. At the end it is in the register rbx. Registers, such as rdi and
; rsi, are the cells where the processor keeps the values it works on.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Puts 12 in the register rdi: mov copies the second value into the first.
    mov rdi, 12
    ; Puts 30 in rsi.
    mov rsi, 30
    ; Assumes that the larger is the first one.
    mov rbx, rdi
    ; cmp compares the two values and remembers the outcome in the flags, small signals of the processor.
    cmp rsi, rbx
    ; jle jumps to “finish” if the first one compared is less than or equal: in that case the assumption was right.
    jle finish
    ; Otherwise the larger is the second one.
    mov rbx, rsi
; A name followed by a colon marks a point of the program that can be jumped to.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 30
```

## Sum from 1 to 100 {#sum-from-1-to-100}
The counter goes down to zero: `dec` updates the flag that `jnz` reads.

```esempio
; Adds the numbers from 100 to 1. The total ends up in rbx.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rbx gathers the sum and starts from zero.
    mov rbx, 0
    ; rcx acts as the counter and starts from 100.
    mov rcx, 100
; The beginning of the loop.
cycle:
    ; Adds the counter to the sum.
    add rbx, rcx
    ; dec takes 1 away from the counter.
    dec rcx
    ; jnz goes back to “cycle” as long as the counter is not zero.
    jnz cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 5050
```

## Even or odd {#even-or-odd}
The last bit of an even number is zero.

```esempio
; Checks whether a number is even. rbx is left with 1 if it is, 0 if it is odd.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to check.
    mov rdi, 2026
    ; Clears the answer.
    mov rbx, 0
    ; test looks at the bits in common: with 1 it checks only the last one, which is off in even numbers.
    test rdi, 1
    ; setz puts 1 in bl, the low part of rbx, if the result was zero.
    setz bl

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
```

## Collatz conjecture {#collatz-conjecture}
An even number is halved, an odd one is tripled and increased by one.

```esempio
; Follows the rule of Collatz: an even number is halved, an odd one is tripled and increased by 1,
; until it reaches 1. The number of steps stays in rbx, the highest value met in r12.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The starting number.
    mov rax, 27
    ; The count of the steps starts from zero.
    mov rbx, 0
    ; The highest value, for now, is the initial one.
    mov r12, rax
; The beginning of the loop.
cycle:
    ; Compares the number with 1.
    cmp rax, 1
    ; je jumps to “finish” if they are equal.
    je finish
    ; Looks at the last bit to know whether the number is even.
    test rax, 1
    ; jz jumps to “even” if that bit is zero.
    jz even
    ; It is odd: lea computes n + n × 2 + 1, that is 3n + 1, all at once.
    lea rax, [rax + rax*2 + 1]
    ; jmp always jumps: it avoids the part for even numbers.
    jmp count
; The even case.
even:
    ; Shifting the bits to the right by one place divides by 2.
    shr rax, 1
; Here the two paths join.
count:
    ; inc adds 1 to the steps.
    inc rbx
    ; Compares the number with the maximum.
    cmp rax, r12
    ; cmova copies the number into the maximum only if it is larger.
    cmova r12, rax
    ; Starts the loop again.
    jmp cycle
; The number has reached 1.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 111
r12 = 9232
```

## Leap year {#leap-year}
Three divisions at most: by 4, by 100, by 400.

```esempio
; Says whether a year is a leap year: divisible by 4, except the centuries that are not divisible by 400. rbx is left with 1 or 0.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The year to check.
    mov rdi, 2024
    ; The answer starts from 0, that is no.
    mov rbx, 0
    ; Copies the year into rax, where div looks for the number to divide.
    mov rax, rdi
    ; Clears rdx, which for div is the high part of the number.
    mov rdx, 0
    ; The first divisor is 4.
    mov rcx, 4
    ; div divides rax by rcx: the quotient goes to rax, the remainder to rdx.
    div rcx
    ; Checks whether the remainder is zero.
    test rdx, rdx
    ; If it is not, the year is not divisible by 4: the answer stays no.
    jnz finish
    ; Puts the year back in rax for the second division.
    mov rax, rdi
    ; Clears the high part.
    mov rdx, 0
    ; The second divisor is 100.
    mov rcx, 100
    ; Divides.
    div rcx
    ; Checks the remainder.
    test rdx, rdx
    ; Divisible by 4 but not by 100: it is a leap year.
    jnz leap
    ; Puts the year back in rax for the third division.
    mov rax, rdi
    ; Clears the high part.
    mov rdx, 0
    ; The third divisor is 400.
    mov rcx, 400
    ; Divides.
    div rcx
    ; Checks the remainder.
    test rdx, rdx
    ; A century not divisible by 400: the answer stays no.
    jnz finish
; Leap years arrive here.
leap:
    ; The answer becomes yes.
    mov rbx, 1
; The end, shared by all the cases.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
```

## Comparing with sign and without {#comparing-with-sign-and-without}
The same bits: −1 with sign is less than 1, without sign it is the largest number.

```esempio
; Compares the same value with 1 in two ways: reading it with sign and without. rbx keeps the outcome
; with sign, r12 the one without.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; With sign these 64 bits are −1; without, they are the largest possible number.
    mov rax, -1
    ; Clears the first answer.
    mov rbx, 0
    ; Clears the second one.
    mov r12, 0
    ; A single comparison prepares the flags for both readings.
    cmp rax, 1
    ; setl means “less” with sign: −1 is less than 1, so it puts 1.
    setl bl
    ; setb means “less” without sign: the huge number is not, so it puts 0.
    setb r12b

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
r12 = 0
```

## Choosing from a table of addresses {#choosing-from-a-table-of-addresses}
The index chooses the address to jump to: it is how a compiler can translate `switch`.

```esempio
; Chooses which part to run by taking an address from a table, as the switch of other languages does.

; From here on there are the data, already written in memory at the start.
section .data
; dq reserves eight bytes for every value: here the addresses of the three points of the program.
cases dq one, two, three

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number of the chosen case, counted from 0.
    mov rcx, 1
    ; Jumps to the address that is in the table. The square brackets read memory; every entry takes 8 bytes.
    jmp [cases + rcx*8]
; Case 0.
one:
    ; Its result.
    mov rbx, 100
    ; Goes to the end.
    jmp finish
; Case 1, the chosen one.
two:
    ; Its result: rbx is 200.
    mov rbx, 200
    ; Goes to the end.
    jmp finish
; Case 2.
three:
    ; Its result.
    mov rbx, 300
; The end, shared by all the cases.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 200
```

## Multiplication table in memory {#multiplication-table-in-memory}
Two loops fill a table of ten rows and ten columns; at the end 7 × 8 is read.

```esempio
; Fills in memory a multiplication table of 10 rows by 10 columns and then reads the product 7 × 8, which ends up in rbx.

; From here on there is reserved memory, which is zero at the start.
section .bss
; resq reserves 100 places of eight bytes.
table resq 100

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rsi is the row, counted from 0.
    mov rsi, 0
; The beginning of the loop over the rows.
rows:
    ; rdi is the column: it starts again from 0 at every row.
    mov rdi, 0
; The beginning of the loop over the columns.
columns:
    ; lea computes row + 1, the first factor.
    lea rax, [rsi + 1]
    ; Computes column + 1, the second factor.
    lea rcx, [rdi + 1]
    ; imul multiplies the two factors; the product stays in rax.
    imul rax, rcx
    ; The position in the table is row × 10…
    imul rdx, rsi, 10
    ; … plus the column.
    add rdx, rdi
    ; Writes the product in that position; every place takes 8 bytes.
    mov [table + rdx*8], rax
    ; Goes to the next column.
    inc rdi
    ; Checks whether the columns are finished.
    cmp rdi, 10
    ; jl goes back as long as they are fewer than 10.
    jl columns
    ; Goes to the next line.
    inc rsi
    ; Checks whether the rows are finished.
    cmp rsi, 10
    ; Goes back as long as they are fewer than 10.
    jl rows
    ; Reads row 6 and column 7, that is 7 × 8.
    mov rbx, [table + (6*10 + 7)*8]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 56
```
