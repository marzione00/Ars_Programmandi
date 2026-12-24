---
titolo: Confronti e salti
obiettivo: Costruire una decisione con cmp e i salti condizionati.
---
Il processore esegue le istruzioni nell’ordine in cui sono scritte, finché un salto non indica un altro punto. `jmp` salta sempre; un salto condizionato legge i flag e salta soltanto se la condizione è vera. `cmp a, b` prepara i flag calcolando `a - b` senza conservare il risultato.

```esempio
; Trova il maggiore di due numeri con un salto.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rdi, 12
    ; Il secondo numero.
    mov rsi, 30
    ; Per ora si suppone che il primo sia il maggiore.
    mov rbx, rdi
    ; Confronta il secondo con quello scelto: cmp accende i flag.
    cmp rsi, rbx
    ; jle salta se il secondo non è più grande: non c’è altro da fare.
    jle fine
    ; Altrimenti il maggiore è il secondo.
    mov rbx, rsi
; Un’etichetta: il nome di questo punto del programma.
fine:
    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 30
```

La coppia `cmp` e salto si legge come una frase: «confronta `rsi` con `rbx`, salta se è minore o uguale».

| Condizione | Con segno | Senza segno |
|---|---|---|
| uguale, diverso | `je`, `jne` | `je`, `jne` |
| minore | `jl` | `jb` |
| minore o uguale | `jle` | `jbe` |
| maggiore | `jg` | `ja` |
| maggiore o uguale | `jge` | `jae` |

La distinzione è necessaria perché gli stessi bit possono rappresentare numeri diversi: il valore con tutti i bit a uno è -1 se letto con segno, il più grande possibile se letto senza segno.

## Due alternative

La struttura «se… altrimenti» richiede due salti: uno condizionato, che porta al secondo caso, e uno incondizionato, che al termine del primo caso evita di eseguire anche il secondo.

```esempio
; Dice se un numero è dispari guardando il suo ultimo bit.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da esaminare.
    mov rdi, 17
    ; test calcola rdi AND 1, cioè l’ultimo bit, e accende i flag senza cambiare rdi.
    test rdi, 1
    ; jz salta se il risultato è zero: il numero è pari.
    jz pari
    ; Si arriva qui se il numero è dispari.
    mov rbx, 1
    ; Salta oltre l’altro caso.
    jmp fine
; Il caso del numero pari.
pari:
    ; La risposta è 0.
    mov rbx, 0
; Qui i due casi si riuniscono.
fine:
    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
```

`test a, b` prepara i flag come `cmp`, ma a partire dall’operazione AND. La scrittura `test rax, rax` è il modo consueto di controllare se un registro vale zero.

## Copia condizionata

`cmov` copia un valore soltanto se la condizione è vera, senza saltare. Il primo esempio diventa più breve:

```esempio
; Trova il maggiore di due numeri senza salti.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rdi, 12
    ; Il secondo numero.
    mov rsi, 30
    ; Si parte dal primo.
    mov rbx, rdi
    ; Confronta il secondo con quello scelto.
    cmp rsi, rbx
    ; cmovg copia soltanto se il secondo è più grande.
    cmovg rbx, rsi

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 30
```

## Esercizio: Valore assoluto {#assoluto}
Scrivi la funzione `assoluto`, che riceve un numero con segno in `rdi` e restituisce in `rax` il suo valore assoluto.

```inizio
section .text
global _start

assoluto:
    mov rax, rdi
    ret

_start:
    mov rdi, -9
    call assoluto

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

assoluto:
    mov rax, rdi
    cmp rax, 0
    jge .fine
    neg rax
.fine:
    ret

_start:
    mov rdi, -9
    call assoluto

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

assoluto:
    mov rax, rdi
    neg rax
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

assoluto:
    mov rax, rdi
    cmp rax, 0
    jae .fine
    neg rax
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=assoluto rdi=-9 atteso-rax=9
```
```prova chiama=assoluto rdi=14 atteso-rax=14
```
```prova chiama=assoluto rdi=0 atteso-rax=0
```
```prova nome="Un numero che non entra in 32 bit" chiama=assoluto rdi=-5000000000 atteso-rax=5000000000
```
```suggerimento
Se il numero è maggiore o uguale a zero salta l’istruzione `neg`.
```
```suggerimento
Per numeri con segno il salto è `jge`; `jae` legge gli stessi bit come numero senza segno.
```

## Esercizio: Limitare un valore {#limita}
Scrivi la funzione `limita`, che riceve un valore in `rdi`, un minimo in `rsi` e un massimo in `rdx`. Restituisce in `rax` il valore, sostituito dal minimo se è più piccolo e dal massimo se è più grande.

```inizio
section .text
global _start

limita:
    mov rax, rdi
    ret

_start:
    mov rdi, 150
    mov rsi, 0
    mov rdx, 100
    call limita

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

limita:
    mov rax, rdi
    cmp rax, rsi
    jge .controlla_massimo
    mov rax, rsi
.controlla_massimo:
    cmp rax, rdx
    jle .fine
    mov rax, rdx
.fine:
    ret

_start:
    mov rdi, 150
    mov rsi, 0
    mov rdx, 100
    call limita

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

limita:
    mov rax, rdi
    cmp rax, rsi
    cmovg rax, rsi
    cmp rax, rdx
    cmovl rax, rdx
    ret

_start:
    mov rax, 60
    syscall
```
```prova nome="Il valore supera il massimo" chiama=limita rdi=150 rsi=0 rdx=100 atteso-rax=100
```
```prova nome="Il valore è sotto il minimo" chiama=limita rdi=-7 rsi=0 rdx=100 atteso-rax=0
```
```prova nome="Il valore è nell’intervallo" chiama=limita rdi=42 rsi=0 rdx=100 atteso-rax=42
```
```prova nome="Il minimo è diverso da zero" chiama=limita rdi=5 rsi=10 rdx=20 atteso-rax=10
```
```prova nome="Un intervallo di numeri negativi" chiama=limita rdi=-50 rsi=-100 rdx=-60 atteso-rax=-60
```
```suggerimento
Sono due decisioni una dopo l’altra: prima il confronto con il minimo, poi quello con il massimo.
```
