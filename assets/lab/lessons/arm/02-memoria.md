---
titolo: Dati e memoria
obiettivo: Dichiarare dati, leggerli con ldr e scriverli con str.
---
I calcoli avvengono soltanto fra registri. Per usare un dato che si trova in memoria occorrono tre passi: portarlo in un registro con `ldr`, calcolare, riportare il risultato in memoria con `str`. È la caratteristica che distingue ARM dai processori x86, dove un’istruzione aritmetica può leggere direttamente la memoria.

```esempio
.data
prezzo: .quad 42            // otto byte che contengono 42
sconto: .quad 7

.bss
finale: .zero 8             // spazio per un valore di otto byte

.text
.global _start

_start:
    ldr x1, =prezzo         // x1 = indirizzo di prezzo
    ldr x2, [x1]            // x2 = valore che si trova lì
    ldr x1, =sconto
    ldr x3, [x1]
    sub x19, x2, x3
    ldr x1, =finale
    str x19, [x1]           // scrive il risultato in memoria

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 35
```

`ldr x1, =prezzo` mette nel registro un indirizzo; `ldr x2, [x1]`, con le parentesi quadre, mette nel registro il contenuto della memoria a quell’indirizzo. In `str` l’ordine degli operandi non cambia: il registro da scrivere resta il primo.

| Dichiarazione | Byte per valore | Lettura | Scrittura |
|---|---|---|---|
| `.byte` | 1 | `ldrb w0` | `strb w0` |
| `.hword` | 2 | `ldrh w0` | `strh w0` |
| `.word` | 4 | `ldr w0` | `str w0` |
| `.quad` | 8 | `ldr x0` | `str x0` |

`ldrb` e `ldrh` azzerano il resto del registro. Per i numeri con segno si usano `ldrsb`, `ldrsh` e `ldrsw`, che ripetono il segno.

## Tre modi di indicare un indirizzo

Accanto al registro può comparire una distanza in byte.

```esempio
.data
v:  .quad 10, 20, 30, 40        // quattro valori consecutivi

.text
.global _start

_start:
    ldr x1, =v
    ldr x19, [x1, #8]           // secondo elemento: x1 non cambia
    ldr x20, [x1], #8           // primo elemento, poi x1 avanza di 8
    ldr x21, [x1, #8]!          // x1 avanza di 8, poi legge: terzo elemento
    mov x2, #3
    ldr x1, =v
    ldr x22, [x1, x2, lsl #3]   // elemento di indice 3: v + 3 * 8

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 20
x20 = 10
x21 = 30
x22 = 40
```

La forma con la distanza dopo la parentesi serve a percorrere una sequenza: legge un elemento e prepara l’indirizzo del successivo in una sola istruzione.

## L’ordine dei byte

Un valore di più byte è conservato a partire dal byte meno significativo, secondo l’ordine detto little endian.

```esempio
.data
n:  .word 0x11223344

.text
.global _start

_start:
    ldr x1, =n
    ldrb w19, [x1]              // il primo byte in memoria
    ldrb w20, [x1, #3]          // l’ultimo
    strb wzr, [x1]              // azzera un solo byte
    ldr w21, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0x44
x20 = 0x11
x21 = 0x11223300
```

## Un indirizzo non valido

Il registro fra parentesi quadre deve contenere un indirizzo del programma. Se contiene altro, il sistema operativo interrompe il programma con un errore di segmentazione:

```esempio errore="indirizzo"
.text
.global _start

_start:
    mov x1, #5
    ldr x0, [x1]                // 5 non è un indirizzo del programma
    mov x8, #93
    svc #0
```

## Esercizio: Somma di tre dati {#somma}
La funzione `somma` riceve in `x0` l’indirizzo di tre valori consecutivi da otto byte e deve restituire in `x0` la loro somma.

