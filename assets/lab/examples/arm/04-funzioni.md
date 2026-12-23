---
titolo: Funzioni e stack
obiettivo: Chiamate, argomenti, registri da salvare, ricorsione.
---

## Una funzione con due argomenti {#area}
Gli argomenti arrivano in `x0` e `x1`, il risultato torna in `x0`; l’indirizzo di ritorno sta in `x30`.

```esempio
// Scrive una funzione che calcola l’area di un rettangolo e la chiama. Il risultato finisce in x19.
// Per convenzione gli argomenti di una funzione arrivano in x0, x1 e così via, e il risultato torna in x0.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il nome della funzione segna il punto in cui comincia.
area:
    // Moltiplica i due argomenti.
    mul x0, x0, x1
    // ret torna al punto da cui la funzione è stata chiamata.
    ret

// Il programma comincia da qui.
_start:
    // Il primo argomento.
    mov x0, #12
    // Il secondo.
    mov x1, #8
    // bl salta alla funzione e ricorda in x30 dove tornare.
    bl area
    // Conserva il risultato, 96.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 96
```

## Salvare due registri {#salvare}
La funzione usa `x19` e lo restituisce com’era. Si salvano sempre due registri per volta, perché `sp` resti un multiplo di 16.

```esempio
// Calcola un cubo usando x19 dentro la funzione, ma lo restituisce a chi chiama com’era prima.
// In x19 deve restare 777, in x20 arriva il risultato.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione che calcola il cubo.
cubo:
    // stp mette da parte due registri in cima allo stack, una zona di memoria usata come una pila.
    stp x19, x30, [sp, #-16]!
    // Ora può usare x19: ci copia il numero.
    mov x19, x0
    // Il numero per sé stesso.
    mul x0, x0, x19
    // Ancora una volta: è il cubo.
    mul x0, x0, x19
    // ldp riprende i due valori messi da parte.
    ldp x19, x30, [sp], #16
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Un valore che non deve andare perso.
    mov x19, #777
    // L’argomento.
    mov x0, #5
    // Chiama la funzione.
    bl cubo
    // Conserva il risultato, 125.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 777
x20 = 125
```

## Fattoriale ricorsivo {#fattoriale}
Ogni chiamata deposita sullo stack il proprio `n` insieme all’indirizzo di ritorno.

```esempio
// Calcola il fattoriale di 10, il prodotto dei numeri da 1 a 10, con una funzione che chiama sé stessa.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione riceve il numero n in x0.
fattoriale:
    // Confronta n con 1.
    cmp x0, #1
    // Se è minore o uguale va al caso finale.
    b.le 1f
    // Mette da parte n e l’indirizzo di ritorno: la prossima chiamata li cambierà entrambi.
    stp x0, x30, [sp, #-16]!
    // Prepara n − 1.
    sub x0, x0, #1
    // Chiama sé stessa per n − 1.
    bl fattoriale
    // Riprende n, in x1, e l’indirizzo di ritorno.
    ldp x1, x30, [sp], #16
    // Moltiplica il risultato per n.
    mul x0, x0, x1
    // Torna a chi ha chiamato.
    ret
// Il caso finale: il risultato è 1.
1:  mov x0, #1
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il numero di cui si vuole il fattoriale.
    mov x0, #10
    // Chiama la funzione.
    bl fattoriale
    // Conserva il risultato, 3628800.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 3628800
```

## Fibonacci ricorsivo {#fibonacci}
Due chiamate per ogni livello: elegante e lentissimo. La vista Lavoro mostra quante volte si ripete lo stesso calcolo.

```esempio
// Calcola il dodicesimo numero di Fibonacci: ognuno è la somma dei due precedenti. La funzione chiama sé stessa due volte.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione riceve la posizione n in x0.
fib:
    // Confronta n con 2.
    cmp x0, #2
    // I primi due numeri sono uguali alla loro posizione: il risultato è già in x0.
    b.lt 1f
    // Mette da parte x19 e l’indirizzo di ritorno.
    stp x19, x30, [sp, #-16]!
    // Mette da parte anche x20.
    stp x20, xzr, [sp, #-16]!
    // Conserva n in x19.
    mov x19, x0
    // Prepara n − 1.
    sub x0, x0, #1
    // Calcola il numero che precede.
    bl fib
    // Lo conserva in x20.
    mov x20, x0
    // Prepara n − 2.
    sub x0, x19, #2
    // Calcola il numero ancora prima.
    bl fib
    // Somma i due.
    add x0, x0, x20
    // Rimette a posto x20.
    ldp x20, xzr, [sp], #16
    // Rimette a posto x19 e l’indirizzo di ritorno.
    ldp x19, x30, [sp], #16
// Torna a chi ha chiamato.
1:  ret

// Il programma comincia da qui.
_start:
    // La posizione cercata.
    mov x0, #12
    // Chiama la funzione.
    bl fib
    // Conserva il risultato, 144.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 144
```

