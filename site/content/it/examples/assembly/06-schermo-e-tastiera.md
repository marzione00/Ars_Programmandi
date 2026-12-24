---
titolo: Schermo e tastiera
obiettivo: Chiedere servizi al sistema operativo, convertire numeri e testi.
---

## Un saluto {#saluto}
Il servizio 1 scrive sullo schermo: in `rsi` l’indirizzo, in `rdx` il numero di byte.

```esempio
; Scrive una parola sullo schermo. Un programma lo può fare soltanto chiedendolo al sistema operativo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il testo, un byte per carattere; il 10 finale manda a capo.
testo db "Buongiorno", 10
; $ è il punto in cui si trova l’assemblatore: meno l’inizio del testo dà la lunghezza.
lunghezza equ $ - testo

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rax dice quale richiesta: la numero 1 è scrivere.
    mov rax, 1
    ; rdi dice dove: 1 è lo schermo.
    mov rdi, 1
    ; rsi contiene l’indirizzo del testo.
    mov rsi, testo
    ; rdx dice quanti byte scrivere.
    mov rdx, lunghezza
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
Buongiorno
```

## Alfabeto {#alfabeto}
I codici delle lettere sono consecutivi: basta sommare 1.

```esempio
; Prepara in memoria le lettere dalla a alla z e poi le scrive con una sola richiesta.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; resb riserva 27 byte: ventisei lettere e l’a capo.
riga resb 27

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; rcx conta le lettere e indica dove scriverle.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Il codice della lettera è quello della a più il numero del giro.
    lea rax, [rcx + 'a']
    ; al è l’ultimo byte di rax: lo scrive al suo posto.
    mov [riga + rcx], al
    ; Passa alla lettera seguente.
    inc rcx
    ; Controlla se sono 26.
    cmp rcx, 26
    ; Continua finché sono meno.
    jl giro
    ; Aggiunge l’a capo in fondo.
    mov byte [riga + 26], 10
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’indirizzo della riga.
    mov rsi, riga
    ; Ventisette byte.
    mov rdx, 27
    ; Passa la richiesta al sistema.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
abcdefghijklmnopqrstuvwxyz
```

## Scrivere un numero {#numero}
Il resto della divisione per 10 è l’ultima cifra: il testo si riempie dal fondo.

```esempio
; Scrive un numero sullo schermo. Lo schermo accetta soltanto caratteri, quindi il numero va diviso nelle sue cifre.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per le cifre.
cifre resb 20

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione riceve in rdi il numero da scrivere.
scrivi:
    ; Lo copia in rax, dove div cerca il numero da dividere.
    mov rax, rdi
    ; Le cifre si trovano dall’ultima alla prima: comincia dal fondo dello spazio.
    lea rsi, [cifre + 19]
    ; In fondo mette l’a capo.
    mov byte [rsi], 10
    ; Il divisore è 10.
    mov rcx, 10
; Il ciclo delle cifre.
.giro:
    ; Azzera la parte alta del numero da dividere.
    mov rdx, 0
    ; Divide per 10: il resto, in rdx, è l’ultima cifra.
    div rcx
    ; Aggiunge il codice del carattere 0: la cifra diventa un carattere.
    add dl, '0'
    ; Si sposta di un posto a sinistra.
    dec rsi
    ; Scrive la cifra.
    mov [rsi], dl
    ; Controlla se resta qualcosa da dividere.
    test rax, rax
    ; In quel caso continua.
    jnz .giro
    ; Calcola l’indirizzo della fine dello spazio.
    lea rdx, [cifre + 20]
    ; Meno l’inizio delle cifre: ecco quanti byte scrivere.
    sub rdx, rsi
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo; l’indirizzo è già in rsi.
    mov rdi, 1
    ; Passa la richiesta al sistema.
    syscall
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rdi, 90210
    ; Lo scrive.
    call scrivi
    ; Il secondo numero.
    mov rdi, 7
    ; Lo scrive.
    call scrivi

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
90210
7
```

## Leggere un nome {#nome}
Il servizio 0 legge dalla tastiera e risponde in `rax` quanti byte sono arrivati.

