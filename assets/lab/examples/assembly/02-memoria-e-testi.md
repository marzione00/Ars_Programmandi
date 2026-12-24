---
titolo: Memoria e testi
obiettivo: Leggere e scrivere dati, percorrere array e stringhe.
---

## Leggere, calcolare, scrivere {#variabili}
Il calcolo può avvenire direttamente sulla memoria.

```esempio
; Toglie lo sconto da un prezzo che si trova in memoria. Il risultato finisce anche in rbx.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; dq riserva otto byte in memoria, li chiama prezzo e ci mette 42.
prezzo dq 42
; Fa lo stesso per lo sconto.
sconto dq 7

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Le parentesi quadre leggono la memoria: copia lo sconto nel registro rax.
    mov rax, [sconto]
    ; sub sottrae rax direttamente dal valore in memoria.
    sub [prezzo], rax
    ; Rilegge il prezzo, ora 35.
    mov rbx, [prezzo]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 35
```

## Elementi di un array {#array}
L’indice si moltiplica per la dimensione dell’elemento, qui otto byte.

```esempio
; Legge un elemento di un array, lo sostituisce e lo rilegge.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Quattro valori di otto byte, uno dopo l’altro in memoria.
v dq 10, 20, 30, 40

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La posizione dell’elemento, contata da 0.
    mov rcx, 2
    ; L’indirizzo è quello di v più la posizione per 8 byte: legge 30.
    mov rbx, [v + rcx*8]
    ; Scrive 99 nello stesso posto. qword dice che il valore occupa otto byte.
    mov qword [v + rcx*8], 99
    ; Lo rilegge scrivendo la distanza in byte: 2 × 8 fa 16.
    mov r12, [v + 16]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 30
r12 = 99
```

## Lunghezza di un testo {#lunghezza}
Si avanza fino al byte zero che chiude il testo.

```esempio
; Conta i caratteri di un testo che termina con un byte uguale a zero. Il conto finisce in rbx.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; db riserva un byte per ogni carattere; lo zero finale segna la fine.
testo db "Ars Programmandi", 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rbx è insieme il conto e la posizione del carattere da guardare.
    mov rbx, 0
; L’inizio del ciclo.
giro:
    ; Confronta con zero il byte in quella posizione. byte dice quanto è grande il valore.
    cmp byte [testo + rbx], 0
    ; Se è zero il testo è finito.
    je fine
    ; Passa al carattere seguente.
    inc rbx
    ; Ricomincia.
    jmp giro
; La fine del testo.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 16
```

## Contare le vocali {#vocali}
Per ogni carattere si cerca in un secondo testo che contiene le vocali.

```esempio
; Conta le vocali di una frase confrontando ogni carattere con un elenco. Il conto finisce in rbx.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La frase, chiusa da uno zero.
testo db "La biblioteca apre alle nove", 0
; L’elenco delle vocali, chiuso da uno zero.
vocali db "aeiouAEIOU", 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il conto parte da zero.
    mov rbx, 0
    ; rsi contiene l’indirizzo del primo carattere.
    mov rsi, testo
; Il ciclo che passa i caratteri della frase.
carattere:
    ; Legge un carattere; al è la parte bassa di rax, grande un byte.
    mov al, [rsi]
    ; Avanza al carattere seguente.
    inc rsi
    ; Controlla se è lo zero finale.
    test al, al
    ; In quel caso ha finito.
    jz fine
    ; rdi torna all’inizio dell’elenco delle vocali.
    mov rdi, vocali
; Il ciclo che passa le vocali.
confronta:
    ; Legge una vocale.
    mov cl, [rdi]
    ; Avanza alla seguente.
    inc rdi
    ; Controlla se l’elenco è finito.
    test cl, cl
    ; Nessuna corrispondenza: passa a un altro carattere.
    jz carattere
    ; Confronta il carattere con la vocale.
    cmp al, cl
    ; jne salta se sono diversi: prova la vocale seguente.
    jne confronta
    ; Sono uguali: conta una vocale.
    inc rbx
    ; Passa a un altro carattere.
    jmp carattere
; La fine della frase.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 12
```

