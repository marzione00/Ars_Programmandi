---
titolo: Decisioni e cicli
obiettivo: Confronti, salti e ripetizioni.
---

## Il maggiore di due numeri {#maggiore}
`cmp` prepara i flag, il salto li legge.

```esempio
; Trova il maggiore fra due numeri. Alla fine si trova nel registro rbx.
; I registri, come rdi e rsi, sono le caselle in cui il processore tiene i valori su cui lavora.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Mette 12 nel registro rdi: mov copia il secondo valore nel primo.
    mov rdi, 12
    ; Mette 30 in rsi.
    mov rsi, 30
    ; Suppone che il maggiore sia il primo.
    mov rbx, rdi
    ; cmp confronta i due valori e ne ricorda l’esito nei flag, piccoli segnali del processore.
    cmp rsi, rbx
    ; jle salta a «fine» se il primo confrontato è minore o uguale: in quel caso la supposizione era giusta.
    jle fine
    ; Altrimenti il maggiore è il secondo.
    mov rbx, rsi
; Un nome seguito da due punti segna un punto del programma a cui si può saltare.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 30
```

## Somma da 1 a 100 {#gauss}
Il contatore scende fino a zero: `dec` aggiorna il flag che `jnz` legge.

```esempio
; Somma i numeri da 100 a 1. Il totale finisce in rbx.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rbx raccoglie la somma e parte da zero.
    mov rbx, 0
    ; rcx fa da contatore e parte da 100.
    mov rcx, 100
; L’inizio del ciclo.
giro:
    ; Aggiunge il contatore alla somma.
    add rbx, rcx
    ; dec toglie 1 dal contatore.
    dec rcx
    ; jnz torna a «giro» finché il contatore non è zero.
    jnz giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 5050
```

## Pari o dispari {#pari}
L’ultimo bit di un numero pari vale zero.

```esempio
; Controlla se un numero è pari. In rbx resta 1 se lo è, 0 se è dispari.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da controllare.
    mov rdi, 2026
    ; Azzera la risposta.
    mov rbx, 0
    ; test guarda i bit in comune: con 1 controlla soltanto l’ultimo, che nei numeri pari è spento.
    test rdi, 1
    ; setz mette 1 in bl, la parte bassa di rbx, se il risultato era zero.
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

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno.

```esempio
; Segue la regola di Collatz: un numero pari si dimezza, uno dispari si triplica e aumenta di 1, finché arriva a 1.
; In rbx resta il numero dei passi, in r12 il valore più alto incontrato.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero di partenza.
    mov rax, 27
    ; Il conto dei passi parte da zero.
    mov rbx, 0
    ; Il valore più alto, per ora, è quello di partenza.
    mov r12, rax
; L’inizio del ciclo.
giro:
    ; Confronta il numero con 1.
    cmp rax, 1
    ; je salta a «fine» se sono uguali.
    je fine
    ; Guarda l’ultimo bit per sapere se il numero è pari.
    test rax, 1
    ; jz salta a «pari» se quel bit è zero.
    jz pari
    ; È dispari: lea calcola in un colpo solo n + n × 2 + 1, cioè 3n + 1.
    lea rax, [rax + rax*2 + 1]
    ; jmp salta sempre: evita la parte per i numeri pari.
    jmp conta
; Il caso pari.
pari:
    ; Spostare i bit a destra di un posto divide per 2.
    shr rax, 1
; Qui le due strade si riuniscono.
conta:
    ; inc aggiunge 1 ai passi.
    inc rbx
    ; Confronta il numero con il massimo.
    cmp rax, r12
    ; cmova copia il numero nel massimo soltanto se è più grande.
    cmova r12, rax
    ; Ricomincia il ciclo.
    jmp giro
; Il numero è arrivato a 1.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 111
r12 = 9232
```

## Anno bisestile {#bisestile}
Tre divisioni al massimo: per 4, per 100, per 400.

```esempio
; Dice se un anno è bisestile: divisibile per 4, tranne i secoli che non sono divisibili per 400. In rbx resta 1 oppure 0.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; L’anno da controllare.
    mov rdi, 2024
    ; La risposta parte da 0, cioè no.
    mov rbx, 0
    ; Copia l’anno in rax, dove div cerca il numero da dividere.
    mov rax, rdi
    ; Azzera rdx, che per div è la parte alta del numero.
    mov rdx, 0
    ; Il primo divisore è 4.
    mov rcx, 4
    ; div divide rax per rcx: il quoziente va in rax, il resto in rdx.
    div rcx
    ; Controlla se il resto è zero.
    test rdx, rdx
    ; Se non lo è, l’anno non è divisibile per 4: la risposta resta no.
    jnz fine
    ; Rimette l’anno in rax per la seconda divisione.
    mov rax, rdi
    ; Azzera la parte alta.
    mov rdx, 0
    ; Il secondo divisore è 100.
    mov rcx, 100
    ; Divide.
    div rcx
    ; Controlla il resto.
    test rdx, rdx
    ; Divisibile per 4 ma non per 100: è bisestile.
    jnz bisestile
    ; Rimette l’anno in rax per la terza divisione.
    mov rax, rdi
    ; Azzera la parte alta.
    mov rdx, 0
    ; Il terzo divisore è 400.
    mov rcx, 400
    ; Divide.
    div rcx
    ; Controlla il resto.
    test rdx, rdx
    ; Un secolo non divisibile per 400: la risposta resta no.
    jnz fine
