---
titolo: Programmi completi
obiettivo: Programmi più lunghi, divisi in funzioni, che leggono, calcolano e scrivono.
---

## Un resoconto di temperature {#resoconto}
Dai dati al risultato scritto: due funzioni si occupano dello schermo, il programma si occupa dei conti.

```esempio
// Analizza sette temperature: trova la media e la massima e le scrive sullo schermo.
// La funzione scrivi mostra un testo, la funzione numero trasforma un numero in cifre e lo mostra.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Le sette misure, 8 byte ciascuna.
gradi: .quad 17, 19, 16, 23, 15, 18, 21
// Quante sono: la lunghezza in byte divisa per 8.
quanti = (. - gradi) / 8
// Il primo testo da mostrare.
media: .ascii "Media: "
// La sua lunghezza.
media_l = . - media
// Il secondo testo.
massima: .ascii "Massima: "
// La sua lunghezza.
massima_l = . - massima

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio in cui comporre le cifre di un numero.
cifre: .zero 20

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Scrive un testo. Riceve in x1 l’indirizzo e in x2 la lunghezza.
// Qui comincia la funzione scrivi.
scrivi:
    // Dove: 1 è lo schermo.
    mov x0, #1
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta al sistema operativo.
    svc #0
    // Torna a chi ha chiamato: l’indirizzo di ritorno sta in x30.
    ret

// Scrive un numero e va a capo. Riceve il numero in x0.
// Qui comincia la funzione numero.
numero:
    // Questa funzione ne chiamerà un’altra, che cambierà x30: lo conserva nello stack.
    str x30, [sp, #-16]!
    // Parte dall’ultimo byte dello spazio: le cifre si trovano da destra a sinistra.
    ldr x1, =cifre + 19
    // 10 è il codice dell’a capo e anche il numero per cui dividere.
    mov w3, #10
    // Mette l’a capo in fondo.
    strb w3, [x1]
// L’inizio del ciclo delle cifre.
cifra:
    // Il quoziente della divisione per 10.
    udiv x4, x0, x3
    // Il numero meno quoziente per 10: è il resto, cioè una cifra.
    msub x5, x4, x3, x0
    // Dal valore della cifra al suo carattere.
    add w5, w5, #'0'
    // Arretra di un byte e vi scrive il carattere.
    strb w5, [x1, #-1]!
    // Continua con il quoziente.
    mov x0, x4
    // Se non è zero restano altre cifre.
    cbnz x0, cifra
    // La fine dello spazio…
    ldr x2, =cifre + 20
    // … meno l’inizio delle cifre dà quanti byte scrivere.
    sub x2, x2, x1
    // Mostra le cifre.
    bl scrivi
    // Riprende l’indirizzo di ritorno.
    ldr x30, [sp], #16
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // L’indirizzo della prima misura.
    ldr x9, =gradi
    // Quante misure restano.
    mov x10, #quanti
    // La somma parte da zero.
    mov x19, #0
    // La massima, per ora, è la prima misura.
    ldr x20, [x9]
// L’inizio del ciclo sulle misure.
giro:
    // Legge una misura e avanza di 8 byte.
    ldr x11, [x9], #8
    // La aggiunge alla somma.
    add x19, x19, x11
    // La confronta con la massima.
    cmp x11, x20
    // Sceglie la più grande delle due, senza salti.
    csel x20, x11, x20, gt
    // Una misura in meno.
    subs x10, x10, #1
    // Se ne restano, ripete.
    b.ne giro

    // Prepara il primo testo: l’indirizzo…
    ldr x1, =media
    // … e la lunghezza.
    mov x2, #media_l
    // Lo mostra.
    bl scrivi
    // Il divisore è il numero delle misure.
    mov x3, #quanti
    // La media, senza decimali.
    udiv x0, x19, x3
    // La mostra.
    bl numero
    // Prepara il secondo testo.
    ldr x1, =massima
    // La sua lunghezza.
    mov x2, #massima_l
    // Lo mostra.
    bl scrivi
    // La massima.
    mov x0, x20
    // La mostra.
    bl numero

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
Media: 18
Massima: 23
```

## Una calcolatrice {#calcolatrice}
Legge una riga come 84 / 6, capisce numeri e segno, calcola e risponde.

