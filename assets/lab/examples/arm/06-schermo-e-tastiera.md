---
titolo: Schermo e tastiera
obiettivo: Chiedere servizi al sistema operativo, convertire numeri e testi.
---

## Un saluto {#saluto}
Il servizio 64 scrive sullo schermo: in `x1` l’indirizzo, in `x2` il numero di byte.

```esempio
.data
testo: .ascii "Buongiorno\n"
lunghezza = . - testo

.text
.global _start

_start:
    mov x0, #1
    ldr x1, =testo
    mov x2, #lunghezza
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
Buongiorno
```

## Alfabeto {#alfabeto}
I codici delle lettere sono consecutivi: basta sommare 1.

```esempio
.bss
riga: .zero 27

.text
.global _start

_start:
    ldr x1, =riga
    mov x3, x1
    mov w4, #'a'
1:  strb w4, [x3], #1
    add w4, w4, #1
    cmp w4, #'z'
    b.ls 1b
    mov w4, #10
    strb w4, [x3]
    mov x0, #1
    mov x2, #27
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Scrivere un numero {#numero}
Il resto della divisione per 10 è l’ultima cifra: il testo si riempie dal fondo.

```esempio
.bss
cifre: .zero 20
fondo:

.text
.global _start

// scrivi: stampa il numero senza segno contenuto in x0
scrivi:
    ldr x1, =fondo
    mov x5, x1
    mov w4, #10
    strb w4, [x1, #-1]!
    mov x3, #10
1:  udiv x6, x0, x3
    msub x7, x6, x3, x0
    add w7, w7, #'0'
    strb w7, [x1, #-1]!
    mov x0, x6
    cbnz x0, 1b
    sub x2, x5, x1
    mov x0, #1
    mov x8, #64
    svc #0
    ret

_start:
    ldr x0, =90210
    bl scrivi
    mov x0, #7
    bl scrivi

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
90210
7
```

## Leggere un nome {#nome}
Il servizio 63 legge dalla tastiera e risponde in `x0` quanti byte sono arrivati.

```esempio
.data
saluto: .ascii "Ciao, "
.bss
nome: .zero 50

.text
.global _start

_start:
    mov x0, #0
    ldr x1, =nome
    mov x2, #50
    mov x8, #63
    svc #0
    mov x19, x0
    mov x0, #1
    ldr x1, =saluto
    mov x2, #6
    mov x8, #64
    svc #0
    mov x0, #1
    ldr x1, =nome
    mov x2, x19
    svc #0

    mov x0, #0
    mov x8, #93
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
.bss
riga: .zero 20

.text
.global _start

// leggi: legge una riga e restituisce il numero in x0
leggi:
    mov x0, #0
    ldr x1, =riga
    mov x2, #20
    mov x8, #63
    svc #0
    mov x0, #0
    mov x3, #10
1:  ldrb w2, [x1], #1
    sub w2, w2, #'0'
    cmp w2, #9
    b.hi 2f
    madd x0, x0, x3, x2
    b 1b
2:  ret

_start:
    bl leggi
    mov x19, x0
    bl leggi
    add x19, x19, x0

    mov x0, #0
    mov x8, #93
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
.data
cifre: .ascii "0123456789ABCDEF"
riga:  .ascii "0000\n"

.text
.global _start

_start:
    mov x0, #2026
    ldr x1, =riga
    ldr x2, =cifre
    mov x3, #3
1:  and x4, x0, #15
    ldrb w5, [x2, x4]
    strb w5, [x1, x3]
    lsr x0, x0, #4
    subs x3, x3, #1
    b.pl 1b
    mov x0, #1
    mov x2, #5
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
07EA
```

## Maiuscole {#maiuscole}
Nelle lettere ASCII il bit 5 distingue minuscole e maiuscole: basta spegnerlo.

```esempio
.data
testo: .ascii "assembly\n"

.text
.global _start

_start:
    ldr x1, =testo
    mov x3, #8
    mov w5, #32
    mov x4, x1
1:  ldrb w2, [x4]
    bic w2, w2, w5
    strb w2, [x4], #1
    subs x3, x3, #1
    b.ne 1b
    mov x0, #1
    mov x2, #9
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
    svc #0
```
```uscita
ASSEMBLY
```
