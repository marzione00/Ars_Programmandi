---
titolo: Registri e aritmetica
obiettivo: Spostare valori, sommare, moltiplicare, dividere.
---

## Una somma {#somma}
La destinazione è il primo operando e fornisce anche uno dei due valori.

```esempio
section .text
global _start

_start:
    mov rbx, 40
    add rbx, 2

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 42
```

## Moltiplicare con lea {#lea}
`lea` calcola base + indice × scala + costante senza toccare i flag: qui serve per moltiplicare per 5 e per 9.

```esempio
section .text
global _start

_start:
    mov rax, 7
    lea rbx, [rax + rax*4]      ; 7 * 5
    lea r12, [rax + rax*8 + 1]  ; 7 * 9 + 1

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 35
r12 = 64
```

## Quoziente e resto {#divisione}
`div` divide la coppia `rdx:rax`: il quoziente va in `rax`, il resto in `rdx`.

```esempio
section .text
global _start

_start:
    mov rax, 137
    mov rdx, 0
    mov rcx, 60
    div rcx
    mov rbx, rax                ; ore
    mov r12, rdx                ; minuti

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 2
r12 = 17
```

## Divisione con segno {#segno}
`cqo` ripete il segno di `rax` in `rdx`; il quoziente si arrotonda verso lo zero.

```esempio
section .text
global _start

_start:
    mov rax, -17
    cqo
    mov rcx, 5
    idiv rcx
    mov rbx, rax
    mov r12, rdx

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = -3
r12 = -2
```

## Scambiare due registri {#scambio}
`xchg` scambia i due contenuti senza un registro di appoggio.

```esempio
section .text
global _start

_start:
    mov rbx, 1
    mov r12, 2
    xchg rbx, r12

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 2
r12 = 1
```

## Estendere un numero piccolo {#estendere}
Lo stesso byte letto senza segno e con segno: 200 oppure −56.

```esempio
section .data
n db 200

section .text
global _start

_start:
    movzx rbx, byte [n]
    movsx r12, byte [n]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 200
r12 = -56
```

## Un prodotto di 128 bit {#prodotto}
`mul` conserva tutto il prodotto: la metà alta in `rdx`, quella bassa in `rax`.

```esempio
section .text
global _start

_start:
    mov rax, 0xFFFFFFFFFFFFFFFF
    mov rcx, 2
    mul rcx
    mov rbx, rdx                ; metà alta
    mov r12, rax                ; metà bassa

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
r12 = -2
```

## Valore assoluto senza salti {#assoluto}
`cmovs` copia soltanto se il risultato precedente era negativo.

```esempio
section .text
global _start

_start:
    mov rbx, -9
    mov rax, rbx
    neg rax                     ; rax = 9
    test rbx, rbx
    cmovs rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 9
```

## Sommare numeri a 128 bit {#riporto}
La prima somma lascia il riporto in CF, `adc` lo aggiunge alla seconda.

```esempio
section .text
global _start

_start:
    mov rbx, 0xFFFFFFFFFFFFFFFF ; metà bassa del primo numero
    mov r12, 1                  ; metà alta
    add rbx, 1                  ; genera un riporto
    adc r12, 0

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 0
r12 = 2
```
