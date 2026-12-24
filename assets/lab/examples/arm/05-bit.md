---
titolo: Bit
obiettivo: Maschere, campi, conteggi e piccoli trucchi.
---

## Accendere, spegnere, invertire {#maschere}
OR accende il bit 0, `bic` spegne il bit 4, XOR inverte il bit 1.

```esempio
// Cambia un solo bit di un numero alla volta con tre operazioni: accendere, spegnere, invertire.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // 0b introduce un numero scritto in base 2.
    mov x0, #0b11010110
    // orr con 1 accende l’ultimo bit e lascia gli altri come sono.
    orr x19, x0, #1
    // La maschera: ha acceso soltanto il bit da spegnere.
    mov x1, #0b00010000
    // bic spegne nel primo numero i bit accesi nella maschera.
    bic x20, x0, x1
    // eor inverte il bit indicato: qui era acceso e si spegne.
    eor x21, x0, #0b00000010

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 215
x20 = 198
x21 = 212
```

## Contare i bit a uno {#conta}
`n AND (n − 1)` spegne l’ultimo bit acceso: il ciclo compie un giro per ogni uno.

```esempio
// Conta i bit accesi di un numero spegnendone uno a ogni giro. Il conto finisce in x19.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da esaminare, con sei bit accesi.
    mov x0, #0b10110111
    // Il conto parte da zero.
    mov x19, #0
// L’inizio del ciclo: se il numero è diventato zero va alla fine.
1:  cbz x0, 2f
    // Calcola il numero meno 1.
    sub x1, x0, #1
    // and fra i due spegne il bit acceso più a destra.
    and x0, x0, x1
    // Conta un bit.
    add x19, x19, #1
    // Ricomincia.
    b 1b
// La fine.
2:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 6
```

## Estrarre e sostituire un campo {#colore}
`ubfx` estrae il verde da un colore, `bfi` lo sostituisce.

```esempio
// Un colore sta in tre byte: rosso, verde, blu. Il programma estrae il verde e poi lo sostituisce.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il colore in base 16: 3A è il rosso, 7F il verde, C2 il blu.
    ldr w0, =0x3A7FC2
    // ubfx prende 8 bit a partire dal numero 8: è il verde.
    ubfx w19, w0, #8, #8
    // Il nuovo valore del verde.
    mov w1, #0x10
    // bfi inserisce quegli 8 bit nello stesso posto senza toccare gli altri.
    bfi w0, w1, #8, #8
    // Conserva il colore modificato.
    mov w20, w0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 127
x20 = 3805378
```

## Potenza di due {#potenza}
Una potenza di due ha un solo bit acceso.

```esempio
// Controlla se un numero è una potenza di 2, cioè se ha un solo bit acceso. In x19 resta 1 se lo è.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da controllare.
    mov x0, #64
    // Calcola il numero meno 1: in una potenza di 2 tutti i bit più bassi si accendono.
    sub x1, x0, #1
    // tst guarda i bit in comune fra i due.
    tst x0, x1
    // Se non ce ne sono mette 1.
    cset x19, eq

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

## Quante cifre binarie {#cifre}
`clz` conta gli zeri iniziali: il resto dei 64 posti è occupato dal numero.

```esempio
// Conta quante cifre servono per scrivere 2026 in base 2.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero.
    mov x0, #2026
    // clz conta gli zeri prima del bit acceso più a sinistra.
    clz x1, x0
    // Un registro ha 64 bit.
    mov x2, #64
    // Togliendo gli zeri restano le cifre: 11.
    sub x19, x2, x1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 11
```

## Specchiare i bit {#specchio}
`rbit` rovescia l’ordine dei bit; insieme a `clz` trova il bit acceso più basso.

```esempio
// Rovescia l’ordine dei bit di un numero e usa il risultato per trovare il primo bit acceso da destra.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov w0, #0b1011000
    // rbit scambia il primo bit con l’ultimo, il secondo con il penultimo e così via.
    rbit w19, w0
    // Dopo il rovesciamento, gli zeri a sinistra sono quelli che stavano a destra: 3.
    clz w20, w19

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 436207616
x20 = 3
```

## Moltiplicare con gli spostamenti {#moltiplicare}
Il prodotto si ottiene sommando il primo numero spostato, una volta per ogni bit acceso del secondo.

```esempio
// Moltiplica 123 per 45 usando soltanto somme e spostamenti di bit, come si fa in colonna con le cifre 0 e 1.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo fattore.
    mov x0, #123
    // Il secondo fattore.
    mov x1, #45
    // Il risultato parte da zero.
    mov x19, #0
// L’inizio del ciclo: se il secondo fattore è finito va alla fine.
1:  cbz x1, 3f
    // tbz guarda il suo ultimo bit: se è 0 non c’è niente da sommare.
    tbz x1, #0, 2f
    // Se è 1 aggiunge il primo fattore.
    add x19, x19, x0
// lsl sposta a sinistra: raddoppia il primo fattore.
2:  lsl x0, x0, #1
    // lsr sposta a destra: passa al bit seguente del secondo.
    lsr x1, x1, #1
    // Ricomincia.
    b 1b
// La fine: x19 vale 5535.
3:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 5535
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la somma senza riporti, AND i riporti, da spostare di un posto: si ripete finché non ne restano.

```esempio
// Somma 77 e 55 senza usare add, con le stesse operazioni dei circuiti del processore.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x19, #77
    // Il secondo.
    mov x1, #55
// L’inizio del ciclo: and trova le posizioni in cui entrambi i bit sono accesi, dove nasce un riporto.
1:  and x2, x19, x1
    // eor somma i bit senza contare i riporti.
    eor x19, x19, x1
    // I riporti valgono una posizione più a sinistra, quindi il doppio.
    lsl x1, x2, #1
    // Se ce ne sono ancora li somma nel giro seguente. Alla fine x19 vale 132.
    cbnz x1, 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 132
```
