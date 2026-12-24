---
titolo: Funzioni e stack
obiettivo: Chiamare una funzione, passare argomenti e salvare i registri.
---
`call` salta a un’etichetta e conserva l’indirizzo dell’istruzione successiva; `ret` riprende da quell’indirizzo. Il luogo in cui viene conservato è lo stack, una zona di memoria in cui l’ultimo valore depositato è il primo a essere ripreso.

```esempio
; Definisce una funzione che calcola il quadrato di un numero e la chiama due volte.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; quadrato: riceve un numero in rdi, restituisce il quadrato in rax
quadrato:
    ; Copia il numero ricevuto.
    mov rax, rdi
    ; Lo moltiplica per sé stesso: il risultato resta in rax.
    imul rax, rdi
    ; ret torna all’istruzione dopo la chiamata.
    ret

; Il programma comincia da qui.
_start:
    ; Prepara il primo argomento.
    mov rdi, 9
    ; call salta alla funzione e mette sullo stack l’indirizzo a cui tornare.
    call quadrato
    ; Conserva il primo risultato, 81.
    mov rbx, rax
    ; Prepara il secondo argomento.
    mov rdi, 4
    ; Chiama di nuovo la funzione.
    call quadrato
    ; Aggiunge il secondo risultato: 81 + 16.
    add rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 97
```

## La convenzione

Affinché funzioni scritte da persone diverse possano collaborare, su Linux si segue una convenzione comune.

| Uso | Registri |
|---|---|
| argomenti, in ordine | `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9` |
| risultato | `rax` |
| da restituire come erano | `rbx`, `rbp`, `r12`, `r13`, `r14`, `r15` |
| liberamente modificabili | tutti gli altri |

## push e pop

`push` diminuisce `rsp`, il registro che indica la cima dello stack, di 8 byte e deposita un valore all’indirizzo che ne risulta; `pop` compie l’operazione inversa. Una funzione che usa `rbx` lo salva all’inizio e lo ripristina prima di `ret`.

```esempio
; Una funzione che ne chiama un’altra e mette al sicuro i registri che le servono.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; somma_quadrati: rdi^2 + rsi^2
somma_quadrati:
    ; Mette sullo stack il valore di rbx, che appartiene a chi ha chiamato.
    push rbx
    ; Il secondo argomento servirà dopo la chiamata.
    push rsi
    ; Calcola il quadrato del primo argomento, già in rdi.
    call quadrato
    ; Conserva il risultato.
    mov rbx, rax
    ; Riprende dallo stack il secondo argomento e lo mette al posto del primo.
    pop rdi
    ; Calcola il secondo quadrato.
    call quadrato
    ; Somma i due risultati.
    add rax, rbx
    ; Rimette rbx com’era: gli ultimi valori messi sullo stack sono i primi a uscire.
    pop rbx
    ; Torna a chi ha chiamato.
    ret

; La funzione che calcola un quadrato.
quadrato:
    ; Copia il numero ricevuto.
    mov rax, rdi
    ; Lo moltiplica per sé stesso.
    imul rax, rdi
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Un valore che non deve andare perso.
    mov rbx, 1000
    ; Il primo argomento.
    mov rdi, 3
    ; Il secondo argomento.
    mov rsi, 4
    ; Chiama la funzione.
    call somma_quadrati
    ; Il risultato è 25, e rbx vale ancora 1000.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
r12 = 25
rbx = 1000
```

I `pop` si scrivono in ordine inverso rispetto ai `push` e devono essere altrettanti: `ret` preleva dallo stack l’indirizzo di ritorno, e trovarvi un altro valore significa saltare in un punto qualsiasi. Eseguendo un passo alla volta, la scheda **Passo passo** mostra il contenuto dello stack.

## Ricorsione

Una funzione può chiamare se stessa, perché ogni chiamata deposita sullo stack il proprio indirizzo di ritorno e i propri dati.

```esempio
; Calcola il fattoriale di 5 con una funzione che richiama sé stessa.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; fattoriale: n in rdi, risultato in rax
fattoriale:
    ; Confronta il numero con 1.
    cmp rdi, 1
    ; Se è più grande serve un’altra chiamata.
    jg .ricorsione
    ; Il caso che si risolve subito: il fattoriale di 1 è 1.
    mov rax, 1
    ; Torna a chi ha chiamato.
    ret
; Il caso che richiede un’altra chiamata.
.ricorsione:
    ; Mette da parte il numero: la chiamata userà rdi.
    push rdi
    ; Il numero precedente.
    dec rdi
    ; In rax arriva il fattoriale del numero precedente.
    call fattoriale
    ; Riprende il numero.
    pop rdi
    ; Lo moltiplica per il risultato.
    imul rax, rdi
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il numero di cui calcolare il fattoriale.
    mov rdi, 5
    ; Chiama la funzione.
    call fattoriale
    ; Conserva il risultato, 120.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 120
```

