---
titolo: Algoritmi
obiettivo: Cercare, ordinare, calcolare: i procedimenti classici un’istruzione alla volta.
---

## Massimo comun divisore {#mcd}
Euclide: la coppia diventa divisore e resto, finché il resto è zero.

```esempio
; Trova il massimo comun divisore di 1071 e 462 con il metodo di Euclide. Il risultato finisce in rbx.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rax, 1071
    ; Il secondo.
    mov rcx, 462
; L’inizio del ciclo.
giro:
    ; Azzera la parte alta del numero da dividere.
    mov rdx, 0
    ; Divide il primo per il secondo: il resto va in rdx.
    div rcx
    ; Il secondo numero prende il posto del primo.
    mov rax, rcx
    ; Il resto prende il posto del secondo.
    mov rcx, rdx
    ; Controlla se il resto è zero.
    test rcx, rcx
    ; Se non lo è, continua.
    jnz giro
    ; Il primo numero è il risultato, 21.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 21
```

## Ricerca binaria {#binaria}
A ogni giro l’intervallo si dimezza: `rbx` è la posizione trovata, `r12` il numero dei confronti.

```esempio
; Cerca il 57 in un elenco ordinato dimezzando ogni volta la parte da guardare. In rbx resta la posizione, in r12 il numero dei tentativi.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Otto valori già in ordine.
v dq 3, 8, 15, 21, 42, 57, 64, 91
; La lunghezza in byte divisa per 8 dà il numero dei valori.
quanti equ ($ - v) / 8

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La prima posizione della zona da guardare.
    mov rsi, 0
    ; L’ultima.
    mov rdi, quanti - 1
    ; La risposta, se il valore non c’è, sarà −1.
    mov rbx, -1
    ; Il conto dei tentativi.
    mov r12, 0
; L’inizio del ciclo.
giro:
    ; Confronta gli estremi della zona.
    cmp rsi, rdi
    ; Se si sono superati la zona è vuota.
    jg fine
    ; Conta un tentativo.
    inc r12
    ; Somma i due estremi…
    lea rax, [rsi + rdi]
    ; … e divide per 2 spostando i bit: ecco la posizione di mezzo.
    shr rax, 1
    ; Legge il valore che sta lì.
    mov rcx, [v + rax*8]
    ; Lo confronta con quello cercato.
    cmp rcx, 57
    ; È lui.
    je trovato
    ; È più piccolo: bisogna guardare a destra.
    jl destra
    ; È più grande: la zona finisce subito prima della metà.
    lea rdi, [rax - 1]
    ; Ricomincia.
    jmp giro
; La parte destra.
destra:
    ; La zona comincia subito dopo la metà.
    lea rsi, [rax + 1]
    ; Ricomincia.
    jmp giro
; Il valore è stato trovato.
trovato:
    ; Conserva la posizione, 5.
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
rbx = 5
r12 = 2
```

## Ordinamento per inserzione {#inserzione}
Ogni valore scorre a sinistra fino al proprio posto. Alla fine: il primo, il secondo e l’ultimo.

```esempio
; Mette in ordine cinque numeri: ne prende uno alla volta e lo inserisce al suo posto fra i precedenti.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; I numeri da ordinare.
v dq 5, 2, 4, 6, 1
; Quanti sono.
quanti equ ($ - v) / 8

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Comincia dal secondo, in posizione 1.
    mov rcx, 1
; Il ciclo che sceglie il numero da sistemare.
esterno:
    ; Prende il numero.
    mov rax, [v + rcx*8]
    ; Ricorda la posizione in cui potrebbe andare.
    mov rdx, rcx
; Il ciclo che gli fa posto.
interno:
    ; Controlla se è arrivato all’inizio.
    test rdx, rdx
    ; In quel caso il posto è trovato.
    jz posto
    ; Confronta il numero che precede con quello da sistemare.
    cmp [v + rdx*8 - 8], rax
    ; Se è minore o uguale il posto è trovato.
    jle posto
    ; Altrimenti prende il numero che precede…
    mov rsi, [v + rdx*8 - 8]
    ; … e lo sposta di un posto a destra.
    mov [v + rdx*8], rsi
    ; Arretra di una posizione.
    dec rdx
    ; Continua.
    jmp interno
; Il posto è trovato.
posto:
    ; Ci scrive il numero.
    mov [v + rdx*8], rax
    ; Passa al numero seguente.
    inc rcx
    ; Controlla se sono finiti.
    cmp rcx, quanti
    ; Continua finché ce ne sono.
    jl esterno
    ; Legge il primo numero, 1.
    mov rbx, [v]
    ; Legge il secondo, 2.
    mov r12, [v + 8]
    ; Legge l’ultimo, 6.
    mov r13, [v + (quanti - 1)*8]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
r12 = 2
r13 = 6
```

## Crivello di Eratostene {#crivello}
Un byte per ogni numero fino a 100: i multipli si segnano con 1, si contano gli zeri rimasti.