```esempio
// Una calcolatrice: legge un’operazione fra due numeri interi e scrive il risultato.
// Lavora in tre momenti: legge la riga, la divide in numero, segno, numero, poi calcola.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il messaggio per la divisione impossibile; \n manda a capo.
zero: .ascii "Non si divide per zero\n"
// La sua lunghezza.
zero_l = . - zero
// Il messaggio per un segno non previsto.
ignoto: .ascii "Segno sconosciuto\n"
// La sua lunghezza.
ignoto_l = . - ignoto

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per la riga scritta dalla tastiera.
riga: .zero 64
// Lo spazio in cui comporre il risultato.
cifre: .zero 24

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Legge un numero dal testo. Riceve in x1 l’indirizzo; restituisce il numero in x0 e in x1 il punto raggiunto.
// Qui comincia la funzione.
leggi_numero:
    // Il numero parte da zero.
    mov x0, #0
    // Servirà per spostare le cifre di un posto.
    mov x3, #10
// Prima salta gli spazi.
salta_spazi:
    // Legge un carattere.
    ldrb w2, [x1]
    // È uno spazio?
    cmp w2, #' '
    // Se non lo è comincia a leggere le cifre.
    b.ne prossima
    // Altrimenti passa al carattere seguente.
    add x1, x1, #1
    // Controlla di nuovo.
    b salta_spazi
// Il ciclo delle cifre.
prossima:
    // Legge un carattere; il resto del registro diventa zero.
    ldrb w2, [x1]
    // Toglie il codice dello zero: una cifra diventa un valore da 0 a 9.
    sub w2, w2, #'0'
    // Confronta con 9.
    cmp w2, #9
    // Fuori da 0-9 il numero è finito: hi legge i valori come positivi, quindi scarta anche quelli sotto zero.
    b.hi letto
    // Moltiplica per 10 le cifre già lette e aggiunge la nuova.
    madd x0, x0, x3, x2
    // Passa al carattere seguente.
    add x1, x1, #1
    // Continua.
    b prossima
// Il numero è completo.
letto:
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Da dove leggere: 0 è la tastiera.
    mov x0, #0
    // Dove mettere i caratteri.
    ldr x1, =riga
    // Al massimo 63, uno meno dello spazio: l’ultimo byte resta zero.
    mov x2, #63
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Aspetta la riga.
    svc #0

    // Comincia dal primo carattere.
    ldr x1, =riga
    // Legge il primo numero.
    bl leggi_numero
    // Lo conserva.
    mov x19, x0
// Salta gli spazi prima del segno.
spazi:
    // Legge un carattere e avanza.
    ldrb w20, [x1], #1
    // È uno spazio?
    cmp w20, #' '
    // Se lo è ne legge un altro. Alla fine w20 contiene il segno.
    b.eq spazi
    // Legge il secondo numero, che resta in x0.
    bl leggi_numero

    // Il segno è un più?
    cmp w20, #'+'
    // Va alla somma.
    b.eq somma
    // È un meno?
    cmp w20, #'-'
    // Va alla differenza.
    b.eq differenza
    // È un asterisco?
    cmp w20, #'*'
    // Va al prodotto.
    b.eq prodotto
    // È una barra?
    cmp w20, #'/'
    // Va alla divisione.
    b.eq divisione
    // Nessuno dei quattro: prepara il messaggio.
    ldr x1, =ignoto
    // La sua lunghezza.
    mov x2, #ignoto_l
    // Va a mostrarlo.
    b mostra

// Il caso della somma.
somma:
    // Aggiunge il secondo numero.
    add x19, x19, x0
    // Va a scrivere il risultato.
    b risultato
// Il caso della differenza.
differenza:
    // Toglie il secondo numero: il risultato può essere negativo.
    sub x19, x19, x0
    // Va a scrivere il risultato.
    b risultato
// Il caso del prodotto.
prodotto:
    // Moltiplica.
    mul x19, x19, x0
    // Va a scrivere il risultato.
    b risultato
// Il caso della divisione.
divisione:
    // Se il divisore è zero non divide: ARM darebbe zero senza avvisare.
    cbz x0, per_zero
    // Calcola il quoziente.
    udiv x19, x19, x0
    // Va a scrivere il risultato.
    b risultato
// La divisione impossibile.
per_zero:
    // Prepara il messaggio.
    ldr x1, =zero
    // La sua lunghezza.
    mov x2, #zero_l
    // Va a mostrarlo.
    b mostra

// Trasforma x19 in cifre, da destra a sinistra.
risultato:
    // È negativo?
    cmp x19, #0
    // Se lo è cambia segno: le cifre si calcolano sul valore positivo.
    cneg x0, x19, lt
    // L’ultimo byte dello spazio.
    ldr x1, =cifre + 23
    // 10 è l’a capo e il divisore.
    mov w3, #10
    // Mette l’a capo in fondo.
    strb w3, [x1]
// Il ciclo delle cifre.
cifra:
    // Divide per 10.
    udiv x4, x0, x3
    // Il resto è l’ultima cifra.
    msub x5, x4, x3, x0
    // La trasforma in carattere.
    add w5, w5, #'0'
    // Arretra di un byte e la scrive.
    strb w5, [x1, #-1]!
    // Continua con il quoziente.
    mov x0, x4
    // Se restano cifre continua.
    cbnz x0, cifra
    // Il bit 63 è il segno: se è zero il numero è positivo e tutto è pronto.
    tbz x19, #63, pronto
    // Altrimenti prepara il segno meno…
    mov w5, #'-'
    // … e lo mette davanti alle cifre.
    strb w5, [x1, #-1]!
// Le cifre sono pronte.
pronto:
    // La fine dello spazio…
    ldr x2, =cifre + 24
    // … meno l’inizio dà la lunghezza.
    sub x2, x2, x1
// Mostra ciò che x1 e x2 indicano.
mostra:
    // Sullo schermo.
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
84 - 126
```
```uscita
-42
```

