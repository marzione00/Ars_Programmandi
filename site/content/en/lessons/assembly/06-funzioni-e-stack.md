---
titolo: Functions and stack
obiettivo: Calling a function, passing arguments and saving registers.
---
`call` jumps to a label and keeps the address of the next instruction; `ret` resumes from that address. The place where it is kept is the stack, an area of memory in which the last value left is the first to be taken back.

```esempio
; Defines a function that computes the square of a number and calls it twice.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; square: receives a number in rdi, returns its square in rax
square:
    ; Copies the number received.
    mov rax, rdi
    ; Multiplies it by itself: the result stays in rax.
    imul rax, rdi
    ; ret goes back to the instruction after the call.
    ret

; The program begins here.
_start:
    ; Prepares the first argument.
    mov rdi, 9
    ; call jumps to the function and puts on the stack the address to go back to.
    call square
    ; Keeps the first result, 81.
    mov rbx, rax
    ; Prepares the second argument.
    mov rdi, 4
    ; Calls the function again.
    call square
    ; Adds the second result: 81 + 16.
    add rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 97
```

## The convention

So that functions written by different people can work together, Linux follows a common convention.

| Use | Registers |
|---|---|
| arguments, in order | `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9` |
| result | `rax` |
| to be given back as they were | `rbx`, `rbp`, `r12`, `r13`, `r14`, `r15` |
| free to be changed | all the others |

## push and pop

`push` decreases `rsp`, the register that points to the top of the stack, by 8 bytes and leaves a value at the resulting address; `pop` does the opposite. A function that uses `rbx` saves it at the beginning and restores it before `ret`.

```esempio
; A function that calls another one and keeps safe the registers it needs.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; sum_squares: rdi^2 + rsi^2
sum_squares:
    ; Puts on the stack the value of rbx, which belongs to the caller.
    push rbx
    ; The second argument will be needed after the call.
    push rsi
    ; Computes the square of the first argument, already in rdi.
    call square
    ; Keeps the result.
    mov rbx, rax
    ; Takes the second argument back from the stack and puts it in place of the first.
    pop rdi
    ; Computes the second square.
    call square
    ; Adds the two results.
    add rax, rbx
    ; Puts rbx back as it was: the last values put on the stack are the first to come out.
    pop rbx
    ; Goes back to the caller.
    ret

; The function that computes a square.
square:
    ; Copies the number received.
    mov rax, rdi
    ; Multiplies it by itself.
    imul rax, rdi
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; A value that must not be lost.
    mov rbx, 1000
    ; The first argument.
    mov rdi, 3
    ; The second argument.
    mov rsi, 4
    ; Calls the function.
    call sum_squares
    ; The result is 25, and rbx is still 1000.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 25
rbx = 1000
```

The `pop` instructions are written in reverse order with respect to the `push` ones and must be equal in number: `ret` takes the return address from the stack, and finding another value there means jumping to an arbitrary point. When running one step at a time, the **Step by step** tab shows the content of the stack.

## Recursion

A function can call itself, because every call leaves its own return address and its own data on the stack.

```esempio
; Computes the factorial of 5 with a function that calls itself.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; factorial: n in rdi, result in rax
factorial:
    ; Compares the number with 1.
    cmp rdi, 1
    ; If it is larger another call is needed.
    jg .recurse
    ; The case that is solved at once: the factorial of 1 is 1.
    mov rax, 1
    ; Goes back to the caller.
    ret
; The case that requires another call.
.recurse:
    ; Sets the number aside: the call will use rdi.
    push rdi
    ; The previous number.
    dec rdi
    ; The factorial of the previous number arrives in rax.
    call factorial
    ; Takes the number back.
    pop rdi
    ; Multiplies it by the result.
    imul rax, rdi
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The number whose factorial is to be computed.
    mov rdi, 5
    ; Calls the function.
    call factorial
    ; Keeps the result, 120.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 120
```

## Esercizio: The largest of three {#massimo3}
The function `largest` is already written: it returns the larger of `rdi` and `rsi`. Write `largest3`, which receives three numbers in `rdi`, `rsi`, `rdx` and calls `largest` twice. The function `largest` can change `rdx`, so the third number has to be kept on the stack.

```inizio
section .text
global _start

largest:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0          ; rdx is free to be changed
    ret

largest3:
    ret

_start:
    mov rdi, 4
    mov rsi, 9
    mov rdx, 6
    call largest3

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

largest:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0          ; rdx is free to be changed
    ret

largest3:
    push rdx
    call largest
    pop rsi
    mov rdi, rax
    call largest
    ret

_start:
    mov rdi, 4
    mov rsi, 9
    mov rdx, 6
    call largest3

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

largest:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0
    ret

largest3:
    call largest
    mov rdi, rax
    mov rsi, rdx
    call largest
    ret

_start:
    mov rax, 60
    syscall
```
```prova nome="The largest is the third" chiama=largest3 rdi=4 rsi=9 rdx=26 atteso-rax=26
```
```prova nome="The largest is the first" chiama=largest3 rdi=40 rsi=9 rdx=26 atteso-rax=40
```
```prova nome="Negative numbers" chiama=largest3 rdi=-5 rsi=-3 rdx=-4 atteso-rax=-3
```
```prova nome="The register rbx must come back as it was" chiama=largest3 rdi=4 rsi=9 rdx=26 rbx=777 atteso-rax=26 atteso-rbx=777
```
```regola richiede="\bcall\s+largest\b"
The exercise asks you to use the function largest.
```
```suggerimento
Before `call largest` write `push rdx`; after the call take the value back with `pop rsi`, where it is needed for the second one.
```

## Esercizio: Fibonacci sequence {#fibonacci}
Write the function `fib`, which receives `n` in `rdi` and returns in `rax` the element with index `n` of the sequence 0, 1, 1, 2, 3, 5, 8… in which every number is the sum of the two before it. You can use a loop or recursion. If you use `rbx` or `r12`, give them back as they were.

```inizio
section .text
global _start

fib:
    mov rax, 0
    ret

_start:
    mov rdi, 10
    call fib

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

fib:
    mov rax, 0          ; current element
    mov rcx, 1          ; next element
.loop:
    test rdi, rdi
    jz .done
    mov rdx, rax
    add rdx, rcx
    mov rax, rcx
    mov rcx, rdx
    dec rdi
    jmp .loop
.done:
    ret

_start:
    mov rdi, 10
    call fib

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

fib:
    mov rax, 0
    mov rbx, 1
.loop:
    test rdi, rdi
    jz .done
    mov rdx, rax
    add rdx, rbx
    mov rax, rbx
    mov rbx, rdx
    dec rdi
    jmp .loop
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=fib rdi=10 atteso-rax=55
```
```prova chiama=fib rdi=0 atteso-rax=0
```
```prova chiama=fib rdi=1 atteso-rax=1
```
```prova nome="The registers rbx and r12 must come back as they were" chiama=fib rdi=20 rbx=777 r12=888 atteso-rax=6765 atteso-rbx=777 atteso-r12=888
```
```suggerimento
Keep two consecutive numbers in two registers and at every pass move to the next two.
```
```suggerimento
With `n` equal to 0 the loop must not make any pass: check `rdi` at the beginning.
```