```inizio
.data
dati: .quad 4, 9, 30

.text
.global _start

somma:
    ret

_start:
    ldr x0, =dati
    bl somma

    mov x8, #93
    svc #0
```
```soluzione
.data
dati: .quad 4, 9, 30

.text
.global _start

somma:
    ldr x1, [x0]
    ldr x2, [x0, #8]
    ldr x3, [x0, #16]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    ldr x0, =dati
    bl somma

    mov x8, #93
    svc #0
```
```sbagliata
.data
dati: .quad 4, 9, 30

.text
.global _start

somma:
    ldr x1, [x0]
    ldr x2, [x0, #1]
    ldr x3, [x0, #2]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
dati: .quad 4, 9, 30

.text
.global _start

somma:
    ldr x0, =dati
    ldr x1, [x0]
    ldr x2, [x0, #8]
    ldr x3, [x0, #16]
    add x0, x1, x2
    add x0, x0, x3
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Somma di 100, -30 e 7" chiama=_prova atteso-x0=77
_prova:
    ldr x0, =_dati
    b somma
.data
_dati: .quad 100, -30, 7
```
```verifica nome="Valori che non entrano in quattro byte" chiama=_prova atteso-x0=15000000001
_prova:
    ldr x0, =_dati
    b somma
.data
_dati: .quad 5000000000, 1, 10000000000
```
```suggerimento
Ogni valore occupa otto byte, quindi il secondo si trova a `[x0, #8]`.
```
```suggerimento
Usa l’indirizzo che arriva in `x0`: la verifica passa altri dati. Leggi i tre valori prima di modificare `x0`.
```

## Esercizio: Invertire i byte {#byte}
La funzione `inverti` riceve in `x0` l’indirizzo di quattro byte e ne inverte l’ordine in memoria: il primo diventa l’ultimo, il secondo diventa il terzo.

```inizio
.data
quattro: .byte 1, 2, 3, 4

.text
.global _start

inverti:
    ret

_start:
    ldr x0, =quattro
    bl inverti
    ldr x1, =quattro
    ldr w19, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```soluzione
.data
quattro: .byte 1, 2, 3, 4

.text
.global _start

inverti:
    ldr w1, [x0]
    rev w1, w1
    str w1, [x0]
    ret

_start:
    ldr x0, =quattro
    bl inverti
    ldr x1, =quattro
    ldr w19, [x1]

    mov x0, #0
    mov x8, #93
    svc #0
```
```sbagliata
.data
quattro: .byte 1, 2, 3, 4

.text
.global _start

inverti:
    ldrb w1, [x0]
    ldrb w2, [x0, #3]
    strb w2, [x0]
    strb w1, [x0, #3]
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
quattro: .byte 1, 2, 3, 4

.text
.global _start

inverti:
    ldr x1, [x0]
    rev x1, x1
    str x1, [x0]
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="I byte 0x11, 0x22, 0x33, 0x44" chiama=_prova atteso-x0=0x11223344
_prova:
    stp x29, x30, [sp, #-16]!
    ldr x0, =_dati
    bl inverti
    ldr x1, =_dati
    ldr w0, [x1]
    ldp x29, x30, [sp], #16
    ret
.data
_dati: .byte 0x11, 0x22, 0x33, 0x44, 0x55, 0, 0, 0
```
```verifica nome="Il byte successivo resta invariato" chiama=_prova atteso-x0=0x55
_prova:
    stp x29, x30, [sp, #-16]!
    ldr x0, =_dati
    bl inverti
    ldr x1, =_dati
    ldrb w0, [x1, #4]
    ldp x29, x30, [sp], #16
    ret
.data
_dati: .byte 0x11, 0x22, 0x33, 0x44, 0x55, 0, 0, 0
```
```suggerimento
Con `ldrb` leggi in quattro registri diversi i quattro byte, poi scrivili con `strb` nelle posizioni opposte.
```
```suggerimento
Esiste anche un’istruzione che inverte i byte di un registro: `rev w1, w1`.
```
