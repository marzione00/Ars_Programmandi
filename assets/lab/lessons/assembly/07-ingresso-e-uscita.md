---
titolo: Ingresso e uscita
obiettivo: Scrivere e leggere attraverso il sistema operativo, convertire un numero in testo.
---
Un programma non accede direttamente allo schermo o alla tastiera: chiede un servizio al sistema operativo con l’istruzione `syscall`. Il numero del servizio va in `rax`, gli argomenti in `rdi`, `rsi` e `rdx`; il risultato torna in `rax`.

| Servizio | `rax` | `rdi` | `rsi` | `rdx` |
|---|---|---|---|---|
| leggere | 0 | 0, la tastiera | indirizzo in cui scrivere | byte disponibili |
| scrivere | 1 | 1, lo schermo | indirizzo del testo | numero di byte |
| terminare | 60 | codice di uscita | | |

```esempio
section .data
    testo db "Benvenuti nel laboratorio", 10    ; 10 è il carattere di fine riga
    lunghezza equ $ - testo

section .text
global _start

_start:
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, lunghezza
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
Benvenuti nel laboratorio
```

`syscall` modifica `rcx` e `r11`: un contatore tenuto in `rcx` va salvato prima della chiamata.

## Leggere una riga

Dopo la lettura `rax` contiene il numero di byte ricevuti, compreso il carattere di fine riga. Il programma seguente trasforma in maiuscole le lettere minuscole: nella codifica ASCII le due serie distano 32.

```esempio
section .bss
    riga resb 100

section .text
global _start

_start:
    mov rax, 0              ; leggere
    mov rdi, 0
    mov rsi, riga
    mov rdx, 100
    syscall
    mov r12, rax            ; quanti byte sono arrivati

    mov rcx, 0
.giro:
    cmp rcx, r12
    jge .scrivi
    mov al, [riga + rcx]
    cmp al, 'a'
    jb .avanti
    cmp al, 'z'
    ja .avanti
    sub byte [riga + rcx], 32
.avanti:
    inc rcx
    jmp .giro

.scrivi:
    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, r12
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```ingresso
ciao, mondo 2026
```
```uscita
CIAO, MONDO 2026
```

## Da numero a testo

Lo schermo riceve caratteri, quindi un numero va convertito nelle sue cifre. Dividendo per 10 si ottiene come resto l’ultima cifra; sommando 48, il codice del carattere `0`, la si trasforma in un carattere. Le cifre emergono dall’ultima alla prima, per questo il testo si riempie partendo dal fondo.

```esempio
section .bss
    cifre resb 20

section .text
global _start

_start:
    mov rax, 4096           ; numero da scrivere
    lea rsi, [cifre + 19]
    mov byte [rsi], 10      ; fine della riga
    mov rcx, 10
.giro:
    mov rdx, 0
    div rcx                 ; rax = quoziente, rdx = cifra
    add dl, '0'
    dec rsi
    mov [rsi], dl
    test rax, rax
    jnz .giro

    mov rdx, cifre + 20
    sub rdx, rsi            ; numero di caratteri
    mov rax, 1
    mov rdi, 1
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
4096
```

## Esercizio: Eco {#eco}
Leggi una riga di al massimo 100 byte e scrivila due volte. Con l’ingresso `ciao` l’uscita contiene due righe, entrambe `ciao`. Scrivi soltanto i byte effettivamente letti.

```inizio
section .bss
    riga resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, riga
    mov rdx, 100
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .bss
    riga resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, riga
    mov rdx, 100
    syscall
    mov rbx, rax

    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, rbx
    syscall

    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, rbx
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .bss
    riga resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, riga
    mov rdx, 100
    syscall
    mov rdx, rax
    mov rax, 1
    mov rdi, 1
    syscall
    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .bss
    riga resb 100

section .text
global _start

_start:
    mov rax, 0
    mov rdi, 0
    mov rsi, riga
    mov rdx, 100
    syscall
    mov rax, 1
    mov rdi, 1
    mov rdx, 100
    syscall
    mov rax, 1
    syscall
    mov rax, 60
    mov rdi, 0
    syscall
```
```prova ingresso="ciao\n" codice=0
ciao
ciao
```
```prova ingresso="una riga con spazi\n" codice=0
una riga con spazi
una riga con spazi
```
```suggerimento
Dopo la lettura `rax` contiene il numero di byte: conservalo in `rbx`, che `syscall` non modifica.
```

## Esercizio: Da testo a numero {#converti}
Scrivi la funzione `converti`, che riceve in `rdi` l’indirizzo di un testo formato da cifre e terminato da un byte che non è una cifra, e restituisce in `rax` il numero corrispondente. Per ogni cifra il risultato si moltiplica per 10 e si aggiunge la cifra.

```inizio
section .data
    testo db "1815", 0

section .text
global _start

converti:
    mov rax, 0
    ret

_start:
    mov rdi, testo
    call converti
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```soluzione
section .data
    testo db "1815", 0

section .text
global _start

converti:
    mov rax, 0
.giro:
    movzx rcx, byte [rdi]
    sub rcx, '0'
    cmp rcx, 9
    ja .fine                ; non è una cifra
    imul rax, 10
    add rax, rcx
    inc rdi
    jmp .giro
.fine:
    ret

_start:
    mov rdi, testo
    call converti
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```sbagliata
section .data
    testo db "1815", 0

section .text
global _start

converti:
    mov rax, 0
.giro:
    movzx rcx, byte [rdi]
    cmp rcx, 0
    je .fine
    imul rax, 10
    add rax, rcx
    inc rdi
    jmp .giro
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```verifica nome="Il testo 90210" chiama=_prova atteso-rax=90210
_prova:
    mov rdi, _testo
    jmp converti
section .data
_testo db "90210", 0
```
```verifica nome="Il testo 7 seguito dalla fine della riga" chiama=_prova atteso-rax=7
_prova:
    mov rdi, _testo
    jmp converti
section .data
_testo db "7", 10, "5"
```
```verifica nome="Il registro rbx deve tornare come era" chiama=_prova rbx=777 atteso-rax=305 atteso-rbx=777
_prova:
    mov rdi, _testo
    jmp converti
section .data
_testo db "305 "
```
```suggerimento
`movzx rcx, byte [rdi]` legge un carattere; togliendo `'0'` si ottiene la cifra.
```
```suggerimento
Dopo la sottrazione un carattere che non è una cifra è maggiore di 9 se letto senza segno: basta un solo `ja`.
```
