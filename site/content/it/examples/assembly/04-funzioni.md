---
titolo: Funzioni e stack
obiettivo: Chiamate, argomenti, registri da salvare, ricorsione.
---

## Una funzione con due argomenti {#area}
Gli argomenti arrivano in `rdi` e `rsi`, il risultato torna in `rax`.

```esempio
; Scrive una funzione che calcola l’area di un rettangolo e la chiama. Il risultato finisce in rbx.
; Per convenzione i primi due argomenti di una funzione arrivano in rdi e rsi, e il risultato torna in rax.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il nome della funzione segna il punto in cui comincia.
area:
    ; Copia il primo argomento, la base.
    mov rax, rdi
    ; Lo moltiplica per il secondo, l’altezza.
    imul rax, rsi
    ; ret torna al punto da cui la funzione è stata chiamata.
    ret

; Il programma comincia da qui.
_start:
    ; Prepara il primo argomento.
    mov rdi, 12
    ; Prepara il secondo.
    mov rsi, 8
    ; call salta alla funzione e ricorda dove tornare.
    call area
    ; Conserva il risultato, 96.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 96
```

## Salvare un registro {#salvare}
La funzione usa `rbx` e lo restituisce com’era: chi chiama non si accorge di nulla.

```esempio
; Calcola un cubo usando rbx dentro la funzione, ma lo restituisce a chi chiama com’era prima.
; In rbx deve restare 777, in r12 arriva il risultato.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione che calcola il cubo.
cubo:
    ; push mette da parte rbx in cima allo stack, una zona di memoria usata come una pila.
    push rbx
    ; Ora può usare rbx: ci copia il numero.
    mov rbx, rdi
    ; Il numero per sé stesso.
    imul rbx, rdi
    ; Ancora una volta: è il cubo.
    imul rbx, rdi
    ; Mette il risultato in rax, dove chi chiama lo aspetta.
    mov rax, rbx
    ; pop riprende il valore messo da parte.
    pop rbx
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Un valore che non deve andare perso.
    mov rbx, 777
    ; L’argomento.
    mov rdi, 5
    ; Chiama la funzione.
    call cubo
    ; Conserva il risultato, 125.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 777
r12 = 125
```

## Fattoriale ricorsivo {#fattoriale}
Ogni chiamata deposita sullo stack il proprio `n`.

```esempio
; Calcola il fattoriale di 10, il prodotto dei numeri da 1 a 10, con una funzione che chiama sé stessa.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione riceve il numero n in rdi.
fattoriale:
    ; Il risultato per n uguale a 1.
    mov rax, 1
    ; Confronta n con 1.
    cmp rdi, 1
    ; Se è minore o uguale il risultato è già pronto. Il punto davanti al nome lo lega alla funzione.
    jle .fine
    ; Mette da parte n: la prossima chiamata userà lo stesso registro.
    push rdi
    ; Prepara n − 1.
    dec rdi
    ; Chiama sé stessa per n − 1.
    call fattoriale
    ; Riprende n.
    pop rdi
    ; Moltiplica il risultato per n.
    imul rax, rdi
; Il punto di uscita.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il numero di cui si vuole il fattoriale.
    mov rdi, 10
    ; Chiama la funzione.
    call fattoriale
    ; Conserva il risultato, 3628800.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 3628800
```

## Fibonacci ricorsivo {#fibonacci}
Due chiamate per ogni livello: elegante e lentissimo. La vista Lavoro mostra quante volte si ripete lo stesso calcolo.

```esempio
; Calcola il dodicesimo numero di Fibonacci: ognuno è la somma dei due precedenti. La funzione chiama sé stessa due volte.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione riceve la posizione n in rdi.
fib:
    ; I primi due numeri, in posizione 0 e 1, sono uguali alla loro posizione.
    mov rax, rdi
    ; Confronta n con 2.
    cmp rdi, 2
    ; Se è minore il risultato è già pronto.
    jl .fine
    ; Mette da parte n.
    push rdi
    ; Prepara n − 1.
    dec rdi
    ; Calcola il numero che precede.
    call fib
    ; Riprende n.
    pop rdi
    ; Mette da parte il risultato appena trovato.
    push rax
    ; Prepara n − 2.
    sub rdi, 2
    ; Calcola il numero ancora prima.
    call fib
    ; Riprende il primo risultato in rcx.
    pop rcx
    ; Somma i due.
    add rax, rcx
; Il punto di uscita.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; La posizione cercata.
    mov rdi, 12
    ; Chiama la funzione.
    call fib
    ; Conserva il risultato, 144.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 144
```

