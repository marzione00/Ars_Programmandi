---
titolo: Cicli e array
obiettivo: Ripetere un gruppo di istruzioni e percorrere una sequenza di valori.
---
Un ciclo è un salto all’indietro. Servono un contatore, le istruzioni da ripetere e una condizione che, prima o poi, smetta di essere vera.

```esempio
.text
.global _start

_start:
    mov x19, #0                 // somma
    mov x1, #100                // contatore, da 100 a 1
giro:
    add x19, x19, x1
    subs x1, x1, #1             // toglie 1 e aggiorna i flag
    b.ne giro                   // finché non arriva a zero

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 5050
```

Contare verso il basso risparmia un’istruzione: `subs` prepara da sola i flag che il salto legge.

Fai clic sul numero di una riga per inserire un punto di arresto, poi premi **Esegui**: il programma si ferma ogni volta che arriva a quella riga e **Riprendi** lo fa proseguire.

## Percorrere un array

La forma `[x1], #8` legge un elemento e porta l’indirizzo al successivo. Un ciclo che percorre un array diventa così molto breve.

```esempio
.data
v:  .quad 4, 9, 1, 7, 3
    quanti = (. - v) / 8        // numero di elementi, calcolato dall'assemblatore

.text
.global _start

_start:
    ldr x1, =v
    mov x2, #quanti
    ldr x19, [x1]               // il più grande visto finora
1:  ldr x3, [x1], #8
    cmp x3, x19
    csel x19, x3, x19, gt
    subs x2, x2, #1
    b.ne 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 9
```

Il punto indica la posizione corrente: la differenza `. - v` è il numero di byte occupati dall’array.

## Con un indice

Quando serve anche la posizione si tiene un indice e lo si moltiplica per la dimensione di un elemento con `lsl`: di 3 posti per otto byte, di 2 per quattro.

```esempio
.data
v:  .word 12, -5, 8, -1, 20

.text
.global _start

_start:
    ldr x1, =v
    mov x2, #0                      // indice
    mov x19, #-1                    // posizione dell'ultimo valore negativo
1:  cmp x2, #5
    b.ge 2f
    ldrsw x3, [x1, x2, lsl #2]      // quattro byte, con il loro segno
    cmp x3, #0
    csel x19, x2, x19, lt
    add x2, x2, #1
    b 1b
2:
    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 3
```

Il controllo si trova all’inizio del ciclo, quindi il programma è corretto anche per un array senza elementi.

## Esercizio: Somma di un array {#somma}
Scrivi la funzione `somma`, che riceve in `x0` l’indirizzo di un array di valori da otto byte e in `x1` il numero di elementi, e restituisce in `x0` la somma. Per un array senza elementi il risultato è 0.

```inizio
.data
dati: .quad 5, 10, 15

.text
.global _start

somma:
    mov x0, #0
    ret

_start:
    ldr x0, =dati
    mov x1, #3
    bl somma

    mov x8, #93
    svc #0
```
```soluzione
.data
dati: .quad 5, 10, 15

.text
.global _start

somma:
    mov x2, #0
1:  cbz x1, 2f
    ldr x3, [x0], #8
    add x2, x2, x3
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    ldr x0, =dati
    mov x1, #3
    bl somma

    mov x8, #93
    svc #0
```
```sbagliata
.data
dati: .quad 5, 10, 15

.text
.global _start

somma:
    mov x2, #0
1:  ldr x3, [x0], #8
    add x2, x2, x3
    subs x1, x1, #1
    b.gt 1b
    mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```sbagliata
.data
dati: .quad 5, 10, 15

.text
.global _start

somma:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    add x2, x2, x3
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Quattro elementi: 100, -30, 7, 1" chiama=_prova atteso-x0=78
_prova:
    ldr x0, =_dati
    mov x1, #4
    b somma
.data
_dati: .quad 100, -30, 7, 1, 5000
```
```verifica nome="Nessun elemento" chiama=_prova atteso-x0=0
_prova:
    ldr x0, =_dati
    mov x1, #0
    b somma
.data
_dati: .quad 5000, 5000
```
```verifica nome="Un solo elemento" chiama=_prova atteso-x0=5000000000
_prova:
    ldr x0, =_dati
    mov x1, #1
    b somma
.data
_dati: .quad 5000000000, 1
```
```suggerimento
Tieni la somma in `x2`: `x0` serve per l’indirizzo fino alla fine.
```
```suggerimento
Controlla `x1` con `cbz` all’inizio del ciclo, prima di leggere.
```

## Esercizio: Contare i valori negativi {#negativi}
Scrivi la funzione `negativi`, che riceve in `x0` l’indirizzo di un array di valori con segno da **quattro** byte e in `x1` il numero di elementi, e restituisce in `x0` quanti elementi sono negativi.

```inizio
.data
dati: .word 3, -1, 0, -8

.text
.global _start

negativi:
    mov x0, #0
    ret

_start:
    ldr x0, =dati
    mov x1, #4
    bl negativi

    mov x8, #93
    svc #0
```
```soluzione
.data
dati: .word 3, -1, 0, -8

.text
.global _start

negativi:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    cmp w3, #0
    cinc x2, x2, lt             // aggiunge 1 se il valore è negativo
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    ldr x0, =dati
    mov x1, #4
    bl negativi

    mov x8, #93
    svc #0
```
```sbagliata
.data
dati: .word 3, -1, 0, -8

.text
.global _start

negativi:
    mov x2, #0
1:  cbz x1, 2f
    ldr w3, [x0], #4
    cmp x3, #0
    cinc x2, x2, lt
    sub x1, x1, #1
    b 1b
2:  mov x0, x2
    ret

_start:
    mov x8, #93
    svc #0
```
```verifica nome="Gli elementi 3, -1, 0, -8, -2" chiama=_prova atteso-x0=3
_prova:
    ldr x0, =_dati
    mov x1, #5
    b negativi
.data
_dati: .word 3, -1, 0, -8, -2, -7, -7, -7, -7, -7
```
```verifica nome="Nessun valore negativo" chiama=_prova atteso-x0=0
_prova:
    ldr x0, =_dati
    mov x1, #3
    b negativi
.data
_dati: .word 0, 1, 2, -3
```
```suggerimento
`ldr w3` azzera la metà alta di `x3`: il confronto va fatto su `w3`, che contiene il segno, oppure il valore va letto con `ldrsw`.
```
```suggerimento
`cinc x2, x2, lt` aumenta il contatore soltanto se la condizione è vera.
```
