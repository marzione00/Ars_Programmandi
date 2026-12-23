---
titolo: Bit
obiettivo: Maschere, spostamenti, conteggi e piccoli trucchi.
---

## Accendere, spegnere, invertire {#maschere}
OR accende il bit 0, AND con la maschera invertita spegne il bit 4, XOR inverte il bit 1.

```esempio
section .text
global _start

_start:
    mov rbx, 0b11010110
    or rbx, 1
    mov r12, 0b11010110
    and r12, ~0b00010000
    mov r13, 0b11010110
    xor r13, 0b00000010

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 215
r12 = 198
r13 = 212
```

## Contare i bit a uno {#conta}
`n AND (n − 1)` spegne l’ultimo bit acceso: il ciclo compie un giro per ogni uno. `popcnt` fa lo stesso in un’istruzione.

```esempio
section .text
global _start

_start:
    mov rdi, 0b10110111
    mov rbx, 0
    popcnt r12, rdi
giro:
    test rdi, rdi
    jz fine
    lea rax, [rdi - 1]
    and rdi, rax
    inc rbx
    jmp giro
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 6
r12 = 6
```

## Estrarre il verde {#colore}
Si sposta il campo in fondo e si conservano otto bit.

```esempio
section .text
global _start

_start:
    mov rdi, 0x3A7FC2
    mov rbx, rdi
    shr rbx, 8
    and rbx, 0xFF

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 127
```

## Potenza di due {#potenza}
Una potenza di due ha un solo bit acceso.

```esempio
section .text
global _start

_start:
    mov rdi, 64
    mov rbx, 0
    lea rax, [rdi - 1]
    test rdi, rax
    setz bl

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
```

## Scambio con XOR {#xor}
Tre XOR scambiano due registri senza un terzo. È una curiosità: `xchg` e tre `mov` sono più leggibili.

```esempio
section .text
global _start

_start:
    mov rbx, 5
    mov r12, 9
    xor rbx, r12
    xor r12, rbx
    xor rbx, r12

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 9
r12 = 5
```

## Il bit più alto {#bsr}
`bsr` dà la posizione del bit acceso più alto: il numero delle cifre binarie è quella posizione più uno.

```esempio
section .text
global _start

_start:
    mov rax, 2026
    bsr rbx, rax
    lea r12, [rbx + 1]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 10
r12 = 11
```

## Moltiplicare con gli spostamenti {#moltiplicare}
Il prodotto si ottiene sommando il primo numero spostato, una volta per ogni bit acceso del secondo.

```esempio
section .text
global _start

_start:
    mov rdi, 123
    mov rsi, 45
    mov rbx, 0
giro:
    test rsi, rsi
    jz fine
    test rsi, 1
    jz avanti
    add rbx, rdi
avanti:
    shl rdi, 1
    shr rsi, 1
    jmp giro
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 5535
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la somma senza riporti, AND i riporti, da spostare di un posto: si ripete finché non ne restano.

```esempio
section .text
global _start

_start:
    mov rbx, 77
    mov rcx, 55
giro:
    mov rax, rbx
    and rax, rcx                ; riporti
    xor rbx, rcx                ; somma senza riporti
    lea rcx, [rax*2]
    test rcx, rcx
    jnz giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 132
```
