---
titolo: Bits and masks
obiettivo: Isolating, setting and shifting single bits.
---
Logical operations work on every pair of bits independently. Combined with a value chosen on purpose, called a mask, they make it possible to act on a part of the register.

| Instruction | Effect | Typical use |
|---|---|---|
| `and` | 1 if both bits are 1 | keeping the bits of the mask and clearing the others |
| `or` | 1 if at least one bit is 1 | setting the bits of the mask to 1 |
| `xor` | 1 if the bits are different | inverting the bits of the mask |
| `not` | inverts every bit | |

```esempio
; Turns off, turns on and inverts single bits.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; A number written in base two.
    mov rbx, 0b11010110
    ; and keeps the bits where the second number has 1: the four lowest are left.
    and rbx, 0b00001111
    ; The same initial number.
    mov r12, 0b11010110
    ; or turns on the bits where the second number has 1: here the last one.
    or r12, 0b00000001
    ; The same number once more.
    mov r13, 0b11010110
    ; xor inverts the bits where the second number has 1: all eight.
    xor r13, 0b11111111

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0b0110
r12 = 0b11010111
r13 = 0b00101001
```

`xor eax, eax` clears the whole of `rax`, because writing the low half clears the high one. It is the form most used in real programs: it takes fewer bytes than `mov rax, 0`.

## Shifting the bits

`shl` shifts the bits to the left and fills with zeros: every position is equivalent to a multiplication by 2. `shr` shifts them to the right and divides an unsigned number by 2; `sar` keeps the sign.

```esempio
; Multiplies and divides by powers of two by shifting the bits.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The starting number.
    mov rbx, 5
    ; Three places to the left: 5 × 8 = 40.
    shl rbx, 3
    ; Another number.
    mov r12, 200
    ; Two places to the right: 200 / 4 = 50.
    shr r12, 2
    ; A negative number.
    mov r13, -40
    ; sar keeps the sign: −40 / 8 = −5.
    sar r13, 3

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 40
r12 = 50
r13 = -5
```

When the number of positions is not known in advance it must be in `cl`: `shl rax, cl`.

## Bit fields

A color can take three bytes: red, green and blue. To extract the green, shift the bits by eight positions and keep the eight low ones.

```esempio
; Extracts the green from a color written in a single number.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Three components of 8 bits: red 3A, green 7F, blue C2.
    mov rdi, 0x3A7FC2
    ; Copies the color.
    mov rbx, rdi
    ; Shifts the green into the eight lowest bits.
    shr rbx, 8
    ; Turns off all the other bits: 7F is left.
    and rbx, 0xFF

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0x7F
```

## Esercizio: Counting the bits {#conta}
Write the function `count`, which receives a value in `rdi` and returns in `rax` how many of its 64 bits are 1. Do not use `popcnt`.

```inizio
section .text
global _start

count:
    mov rax, 0
    ret

_start:
    mov rdi, 0b10110
    call count

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

count:
    mov rax, 0
.loop:
    test rdi, rdi
    jz .done
    mov rcx, rdi
    and rcx, 1              ; least significant bit
    add rax, rcx
    shr rdi, 1
    jmp .loop
.done:
    ret

_start:
    mov rdi, 0b10110
    call count

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

count:
    mov rax, 0
    mov rdx, 32
.loop:
    mov rcx, rdi
    and rcx, 1
    add rax, rcx
    shr rdi, 1
    dec rdx
    jnz .loop
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=count rdi=0b10110 atteso-rax=3
```
```prova chiama=count rdi=0 atteso-rax=0
```
```prova nome="All the bits at 1" chiama=count rdi=-1 atteso-rax=64
```
```prova nome="The register rbx must come back as it was" chiama=count rdi=0x8000000000000001 rbx=777 atteso-rax=2 atteso-rbx=777
```
```regola vieta="\bpopcnt\b"
Write the count with a loop, without popcnt.
```
```suggerimento
At every pass add the lowest bit, obtained with `and`, and shift the value by one position to the right.
```
```suggerimento
With `shr` zeros come in from the left, so the value becomes zero in 64 passes at most. With `sar` a negative number would never become zero.
```

## Esercizio: Power of two {#potenza}
Write the function `power2`, which returns 1 in `rax` if the value in `rdi`, without sign, is a power of 2, otherwise 0. A number greater than zero is a power of 2 when it has a single bit at 1, and in this case `n AND (n - 1)` is 0.

```inizio
section .text
global _start

power2:
    mov rax, 0
    ret

_start:
    mov rdi, 64
    call power2

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

power2:
    mov rax, 0
    test rdi, rdi
    jz .done
    lea rcx, [rdi - 1]
    test rdi, rcx
    jnz .done
    mov rax, 1
.done:
    ret

_start:
    mov rdi, 64
    call power2

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

power2:
    mov rax, 0
    lea rcx, [rdi - 1]
    test rdi, rcx
    jnz .done
    mov rax, 1
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=power2 rdi=64 atteso-rax=1
```
```prova chiama=power2 rdi=96 atteso-rax=0
```
```prova chiama=power2 rdi=1 atteso-rax=1
```
```prova nome="Zero is not a power of 2" chiama=power2 rdi=0 atteso-rax=0
```
```prova nome="The largest power" chiama=power2 rdi=0x8000000000000000 atteso-rax=1
```
```prova nome="Two distant bits" chiama=power2 rdi=0x8000000000000001 rbx=777 atteso-rax=0 atteso-rbx=777
```
```suggerimento
Deal with the case of zero separately, then use `test` between the number and the number minus one.
```
