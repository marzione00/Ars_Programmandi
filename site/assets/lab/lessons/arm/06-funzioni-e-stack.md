---
titolo: Funzioni e stack
obiettivo: Chiamare una funzione, passare argomenti e salvare i registri.
---
`bl` salta a un’etichetta e mette in `x30` l’indirizzo dell’istruzione successiva; `ret` riprende da quell’indirizzo. Una funzione che non ne chiama altre non tocca la memoria.

```esempio
// Definisce una funzione che calcola il quadrato di un numero e la chiama due volte.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// quadrato: riceve un numero in x0, restituisce il quadrato in x0
quadrato:
    // Moltiplica il numero per sé stesso: il risultato resta in x0.
    mul x0, x0, x0
    // ret torna all’istruzione dopo la chiamata.
    ret

// Il programma comincia da qui.
_start:
    // Prepara il primo argomento.
    mov x0, #9
    // bl salta alla funzione e mette in x30 l’indirizzo a cui tornare.
    bl quadrato
    // Conserva il primo risultato, 81.
    mov x19, x0
    // Prepara il secondo argomento.
    mov x0, #4
    // Chiama di nuovo la funzione.
    bl quadrato
    // Aggiunge il secondo risultato: 81 + 16.
    add x19, x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 97
```

## La convenzione

Affinché funzioni scritte da persone diverse possano collaborare si segue una convenzione comune.

| Uso | Registri |
|---|---|
| argomenti, in ordine | da `x0` a `x7` |
| risultato | `x0` |
| da restituire come erano | da `x19` a `x28`, `x29` |
| indirizzo di ritorno | `x30` |
| liberamente modificabili | gli altri, `x0`–`x7` compresi |

## Salvare i registri

Una seconda chiamata riscrive `x30`. Una funzione che ne chiama un’altra deve quindi conservarlo sullo stack, una zona di memoria in cui l’ultimo valore depositato è il primo a essere ripreso. Il registro `sp` ne indica la cima e deve restare un multiplo di 16: per questo si salvano due registri per volta, con `stp` e `ldp`.

```esempio
// Una funzione che ne chiama un’altra e mette al sicuro i registri che le servono.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// somma_quadrati: x0 al quadrato più x1 al quadrato
somma_quadrati:
    // Riserva 32 byte sullo stack e vi salva due registri; x30 è l’indirizzo di ritorno, che la prossima chiamata cambierebbe.
    stp x29, x30, [sp, #-32]!
    // Salva altri due registri, che appartengono a chi ha chiamato.
    stp x19, x20, [sp, #16]
    // Il secondo argomento servirà dopo la chiamata.
    mov x19, x1
    // Calcola il quadrato del primo argomento, già in x0.
    bl quadrato
    // Conserva il risultato.
    mov x20, x0
    // Prepara il secondo argomento.
    mov x0, x19
    // Calcola il secondo quadrato.
    bl quadrato
    // Somma i due risultati.
    add x0, x0, x20
    // Rimette i registri com’erano.
    ldp x19, x20, [sp, #16]
    // Riprende l’indirizzo di ritorno e restituisce lo spazio dello stack.
    ldp x29, x30, [sp], #32
    // Torna a chi ha chiamato.
    ret

// La funzione che calcola un quadrato.
quadrato:
    // Moltiplica il numero per sé stesso.
    mul x0, x0, x0
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Un valore che non deve andare perso.
    mov x19, #1000
    // Il primo argomento.
    mov x0, #3
    // Il secondo argomento.
    mov x1, #4
    // Chiama la funzione.
    bl somma_quadrati
    // Il risultato è 25, e x19 vale ancora 1000.
    mov x21, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x21 = 25
x19 = 1000
```

`stp x29, x30, [sp, #-32]!` compie in una volta due gesti: abbassa `sp` di 32 byte e scrive i due registri. L’istruzione che chiude la funzione li compie al contrario. Eseguendo un passo alla volta, la scheda **Passo passo** mostra il contenuto dello stack.

Che cosa succede senza salvare `x30`? La funzione torna all’istruzione che segue la propria ultima chiamata, e il programma non finisce mai oppure salta altrove. È l’errore più comune di chi comincia.

## Ricorsione

Una funzione può chiamare se stessa, perché ogni chiamata deposita sullo stack il proprio indirizzo di ritorno e i propri dati.

