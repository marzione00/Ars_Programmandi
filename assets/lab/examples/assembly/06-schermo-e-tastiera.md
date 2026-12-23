---
titolo: Schermo e tastiera
obiettivo: Chiedere servizi al sistema operativo, convertire numeri e testi.
---

## Un saluto {#saluto}
Il servizio 1 scrive sullo schermo: in `rsi` l’indirizzo, in `rdx` il numero di byte.

```esempio
section .data
testo db "Buongiorno", 10
lunghezza equ $ - testo

section .text
global _start

_start:
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, lunghezza
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
Buongiorno
```

## Alfabeto {#alfabeto}
I codici delle lettere sono consecutivi: basta sommare 1.

```esempio
section .bss
riga resb 27

section .text
global _start

_start:
    mov rcx, 0
giro:
    lea rax, [rcx + 'a']
    mov [riga + rcx], al
    inc rcx
    cmp rcx, 26
    jl giro
    mov byte [riga + 26], 10
    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, 27
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Scrivere un numero {#numero}
Il resto della divisione per 10 è l’ultima cifra: il testo si riempie dal fondo.

```esempio
section .bss
cifre resb 20

section .text
global _start

; scrivi: stampa il numero senza segno contenuto in rdi
scrivi:
    mov rax, rdi
    lea rsi, [cifre + 19]
    mov byte [rsi], 10
    mov rcx, 10
.giro:
    mov rdx, 0
    div rcx
    add dl, '0'
    dec rsi
    mov [rsi], dl
    test rax, rax
    jnz .giro
    lea rdx, [cifre + 20]
    sub rdx, rsi
    mov rax, 1
    mov rdi, 1
    syscall
    ret

_start:
    mov rdi, 90210
    call scrivi
    mov rdi, 7
    call scrivi

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
90210
7
```

## Leggere un nome {#nome}
Il servizio 0 legge dalla tastiera e risponde in `rax` quanti byte sono arrivati.

```esempio
section .data
saluto db "Ciao, "
section .bss
nome resb 50

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, nome
    mov rdx, 50
    syscall
    mov r12, rax
    mov rax, 1
    mov rdi, 1
    mov rsi, saluto
    mov rdx, 6
    syscall
    mov rax, 1
    mov rdi, 1
    mov rsi, nome
    mov rdx, r12
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```ingresso
Ada
```
```uscita
Ciao, Ada
```

## Sommare due numeri dalla tastiera {#somma}
Ogni riga diventa un numero moltiplicando per 10 e aggiungendo una cifra; qui il risultato è il codice di uscita e il contenuto di `rbx`.

```esempio
section .bss
riga resb 20

section .text
global _start

; leggi: legge una riga e restituisce il numero in rax
leggi:
    mov rax, 0
    mov rdi, 0
    mov rsi, riga
    mov rdx, 20
    syscall
    mov rax, 0
    mov rsi, riga
.giro:
    movzx rcx, byte [rsi]
    sub rcx, '0'
    cmp rcx, 9
    ja .fine
    imul rax, 10
    add rax, rcx
    inc rsi
    jmp .giro
.fine:
    ret

_start:
    call leggi
    mov rbx, rax
    call leggi
    add rbx, rax
    mov rdi, rbx
    mov rax, 60
    syscall
```
```ingresso
30
12
```
```registri
rbx = 42
```

## In esadecimale {#esadecimale}
Quattro bit alla volta scelgono un carattere da una tabella.

```esempio
section .data
cifre db "0123456789ABCDEF"
riga db "0000", 10

section .text
global _start

_start:
    mov rax, 2026
    mov rcx, 3
giro:
    mov rdx, rax
    and rdx, 15
    mov dl, [cifre + rdx]
    mov [riga + rcx], dl
    shr rax, 4
    dec rcx
    jns giro
    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, 5
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
07EA
```

## Maiuscole {#maiuscole}
Nelle lettere ASCII il bit 5 distingue minuscole e maiuscole: basta spegnerlo.

```esempio
section .data
testo db "assembly", 10

section .text
global _start

_start:
    mov rcx, 0
giro:
    and byte [testo + rcx], ~32
    inc rcx
    cmp rcx, 8
    jl giro
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, 9
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
ASSEMBLY
```
