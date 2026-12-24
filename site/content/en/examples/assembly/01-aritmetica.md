---
titolo: Registers and arithmetic
obiettivo: Moving values, adding, multiplying, dividing.
---

## An addition {#an-addition}
The destination is the first operand and also provides one of the two values.

```esempio
; The simplest program: it adds two numbers. The result stays in the register rbx. Registers are the
; cells where the processor keeps the values it works on; each one contains 64 bits.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; mov copies a value: it puts 40 in rbx.
    mov rbx, 40
    ; add adds 2 to what is in rbx, which becomes 42.
    add rbx, 2

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 42
```

## Multiplying with lea {#multiplying-with-lea}
`lea` computes base + index × scale + constant without touching the flags: here it is used to multiply by 5 and by 9.

```esempio
; Multiplies 7 by 5 and by 9 without using the multiplication instruction. lea was made to compute
; addresses, but the calculation it does is useful for other things too.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Puts 7 in rax.
    mov rax, 7
    ; Computes rax + rax × 4, that is 7 × 5, and puts it in rbx: 35.
    lea rbx, [rax + rax*4]
    ; Computes rax + rax × 8 + 1, that is 7 × 9 + 1, and puts it in r12: 64.
    lea r12, [rax + rax*8 + 1]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 35
r12 = 64
```

## Quotient and remainder {#quotient-and-remainder}
`div` divides the pair `rdx:rax`: the quotient goes to `rax`, the remainder to `rdx`.

```esempio
; Turns 137 minutes into hours and minutes with a division. The hours stay in rbx, the minutes in r12.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to divide goes in rax.
    mov rax, 137
    ; rdx is the high part of the number to divide: here it is zero.
    mov rdx, 0
    ; The divisor.
    mov rcx, 60
    ; div divides: the quotient stays in rax, the remainder in rdx.
    div rcx
    ; Keeps the hours, 2.
    mov rbx, rax
    ; Keeps the minutes, 17.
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

## Signed division {#signed-division}
`cqo` repeats the sign of `rax` in `rdx`; the quotient is rounded toward zero.

```esempio
; Divides a negative number. The quotient ends up in rbx, the remainder in r12.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to divide.
    mov rax, -17
    ; cqo extends the sign of rax into rdx, as signed division requires.
    cqo
    ; The divisor.
    mov rcx, 5
    ; idiv divides taking the sign into account and truncates toward zero.
    idiv rcx
    ; The quotient is −3.
    mov rbx, rax
    ; The remainder is −2.
    mov r12, rdx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = -3
r12 = -2
```

## Swapping two registers {#swapping-two-registers}
`xchg` swaps the two contents without a support register.

```esempio
; Swaps the content of two registers with a single instruction.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first register contains 1.
    mov rbx, 1
    ; The second one contains 2.
    mov r12, 2
    ; xchg swaps the two values.
    xchg rbx, r12

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2
r12 = 1
```

## Extending a small number {#extending-a-small-number}
The same byte read without sign and with sign: 200 or −56.

```esempio
; Reads the same byte in two ways: as an unsigned number and as a signed number.

; From here on there are the data, already written in memory at the start.
section .data
; db reserves a byte and puts 200 in it.
n db 200

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; movzx fills the extra space with zeros: it reads 200.
    movzx rbx, byte [n]
    ; movsx repeats the sign bit: the same bits are −56.
    movsx r12, byte [n]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 200
r12 = -56
```

## A 128-bit product {#a-128-bit-product}
`mul` keeps the whole product: the high half in `rdx`, the low half in `rax`.

```esempio
; Multiplies by 2 the largest number that fits in 64 bits. The result needs 65 of them.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; All 64 bits on: the largest number.
    mov rax, 0xFFFFFFFFFFFFFFFF
    ; The second factor.
    mov rcx, 2
    ; mul multiplies rax by rcx and spreads the result over rdx and rax.
    mul rcx
    ; The high half contains the extra bit, that is 1.
    mov rbx, rdx
    ; The low half contains the other 64 bits.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
r12 = -2
```

## Absolute value without jumps {#absolute-value-without-jumps}
`cmovs` copies only if the previous result was negative.

```esempio
; Computes the absolute value of a number, that is the number without its sign, avoiding jumps.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The starting number.
    mov rbx, -9
    ; Makes a copy of it.
    mov rax, rbx
    ; neg changes the sign of the copy, which becomes 9.
    neg rax
    ; test of a register with itself reveals its sign.
    test rbx, rbx
    ; cmovs copies only if the number was negative: rbx becomes 9.
    cmovs rbx, rax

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

## Adding 128-bit numbers {#adding-128-bit-numbers}
The first addition leaves the carry in CF, `adc` adds it to the second one.

```esempio
; Adds 1 to a 128-bit number, kept in two registers of 64.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The low half, with all its bits on.
    mov rbx, 0xFFFFFFFFFFFFFFFF
    ; The high half.
    mov r12, 1
    ; The sum goes beyond 64 bits: rbx goes back to zero and the carry stays in the flag CF.
    add rbx, 1
    ; adc also adds the carry: the high half becomes 2.
    adc r12, 0

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0
r12 = 2
```
