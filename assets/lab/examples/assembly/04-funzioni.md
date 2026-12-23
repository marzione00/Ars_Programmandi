---
titolo: Funzioni e stack
obiettivo: Chiamate, argomenti, registri da salvare, ricorsione.
---

## Una funzione con due argomenti {#area}
Gli argomenti arrivano in `rdi` e `rsi`, il risultato torna in `rax`.

```esempio
section .data

section .text
global _start

area:
    mov rax, rdi
    imul rax, rsi
    ret

_start:
    mov rdi, 12
    mov rsi, 8
    call area
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 96
```

## Salvare un registro {#salvare}
La funzione usa `rbx` e lo restituisce com’era: chi chiama non si accorge di nulla.

```esempio
section .data

section .text
global _start

cubo:
    push rbx
    mov rbx, rdi
    imul rbx, rdi
    imul rbx, rdi
    mov rax, rbx
    pop rbx
    ret

_start:
    mov rbx, 777
    mov rdi, 5
    call cubo
    mov r12, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 777
r12 = 125
```

## Fattoriale ricorsivo {#fattoriale}
Ogni chiamata deposita sullo stack il proprio `n`.

```esempio
section .data

section .text
global _start

fattoriale:
    mov rax, 1
    cmp rdi, 1
    jle .fine
    push rdi
    dec rdi
    call fattoriale
    pop rdi
    imul rax, rdi
.fine:
    ret

_start:
    mov rdi, 10
    call fattoriale
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 3628800
```

## Fibonacci ricorsivo {#fibonacci}
Due chiamate per ogni livello: elegante e lentissimo. La vista Lavoro mostra quante volte si ripete lo stesso calcolo.

```esempio
section .data

section .text
global _start

fib:
    mov rax, rdi
    cmp rdi, 2
    jl .fine
    push rdi
    dec rdi
    call fib                ; fib(n - 1)
    pop rdi
    push rax
    sub rdi, 2
    call fib                ; fib(n - 2)
    pop rcx
    add rax, rcx
.fine:
    ret

_start:
    mov rdi, 12
    call fib
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 144
```

## Invertire una sequenza con lo stack {#invertire}
L’ultimo valore depositato è il primo a uscire.

```esempio
section .text
global _start

_start:
    push 1
    push 2
    push 3
    pop rbx
    pop r12
    pop r13

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 3
r12 = 2
r13 = 1
```

## Variabili locali {#riquadro}
`rbp` segna l’inizio del riquadro, `sub rsp` riserva lo spazio, `leave` lo toglie.

```esempio
section .data

section .text
global _start

ipotenusa2:
    push rbp
    mov rbp, rsp
    sub rsp, 16
    imul rdi, rdi
    mov [rbp - 8], rdi      ; primo quadrato
    imul rsi, rsi
    mov [rbp - 16], rsi     ; secondo quadrato
    mov rax, [rbp - 8]
    add rax, [rbp - 16]
    leave
    ret

_start:
    mov rdi, 3
    mov rsi, 4
    call ipotenusa2
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 25
```

## Una funzione come argomento {#puntatore}
L’indirizzo della funzione viaggia in un registro: `call` accetta anche un registro.

```esempio
section .data

section .text
global _start

quadrato:
    mov rax, rdi
    imul rax, rdi
    ret

applica_due_volte:
    push rsi
    call rsi
    pop rsi
    mov rdi, rax
    call rsi
    ret

_start:
    mov rdi, 9
    mov rsi, quadrato
    call applica_due_volte
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 6561
```

## Torre di Hanoi {#hanoi}
Il numero delle mosse: due volte quelle di n−1 dischi, più una.

```esempio
section .data

section .text
global _start

mosse:
    mov rax, 0
    test rdi, rdi
    jz .fine
    dec rdi
    call mosse
    lea rax, [rax*2 + 1]
.fine:
    ret

_start:
    mov rdi, 10
    call mosse
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1023
```
