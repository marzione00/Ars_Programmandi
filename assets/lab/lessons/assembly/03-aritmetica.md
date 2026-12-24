---
titolo: Aritmetica e flag
obiettivo: Moltiplicare, dividere e capire che cosa registrano i flag.
---
Oltre a somma e sottrazione, il processore fornisce la moltiplicazione, la divisione e alcune operazioni su un solo operando.

```esempio
; Moltiplica, aggiunge uno e cambia segno.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rbx, 6
    ; Lo moltiplica per 7: 42.
    imul rbx, 7
    ; inc aggiunge 1: 43.
    inc rbx
    ; Copia il risultato.
    mov r12, rbx
    ; neg cambia segno: −43.
    neg r12

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 43
r12 = -43
```

## La divisione

`idiv` usa registri fissi. Il dividendo occupa la coppia `rdx:rax`, 128 bit in tutto; il quoziente finisce in `rax`, il resto in `rdx`. Prima di dividere occorre estendere il segno di `rax` in `rdx` con `cqo`.

```esempio
; Trasforma 137 minuti in ore e minuti con una divisione.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da dividere va sempre in rax.
    mov rax, 137
    ; Riempie rdx con il segno di rax: la divisione usa i due registri insieme.
    cqo
    ; Il divisore.
    mov rcx, 60
    ; Divide: il quoziente va in rax, il resto in rdx.
    idiv rcx
    ; Il quoziente: 2 ore.
    mov rbx, rax
    ; Il resto: 17 minuti.
    mov r12, rdx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 2
r12 = 17
```

Se `rdx` contiene un valore rimasto da un calcolo precedente, il dividendo risulta enorme e la divisione fallisce. Per numeri senza segno si azzera `rdx` e si usa `div`.

```esempio errore="quoziente"
; Mostra un errore frequente: dividere senza avere preparato rdx.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Un valore rimasto da prima.
    mov rdx, 5
    ; Il numero che si voleva dividere.
    mov rax, 137
    ; Il divisore.
    mov rcx, 2
    ; Il numero diviso è in realtà 5 · 2^64 + 137: il quoziente non entra in rax e il processore ferma il programma.
    idiv rcx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```

## I flag

Dopo ogni operazione aritmetica il processore registra alcune proprietà del risultato in bit singoli, i flag.

| Flag | Vale 1 quando |
|---|---|
| `ZF` | il risultato è zero |
| `SF` | il risultato, letto con segno, è negativo |
| `CF` | l’operazione fra numeri senza segno ha prodotto un riporto o un prestito |
| `OF` | il risultato di un’operazione con segno non entra nel registro |

L’esempio somma 1 al massimo valore con segno a 8 bit. Eseguilo un passo alla volta e osserva i flag dopo `add`: `OF` e `SF` diventano 1, perché 127 + 1 non è rappresentabile e il risultato si legge come -128.

```esempio
; Supera il limite di un numero di 8 bit e lo scopre con un flag.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; 127 è il numero più grande con il segno in 8 bit.
    mov bl, 127
    ; Aggiunge 1: il risultato diventa −128 e il processore accende OF, il flag del traboccamento.
    add bl, 1
    ; Copia il flag in r12b: 1 significa che il limite è stato superato.
    seto r12b
    ; Estende il risultato a 64 bit conservandone il segno.
    movsx rbx, bl

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = -128
r12 = 1
```

I flag permettono di prendere decisioni, argomento della lezione successiva.

## Esercizio: Polinomio {#polinomio}
Scrivi la funzione `polinomio`, che riceve `x` in `rdi` e restituisce in `rax` il valore di $3x^2 - 5x + 2$.

```inizio
section .text
global _start

polinomio:
    mov rax, rdi
    ret

_start:
    mov rdi, 4
    call polinomio

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

polinomio:
    mov rax, rdi
    imul rax, rdi
    imul rax, 3
    imul rcx, rdi, 5
    sub rax, rcx
    add rax, 2
    ret

_start:
    mov rdi, 4
    call polinomio

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

polinomio:
    mov rax, rdi
    imul rax, 3
    imul rax, rax
    imul rcx, rdi, 5
    sub rax, rcx
    add rax, 2
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=polinomio rdi=4 atteso-rax=30
```
```prova chiama=polinomio rdi=0 atteso-rax=2
```
```prova chiama=polinomio rdi=-2 atteso-rax=24
```
```suggerimento
Calcola prima $x^2$ in `rax`, moltiplicalo per 3, poi calcola $5x$ in un altro registro.
```
```suggerimento
`imul rcx, rdi, 5` scrive in `rcx` il prodotto di `rdi` per 5.
```

## Esercizio: Media intera {#media}
Scrivi la funzione `media`, che riceve tre numeri con segno in `rdi`, `rsi` e `rdx` e restituisce in `rax` la loro media senza i decimali, come la calcola `idiv`: la media di -10, -1 e 0 è -3.

```inizio
section .text
global _start

media:
    ret

_start:
    mov rdi, 10
    mov rsi, 20
    mov rdx, 33
    call media

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

media:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    cqo
    mov rcx, 3
    idiv rcx
    ret

_start:
    mov rdi, 10
    mov rsi, 20
    mov rdx, 33
    call media

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

media:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    mov rdx, 0
    mov rcx, 3
    div rcx
    ret

_start:
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

media:
    mov rax, rdi
    add rax, rsi
    add rax, rdx
    mov rcx, 3
    idiv rcx
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=media rdi=10 rsi=20 rdx=33 atteso-rax=21
```
```prova nome="Una somma negativa" chiama=media rdi=-10 rsi=-20 rdx=0 atteso-rax=-10
```
```prova nome="La divisione ha un resto" chiama=media rdi=-10 rsi=-1 rdx=0 atteso-rax=-3
```
```suggerimento
`rdx` contiene il terzo numero: sommalo prima di preparare la divisione.
```
```suggerimento
Con numeri negativi serve `cqo` prima di `idiv`.
```
