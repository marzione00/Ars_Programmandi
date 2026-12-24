---
titolo: Loops and arrays
obiettivo: Repeating a group of instructions and going through a sequence of values.
---
A loop is a backward jump. It needs a counter, the instructions to repeat and a condition that sooner or later stops being true.

```esempio
; Adds the numbers from 1 to 100.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The sum starts from zero.
    mov rbx, 0
    ; The counter starts from 1.
    mov rcx, 1
; The beginning of the loop.
cycle:
    ; Adds the counter to the sum.
    add rbx, rcx
    ; Goes to the next number.
    inc rcx
    ; Compares with 100.
    cmp rcx, 100
    ; If it has not gone beyond it, goes back to the beginning of the loop.
    jle cycle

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

Click on the number of a line to insert a breakpoint, then press **Run**: the program stops every time it arrives at that line and **Resume** makes it go on. It is the most convenient way of watching a loop pass after pass.

## Going through an array

The element with index `i` is at the initial address plus `i` times the size of an element. With values of eight bytes the form is `[v + rcx*8]`.

```esempio
; Finds the largest number of an array.

; From here on there are the data, already written in memory at the start.
section .data
    ; Five numbers of eight bytes.
    v dq 4, 9, 1, 7, 3
    ; $ is the current point: the length in bytes divided by 8 gives the number of elements.
    how_many equ ($ - v) / 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The largest one seen so far is the first.
    mov rbx, [v]
    ; It begins from the second one, which has index 1.
    mov rcx, 1
; The beginning of the loop.
cycle:
    ; Compares the index with the number of elements.
    cmp rcx, how_many
    ; If they are finished leaves the loop.
    jge finish
    ; Reads the element.
    mov rdx, [v + rcx*8]
    ; Compares it with the largest one.
    cmp rdx, rbx
    ; If it is not greater moves on.
    jle forward
    ; Otherwise it becomes the new maximum.
    mov rbx, rdx
; The point where the two cases join.
forward:
    ; Goes to the next element.
    inc rcx
    ; Goes back to the beginning of the loop.
    jmp cycle
; The end of the loop.
finish:
    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 9
```

The symbol `$` marks the current position: the difference `$ - v` is the number of bytes taken by the array. The check is at the beginning of the loop, so the program is correct even when there is no element left to examine.

## Local labels

A label that begins with a point belongs to the last main label. So two functions can both contain a label `.cycle` without confusion.

## Esercizio: Sum of an array {#somma}
Write the function `total`, which receives in `rdi` the address of an array of values of eight bytes and in `rsi` the number of elements, and returns the sum in `rax`. For an array without elements the result is 0.

```inizio
section .data
    data dq 5, 10, 15

section .text
global _start

total:
    mov rax, 0
    ret

_start:
    mov rdi, data
    mov rsi, 3
    call total

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    data dq 5, 10, 15

section .text
global _start

total:
    mov rax, 0
    mov rcx, 0
.loop:
    cmp rcx, rsi
    jge .done
    add rax, [rdi + rcx*8]
    inc rcx
    jmp .loop
.done:
    ret

_start:
    mov rdi, data
    mov rsi, 3
    call total

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    data dq 5, 10, 15

section .text
global _start

total:
    mov rax, 0
    mov rcx, 0
.loop:
    add rax, [rdi + rcx*8]
    inc rcx
    cmp rcx, rsi
    jl .loop
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .data
    data dq 5, 10, 15

section .text
global _start

total:
    mov rax, 0
    mov rcx, 0
.loop:
    cmp rcx, rsi
    jg .done
    add rax, [rdi + rcx*8]
    inc rcx
    jmp .loop
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Four elements: 100, -30, 7, 1" chiama=_test atteso-rax=78
_test:
    mov rdi, _data
    mov rsi, 4
    jmp total
section .data
_data dq 100, -30, 7, 1, 5000
```
```verifica nome="No elements" chiama=_test atteso-rax=0
_test:
    mov rdi, _data
    mov rsi, 0
    jmp total
section .data
_data dq 5000, 5000
```
```verifica nome="A single element" chiama=_test atteso-rax=5000000000
_test:
    mov rdi, _data
    mov rsi, 1
    jmp total
section .data
_data dq 5000000000, 1
```
```suggerimento
Start from `rcx = 0` and check at the beginning of the loop whether `rcx` has reached `rsi`.
```
```suggerimento
The element with index `rcx` is `[rdi + rcx*8]`.
```

## Esercizio: Counting the negative values {#negativi}
Write the function `negatives`, which receives in `rdi` the address of an array of signed values of **four** bytes and in `rsi` the number of elements, and returns in `rax` how many elements are negative.

```inizio
section .data
    data dd 3, -1, 0, -8

section .text
global _start

negatives:
    mov rax, 0
    ret

_start:
    mov rdi, data
    mov rsi, 4
    call negatives

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    data dd 3, -1, 0, -8

section .text
global _start

negatives:
    mov rax, 0
    mov rcx, 0
.loop:
    cmp rcx, rsi
    jge .done
    cmp dword [rdi + rcx*4], 0
    jge .next
    inc rax
.next:
    inc rcx
    jmp .loop
.done:
    ret

_start:
    mov rdi, data
    mov rsi, 4
    call negatives

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    data dd 3, -1, 0, -8

section .text
global _start

negatives:
    mov rax, 0
    mov rcx, 0
.loop:
    cmp rcx, rsi
    jge .done
    cmp qword [rdi + rcx*8], 0
    jge .next
    inc rax
.next:
    inc rcx
    jmp .loop
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="The elements 3, -1, 0, -8, -2" chiama=_test atteso-rax=3
_test:
    mov rdi, _data
    mov rsi, 5
    jmp negatives
section .data
_data dd 3, -1, 0, -8, -2, -7, -7, -7, -7, -7
```
```verifica nome="No negative value" chiama=_test atteso-rax=0
_test:
    mov rdi, _data
    mov rsi, 3
    jmp negatives
section .data
_data dd 0, 1, 2, -3
```
```suggerimento
The elements take four bytes: the scale is 4 and the size to give is `dword`.
```