## Rovesciare un testo {#rovescia}
Due indirizzi partono dagli estremi e si avvicinano scambiando i caratteri.

```esempio
; Rovescia una parola scambiando il primo carattere con l’ultimo, il secondo con il penultimo, e la scrive sullo schermo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La parola da rovesciare.
testo db "lezione"
; $ è il punto in cui si trova l’assemblatore: meno l’inizio dà la lunghezza. equ le assegna un nome.
lunghezza equ $ - testo
; Il carattere 10 manda a capo.
acapo db 10

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rsi indica il primo carattere.
    mov rsi, testo
    ; rdi indica l’ultimo.
    lea rdi, [testo + lunghezza - 1]
; L’inizio del ciclo.
giro:
    ; Confronta i due indirizzi.
    cmp rsi, rdi
    ; jae salta quando si sono incontrati: lo scambio è finito.
    jae scrivi
    ; Legge il carattere di sinistra.
    mov al, [rsi]
    ; Legge quello di destra.
    mov cl, [rdi]
    ; Scrive a sinistra quello di destra.
    mov [rsi], cl
    ; Scrive a destra quello di sinistra.
    mov [rdi], al
    ; L’indirizzo di sinistra avanza.
    inc rsi
    ; Quello di destra arretra.
    dec rdi
    ; Ricomincia.
    jmp giro
; Qui comincia la scrittura.
scrivi:
    ; Prepara la richiesta al sistema numero 1: scrivere.
    mov rax, 1
    ; Dove scrivere: 1 è lo schermo.
    mov rdi, 1
    ; L’indirizzo del testo.
    mov rsi, testo
    ; Quanti byte scrivere: la parola e l’a capo.
    mov rdx, lunghezza + 1
    ; syscall passa la richiesta al sistema operativo.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
enoizel
```

## Copiare un blocco {#copia}
`rep movsb` copia `rcx` byte da `rsi` a `rdi` con una sola istruzione.

```esempio
; Copia 32 byte da una zona di memoria a un’altra con una sola istruzione che si ripete.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Quattro valori di otto byte: 32 byte in tutto.
origine dq 1, 2, 3, 4
; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio in cui copiarli.
destinazione resq 4

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rsi contiene l’indirizzo di partenza.
    mov rsi, origine
    ; rdi contiene l’indirizzo di arrivo.
    mov rdi, destinazione
    ; rcx contiene quanti byte copiare.
    mov rcx, 32
    ; movsb copia un byte e avanza; rep lo ripete finché rcx arriva a zero.
    rep movsb
    ; Legge l’ultimo valore copiato, il 4.
    mov rbx, [destinazione + 24]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 4
```

## L’ordine dei byte {#endian}
Il byte meno significativo occupa l’indirizzo più basso.

```esempio
; Mostra in quale ordine i quattro byte di un numero stanno in memoria.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; dd riserva quattro byte. In base 16 ogni coppia di cifre è un byte: 11, 22, 33, 44.
n dd 0x11223344

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; movzx legge un byte e riempie il resto di zeri: il primo in memoria è 44, il meno importante.
    movzx rbx, byte [n]
    ; L’ultimo è 11, il più importante.
    movzx r12, byte [n + 3]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 68
r12 = 17
```

## Una tabella a due dimensioni {#tabella}
La posizione è riga × numero di colonne + colonna.

```esempio
; Legge un elemento di una tabella di due righe e tre colonne, conservata in memoria una riga dopo l’altra.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La prima riga.
tabella dq 1, 2, 3
        ; La seconda, subito dopo la prima.
        dq 4, 5, 6
; Dà un nome al numero delle colonne.
colonne equ 3

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La riga cercata, contata da 0.
    mov rax, 1
    ; Riga per numero di colonne: quanti elementi vengono prima di questa riga.
    imul rax, colonne
    ; Più la colonna, anch’essa contata da 0.
    add rax, 2
    ; Legge l’elemento, che è 6.
    mov rbx, [tabella + rax*8]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 6
```
