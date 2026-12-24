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
; Scrive un testo sullo schermo chiedendolo al sistema operativo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; db mette in memoria i caratteri uno dopo l’altro; 10 è il codice che manda a capo.
    testo db "Benvenuti nel laboratorio", 10
    ; $ è il punto attuale: meno l’inizio dà la lunghezza del testo.
    lunghezza equ $ - testo

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Dove: 1 è lo schermo.
    mov rdi, 1
    ; L’indirizzo del testo.
    mov rsi, testo
    ; Quanti byte scrivere.
    mov rdx, lunghezza
    ; Passa la richiesta al sistema operativo.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
Benvenuti nel laboratorio
```

`syscall` modifica `rcx` e `r11`: un contatore tenuto in `rcx` va salvato prima della chiamata.

## Leggere una riga

Dopo la lettura `rax` contiene il numero di byte ricevuti, compreso il carattere di fine riga. Il programma seguente trasforma in maiuscole le lettere minuscole: nella codifica ASCII le due serie distano 32.

```esempio
; Legge una riga dalla tastiera e la riscrive in maiuscolo.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
    ; Lo spazio per cento caratteri.
    riga resb 100

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Da dove: 0 è la tastiera.
    mov rdi, 0
    ; Dove mettere i caratteri.
    mov rsi, riga
    ; Al massimo cento.
    mov rdx, 100
    ; Aspetta la riga.
    syscall
    ; rax dice quanti byte sono arrivati: li conserva.
    mov r12, rax

    ; L’indice del carattere da esaminare.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Confronta l’indice con il numero dei caratteri.
    cmp rcx, r12
    ; Se sono finiti va a scrivere.
    jge .scrivi
    ; Legge un carattere.
    mov al, [riga + rcx]
    ; Lo confronta con la lettera a.
    cmp al, 'a'
    ; Se viene prima non è una minuscola.
    jb .avanti
    ; Lo confronta con la lettera z.
    cmp al, 'z'
    ; Se viene dopo non è una minuscola.
    ja .avanti
    ; Fra una minuscola e la sua maiuscola ci sono 32 posti.
    sub byte [riga + rcx], 32
; Il carattere è a posto.
.avanti:
    ; Passa al seguente.
    inc rcx
    ; Continua.
    jmp .giro

; La riga è pronta.
.scrivi:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’indirizzo della riga.
    mov rsi, riga
    ; Tanti caratteri quanti ne sono arrivati.
    mov rdx, r12
    ; Passa la richiesta.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
; Scrive un numero: prima lo trasforma in caratteri, una cifra alla volta.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
    ; Lo spazio per le cifre.
    cifre resb 20

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da scrivere.
    mov rax, 4096
    ; L’indirizzo dell’ultimo byte dello spazio: le cifre si trovano da destra a sinistra.
    lea rsi, [cifre + 19]
    ; In fondo mette l’a capo.
    mov byte [rsi], 10
    ; Dividere per 10 separa l’ultima cifra.
    mov rcx, 10
; L’inizio del ciclo.
.giro:
    ; Azzera la parte alta del numero da dividere.
    mov rdx, 0
    ; In rax resta il quoziente, in rdx la cifra.
    div rcx
    ; Dal valore della cifra al suo carattere.
    add dl, '0'
    ; Arretra di un byte.
    dec rsi
    ; Scrive il carattere in memoria.
    mov [rsi], dl
    ; Controlla se restano cifre.
    test rax, rax
    ; Se il quoziente non è zero continua.
    jnz .giro

    ; La fine dello spazio…
    mov rdx, cifre + 20
    ; … meno l’inizio delle cifre dà il numero dei caratteri.
    sub rdx, rsi
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Passa la richiesta; rsi indica già la prima cifra.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
