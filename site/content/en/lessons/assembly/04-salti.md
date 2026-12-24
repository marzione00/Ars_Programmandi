---
titolo: Comparisons and jumps
obiettivo: Building a decision with cmp and conditional jumps.
---
The processor executes the instructions in the order in which they are written, until a jump points to another place. `jmp` always jumps; a conditional jump reads the flags and jumps only if the condition is true. `cmp a, b` prepares the flags by computing `a - b` without keeping the result.

```esempio
; Finds the larger of two numbers with a jump.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number.
    mov rdi, 12
    ; The second number.
    mov rsi, 30
    ; For now the first one is assumed to be the larger.
    mov rbx, rdi
    ; Compares the second one with the chosen one: cmp sets the flags.
    cmp rsi, rbx
    ; jle jumps if the second one is not larger: there is nothing else to do.
    jle finish
    ; Otherwise the larger is the second one.
    mov rbx, rsi
; A label: the name of this point of the program.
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

The pair `cmp` and jump is read like a sentence: “compare `rsi` with `rbx`, jump if it is less than or equal”.

| Condition | With sign | Without sign |
|---|---|---|
| equal, different | `je`, `jne` | `je`, `jne` |
| less | `jl` | `jb` |
| less than or equal | `jle` | `jbe` |
| greater | `jg` | `ja` |
| greater than or equal | `jge` | `jae` |

The distinction is necessary because the same bits can represent different numbers: the value with all its bits at one is -1 if read with sign, the largest possible if read without sign.

## Two alternatives

The structure “if… otherwise” requires two jumps: a conditional one, which leads to the second case, and an unconditional one, which at the end of the first case avoids running the second one too.

```esempio
; Says whether a number is odd by looking at its last bit.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to examine.
    mov rdi, 17
    ; test computes rdi AND 1, that is the last bit, and sets the flags without changing rdi.
    test rdi, 1
    ; jz jumps if the result is zero: the number is even.
    jz even
    ; It arrives here if the number is odd.
    mov rbx, 1
    ; Jumps past the other case.
    jmp finish
; The case of the even number.
even:
    ; The answer is 0.
    mov rbx, 0
; Here the two cases join.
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

`test a, b` prepares the flags like `cmp`, but starting from the AND operation. The form `test rax, rax` is the usual way of checking whether a register is zero.

## Conditional copy

`cmov` copies a value only if the condition is true, without jumping. The first example becomes shorter:

```esempio
; Finds the larger of two numbers without jumps.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number.
    mov rdi, 12
    ; The second number.
    mov rsi, 30
    ; It starts from the first.
    mov rbx, rdi
    ; Compares the second one with the chosen one.
    cmp rsi, rbx
    ; cmovg copies only if the second one is larger.
    cmovg rbx, rsi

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

## Esercizio: Absolute value {#assoluto}
Write the function `abs_value`, which receives a signed number in `rdi` and returns its absolute value in `rax`.

```inizio
section .text
global _start

abs_value:
    mov rax, rdi
    ret

_start:
    mov rdi, -9
    call abs_value

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

abs_value:
    mov rax, rdi
    cmp rax, 0
    jge .done
    neg rax
.done:
    ret

_start:
    mov rdi, -9
    call abs_value

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

abs_value:
    mov rax, rdi
    neg rax
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

abs_value:
    mov rax, rdi
    cmp rax, 0
    jae .done
    neg rax
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=abs_value rdi=-9 atteso-rax=9
```
```prova chiama=abs_value rdi=14 atteso-rax=14
```
```prova chiama=abs_value rdi=0 atteso-rax=0
```
```prova nome="A number that does not fit in 32 bits" chiama=abs_value rdi=-5000000000 atteso-rax=5000000000
```
```suggerimento
If the number is greater than or equal to zero jump over the instruction `neg`.
```
```suggerimento
For signed numbers the jump is `jge`; `jae` reads the same bits as an unsigned number.
```

## Esercizio: Limiting a value {#limita}
Write the function `clamp`, which receives a value in `rdi`, a minimum in `rsi` and a maximum in `rdx`. It returns the value in `rax`, replaced by the minimum if it is smaller and by the maximum if it is larger.

```inizio
section .text
global _start

clamp:
    mov rax, rdi
    ret

_start:
    mov rdi, 150
    mov rsi, 0
    mov rdx, 100
    call clamp

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

clamp:
    mov rax, rdi
    cmp rax, rsi
    jge .check_largest
    mov rax, rsi
.check_largest:
    cmp rax, rdx
    jle .done
    mov rax, rdx
.done:
    ret

_start:
    mov rdi, 150
    mov rsi, 0
    mov rdx, 100
    call clamp

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

clamp:
    mov rax, rdi
    cmp rax, rsi
    cmovg rax, rsi
    cmp rax, rdx
    cmovl rax, rdx
    ret

_start:
    mov rax, 60
    syscall
```
```prova nome="The value goes beyond the maximum" chiama=clamp rdi=150 rsi=0 rdx=100 atteso-rax=100
```
```prova nome="The value is below the minimum" chiama=clamp rdi=-7 rsi=0 rdx=100 atteso-rax=0
```
```prova nome="The value is in the interval" chiama=clamp rdi=42 rsi=0 rdx=100 atteso-rax=42
```
```prova nome="The minimum is different from zero" chiama=clamp rdi=5 rsi=10 rdx=20 atteso-rax=10
```
```prova nome="An interval of negative numbers" chiama=clamp rdi=-50 rsi=-100 rdx=-60 atteso-rax=-60
```
```suggerimento
There are two decisions one after the other: first the comparison with the minimum, then the one with the maximum.
```
