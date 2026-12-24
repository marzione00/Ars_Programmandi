---
titolo: Memoria e testi
obiettivo: Leggere e scrivere dati, percorrere array e stringhe.
---

## Leggere, calcolare, scrivere {#variabili}
Il calcolo avviene sempre in un registro: la memoria si legge con `ldr` e si scrive con `str`.

```esempio
// Toglie lo sconto da un prezzo che si trova in memoria. Il risultato finisce in x19.
// Un processore ARM calcola soltanto fra registri: legge dalla memoria, calcola, riscrive.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// .quad riserva otto byte in memoria e ci mette 42; il nome prezzo indica quel punto.
prezzo: .quad 42
// Subito dopo, lo sconto.
sconto: .quad 7

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Carica in x0 l’indirizzo del prezzo.
    ldr x0, =prezzo
    // Le parentesi quadre leggono la memoria a quell’indirizzo: il prezzo.
    ldr x1, [x0]
    // Otto byte più avanti c’è lo sconto.
    ldr x2, [x0, #8]
    // sub sottrae il secondo dal primo.
    sub x1, x1, x2
    // str scrive il risultato in memoria, al posto del prezzo.
    str x1, [x0]
    // Lo rilegge: 35.
    ldr x19, [x0]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 35
```

## Elementi di un array {#array}
L’indice si moltiplica per otto con uno spostamento di tre posti.

```esempio
// Legge un elemento di un array, lo sostituisce e lo rilegge.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Quattro valori di otto byte, uno dopo l’altro in memoria.
v: .quad 10, 20, 30, 40

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo elemento.
    ldr x0, =v
    // La posizione dell’elemento, contata da 0.
    mov x1, #2
    // L’indirizzo è quello iniziale più la posizione per 8, cioè spostata di 3 bit: legge 30.
    ldr x19, [x0, x1, lsl #3]
    // Il valore nuovo.
    mov x2, #99
    // Lo scrive nello stesso posto.
    str x2, [x0, x1, lsl #3]
    // Lo rilegge scrivendo la distanza in byte: 16.
    ldr x20, [x0, #16]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 30
x20 = 99
```

## Lunghezza di un testo {#lunghezza}
L’indirizzo avanza a ogni lettura; alla fine si sottrae quello di partenza.

```esempio
// Conta i caratteri di un testo che termina con un byte uguale a zero. Il conto finisce in x19.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// .asciz scrive i caratteri e aggiunge lo zero finale.
testo: .asciz "Ars Programmandi"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del testo.
    ldr x0, =testo
    // Una copia, che avanzerà.
    mov x1, x0
// 1: è un nome breve per questo punto. ldrb legge un carattere e poi, con #1, fa avanzare l’indirizzo.
1:  ldrb w2, [x1], #1
    // cbnz salta se il carattere non è zero; 1b significa «al punto 1 che sta indietro».
    cbnz w2, 1b
    // La distanza percorsa.
    sub x19, x1, x0
    // Toglie 1, perché lo zero finale non è un carattere del testo.
    sub x19, x19, #1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 16
```

## Contare le vocali {#vocali}
Le 26 lettere diventano 26 bit: la maschera ha un uno per ogni vocale.

```esempio
// Conta le vocali di una frase usando un numero come tabella: un bit acceso per ogni vocale. Il conto finisce in x19.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La frase, chiusa da uno zero.
testo: .asciz "La biblioteca apre alle nove"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il conto parte da zero.
    mov x19, #0
    // L’indirizzo della frase.
    ldr x0, =testo
    // I bit accesi sono 0, 4, 8, 14 e 20: le posizioni di a, e, i, o, u nell’alfabeto.
    ldr w3, =0x104111
// L’inizio del ciclo: legge un carattere e avanza.
1:  ldrb w1, [x0], #1
    // cbz salta se è lo zero finale; 2f significa «al punto 2 che sta più avanti».
    cbz w1, 2f
    // Accendere il bit che vale 32 trasforma una maiuscola in minuscola.
    orr w1, w1, #32
    // Toglie il codice della a: resta la posizione nell’alfabeto.
    sub w1, w1, #'a'
    // Controlla se la posizione sta fra 0 e 25.
    cmp w1, #25
    // Se è più alta non è una lettera: passa al carattere seguente.
    b.hi 1b
    // Sposta la tabella finché il bit di quella lettera arriva in fondo.
    lsr w2, w3, w1
    // Tiene soltanto quel bit: 1 se è una vocale.
    and w2, w2, #1
    // Lo aggiunge al conto.
    add x19, x19, x2
    // Ricomincia.
    b 1b
// La fine della frase.
2:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 12
```