## Il cifrario di Cesare {#cesare}
Ogni lettera avanza di tre posti; spazi e punteggiatura restano al loro posto.

```esempio
// Legge una frase e la cifra con il metodo di Cesare: ogni lettera è sostituita da quella tre posti più avanti.
// È un metodo storico, facile da scoprire: oggi serve soltanto a capire l’idea.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per la frase.
frase: .zero 100

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start
// Il programma comincia da qui.
_start:
    // Da dove leggere: dalla tastiera.
    mov x0, #0
    // Dove mettere la frase.
    ldr x1, =frase
    // Al massimo 100 caratteri.
    mov x2, #100
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Aspetta la frase.
    svc #0
    // x0 dice quanti caratteri sono arrivati: li conserva.
    mov x19, x0
    // L’indirizzo del carattere da cifrare.
    ldr x9, =frase
    // Quanti ne restano.
    mov x10, x19

// L’inizio del ciclo sui caratteri.
giro:
    // Se sono finiti va a scrivere.
    cbz x10, scrivi
    // Legge un carattere.
    ldrb w3, [x9]
    // In una copia accende il bit che distingue le minuscole: così A e a danno lo stesso valore.
    orr w4, w3, #0x20
    // Calcola il posto nell’alfabeto: 0 per la a, 25 per la z.
    sub w4, w4, #'a'
    // È una lettera?
    cmp w4, #25
    // Se non lo è la lascia com’è.
    b.hi avanti
    // Avanza la lettera di tre posti.
    add w3, w3, #3
    // Era fra le ultime tre, x, y o z?
    cmp w4, #23
    // Se non lo era il risultato è pronto.
    b.lt salva
    // Altrimenti ricomincia dall’inizio dell’alfabeto.
    sub w3, w3, #26
// Il carattere cifrato è pronto.
salva:
    // Lo scrive al posto dell’originale.
    strb w3, [x9]
// Passa al prossimo.
avanti:
    // Avanza di un byte.
    add x9, x9, #1
    // Un carattere in meno.
    sub x10, x10, #1
    // Continua.
    b giro

// Mostra la frase cifrata.
scrivi:
    // Sullo schermo.
    mov x0, #1
    // La frase, ora cifrata.
    ldr x1, =frase
    // Lunga come prima.
    mov x2, x19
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
Ci vediamo alle 9, Zoe
```
```uscita
Fl yhgldpr dooh 9, Crh
```

## Un grafico a barre {#barre}
Un ciclo dentro un altro: quello esterno sceglie il valore, quello interno disegna la barra.

