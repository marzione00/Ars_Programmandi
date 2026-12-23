---
titolo: Algoritmi
obiettivo: Cercare, ordinare, calcolare: i procedimenti classici un’istruzione alla volta.
---

## Massimo comun divisore {#mcd}
Euclide: la coppia diventa divisore e resto, finché il resto è zero.

```esempio
section .text
global _start

_start:
    mov rax, 1071
    mov rcx, 462
giro:
    mov rdx, 0
    div rcx
    mov rax, rcx
    mov rcx, rdx
    test rcx, rcx
    jnz giro
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 21
```

## Ricerca binaria {#binaria}
A ogni giro l’intervallo si dimezza: `rbx` è la posizione trovata, `r12` il numero dei confronti.

```esempio
section .data
v dq 3, 8, 15, 21, 42, 57, 64, 91
quanti equ ($ - v) / 8

section .text
global _start

_start:
    mov rsi, 0                  ; primo
    mov rdi, quanti - 1         ; ultimo
    mov rbx, -1
    mov r12, 0
giro:
    cmp rsi, rdi
    jg fine
    inc r12
    lea rax, [rsi + rdi]
    shr rax, 1                  ; posizione centrale
    mov rcx, [v + rax*8]
    cmp rcx, 57
    je trovato
    jl destra
    lea rdi, [rax - 1]
    jmp giro
destra:
    lea rsi, [rax + 1]
    jmp giro
trovato:
    mov rbx, rax
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 5
r12 = 2
```

## Ordinamento per inserzione {#inserzione}
Ogni valore scorre a sinistra fino al proprio posto. Alla fine: il primo, il secondo e l’ultimo.

```esempio
section .data
v dq 5, 2, 4, 6, 1
quanti equ ($ - v) / 8

section .text
global _start

_start:
    mov rcx, 1
esterno:
    mov rax, [v + rcx*8]        ; valore da sistemare
    mov rdx, rcx
interno:
    test rdx, rdx
    jz posto
    cmp [v + rdx*8 - 8], rax
    jle posto
    mov rsi, [v + rdx*8 - 8]
    mov [v + rdx*8], rsi        ; sposta a destra
    dec rdx
    jmp interno
posto:
    mov [v + rdx*8], rax
    inc rcx
    cmp rcx, quanti
    jl esterno
    mov rbx, [v]
    mov r12, [v + 8]
    mov r13, [v + (quanti - 1)*8]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
r12 = 2
r13 = 6
```

## Crivello di Eratostene {#crivello}
Un byte per ogni numero fino a 100: i multipli si segnano con 1, si contano gli zeri rimasti.

```esempio
section .bss
composto resb 101

section .text
global _start

_start:
    mov rbx, 0
    mov rcx, 2
numero:
    cmp byte [composto + rcx], 0
    jne prossimo
    inc rbx                     ; rcx è primo
    lea rdx, [rcx + rcx]
multipli:
    cmp rdx, 100
    jg prossimo
    mov byte [composto + rdx], 1
    add rdx, rcx
    jmp multipli
prossimo:
    inc rcx
    cmp rcx, 100
    jle numero

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 25
```

## Potenza veloce {#potenza}
Elevando al quadrato si raddoppia l’esponente: per 3 alla 13 bastano quattro giri.

```esempio
section .text
global _start

_start:
    mov rax, 3                  ; base
    mov rcx, 13                 ; esponente
    mov rbx, 1
giro:
    test rcx, 1
    jz quadrato
    imul rbx, rax
quadrato:
    imul rax, rax
    shr rcx, 1
    jnz giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1594323
```

## Radice quadrata intera {#radice}
Il metodo di Newton fa la media fra una stima e il quoziente; si ferma quando la stima non diminuisce più.

```esempio
section .text
global _start

_start:
    mov rdi, 2026
    mov rbx, rdi                ; prima stima
giro:
    mov rax, rdi
    mov rdx, 0
    div rbx
    add rax, rbx
    shr rax, 1                  ; nuova stima
    cmp rax, rbx
    jae fine
    mov rbx, rax
    jmp giro
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 45
```

## Somma di controllo {#controllo}
Una versione ridotta dell’algoritmo di Fletcher: la seconda somma dipende dall’ordine dei byte, quindi rivela anche gli scambi.

```esempio
section .data
testo db "dati"
lunghezza equ $ - testo

section .text
global _start

_start:
    mov rsi, 0
    mov rdi, 0
    mov rcx, 0
giro:
    movzx rax, byte [testo + rcx]
    add rsi, rax
    add rdi, rsi
    inc rcx
    cmp rcx, lunghezza
    jl giro
    and rsi, 0xFF
    and rdi, 0xFF
    shl rdi, 8
    lea rbx, [rdi + rsi]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1186
```

## Numeri casuali {#casuali}
Un generatore lineare: moltiplica, somma, conserva 31 bit. Dallo stesso seme esce sempre la stessa sequenza, quindi non serve per i segreti.

```esempio
section .text
global _start

; dado: aggiorna il seme in rax e restituisce in rdx un numero da 1 a 6
dado:
    imul rax, rax, 1103515245
    add rax, 12345
    and rax, 0x7FFFFFFF
    push rax
    shr rax, 16
    mov rdx, 0
    mov rcx, 6
    div rcx
    inc rdx
    pop rax
    ret

_start:
    mov rax, 7                  ; seme
    call dado
    mov rbx, rdx
    call dado
    mov r12, rdx

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 5
r12 = 3
```
