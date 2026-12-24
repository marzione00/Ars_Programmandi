---
titolo: Functions and stack
obiettivo: Calls, arguments, registers to save, recursion.
---

## A function with two arguments {#a-function-with-two-arguments}
The arguments arrive in `rdi` and `rsi`, the result comes back in `rax`.

```esempio
; Writes a function that computes the area of a rectangle and calls it. The result ends up in rbx. By
; convention the first two arguments of a function arrive in rdi and rsi, and the result comes back in
; rax.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The name of the function marks the point where it begins.
area:
    ; Copies the first argument, the base.
    mov rax, rdi
    ; Multiplies it by the second one, the height.
    imul rax, rsi
    ; ret goes back to the point the function was called from.
    ret

; The program begins here.
_start:
    ; Prepares the first argument.
    mov rdi, 12
    ; Prepares the second one.
    mov rsi, 8
    ; call jumps to the function and remembers where to come back.
    call area
    ; Keeps the result, 96.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 96
```

## Saving a register {#saving-a-register}
The function uses `rbx` and gives it back as it was: the caller notices nothing.

```esempio
; Computes a cube using rbx inside the function, but gives it back to the caller as it was before. rbx
; must keep 777, the result arrives in r12.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function that computes the cube.
cube:
    ; push sets rbx aside on top of the stack, an area of memory used like a pile.
    push rbx
    ; Now it can use rbx: it copies the number into it.
    mov rbx, rdi
    ; The number times itself.
    imul rbx, rdi
    ; Once more: it is the cube.
    imul rbx, rdi
    ; Puts the result in rax, where the caller expects it.
    mov rax, rbx
    ; pop takes back the value set aside.
    pop rbx
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; A value that must not be lost.
    mov rbx, 777
    ; The argument.
    mov rdi, 5
    ; Calls the function.
    call cube
    ; Keeps the result, 125.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 777
r12 = 125
```

## Recursive factorial {#recursive-factorial}
Every call leaves its own `n` on the stack.

```esempio
; Computes the factorial of 10, the product of the numbers from 1 to 10, with a function that calls itself.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function receives the number n in rdi.
factorial:
    ; The result for n equal to 1.
    mov rax, 1
    ; Compares n with 1.
    cmp rdi, 1
    ; If it is less than or equal the result is already prepared. The point in front of the name links it to the function.
    jle .done
    ; Sets n aside: the next call will use the same register.
    push rdi
    ; Prepares n − 1.
    dec rdi
    ; Calls itself for n − 1.
    call factorial
    ; Takes n back.
    pop rdi
    ; Multiplies the result by n.
    imul rax, rdi
; The exit point.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The number whose factorial we want.
    mov rdi, 10
    ; Calls the function.
    call factorial
    ; Keeps the result, 3628800.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 3628800
```

## Recursive Fibonacci {#recursive-fibonacci}
Two calls for every level: elegant and very slow. The Work view shows how many times the same calculation is repeated.

```esempio
; Computes the twelfth Fibonacci number: each one is the sum of the two before it. The function calls itself twice.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function receives the position n in rdi.
fib:
    ; The first two numbers, in positions 0 and 1, are equal to their position.
    mov rax, rdi
    ; Compares n with 2.
    cmp rdi, 2
    ; If it is less the result is already prepared.
    jl .done
    ; Sets n aside.
    push rdi
    ; Prepares n − 1.
    dec rdi
    ; Computes the number before it.
    call fib
    ; Takes n back.
    pop rdi
    ; Sets aside the result just found.
    push rax
    ; Prepares n − 2.
    sub rdi, 2
    ; Computes the number before that.
    call fib
    ; Takes the first result back into rcx.
    pop rcx
    ; Adds the two.
    add rax, rcx
; The exit point.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The position being looked for.
    mov rdi, 12
    ; Calls the function.
    call fib
    ; Keeps the result, 144.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 144
```

## Reversing a sequence with the stack {#reversing-a-sequence-with-the-stack}
The last value left is the first to come out.

```esempio
; Shows that the stack gives the values back in reverse order: the last one put in is the first to come out.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Puts 1 on the stack.
    push 1
    ; Puts 2 above it.
    push 2
    ; Puts 3 on top.
    push 3
    ; Removes the value on top: rbx receives 3.
    pop rbx
    ; r12 receives 2.
    pop r12
    ; r13 receives 1.
    pop r13

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 3
r12 = 2
r13 = 1
```

## Local variables {#local-variables}
`rbp` marks the beginning of the frame, `sub rsp` reserves the space, `leave` removes it.

```esempio
; Computes 3² + 4² keeping the steps in two local variables, which are on the stack and disappear at the end of the function.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function receives the two numbers in rdi and rsi.
hypotenuse2:
    ; Sets rbp aside, because it belongs to the caller.
    push rbp
    ; rbp marks the beginning of the frame of this function.
    mov rbp, rsp
    ; Reserves 16 bytes on the stack: two variables of 8 bytes. The stack grows downward.
    sub rsp, 16
    ; The square of the first number.
    imul rdi, rdi
    ; Keeps it in the first variable, 8 bytes below rbp.
    mov [rbp - 8], rdi
    ; The square of the second number.
    imul rsi, rsi
    ; Keeps it in the second variable.
    mov [rbp - 16], rsi
    ; Reads the first square again.
    mov rax, [rbp - 8]
    ; Adds the second one.
    add rax, [rbp - 16]
    ; leave frees the space and puts rbp back in place.
    leave
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The first number.
    mov rdi, 3
    ; The second one.
    mov rsi, 4
    ; Calls the function.
    call hypotenuse2
    ; Keeps the result, 25.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 25
```

## A function as an argument {#a-function-as-an-argument}
The address of the function travels in a register: `call` accepts a register too.

```esempio
; Passes to a function the address of another function, which is called twice: 9 squared, then squared again.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function that computes the square.
square:
    ; Copies the number.
    mov rax, rdi
    ; Multiplies it by itself.
    imul rax, rdi
    ; Goes back to the caller.
    ret

; This one receives a number in rdi and the address of a function in rsi.
apply_twice:
    ; Sets the address aside.
    push rsi
    ; Calls the function that is at that address.
    call rsi
    ; Takes the address back.
    pop rsi
    ; The first result becomes the new argument.
    mov rdi, rax
    ; Calls it again.
    call rsi
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The starting number.
    mov rdi, 9
    ; The name of a function counts as its address.
    mov rsi, square
    ; Calls the function.
    call apply_twice
    ; Keeps the result, 6561.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 6561
```

## Tower of Hanoi {#tower-of-hanoi}
The number of moves: twice that of n−1 disks, plus one.

```esempio
; Counts how many moves are needed to move 10 disks in the game of the Tower of Hanoi. For n disks it
; takes twice the moves of n − 1 disks, plus one.

; From here on there are the data, already written in memory at the start.
section .data

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function receives the number of disks in rdi.
moves:
    ; Without disks the moves are zero.
    mov rax, 0
    ; Checks whether the disks are finished.
    test rdi, rdi
    ; In that case the result is ready.
    jz .done
    ; Takes away a disk.
    dec rdi
    ; Counts the moves for those left.
    call moves
    ; Doubles them and adds 1 with a single instruction.
    lea rax, [rax*2 + 1]
; The exit point.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Ten disks.
    mov rdi, 10
    ; Calls the function.
    call moves
    ; Keeps the result, 1023.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1023
```
