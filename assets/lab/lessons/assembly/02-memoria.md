---
titolo: Dati e memoria
obiettivo: Dichiarare dati, leggerli e scriverli con le parentesi quadre.
---
I registri sono pochi, quindi i dati di un programma stanno in memoria. La sezione `.data` contiene i valori iniziali, la sezione `.bss` riserva spazio inizialmente nullo. Un’etichetta dà un nome all’indirizzo del dato che la segue.

```esempio
; Legge due valori dalla memoria, calcola la differenza e la scrive in memoria.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; dq riserva otto byte che contengono 42; prezzo è il nome del loro indirizzo.
    prezzo dq 42
    ; Altri otto byte, che contengono 7.
    sconto dq 7

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
    ; resq 1 riserva lo spazio per un valore di otto byte.
    finale resq 1

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Le parentesi quadre significano «il contenuto di»: legge 42.
    mov rax, [prezzo]
    ; Toglie il contenuto di sconto.
    sub rax, [sconto]
    ; Scrive il risultato in memoria.
    mov [finale], rax

    ; Lo rilegge, per controllo.
    mov rbx, [finale]
    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 35
```

Le parentesi quadre distinguono il contenuto dall’indirizzo: `mov rax, [prezzo]` copia il valore 42, `mov rax, prezzo` copia l’indirizzo in cui quel valore si trova.

| Dichiarazione | Dimensione di ogni valore | Spazio riservato |
|---|---|---|
| `db` | 1 byte | `resb` |
| `dw` | 2 byte | `resw` |
| `dd` | 4 byte | `resd` |
| `dq` | 8 byte | `resq` |

## Indirizzi calcolati

Dentro le parentesi si può scrivere una somma: un registro di base, un indice moltiplicato per 1, 2, 4 o 8, e una costante.

```esempio
; Raggiunge gli elementi di un array calcolandone l’indirizzo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; Quattro valori consecutivi, di otto byte ciascuno.
    v dq 10, 20, 30, 40

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il secondo elemento comincia otto byte dopo il primo.
    mov rbx, [v + 8]
    ; L’indice dell’elemento voluto, contando da 0.
    mov rcx, 3
    ; Il processore calcola l’indirizzo: inizio più indice per 8.
    mov r12, [v + rcx*8]
    ; lea esegue soltanto il calcolo, senza leggere la memoria: 3 + 3 × 4.
    lea r13, [rcx + rcx*4]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 20
r12 = 40
r13 = 15
```

`lea` calcola l’indirizzo e lo consegna senza leggere la memoria; è utile anche per semplici operazioni aritmetiche.

## Dimensione e ordine dei byte

Quando nessun operando è un registro la dimensione va indicata: `mov byte [r], 1` scrive un byte, `mov qword [r], 1` ne scrive otto. Un valore di più byte è conservato a partire dal byte meno significativo, secondo l’ordine detto little endian.

```esempio
; Mostra in quale ordine stanno in memoria i byte di un numero.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; dd riserva quattro byte.
    n dd 0x11223344

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; movzx legge un byte e riempie di zeri il resto: il primo in memoria è 0x44, il meno importante.
    movzx rbx, byte [n]
    ; L’ultimo in memoria è 0x11, il più importante.
    movzx r12, byte [n + 3]
    ; Cambia un solo byte; la parola byte dice quanto scrivere.
    mov byte [n], 0
    ; Rilegge i quattro byte: è cambiata soltanto la fine del numero.
    mov r13d, [n]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0x44
r12 = 0x11
r13 = 0x11223300
```

`movzx` copia un valore piccolo in un registro più grande e riempie il resto con zeri; `movsx` conserva invece il segno.

## Un indirizzo non valido

Un registro usato fra parentesi quadre deve contenere un indirizzo. Se contiene altro, il sistema operativo interrompe il programma con un errore di segmentazione:

```esempio errore="indirizzo"
; Mostra che cosa accade leggendo a un indirizzo che non appartiene al programma.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Un numero qualunque.
    mov rbx, 5
    ; Lo usa come indirizzo: il sistema operativo ferma il programma.
    mov rax, [rbx]
    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```

## Esercizio: Somma di tre dati {#somma}
La funzione `somma` riceve in `rdi` l’indirizzo di tre valori consecutivi da otto byte e deve restituire in `rax` la loro somma.

```inizio
section .data
    dati dq 4, 9, 30

section .text
global _start

somma:
    mov rax, 0
    ret

_start:
    mov rdi, dati
    call somma

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    dati dq 4, 9, 30

section .text
global _start

somma:
    mov rax, [rdi]
    add rax, [rdi + 8]
    add rax, [rdi + 16]
    ret

_start:
    mov rdi, dati
    call somma

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    dati dq 4, 9, 30

section .text
global _start

somma:
    mov rax, [rdi]
    add rax, [rdi + 1]
    add rax, [rdi + 2]
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .data
    dati dq 4, 9, 30

section .text
global _start

somma:
    mov rax, [dati]
    add rax, [dati + 8]
    add rax, [dati + 16]
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Somma di 100, -30 e 7" chiama=_prova atteso-rax=77
_prova:
    mov rdi, _dati
    jmp somma
section .data
_dati dq 100, -30, 7
```
```verifica nome="Valori che non entrano in quattro byte" chiama=_prova atteso-rax=15000000001
_prova:
    mov rdi, _dati
    jmp somma
section .data
_dati dq 5000000000, 1, 10000000000
```
```suggerimento
Ogni valore occupa otto byte, quindi il secondo si trova a `rdi + 8`.
```
```suggerimento
Usa l’indirizzo che arriva in `rdi`: la verifica passa altri dati.
```

## Esercizio: Invertire i byte {#byte}
La funzione `inverti` riceve in `rdi` l’indirizzo di quattro byte e ne inverte l’ordine in memoria: il primo diventa l’ultimo, il secondo diventa il terzo. Usa registri da 8 bit.

```inizio
section .data
    quattro db 1, 2, 3, 4

section .text
global _start

inverti:
    ret

_start:
    mov rdi, quattro
    call inverti
    mov ebx, [quattro]

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .data
    quattro db 1, 2, 3, 4

section .text
global _start

inverti:
    mov al, [rdi]
    mov cl, [rdi + 3]
    mov [rdi], cl
    mov [rdi + 3], al
    mov al, [rdi + 1]
    mov cl, [rdi + 2]
    mov [rdi + 1], cl
    mov [rdi + 2], al
    ret

_start:
    mov rdi, quattro
    call inverti
    mov ebx, [quattro]

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .data
    quattro db 1, 2, 3, 4

section .text
global _start

inverti:
    mov al, [rdi]
    mov cl, [rdi + 3]
    mov [rdi], cl
    mov [rdi + 3], al
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="I byte 0x11, 0x22, 0x33, 0x44" chiama=_prova atteso-rax=0x11223344
_prova:
    mov rdi, _dati
    call inverti
    mov eax, [_dati]
    ret
section .data
_dati db 0x11, 0x22, 0x33, 0x44, 0x55
```
```verifica nome="Il byte successivo resta invariato" chiama=_prova atteso-rax=0x55
_prova:
    mov rdi, _dati
    call inverti
    movzx eax, byte [_dati + 4]
    ret
section .data
_dati db 0x11, 0x22, 0x33, 0x44, 0x55
```
```suggerimento
Leggi in due registri i byte da scambiare, per esempio `al` e `cl`, poi scrivili nelle posizioni opposte.
```
