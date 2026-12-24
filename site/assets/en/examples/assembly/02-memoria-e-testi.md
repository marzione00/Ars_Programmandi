---
titolo: Memory and texts
obiettivo: Reading and writing data, going through arrays and strings.
---

## Reading, computing, writing {#reading-computing-writing}
The calculation can happen directly in memory.

```esempio
; Takes the discount away from a price that is in memory. The result ends up in rbx too.

; From here on there are the data, already written in memory at the start.
section .data
; dq reserves eight bytes in memory, calls them price and puts 42 in them.
price dq 42
; Does the same for the discount.
discount dq 7

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The square brackets read memory: it copies the discount into the register rax.
    mov rax, [discount]
    ; sub subtracts rax directly from the value in memory.
    sub [price], rax
    ; Reads the price again, now 35.
    mov rbx, [price]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 35
```

## Elements of an array {#elements-of-an-array}
The index is multiplied by the size of the element, here eight bytes.

```esempio
; Reads an element of an array, replaces it and reads it again.

; From here on there are the data, already written in memory at the start.
section .data
; Four values of eight bytes, one after the other in memory.
v dq 10, 20, 30, 40

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The position of the element, counted from 0.
    mov rcx, 2
    ; The address is that of v plus the position times 8 bytes: it reads 30.
    mov rbx, [v + rcx*8]
    ; Writes 99 in the same place. qword says that the value takes eight bytes.
    mov qword [v + rcx*8], 99
    ; Reads it again by writing the distance in bytes: 2 × 8 is 16.
    mov r12, [v + 16]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 30
r12 = 99
```

## Length of a text {#length-of-a-text}
Move forward until the zero byte that closes the text.

```esempio
; Counts the characters of a text that ends with a byte equal to zero. The count ends up in rbx.

; From here on there are the data, already written in memory at the start.
section .data
; db reserves a byte for every character; the final zero marks the end.
text db "Ars Programmandi", 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rbx is both the count and the position of the character to look at.
    mov rbx, 0
; The beginning of the loop.
cycle:
    ; Compares the byte in that position with zero. byte says how large the value is.
    cmp byte [text + rbx], 0
    ; If it is zero the text is over.
    je finish
    ; Goes to the next character.
    inc rbx
    ; Starts again.
    jmp cycle
; The end of the text.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 16
```

## Counting the vowels {#counting-the-vowels}
For every character a second text, which contains the vowels, is searched.

```esempio
; Counts the vowels of a sentence by comparing every character with a list. The count ends up in rbx.

; From here on there are the data, already written in memory at the start.
section .data
; The sentence, closed by a zero.
text db "The library opens at nine", 0
; The list of the vowels, closed by a zero.
vowels db "aeiouAEIOU", 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The count starts from zero.
    mov rbx, 0
    ; rsi contains the address of the first character.
    mov rsi, text
; The loop that goes through the characters of the sentence.
character:
    ; Reads a character; al is the low part of rax, one byte in size.
    mov al, [rsi]
    ; Moves to the next character.
    inc rsi
    ; Checks whether it is the final zero.
    test al, al
    ; In that case it is done.
    jz finish
    ; rdi goes back to the beginning of the list of the vowels.
    mov rdi, vowels
; The loop that goes through the vowels.
compare:
    ; Reads a vowel.
    mov cl, [rdi]
    ; Moves to the next one.
    inc rdi
    ; Checks whether the list is over.
    test cl, cl
    ; No match: goes to another character.
    jz character
    ; Compares the character with the vowel.
    cmp al, cl
    ; jne jumps if they are different: tries the next vowel.
    jne compare
    ; They are equal: counts a vowel.
    inc rbx
    ; Goes to another character.
    jmp character
; The end of the sentence.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 8
```

## Reversing a text {#reversing-a-text}
Two addresses start from the ends and approach each other, swapping the characters.

```esempio
; Reverses a word by swapping the first character with the last, the second with the one before the last, and writes it on the screen.

; From here on there are the data, already written in memory at the start.
section .data
; The word to reverse.
text db "lesson"
; $ is the point where the assembler is: minus the beginning it gives the length. equ gives it a name.
length equ $ - text
; The character 10 starts a new line.
newline db 10

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rsi points to the first character.
    mov rsi, text
    ; rdi points to the last one.
    lea rdi, [text + length - 1]
; The beginning of the loop.
cycle:
    ; Compares the two addresses.
    cmp rsi, rdi
    ; jae jumps when they have met: the swapping is over.
    jae write
    ; Reads the character on the left.
    mov al, [rsi]
    ; Reads the one on the right.
    mov cl, [rdi]
    ; Writes the right one on the left.
    mov [rsi], cl
    ; Writes the left one on the right.
    mov [rdi], al
    ; The left address moves forward.
    inc rsi
    ; The right one moves back.
    dec rdi
    ; Starts again.
    jmp cycle
; The writing begins here.
write:
    ; Prepares system request number 1: writing.
    mov rax, 1
    ; Where to write: 1 is the screen.
    mov rdi, 1
    ; The address of the text.
    mov rsi, text
    ; How many bytes to write: the word and the new line.
    mov rdx, length + 1
    ; syscall passes the request to the operating system.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
nossel
```

## Copying a block {#copying-a-block}
`rep movsb` copies `rcx` bytes from `rsi` to `rdi` with a single instruction.

```esempio
; Copies 32 bytes from one area of memory to another with a single instruction that repeats itself.

; From here on there are the data, already written in memory at the start.
section .data
; Four values of eight bytes: 32 bytes in all.
source dq 1, 2, 3, 4
; From here on there is reserved memory, which is zero at the start.
section .bss
; The space to copy them into.
target resq 4

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rsi contains the source address.
    mov rsi, source
    ; rdi contains the destination address.
    mov rdi, target
    ; rcx contains how many bytes to copy.
    mov rcx, 32
    ; movsb copies a byte and moves forward; rep repeats it until rcx reaches zero.
    rep movsb
    ; Reads the last value copied, the 4.
    mov rbx, [target + 24]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 4
```

## The order of the bytes {#the-order-of-the-bytes}
The least significant byte takes the lowest address.

```esempio
; Shows in which order the four bytes of a number are in memory.

; From here on there are the data, already written in memory at the start.
section .data
; dd reserves four bytes. In base 16 every pair of digits is a byte: 11, 22, 33, 44.
n dd 0x11223344

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; movzx reads a byte and fills the rest with zeros: the first one in memory is 44, the least important.
    movzx rbx, byte [n]
    ; The last one is 11, the most important.
    movzx r12, byte [n + 3]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 68
r12 = 17
```

## A two-dimensional table {#a-two-dimensional-table}
The position is row × number of columns + column.

```esempio
; Reads an element of a table with two rows and three columns, kept in memory one row after the other.

; From here on there are the data, already written in memory at the start.
section .data
; The first row.
table dq 1, 2, 3
        ; The second one, right after the first.
        dq 4, 5, 6
; Names the number of columns.
columns equ 3

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The row being looked for, counted from 0.
    mov rax, 1
    ; Row times number of columns: how many elements come before this row.
    imul rax, columns
    ; Plus the column, counted from 0 too.
    add rax, 2
    ; Reads the element, which is 6.
    mov rbx, [table + rax*8]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 6
```