```esempio
; Legge un nome dalla tastiera e risponde con un saluto.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La prima parte del saluto, sei caratteri.
saluto db "Ciao, "
; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per il nome.
nome resb 50

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Da dove: 0 è la tastiera.
    mov rdi, 0
    ; L’indirizzo in cui mettere ciò che viene scritto.
    mov rsi, nome
    ; Al massimo 50 byte, quanto è grande lo spazio.
    mov rdx, 50
    ; Passa la richiesta e aspetta che si prema Invio.
    syscall
    ; rax contiene quanti byte sono arrivati: li conserva.
    mov r12, rax
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Il saluto.
    mov rsi, saluto
    ; Sei byte.
    mov rdx, 6
    ; Passa la richiesta.
    syscall
    ; Di nuovo scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Il nome letto.
    mov rsi, nome
    ; Tanti byte quanti ne sono arrivati.
    mov rdx, r12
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
Ada
```
```uscita
Ciao, Ada
```

## Sommare due numeri dalla tastiera {#somma}
Ogni riga diventa un numero moltiplicando per 10 e aggiungendo una cifra; qui il risultato è il codice di uscita e il contenuto di `rbx`.

```esempio
; Legge due numeri dalla tastiera e li somma. Il risultato diventa il codice con cui il programma termina.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per una riga.
riga resb 20

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione legge una riga e restituisce in rax il numero che contiene.
leggi:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Dalla tastiera.
    mov rdi, 0
    ; Dove mettere i caratteri.
    mov rsi, riga
    ; Al massimo 20.
    mov rdx, 20
    ; Passa la richiesta.
    syscall
    ; Il numero parte da zero.
    mov rax, 0
    ; rsi indica il primo carattere.
    mov rsi, riga
; Il ciclo delle cifre.
.giro:
    ; Legge un carattere.
    movzx rcx, byte [rsi]
    ; Toglie il codice dello 0: resta il valore della cifra.
    sub rcx, '0'
    ; Confronta con 9.
    cmp rcx, 9
    ; ja salta se è più grande: era un carattere diverso da una cifra, come l’a capo.
    ja .fine
    ; Sposta le cifre già lette di un posto, moltiplicando per 10.
    imul rax, 10
    ; Aggiunge la nuova.
    add rax, rcx
    ; Passa al carattere seguente.
    inc rsi
    ; Ricomincia.
    jmp .giro
; Il numero è completo.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Legge il primo numero.
    call leggi
    ; Lo conserva.
    mov rbx, rax
    ; Legge il secondo.
    call leggi
    ; Lo somma.
    add rbx, rax
    ; Il codice di uscita è la somma.
    mov rdi, rbx
    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```ingresso
30
12
```
```registri
rbx = 42
```

## In esadecimale {#esadecimale}
Quattro bit alla volta scelgono un carattere da una tabella.

```esempio
; Scrive il numero 2026 in base 16, dove ogni cifra corrisponde a quattro bit.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Le sedici cifre della base 16.
cifre db "0123456789ABCDEF"
; Lo spazio per il risultato: quattro cifre e l’a capo.
riga db "0000", 10

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero da scrivere.
    mov rax, 2026
    ; Comincia dall’ultima cifra, in posizione 3.
    mov rcx, 3
; Il ciclo delle cifre.
giro:
    ; Copia il numero.
    mov rdx, rax
    ; and con 15 tiene gli ultimi quattro bit, cioè una cifra.
    and rdx, 15
    ; Li usa come posizione nell’elenco e prende il carattere.
    mov dl, [cifre + rdx]
    ; Lo scrive nella riga.
    mov [riga + rcx], dl
    ; Sposta a destra di quattro bit: passa alla cifra seguente.
    shr rax, 4
    ; Arretra di un posto.
    dec rcx
    ; jns continua finché la posizione non diventa negativa.
    jns giro
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’indirizzo della riga.
    mov rsi, riga
    ; Cinque byte.
    mov rdx, 5
    ; Passa la richiesta.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
07EA
```

## Maiuscole {#maiuscole}
Nelle lettere ASCII il bit 5 distingue minuscole e maiuscole: basta spegnerlo.

```esempio
; Trasforma una parola in maiuscolo cambiando un solo bit per lettera.
; Nei codici dei caratteri una maiuscola e la sua minuscola differiscono soltanto per il bit che vale 32.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La parola e l’a capo.
testo db "assembly", 10

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La posizione della lettera.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; ~32 ha tutti i bit accesi tranne quello: and lo spegne direttamente in memoria.
    and byte [testo + rcx], ~32
    ; Passa alla lettera seguente.
    inc rcx
    ; Controlla se sono otto.
    cmp rcx, 8
    ; Continua finché sono meno.
    jl giro
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’indirizzo della parola.
    mov rsi, testo
    ; Nove byte, a capo compreso.
    mov rdx, 9
    ; Passa la richiesta.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
ASSEMBLY
```