; Qui arrivano gli anni bisestili.
bisestile:
    ; La risposta diventa sì.
    mov rbx, 1
; La fine, comune a tutti i casi.
fine:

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

## Confrontare con segno e senza {#segno}
Gli stessi bit: −1 con segno è minore di 1, senza segno è il numero più grande.

```esempio
; Confronta lo stesso valore con 1 in due modi: leggendolo con il segno e senza.
; In rbx resta l’esito con il segno, in r12 quello senza.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Con il segno questi 64 bit valgono −1; senza, sono il numero più grande possibile.
    mov rax, -1
    ; Azzera la prima risposta.
    mov rbx, 0
    ; Azzera la seconda.
    mov r12, 0
    ; Un solo confronto prepara i flag per entrambe le letture.
    cmp rax, 1
    ; setl vuol dire «minore» con il segno: −1 è minore di 1, quindi mette 1.
    setl bl
    ; setb vuol dire «minore» senza segno: il numero enorme non lo è, quindi mette 0.
    setb r12b

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
r12 = 0
```

## Scegliere da una tabella di indirizzi {#tabella}
L’indice sceglie l’indirizzo a cui saltare: è il modo in cui un compilatore può tradurre `switch`.

```esempio
; Sceglie quale parte eseguire prendendo un indirizzo da una tabella, come fa lo switch di altri linguaggi.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; dq riserva otto byte per ogni valore: qui gli indirizzi dei tre punti del programma.
casi dq uno, due, tre

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero del caso scelto, contato da 0.
    mov rcx, 1
    ; Salta all’indirizzo che sta nella tabella. Fra parentesi quadre si legge la memoria; ogni voce occupa 8 byte.
    jmp [casi + rcx*8]
; Il caso 0.
uno:
    ; Il suo risultato.
    mov rbx, 100
    ; Va alla fine.
    jmp fine
; Il caso 1, quello scelto.
due:
    ; Il suo risultato: rbx vale 200.
    mov rbx, 200
    ; Va alla fine.
    jmp fine
; Il caso 2.
tre:
    ; Il suo risultato.
    mov rbx, 300
; La fine, comune a tutti i casi.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 200
```

## Tavola pitagorica in memoria {#tavola}
Due cicli riempiono una tabella di dieci righe e dieci colonne; alla fine si legge 7 × 8.

```esempio
; Riempie in memoria una tavola pitagorica di 10 righe per 10 colonne e poi legge il prodotto 7 × 8, che finisce in rbx.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; resq riserva 100 posti di otto byte.
tabella resq 100

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rsi è la riga, contata da 0.
    mov rsi, 0
; L’inizio del ciclo delle righe.
righe:
    ; rdi è la colonna: ricomincia da 0 a ogni riga.
    mov rdi, 0
; L’inizio del ciclo delle colonne.
colonne:
    ; lea calcola riga + 1, il primo fattore.
    lea rax, [rsi + 1]
    ; Calcola colonna + 1, il secondo fattore.
    lea rcx, [rdi + 1]
    ; imul moltiplica i due fattori; il prodotto resta in rax.
    imul rax, rcx
    ; La posizione nella tabella è riga × 10…
    imul rdx, rsi, 10
    ; … più la colonna.
    add rdx, rdi
    ; Scrive il prodotto in quella posizione; ogni posto occupa 8 byte.
    mov [tabella + rdx*8], rax
    ; Passa alla colonna seguente.
    inc rdi
    ; Controlla se le colonne sono finite.
    cmp rdi, 10
    ; jl torna indietro finché sono meno di 10.
    jl colonne
    ; Passa alla riga seguente.
    inc rsi
    ; Controlla se le righe sono finite.
    cmp rsi, 10
    ; Torna indietro finché sono meno di 10.
    jl righe
    ; Legge riga 6 e colonna 7, cioè 7 × 8.
    mov rbx, [tabella + (6*10 + 7)*8]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 56
```
