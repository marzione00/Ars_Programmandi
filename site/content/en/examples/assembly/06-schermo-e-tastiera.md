---
titolo: Screen and keyboard
obiettivo: Asking the operating system for services, converting numbers and texts.
---

## A greeting {#a-greeting}
Service 1 writes on the screen: the address in `rsi`, the number of bytes in `rdx`.

```esempio
; Writes a word on the screen. A program can do it only by asking the operating system.

; From here on there are the data, already written in memory at the start.
section .data
; The text, one byte per character; the final 10 starts a new line.
text db "Good morning", 10
; $ is the point where the assembler is: minus the beginning of the text it gives the length.
length equ $ - text

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rax says which request: number 1 is writing.
    mov rax, 1
    ; rdi says where: 1 is the screen.
    mov rdi, 1
    ; rsi contains the address of the text.
    mov rsi, text
    ; rdx says how many bytes to write.
    mov rdx, length
    ; syscall passes the request to the operating system.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
Good morning
```

## Alphabet {#alphabet}
The codes of the letters are consecutive: adding 1 is enough.

```esempio
; Prepares in memory the letters from a to z and then writes them with a single request.

; From here on there is reserved memory, which is zero at the start.
section .bss
; resb reserves 27 bytes: twenty-six letters and the new line.
row resb 27

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; rcx counts the letters and says where to write them.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; The code of the letter is that of a plus the number of the pass.
    lea rax, [rcx + 'a']
    ; al is the last byte of rax: it writes it in its place.
    mov [row + rcx], al
    ; Goes to the next letter.
    inc rcx
    ; Checks whether there are 26.
    cmp rcx, 26
    ; Goes on as long as there are fewer.
    jl cycle
    ; Adds the new line at the end.
    mov byte [row + 26], 10
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The address of the row.
    mov rsi, row
    ; Twenty-seven bytes.
    mov rdx, 27
    ; Passes the request to the system.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Writing a number {#writing-a-number}
The remainder of the division by 10 is the last digit: the text is filled from the end.

```esempio
; Writes a number on the screen. The screen accepts only characters, so the number has to be divided into its digits.

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for the digits.
digits resb 20

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function receives in rdi the number to write.
write:
    ; Copies it into rax, where div looks for the number to divide.
    mov rax, rdi
    ; The digits are found from the last to the first: it begins from the end of the space.
    lea rsi, [digits + 19]
    ; At the end it puts the new line.
    mov byte [rsi], 10
    ; The divisor is 10.
    mov rcx, 10
; The loop of the digits.
.loop:
    ; Clears the high part of the number to divide.
    mov rdx, 0
    ; Divides by 10: the remainder, in rdx, is the last digit.
    div rcx
    ; Adds the code of the character 0: the digit becomes a character.
    add dl, '0'
    ; Moves one place to the left.
    dec rsi
    ; Writes the digit.
    mov [rsi], dl
    ; Checks whether something is left to divide.
    test rax, rax
    ; In that case goes on.
    jnz .loop
    ; Computes the address of the end of the space.
    lea rdx, [digits + 20]
    ; Minus the beginning of the digits: that is how many bytes to write.
    sub rdx, rsi
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen; the address is already in rsi.
    mov rdi, 1
    ; Passes the request to the system.
    syscall
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The first number.
    mov rdi, 90210
    ; Writes it.
    call write
    ; The second number.
    mov rdi, 7
    ; Writes it.
    call write

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
90210
7
```

## Reading a name {#reading-a-name}
Service 0 reads from the keyboard and answers in `rax` how many bytes have arrived.

```esempio
; Reads a name from the keyboard and answers with a greeting.

