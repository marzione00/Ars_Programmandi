---
titolo: Cicli e array
obiettivo: Ripetere un gruppo di istruzioni e percorrere una sequenza di valori.
---
Un ciclo è un salto all’indietro. Servono un contatore, le istruzioni da ripetere e una condizione che, prima o poi, smetta di essere vera.

```esempio
section .text
global _start

_start:
    mov rbx, 0          ; somma
    mov rcx, 1          ; contatore
giro:
    add rbx, rcx
    inc rcx
    cmp rcx, 100
    jle giro            ; finché rcx <= 100

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 5050
```

Fai clic sul numero di una riga per inserire un punto di arresto, poi premi **Esegui**: il programma si ferma ogni volta che arriva a quella riga e **Riprendi** lo fa proseguire. È il modo più comodo di osservare un ciclo giro dopo giro.

## Percorrere un array

L’elemento di indice `i` si trova all’indirizzo iniziale più `i` volte la dimensione di un elemento. Con valori da otto byte la scrittura è `[v + rcx*8]`.

```esempio
section .data
    v dq 4, 9, 1, 7, 3
    quanti equ ($ - v) / 8      ; numero di elementi, calcolato dall'assemblatore

section .text
global _start

_start:
    mov rbx, [v]                ; il più grande visto finora
    mov rcx, 1
giro:
    cmp rcx, quanti
    jge fine
    mov rdx, [v + rcx*8]
    cmp rdx, rbx
    jle avanti
    mov rbx, rdx
avanti:
    inc rcx
    jmp giro
fine:
    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 9
```

Il simbolo `$` indica la posizione corrente: la differenza `$ - v` è il numero di byte occupati dall’array. Il controllo si trova all’inizio del ciclo, quindi il programma è corretto anche quando non resta alcun elemento da esaminare.

## Etichette locali

Un’etichetta che comincia con un punto appartiene all’ultima etichetta principale. Due funzioni possono quindi contenere entrambe un’etichetta `.giro` senza confondersi.

## Esercizio: Somma di un array {#somma}
Scrivi la funzione `somma`, che riceve in `rdi` l’indirizzo di un array di valori da otto byte e in `rsi` il numero di elementi, e restituisce in `rax` la somma. Per un array senza elementi il risultato è 0.

```inizio
section .data
    dati dq 5, 10, 15

section .text
global _start

somma:
    mov rax, 0
    ret

_start:
    mov rdi, dati
    mov rsi, 3
    call somma

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    dati dq 5, 10, 15

section .text
global _start

somma:
    mov rax, 0
    mov rcx, 0
.giro:
    cmp rcx, rsi
    jge .fine
    add rax, [rdi + rcx*8]
    inc rcx
    jmp .giro
.fine:
    ret

_start:
    mov rdi, dati
    mov rsi, 3
    call somma

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    dati dq 5, 10, 15

section .text
global _start

somma:
    mov rax, 0
    mov rcx, 0
.giro:
    add rax, [rdi + rcx*8]
    inc rcx
    cmp rcx, rsi
    jl .giro
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .data
    dati dq 5, 10, 15

section .text
global _start

somma:
    mov rax, 0
    mov rcx, 0
.giro:
    cmp rcx, rsi
    jg .fine
    add rax, [rdi + rcx*8]
    inc rcx
    jmp .giro
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Quattro elementi: 100, -30, 7, 1" chiama=_prova atteso-rax=78
_prova:
    mov rdi, _dati
    mov rsi, 4
    jmp somma
section .data
_dati dq 100, -30, 7, 1, 5000
```
```verifica nome="Nessun elemento" chiama=_prova atteso-rax=0
_prova:
    mov rdi, _dati
    mov rsi, 0
    jmp somma
section .data
_dati dq 5000, 5000
```
```verifica nome="Un solo elemento" chiama=_prova atteso-rax=5000000000
_prova:
    mov rdi, _dati
    mov rsi, 1
    jmp somma
section .data
_dati dq 5000000000, 1
```
```suggerimento
Parti da `rcx = 0` e controlla all’inizio del ciclo se `rcx` ha raggiunto `rsi`.
```
```suggerimento
L’elemento di indice `rcx` è `[rdi + rcx*8]`.
```

## Esercizio: Contare i valori negativi {#negativi}
Scrivi la funzione `negativi`, che riceve in `rdi` l’indirizzo di un array di valori con segno da **quattro** byte e in `rsi` il numero di elementi, e restituisce in `rax` quanti elementi sono negativi.

```inizio
section .data
    dati dd 3, -1, 0, -8

section .text
global _start

negativi:
    mov rax, 0
    ret

_start:
    mov rdi, dati
    mov rsi, 4
    call negativi

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .data
    dati dd 3, -1, 0, -8

section .text
global _start

negativi:
    mov rax, 0
    mov rcx, 0
.giro:
    cmp rcx, rsi
    jge .fine
    cmp dword [rdi + rcx*4], 0
    jge .avanti
    inc rax
.avanti:
    inc rcx
    jmp .giro
.fine:
    ret

_start:
    mov rdi, dati
    mov rsi, 4
    call negativi

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .data
    dati dd 3, -1, 0, -8

section .text
global _start

negativi:
    mov rax, 0
    mov rcx, 0
.giro:
    cmp rcx, rsi
    jge .fine
    cmp qword [rdi + rcx*8], 0
    jge .avanti
    inc rax
.avanti:
    inc rcx
    jmp .giro
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Gli elementi 3, -1, 0, -8, -2" chiama=_prova atteso-rax=3
_prova:
    mov rdi, _dati
    mov rsi, 5
    jmp negativi
section .data
_dati dd 3, -1, 0, -8, -2, -7, -7, -7, -7, -7
```
```verifica nome="Nessun valore negativo" chiama=_prova atteso-rax=0
_prova:
    mov rdi, _dati
    mov rsi, 3
    jmp negativi
section .data
_dati dd 0, 1, 2, -3
```
```suggerimento
Gli elementi occupano quattro byte: la scala è 4 e la dimensione da indicare è `dword`.
```
