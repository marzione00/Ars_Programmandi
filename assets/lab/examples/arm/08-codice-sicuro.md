---
titolo: Codice sicuro
obiettivo: Controllare indici, dimensioni e risposte del sistema operativo.
---

## Un indice da controllare {#indice}
Un solo confronto senza segno esclude sia gli indici troppo grandi sia quelli negativi, che letti così diventano enormi.

```esempio
// Legge un elemento di un array soltanto se la posizione richiesta esiste. In x19 resta il valore, oppure −1 se è stata rifiutata.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Quattro valori.
v: .quad 10, 20, 30, 40
// Quanti sono.
quanti = (. - v) / 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La posizione arrivata da fuori: è sbagliata.
    mov x0, #-1
    // Prepara la risposta in caso di rifiuto.
    mov x19, #-1
    // Il numero degli elementi.
    mov x2, #quanti
    // Confronta la posizione con quel numero.
    cmp x0, x2
    // b.hs confronta senza segno: −1 diventa un numero enorme, quindi viene rifiutato anche lui.
    b.hs fine
    // La posizione è valida: prende l’indirizzo dell’array.
    ldr x1, =v
    // Legge l’elemento.
    ldr x19, [x1, x0, lsl #3]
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
x19 = -1
```

## Leggere al massimo lo spazio disponibile {#limite}
La dimensione dello spazio riservato è anche il limite passato al sistema operativo: i byte in più restano in attesa.

```esempio
// Legge un nome in uno spazio di 8 byte senza mai superarlo.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio riservato.
nome: .zero 8
// La sua dimensione, calcolata dall’assemblatore.
spazio = . - nome

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Da dove leggere: dalla tastiera.
    mov x0, #0
    // Dove mettere i caratteri.
    ldr x1, =nome
    // Il numero massimo di byte è proprio la dimensione dello spazio.
    mov x2, #spazio
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Passa la richiesta.
    svc #0
    // x0 dice quanti byte sono arrivati: ne scriverà altrettanti.
    mov x2, x0
    // Dove scrivere: sullo schermo.
    mov x0, #1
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
```ingresso
Massimiliano
```
```uscita
Massimil
```

## La risposta del sistema operativo {#risposta}
Un numero negativo in `x0` è un errore: qui il descrittore 7 non è aperto. Ignorarlo significa credere di aver scritto.

```esempio
// Controlla la risposta del sistema operativo dopo una richiesta sbagliata. In x19 resta il codice dell’errore.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Un testo da scrivere.
testo: .ascii "ciao"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il descrittore 7 non è stato aperto: la richiesta fallirà.
    mov x0, #7
    // L’indirizzo del testo.
    ldr x1, =testo
    // Quattro byte.
    mov x2, #4
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0
    // Confronta la risposta con zero.
    cmp x0, #0
    // Se è negativa è un errore e la conserva: qui −9, cioè descrittore non aperto. Altrimenti mette zero.
    csel x19, x0, xzr, lt

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = -9
```

## Somma con controllo {#traboccamento}
`b.vs` salta se il risultato con segno non entra nel registro: si può reagire invece di proseguire con un numero sbagliato.

```esempio
// Aggiunge 1 al numero più grande possibile e si accorge che il risultato non è valido.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il più grande intero con segno di 64 bit.
    mov x0, #0x7fffffffffffffff
    // adds somma e aggiorna i flag: il limite è superato e si accende V.
    adds x19, x0, #1
    // b.vc salta soltanto se quel flag è spento.
    b.vc fine
    // Il numero è troppo grande: segnala l’errore con −1.
    mov x19, #-1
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
x19 = -1
```

## La divisione che non avvisa {#divisore}
Dividere per zero su ARM dà 0 senza alcun errore: un controllo esplicito evita di scambiarlo per un risultato.

```esempio
// Mostra che ARM divide per zero senza protestare: il controllo deve farlo il programma.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il numero da dividere.
    mov x0, #100
    // Il divisore: è zero.
    mov x1, #0
    // La divisione dà 0 senza alcun avviso.
    udiv x19, x0, x1
    // Prepara una risposta che segnala l’errore.
    mov x20, #-1
    // Se il divisore è zero salta la divisione.
    cbz x1, fine
    // Questa divisione viene eseguita soltanto con un divisore valido.
    udiv x20, x0, x1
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
x19 = 0
x20 = -1
```

## Cancellare un segreto {#cancellare}
Dopo l’uso si azzera la memoria che conteneva la chiave: `stp` con `xzr` scrive 16 byte di zeri.

```esempio
// Cancella dalla memoria una chiave segreta appena non serve più, così nessuno la può ritrovare.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La chiave: due valori di otto byte.
chiave: .quad 0x1122334455667788, 0x99AABBCCDDEEFF00

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della chiave.
    ldr x0, =chiave
    // xzr vale sempre zero: stp scrive 16 byte di zeri in un colpo solo.
    stp xzr, xzr, [x0]
    // Rilegge le due parti.
    ldp x1, x2, [x0]
    // Le unisce: il risultato è zero soltanto se entrambe lo sono.
    orr x19, x1, x2

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0
```

## Confronto a tempo costante {#tempo-costante}
Si esaminano sempre tutti i byte, anche dopo una differenza: il numero delle istruzioni non rivela quanti erano giusti.

```esempio vista="lavoro"
// Confronta due codici guardandoli sempre per intero, così il tempo impiegato non rivela dove differiscono.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il codice giusto.
giusto: .ascii "a1b2c3d4"
// Quello ricevuto, sbagliato nella seconda metà.
prova:  .ascii "a1b2XXXX"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo.
    ldr x0, =giusto
    // L’indirizzo del secondo.
    ldr x1, =prova
    // Otto caratteri da confrontare.
    mov x2, #8
    // Raccoglierà tutte le differenze.
    mov w3, #0
// L’inizio del ciclo: legge un carattere del codice giusto.
1:  ldrb w4, [x0], #1
    // Legge quello corrispondente dell’altro.
    ldrb w5, [x1], #1
    // eor dà zero se sono uguali.
    eor w4, w4, w5
    // orr accumula la differenza.
    orr w3, w3, w4
    // Un carattere in meno.
    subs x2, x2, #1
    // Continua in ogni caso fino in fondo.
    b.ne 1b
    // Controlla se ci sono state differenze.
    cmp w3, #0
    // Mette 1 se non ce n’è stata nessuna. Qui resta 0.
    cset x19, eq

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0
```

## Il numero del processo {#pid}
`getpid` è uno dei servizi più semplici: nessun argomento, un numero in risposta. La vista Sistema operativo mostra il passaggio al kernel.

```esempio vista="sistema"
// Chiede al sistema operativo il numero del processo, cioè del programma in esecuzione.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Richiesta numero 172: dare il numero del processo.
    mov x8, #172
    // Passa la richiesta.
    svc #0
    // La risposta arriva in x0: la conserva.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1000
```
