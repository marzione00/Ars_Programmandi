---
titolo: Decisioni e cicli
obiettivo: Confronti, salti e ripetizioni.
---

## Il maggiore di due numeri {#maggiore}
`csel` sceglie fra due registri senza saltare.

```esempio
// Trova il maggiore fra due numeri senza saltare. Il risultato finisce in x19.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x0, #12
    // Il secondo.
    mov x1, #30
    // cmp li confronta e ricorda l’esito nei flag, piccoli segnali del processore.
    cmp x0, x1
    // csel sceglie il primo se la condizione è vera, altrimenti il secondo; gt vuol dire «maggiore».
    csel x19, x0, x1, gt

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

## Somma da 1 a 100 {#gauss}
`subs` diminuisce il contatore e aggiorna i flag: un’istruzione in meno a ogni giro.

```esempio
// Somma i numeri da 100 a 1. Il totale finisce in x19.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La somma parte da zero.
    mov x19, #0
    // Il contatore parte da 100.
    mov x1, #100
// L’inizio del ciclo: aggiunge il contatore alla somma.
1:  add x19, x19, x1
    // subs toglie 1 al contatore e ricorda se è arrivato a zero.
    subs x1, x1, #1
    // b.ne torna indietro finché non è zero.
    b.ne 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 5050
```

## Pari o dispari {#pari}
L’ultimo bit di un numero pari vale zero.

```esempio
// Controlla se un numero è pari. In x19 resta 1 se lo è, 0 se è dispari.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da controllare.
    mov x0, #2026
    // tst guarda i bit in comune: con 1 controlla soltanto l’ultimo, che nei numeri pari è spento.
    tst x0, #1
    // cset mette 1 se la condizione è vera; eq vuol dire che il risultato era zero.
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

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno.

```esempio
// Segue la regola di Collatz: un numero pari si dimezza, uno dispari si triplica e aumenta di 1, finché arriva a 1.
// In x19 resta il numero dei passi, in x20 il valore più alto incontrato.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov x0, #27
    // Il conto dei passi parte da zero.
    mov x19, #0
    // Il valore più alto, per ora, è quello di partenza.
    mov x20, x0
// L’inizio del ciclo: confronta il numero con 1.
1:  cmp x0, #1
    // Se sono uguali va alla fine.
    b.eq 3f
    // tbz guarda un solo bit, il numero 0: se è spento il numero è pari.
    tbz x0, #0, pari
    // È dispari: n + n × 2 fa il triplo.
    add x0, x0, x0, lsl #1
    // Aggiunge 1.
    add x0, x0, #1
    // Evita la parte per i numeri pari.
    b 2f
// Il caso pari.
pari:
    // lsr sposta i bit a destra di un posto: divide per 2.
    lsr x0, x0, #1
// Qui le due strade si riuniscono: conta un passo.
2:  add x19, x19, #1
    // Confronta il numero con il massimo.
    cmp x0, x20
    // Tiene il più grande dei due.
    csel x20, x0, x20, hi
    // Ricomincia.
    b 1b
// Il numero è arrivato a 1.
3:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 111
x20 = 9232
```

## Anno bisestile {#bisestile}
Divisibile per 4 si vede dai due bit bassi; per 100 e per 400 serve il resto.

```esempio
// Dice se un anno è bisestile: divisibile per 4, tranne i secoli che non sono divisibili per 400. In x19 resta 1 oppure 0.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’anno da controllare.
    mov x0, #2024
    // La risposta parte da 0, cioè no.
    mov x19, #0
    // Un numero è divisibile per 4 se i suoi ultimi due bit sono spenti: 3 li controlla insieme.
    tst x0, #3
    // Se non lo sono, la risposta resta no.
    b.ne fine
    // Il divisore 100.
    mov x1, #100
    // Calcola il quoziente.
    udiv x2, x0, x1
    // Calcola il resto.
    msub x3, x2, x1, x0
    // Se il resto non è zero l’anno non è un secolo: è bisestile.
    cbnz x3, bisestile
    // È un secolo: è divisibile per 400 se il quoziente è divisibile per 4.
    tst x2, #3
    // Altrimenti la risposta resta no.
    b.ne fine
// Qui arrivano gli anni bisestili.
bisestile:
    // La risposta diventa sì.
    mov x19, #1
// La fine, comune a tutti i casi.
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

## Confrontare con segno e senza {#segno}
Gli stessi bit: −1 con segno è minore di 1, senza segno è il numero più grande.

```esempio
// Confronta lo stesso valore con 1 in due modi: leggendolo con il segno e senza.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Con il segno questi 64 bit valgono −1; senza, sono il numero più grande possibile.
    mov x0, #-1
    // Un solo confronto prepara i flag per entrambe le letture.
    cmp x0, #1
    // lt vuol dire «minore» con il segno: −1 è minore di 1, quindi mette 1.
    cset x19, lt
    // lo vuol dire «minore» senza segno: il numero enorme non lo è, quindi mette 0.
    cset x20, lo

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
x20 = 0
```

## Scegliere da una tabella di indirizzi {#tabella}
L’indice sceglie l’indirizzo a cui saltare: è il modo in cui un compilatore può tradurre `switch`.

```esempio
// Sceglie quale parte eseguire prendendo un indirizzo da una tabella, come fa lo switch di altri linguaggi.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Gli indirizzi dei tre punti del programma, uno dopo l’altro.
casi: .quad uno, due, tre

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero del caso scelto, contato da 0.
    mov x0, #1
    // L’indirizzo della tabella.
    ldr x1, =casi
    // Legge la voce scelta: ognuna occupa 8 byte.
    ldr x2, [x1, x0, lsl #3]
    // br salta all’indirizzo contenuto nel registro.
    br x2
// Il caso 0.
uno:
    // Il suo risultato.
    mov x19, #100
    // Va alla fine.
    b fine
// Il caso 1, quello scelto.
due:
    // Il suo risultato: x19 vale 200.
    mov x19, #200
    // Va alla fine.
    b fine
// Il caso 2.
tre:
    // Il suo risultato.
    mov x19, #300
// La fine, comune a tutti i casi.
fine:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 200
```

## Due condizioni insieme {#intervallo}
`ccmp` confronta soltanto se la prima condizione è vera: «maggiore o uguale a 18 e minore o uguale a 30» senza salti.

```esempio
// Controlla se un numero sta fra 18 e 30, prima con 25 e poi con 12, senza nessun salto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero da controllare.
    mov x0, #25
    // Lo confronta con il limite basso.
    cmp x0, #18
    // ccmp fa il secondo confronto soltanto se il primo è riuscito, cioè se il numero è almeno 18. Altrimenti prepara un esito falso.
    ccmp x0, #30, #0, ge
    // Mette 1 se il numero non supera 30: qui sì.
    cset x19, le
    // Il secondo numero.
    mov x0, #12
    // Lo confronta con il limite basso: è più piccolo.
    cmp x0, #18
    // Il secondo confronto non viene fatto.
    ccmp x0, #30, #0, ge
    // La risposta è 0.
    cset x20, le

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
x20 = 0
```
