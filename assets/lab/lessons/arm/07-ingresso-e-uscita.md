---
titolo: Ingresso e uscita
obiettivo: Scrivere e leggere attraverso il sistema operativo, convertire un numero in testo.
---
Un programma non accede direttamente allo schermo o alla tastiera: chiede un servizio al sistema operativo con l’istruzione `svc #0`. Il numero del servizio va in `x8`, gli argomenti in `x0`, `x1` e `x2`; la risposta torna in `x0`, gli altri registri restano come erano.

| Servizio | `x8` | `x0` | `x1` | `x2` |
|---|---|---|---|---|
| leggere | 63 | 0, la tastiera | indirizzo in cui scrivere | byte disponibili |
| scrivere | 64 | 1, lo schermo | indirizzo del testo | numero di byte |
| terminare | 93 | codice di uscita | | |

I numeri sono quelli di Linux su ARM. Su x86 lo stesso sistema usa 0, 1 e 60: un programma in assembly vale soltanto per il processore e per il sistema per cui è scritto.

```esempio
.data
testo:  .ascii "Benvenuti nel laboratorio\n"
        lunghezza = . - testo

.text
.global _start

_start:
    mov x0, #1
    ldr x1, =testo
    mov x2, #lunghezza
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
Benvenuti nel laboratorio
```

## Leggere una riga

Dopo la lettura `x0` contiene il numero di byte ricevuti, compreso il carattere di fine riga. Il programma seguente trasforma in maiuscole le lettere minuscole: nella codifica ASCII le due serie distano 32.

```esempio
.bss
riga:   .zero 100

.text
.global _start

_start:
    mov x0, #0                  // leggere dalla tastiera
    ldr x1, =riga
    mov x2, #100
    mov x8, #63
    svc #0
    mov x19, x0                 // quanti byte sono arrivati

    mov x3, #0
1:  cmp x3, x19
    b.ge 2f
    ldrb w4, [x1, x3]
    sub w5, w4, #'a'            // da 0 a 25 per una lettera minuscola
    cmp w5, #25
    b.hi 3f                     // senza segno: esclude anche i negativi
    sub w4, w4, #32
    strb w4, [x1, x3]
3:  add x3, x3, #1
    b 1b

2:  mov x0, #1
    mov x2, x19
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```ingresso
ciao, mondo 2026
```
```uscita
CIAO, MONDO 2026
```

Un solo confronto basta a stabilire se un carattere sta fra `a` e `z`: dopo la sottrazione i caratteri che vengono prima di `a` diventano numeri enormi, se letti senza segno.

## Da numero a testo

Lo schermo riceve caratteri, quindi un numero va convertito nelle sue cifre. Dividendo per 10 si ottiene come resto l’ultima cifra; sommando 48, il codice del carattere `0`, la si trasforma in un carattere. Le cifre emergono dall’ultima alla prima, per questo il testo si riempie partendo dal fondo.

```esempio
.bss
cifre:  .zero 20
fondo:

.text
.global _start

_start:
    mov x3, #4096               // numero da scrivere
    ldr x1, =fondo
    mov w4, #10                 // fine della riga
    strb w4, [x1, #-1]!
    mov x5, #10
1:  udiv x6, x3, x5             // quoziente
    msub x7, x6, x5, x3         // cifra
    add w7, w7, #'0'
    strb w7, [x1, #-1]!         // un posto indietro, poi scrive
    mov x3, x6
    cbnz x3, 1b

    ldr x2, =fondo
    sub x2, x2, x1              // numero di caratteri
    mov x0, #1
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
4096
```

## Esercizio: Eco {#eco}
Leggi una riga di al massimo 100 byte e scrivila due volte. Con l’ingresso `ciao` l’uscita contiene due righe, entrambe `ciao`. Scrivi soltanto i byte effettivamente letti.

```inizio
.bss
riga:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =riga
    mov x2, #100
    mov x8, #63
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.bss
riga:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =riga
    mov x2, #100
    mov x8, #63
    svc #0
    mov x2, x0                  // da qui in poi: i byte letti

    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #1
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.bss
riga:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =riga
    mov x2, #100
    mov x8, #63
    svc #0
    mov x2, x0
    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.bss
riga:   .zero 100

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =riga
    mov x2, #100
    mov x8, #63
    svc #0
    mov x0, #1
    mov x8, #64
    svc #0
    mov x0, #1
    svc #0
    mov x0, #0
    mov x8, #93
    svc #0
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
Dopo la lettura `x0` contiene il numero di byte: copialo in `x2` prima di usare `x0` per altro.
```

## Esercizio: Da testo a numero {#converti}
Scrivi la funzione `converti`, che riceve in `x0` l’indirizzo di un testo formato da cifre e terminato da un byte che non è una cifra, e restituisce in `x0` il numero corrispondente. Per ogni cifra il risultato si moltiplica per 10 e si aggiunge la cifra.

```inizio
.data
testo:  .asciz "1815"

.text
.global _start

converti:
    mov x0, #0
    ret

_start:
    ldr x0, =testo
    bl converti
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.data
testo:  .asciz "1815"

.text
.global _start

converti:
    mov x1, #0
    mov x2, #10
1:  ldrb w3, [x0], #1
    sub w3, w3, #'0'
    cmp w3, #9
    b.hi 2f                     // non è una cifra
    madd x1, x1, x2, x3
    b 1b
2:  mov x0, x1
    ret

_start:
    ldr x0, =testo
    bl converti
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.data
testo:  .asciz "1815"

.text
.global _start

converti:
    mov x1, #0
    mov x2, #10
1:  ldrb w3, [x0], #1
    cbz w3, 2f
    madd x1, x1, x2, x3
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Il testo 90210" chiama=_prova atteso-x0=90210
_prova:
    ldr x0, =_testo
    b converti
.data
_testo: .asciz "90210"
```
```verifica nome="Il testo 7 seguito dalla fine della riga" chiama=_prova atteso-x0=7
_prova:
    ldr x0, =_testo
    b converti
.data
_testo: .ascii "7\n5"
```
```verifica nome="Il registro x19 deve tornare come era" chiama=_prova x19=777 atteso-x0=305 atteso-x19=777
_prova:
    ldr x0, =_testo
    b converti
.data
_testo: .ascii "305 "
```
```suggerimento
`ldrb w3, [x0], #1` legge un carattere e passa al successivo; togliendo `'0'` si ottiene la cifra.
```
```suggerimento
Dopo la sottrazione un carattere che non è una cifra è maggiore di 9 se letto senza segno: basta un solo `b.hi`.
```