## Invertire una sequenza con lo stack {#invertire}
L’ultimo valore depositato è il primo a uscire; ogni deposito occupa 16 byte.

```esempio
// Mostra che lo stack restituisce i valori in ordine inverso: l’ultimo messo è il primo a uscire.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo valore.
    mov x0, #1
    // Il secondo.
    mov x1, #2
    // Il terzo.
    mov x2, #3
    // str con il punto esclamativo sposta la cima dello stack, sp, di 16 byte verso il basso e poi scrive.
    str x0, [sp, #-16]!
    // Mette il secondo sopra il primo.
    str x1, [sp, #-16]!
    // Mette il terzo in cima.
    str x2, [sp, #-16]!
    // ldr legge il valore in cima e poi riporta su sp: x19 riceve 3.
    ldr x19, [sp], #16
    // x20 riceve 2.
    ldr x20, [sp], #16
    // x21 riceve 1.
    ldr x21, [sp], #16

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 3
x20 = 2
x21 = 1
```

## Variabili locali {#riquadro}
Il riquadro contiene `x29`, `x30` e lo spazio per le variabili; `x29` ne indica l’inizio.

```esempio
// Calcola 3² + 4² conservando i passaggi in due variabili locali, che stanno nello stack e spariscono alla fine della funzione.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione riceve i due numeri in x0 e x1.
ipotenusa2:
    // Riserva 32 byte e mette da parte x29 e l’indirizzo di ritorno.
    stp x29, x30, [sp, #-32]!
    // x29 segna l’inizio del riquadro di questa funzione.
    mov x29, sp
    // Il quadrato del primo numero.
    mul x0, x0, x0
    // Lo conserva nella prima variabile, 16 byte sopra x29.
    str x0, [x29, #16]
    // Il quadrato del secondo.
    mul x1, x1, x1
    // Lo conserva nella seconda variabile.
    str x1, [x29, #24]
    // Rilegge entrambi.
    ldp x0, x1, [x29, #16]
    // Li somma.
    add x0, x0, x1
    // Rimette a posto i registri e libera lo spazio.
    ldp x29, x30, [sp], #32
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il primo numero.
    mov x0, #3
    // Il secondo.
    mov x1, #4
    // Chiama la funzione.
    bl ipotenusa2
    // Conserva il risultato, 25.
    mov x19, x0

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

## Una funzione come argomento {#puntatore}
L’indirizzo della funzione viaggia in un registro: `blr` salta all’indirizzo che contiene.

```esempio
// Passa a una funzione l’indirizzo di un’altra funzione, che viene chiamata due volte: 9 al quadrato, poi ancora al quadrato.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione che calcola il quadrato.
quadrato:
    // Moltiplica il numero per sé stesso.
    mul x0, x0, x0
    // Torna a chi ha chiamato.
    ret

// Questa riceve un numero in x0 e l’indirizzo di una funzione in x1.
applica_due_volte:
    // Mette da parte x19 e l’indirizzo di ritorno.
    stp x19, x30, [sp, #-16]!
    // Conserva l’indirizzo della funzione.
    mov x19, x1
    // blr chiama la funzione che si trova all’indirizzo contenuto nel registro.
    blr x19
    // La chiama di nuovo: il risultato in x0 è già il nuovo argomento.
    blr x19
    // Rimette a posto i registri.
    ldp x19, x30, [sp], #16
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov x0, #9
    // L’indirizzo della funzione da applicare.
    ldr x1, =quadrato
    // Chiama la funzione.
    bl applica_due_volte
    // Conserva il risultato, 6561.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 6561
```

## Torre di Hanoi {#hanoi}
Il numero delle mosse: due volte quelle di n−1 dischi, più una.

```esempio
// Conta quante mosse servono per spostare 10 dischi nel gioco della torre di Hanoi.
// Per n dischi servono il doppio delle mosse di n − 1 dischi, più una.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione riceve il numero di dischi in x0.
mosse:
    // Senza dischi le mosse sono zero: il risultato è già in x0.
    cbz x0, 1f
    // Mette da parte l’indirizzo di ritorno.
    str x30, [sp, #-16]!
    // Toglie un disco.
    sub x0, x0, #1
    // Conta le mosse per quelli rimasti.
    bl mosse
    // Le raddoppia spostando i bit a sinistra.
    lsl x0, x0, #1
    // Aggiunge 1.
    add x0, x0, #1
    // Riprende l’indirizzo di ritorno.
    ldr x30, [sp], #16
// Torna a chi ha chiamato.
1:  ret

// Il programma comincia da qui.
_start:
    // Dieci dischi.
    mov x0, #10
    // Chiama la funzione.
    bl mosse
    // Conserva il risultato, 1023.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1023
```
