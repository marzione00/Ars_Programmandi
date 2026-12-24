---
titolo: Data and memory
obiettivo: Declaring data, reading and writing them with square brackets.
---
There are few registers, so the data of a program are in memory. The section `.data` contains the initial values, the section `.bss` reserves space that is initially zero. A label gives a name to the address of the data that follow it.

```esempio
; Reads two values from memory, computes the difference and writes it in memory.

; From here on there are the data, already written in memory at the start.
section .data
    ; dq reserves eight bytes that contain 42; price is the name of their address.
    price dq 42
    ; Another eight bytes, which contain 7.
    discount dq 7

; From here on there is reserved memory, which is zero at the start.
section .bss
    ; resq 1 reserves the space for one value of eight bytes.
    final resq 1

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The square brackets mean “the content of”: it reads 42.
    mov rax, [price]
    ; Takes away the content of discount.
    sub rax, [discount]
    ; Writes the result in memory.
    mov [final], rax

    ; Reads it again, as a check.
    mov rbx, [final]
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

Square brackets distinguish the content from the address: `mov rax, [price]` copies the value 42, `mov rax, price` copies the address where that value is.

| Declaration | Size of each value | Reserved space |
|---|---|---|
| `db` | 1 byte | `resb` |
| `dw` | 2 bytes | `resw` |
| `dd` | 4 bytes | `resd` |
| `dq` | 8 bytes | `resq` |

## Computed addresses

Inside the brackets there can be a sum: a base register, an index multiplied by 1, 2, 4 or 8, and a constant.

```esempio
; Reaches the elements of an array by computing their address.

; From here on there are the data, already written in memory at the start.
section .data
    ; Four consecutive values, of eight bytes each.
    v dq 10, 20, 30, 40

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The second element begins eight bytes after the first.
    mov rbx, [v + 8]
    ; The index of the wanted element, counting from 0.
    mov rcx, 3
    ; The processor computes the address: beginning plus index times 8.
    mov r12, [v + rcx*8]
    ; lea does only the calculation, without reading memory: 3 + 3 × 4.
    lea r13, [rcx + rcx*4]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 20
r12 = 40
r13 = 15
```

`lea` computes the address and hands it over without reading memory; it is also useful for simple arithmetic operations.

## Size and order of the bytes

When no operand is a register the size has to be given: `mov byte [r], 1` writes one byte, `mov qword [r], 1` writes eight. A value of several bytes is kept starting from the least significant byte, in the order called little endian.

```esempio
; Shows in which order the bytes of a number are in memory.

; From here on there are the data, already written in memory at the start.
section .data
    ; dd reserves four bytes.
    n dd 0x11223344

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; movzx reads a byte and fills the rest with zeros: the first one in memory is 0x44, the least important.
    movzx rbx, byte [n]
    ; The last one in memory is 0x11, the most important.
    movzx r12, byte [n + 3]
    ; Changes a single byte; the word byte says how much to write.
    mov byte [n], 0
    ; Reads the four bytes again: only the end of the number has changed.
    mov r13d, [n]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0x44
r12 = 0x11
r13 = 0x11223300
```

`movzx` copies a small value into a larger register and fills the rest with zeros; `movsx` keeps the sign instead.

## An address that is not valid

A register used between square brackets must contain an address. If it contains something else, the operating system interrupts the program with a segmentation fault:

```esempio errore="address"
; Shows what happens when reading at an address that does not belong to the program.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Any number.
    mov rbx, 5
    ; Uses it as an address: the operating system stops the program.
    mov rax, [rbx]
    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; Asks the system to carry it out: here the program ends.
    syscall
```

## Esercizio: Sum of three values {#somma}
The function `total` receives in `rdi` the address of three consecutive values of eight bytes and must return their sum in `rax`.

```inizio
section .data
    data dq 4, 9, 30

section .text
global _start

total:
    mov rax, 0
    ret

_start:
    mov rdi, data
    call total

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    data dq 4, 9, 30

section .text
global _start

total:
    mov rax, [rdi]
    add rax, [rdi + 8]
    add rax, [rdi + 16]
    ret

_start:
    mov rdi, data
    call total

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    data dq 4, 9, 30

section .text
global _start

total:
    mov rax, [rdi]
    add rax, [rdi + 1]
    add rax, [rdi + 2]
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .data
    data dq 4, 9, 30

section .text
global _start

total:
    mov rax, [data]
    add rax, [data + 8]
    add rax, [data + 16]
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Sum of 100, -30 and 7" chiama=_test atteso-rax=77
_test:
    mov rdi, _data
    jmp total
section .data
_data dq 100, -30, 7
```
```verifica nome="Values that do not fit in four bytes" chiama=_test atteso-rax=15000000001
_test:
    mov rdi, _data
    jmp total
section .data
_data dq 5000000000, 1, 10000000000
```
```suggerimento
Every value takes eight bytes, so the second one is at `rdi + 8`.
```
```suggerimento
Use the address that arrives in `rdi`: the check passes other data.
```

## Esercizio: Reversing the bytes {#byte}
The function `reverse` receives in `rdi` the address of four bytes and reverses their order in memory: the first becomes the last, the second becomes the third. Use 8-bit registers.

```inizio
section .data
    four db 1, 2, 3, 4

section .text
global _start

reverse:
    ret

_start:
    mov rdi, four
    call reverse
    mov ebx, [four]

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .data
    four db 1, 2, 3, 4

section .text
global _start

reverse:
    mov al, [rdi]
    mov cl, [rdi + 3]
    mov [rdi], cl
    mov [rdi + 3], al
    mov al, [rdi + 1]
    mov cl, [rdi + 2]
    mov [rdi + 1], cl
    mov [rdi + 2], al
    ret

_start:
    mov rdi, four
    call reverse
    mov ebx, [four]

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .data
    four db 1, 2, 3, 4

section .text
global _start

reverse:
    mov al, [rdi]
    mov cl, [rdi + 3]
    mov [rdi], cl
    mov [rdi + 3], al
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="The bytes 0x11, 0x22, 0x33, 0x44" chiama=_test atteso-rax=0x11223344
_test:
    mov rdi, _data
    call reverse
    mov eax, [_data]
    ret
section .data
_data db 0x11, 0x22, 0x33, 0x44, 0x55
```
```verifica nome="The next byte stays unchanged" chiama=_test atteso-rax=0x55
_test:
    mov rdi, _data
    call reverse
    movzx eax, byte [_data + 4]
    ret
section .data
_data db 0x11, 0x22, 0x33, 0x44, 0x55
```
```suggerimento
Read the bytes to swap into two registers, for example `al` and `cl`, then write them in the opposite positions.
```
