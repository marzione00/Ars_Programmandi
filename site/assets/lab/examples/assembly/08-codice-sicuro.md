---
titolo: Codice sicuro
obiettivo: Controllare indici, dimensioni e risposte del sistema operativo.
---

## Un indice da controllare {#indice}
Un solo confronto senza segno esclude sia gli indici troppo grandi sia quelli negativi, che letti così diventano enormi.

```esempio
; Legge un elemento di un array soltanto se la posizione richiesta esiste. In rbx resta il valore, oppure −1 se è stata rifiutata.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Quattro valori.
v dq 10, 20, 30, 40
; Quanti sono.
quanti equ ($ - v) / 8

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La posizione arrivata da fuori: è sbagliata.
    mov rcx, -1
    ; Prepara la risposta in caso di rifiuto.
    mov rbx, -1
    ; Confronta la posizione con il numero degli elementi.
    cmp rcx, quanti
    ; jae confronta senza segno: −1 diventa un numero enorme, quindi viene rifiutato anche lui.
    jae fine
    ; La posizione è valida: legge l’elemento.
    mov rbx, [v + rcx*8]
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
rbx = -1
```

## Leggere al massimo lo spazio disponibile {#limite}
La dimensione dello spazio riservato è anche il limite passato al sistema operativo: i byte in più restano in attesa.

```esempio
; Legge un nome in uno spazio di 8 byte senza mai superarlo.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio riservato.
nome resb 8
; La sua dimensione, calcolata dall’assemblatore.
spazio equ $ - nome

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Dalla tastiera.
    mov rdi, 0
    ; Dove mettere i caratteri.
    mov rsi, nome
    ; Il numero massimo di byte è proprio la dimensione dello spazio.
    mov rdx, spazio
    ; Passa la richiesta.
    syscall
    ; rax dice quanti byte sono arrivati: ne scriverà altrettanti.
    mov rdx, rax
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Passa la richiesta.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```ingresso
Massimiliano
```
```uscita
Massimil
```

## La risposta del sistema operativo {#risposta}
Un numero negativo in `rax` è un errore: qui il descrittore 7 non è aperto. Ignorarlo significa credere di aver scritto.

```esempio
; Controlla la risposta del sistema operativo dopo una richiesta sbagliata. In rbx resta il codice dell’errore.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Un testo da scrivere.
testo db "ciao"

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Il descrittore 7 non è stato aperto: la richiesta fallirà.
    mov rdi, 7
    ; L’indirizzo del testo.
    mov rsi, testo
    ; Quattro byte.
    mov rdx, 4
    ; Passa la richiesta.
    syscall
    ; Suppone che sia andata bene.
    mov rbx, 0
    ; Guarda il segno della risposta.
    test rax, rax
    ; jns salta se non è negativa.
    jns fine
    ; Un numero negativo è un errore: qui −9, cioè descrittore non aperto.
    mov rbx, rax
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
rbx = -9
```

## Somma con controllo {#traboccamento}
`jo` salta se il risultato con segno non entra nel registro: si può reagire invece di proseguire con un numero sbagliato.

```esempio
; Aggiunge 1 al numero più grande possibile e si accorge che il risultato non è valido.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il più grande intero con segno di 64 bit.
    mov rax, 0x7FFFFFFFFFFFFFFF
    ; La risposta parte da zero.
    mov rbx, 0
    ; La somma supera il limite: il processore accende il flag OF.
    add rax, 1
    ; jo salta quando quel flag è acceso.
    jo troppo_grande
    ; Se la somma fosse valida la conserverebbe.
    mov rbx, rax
    ; E andrebbe alla fine.
    jmp fine
; Qui arriva quando il numero è troppo grande.
troppo_grande:
    ; Segnala l’errore con −1.
    mov rbx, -1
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
rbx = -1
```

## Dividere soltanto se si può {#divisore}
Il divisore si controlla prima: `div` con zero ferma il programma.

```esempio
; Divide soltanto se il divisore è diverso da zero: una divisione per zero fermerebbe il programma.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da dividere.
    mov rax, 100
    ; Il divisore: è zero.
    mov rcx, 0
    ; La risposta in caso di rifiuto.
    mov rbx, 0
    ; Controlla il divisore.
    test rcx, rcx
    ; Se è zero salta la divisione.
    jz fine
    ; Azzera la parte alta del numero.
    mov rdx, 0
    ; Divide.
    div rcx
    ; Conserva il quoziente.
    mov rbx, rax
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
rbx = 0
```

## Cancellare un segreto {#cancellare}
Dopo l’uso si azzera la memoria che conteneva la chiave: quello che non c’è più non si può leggere.

```esempio
; Cancella dalla memoria una chiave segreta appena non serve più, così nessuno la può ritrovare.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La chiave: due valori di otto byte.
chiave dq 0x1122334455667788, 0x99AABBCCDDEEFF00

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rdi contiene l’indirizzo da cui cominciare.
    mov rdi, chiave
    ; rcx dice quanti valori da otto byte scrivere.
    mov rcx, 2
    ; rax contiene ciò che si scrive: zero.
    mov rax, 0
    ; stosq scrive otto byte e avanza; rep lo ripete finché rcx arriva a zero.
    rep stosq
    ; Rilegge la prima parte.
    mov rbx, [chiave]
    ; Ci unisce la seconda: il risultato è zero soltanto se entrambe lo sono.
    or rbx, [chiave + 8]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0
```

## Confronto a tempo costante {#tempo-costante}
Si esaminano sempre tutti i byte, anche dopo una differenza: il numero delle istruzioni non rivela quanti erano giusti.

```esempio vista="lavoro"
; Confronta due codici guardandoli sempre per intero, così il tempo impiegato non rivela dove differiscono.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il codice giusto.
giusto db "a1b2c3d4"
; Quello ricevuto, sbagliato nella seconda metà.
prova db "a1b2XXXX"

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Raccoglierà tutte le differenze.
    mov rax, 0
    ; La posizione del carattere.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Legge un carattere del codice giusto.
    mov dl, [giusto + rcx]
    ; xor con quello ricevuto dà zero se sono uguali.
    xor dl, [prova + rcx]
    ; or accumula la differenza.
    or al, dl
    ; Passa al carattere seguente.
    inc rcx
    ; Controlla se sono otto.
    cmp rcx, 8
    ; Continua in ogni caso fino in fondo.
    jl giro
    ; La risposta parte da 0.
    mov rbx, 0
    ; Controlla se ci sono state differenze.
    test al, al
    ; setz mette 1 se non ce n’è stata nessuna. Qui resta 0.
    setz bl

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0
```

## Il numero del processo {#pid}
`getpid` è uno dei servizi più semplici: nessun argomento, un numero in risposta. La vista Sistema operativo mostra il passaggio al kernel.

```esempio vista="sistema"
; Chiede al sistema operativo il numero del processo, cioè del programma in esecuzione.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 39: dare il numero del processo.
    mov rax, 39
    ; Passa la richiesta.
    syscall
    ; La risposta arriva in rax: la conserva.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1000
```
