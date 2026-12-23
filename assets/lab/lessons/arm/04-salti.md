---
titolo: Confronti e salti
obiettivo: Costruire una decisione con cmp, i salti condizionati e csel.
---
Il processore esegue le istruzioni nell’ordine in cui sono scritte, finché un salto non indica un altro punto. `b` salta sempre; `b.lt`, `b.eq` e gli altri salti condizionati leggono i flag e saltano soltanto se la condizione è vera. `cmp a, b` prepara i flag calcolando `a - b` senza conservare il risultato.

```esempio
// Trova il maggiore di due numeri con un salto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x0, #12
    // Il secondo numero.
    mov x1, #30
    // Per ora si suppone che il primo sia il maggiore.
    mov x19, x0
    // Confronta il secondo con quello scelto: cmp accende i flag.
    cmp x1, x19
    // b.le salta se il secondo non è più grande: non c’è altro da fare.
    b.le fine
    // Altrimenti il maggiore è il secondo.
    mov x19, x1
// Un’etichetta: il nome di questo punto del programma.
fine:
    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 30
```

| Condizione | Con segno | Senza segno |
|---|---|---|
| uguale, diverso | `b.eq`, `b.ne` | `b.eq`, `b.ne` |
| minore | `b.lt` | `b.lo` |
| minore o uguale | `b.le` | `b.ls` |
| maggiore | `b.gt` | `b.hi` |
| maggiore o uguale | `b.ge` | `b.hs` |

La distinzione è necessaria perché gli stessi bit possono rappresentare numeri diversi: il valore con tutti i bit a uno è -1 se letto con segno, il più grande possibile se letto senza segno.

## Confrontare con zero

Il confronto con zero è così frequente da avere istruzioni proprie: `cbz` salta se il registro è zero, `cbnz` se non lo è. `tbz` e `tbnz` controllano un solo bit. Nessuna di esse usa i flag.

```esempio
// Dice se un numero è dispari guardando il suo ultimo bit.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da esaminare.
    mov x0, #17
    // tbz salta se il bit indicato vale zero: il bit 0 è zero nei numeri pari.
    tbz x0, #0, pari
    // Si arriva qui se il numero è dispari.
    mov x19, #1
    // Salta oltre l’altro caso.
    b fine
// Il caso del numero pari.
pari:
    // La risposta è 0.
    mov x19, #0
// Qui i due casi si riuniscono.
fine:
    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
```

La struttura «se… altrimenti» richiede due salti: uno condizionato, che porta al secondo caso, e uno incondizionato, che al termine del primo caso evita di eseguire anche il secondo.

## Scegliere senza saltare

`csel` copia uno di due registri secondo una condizione. `cset` scrive 1 o 0. Il primo esempio diventa più breve e l’esecuzione percorre sempre la stessa strada:

```esempio
// Trova il maggiore di due numeri senza salti.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x0, #12
    // Il secondo numero.
    mov x1, #30
    // Li confronta.
    cmp x0, x1
    // csel sceglie il primo se è maggiore, altrimenti il secondo.
    csel x19, x0, x1, gt
    // cset mette 1 se erano uguali, altrimenti 0.
    cset x20, eq

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 30
x20 = 0
```

Un processore reale prova a indovinare l’esito dei salti prima di conoscerlo, e un errore gli costa una decina di cicli. Con `csel` non c’è nulla da indovinare: conviene quando la scelta dipende da dati irregolari.

## Esercizio: Valore assoluto {#assoluto}
Scrivi la funzione `assoluto`, che riceve un numero con segno in `x0` e restituisce in `x0` il suo valore assoluto.

```inizio
.text
.global _start

assoluto:
    ret

_start:
    mov x0, #-9
    bl assoluto

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

assoluto:
    cmp x0, #0
    b.ge 1f
    neg x0, x0
1:  ret

_start:
    mov x0, #-9
    bl assoluto

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

assoluto:
    neg x0, x0
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

assoluto:
    cmp x0, #0
    b.hs 1f
    neg x0, x0
1:  ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=assoluto x0=-9 atteso-x0=9
```
```prova chiama=assoluto x0=14 atteso-x0=14
```
```prova chiama=assoluto x0=0 atteso-x0=0
```
```prova nome="Un numero che non entra in 32 bit" chiama=assoluto x0=-5000000000 atteso-x0=5000000000
```
```suggerimento
Se il numero è maggiore o uguale a zero salta l’istruzione `neg`.
```
```suggerimento
L’etichetta numerica `1:` si raggiunge con `1f` se si trova più avanti, con `1b` se si trova prima.
```

## Esercizio: Limitare un valore {#limita}
Scrivi la funzione `limita`, che riceve un valore in `x0`, un minimo in `x1` e un massimo in `x2`. Restituisce in `x0` il valore, sostituito dal minimo se è più piccolo e dal massimo se è più grande.

```inizio
.text
.global _start

limita:
    ret

_start:
    mov x0, #150
    mov x1, #0
    mov x2, #100
    bl limita

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

limita:
    cmp x0, x1
    csel x0, x1, x0, lt
    cmp x0, x2
    csel x0, x2, x0, gt
    ret

_start:
    mov x0, #150
    mov x1, #0
    mov x2, #100
    bl limita

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

limita:
    cmp x0, x1
    csel x0, x1, x0, gt
    cmp x0, x2
    csel x0, x2, x0, lt
    ret

_start:
    mov x8, #93
    svc #0
```
```prova nome="Il valore supera il massimo" chiama=limita x0=150 x1=0 x2=100 atteso-x0=100
```
```prova nome="Il valore è sotto il minimo" chiama=limita x0=-7 x1=0 x2=100 atteso-x0=0
```
```prova nome="Il valore è nell’intervallo" chiama=limita x0=42 x1=0 x2=100 atteso-x0=42
```
```prova nome="Un intervallo di numeri negativi" chiama=limita x0=-50 x1=-100 x2=-60 atteso-x0=-60
```
```suggerimento
Sono due decisioni una dopo l’altra: prima il confronto con il minimo, poi quello con il massimo.
```
```suggerimento
`csel x0, x1, x0, lt` copia `x1` in `x0` se la condizione è vera, altrimenti lascia `x0` com’è.
```
