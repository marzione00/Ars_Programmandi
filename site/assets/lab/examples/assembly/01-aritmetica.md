---
titolo: Registri e aritmetica
obiettivo: Spostare valori, sommare, moltiplicare, dividere.
---

## Una somma {#somma}
La destinazione è il primo operando e fornisce anche uno dei due valori.

```esempio
; Il programma più semplice: somma due numeri. Il risultato resta nel registro rbx.
; I registri sono le caselle in cui il processore tiene i valori su cui lavora; ciascuna contiene 64 bit.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; mov copia un valore: mette 40 in rbx.
    mov rbx, 40
    ; add aggiunge 2 a ciò che si trova in rbx, che diventa 42.
    add rbx, 2

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 42
```

## Moltiplicare con lea {#lea}
`lea` calcola base + indice × scala + costante senza toccare i flag: qui serve per moltiplicare per 5 e per 9.

```esempio
; Moltiplica 7 per 5 e per 9 senza usare l’istruzione di moltiplicazione.
; lea è nata per calcolare indirizzi, ma il conto che esegue serve anche per altro.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Mette 7 in rax.
    mov rax, 7
    ; Calcola rax + rax × 4, cioè 7 × 5, e lo mette in rbx: 35.
    lea rbx, [rax + rax*4]
    ; Calcola rax + rax × 8 + 1, cioè 7 × 9 + 1, e lo mette in r12: 64.
    lea r12, [rax + rax*8 + 1]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 35
r12 = 64
```

## Quoziente e resto {#divisione}
`div` divide la coppia `rdx:rax`: il quoziente va in `rax`, il resto in `rdx`.

```esempio
; Trasforma 137 minuti in ore e minuti con una divisione. In rbx restano le ore, in r12 i minuti.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da dividere va in rax.
    mov rax, 137
    ; rdx è la parte alta del numero da dividere: qui è zero.
    mov rdx, 0
    ; Il divisore.
    mov rcx, 60
    ; div divide: il quoziente resta in rax, il resto in rdx.
    div rcx
    ; Conserva le ore, 2.
    mov rbx, rax
    ; Conserva i minuti, 17.
    mov r12, rdx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 2
r12 = 17
```

## Divisione con segno {#segno}
`cqo` ripete il segno di `rax` in `rdx`; il quoziente si arrotonda verso lo zero.

```esempio
; Divide un numero negativo. Il quoziente finisce in rbx, il resto in r12.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da dividere.
    mov rax, -17
    ; cqo prolunga il segno di rax in rdx, come serve alla divisione con segno.
    cqo
    ; Il divisore.
    mov rcx, 5
    ; idiv divide tenendo conto del segno e tronca verso lo zero.
    idiv rcx
    ; Il quoziente è −3.
    mov rbx, rax
    ; Il resto è −2.
    mov r12, rdx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = -3
r12 = -2
```

## Scambiare due registri {#scambio}
`xchg` scambia i due contenuti senza un registro di appoggio.

```esempio
; Scambia il contenuto di due registri con una sola istruzione.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo registro contiene 1.
    mov rbx, 1
    ; Il secondo contiene 2.
    mov r12, 2
    ; xchg scambia i due valori.
    xchg rbx, r12

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 2
r12 = 1
```

## Estendere un numero piccolo {#estendere}
Lo stesso byte letto senza segno e con segno: 200 oppure −56.

```esempio
; Legge lo stesso byte in due modi: come numero senza segno e come numero con il segno.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; db riserva un byte e ci mette 200.
n db 200

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; movzx riempie di zeri lo spazio in più: legge 200.
    movzx rbx, byte [n]
    ; movsx ripete il bit del segno: gli stessi bit valgono −56.
    movsx r12, byte [n]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 200
r12 = -56
```

## Un prodotto di 128 bit {#prodotto}
`mul` conserva tutto il prodotto: la metà alta in `rdx`, quella bassa in `rax`.

```esempio
; Moltiplica per 2 il numero più grande che sta in 64 bit. Il risultato ne richiede 65.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Tutti i 64 bit accesi: il numero più grande.
    mov rax, 0xFFFFFFFFFFFFFFFF
    ; Il secondo fattore.
    mov rcx, 2
    ; mul moltiplica rax per rcx e distribuisce il risultato fra rdx e rax.
    mul rcx
    ; La metà alta contiene il bit in più, cioè 1.
    mov rbx, rdx
    ; La metà bassa contiene gli altri 64 bit.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
r12 = -2
```

## Valore assoluto senza salti {#assoluto}
`cmovs` copia soltanto se il risultato precedente era negativo.

```esempio
; Calcola il valore assoluto di un numero, cioè il numero senza segno, evitando i salti.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero di partenza.
    mov rbx, -9
    ; Ne fa una copia.
    mov rax, rbx
    ; neg cambia il segno della copia, che diventa 9.
    neg rax
    ; test di un registro con sé stesso ne rivela il segno.
    test rbx, rbx
    ; cmovs copia soltanto se il numero era negativo: rbx diventa 9.
    cmovs rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 9
```

## Sommare numeri a 128 bit {#riporto}
La prima somma lascia il riporto in CF, `adc` lo aggiunge alla seconda.

```esempio
; Aggiunge 1 a un numero di 128 bit, conservato in due registri da 64.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La metà bassa, con tutti i bit accesi.
    mov rbx, 0xFFFFFFFFFFFFFFFF
    ; La metà alta.
    mov r12, 1
    ; La somma supera i 64 bit: rbx torna a zero e il riporto resta nel flag CF.
    add rbx, 1
    ; adc somma anche il riporto: la metà alta diventa 2.
    adc r12, 0

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0
r12 = 2
```