```esempio
// Disegna un grafico a barre: per ogni valore una riga di asterischi.
// Compone l’intero disegno in memoria e lo scrive con una sola richiesta: chiamare il sistema costa tempo.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// I valori, un byte ciascuno.
valori: .byte 3, 7, 12, 9, 4
// Quanti sono.
quanti = . - valori

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio in cui comporre il disegno.
disegno: .zero 200

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start
// Il programma comincia da qui.
_start:
    // L’indirizzo dei valori.
    ldr x9, =valori
    // L’indirizzo in cui scrivere il prossimo carattere.
    ldr x1, =disegno
    // La posizione del valore.
    mov x10, #0
    // Quanti valori ci sono.
    mov x11, #quanti
    // Tiene pronti i tre caratteri che servono spesso: lo spazio…
    mov w5, #' '
    // … l’asterisco…
    mov w6, #'*'
    // … e l’a capo.
    mov w7, #10
// Il ciclo esterno: una riga per valore.
riga:
    // Quanti asterischi servono.
    ldrb w3, [x9, x10]
    // Il numero della riga come carattere, partendo da 1.
    add w4, w10, #'1'
    // Lo scrive nel disegno e avanza.
    strb w4, [x1], #1
    // Dopo il numero uno spazio.
    strb w5, [x1], #1
// Il ciclo interno: un asterisco per volta.
asterisco:
    // Scrive un asterisco e avanza.
    strb w6, [x1], #1
    // Uno in meno da scrivere.
    subs w3, w3, #1
    // Continua finché ne restano.
    b.ne asterisco
    // Alla fine della riga va a capo.
    strb w7, [x1], #1
    // Passa al valore seguente.
    add x10, x10, #1
    // Sono finiti?
    cmp x10, x11
    // Se ne restano ricomincia.
    b.lt riga

    // Il punto in cui è arrivato…
    mov x2, x1
    // … l’inizio del disegno…
    ldr x1, =disegno
    // … e la differenza, cioè la lunghezza.
    sub x2, x2, x1
    // Sullo schermo.
    mov x0, #1
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Una sola richiesta per tutto il disegno.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
1 ***
2 *******
3 ************
4 *********
5 ****
```

## Indovina il numero {#indovina}
Un gioco completo: legge i tentativi, dà un indizio, si ferma quando il numero è giusto.

```esempio
// Il gioco del numero nascosto: a ogni tentativo il programma risponde più grande, più piccolo o trovato.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il primo indizio.
grande: .ascii "Il numero nascosto è maggiore\n"
// La sua lunghezza.
grande_l = . - grande
// Il secondo indizio.
piccolo: .ascii "Il numero nascosto è minore\n"
// La sua lunghezza.
piccolo_l = . - piccolo
// Il messaggio finale.
trovato: .ascii "Trovato!\n"
// La sua lunghezza.
trovato_l = . - trovato
// Il numero da indovinare: il segno = dà un nome a un valore.
nascosto = 37

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per un tentativo.
riga: .zero 20

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Scrive un testo. Riceve in x1 l’indirizzo e in x2 la lunghezza.
// Qui comincia la funzione scrivi.
scrivi:
    // Sullo schermo.
    mov x0, #1
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Conta i tentativi.
    mov x19, #0
// Ogni giro è un tentativo.
tentativo:
    // Da dove leggere: dalla tastiera.
    mov x0, #0
    // Dove mettere i caratteri.
    ldr x1, =riga
    // Al massimo 20.
    mov x2, #20
    // Richiesta numero 63: leggere.
    mov x8, #63
    // Aspetta una riga.
    svc #0
    // Zero caratteri significa che non arriverà altro.
    cmp x0, #0
    // In quel caso chiude.
    b.le fine
    // Conta il tentativo.
    add x19, x19, #1

    // Il numero letto parte da zero.
    mov x0, #0
    // Servirà per spostare le cifre.
    mov x3, #10
    // Comincia dal primo carattere.
    ldr x1, =riga
// Il ciclo delle cifre.
cifra:
    // Legge un carattere e avanza.
    ldrb w2, [x1], #1
    // Lo trasforma in un valore.
    sub w2, w2, #'0'
    // È una cifra?
    cmp w2, #9
    // Se non lo è il numero è completo.
    b.hi confronta
    // Moltiplica per 10 ciò che c’è e aggiunge la cifra.
    madd x0, x0, x3, x2
    // Continua.
    b cifra

// Ora x0 contiene il tentativo.
confronta:
    // Lo confronta con il numero nascosto.
    cmp x0, #nascosto
    // Uguale: ha vinto.
    b.eq vinto
    // Più piccolo: il nascosto è maggiore.
    b.lt troppo_basso
    // Più grande: il nascosto è minore.
    ldr x1, =piccolo
    // La lunghezza dell’indizio.
    mov x2, #piccolo_l
    // Lo mostra.
    bl scrivi
    // Aspetta un altro tentativo.
    b tentativo
// Il tentativo era troppo basso.
troppo_basso:
    // L’altro indizio.
    ldr x1, =grande
    // La sua lunghezza.
    mov x2, #grande_l
    // Lo mostra.
    bl scrivi
    // Aspetta un altro tentativo.
    b tentativo
// Il numero è giusto. x19 dice con quanti tentativi.
vinto:
    // Il messaggio finale.
    ldr x1, =trovato
    // La sua lunghezza.
    mov x2, #trovato_l
    // Lo mostra.
    bl scrivi
// La fine del programma.
fine:

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```ingresso
50
25
37
```
```uscita
Il numero nascosto è minore
Il numero nascosto è maggiore
Trovato!
```
```registri
x19 = 3
```

## Un triangolo da una regola {#automa}
Ogni casella dipende da due vicine della riga precedente: da una sola casella accesa nasce una figura regolare.

```esempio
// Un automa cellulare: una riga di caselle si trasforma in quella seguente con una regola semplicissima.
// Una casella si accende se una sola delle sue due vicine era accesa: è l’operazione XOR, che ARM chiama eor.