; From here on there are the data, already written in memory at the start.
section .data
; The first part of the greeting, six characters.
greeting db "Hello "
; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for the name.
name resb 50

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 0: reading.
    mov rax, 0
    ; From where: 0 is the keyboard.
    mov rdi, 0
    ; The address where what is typed will go.
    mov rsi, name
    ; At most 50 bytes, the size of the space.
    mov rdx, 50
    ; Passes the request and waits for Enter to be pressed.
    syscall
    ; rax contains how many bytes have arrived: keeps them.
    mov r12, rax
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The greeting.
    mov rsi, greeting
    ; Six bytes.
    mov rdx, 6
    ; Passes the request.
    syscall
    ; Writing again.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The name that was read.
    mov rsi, name
    ; As many bytes as have arrived.
    mov rdx, r12
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```ingresso
Ada
```
```uscita
Hello Ada
```

## Adding two numbers from the keyboard {#adding-two-numbers-from-the-keyboard}
Every row becomes a number by multiplying by 10 and adding a digit; here the result is the exit code and the content of `rbx`.

```esempio
; Reads two numbers from the keyboard and adds them. The result becomes the code the program ends with.

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for a row.
row resb 20

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function reads a row and returns in rax the number it contains.
read:
    ; Request number 0: reading.
    mov rax, 0
    ; From the keyboard.
    mov rdi, 0
    ; Where to put the characters.
    mov rsi, row
    ; At most 20.
    mov rdx, 20
    ; Passes the request.
    syscall
    ; The number starts from zero.
    mov rax, 0
    ; rsi points to the first character.
    mov rsi, row
; The loop of the digits.
.loop:
    ; Reads a character.
    movzx rcx, byte [rsi]
    ; Takes away the code of 0: the value of the digit is left.
    sub rcx, '0'
    ; Compares with 9.
    cmp rcx, 9
    ; ja jumps if it is larger: it was a character that is not a digit, such as the new line.
    ja .done
    ; Shifts the digits already read by one place, multiplying by 10.
    imul rax, 10
    ; Adds the new one.
    add rax, rcx
    ; Goes to the next character.
    inc rsi
    ; Starts again.
    jmp .loop
; The number is complete.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Reads the first number.
    call read
    ; Keeps it.
    mov rbx, rax
    ; Reads the second one.
    call read
    ; Adds it.
    add rbx, rax
    ; The exit code is the sum.
    mov rdi, rbx
    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```ingresso
30
12
```
```registri
rbx = 42
```

## In hexadecimal {#in-hexadecimal}
Four bits at a time choose a character from a table.

```esempio
; Writes the number 2026 in base 16, where every digit corresponds to four bits.

; From here on there are the data, already written in memory at the start.
section .data
; The sixteen digits of base 16.
digits db "0123456789ABCDEF"
; The space for the result: four digits and the new line.
row db "0000", 10

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to write.
    mov rax, 2026
    ; Begins from the last digit, in position 3.
    mov rcx, 3
; The loop of the digits.
cycle:
    ; Copies the number.
    mov rdx, rax
    ; and with 15 keeps the last four bits, that is one digit.
    and rdx, 15
    ; Uses them as a position in the list and takes the character.
    mov dl, [digits + rdx]
    ; Writes it in the row.
    mov [row + rcx], dl
    ; Shifts to the right by four bits: goes to the next digit.
    shr rax, 4
    ; Moves back by one place.
    dec rcx
    ; jns goes on until the position becomes negative.
    jns cycle
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The address of the row.
    mov rsi, row
    ; Five bytes.
    mov rdx, 5
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
07EA
```

## Capital letters {#capital-letters}
In ASCII letters bit 5 tells lowercase from uppercase: turning it off is enough.

```esempio
; Turns a word into uppercase by changing a single bit per letter. In the character codes an uppercase
; letter and its lowercase one differ only in the bit that is worth 32.

; From here on there are the data, already written in memory at the start.
section .data
; The word and the new line.
text db "assembly", 10

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The position of the letter.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; ~32 has all its bits on except that one: and turns it off directly in memory.
    and byte [text + rcx], ~32
    ; Goes to the next letter.
    inc rcx
    ; Checks whether there are eight.
    cmp rcx, 8
    ; Goes on as long as there are fewer.
    jl cycle
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The address of the word.
    mov rsi, text
    ; Nine bytes, new line included.
    mov rdx, 9
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
ASSEMBLY
```
