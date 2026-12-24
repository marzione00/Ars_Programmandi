---
titolo: Algoritmi
obiettivo: Cercare, ordinare, calcolare: i procedimenti classici un’istruzione alla volta.
---

## Massimo comun divisore {#mcd}
Euclide: la coppia diventa divisore e resto, finché il resto è zero.

```esempio
// Trova il massimo comun divisore di 1071 e 462 con il metodo di Euclide. Il risultato finisce in x19.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x0, #1071
    // Il secondo.
    mov x1, #462
// L’inizio del ciclo: calcola il quoziente.
1:  udiv x2, x0, x1
    // Calcola il resto della divisione.
    msub x3, x2, x1, x0
    // Il secondo numero prende il posto del primo.
    mov x0, x1
    // Il resto prende il posto del secondo.
    mov x1, x3
    // Se il resto non è zero continua.
    cbnz x1, 1b
    // Il primo numero è il risultato, 21.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 21
```

## Ricerca binaria {#binaria}
A ogni giro l’intervallo si dimezza: `x19` è la posizione trovata, `x20` il numero dei confronti.

```esempio
// Cerca il 57 in un elenco ordinato dimezzando ogni volta la parte da guardare. In x19 resta la posizione, in x20 il numero dei tentativi.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Otto valori già in ordine.
v: .quad 3, 8, 15, 21, 42, 57, 64, 91
// La lunghezza in byte divisa per 8 dà il numero dei valori.
quanti = (. - v) / 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo dell’elenco.
    ldr x9, =v
    // La prima posizione della zona da guardare.
    mov x0, #0
    // L’ultima.
    mov x1, #quanti - 1
    // La risposta, se il valore non c’è, sarà −1.
    mov x19, #-1
    // Il conto dei tentativi.
    mov x20, #0
// L’inizio del ciclo: confronta gli estremi della zona.
1:  cmp x0, x1
    // Se si sono superati la zona è vuota.
    b.gt fine
    // Conta un tentativo.
    add x20, x20, #1
    // Somma i due estremi…
    add x2, x0, x1
    // … e divide per 2 spostando i bit: ecco la posizione di mezzo.
    lsr x2, x2, #1
    // Legge il valore che sta lì.
    ldr x3, [x9, x2, lsl #3]
    // Lo confronta con quello cercato.
    cmp x3, #57
    // È lui.
    b.eq trovato
    // È più piccolo: bisogna guardare a destra.
    b.lt destra
    // È più grande: la zona finisce subito prima della metà.
    sub x1, x2, #1
    // Ricomincia.
    b 1b
// La parte destra.
destra:
    // La zona comincia subito dopo la metà.
    add x0, x2, #1
    // Ricomincia.
    b 1b
// Il valore è stato trovato.
trovato:
    // Conserva la posizione, 5.
    mov x19, x2
// La fine.
fine:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 5
x20 = 2
```

## Ordinamento per inserzione {#inserzione}
Ogni valore scorre a sinistra fino al proprio posto. Alla fine: il primo, il secondo e l’ultimo.

```esempio
// Mette in ordine cinque numeri: ne prende uno alla volta e lo inserisce al suo posto fra i precedenti.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// I numeri da ordinare.
v: .quad 5, 2, 4, 6, 1
// Quanti sono.
quanti = (. - v) / 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo.
    ldr x9, =v
    // Il numero dei valori.
    mov x10, #quanti
    // Comincia dal secondo, in posizione 1.
    mov x1, #1
// Il ciclo che sceglie il numero da sistemare.
esterno:
    // Prende il numero.
    ldr x2, [x9, x1, lsl #3]
    // Calcola l’indirizzo in cui si trova.
    add x3, x9, x1, lsl #3
// Il ciclo che gli fa posto.
interno:
    // Controlla se è arrivato all’inizio.
    cmp x3, x9
    // In quel caso il posto è trovato.
    b.eq posto
    // Legge il numero che precede.
    ldr x4, [x3, #-8]
    // Lo confronta con quello da sistemare.
    cmp x4, x2
    // Se è minore o uguale il posto è trovato.
    b.le posto
    // Altrimenti lo sposta di un posto a destra e arretra.
    str x4, [x3], #-8
    // Continua.
    b interno
// Il posto è trovato.
posto:
    // Ci scrive il numero.
    str x2, [x3]
    // Passa al numero seguente.
    add x1, x1, #1
    // Controlla se sono finiti.
    cmp x1, x10
    // Continua finché ce ne sono.
    b.lt esterno
    // Legge i primi due numeri: 1 e 2.
    ldp x19, x20, [x9]
    // Calcola l’indirizzo subito dopo l’ultimo.
    add x5, x9, x10, lsl #3
    // Legge l’ultimo numero, 6.
    ldr x21, [x5, #-8]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
x20 = 2
x21 = 6
```

## Crivello di Eratostene {#crivello}
Un byte per ogni numero fino a 100: i multipli si segnano con 1, si contano gli zeri rimasti.

