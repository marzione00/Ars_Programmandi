---
titolo: Codice sicuro
obiettivo: Controllare indici, dimensioni e risposte del sistema operativo.
---

## Un indice da controllare {#indice}
Un solo confronto senza segno esclude sia gli indici troppo grandi sia quelli negativi, che letti così diventano enormi.

```esempio
.data
v: .quad 10, 20, 30, 40
quanti = (. - v) / 8

.text
.global _start

_start:
    mov x0, #-1                 // indice arrivato da fuori
    mov x19, #-1                // risposta in caso di rifiuto
    mov x2, #quanti
    cmp x0, x2
    b.hs fine
    ldr x1, =v
    ldr x19, [x1, x0, lsl #3]
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -1
```

## Leggere al massimo lo spazio disponibile {#limite}
La dimensione dello spazio riservato è anche il limite passato al sistema operativo: i byte in più restano in attesa.

```esempio
.bss
nome: .zero 8
spazio = . - nome

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =nome
    mov x2, #spazio             // mai più di 8 byte
    mov x8, #63
    svc #0
    mov x2, x0
    mov x0, #1
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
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
.data
testo: .ascii "ciao"

.text
.global _start

_start:
    mov x0, #7
    ldr x1, =testo
    mov x2, #4
    mov x8, #64
    svc #0
    cmp x0, #0
    csel x19, x0, xzr, lt       // −9: descrittore non aperto

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -9
```

## Somma con controllo {#traboccamento}
`b.vs` salta se il risultato con segno non entra nel registro: si può reagire invece di proseguire con un numero sbagliato.

```esempio
.text
.global _start

_start:
    mov x0, #0x7fffffffffffffff
    adds x19, x0, #1
    b.vc fine
    mov x19, #-1                // troppo grande
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -1
```

## La divisione che non avvisa {#divisore}
Dividere per zero su ARM dà 0 senza alcun errore: un controllo esplicito evita di scambiarlo per un risultato.

```esempio
.text
.global _start

_start:
    mov x0, #100
    mov x1, #0
    udiv x19, x0, x1            // 0, ma non è la risposta giusta
    mov x20, #-1
    cbz x1, fine                // il divisore va controllato prima
    udiv x20, x0, x1
fine:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0
x20 = -1
```

## Cancellare un segreto {#cancellare}
Dopo l’uso si azzera la memoria che conteneva la chiave: `stp` con `xzr` scrive 16 byte di zeri.

```esempio
.data
chiave: .quad 0x1122334455667788, 0x99AABBCCDDEEFF00

.text
.global _start

_start:
    ldr x0, =chiave
    stp xzr, xzr, [x0]
    ldp x1, x2, [x0]
    orr x19, x1, x2             // zero soltanto se entrambe lo sono

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0
```

## Confronto a tempo costante {#tempo-costante}
Si esaminano sempre tutti i byte, anche dopo una differenza: il numero delle istruzioni non rivela quanti erano giusti.

```esempio vista="lavoro"
.data
giusto: .ascii "a1b2c3d4"
prova:  .ascii "a1b2XXXX"

.text
.global _start

_start:
    ldr x0, =giusto
    ldr x1, =prova
    mov x2, #8
    mov w3, #0                  // differenze accumulate
1:  ldrb w4, [x0], #1
    ldrb w5, [x1], #1
    eor w4, w4, w5
    orr w3, w3, w4
    subs x2, x2, #1
    b.ne 1b
    cmp w3, #0
    cset x19, eq                // 1 se sono uguali

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0
```

## Il numero del processo {#pid}
`getpid` è uno dei servizi più semplici: nessun argomento, un numero in risposta. La vista Sistema operativo mostra il passaggio al kernel.

```esempio vista="sistema"
.text
.global _start

_start:
    mov x8, #172
    svc #0
    mov x19, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1000
```