// Il numero delle caselle: 31 visibili e una di bordo per parte.
larga = 33

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// La riga attuale: 0 è spenta, 1 è accesa.
ora: .zero larga
// La riga seguente, preparata a parte perché i calcoli usano quella attuale.
dopo: .zero larga
// I 31 caratteri da mostrare e l’a capo.
testo: .zero 32

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start
// Il programma comincia da qui.
_start:
    // Tiene pronti i tre indirizzi: la riga attuale…
    ldr x9, =ora
    // … la riga seguente…
    ldr x10, =dopo
    // … e il testo da mostrare.
    ldr x11, =testo
    // Il valore di una casella accesa.
    mov w3, #1
    // Accende la casella centrale.
    strb w3, [x9, #16]
    // Il codice dell’a capo.
    mov w3, #10
    // Lo mette in fondo al testo, una volta per tutte.
    strb w3, [x11, #31]
    // Sedici righe da disegnare.
    mov x19, #16

// Il ciclo delle righe.
riga:
    // La prima casella visibile.
    mov x12, #1
// Il ciclo delle caselle.
casella:
    // Legge la casella.
    ldrb w3, [x9, x12]
    // Il segno di una casella accesa.
    mov w4, #'#'
    // Quello di una casella spenta.
    mov w5, #' '
    // È spenta?
    cmp w3, #0
    // Sceglie il segno giusto, senza salti.
    csel w4, w5, w4, eq
    // La posizione della vicina di sinistra, che è anche il posto nel testo.
    sub x13, x12, #1
    // Mette il segno nel testo.
    strb w4, [x11, x13]
    // Legge la vicina di sinistra.
    ldrb w6, [x9, x13]
    // La posizione della vicina di destra.
    add x14, x12, #1
    // La legge.
    ldrb w7, [x9, x14]
    // Le combina: 1 soltanto se sono diverse.
    eor w6, w6, w7
    // È lo stato della casella nella prossima riga.
    strb w6, [x10, x12]
    // Passa alla casella seguente.
    mov x12, x14
    // È arrivata al bordo?
    cmp x12, #larga - 1
    // Se non lo è continua.
    b.lt casella

    // Sullo schermo.
    mov x0, #1
    // La riga disegnata.
    mov x1, x11
    // 31 caselle e l’a capo.
    mov x2, #32
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // La mostra.
    svc #0

    // La riga nuova diventa quella attuale. Invece di copiarla basta scambiare gli indirizzi:
    mov x15, x9
    // quella seguente diventa attuale…
    mov x9, x10
    // … e lo spazio della vecchia servirà per la prossima.
    mov x10, x15
    // Una riga in meno.
    subs x19, x19, #1
    // Continua finché ne restano.
    b.ne riga

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
               #               
              # #              
             #   #             
            # # # #            
           #       #           
          # #     # #          
         #   #   #   #         
        # # # # # # # #        
       #               #       
      # #             # #      
     #   #           #   #     
    # # # #         # # # #    
   #       #       #       #   
  # #     # #     # #     # #  
 #   #   #   #   #   #   #   # 
# # # # # # # # # # # # # # # #
```

## Una tabella con printf {#tabella}
Chiamare una funzione della libreria C: si preparano gli argomenti nei registri previsti e si salta.

```esempio
// Scrive una tabella di conversione fra gradi Celsius e Fahrenheit usando printf, una funzione della libreria C.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il titolo. .asciz aggiunge lo zero con cui la libreria C riconosce la fine.
titolo: .asciz "Celsius  Fahrenheit\n"
// Il modello di una riga: due numeri interi allineati a destra.
modello: .asciz "%7d  %10d\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Con la libreria C il punto di partenza si chiama main.
.global main
// Il programma comincia da qui.
main:
    // Conserva nello stack x19, che va restituito com’era, e l’indirizzo di ritorno.
    stp x19, x30, [sp, #-16]!
    // Il primo argomento di printf: il testo.
    ldr x0, =titolo
    // Chiama la funzione.
    bl printf
    // Il primo valore in gradi Celsius.
    mov w19, #-10
// Il ciclo delle righe.
giro:
    // Il numero per cui moltiplicare.
    mov w3, #9
    // Gradi per 9…
    mul w2, w19, w3
    // … da dividere per 5…
    mov w3, #5
    // … tenendo conto del segno.
    sdiv w2, w2, w3
    // Aggiunge 32: il risultato è già nel terzo argomento.
    add w2, w2, #32
    // Il secondo argomento: i gradi Celsius.
    mov w1, w19
    // Il primo argomento: il modello.
    ldr x0, =modello
    // Scrive la riga. printf può cambiare molti registri, ma non x19.
    bl printf
    // Dieci gradi in più.
    add w19, w19, #10
    // Confronta con 40.
    cmp w19, #40
    // Continua finché non lo supera.
    b.le giro
    // Il valore restituito da main: tutto bene.
    mov w0, #0
    // Rimette i due registri com’erano.
    ldp x19, x30, [sp], #16
    // Tornare da main conclude il programma.
    ret
```
```uscita
Celsius  Fahrenheit
    -10          14
      0          32
     10          50
     20          68
     30          86
     40         104
```

## Una lista nello heap {#lista}
La memoria chiesta durante l’esecuzione: ogni elemento contiene un numero e l’indirizzo del seguente.

```esempio
// Costruisce una lista collegata: chiede memoria per ogni elemento, la percorre, poi la restituisce.
// Ogni elemento occupa 16 byte: 8 per il numero e 8 per l’indirizzo del seguente.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il modello per un numero.
voce: .asciz "%d "
// Il modello per la somma.
totale: .asciz "somma %d\n"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Il punto di partenza per la libreria C.
.global main
// Il programma comincia da qui.
main:
    // Conserva i registri che userà e che deve restituire com’erano.
    stp x19, x20, [sp, #-32]!
    // Anche il terzo e l’indirizzo di ritorno.
    stp x21, x30, [sp, #16]
    // L’inizio della lista: zero significa vuota.
    mov x19, #0
    // Il primo numero da inserire.
    mov x20, #1
// Il ciclo che crea gli elementi.
crea:
    // Quanti byte servono.
    mov x0, #16
    // In x0 arriva l’indirizzo della memoria ottenuta.
    bl malloc
    // Zero significherebbe che la memoria è finita: rinuncia.
    cbz x0, fine
    // Il numero moltiplicato per sé stesso.
    mul x1, x20, x20
    // Scrive il numero nella prima metà e, nella seconda, l’indirizzo di quello che finora era il primo.
    stp x1, x19, [x0]
    // Il nuovo elemento diventa il primo.
    mov x19, x0
    // Passa al numero seguente.
    add x20, x20, #1
    // Confronta con 5.
    cmp x20, #5
    // Continua finché non lo supera.
    b.le crea

    // Ora x20 conta la somma.
    mov x20, #0
// Il ciclo che percorre la lista.
percorri:
    // Se l’indirizzo è zero la lista è finita.
    cbz x19, scrivi_somma
    // Legge insieme il numero e l’indirizzo del seguente, prima di liberare questo.
    ldp x1, x21, [x19]
    // Aggiunge il numero alla somma.
    add x20, x20, x1
    // Il modello; il numero da scrivere è già in x1.
    ldr x0, =voce
    // Lo scrive.
    bl printf
    // L’elemento da liberare.
    mov x0, x19
    // Restituisce la sua memoria: da qui in poi non va più usata.
    bl free
    // Passa al seguente.
    mov x19, x21
    // Continua.
    b percorri
// La lista è finita.
scrivi_somma:
    // Il modello della somma.
    ldr x0, =totale
    // La somma.
    mov x1, x20
    // La scrive.
    bl printf
// La fine.
fine:
    // Tutto è andato bene.
    mov w0, #0
    // Rimette i registri com’erano.
    ldp x21, x30, [sp, #16]
    // Gli altri due, e restituisce lo spazio nello stack.
    ldp x19, x20, [sp], #32
    // Conclude il programma.
    ret
```
```uscita
25 16 9 4 1 somma 55
```
