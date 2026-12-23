---
titolo: Codice sicuro
obiettivo: Controllare indici, dimensioni e risposte del sistema operativo.
---

## Un indice da controllare {#indice}
Un solo confronto senza segno esclude sia gli indici troppo grandi sia quelli negativi, che letti così diventano enormi.

```esempio
section .data
v dq 10, 20, 30, 40
quanti equ ($ - v) / 8

section .text
global _start

_start:
    mov rcx, -1                 ; indice arrivato da fuori
    mov rbx, -1                 ; risposta in caso di rifiuto
    cmp rcx, quanti
    jae fine
    mov rbx, [v + rcx*8]
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = -1
```

## Leggere al massimo lo spazio disponibile {#limite}
La dimensione dello spazio riservato è anche il limite passato al sistema operativo: i byte in più restano in attesa.

```esempio
section .bss
nome resb 8
spazio equ $ - nome

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, nome
    mov rdx, spazio             ; mai più di 8 byte
    syscall
    mov rdx, rax
    mov rax, 1
    mov rdi, 1
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```ingresso
Massimiliano
```
```uscita
Massimil
```

## La risposta del sistema operativo {#risposta}
Un numero negativo in `rax` è un errore: qui il descrittore 7 non è aperto. Ignorarlo significa credere di aver scritto.

```esempio
section .data
testo db "ciao"

section .text
global _start

_start:
    mov rax, 1
    mov rdi, 7
    mov rsi, testo
    mov rdx, 4
    syscall
    mov rbx, 0
    test rax, rax
    jns fine
    mov rbx, rax                ; −9: descrittore non aperto
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = -9
```

## Somma con controllo {#traboccamento}
`jo` salta se il risultato con segno non entra nel registro: si può reagire invece di proseguire con un numero sbagliato.

```esempio
section .text
global _start

_start:
    mov rax, 0x7FFFFFFFFFFFFFFF
    mov rbx, 0
    add rax, 1
    jo troppo_grande
    mov rbx, rax
    jmp fine
troppo_grande:
    mov rbx, -1
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = -1
```

## Dividere soltanto se si può {#divisore}
Il divisore si controlla prima: `div` con zero ferma il programma.

```esempio
section .text
global _start

_start:
    mov rax, 100
    mov rcx, 0
    mov rbx, 0
    test rcx, rcx
    jz fine
    mov rdx, 0
    div rcx
    mov rbx, rax
fine:

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 0
```

## Cancellare un segreto {#cancellare}
Dopo l’uso si azzera la memoria che conteneva la chiave: quello che non c’è più non si può leggere.

```esempio
section .data
chiave dq 0x1122334455667788, 0x99AABBCCDDEEFF00

section .text
global _start

_start:
    mov rdi, chiave
    mov rcx, 2
    mov rax, 0
    rep stosq
    mov rbx, [chiave]
    or rbx, [chiave + 8]        ; zero soltanto se entrambe lo sono

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 0
```

## Confronto a tempo costante {#tempo-costante}
Si esaminano sempre tutti i byte, anche dopo una differenza: il numero delle istruzioni non rivela quanti erano giusti.

```esempio vista="lavoro"
section .data
giusto db "a1b2c3d4"
prova db "a1b2XXXX"

section .text
global _start

_start:
    mov rax, 0                  ; differenze accumulate
    mov rcx, 0
giro:
    mov dl, [giusto + rcx]
    xor dl, [prova + rcx]
    or al, dl
    inc rcx
    cmp rcx, 8
    jl giro
    mov rbx, 0
    test al, al
    setz bl                     ; 1 se sono uguali

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 0
```

## Il numero del processo {#pid}
`getpid` è uno dei servizi più semplici: nessun argomento, un numero in risposta. La vista Sistema operativo mostra il passaggio al kernel.

```esempio vista="sistema"
section .text
global _start

_start:
    mov rax, 39
    syscall
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1000
```
