---
titolo: Registri e istruzioni
obiettivo: Eseguire un programma un’istruzione alla volta e leggere i registri.
---
Il processore esegue istruzioni elementari: copia un valore, somma due numeri, passa a un’altra istruzione. L’assembly le rappresenta con un nome breve seguito dagli operandi. I valori su cui lavora si trovano nei registri, sedici celle da 64 bit interne al processore.

```esempio
; Due calcoli con i registri, le caselle in cui il processore tiene i numeri su cui lavora.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Mette 7 nel registro rax.
    mov rax, 7
    ; Mette 5 nel registro rbx.
    mov rbx, 5
    ; Aggiunge a rax il valore di rbx: rax diventa 12.
    add rax, rbx
    ; Toglie 2 da rbx: rbx diventa 3.
    sub rbx, 2

    ; Conserva il risultato in r12, perché rax servirà per terminare.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
r12 = 12
rbx = 3
```

Premi **Al rallentatore** per seguire il programma in un disegno: l’istruzione arriva dalla RAM, il controllo la riconosce, l’unità aritmetica (ALU) calcola, il risultato entra in un registro. **Passo** esegue un’istruzione e si ferma, **Indietro** la annulla. La riga evidenziata è la prossima da eseguire. Dopo **Esegui** la barra del tempo, nella scheda **Passo passo**, riporta a qualunque istruzione.

## Come si legge un’istruzione

`add rax, rbx` ha due operandi. Il primo è la destinazione: riceve il risultato e, in questo caso, fornisce anche uno dei due valori. Il secondo è l’origine e resta invariato. Un numero scritto direttamente si chiama valore immediato. Tutto ciò che segue il punto e virgola è un commento.

Un programma non termina da solo: deve chiederlo al sistema operativo con il servizio 60. In mancanza di questa richiesta il processore proseguirebbe oltre l’ultima istruzione.

## Un registro, quattro nomi

Ciascun registro si può usare per intero oppure in parte.

| 64 bit | 32 bit | 16 bit | 8 bit |
|---|---|---|---|
| `rax` | `eax` | `ax` | `al` |
| `rbx` | `ebx` | `bx` | `bl` |
| `rdi` | `edi` | `di` | `dil` |
| `r8` | `r8d` | `r8w` | `r8b` |

Scrivere nei 32 bit bassi azzera la metà alta del registro, scrivere in 8 o 16 bit lascia invariato il resto.

```esempio
; Mostra che cosa cambia quando si scrive in una parte soltanto di un registro.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero −1 ha tutti i 64 bit a 1.
    mov rbx, -1
    ; bl è il nome degli 8 bit più bassi di rbx: gli altri 56 restano com’erano.
    mov bl, 0
    ; Lo stesso valore di partenza in rcx.
    mov rcx, -1
    ; ecx è la metà bassa di rcx. Scrivere in una parte di 32 bit azzera anche la metà alta: è una regola del processore.
    mov ecx, 0

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = -256
```

Il registro `rcx`, alla fine, contiene un valore che il programma non gli ha assegnato: l’istruzione `syscall` lo usa per conservare l’indirizzo di ritorno. Per questo motivo i valori importanti si tengono in registri come `rbx` e `r12`.

## Esercizio: Un’espressione {#espressione}
Calcola in `rbx` il valore di `40 + 25 - 13`, usando `mov`, `add` e `sub`, poi termina il programma con codice 0.

```inizio
section .text
global _start

_start:
    mov rbx, 40

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .text
global _start

_start:
    mov rbx, 40
    add rbx, 25
    sub rbx, 13

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .text
global _start

_start:
    mov rbx, 40
    add rbx, 25
    mov rcx, 13
    sub rcx, rbx

    mov rax, 60
    mov rdi, 0
    syscall
```
```prova atteso-rbx=52 codice=0
```
```regola richiede="\badd\b"
Per la somma usa add.
```
```regola vieta="\b52\b"
Il risultato deve essere calcolato dalle istruzioni.
```
```regola richiede="\bsub\b"
Per la sottrazione usa sub.
```
```suggerimento
La destinazione è sempre il primo operando: `sub rbx, 13` toglie 13 da `rbx`.
```

## Esercizio: Scambiare due registri {#scambio}
Scrivi la funzione `scambia`, che scambia i contenuti di `rdi` e `rsi` usando un terzo registro. La funzione termina con `ret`. Non usare `xchg`.

```inizio
section .text
global _start

scambia:
    ret

_start:
    mov rdi, 3
    mov rsi, 8
    call scambia

    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

scambia:
    mov rax, rdi
    mov rdi, rsi
    mov rsi, rax
    ret

_start:
    mov rdi, 3
    mov rsi, 8
    call scambia

    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

scambia:
    mov rdi, rsi
    mov rsi, rdi
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=scambia rdi=3 rsi=8 atteso-rdi=8 atteso-rsi=3
```
```prova chiama=scambia rdi=-1 rsi=1000000000000 atteso-rdi=1000000000000 atteso-rsi=-1
```
```regola vieta="\bxchg\b"
L’esercizio chiede di usare soltanto mov.
```
```suggerimento
Dopo `mov rdi, rsi` il vecchio valore di `rdi` è perduto: va conservato prima in un altro registro, per esempio `rax`.
```