## Rovesciare un testo {#rovescia}
Due indirizzi partono dagli estremi e si avvicinano scambiando i caratteri.

```esempio
// Rovescia una parola scambiando il primo carattere con l’ultimo, il secondo con il penultimo, e la scrive sullo schermo.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La parola da rovesciare.
testo: .ascii "lezione"
// Il punto indica dove si trova l’assemblatore: meno l’inizio dà la lunghezza.
lunghezza = . - testo
// L’a capo.
.ascii "\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // x1 indica il primo carattere.
    ldr x1, =testo
    // x2 indica l’ultimo.
    add x2, x1, #lunghezza - 1
// L’inizio del ciclo: confronta i due indirizzi.
1:  cmp x1, x2
    // b.hs salta quando si sono incontrati: lo scambio è finito.
    b.hs 2f
    // Legge il carattere di sinistra.
    ldrb w3, [x1]
    // Legge quello di destra.
    ldrb w4, [x2]
    // Scrive a sinistra quello di destra e avanza di un byte.
    strb w4, [x1], #1
    // Scrive a destra quello di sinistra e arretra di un byte.
    strb w3, [x2], #-1
    // Ricomincia.
    b 1b
// Prepara la scrittura. x0 dice dove: 1 è lo schermo.
2:  mov x0, #1
    // L’indirizzo del testo.
    ldr x1, =testo
    // Quanti byte scrivere: la parola e l’a capo.
    mov x2, #lunghezza + 1
    // Il numero della richiesta al sistema: 64 è scrivere.
    mov x8, #64
    // svc passa la richiesta al sistema operativo.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
enoizel
```

## Copiare un blocco {#copia}
`ldp` e `stp` spostano 16 byte per volta.

```esempio
// Copia 32 byte da una zona di memoria a un’altra, 16 alla volta.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Quattro valori di otto byte.
origine: .quad 1, 2, 3, 4
// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio in cui copiarli, pieno di zeri.
destinazione: .zero 32

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo di partenza.
    ldr x0, =origine
    // L’indirizzo di arrivo.
    ldr x1, =destinazione
    // Quante volte ripetere.
    mov x2, #2
// ldp legge due registri insieme, 16 byte, e fa avanzare l’indirizzo.
1:  ldp x3, x4, [x0], #16
    // stp scrive due registri insieme e avanza.
    stp x3, x4, [x1], #16
    // subs toglie 1 e ricorda se il risultato è zero.
    subs x2, x2, #1
    // b.ne ricomincia finché non è zero.
    b.ne 1b
    // Legge l’ultimo valore copiato, 8 byte prima di dove è arrivato: 4.
    ldr x19, [x1, #-8]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 4
```

## L’ordine dei byte {#endian}
Il byte meno significativo occupa l’indirizzo più basso; `rev` li rovescia.

```esempio
// Mostra in quale ordine i quattro byte di un numero stanno in memoria.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// .word riserva quattro byte. In base 16 ogni coppia di cifre è un byte: 11, 22, 33, 44.
n: .word 0x11223344

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del numero.
    ldr x0, =n
    // Il primo byte in memoria è 44, il meno importante.
    ldrb w19, [x0]
    // Legge il numero intero.
    ldr w1, [x0]
    // rev rovescia l’ordine dei suoi byte.
    rev w1, w1
    // uxtb tiene soltanto l’ultimo byte: ora è 11.
    uxtb w20, w1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 68
x20 = 17
```

## Una tabella a due dimensioni {#tabella}
La posizione è riga × numero di colonne + colonna: `madd` la calcola in una volta.

```esempio
// Legge un elemento di una tabella di due righe e tre colonne, conservata in memoria una riga dopo l’altra.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La prima riga.
tabella: .quad 1, 2, 3
         // La seconda, subito dopo la prima.
         .quad 4, 5, 6

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La riga cercata, contata da 0.
    mov x0, #1
    // La colonna, anch’essa contata da 0.
    mov x1, #2
    // Quante colonne ha una riga.
    mov x2, #3
    // madd moltiplica e somma: riga × 3 + colonna è la posizione dell’elemento.
    madd x3, x0, x2, x1
    // L’indirizzo della tabella.
    ldr x4, =tabella
    // Legge l’elemento, che è 6.
    ldr x19, [x4, x3, lsl #3]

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
