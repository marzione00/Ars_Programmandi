---
titolo: Input and output
obiettivo: Writing and reading through the operating system, converting a number into text.
---
A program does not access the screen or the keyboard directly: it asks the operating system for a service with the instruction `syscall`. The number of the service goes in `rax`, the arguments in `rdi`, `rsi` and `rdx`; the result comes back in `rax`.

| Service | `rax` | `rdi` | `rsi` | `rdx` |
|---|---|---|---|---|
| reading | 0 | 0, the keyboard | address to write to | bytes available |
| writing | 1 | 1, the screen | address of the text | number of bytes |
| ending | 60 | exit code | | |

```esempio
; Writes a text on the screen by asking the operating system.

; From here on there are the data, already written in memory at the start.
section .data
    ; db puts the characters in memory one after the other; 10 is the code that starts a new line.
    text db "Welcome to the laboratory", 10
    ; $ is the current point: minus the beginning it gives the length of the text.
    length equ $ - text

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 1: writing.
    mov rax, 1
    ; Where: 1 is the screen.
    mov rdi, 1
    ; The address of the text.
    mov rsi, text
    ; How many bytes to write.
    mov rdx, length
    ; Passes the request to the operating system.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
Welcome to the laboratory
```

`syscall` changes `rcx` and `r11`: a counter kept in `rcx` has to be saved before the call.

## Reading a line

After the reading `rax` contains the number of bytes received, including the character that ends the line. The following program turns lowercase letters into uppercase ones: in the ASCII encoding the two series are 32 apart.

```esempio
; Reads a line from the keyboard and writes it back in uppercase.

; From here on there is reserved memory, which is zero at the start.
section .bss
    ; The space for one hundred characters.
    row resb 100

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
    ; Where to put the characters.
    mov rsi, row
    ; One hundred at most.
    mov rdx, 100
    ; Waits for the row.
    syscall
    ; rax says how many bytes have arrived: keeps them.
    mov r12, rax

    ; The index of the character to examine.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Compares the index with the number of characters.
    cmp rcx, r12
    ; If they are finished goes to write.
    jge .write
    ; Reads a character.
    mov al, [row + rcx]
    ; Compares it with the letter a.
    cmp al, 'a'
    ; If it comes before, it is not a lowercase letter.
    jb .next
    ; Compares it with the letter z.
    cmp al, 'z'
    ; If it comes after, it is not a lowercase letter.
    ja .next
    ; Between a lowercase letter and its uppercase one there are 32 places.
    sub byte [row + rcx], 32
; The character is in order.
.next:
    ; Goes to the next one.
    inc rcx
    ; Goes on.
    jmp .loop

; The line is ready.
.write:
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The address of the row.
    mov rsi, row
    ; As many characters as have arrived.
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
hello, world 2026
```
```uscita
HELLO, WORLD 2026
```

## From number to text

The screen receives characters, so a number has to be converted into its digits. Dividing by 10 gives the last digit as the remainder; adding 48, the code of the character `0`, turns it into a character. The digits emerge from the last to the first, so the text is filled starting from the end.

```esempio
; Writes a number: first it turns it into characters, one digit at a time.

; From here on there is reserved memory, which is zero at the start.
section .bss
    ; The space for the digits.
    digits resb 20

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number to write.
    mov rax, 4096
    ; The address of the last byte of the space: the digits are found from right to left.
    lea rsi, [digits + 19]
    ; At the end it puts the new line.
    mov byte [rsi], 10
    ; Dividing by 10 separates the last digit.
    mov rcx, 10
; The beginning of the loop.
.loop:
    ; Clears the high part of the number to divide.
    mov rdx, 0
    ; The quotient stays in rax, the digit in rdx.
    div rcx
    ; From the value of the digit to its character.
    add dl, '0'
    ; Moves back by one byte.
    dec rsi
    ; Writes the character in memory.
    mov [rsi], dl
    ; Checks whether digits are left.
    test rax, rax
    ; If the quotient is not zero goes on.
    jnz .loop

    ; The end of the space…
    mov rdx, digits + 20
    ; … minus the beginning of the digits gives the number of characters.
    sub rdx, rsi
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; Passes the request; rsi already points to the first digit.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
4096
```

## Esercizio: Echo {#eco}
Read a line of at most 100 bytes and write it twice. With the input `hello` the output contains two lines, both `hello`. Write only the bytes that were actually read.

```inizio
section .bss
    row resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, row
    mov rdx, 100
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .bss
    row resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, row
    mov rdx, 100
    syscall
    mov rbx, rax

    mov rax, 1
    mov rdi, 1
    mov rsi, row
    mov rdx, rbx
    syscall

    mov rax, 1
    mov rdi, 1
    mov rsi, row
    mov rdx, rbx
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .bss
    row resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, row
    mov rdx, 100
    syscall
    mov rdx, rax
    mov rax, 1
    mov rdi, 1
    syscall
    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .bss
    row resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, row
    mov rdx, 100
    syscall
    mov rax, 1
    mov rdi, 1
    mov rdx, 100
    syscall
    mov rax, 1
    syscall
    mov rax, 60
    mov rdi, 0
    syscall
```
```prova ingresso="hello\n" codice=0
hello
hello
```
```prova ingresso="a line with spaces\n" codice=0
a line with spaces
a line with spaces
```
```suggerimento
After the reading `rax` contains the number of bytes: keep it in `rbx`, which `syscall` does not change.
```

## Esercizio: From text to number {#converti}
Write the function `convert`, which receives in `rdi` the address of a text made of digits and ended by a byte that is not a digit, and returns the corresponding number in `rax`. For every digit the result is multiplied by 10 and the digit is added.

```inizio
section .data
    text db "1815", 0

section .text
global _start

convert:
    mov rax, 0
    ret

_start:
    mov rdi, text
    call convert
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .data
    text db "1815", 0

section .text
global _start

convert:
    mov rax, 0
.loop:
    movzx rcx, byte [rdi]
    sub rcx, '0'
    cmp rcx, 9
    ja .done                ; it is not a digit
    imul rax, 10
    add rax, rcx
    inc rdi
    jmp .loop
.done:
    ret

_start:
    mov rdi, text
    call convert
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .data
    text db "1815", 0

section .text
global _start

convert:
    mov rax, 0
.loop:
    movzx rcx, byte [rdi]
    cmp rcx, 0
    je .done
    imul rax, 10
    add rax, rcx
    inc rdi
    jmp .loop
.done:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="The text 90210" chiama=_test atteso-rax=90210
_test:
    mov rdi, _text
    jmp convert
section .data
_text db "90210", 0
```
```verifica nome="The text 7 followed by the end of the line" chiama=_test atteso-rax=7
_test:
    mov rdi, _text
    jmp convert
section .data
_text db "7", 10, "5"
```
```verifica nome="The register rbx must come back as it was" chiama=_test rbx=777 atteso-rax=305 atteso-rbx=777
_test:
    mov rdi, _text
    jmp convert
section .data
_text db "305 "
```
```suggerimento
`movzx rcx, byte [rdi]` reads a character; taking away `'0'` gives the digit.
```
```suggerimento
After the subtraction a character that is not a digit is greater than 9 if read without sign: a single `ja` is enough.
```