## Invertire una sequenza con lo stack {#invertire}
L’ultimo valore depositato è il primo a uscire.

```esempio
; Mostra che lo stack restituisce i valori in ordine inverso: l’ultimo messo è il primo a uscire.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Mette 1 nello stack.
    push 1
    ; Mette 2 sopra di lui.
    push 2
    ; Mette 3 in cima.
    push 3
    ; Toglie il valore in cima: rbx riceve 3.
    pop rbx
    ; r12 riceve 2.
    pop r12
    ; r13 riceve 1.
    pop r13

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 3
r12 = 2
r13 = 1
```

## Variabili locali {#riquadro}
`rbp` segna l’inizio del riquadro, `sub rsp` riserva lo spazio, `leave` lo toglie.

```esempio
; Calcola 3² + 4² conservando i passaggi in due variabili locali, che stanno nello stack e spariscono alla fine della funzione.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione riceve i due numeri in rdi e rsi.
ipotenusa2:
    ; Mette da parte rbp, che appartiene a chi chiama.
    push rbp
    ; rbp segna l’inizio del riquadro di questa funzione.
    mov rbp, rsp
    ; Riserva 16 byte nello stack: due variabili di 8 byte. Lo stack cresce verso il basso.
    sub rsp, 16
    ; Il quadrato del primo numero.
    imul rdi, rdi
    ; Lo conserva nella prima variabile, 8 byte sotto rbp.
    mov [rbp - 8], rdi
    ; Il quadrato del secondo numero.
    imul rsi, rsi
    ; Lo conserva nella seconda variabile.
    mov [rbp - 16], rsi
    ; Rilegge il primo quadrato.
    mov rax, [rbp - 8]
    ; Aggiunge il secondo.
    add rax, [rbp - 16]
    ; leave libera lo spazio e rimette a posto rbp.
    leave
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il primo numero.
    mov rdi, 3
    ; Il secondo.
    mov rsi, 4
    ; Chiama la funzione.
    call ipotenusa2
    ; Conserva il risultato, 25.
    mov rbx, rax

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

## Una funzione come argomento {#puntatore}
L’indirizzo della funzione viaggia in un registro: `call` accetta anche un registro.

```esempio
; Passa a una funzione l’indirizzo di un’altra funzione, che viene chiamata due volte: 9 al quadrato, poi ancora al quadrato.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione che calcola il quadrato.
quadrato:
    ; Copia il numero.
    mov rax, rdi
    ; Lo moltiplica per sé stesso.
    imul rax, rdi
    ; Torna a chi ha chiamato.
    ret

; Questa riceve un numero in rdi e l’indirizzo di una funzione in rsi.
applica_due_volte:
    ; Mette da parte l’indirizzo.
    push rsi
    ; Chiama la funzione che si trova a quell’indirizzo.
    call rsi
    ; Riprende l’indirizzo.
    pop rsi
    ; Il primo risultato diventa il nuovo argomento.
    mov rdi, rax
    ; La chiama di nuovo.
    call rsi
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il numero di partenza.
    mov rdi, 9
    ; Il nome di una funzione vale come suo indirizzo.
    mov rsi, quadrato
    ; Chiama la funzione.
    call applica_due_volte
    ; Conserva il risultato, 6561.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 6561
```

## Torre di Hanoi {#hanoi}
Il numero delle mosse: due volte quelle di n−1 dischi, più una.

```esempio
; Conta quante mosse servono per spostare 10 dischi nel gioco della torre di Hanoi.
; Per n dischi servono il doppio delle mosse di n − 1 dischi, più una.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione riceve il numero di dischi in rdi.
mosse:
    ; Senza dischi le mosse sono zero.
    mov rax, 0
    ; Controlla se i dischi sono finiti.
    test rdi, rdi
    ; In quel caso il risultato è pronto.
    jz .fine
    ; Toglie un disco.
    dec rdi
    ; Conta le mosse per quelli rimasti.
    call mosse
    ; Le raddoppia e aggiunge 1 con una sola istruzione.
    lea rax, [rax*2 + 1]
; Il punto di uscita.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Dieci dischi.
    mov rdi, 10
    ; Chiama la funzione.
    call mosse
    ; Conserva il risultato, 1023.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1023
```
