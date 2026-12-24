---
titolo: Arithmetic and flags
obiettivo: Multiplying, dividing and understanding what the flags record.
---
Besides addition and subtraction, the processor provides multiplication, division and some operations on a single operand.

```esempio
; Multiplies, adds one and changes sign.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number.
    mov rbx, 6
    ; Multiplies it by 7: 42.
    imul rbx, 7
    ; inc adds 1: 43.
    inc rbx
    ; Copies the result.
    mov r12, rbx
    ; neg changes sign: −43.
    neg r12

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 43
r12 = -43
```

## Division

`idiv` uses fixed registers. The dividend takes the pair `rdx:rax`, 128 bits in all; the quotient ends up in `rax`, the remainder in `rdx`. Before dividing, the sign of `rax` has to be extended into `rdx` with `cqo`.

```esempio
; Turns 137 minutes into hours and minutes with a division.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to divide always goes in rax.
    mov rax, 137
    ; Fills rdx with the sign of rax: the division uses the two registers together.
    cqo
    ; The divisor.
    mov rcx, 60
    ; Divides: the quotient goes to rax, the remainder to rdx.
    idiv rcx
    ; The quotient: 2 hours.
    mov rbx, rax
    ; The remainder: 17 minutes.
    mov r12, rdx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2
r12 = 17
```

If `rdx` contains a value left from a previous calculation, the dividend turns out to be huge and the division fails. For unsigned numbers clear `rdx` and use `div`.

```esempio errore="quotient"
; Shows a frequent error: dividing without having prepared rdx.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; A value left from before.
    mov rdx, 5
    ; The number that was meant to be divided.
    mov rax, 137
    ; The divisor.
    mov rcx, 2
    ; The number divided is really 5 · 2^64 + 137: the quotient does not fit in rax and the processor stops the program.
    idiv rcx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; Asks the system to carry it out: here the program ends.
    syscall
```

## The flags

After every arithmetic operation the processor records some properties of the result in single bits, the flags.

| Flag | It is 1 when |
|---|---|
| `ZF` | the result is zero |
| `SF` | the result, read with sign, is negative |
| `CF` | the operation between unsigned numbers produced a carry or a borrow |
| `OF` | the result of a signed operation does not fit in the register |

The example adds 1 to the maximum signed value of 8 bits. Run it one step at a time and watch the flags after `add`: `OF` and `SF` become 1, because 127 + 1 cannot be represented and the result is read as -128.

```esempio
; Goes beyond the limit of an 8-bit number and finds out with a flag.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; 127 is the largest signed number in 8 bits.
    mov bl, 127
    ; Adds 1: the result becomes −128 and the processor turns on OF, the overflow flag.
    add bl, 1
    ; Copies the flag into r12b: 1 means that the limit was exceeded.
    seto r12b
    ; Extends the result to 64 bits keeping its sign.
    movsx rbx, bl

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = -128
r12 = 1
```

Flags make it possible to take decisions, the subject of the next lesson.

## Esercizio: Polynomial {#polinomio}
Write the function `polynomial`, which receives `x` in `rdi` and returns in `rax` the value of $3x^2 - 5x + 2$.

```inizio
section .text
global _start

polynomial:
    mov rax, rdi
    ret

_start:
    mov rdi, 4
    call polynomial

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

polynomial:
    mov rax, rdi
    imul rax, rdi
    imul rax, 3
    imul rcx, rdi, 5
    sub rax, rcx
    add rax, 2
    ret

_start:
    mov rdi, 4
    call polynomial

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

polynomial:
    mov rax, rdi
    imul rax, 3
    imul rax, rax
    imul rcx, rdi, 5
    sub rax, rcx
    add rax, 2
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=polynomial rdi=4 atteso-rax=30
```
```prova chiama=polynomial rdi=0 atteso-rax=2
```
```prova chiama=polynomial rdi=-2 atteso-rax=24
```
```suggerimento
First compute $x^2$ in `rax`, multiply it by 3, then compute $5x$ in another register.
```
```suggerimento
`imul rcx, rdi, 5` writes in `rcx` the product of `rdi` times 5.
```

## Esercizio: Integer average {#media}
Write the function `average`, which receives three signed numbers in `rdi`, `rsi` and `rdx` and returns in `rax` their average without the decimals, as `idiv` computes it: the average of -10, -1 and 0 is -3.

```inizio
section .text
global _start

average:
    ret

_start:
    mov rdi, 10
    mov rsi, 20
    mov rdx, 33
    call average

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

average:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    cqo
    mov rcx, 3
    idiv rcx
    ret

_start:
    mov rdi, 10
    mov rsi, 20
    mov rdx, 33
    call average

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

average:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    mov rdx, 0
    mov rcx, 3
    div rcx
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

average:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    mov rcx, 3
    idiv rcx
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=average rdi=10 rsi=20 rdx=33 atteso-rax=21
```
```prova nome="A negative sum" chiama=average rdi=-10 rsi=-20 rdx=0 atteso-rax=-10
```
```prova nome="The division has a remainder" chiama=average rdi=-10 rsi=-1 rdx=0 atteso-rax=-3
```
```suggerimento
`rdx` contains the third number: add it before preparing the division.
```
```suggerimento
With negative numbers `cqo` is needed before `idiv`.
```
