---
titolo: Memoria e testi
obiettivo: Leggere e scrivere dati, percorrere array e stringhe.
---

## Leggere, calcolare, scrivere {#variabili}
Il calcolo può avvenire direttamente sulla memoria.

```esempio
section .data
prezzo dq 42
sconto dq 7

section .text
global _start

_start:
    mov rax, [sconto]
    sub [prezzo], rax           ; modifica il valore in memoria
    mov rbx, [prezzo]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 35
```

## Elementi di un array {#array}
L’indice si moltiplica per la dimensione dell’elemento, qui otto byte.

```esempio
section .data
v dq 10, 20, 30, 40

section .text
global _start

_start:
    mov rcx, 2
    mov rbx, [v + rcx*8]
    mov qword [v + rcx*8], 99
    mov r12, [v + 16]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 30
r12 = 99
```

## Lunghezza di un testo {#lunghezza}
Si avanza fino al byte zero che chiude il testo.

```esempio
section .data
testo db "Ars Programmandi", 0

section .text
global _start

_start:
    mov rbx, 0
giro:
    cmp byte [testo + rbx], 0
    je fine
    inc rbx
    jmp giro
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 16
```

## Contare le vocali {#vocali}
Per ogni carattere si cerca in un secondo testo che contiene le vocali.

```esempio
section .data
testo db "La biblioteca apre alle nove", 0
vocali db "aeiouAEIOU", 0

section .text
global _start

_start:
    mov rbx, 0
    mov rsi, testo
carattere:
    mov al, [rsi]
    inc rsi
    test al, al
    jz fine
    mov rdi, vocali
confronta:
    mov cl, [rdi]
    inc rdi
    test cl, cl
    jz carattere
    cmp al, cl
    jne confronta
    inc rbx
    jmp carattere
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 12
```

## Rovesciare un testo {#rovescia}
Due indirizzi partono dagli estremi e si avvicinano scambiando i caratteri.

```esempio
section .data
testo db "lezione"
lunghezza equ $ - testo
acapo db 10

section .text
global _start

_start:
    mov rsi, testo
    lea rdi, [testo + lunghezza - 1]
giro:
    cmp rsi, rdi
    jae scrivi
    mov al, [rsi]
    mov cl, [rdi]
    mov [rsi], cl
    mov [rdi], al
    inc rsi
    dec rdi
    jmp giro
scrivi:
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, lunghezza + 1
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
enoizel
```

## Copiare un blocco {#copia}
`rep movsb` copia `rcx` byte da `rsi` a `rdi` con una sola istruzione.

```esempio
section .data
origine dq 1, 2, 3, 4
section .bss
destinazione resq 4

section .text
global _start

_start:
    mov rsi, origine
    mov rdi, destinazione
    mov rcx, 32
    rep movsb
    mov rbx, [destinazione + 24]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 4
```

## L’ordine dei byte {#endian}
Il byte meno significativo occupa l’indirizzo più basso.

```esempio
section .data
n dd 0x11223344

section .text
global _start

_start:
    movzx rbx, byte [n]
    movzx r12, byte [n + 3]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 68
r12 = 17
```

## Una tabella a due dimensioni {#tabella}
La posizione è riga × numero di colonne + colonna.

```esempio
section .data
tabella dq 1, 2, 3
        dq 4, 5, 6
colonne equ 3

section .text
global _start

_start:
    mov rax, 1                  ; riga
    imul rax, colonne
    add rax, 2                  ; colonna
    mov rbx, [tabella + rax*8]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 6
```