```esempio
; Conta i numeri primi fino a 100 cancellando i multipli di ogni primo trovato. Il conto finisce in rbx.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Un byte per ogni numero da 0 a 100: zero significa «non cancellato».
composto resb 101

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il conto dei primi.
    mov rbx, 0
    ; Comincia dal numero 2.
    mov rcx, 2
; Il ciclo che passa i numeri.
numero:
    ; Controlla se il numero è stato cancellato.
    cmp byte [composto + rcx], 0
    ; In quel caso passa al prossimo.
    jne prossimo
    ; Altrimenti è primo: lo conta.
    inc rbx
    ; Il primo multiplo da cancellare è il doppio.
    lea rdx, [rcx + rcx]
; Il ciclo dei multipli.
multipli:
    ; Controlla se ha superato 100.
    cmp rdx, 100
    ; In quel caso passa al prossimo numero.
    jg prossimo
    ; Segna il multiplo come cancellato.
    mov byte [composto + rdx], 1
    ; Passa al multiplo seguente.
    add rdx, rcx
    ; Continua.
    jmp multipli
; Il prossimo numero.
prossimo:
    ; Aumenta di 1.
    inc rcx
    ; Controlla se ha superato 100.
    cmp rcx, 100
    ; Continua finché non lo supera. Alla fine rbx vale 25.
    jle numero

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 25
```

## Potenza veloce {#potenza}
Elevando al quadrato si raddoppia l’esponente: per 3 alla 13 bastano quattro giri.

```esempio
; Calcola 3 elevato alla 13 con poche moltiplicazioni: ogni bit dell’esponente dice se usare o no un quadrato.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La base.
    mov rax, 3
    ; L’esponente, 13, in base 2 è 1101.
    mov rcx, 13
    ; Il risultato parte da 1.
    mov rbx, 1
; L’inizio del ciclo.
giro:
    ; Guarda l’ultimo bit dell’esponente.
    test rcx, 1
    ; Se è zero salta la moltiplicazione.
    jz quadrato
    ; Se è 1 moltiplica il risultato per la base.
    imul rbx, rax
; Qui passa in ogni caso.
quadrato:
    ; Eleva la base al quadrato.
    imul rax, rax
    ; Passa al bit seguente dell’esponente.
    shr rcx, 1
    ; Continua finché ne restano. Alla fine rbx vale 1594323.
    jnz giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1594323
```

## Radice quadrata intera {#radice}
Il metodo di Newton fa la media fra una stima e il quoziente; si ferma quando la stima non diminuisce più.

```esempio
; Calcola la parte intera della radice quadrata di 2026 migliorando una stima, con il metodo di Newton.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero.
    mov rdi, 2026
    ; La prima stima è il numero stesso.
    mov rbx, rdi
; L’inizio del ciclo.
giro:
    ; Mette il numero in rax per dividerlo.
    mov rax, rdi
    ; Azzera la parte alta.
    mov rdx, 0
    ; Lo divide per la stima.
    div rbx
    ; Aggiunge la stima.
    add rax, rbx
    ; Divide per 2: la nuova stima è la media dei due.
    shr rax, 1
    ; La confronta con quella di prima.
    cmp rax, rbx
    ; Se non è più piccola ha finito.
    jae fine
    ; Altrimenti la conserva.
    mov rbx, rax
    ; Ricomincia.
    jmp giro
; La fine: rbx vale 45.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 45
```

## Somma di controllo {#controllo}
Una versione ridotta dell’algoritmo di Fletcher: la seconda somma dipende dall’ordine dei byte, quindi rivela anche gli scambi.

```esempio
; Calcola una somma di controllo di un testo: chi lo riceve rifà il conto e si accorge se un carattere è cambiato.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il testo da controllare.
testo db "dati"
; La sua lunghezza.
lunghezza equ $ - testo

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La prima somma, quella dei caratteri.
    mov rsi, 0
    ; La seconda, che somma via via la prima: così conta anche l’ordine.
    mov rdi, 0
    ; La posizione del carattere.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Legge un carattere.
    movzx rax, byte [testo + rcx]
    ; Lo aggiunge alla prima somma.
    add rsi, rax
    ; Aggiunge la prima somma alla seconda.
    add rdi, rsi
    ; Passa al carattere seguente.
    inc rcx
    ; Controlla se il testo è finito.
    cmp rcx, lunghezza
    ; Continua finché ce n’è.
    jl giro
    ; Tiene gli ultimi 8 bit della prima somma.
    and rsi, 0xFF
    ; E quelli della seconda.
    and rdi, 0xFF
    ; Sposta la seconda di 8 bit a sinistra.
    shl rdi, 8
    ; Le unisce in un solo numero.
    lea rbx, [rdi + rsi]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1186
```

## Numeri casuali {#casuali}
Un generatore lineare: moltiplica, somma, conserva 31 bit. Dallo stesso seme esce sempre la stessa sequenza, quindi non serve per i segreti.

```esempio
; Genera due lanci di dado con un calcolo che sembra casuale ma si può ripetere uguale.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione aggiorna il seme, in rax, e restituisce in rdx un numero da 1 a 6.
dado:
    ; Moltiplica il seme per un numero grande.
    imul rax, rax, 1103515245
    ; Aggiunge una costante.
    add rax, 12345
    ; Tiene 31 bit.
    and rax, 0x7FFFFFFF
    ; Mette da parte il nuovo seme.
    push rax
    ; Usa i bit più alti, che si ripetono meno.
    shr rax, 16
    ; Azzera la parte alta del numero da dividere.
    mov rdx, 0
    ; Il divisore è 6.
    mov rcx, 6
    ; Il resto della divisione va da 0 a 5.
    div rcx
    ; Aggiunge 1: da 1 a 6.
    inc rdx
    ; Riprende il seme.
    pop rax
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il seme di partenza: cambiandolo cambiano i lanci.
    mov rax, 7
    ; Il primo lancio.
    call dado
    ; Lo conserva.
    mov rbx, rdx
    ; Il secondo lancio.
    call dado
    ; Lo conserva.
    mov r12, rdx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 5
r12 = 3
```
