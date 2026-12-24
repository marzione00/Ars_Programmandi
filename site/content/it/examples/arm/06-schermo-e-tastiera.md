---
titolo: Schermo e tastiera
obiettivo: Chiedere servizi al sistema operativo, convertire numeri e testi.
---

## Un saluto {#saluto}
Il servizio 64 scrive sullo schermo: in `x1` l’indirizzo, in `x2` il numero di byte.

```esempio
// Scrive una parola sullo schermo. Un programma lo può fare soltanto chiedendolo al sistema operativo.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il testo, un byte per carattere; \n manda a capo.
testo: .ascii "Buongiorno\n"
// Il punto indica dove si trova l’assemblatore: meno l’inizio del testo dà la lunghezza.
lunghezza = . - testo

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // x0 dice dove scrivere: 1 è lo schermo.
    mov x0, #1
    // x1 contiene l’indirizzo del testo.
    ldr x1, =testo
    // x2 dice quanti byte scrivere.
    mov x2, #lunghezza
    // x8 dice quale richiesta: la numero 64 è scrivere.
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
Buongiorno
```

## Alfabeto {#alfabeto}
I codici delle lettere sono consecutivi: basta sommare 1.

```esempio
// Prepara in memoria le lettere dalla a alla z e poi le scrive con una sola richiesta.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// .zero riserva 27 byte: ventisei lettere e l’a capo.
riga: .zero 27

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della riga.
    ldr x1, =riga
    // Una copia, che avanzerà.
    mov x3, x1
    // La prima lettera.
    mov w4, #'a'
// L’inizio del ciclo: strb scrive un byte e poi fa avanzare l’indirizzo.
1:  strb w4, [x3], #1
    // Passa alla lettera seguente.
    add w4, w4, #1
    // Controlla se ha superato la z.
    cmp w4, #'z'
    // b.ls continua finché è minore o uguale.
    b.ls 1b
    // Il carattere 10 manda a capo.
    mov w4, #10
    // Lo scrive in fondo.
    strb w4, [x3]
    // Dove scrivere: sullo schermo.
    mov x0, #1
    // Ventisette byte.
    mov x2, #27
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta al sistema.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Scrivere un numero {#numero}
Il resto della divisione per 10 è l’ultima cifra: il testo si riempie dal fondo.

```esempio
// Scrive un numero sullo schermo. Lo schermo accetta soltanto caratteri, quindi il numero va diviso nelle sue cifre.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per le cifre.
cifre: .zero 20
// Il nome del punto subito dopo lo spazio.
fondo:

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione riceve in x0 il numero da scrivere.
scrivi:
    // Le cifre si trovano dall’ultima alla prima: comincia dal fondo.
    ldr x1, =fondo
    // Ricorda dove finisce lo spazio.
    mov x5, x1
    // Il carattere che manda a capo.
    mov w4, #10
    // Arretra di un byte e lo scrive: il punto esclamativo aggiorna l’indirizzo prima di usarlo.
    strb w4, [x1, #-1]!
    // Il divisore è 10.
    mov x3, #10
// Il ciclo delle cifre: calcola il quoziente.
1:  udiv x6, x0, x3
    // Calcola il resto, cioè l’ultima cifra.
    msub x7, x6, x3, x0
    // Aggiunge il codice del carattere 0: la cifra diventa un carattere.
    add w7, w7, #'0'
    // Arretra e la scrive.
    strb w7, [x1, #-1]!
    // Continua con il quoziente.
    mov x0, x6
    // Se non è zero ricomincia.
    cbnz x0, 1b
    // La fine meno l’inizio dà il numero di byte da scrivere.
    sub x2, x5, x1
    // Dove scrivere: sullo schermo.
    mov x0, #1
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta al sistema.
    svc #0
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il primo numero; è grande, quindi si carica con il segno =.
    ldr x0, =90210
    // Lo scrive.
    bl scrivi
    // Il secondo numero.
    mov x0, #7
    // Lo scrive.
    bl scrivi

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
90210
7
```

## Leggere un nome {#nome}
Il servizio 63 legge dalla tastiera e risponde in `x0` quanti byte sono arrivati.

```esempio
// Legge un nome dalla tastiera e risponde con un saluto.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La prima parte del saluto, sei caratteri.
saluto: .ascii "Ciao, "
// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per il nome.
nome: .zero 50

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Da dove leggere: 0 è la tastiera.
    mov x0, #0
    // L’indirizzo in cui mettere ciò che viene scritto.
    ldr x1, =nome
    // Al massimo 50 byte, quanto è grande lo spazio.
    mov x2, #50
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Passa la richiesta e aspetta che si prema Invio.
    svc #0
    // x0 contiene quanti byte sono arrivati: li conserva.
    mov x19, x0
    // Dove scrivere: sullo schermo.
    mov x0, #1
    // Il saluto.
    ldr x1, =saluto
    // Sei byte.
    mov x2, #6
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0
    // Di nuovo sullo schermo.
    mov x0, #1
    // Il nome letto.
    ldr x1, =nome
    // Tanti byte quanti ne sono arrivati.
    mov x2, x19
    // Passa la richiesta; x8 contiene ancora 64.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```ingresso
Ada
```
```uscita
Ciao, Ada
```

## Sommare due numeri dalla tastiera {#somma}
Ogni riga diventa un numero moltiplicando per 10 e aggiungendo una cifra.

```esempio
// Legge due numeri dalla tastiera e li somma. Il risultato resta in x19.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per una riga.
riga: .zero 20

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione legge una riga e restituisce in x0 il numero che contiene.
leggi:
    // Da dove leggere: dalla tastiera.
    mov x0, #0
    // Dove mettere i caratteri.
    ldr x1, =riga
    // Al massimo 20.
    mov x2, #20
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Passa la richiesta.
    svc #0
    // Il numero parte da zero.
    mov x0, #0
    // Servirà per spostare le cifre di un posto.
    mov x3, #10
// Il ciclo delle cifre: legge un carattere e avanza.
1:  ldrb w2, [x1], #1
    // Toglie il codice dello 0: resta il valore della cifra.
    sub w2, w2, #'0'
    // Confronta con 9.
    cmp w2, #9
    // Se è più grande era un carattere diverso da una cifra, come l’a capo: ha finito.
    b.hi 2f
    // madd moltiplica per 10 ciò che ha già letto e aggiunge la nuova cifra.
    madd x0, x0, x3, x2
    // Ricomincia.
    b 1b
// Torna a chi ha chiamato.
2:  ret

// Il programma comincia da qui.
_start:
    // Legge il primo numero.
    bl leggi
    // Lo conserva.
    mov x19, x0
    // Legge il secondo.
    bl leggi
    // Lo somma.
    add x19, x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```ingresso
30
12
```
```registri
x19 = 42
```

## In esadecimale {#esadecimale}
Quattro bit alla volta scelgono un carattere da una tabella.

```esempio
// Scrive il numero 2026 in base 16, dove ogni cifra corrisponde a quattro bit.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Le sedici cifre della base 16.
cifre: .ascii "0123456789ABCDEF"
// Lo spazio per il risultato: quattro cifre e l’a capo.
riga:  .ascii "0000\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da scrivere.
    mov x0, #2026
    // L’indirizzo della riga.
    ldr x1, =riga
    // L’indirizzo dell’elenco delle cifre.
    ldr x2, =cifre
    // Comincia dall’ultima cifra, in posizione 3.
    mov x3, #3
// Il ciclo delle cifre: and con 15 tiene gli ultimi quattro bit.
1:  and x4, x0, #15
    // Li usa come posizione nell’elenco e prende il carattere.
    ldrb w5, [x2, x4]
    // Lo scrive nella riga.
    strb w5, [x1, x3]
    // Sposta a destra di quattro bit: passa alla cifra seguente.
    lsr x0, x0, #4
    // Arretra di un posto.
    subs x3, x3, #1
    // b.pl continua finché la posizione non diventa negativa.
    b.pl 1b
    // Dove scrivere: sullo schermo.
    mov x0, #1
    // Cinque byte; l’indirizzo è già in x1.
    mov x2, #5
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
07EA
```

## Maiuscole {#maiuscole}
Nelle lettere ASCII il bit 5 distingue minuscole e maiuscole: basta spegnerlo.

```esempio
// Trasforma una parola in maiuscolo cambiando un solo bit per lettera.
// Nei codici dei caratteri una maiuscola e la sua minuscola differiscono soltanto per il bit che vale 32.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La parola e l’a capo.
testo: .ascii "assembly\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della parola.
    ldr x1, =testo
    // Otto lettere da trasformare.
    mov x3, #8
    // Il bit da spegnere.
    mov w5, #32
    // Una copia dell’indirizzo, che avanzerà.
    mov x4, x1
// L’inizio del ciclo: legge una lettera.
1:  ldrb w2, [x4]
    // bic spegne quel bit.
    bic w2, w2, w5
    // Riscrive la lettera e avanza.
    strb w2, [x4], #1
    // Una lettera in meno.
    subs x3, x3, #1
    // Continua finché ne restano.
    b.ne 1b
    // Dove scrivere: sullo schermo.
    mov x0, #1
    // Nove byte, a capo compreso.
    mov x2, #9
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
ASSEMBLY
```
