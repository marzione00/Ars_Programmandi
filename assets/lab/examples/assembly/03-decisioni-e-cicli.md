---
titolo: Decisioni e cicli
obiettivo: Confronti, salti e ripetizioni.
---

## Il maggiore di due numeri {#maggiore}
`cmp` prepara i flag, il salto li legge.

```esempio
section .text
global _start

_start:
    mov rdi, 12
    mov rsi, 30
    mov rbx, rdi
    cmp rsi, rbx
    jle fine
    mov rbx, rsi
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 30
```

## Somma da 1 a 100 {#gauss}
Il contatore scende fino a zero: `dec` aggiorna il flag che `jnz` legge.

```esempio
section .text
global _start

_start:
    mov rbx, 0
    mov rcx, 100
giro:
    add rbx, rcx
    dec rcx
    jnz giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 5050
```

## Pari o dispari {#pari}
L’ultimo bit di un numero pari vale zero.

```esempio
section .text
global _start

_start:
    mov rdi, 2026
    mov rbx, 0
    test rdi, 1
    setz bl                     ; 1 se il numero è pari

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
```

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno.

```esempio
section .text
global _start

_start:
    mov rax, 27
    mov rbx, 0                  ; passi
    mov r12, rax                ; valore più alto
giro:
    cmp rax, 1
    je fine
    test rax, 1
    jz pari
    lea rax, [rax + rax*2 + 1]
    jmp conta
pari:
    shr rax, 1
conta:
    inc rbx
    cmp rax, r12
    cmova r12, rax
    jmp giro
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 111
r12 = 9232
```

## Anno bisestile {#bisestile}
Tre divisioni al massimo: per 4, per 100, per 400.

```esempio
section .text
global _start

_start:
    mov rdi, 2024
    mov rbx, 0
    mov rax, rdi
    mov rdx, 0
    mov rcx, 4
    div rcx
    test rdx, rdx
    jnz fine                    ; non divisibile per 4
    mov rax, rdi
    mov rdx, 0
    mov rcx, 100
    div rcx
    test rdx, rdx
    jnz bisestile               ; divisibile per 4 e non per 100
    mov rax, rdi
    mov rdx, 0
    mov rcx, 400
    div rcx
    test rdx, rdx
    jnz fine
bisestile:
    mov rbx, 1
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
```

## Confrontare con segno e senza {#segno}
Gli stessi bit: −1 con segno è minore di 1, senza segno è il numero più grande.

```esempio
section .text
global _start

_start:
    mov rax, -1
    mov rbx, 0
    mov r12, 0
    cmp rax, 1
    setl bl                     ; minore, con segno
    setb r12b                   ; minore, senza segno

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
r12 = 0
```

## Scegliere da una tabella di indirizzi {#tabella}
L’indice sceglie l’indirizzo a cui saltare: è il modo in cui un compilatore può tradurre `switch`.

```esempio
section .data
casi dq uno, due, tre

section .text
global _start

_start:
    mov rcx, 1
    jmp [casi + rcx*8]
uno:
    mov rbx, 100
    jmp fine
due:
    mov rbx, 200
    jmp fine
tre:
    mov rbx, 300
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 200
```

## Tavola pitagorica in memoria {#tavola}
Due cicli riempiono una tabella di dieci righe e dieci colonne; alla fine si legge 7 × 8.

```esempio
section .bss
tabella resq 100

section .text
global _start

_start:
    mov rsi, 0                  ; riga
righe:
    mov rdi, 0                  ; colonna
colonne:
    lea rax, [rsi + 1]
    lea rcx, [rdi + 1]
    imul rax, rcx
    imul rdx, rsi, 10
    add rdx, rdi
    mov [tabella + rdx*8], rax
    inc rdi
    cmp rdi, 10
    jl colonne
    inc rsi
    cmp rsi, 10
    jl righe
    mov rbx, [tabella + (6*10 + 7)*8]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 56
```
