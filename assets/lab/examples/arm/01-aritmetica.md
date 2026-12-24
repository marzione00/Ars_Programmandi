---
titolo: Registri e aritmetica
obiettivo: Spostare valori, sommare, moltiplicare, dividere.
---

## Una somma {#somma}
Tre registri: la destinazione è separata dai due operandi, che restano invariati.

```esempio
// Il programma più semplice: somma due numeri. Il risultato resta nel registro x21.
// I registri sono le caselle in cui il processore tiene i valori su cui lavora; ciascuna contiene 64 bit.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // mov copia un valore: mette 40 in x19. Il segno # indica un numero scritto nell’istruzione.
    mov x19, #40
    // Mette 2 in x20.
    mov x20, #2
    // add somma i due registri a destra e scrive il risultato nel primo: 42.
    add x21, x19, x20

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 40
x20 = 2
x21 = 42
```

## Moltiplicare con uno spostamento {#spostamento}
Il secondo operando si può spostare prima della somma: un’istruzione moltiplica per 5, un’altra per 9 e aggiunge 1.

```esempio
// Moltiplica 7 per 5 e per 9 con una somma e uno spostamento di bit, senza moltiplicazioni.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Mette 7 in x0.
    mov x0, #7
    // lsl #2 sposta a sinistra di due posti, cioè moltiplica per 4: 7 + 28 fa 35.
    add x19, x0, x0, lsl #2
    // lsl #3 moltiplica per 8: 7 + 56 fa 63.
    add x20, x0, x0, lsl #3
    // Aggiunge 1: 64.
    add x20, x20, #1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 35
x20 = 64
```

## Quoziente e resto {#divisione}
`udiv` dà il quoziente; il resto si ricava con `msub`, che sottrae un prodotto.

```esempio
// Trasforma 137 minuti in ore e minuti con una divisione. In x19 restano le ore, in x20 i minuti.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da dividere.
    mov x0, #137
    // Il divisore.
    mov x1, #60
    // udiv divide senza segno e dà soltanto il quoziente: 2 ore.
    udiv x19, x0, x1
    // msub moltiplica e sottrae: 137 − 2 × 60 è il resto, 17 minuti.
    msub x20, x19, x1, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 2
x20 = 17
```

## Divisione con segno {#segno}
Il quoziente si arrotonda verso lo zero e il resto prende il segno del dividendo.

```esempio
// Divide un numero negativo. Il quoziente finisce in x19, il resto in x20.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da dividere.
    mov x0, #-17
    // Il divisore.
    mov x1, #5
    // sdiv divide tenendo conto del segno e tronca verso lo zero: −3.
    sdiv x19, x0, x1
    // msub calcola il resto: −17 − (−3) × 5 fa −2.
    msub x20, x19, x1, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = -3
x20 = -2
```

## Scambiare due registri {#scambio}
AArch64 non ha un’istruzione che scambia due registri: serve un registro di appoggio.

```esempio
// Scambia il contenuto di due registri usando un terzo come appoggio.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo registro contiene 1.
    mov x19, #1
    // Il secondo contiene 2.
    mov x20, #2
    // Mette da parte il primo valore.
    mov x0, x19
    // Copia il secondo nel primo.
    mov x19, x20
    // Mette nel secondo il valore conservato.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 2
x20 = 1
```

## Estendere un numero piccolo {#estendere}
Lo stesso byte letto senza segno e con segno: 200 oppure −56.

```esempio
// Legge lo stesso byte in due modi: come numero senza segno e come numero con il segno.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// .byte riserva un byte e ci mette 200.
n: .byte 200

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // ldr con il segno = carica in x1 l’indirizzo del dato.
    ldr x1, =n
    // ldrb legge un byte e riempie di zeri il resto: 200. w19 è la metà bassa di x19.
    ldrb w19, [x1]
    // ldrsb ripete il bit del segno: gli stessi bit valgono −56.
    ldrsb x20, [x1]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 200
x20 = -56
```

## Un prodotto di 128 bit {#prodotto}
`mul` dà la metà bassa del prodotto, `umulh` quella alta.

```esempio
// Moltiplica per 2 il numero più grande che sta in 64 bit. Il risultato ne richiede 65.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // −1 ha tutti i 64 bit accesi: letto senza segno è il numero più grande.
    mov x0, #-1
    // Il secondo fattore.
    mov x1, #2
    // umulh dà la metà alta del prodotto: contiene il bit in più, cioè 1.
    umulh x19, x0, x1
    // mul dà la metà bassa.
    mul x20, x0, x1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
x20 = -2
```

## Valore assoluto senza salti {#assoluto}
`cneg` cambia il segno soltanto se la condizione è vera.

```esempio
// Calcola il valore assoluto di un numero, cioè il numero senza segno, evitando i salti.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov x0, #-9
    // cmp lo confronta con zero e ne ricorda l’esito nei flag, piccoli segnali del processore.
    cmp x0, #0
    // cneg cambia il segno soltanto se la condizione è vera: lt vuol dire «minore». Il risultato è 9.
    cneg x19, x0, lt

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 9
```

## Sommare numeri a 128 bit {#riporto}
`adds` lascia il riporto in C, `adc` lo aggiunge alla somma seguente.

```esempio
// Aggiunge 1 a un numero di 128 bit, conservato in due registri da 64.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La metà bassa, con tutti i bit accesi.
    mov x0, #-1
    // La metà alta.
    mov x1, #1
    // Il numero da aggiungere.
    mov x2, #1
    // adds somma e ricorda il riporto: il risultato supera i 64 bit e torna a zero.
    adds x19, x0, x2
    // adc somma anche il riporto alla metà alta, che diventa 2. xzr è un registro che vale sempre zero.
    adc x20, x1, xzr

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0
x20 = 2
```