```esempio
// Conta i numeri primi fino a 100 cancellando i multipli di ogni primo trovato. Il conto finisce in x19.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Un byte per ogni numero da 0 a 100: zero significa «non cancellato».
composto: .zero 101

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della tabella.
    ldr x9, =composto
    // Il conto dei primi.
    mov x19, #0
    // Comincia dal numero 2.
    mov x1, #2
    // Il segno da scrivere accanto ai numeri cancellati.
    mov w5, #1
// Il ciclo che passa i numeri.
numero:
    // Legge il segno del numero.
    ldrb w2, [x9, x1]
    // Se è già cancellato passa al prossimo.
    cbnz w2, prossimo
    // Altrimenti è primo: lo conta.
    add x19, x19, #1
    // Il primo multiplo da cancellare è il doppio.
    lsl x3, x1, #1
// Il ciclo dei multipli.
multipli:
    // Controlla se ha superato 100.
    cmp x3, #100
    // In quel caso passa al prossimo numero.
    b.gt prossimo
    // Segna il multiplo come cancellato.
    strb w5, [x9, x3]
    // Passa al multiplo seguente.
    add x3, x3, x1
    // Continua.
    b multipli
// Il prossimo numero.
prossimo:
    // Aumenta di 1.
    add x1, x1, #1
    // Controlla se ha superato 100.
    cmp x1, #100
    // Continua finché non lo supera. Alla fine x19 vale 25.
    b.le numero

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 25
```

## Potenza veloce {#potenza}
Elevando al quadrato si raddoppia l’esponente: per 3 alla 13 bastano quattro giri.

```esempio
// Calcola 3 elevato alla 13 con poche moltiplicazioni: ogni bit dell’esponente dice se usare o no un quadrato.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La base.
    mov x0, #3
    // L’esponente, 13, in base 2 è 1101.
    mov x1, #13
    // Il risultato parte da 1.
    mov x19, #1
// L’inizio del ciclo: se l’ultimo bit dell’esponente è zero salta la moltiplicazione.
1:  tbz x1, #0, 2f
    // Se è 1 moltiplica il risultato per la base.
    mul x19, x19, x0
// Eleva la base al quadrato.
2:  mul x0, x0, x0
    // Passa al bit seguente dell’esponente.
    lsr x1, x1, #1
    // Continua finché ne restano. Alla fine x19 vale 1594323.
    cbnz x1, 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1594323
```

## Radice quadrata intera {#radice}
Il metodo di Newton fa la media fra una stima e il quoziente; si ferma quando la stima non diminuisce più.

```esempio
// Calcola la parte intera della radice quadrata di 2026 migliorando una stima, con il metodo di Newton.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero.
    mov x0, #2026
    // La prima stima è il numero stesso.
    mov x19, x0
// L’inizio del ciclo: divide il numero per la stima.
1:  udiv x1, x0, x19
    // Aggiunge la stima.
    add x1, x1, x19
    // Divide per 2: la nuova stima è la media dei due.
    lsr x1, x1, #1
    // La confronta con quella di prima.
    cmp x1, x19
    // Se non è più piccola ha finito.
    b.hs 2f
    // Altrimenti la conserva.
    mov x19, x1
    // Ricomincia.
    b 1b
// La fine: x19 vale 45.
2:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 45
```

## Somma di controllo {#controllo}
Una versione ridotta dell’algoritmo di Fletcher: la seconda somma dipende dall’ordine dei byte, quindi rivela anche gli scambi.

```esempio
// Calcola una somma di controllo di un testo: chi lo riceve rifà il conto e si accorge se un carattere è cambiato.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il testo da controllare.
testo: .ascii "dati"
// La sua lunghezza.
lunghezza = . - testo

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del testo.
    ldr x0, =testo
    // Quanti caratteri restano.
    mov x1, #lunghezza
    // La prima somma, quella dei caratteri.
    mov w2, #0
    // La seconda, che somma via via la prima: così conta anche l’ordine.
    mov w3, #0
// L’inizio del ciclo: legge un carattere e avanza.
1:  ldrb w4, [x0], #1
    // Lo aggiunge alla prima somma.
    add w2, w2, w4
    // Aggiunge la prima somma alla seconda.
    add w3, w3, w2
    // Un carattere in meno.
    subs x1, x1, #1
    // Continua finché ne restano.
    b.ne 1b
    // Tiene gli ultimi 8 bit della prima somma.
    and w2, w2, #0xff
    // E quelli della seconda.
    and w3, w3, #0xff
    // Sposta la seconda di 8 bit a sinistra e unisce le due in un solo numero.
    orr w19, w2, w3, lsl #8

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1186
```

## Prodotto scalare {#scalare}
`madd` moltiplica e somma insieme: è l’operazione che si ripete miliardi di volte nel calcolo scientifico.

```esempio
// Calcola il prodotto scalare di due vettori: moltiplica gli elementi nella stessa posizione e somma i prodotti.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il primo vettore.
a: .quad 1, 2, 3, 4
// Il secondo.
b: .quad 10, 20, 30, 40

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo.
    ldr x0, =a
    // L’indirizzo del secondo.
    ldr x1, =b
    // Quattro coppie da elaborare.
    mov x2, #4
    // La somma parte da zero.
    mov x19, #0
// L’inizio del ciclo: legge un elemento del primo e avanza di 8 byte.
1:  ldr x3, [x0], #8
    // Legge l’elemento corrispondente del secondo.
    ldr x4, [x1], #8
    // madd li moltiplica e aggiunge il prodotto alla somma.
    madd x19, x3, x4, x19
    // Una coppia in meno.
    subs x2, x2, #1
    // Continua finché ne restano. Alla fine x19 vale 300.
    b.ne 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 300
```
