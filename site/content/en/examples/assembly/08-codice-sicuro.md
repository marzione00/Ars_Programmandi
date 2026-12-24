---
titolo: Secure code
obiettivo: Checking indexes, sizes and the answers of the operating system.
---

## An index to check {#an-index-to-check}
A single comparison without sign excludes both the indexes that are too large and the negative ones, which become huge when read this way.

```esempio
; Reads an element of an array only if the requested position exists. rbx keeps the value, or −1 if it was refused.

; From here on there are the data, already written in memory at the start.
section .data
; Four values.
v dq 10, 20, 30, 40
; How many there are.
how_many equ ($ - v) / 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The position received from outside: it is wrong.
    mov rcx, -1
    ; Prepares the answer in case of refusal.
    mov rbx, -1
    ; Compares the position with the number of elements.
    cmp rcx, how_many
    ; jae compares without sign: −1 becomes a huge number, so it is refused too.
    jae finish
    ; The position is valid: reads the element.
    mov rbx, [v + rcx*8]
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
rbx = -1
```

## Reading at most the space available {#reading-at-most-the-space-available}
The size of the reserved space is also the limit passed to the operating system: the extra bytes stay waiting.

```esempio
; Reads a name into a space of 8 bytes without ever going beyond it.

; From here on there is reserved memory, which is zero at the start.
section .bss
; The reserved space.
name resb 8
; Its size, computed by the assembler.
space equ $ - name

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
    ; Where to put the characters.
    mov rsi, name
    ; The maximum number of bytes is exactly the size of the space.
    mov rdx, space
    ; Passes the request.
    syscall
    ; rax says how many bytes have arrived: it will write the same number.
    mov rdx, rax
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
Massimiliano
```
```uscita
Massimil
```

## The answer of the operating system {#the-answer-of-the-operating-system}
A negative number in `rax` is an error: here descriptor 7 is not open. Ignoring it means believing that the text was written.

```esempio
; Checks the answer of the operating system after a wrong request. The error code stays in rbx.

; From here on there are the data, already written in memory at the start.
section .data
; A text to write.
text db "hello"

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 1: writing.
    mov rax, 1
    ; Descriptor 7 has not been opened: the request will fail.
    mov rdi, 7
    ; The address of the text.
    mov rsi, text
    ; Four bytes.
    mov rdx, 4
    ; Passes the request.
    syscall
    ; Assumes that it went well.
    mov rbx, 0
    ; Looks at the sign of the answer.
    test rax, rax
    ; jns jumps if it is not negative.
    jns finish
    ; A negative number is an error: here −9, that is descriptor not open.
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
rbx = -9
```

## Addition with a check {#addition-with-a-check}
`jo` jumps if the signed result does not fit in the register: the program can react instead of going on with a wrong number.

```esempio
; Adds 1 to the largest possible number and notices that the result is not valid.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The largest signed integer of 64 bits.
    mov rax, 0x7FFFFFFFFFFFFFFF
    ; The answer starts from zero.
    mov rbx, 0
    ; The sum goes beyond the limit: the processor turns on the flag OF.
    add rax, 1
    ; jo jumps when that flag is on.
    jo too_big
    ; If the sum were valid it would keep it.
    mov rbx, rax
    ; And it would go to the end.
    jmp finish
; It arrives here when the number is too large.
too_big:
    ; Reports the error with −1.
    mov rbx, -1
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
rbx = -1
```

## Dividing only when possible {#dividing-only-when-possible}
The divisor is checked first: `div` with zero stops the program.

```esempio
; Divides only if the divisor is different from zero: a division by zero would stop the program.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to divide.
    mov rax, 100
    ; The divisor: it is zero.
    mov rcx, 0
    ; The answer in case of refusal.
    mov rbx, 0
    ; Checks the divisor.
    test rcx, rcx
    ; If it is zero skips the division.
    jz finish
    ; Clears the high part of the number.
    mov rdx, 0
    ; Divides.
    div rcx
    ; Keeps the quotient.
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
rbx = 0
```

## Erasing a secret {#erasing-a-secret}
After use the memory that contained the key is cleared: what is no longer there cannot be read.

```esempio
; Erases a secret key from memory as soon as it is no longer needed, so nobody can find it.

; From here on there are the data, already written in memory at the start.
section .data
; The key: two values of eight bytes.
key dq 0x1122334455667788, 0x99AABBCCDDEEFF00

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rdi contains the address to begin from.
    mov rdi, key
    ; rcx says how many eight-byte values to write.
    mov rcx, 2
    ; rax contains what is written: zero.
    mov rax, 0
    ; stosq writes eight bytes and moves forward; rep repeats it until rcx reaches zero.
    rep stosq
    ; Reads the first part again.
    mov rbx, [key]
    ; Joins the second one to it: the result is zero only if both are.
    or rbx, [key + 8]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0
```

## Constant-time comparison {#constant-time-comparison}
All the bytes are always examined, even after a difference: the number of instructions does not reveal how many were right.

```esempio vista="lavoro"
; Compares two codes always looking at them in full, so the time taken does not reveal where they differ.

; From here on there are the data, already written in memory at the start.
section .data
; The right code.
right db "a1b2c3d4"
; The one received, wrong in the second half.
attempt db "a1b2XXXX"

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; It will gather all the differences.
    mov rax, 0
    ; The position of the character.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Reads a character of the right code.
    mov dl, [right + rcx]
    ; xor with the one received gives zero if they are equal.
    xor dl, [attempt + rcx]
    ; or accumulates the difference.
    or al, dl
    ; Goes to the next character.
    inc rcx
    ; Checks whether there are eight.
    cmp rcx, 8
    ; Goes on in any case to the end.
    jl cycle
    ; The answer starts from 0.
    mov rbx, 0
    ; Checks whether there were any differences.
    test al, al
    ; setz puts 1 if there was none. Here 0 stays.
    setz bl

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0
```

## The number of the process {#the-number-of-the-process}
`getpid` is one of the simplest services: no arguments, a number in answer. The Operating system view shows the passage to the kernel.

```esempio vista="sistema"
; Asks the operating system for the number of the process, that is of the running program.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 39: giving the number of the process.
    mov rax, 39
    ; Passes the request.
    syscall
    ; The answer arrives in rax: keeps it.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1000
```
