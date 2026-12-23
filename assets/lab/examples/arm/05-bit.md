---
titolo: Bit
obiettivo: Maschere, campi, conteggi e piccoli trucchi.
---

## Accendere, spegnere, invertire {#maschere}
OR accende il bit 0, `bic` spegne il bit 4, XOR inverte il bit 1.

```esempio
.text
.global _start

_start:
    mov x0, #0b11010110
    orr x19, x0, #1
    mov x1, #0b00010000
    bic x20, x0, x1
    eor x21, x0, #0b00000010

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 215
x20 = 198
x21 = 212
```

## Contare i bit a uno {#conta}
`n AND (n − 1)` spegne l’ultimo bit acceso: il ciclo compie un giro per ogni uno.

```esempio
.text
.global _start

_start:
    mov x0, #0b10110111
    mov x19, #0
1:  cbz x0, 2f
    sub x1, x0, #1
    and x0, x0, x1
    add x19, x19, #1
    b 1b
2:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 6
```

## Estrarre e sostituire un campo {#colore}
`ubfx` estrae il verde da un colore, `bfi` lo sostituisce.

```esempio
.text
.global _start

_start:
    ldr w0, =0x3A7FC2
    ubfx w19, w0, #8, #8
    mov w1, #0x10
    bfi w0, w1, #8, #8
    mov w20, w0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 127
x20 = 3805378
```

## Potenza di due {#potenza}
Una potenza di due ha un solo bit acceso.

```esempio
.text
.global _start

_start:
    mov x0, #64
    sub x1, x0, #1
    tst x0, x1
    cset x19, eq

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
```

## Quante cifre binarie {#cifre}
`clz` conta gli zeri iniziali: il resto dei 64 posti è occupato dal numero.

```esempio
.text
.global _start

_start:
    mov x0, #2026
    clz x1, x0
    mov x2, #64
    sub x19, x2, x1

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 11
```

## Specchiare i bit {#specchio}
`rbit` rovescia l’ordine dei bit; insieme a `clz` trova il bit acceso più basso.

```esempio
.text
.global _start

_start:
    mov w0, #0b1011000
    rbit w19, w0
    clz w20, w19                // posizione del primo uno da destra

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 436207616
x20 = 3
```

## Moltiplicare con gli spostamenti {#moltiplicare}
Il prodotto si ottiene sommando il primo numero spostato, una volta per ogni bit acceso del secondo.

```esempio
.text
.global _start

_start:
    mov x0, #123
    mov x1, #45
    mov x19, #0
1:  cbz x1, 3f
    tbz x1, #0, 2f
    add x19, x19, x0
2:  lsl x0, x0, #1
    lsr x1, x1, #1
    b 1b
3:

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 5535
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la somma senza riporti, AND i riporti, da spostare di un posto: si ripete finché non ne restano.

```esempio
.text
.global _start

_start:
    mov x19, #77
    mov x1, #55
1:  and x2, x19, x1         // riporti
    eor x19, x19, x1            // somma senza riporti
    lsl x1, x2, #1
    cbnz x1, 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 132
```
