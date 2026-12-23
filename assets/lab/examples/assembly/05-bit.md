---
titolo: Bit
obiettivo: Maschere, spostamenti, conteggi e piccoli trucchi.
---

## Accendere, spegnere, invertire {#maschere}
OR accende il bit 0, AND con la maschera invertita spegne il bit 4, XOR inverte il bit 1.

```esempio
; Cambia un solo bit di un numero alla volta con tre operazioni: accendere, spegnere, invertire.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; 0b introduce un numero scritto in base 2.
    mov rbx, 0b11010110
    ; or con 1 accende l’ultimo bit e lascia gli altri come sono.
    or rbx, 1
    ; Riparte dallo stesso numero.
    mov r12, 0b11010110
    ; ~ rovescia la maschera: and spegne il solo bit che lì vale 0.
    and r12, ~0b00010000
    ; Riparte ancora dallo stesso numero.
    mov r13, 0b11010110
    ; xor inverte il bit indicato: qui era acceso e si spegne.
    xor r13, 0b00000010

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 215
r12 = 198
r13 = 212
```

## Contare i bit a uno {#conta}
`n AND (n − 1)` spegne l’ultimo bit acceso: il ciclo compie un giro per ogni uno. `popcnt` fa lo stesso in un’istruzione.

```esempio
; Conta i bit accesi di un numero in due modi: con un ciclo, in rbx, e con un’istruzione apposita, in r12.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da esaminare, con sei bit accesi.
    mov rdi, 0b10110111
    ; Il conto parte da zero.
    mov rbx, 0
    ; popcnt li conta in un colpo solo.
    popcnt r12, rdi
; L’inizio del ciclo.
giro:
    ; Controlla se è rimasto qualche bit.
    test rdi, rdi
    ; Se il numero è zero ha finito.
    jz fine
    ; Calcola il numero meno 1.
    lea rax, [rdi - 1]
    ; and fra i due spegne il bit acceso più a destra.
    and rdi, rax
    ; Conta un bit.
    inc rbx
    ; Ricomincia.
    jmp giro
; La fine.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 6
r12 = 6
```

## Estrarre il verde {#colore}
Si sposta il campo in fondo e si conservano otto bit.

```esempio
; Un colore sta in tre byte: rosso, verde, blu. Il programma ne estrae il verde, che finisce in rbx.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il colore in base 16: 3A è il rosso, 7F il verde, C2 il blu.
    mov rdi, 0x3A7FC2
    ; Ne fa una copia.
    mov rbx, rdi
    ; shr sposta a destra di 8 bit: il blu esce e il verde prende il suo posto.
    shr rbx, 8
    ; and con FF tiene soltanto gli ultimi 8 bit.
    and rbx, 0xFF

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 127
```

## Potenza di due {#potenza}
Una potenza di due ha un solo bit acceso.

```esempio
; Controlla se un numero è una potenza di 2, cioè se ha un solo bit acceso. In rbx resta 1 se lo è.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da controllare.
    mov rdi, 64
    ; La risposta parte da 0.
    mov rbx, 0
    ; Calcola il numero meno 1: in una potenza di 2 tutti i bit più bassi si accendono.
    lea rax, [rdi - 1]
    ; Se i due numeri non hanno bit in comune, il risultato è zero.
    test rdi, rax
    ; setz mette 1 in quel caso.
    setz bl

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
```

## Scambio con XOR {#xor}
Tre XOR scambiano due registri senza un terzo. È una curiosità: `xchg` e tre `mov` sono più leggibili.

```esempio
; Scambia due registri senza usare un terzo registro.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo valore.
    mov rbx, 5
    ; Il secondo.
    mov r12, 9
    ; xor accende i bit diversi: rbx ora contiene le differenze.
    xor rbx, r12
    ; Applicando le differenze al secondo si ottiene il primo, 5.
    xor r12, rbx
    ; Applicandole di nuovo si ottiene il secondo, 9.
    xor rbx, r12

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 9
r12 = 5
```

## Il bit più alto {#bsr}
`bsr` dà la posizione del bit acceso più alto: il numero delle cifre binarie è quella posizione più uno.

```esempio
; Trova la posizione del bit acceso più a sinistra e quanti bit servono per scrivere il numero.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da esaminare.
    mov rax, 2026
    ; bsr cerca da sinistra: la posizione, contata da 0, è 10.
    bsr rbx, rax
    ; Servono quindi 11 bit.
    lea r12, [rbx + 1]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 10
r12 = 11
```

## Moltiplicare con gli spostamenti {#moltiplicare}
Il prodotto si ottiene sommando il primo numero spostato, una volta per ogni bit acceso del secondo.

```esempio
; Moltiplica 123 per 45 usando soltanto somme e spostamenti di bit, come si fa in colonna con le cifre 0 e 1.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo fattore.
    mov rdi, 123
    ; Il secondo fattore.
    mov rsi, 45
    ; Il risultato parte da zero.
    mov rbx, 0
; L’inizio del ciclo.
giro:
    ; Controlla se il secondo fattore è finito.
    test rsi, rsi
    ; In quel caso il risultato è pronto.
    jz fine
    ; Guarda il suo ultimo bit.
    test rsi, 1
    ; Se è 0 non c’è niente da sommare.
    jz avanti
    ; Se è 1 aggiunge il primo fattore.
    add rbx, rdi
; Prepara il giro successivo.
avanti:
    ; shl sposta a sinistra: raddoppia il primo fattore.
    shl rdi, 1
    ; shr sposta a destra: passa al bit seguente del secondo.
    shr rsi, 1
    ; Ricomincia.
    jmp giro
; La fine: rbx vale 5535.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 5535
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la somma senza riporti, AND i riporti, da spostare di un posto: si ripete finché non ne restano.

```esempio
; Somma 77 e 55 senza usare add, con le stesse operazioni dei circuiti del processore.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rbx, 77
    ; Il secondo.
    mov rcx, 55
; L’inizio del ciclo.
giro:
    ; Copia il primo numero.
    mov rax, rbx
    ; and trova le posizioni in cui entrambi i bit sono accesi: lì nasce un riporto.
    and rax, rcx
    ; xor somma i bit senza contare i riporti.
    xor rbx, rcx
    ; I riporti valgono una posizione più a sinistra, quindi il doppio.
    lea rcx, [rax*2]
    ; Controlla se ci sono ancora riporti.
    test rcx, rcx
    ; Se ce ne sono li somma nel giro seguente. Alla fine rbx vale 132.
    jnz giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 132
```
