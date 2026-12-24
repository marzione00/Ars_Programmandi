---
titolo: Bits
obiettivo: Masks, shifts, counts and small tricks.
---

## Turning on, turning off, inverting {#turning-on-turning-off-inverting}
OR turns on bit 0, AND with the inverted mask turns off bit 4, XOR inverts bit 1.

```esempio
; Changes a single bit of a number at a time with three operations: turning on, turning off, inverting.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; 0b introduces a number written in base 2.
    mov rbx, 0b11010110
    ; or with 1 turns on the last bit and leaves the others as they are.
    or rbx, 1
    ; Starts again from the same number.
    mov r12, 0b11010110
    ; ~ inverts the mask: and turns off the only bit that is 0 there.
    and r12, ~0b00010000
    ; Starts once more from the same number.
    mov r13, 0b11010110
    ; xor inverts the given bit: here it was on and it goes off.
    xor r13, 0b00000010

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 215
r12 = 198
r13 = 212
```

## Counting the bits that are one {#counting-the-bits-that-are-one}
`n AND (n − 1)` turns off the last bit that is on: the loop makes one pass for every one. `popcnt` does the same in one instruction.

```esempio
; Counts the bits of a number that are on in two ways: with a loop, in rbx, and with a dedicated instruction, in r12.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to examine, with six bits on.
    mov rdi, 0b10110111
    ; The count starts from zero.
    mov rbx, 0
    ; popcnt counts them all at once.
    popcnt r12, rdi
; The beginning of the loop.
cycle:
    ; Checks whether any bit is left.
    test rdi, rdi
    ; If the number is zero it is done.
    jz finish
    ; Computes the number minus 1.
    lea rax, [rdi - 1]
    ; and between the two turns off the rightmost bit that is on.
    and rdi, rax
    ; Counts one bit.
    inc rbx
    ; Starts again.
    jmp cycle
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
rbx = 6
r12 = 6
```

## Extracting the green {#extracting-the-green}
Shift the field to the end and keep eight bits.

```esempio
; A color fits in three bytes: red, green, blue. The program extracts the green, which ends up in rbx.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The color in base 16: 3A is the red, 7F the green, C2 the blue.
    mov rdi, 0x3A7FC2
    ; Makes a copy of it.
    mov rbx, rdi
    ; shr shifts to the right by 8 bits: the blue goes out and the green takes its place.
    shr rbx, 8
    ; and with FF keeps only the last 8 bits.
    and rbx, 0xFF

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 127
```

## Power of two {#power-of-two}
A power of two has a single bit on.

```esempio
; Checks whether a number is a power of 2, that is whether it has a single bit on. rbx is left with 1 if it is.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to check.
    mov rdi, 64
    ; The answer starts from 0.
    mov rbx, 0
    ; Computes the number minus 1: in a power of 2 all the lower bits turn on.
    lea rax, [rdi - 1]
    ; If the two numbers have no bits in common, the result is zero.
    test rdi, rax
    ; setz puts 1 in that case.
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

## Swap with XOR {#swap-with-xor}
Three XORs swap two registers without a third one. It is a curiosity: `xchg` and three `mov` are more readable.

```esempio
; Swaps two registers without using a third register.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first value.
    mov rbx, 5
    ; The second one.
    mov r12, 9
    ; xor turns on the bits that differ: rbx now contains the differences.
    xor rbx, r12
    ; Applying the differences to the second one gives the first, 5.
    xor r12, rbx
    ; Applying them again gives the second, 9.
    xor rbx, r12

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 9
r12 = 5
```

## The highest bit {#the-highest-bit}
`bsr` gives the position of the highest bit that is on: the number of binary digits is that position plus one.

```esempio
; Finds the position of the leftmost bit that is on and how many bits are needed to write the number.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to examine.
    mov rax, 2026
    ; bsr searches from the left: the position, counted from 0, is 10.
    bsr rbx, rax
    ; So 11 bits are needed.
    lea r12, [rbx + 1]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 10
r12 = 11
```

## Multiplying with shifts {#multiplying-with-shifts}
The product comes from adding the first number, shifted, once for every bit of the second one that is on.

```esempio
; Multiplies 123 by 45 using only additions and bit shifts, as in long multiplication with the digits 0 and 1.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first factor.
    mov rdi, 123
    ; The second factor.
    mov rsi, 45
    ; The result starts from zero.
    mov rbx, 0
; The beginning of the loop.
cycle:
    ; Checks whether the second factor is finished.
    test rsi, rsi
    ; In that case the result is ready.
    jz finish
    ; Looks at its last bit.
    test rsi, 1
    ; If it is 0 there is nothing to add.
    jz forward
    ; If it is 1 adds the first factor.
    add rbx, rdi
; Prepares the next pass.
forward:
    ; shl shifts to the left: it doubles the first factor.
    shl rdi, 1
    ; shr shifts to the right: it goes to the next bit of the second one.
    shr rsi, 1
    ; Starts again.
    jmp cycle
; The end: rbx is 5535.
finish:

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 5535
```

## An adder made of logic gates {#an-adder-made-of-logic-gates}
XOR gives the sum without carries, AND the carries, to be shifted by one place: repeat until none are left.

```esempio
; Adds 77 and 55 without using add, with the same operations as the circuits of the processor.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number.
    mov rbx, 77
    ; The second one.
    mov rcx, 55
; The beginning of the loop.
cycle:
    ; Copies the first number.
    mov rax, rbx
    ; and finds the positions where both bits are on: a carry is born there.
    and rax, rcx
    ; xor adds the bits without counting the carries.
    xor rbx, rcx
    ; The carries count one position further to the left, so double.
    lea rcx, [rax*2]
    ; Checks whether there are still carries.
    test rcx, rcx
    ; If there are, it adds them in the next pass. At the end rbx is 132.
    jnz cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 132
```
