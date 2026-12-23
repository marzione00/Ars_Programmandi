---
titolo: Bit e maschere
obiettivo: Isolare, impostare, spostare ed estrarre gruppi di bit.
---
Le operazioni logiche lavorano su ogni coppia di bit in modo indipendente. Combinate con un valore scelto apposta, detto maschera, permettono di agire su una parte del registro.

| Istruzione | Effetto | Uso tipico |
|---|---|---|
| `and` | 1 se entrambi i bit sono 1 | conservare i bit della maschera e azzerare gli altri |
| `orr` | 1 se almeno un bit è 1 | portare a 1 i bit della maschera |
| `eor` | 1 se i bit sono diversi | invertire i bit della maschera |
| `bic` | `and` con la maschera invertita | azzerare i bit della maschera |
| `mvn` | inverte ogni bit | |

```esempio
// Spegne, accende e inverte singoli bit.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Un numero scritto in base due.
    mov x1, #0b11010110
    // and conserva i bit dove il secondo numero ha 1: restano i quattro più bassi.
    and x19, x1, #0b00001111
    // orr accende i bit dove il secondo numero ha 1: qui l’ultimo.
    orr x20, x1, #0b00000001
    // eor inverte i bit dove il secondo numero ha 1: tutti e otto.
    eor x21, x1, #0b11111111

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0b0110
x20 = 0b11010111
x21 = 0b00101001
```

Un’istruzione di 32 bit non può contenere una maschera qualunque. Sono ammesse quelle formate da un gruppo di uno consecutivi, anche ripetuto: `0xff`, `0xf0`, `0x00ff00ff`. La maschera `0b101` va prima messa in un registro.

## Spostare i bit

`lsl` sposta i bit a sinistra e riempie con zeri: ogni posizione equivale a una moltiplicazione per 2. `lsr` li sposta a destra e divide per 2 un numero senza segno; `asr` conserva il segno; `ror` li fa rientrare dall’altra parte.

```esempio
// Moltiplica, divide e ruota spostando i bit.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov x1, #5
    // Tre posti a sinistra: 5 × 8 = 40.
    lsl x19, x1, #3
    // Un altro numero.
    mov x1, #200
    // Due posti a destra: 200 / 4 = 50.
    lsr x20, x1, #2
    // Un numero negativo.
    mov x1, #-40
    // asr conserva il segno: −40 / 8 = −5.
    asr x21, x1, #3
    // Gli otto bit più bassi a 1.
    mov w1, #0x000000ff
    // ror ruota: i bit che escono da una parte rientrano dall’altra.
    ror w22, w1, #4

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 40
x20 = 50
x21 = -5
x22 = 0xf000000f
```

## Campi di bit

Un colore può occupare tre byte: rosso, verde e blu. `ubfx` estrae un gruppo di bit in una sola istruzione, indicando da quale posizione comincia e quanti sono; `bfi` compie l’operazione opposta e lo inserisce.

```esempio
// Estrae il verde da un colore scritto in un solo numero, poi lo toglie.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Tre componenti di 8 bit: rosso 3A, verde 7F, blu C2.
    ldr w1, =0x3A7FC2
    // ubfx estrae otto bit a partire dal numero 8: il verde.
    ubfx w19, w1, #8, #8
    // Il valore da mettere al suo posto.
    mov w2, #0
    // bfi inserisce otto bit in quella posizione: il verde diventa zero.
    bfi w1, w2, #8, #8
    // Copia il colore senza verde.
    mov w20, w1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0x7F
x20 = 0x3A00C2
```

La stessa tecnica serve al processore per leggere le proprie istruzioni: i cinque bit più bassi indicano quasi sempre il registro di destinazione. La vista **Istruzioni** divide ogni istruzione nei suoi campi.

## Esercizio: Contare i bit {#conta}
Scrivi la funzione `conta`, che riceve un valore in `x0` e restituisce in `x0` quanti dei suoi 64 bit valgono 1.

```inizio
.text
.global _start

conta:
    mov x0, #0
    ret

_start:
    mov x0, #0b10110
    bl conta

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

conta:
    mov x1, #0
1:  cbz x0, 2f
    and x2, x0, #1              // bit meno significativo
    add x1, x1, x2
    lsr x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x0, #0b10110
    bl conta

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

conta:
    mov x1, #0
    mov x3, #32
1:  and x2, x0, #1
    add x1, x1, x2
    lsr x0, x0, #1
    subs x3, x3, #1
    b.ne 1b
    mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=conta x0=0b10110 atteso-x0=3
```
```prova chiama=conta x0=0 atteso-x0=0
```
```prova nome="Tutti i bit a 1" chiama=conta x0=-1 atteso-x0=64
```
```prova nome="Il registro x19 deve tornare come era" chiama=conta x0=0x8000000000000001 x19=777 atteso-x0=2 atteso-x19=777
```
```suggerimento
A ogni giro somma il bit più basso, ottenuto con `and`, e sposta il valore di una posizione a destra.
```
```suggerimento
Con `lsr` entrano zeri da sinistra, quindi il valore diventa zero in 64 giri al massimo. Con `asr` un numero negativo non si azzererebbe mai.
```

## Esercizio: Potenza di due {#potenza}
Scrivi la funzione `potenza2`, che restituisce in `x0` 1 se il valore in `x0`, senza segno, è una potenza di 2, altrimenti 0. Un numero maggiore di zero è una potenza di 2 quando ha un solo bit a 1, e in questo caso `n AND (n - 1)` vale 0.

```inizio
.text
.global _start

potenza2:
    mov x0, #0
    ret

_start:
    mov x0, #64
    bl potenza2

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

potenza2:
    cbz x0, 1f
    sub x1, x0, #1
    tst x0, x1
    cset x0, eq
1:  ret

_start:
    mov x0, #64
    bl potenza2

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

potenza2:
    sub x1, x0, #1
    tst x0, x1
    cset x0, eq
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=potenza2 x0=64 atteso-x0=1
```
```prova chiama=potenza2 x0=96 atteso-x0=0
```
```prova chiama=potenza2 x0=1 atteso-x0=1
```
```prova nome="Lo zero non è una potenza di 2" chiama=potenza2 x0=0 atteso-x0=0
```
```prova nome="La potenza più grande" chiama=potenza2 x0=0x8000000000000000 atteso-x0=1
```
```prova nome="Due bit lontani" chiama=potenza2 x0=0x8000000000000001 atteso-x0=0
```
```suggerimento
Tratta a parte il caso dello zero, poi usa `tst` fra il numero e il numero diminuito di uno. `cset` trasforma il flag in 1 o 0.
```
