---
titolo: Registers and instructions
obiettivo: Running a program one instruction at a time and reading the registers.
---
The processor executes elementary instructions: it copies a value, adds two numbers, goes to another instruction. Assembly represents them with a short name followed by the operands. The values it works on are in the registers, sixteen 64-bit cells inside the processor.

```esempio
; Two calculations with the registers, the cells where the processor keeps the numbers it works on.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Puts 7 in the register rax.
    mov rax, 7
    ; Puts 5 in the register rbx.
    mov rbx, 5
    ; Adds the value of rbx to rax: rax becomes 12.
    add rax, rbx
    ; Takes 2 away from rbx: rbx becomes 3.
    sub rbx, 2

    ; Keeps the result in r12, because rax will be needed to end the program.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 12
rbx = 3
```

Press **Slow motion** to follow the program in a drawing: the instruction arrives from RAM, the control unit recognizes it, the arithmetic unit (ALU) computes, the result enters a register. **Step** executes one instruction and stops, **Back** undoes it. The highlighted line is the next one to be executed. After **Run** the time bar, in the **Step by step** tab, takes you back to any instruction.

## How to read an instruction

`add rax, rbx` has two operands. The first is the destination: it receives the result and, in this case, also provides one of the two values. The second is the source and stays unchanged. A number written directly is called an immediate value. Everything that follows the semicolon is a comment.

A program does not end by itself: it has to ask the operating system with service 60. Without this request the processor would go on beyond the last instruction.

## One register, four names

Each register can be used whole or in part.

| 64 bits | 32 bits | 16 bits | 8 bits |
|---|---|---|---|
| `rax` | `eax` | `ax` | `al` |
| `rbx` | `ebx` | `bx` | `bl` |
| `rdi` | `edi` | `di` | `dil` |
| `r8` | `r8d` | `r8w` | `r8b` |

Writing in the low 32 bits clears the high half of the register, writing in 8 or 16 bits leaves the rest unchanged.

```esempio
; Shows what changes when only a part of a register is written.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number −1 has all 64 bits at 1.
    mov rbx, -1
    ; bl is the name of the 8 lowest bits of rbx: the other 56 stay as they were.
    mov bl, 0
    ; The same initial value in rcx.
    mov rcx, -1
    ; ecx is the low half of rcx. Writing in a 32-bit part also clears the high half: it is a rule of the processor.
    mov ecx, 0

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = -256
```

At the end the register `rcx` contains a value that the program did not assign to it: the instruction `syscall` uses it to keep the return address. For this reason important values are kept in registers such as `rbx` and `r12`.

## Esercizio: An expression {#espressione}
Compute in `rbx` the value of `40 + 25 - 13`, using `mov`, `add` and `sub`, then end the program with code 0.

```inizio
section .text
global _start

_start:
    mov rbx, 40

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .text
global _start

_start:
    mov rbx, 40
    add rbx, 25
    sub rbx, 13

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .text
global _start

_start:
    mov rbx, 40
    add rbx, 25
    mov rcx, 13
    sub rcx, rbx

    mov rax, 60
    mov rdi, 0
    syscall
```
```prova atteso-rbx=52 codice=0
```
```regola richiede="\badd\b"
For the addition use add.
```
```regola vieta="\b52\b"
The result must be computed by the instructions.
```
```regola richiede="\bsub\b"
For the subtraction use sub.
```
```suggerimento
The destination is always the first operand: `sub rbx, 13` takes 13 away from `rbx`.
```

## Esercizio: Swapping two registers {#scambio}
Write the function `swap`, which swaps the contents of `rdi` and `rsi` using a third register. The function ends with `ret`. Do not use `xchg`.

```inizio
section .text
global _start

swap:
    ret

_start:
    mov rdi, 3
    mov rsi, 8
    call swap

    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

swap:
    mov rax, rdi
    mov rdi, rsi
    mov rsi, rax
    ret

_start:
    mov rdi, 3
    mov rsi, 8
    call swap

    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

swap:
    mov rdi, rsi
    mov rsi, rdi
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=swap rdi=3 rsi=8 atteso-rdi=8 atteso-rsi=3
```
```prova chiama=swap rdi=-1 rsi=1000000000000 atteso-rdi=1000000000000 atteso-rsi=-1
```
```regola vieta="\bxchg\b"
The exercise asks you to use only mov.
```
```suggerimento
After `mov rdi, rsi` the old value of `rdi` is lost: it has to be kept first in another register, for example `rax`.
```