```esempio
// Calcola il fattoriale di 5 con una funzione che richiama sé stessa.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// fattoriale: n in x0, risultato in x0
fattoriale:
    // Confronta il numero con 1.
    cmp x0, #1
    // Se è più grande serve un’altra chiamata.
    b.gt 1f
    // Il caso che si risolve subito: il fattoriale di 1 è 1.
    mov x0, #1
    // Torna a chi ha chiamato.
    ret
// Mette sullo stack il numero e l’indirizzo di ritorno: la chiamata li cambierebbe.
1:  stp x0, x30, [sp, #-16]!
    // Il numero precedente.
    sub x0, x0, #1
    // In x0 arriva il fattoriale del numero precedente.
    bl fattoriale
    // Riprende il numero e l’indirizzo di ritorno.
    ldp x1, x30, [sp], #16
    // Moltiplica il numero per il risultato.
    mul x0, x0, x1
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il numero di cui calcolare il fattoriale.
    mov x0, #5
    // Chiama la funzione.
    bl fattoriale
    // Conserva il risultato, 120.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 120
```

## Esercizio: Il maggiore di tre {#massimo3}
La funzione `massimo` è già scritta: restituisce il maggiore fra `x0` e `x1`. Scrivi `massimo3`, che riceve tre numeri in `x0`, `x1`, `x2` e chiama due volte `massimo`. La funzione `massimo` può modificare `x2`, quindi il terzo numero va conservato.

```inizio
.text
.global _start

massimo:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0                  // x2 è liberamente modificabile
    ret

massimo3:
    ret

_start:
    mov x0, #4
    mov x1, #9
    mov x2, #6
    bl massimo3

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

massimo:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0                  // x2 è liberamente modificabile
    ret

massimo3:
    stp x2, x30, [sp, #-16]!
    bl massimo
    ldr x1, [sp]
    bl massimo
    ldp x2, x30, [sp], #16
    ret

_start:
    mov x0, #4
    mov x1, #9
    mov x2, #6
    bl massimo3

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

massimo:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0
    ret

massimo3:
    mov x9, x30
    bl massimo
    mov x1, x2
    bl massimo
    mov x30, x9
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

massimo:
    cmp x0, x1
    csel x0, x0, x1, gt
    mov x2, #0
    ret

massimo3:
    mov x19, x2
    mov x20, x30
    bl massimo
    mov x1, x19
    bl massimo
    mov x30, x20
    ret

_start:
    mov x8, #93
    svc #0
```
```prova nome="Il maggiore è il terzo" chiama=massimo3 x0=4 x1=9 x2=26 atteso-x0=26
```
```prova nome="Il maggiore è il primo" chiama=massimo3 x0=40 x1=9 x2=26 atteso-x0=40
```
```prova nome="Numeri negativi" chiama=massimo3 x0=-5 x1=-3 x2=-4 atteso-x0=-3
```
```prova nome="I registri x19 e x20 devono tornare come erano" chiama=massimo3 x0=4 x1=9 x2=26 x19=777 x20=888 atteso-x0=26 atteso-x19=777 atteso-x20=888
```
```regola richiede="\bbl\s+massimo\b"
L’esercizio chiede di usare la funzione massimo.
```
```suggerimento
Prima della chiamata salva insieme il terzo numero e l’indirizzo di ritorno: `stp x2, x30, [sp, #-16]!`.
```
```suggerimento
Dopo la prima chiamata il terzo numero si trova in cima allo stack: `ldr x1, [sp]`.
```

## Esercizio: Successione di Fibonacci {#fibonacci}
Scrivi la funzione `fib`, che riceve `n` in `x0` e restituisce in `x0` l’elemento di indice `n` della successione 0, 1, 1, 2, 3, 5, 8… in cui ogni numero è la somma dei due precedenti. Puoi usare un ciclo oppure la ricorsione.

```inizio
.text
.global _start

fib:
    mov x0, #0
    ret

_start:
    mov x0, #10
    bl fib

    mov x8, #93
    svc #0
```
```soluzione
.text
.global _start

fib:
    mov x1, #0                  // elemento attuale
    mov x2, #1                  // elemento successivo
1:  cbz x0, 2f
    add x3, x1, x2
    mov x1, x2
    mov x2, x3
    sub x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x0, #10
    bl fib

    mov x8, #93
    svc #0
```
```sbagliata
.text
.global _start

fib:
    mov x1, #0
    mov x19, #1
1:  cbz x0, 2f
    add x3, x1, x19
    mov x1, x19
    mov x19, x3
    sub x0, x0, #1
    b 1b
2:  mov x0, x1
    ret

_start:
    mov x8, #93
    svc #0
```
```prova chiama=fib x0=10 atteso-x0=55
```
```prova chiama=fib x0=0 atteso-x0=0
```
```prova chiama=fib x0=1 atteso-x0=1
```
```prova nome="I registri x19 e x20 devono tornare come erano" chiama=fib x0=20 x19=777 x20=888 atteso-x0=6765 atteso-x19=777 atteso-x20=888
```
```suggerimento
Tieni due numeri consecutivi in due registri e a ogni giro passa ai due successivi.
```
```suggerimento
Con `n` uguale a 0 il ciclo non deve compiere alcun giro: controlla `x0` all’inizio.
```
