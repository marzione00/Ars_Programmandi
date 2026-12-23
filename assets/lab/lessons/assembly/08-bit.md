---
titolo: Bit e maschere
obiettivo: Isolare, impostare e spostare singoli bit.
---
Le operazioni logiche lavorano su ogni coppia di bit in modo indipendente. Combinate con un valore scelto apposta, detto maschera, permettono di agire su una parte del registro.

| Istruzione | Effetto | Uso tipico |
|---|---|---|
| `and` | 1 se entrambi i bit sono 1 | conservare i bit della maschera e azzerare gli altri |
| `or` | 1 se almeno un bit è 1 | portare a 1 i bit della maschera |
| `xor` | 1 se i bit sono diversi | invertire i bit della maschera |
| `not` | inverte ogni bit | |

```esempio
; Spegne, accende e inverte singoli bit.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Un numero scritto in base due.
    mov rbx, 0b11010110
    ; and conserva i bit dove il secondo numero ha 1: restano i quattro più bassi.
    and rbx, 0b00001111
    ; Lo stesso numero di partenza.
    mov r12, 0b11010110
    ; or accende i bit dove il secondo numero ha 1: qui l’ultimo.
    or r12, 0b00000001
    ; Ancora lo stesso numero.
    mov r13, 0b11010110
    ; xor inverte i bit dove il secondo numero ha 1: tutti e otto.
    xor r13, 0b11111111

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0b0110
r12 = 0b11010111
r13 = 0b00101001
```

`xor eax, eax` azzera tutto `rax`, perché scrivere la metà bassa azzera quella alta. È la forma più usata nei programmi reali: occupa meno byte di `mov rax, 0`.

## Spostare i bit

`shl` sposta i bit a sinistra e riempie con zeri: ogni posizione equivale a una moltiplicazione per 2. `shr` li sposta a destra e divide per 2 un numero senza segno; `sar` conserva il segno.

```esempio
; Moltiplica e divide per potenze di due spostando i bit.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero di partenza.
    mov rbx, 5
    ; Tre posti a sinistra: 5 × 8 = 40.
    shl rbx, 3
    ; Un altro numero.
    mov r12, 200
    ; Due posti a destra: 200 / 4 = 50.
    shr r12, 2
    ; Un numero negativo.
    mov r13, -40
    ; sar conserva il segno: −40 / 8 = −5.
    sar r13, 3

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 40
r12 = 50
r13 = -5
```

Quando il numero di posizioni non è noto in anticipo deve trovarsi in `cl`: `shl rax, cl`.

## Campi di bit

Un colore può occupare tre byte: rosso, verde e blu. Per estrarre il verde si spostano i bit di otto posizioni e si conservano gli otto bassi.

```esempio
; Estrae il verde da un colore scritto in un solo numero.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Tre componenti di 8 bit: rosso 3A, verde 7F, blu C2.
    mov rdi, 0x3A7FC2
    ; Copia il colore.
    mov rbx, rdi
    ; Sposta il verde negli otto bit più bassi.
    shr rbx, 8
    ; Spegne tutti gli altri bit: resta 7F.
    and rbx, 0xFF

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0x7F
```

## Esercizio: Contare i bit {#conta}
Scrivi la funzione `conta`, che riceve un valore in `rdi` e restituisce in `rax` quanti dei suoi 64 bit valgono 1. Non usare `popcnt`.

```inizio
section .text
global _start

conta:
    mov rax, 0
    ret

_start:
    mov rdi, 0b10110
    call conta

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

conta:
    mov rax, 0
.giro:
    test rdi, rdi
    jz .fine
    mov rcx, rdi
    and rcx, 1              ; bit meno significativo
    add rax, rcx
    shr rdi, 1
    jmp .giro
.fine:
    ret

_start:
    mov rdi, 0b10110
    call conta

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

conta:
    mov rax, 0
    mov rdx, 32
.giro:
    mov rcx, rdi
    and rcx, 1
    add rax, rcx
    shr rdi, 1
    dec rdx
    jnz .giro
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=conta rdi=0b10110 atteso-rax=3
```
```prova chiama=conta rdi=0 atteso-rax=0
```
```prova nome="Tutti i bit a 1" chiama=conta rdi=-1 atteso-rax=64
```
```prova nome="Il registro rbx deve tornare come era" chiama=conta rdi=0x8000000000000001 rbx=777 atteso-rax=2 atteso-rbx=777
```
```regola vieta="\bpopcnt\b"
Scrivi il conteggio con un ciclo, senza popcnt.
```
```suggerimento
A ogni giro somma il bit più basso, ottenuto con `and`, e sposta il valore di una posizione a destra.
```
```suggerimento
Con `shr` entrano zeri da sinistra, quindi il valore diventa zero in 64 giri al massimo. Con `sar` un numero negativo non si azzererebbe mai.
```

## Esercizio: Potenza di due {#potenza}
Scrivi la funzione `potenza2`, che restituisce in `rax` 1 se il valore in `rdi`, senza segno, è una potenza di 2, altrimenti 0. Un numero maggiore di zero è una potenza di 2 quando ha un solo bit a 1, e in questo caso `n AND (n - 1)` vale 0.

```inizio
section .text
global _start

potenza2:
    mov rax, 0
    ret

_start:
    mov rdi, 64
    call potenza2

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

potenza2:
    mov rax, 0
    test rdi, rdi
    jz .fine
    lea rcx, [rdi - 1]
    test rdi, rcx
    jnz .fine
    mov rax, 1
.fine:
    ret

_start:
    mov rdi, 64
    call potenza2

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

potenza2:
    mov rax, 0
    lea rcx, [rdi - 1]
    test rdi, rcx
    jnz .fine
    mov rax, 1
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=potenza2 rdi=64 atteso-rax=1
```
```prova chiama=potenza2 rdi=96 atteso-rax=0
```
```prova chiama=potenza2 rdi=1 atteso-rax=1
```
```prova nome="Lo zero non è una potenza di 2" chiama=potenza2 rdi=0 atteso-rax=0
```
```prova nome="La potenza più grande" chiama=potenza2 rdi=0x8000000000000000 atteso-rax=1
```
```prova nome="Due bit lontani" chiama=potenza2 rdi=0x8000000000000001 rbx=777 atteso-rax=0 atteso-rbx=777
```
```suggerimento
Tratta a parte il caso dello zero, poi usa `test` fra il numero e il numero diminuito di uno.
```