## Esercizio: Il maggiore di tre {#massimo3}
La funzione `massimo` è già scritta: restituisce il maggiore fra `rdi` e `rsi`. Scrivi `massimo3`, che riceve tre numeri in `rdi`, `rsi`, `rdx` e chiama due volte `massimo`. La funzione `massimo` può modificare `rdx`, quindi il terzo numero va conservato sullo stack.

```inizio
section .text
global _start

massimo:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0          ; rdx è liberamente modificabile
    ret

massimo3:
    ret

_start:
    mov rdi, 4
    mov rsi, 9
    mov rdx, 6
    call massimo3

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

massimo:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0          ; rdx è liberamente modificabile
    ret

massimo3:
    push rdx
    call massimo
    pop rsi
    mov rdi, rax
    call massimo
    ret

_start:
    mov rdi, 4
    mov rsi, 9
    mov rdx, 6
    call massimo3

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

massimo:
    mov rax, rdi
    cmp rsi, rax
    cmovg rax, rsi
    mov rdx, 0
    ret

massimo3:
    call massimo
    mov rdi, rax
    mov rsi, rdx
    call massimo
    ret

_start:
    mov rax, 60
    syscall
```
```prova nome="Il maggiore è il terzo" chiama=massimo3 rdi=4 rsi=9 rdx=26 atteso-rax=26
```
```prova nome="Il maggiore è il primo" chiama=massimo3 rdi=40 rsi=9 rdx=26 atteso-rax=40
```
```prova nome="Numeri negativi" chiama=massimo3 rdi=-5 rsi=-3 rdx=-4 atteso-rax=-3
```
```prova nome="Il registro rbx deve tornare come era" chiama=massimo3 rdi=4 rsi=9 rdx=26 rbx=777 atteso-rax=26 atteso-rbx=777
```
```regola richiede="\bcall\s+massimo\b"
L’esercizio chiede di usare la funzione massimo.
```
```suggerimento
Prima di `call massimo` scrivi `push rdx`; dopo la chiamata riprendi il valore con `pop rsi`, dove serve per la seconda.
```

## Esercizio: Successione di Fibonacci {#fibonacci}
Scrivi la funzione `fib`, che riceve `n` in `rdi` e restituisce in `rax` l’elemento di indice `n` della successione 0, 1, 1, 2, 3, 5, 8… in cui ogni numero è la somma dei due precedenti. Puoi usare un ciclo oppure la ricorsione. Se usi `rbx` o `r12`, restituiscili come erano.

```inizio
section .text
global _start

fib:
    mov rax, 0
    ret

_start:
    mov rdi, 10
    call fib

    mov rdi, rax
    mov rax, 60
    syscall
```
```soluzione
section .text
global _start

fib:
    mov rax, 0          ; elemento attuale
    mov rcx, 1          ; elemento successivo
.giro:
    test rdi, rdi
    jz .fine
    mov rdx, rax
    add rdx, rcx
    mov rax, rcx
    mov rcx, rdx
    dec rdi
    jmp .giro
.fine:
    ret

_start:
    mov rdi, 10
    call fib

    mov rdi, rax
    mov rax, 60
    syscall
```
```sbagliata
section .text
global _start

fib:
    mov rax, 0
    mov rbx, 1
.giro:
    test rdi, rdi
    jz .fine
    mov rdx, rax
    add rdx, rbx
    mov rax, rbx
    mov rbx, rdx
    dec rdi
    jmp .giro
.fine:
    ret

_start:
    mov rax, 60
    syscall
```
```prova chiama=fib rdi=10 atteso-rax=55
```
```prova chiama=fib rdi=0 atteso-rax=0
```
```prova chiama=fib rdi=1 atteso-rax=1
```
```prova nome="I registri rbx e r12 devono tornare come erano" chiama=fib rdi=20 rbx=777 r12=888 atteso-rax=6765 atteso-rbx=777 atteso-r12=888
```
```suggerimento
Tieni due numeri consecutivi in due registri e a ogni giro passa ai due successivi.
```
```suggerimento
Con `n` uguale a 0 il ciclo non deve compiere alcun giro: controlla `rdi` all’inizio.
```
