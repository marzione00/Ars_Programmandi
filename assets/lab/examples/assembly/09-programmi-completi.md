---
titolo: Programmi completi
obiettivo: Programmi più lunghi, divisi in funzioni, che leggono, calcolano e scrivono.
---

## Un resoconto di temperature {#resoconto}
Dai dati al risultato scritto: due funzioni si occupano dello schermo, il programma si occupa dei conti.

```esempio
; Analizza sette temperature: trova la media e la massima e le scrive sullo schermo.
; La funzione scrivi mostra un testo, la funzione numero trasforma un numero in cifre e lo mostra.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Le sette misure, 8 byte ciascuna.
gradi dq 17, 19, 16, 23, 15, 18, 21
; Quante sono: la lunghezza in byte divisa per 8.
quanti equ ($ - gradi) / 8
; Il primo testo da mostrare.
media db "Media: "
; La sua lunghezza.
media_l equ $ - media
; Il secondo testo.
massima db "Massima: "
; La sua lunghezza.
massima_l equ $ - massima

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio in cui comporre le cifre di un numero.
cifre resb 20

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Scrive un testo. Riceve in rsi l’indirizzo e in rdx la lunghezza.
; Qui comincia la funzione scrivi.
scrivi:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Dove: 1 è lo schermo.
    mov rdi, 1
    ; Passa la richiesta al sistema operativo.
    syscall
    ; Torna a chi ha chiamato.
    ret

; Scrive un numero e va a capo. Riceve il numero in rax.
; Qui comincia la funzione numero.
numero:
    ; Parte dall’ultimo byte dello spazio: le cifre si trovano da destra a sinistra.
    mov rsi, cifre + 19
    ; In fondo mette il codice 10, che manda a capo.
    mov byte [rsi], 10
    ; Dividere per 10 separa l’ultima cifra.
    mov rcx, 10
; L’inizio del ciclo delle cifre.
cifra:
    ; Azzera la parte alta del numero da dividere.
    mov rdx, 0
    ; In rax resta il quoziente, in rdx il resto, cioè una cifra.
    div rcx
    ; Dal valore della cifra al suo carattere.
    add rdx, '0'
    ; Arretra di un byte.
    dec rsi
    ; Scrive il carattere in memoria.
    mov [rsi], dl
    ; Controlla se restano cifre.
    test rax, rax
    ; Se il quoziente non è zero continua.
    jnz cifra
    ; La fine dello spazio…
    mov rdx, cifre + 20
    ; … meno l’inizio delle cifre dà quanti byte scrivere.
    sub rdx, rsi
    ; Mostra le cifre.
    call scrivi
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; La posizione della misura da leggere.
    mov rbx, 0
    ; La somma parte da zero.
    mov r12, 0
    ; La massima, per ora, è la prima misura.
    mov r13, [gradi]
; L’inizio del ciclo sulle misure.
giro:
    ; Legge una misura: ogni numero occupa 8 byte.
    mov rax, [gradi + rbx*8]
    ; La aggiunge alla somma.
    add r12, rax
    ; La confronta con la massima.
    cmp rax, r13
    ; Se non è più grande lascia tutto com’è.
    jle avanti
    ; Altrimenti è la nuova massima.
    mov r13, rax
; Il punto in cui i due casi si riuniscono.
avanti:
    ; Passa alla misura seguente.
    inc rbx
    ; Controlla se sono finite.
    cmp rbx, quanti
    ; Se ne restano, ripete.
    jl giro

    ; Prepara il primo testo: l’indirizzo…
    mov rsi, media
    ; … e la lunghezza.
    mov rdx, media_l
    ; Lo mostra.
    call scrivi
    ; La somma da dividere.
    mov rax, r12
    ; Azzera la parte alta.
    mov rdx, 0
    ; Il divisore è il numero delle misure.
    mov rcx, quanti
    ; In rax c’è la media, senza decimali.
    div rcx
    ; La mostra.
    call numero
    ; Prepara il secondo testo.
    mov rsi, massima
    ; La sua lunghezza.
    mov rdx, massima_l
    ; Lo mostra.
    call scrivi
    ; La massima.
    mov rax, r13
    ; La mostra.
    call numero

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
Media: 18
Massima: 23
```

## Una calcolatrice {#calcolatrice}
Legge una riga come 84 / 6, capisce numeri e segno, calcola e risponde.

```esempio
; Una calcolatrice: legge un’operazione fra due numeri interi e scrive il risultato.
; Lavora in tre momenti: legge la riga, la divide in numero, segno, numero, poi calcola.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il messaggio per la divisione impossibile; 10 manda a capo.
zero db "Non si divide per zero", 10
; La sua lunghezza.
zero_l equ $ - zero
; Il messaggio per un segno non previsto.
ignoto db "Segno sconosciuto", 10
; La sua lunghezza.
ignoto_l equ $ - ignoto

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per la riga scritta dalla tastiera.
riga resb 64
; Lo spazio in cui comporre il risultato.
cifre resb 24

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Legge un numero dal testo. Riceve in rsi l’indirizzo; restituisce il numero in rax e in rsi il punto raggiunto.
; Qui comincia la funzione.
leggi_numero:
    ; Il numero parte da zero.
    mov rax, 0
; Prima salta gli spazi.
salta_spazi:
    ; Il carattere è uno spazio?
    cmp byte [rsi], ' '
    ; Se non lo è comincia a leggere le cifre.
    jne prossima
    ; Altrimenti passa al carattere seguente.
    inc rsi
    ; Controlla di nuovo.
    jmp salta_spazi
; Il ciclo delle cifre.
prossima:
    ; Legge un carattere e riempie di zeri il resto del registro.
    movzx rcx, byte [rsi]
    ; Toglie il codice dello zero: una cifra diventa un valore da 0 a 9.
    sub rcx, '0'
    ; Confronta con 9.
    cmp rcx, 9
    ; Fuori da 0-9 il numero è finito: ja legge i valori come positivi, quindi scarta anche quelli sotto zero.
    ja letto
    ; Sposta le cifre già lette di un posto a sinistra.
    imul rax, 10
    ; Aggiunge la nuova.
    add rax, rcx
    ; Passa al carattere seguente.
    inc rsi
    ; Continua.
    jmp prossima
; Il numero è completo.
letto:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Da dove: 0 è la tastiera.
    mov rdi, 0
    ; Dove mettere i caratteri.
    mov rsi, riga
    ; Al massimo 63, uno meno dello spazio: l’ultimo byte resta zero.
    mov rdx, 63
    ; Aspetta la riga.
    syscall

    ; Comincia dal primo carattere.
    mov rsi, riga
    ; Legge il primo numero.
    call leggi_numero
    ; Lo conserva.
    mov r12, rax
; Salta gli spazi prima del segno.
spazi:
    ; Legge un carattere.
    movzx r13, byte [rsi]
    ; Avanza.
    inc rsi
    ; È uno spazio?
    cmp r13, ' '
    ; Se lo è ne legge un altro. Alla fine r13 contiene il segno.
    je spazi
    ; Legge il secondo numero.
    call leggi_numero
    ; Lo mette in rcx.
    mov rcx, rax
    ; Il primo numero torna in rax, dove si faranno i conti.
    mov rax, r12

    ; Il segno è un più?
    cmp r13, '+'
    ; Va alla somma.
    je somma
    ; È un meno?
    cmp r13, '-'
    ; Va alla differenza.
    je differenza
    ; È un asterisco?
    cmp r13, '*'
    ; Va al prodotto.
    je prodotto
    ; È una barra?
    cmp r13, '/'
    ; Va alla divisione.
    je divisione
    ; Nessuno dei quattro: prepara il messaggio.
    mov rsi, ignoto
    ; La sua lunghezza.
    mov rdx, ignoto_l
    ; Va a mostrarlo.
    jmp mostra

; Il caso della somma.
somma:
    ; Aggiunge il secondo numero.
    add rax, rcx
    ; Va a scrivere il risultato.
    jmp risultato
; Il caso della differenza.
differenza:
    ; Toglie il secondo numero: il risultato può essere negativo.
    sub rax, rcx
    ; Va a scrivere il risultato.
    jmp risultato
; Il caso del prodotto.
prodotto:
    ; Moltiplica.
    imul rax, rcx
    ; Va a scrivere il risultato.
    jmp risultato
; Il caso della divisione.
divisione:
    ; Controlla il divisore prima di dividere.
    test rcx, rcx
    ; Se è zero non divide: il processore fermerebbe il programma.
    jz per_zero
    ; Azzera la parte alta.
    mov rdx, 0
    ; Calcola il quoziente.
    div rcx
    ; Va a scrivere il risultato.
    jmp risultato
; La divisione impossibile.
per_zero:
    ; Prepara il messaggio.
    mov rsi, zero
    ; La sua lunghezza.
    mov rdx, zero_l
    ; Va a mostrarlo.
    jmp mostra

; Trasforma rax in cifre, da destra a sinistra.
risultato:
    ; Conserva il valore con il suo segno.
    mov r14, rax
    ; Controlla se è negativo.
    test rax, rax
    ; Se non lo è salta la riga seguente.
    jns positivo
    ; Cambia segno: le cifre si calcolano sul valore positivo.
    neg rax
; Da qui rax non è negativo.
positivo:
    ; L’ultimo byte dello spazio.
    mov rsi, cifre + 23
    ; Vi mette l’a capo.
    mov byte [rsi], 10
    ; Si divide per 10.
    mov rcx, 10
; Il ciclo delle cifre.
cifra:
    ; Azzera la parte alta.
    mov rdx, 0
    ; Il resto è l’ultima cifra.
    div rcx
    ; La trasforma in carattere.
    add rdx, '0'
    ; Arretra di un byte.
    dec rsi
    ; La scrive in memoria.
    mov [rsi], dl
    ; Restano cifre?
    test rax, rax
    ; Se restano continua.
    jnz cifra
    ; Il numero di partenza era negativo?
    test r14, r14
    ; Se non lo era è tutto pronto.
    jns pronto
    ; Altrimenti fa posto…
    dec rsi
    ; … al segno meno.
    mov byte [rsi], '-'
; Le cifre sono pronte.
pronto:
    ; La fine dello spazio…
    mov rdx, cifre + 24
    ; … meno l’inizio dà la lunghezza.
    sub rdx, rsi
; Mostra ciò che rsi e rdx indicano.
mostra:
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
84 - 126
```
```uscita
-42
```

## Il cifrario di Cesare {#cesare}
Ogni lettera avanza di tre posti; spazi e punteggiatura restano al loro posto.

```esempio
; Legge una frase e la cifra con il metodo di Cesare: ogni lettera è sostituita da quella tre posti più avanti.
; È un metodo storico, facile da scoprire: oggi serve soltanto a capire l’idea.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per la frase.
frase resb 100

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
    ; Dove mettere la frase.
    mov rsi, frase
    ; Al massimo 100 caratteri.
    mov rdx, 100
    ; Aspetta la frase.
    syscall
    ; rax dice quanti caratteri sono arrivati: li conserva.
    mov r12, rax
    ; La posizione del carattere da cifrare.
    mov rbx, 0

; L’inizio del ciclo sui caratteri.
giro:
    ; Sono finiti?
    cmp rbx, r12
    ; Se sono finiti va a scrivere.
    jge scrivi
    ; Legge un carattere.
    movzx rax, byte [frase + rbx]
    ; Ne fa una copia.
    mov rcx, rax
    ; Nella copia accende il bit che distingue le minuscole: così A e a danno lo stesso valore.
    or rcx, 0x20
    ; Calcola il posto nell’alfabeto: 0 per la a, 25 per la z.
    sub rcx, 'a'
    ; È una lettera?
    cmp rcx, 25
    ; Se non lo è la lascia com’è.
    ja avanti
    ; Avanza la lettera di tre posti.
    add rax, 3
    ; Era fra le ultime tre, x, y o z?
    cmp rcx, 23
    ; Se non lo era il risultato è pronto.
    jl salva
    ; Altrimenti ricomincia dall’inizio dell’alfabeto.
    sub rax, 26
; Il carattere cifrato è pronto.
salva:
    ; Lo scrive al posto dell’originale.
    mov [frase + rbx], al
; Passa al prossimo.
avanti:
    ; Aumenta la posizione.
    inc rbx
    ; Continua.
    jmp giro

; Mostra la frase cifrata.
scrivi:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; La frase, ora cifrata.
    mov rsi, frase
    ; Lunga come prima.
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
Ci vediamo alle 9, Zoe
```
```uscita
Fl yhgldpr dooh 9, Crh
```

## Un grafico a barre {#barre}
Un ciclo dentro un altro: quello esterno sceglie il valore, quello interno disegna la barra.

```esempio
; Disegna un grafico a barre: per ogni valore una riga di asterischi.
; Compone l’intero disegno in memoria e lo scrive con una sola richiesta: chiamare il sistema costa tempo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; I valori, un byte ciascuno.
valori db 3, 7, 12, 9, 4
; Quanti sono.
quanti equ $ - valori

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio in cui comporre il disegno.
disegno resb 200

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start
; Il programma comincia da qui.
_start:
    ; L’indirizzo in cui scrivere il prossimo carattere.
    mov rdi, disegno
    ; La posizione del valore.
    mov rbx, 0
; Il ciclo esterno: una riga per valore.
riga:
    ; Quanti asterischi servono.
    movzx rcx, byte [valori + rbx]
    ; Prepara il numero della riga…
    mov rax, rbx
    ; … come carattere, partendo da 1.
    add rax, '1'
    ; Lo scrive nel disegno.
    mov [rdi], al
    ; Dopo il numero uno spazio.
    mov byte [rdi + 1], ' '
    ; Avanza di due caratteri.
    add rdi, 2
; Il ciclo interno: un asterisco per volta.
asterisco:
    ; Scrive un asterisco.
    mov byte [rdi], '*'
    ; Avanza.
    inc rdi
    ; Uno in meno da scrivere.
    dec rcx
    ; Continua finché ne restano.
    jnz asterisco
    ; Alla fine della riga va a capo.
    mov byte [rdi], 10
    ; Avanza.
    inc rdi
    ; Passa al valore seguente.
    inc rbx
    ; Sono finiti?
    cmp rbx, quanti
    ; Se ne restano ricomincia.
    jl riga

    ; L’inizio del disegno.
    mov rsi, disegno
    ; Il punto in cui è arrivato…
    mov rdx, rdi
    ; … meno l’inizio dà la lunghezza.
    sub rdx, rsi
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Una sola richiesta per tutto il disegno.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
1 ***
2 *******
3 ************
4 *********
5 ****
```

## Indovina il numero {#indovina}
Un gioco completo: legge i tentativi, dà un indizio, si ferma quando il numero è giusto.

```esempio
; Il gioco del numero nascosto: a ogni tentativo il programma risponde più grande, più piccolo o trovato.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il primo indizio.
grande db "Il numero nascosto è maggiore", 10
; La sua lunghezza.
grande_l equ $ - grande
; Il secondo indizio.
piccolo db "Il numero nascosto è minore", 10
; La sua lunghezza.
piccolo_l equ $ - piccolo
; Il messaggio finale.
trovato db "Trovato!", 10
; La sua lunghezza.
trovato_l equ $ - trovato
; Il numero da indovinare: equ dà un nome a un valore.
nascosto equ 37

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per un tentativo.
riga resb 20

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Scrive un testo. Riceve in rsi l’indirizzo e in rdx la lunghezza.
; Qui comincia la funzione scrivi.
scrivi:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Passa la richiesta.
    syscall
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Conta i tentativi.
    mov rbx, 0
; Ogni giro è un tentativo.
tentativo:
    ; Richiesta numero 0: leggere.
    mov rax, 0
    ; Dalla tastiera.
    mov rdi, 0
    ; Dove mettere i caratteri.
    mov rsi, riga
    ; Al massimo 20.
    mov rdx, 20
    ; Aspetta una riga.
    syscall
    ; Zero caratteri significa che non arriverà altro.
    cmp rax, 0
    ; In quel caso chiude.
    jle fine
    ; Conta il tentativo.
    inc rbx

    ; Il numero letto parte da zero.
    mov rax, 0
    ; Comincia dal primo carattere.
    mov rsi, riga
; Il ciclo delle cifre.
cifra:
    ; Legge un carattere.
    movzx rcx, byte [rsi]
    ; Lo trasforma in un valore.
    sub rcx, '0'
    ; È una cifra?
    cmp rcx, 9
    ; Se non lo è il numero è completo.
    ja confronta
    ; Sposta le cifre precedenti.
    imul rax, 10
    ; Aggiunge la nuova.
    add rax, rcx
    ; Avanza.
    inc rsi
    ; Continua.
    jmp cifra

; Ora rax contiene il tentativo.
confronta:
    ; Lo confronta con il numero nascosto.
    cmp rax, nascosto
    ; Uguale: ha vinto.
    je vinto
    ; Più piccolo: il nascosto è maggiore.
    jl troppo_basso
    ; Più grande: il nascosto è minore.
    mov rsi, piccolo
    ; La lunghezza dell’indizio.
    mov rdx, piccolo_l
    ; Lo mostra.
    call scrivi
    ; Aspetta un altro tentativo.
    jmp tentativo
; Il tentativo era troppo basso.
troppo_basso:
    ; L’altro indizio.
    mov rsi, grande
    ; La sua lunghezza.
    mov rdx, grande_l
    ; Lo mostra.
    call scrivi
    ; Aspetta un altro tentativo.
    jmp tentativo
; Il numero è giusto. rbx dice con quanti tentativi.
vinto:
    ; Il messaggio finale.
    mov rsi, trovato
    ; La sua lunghezza.
    mov rdx, trovato_l
    ; Lo mostra.
    call scrivi
; La fine del programma.
fine:

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```ingresso
50
25
37
```
```uscita
Il numero nascosto è minore
Il numero nascosto è maggiore
Trovato!
```
```registri
rbx = 3
```

## Un triangolo da una regola {#automa}
Ogni casella dipende da due vicine della riga precedente: da una sola casella accesa nasce una figura regolare.

```esempio
; Un automa cellulare: una riga di caselle si trasforma in quella seguente con una regola semplicissima.
; Una casella si accende se una sola delle sue due vicine era accesa: è l’operazione XOR.

; Il numero delle caselle: 31 visibili e una di bordo per parte.
larga equ 33

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; La riga attuale: 0 è spenta, 1 è accesa.
ora resb larga
; La riga seguente, preparata a parte perché i calcoli usano quella attuale.
dopo resb larga
; I 31 caratteri da mostrare e l’a capo.
testo resb 32

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start
; Il programma comincia da qui.
_start:
    ; Accende la casella centrale.
    mov byte [ora + 16], 1
    ; In fondo al testo mette l’a capo, una volta per tutte.
    mov byte [testo + 31], 10
    ; Sedici righe da disegnare.
    mov r12, 16

; Il ciclo delle righe.
riga:
    ; La prima casella visibile.
    mov rbx, 1
; Il ciclo delle caselle.
casella:
    ; Una casella spenta si disegna con uno spazio.
    mov al, ' '
    ; È spenta?
    cmp byte [ora + rbx], 0
    ; Se lo è il carattere va bene.
    je disegna
    ; Altrimenti usa il cancelletto.
    mov al, '#'
; Il carattere è deciso.
disegna:
    ; Lo mette nel testo.
    mov [testo + rbx - 1], al
    ; Legge la vicina di sinistra…
    mov al, [ora + rbx - 1]
    ; … e la combina con quella di destra: 1 soltanto se sono diverse.
    xor al, [ora + rbx + 1]
    ; È lo stato della casella nella prossima riga.
    mov [dopo + rbx], al
    ; Passa alla casella seguente.
    inc rbx
    ; È arrivata al bordo?
    cmp rbx, larga - 1
    ; Se non lo è continua.
    jl casella

    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; La riga disegnata.
    mov rsi, testo
    ; 31 caselle e l’a capo.
    mov rdx, 32
    ; La mostra.
    syscall

    ; Ora la riga nuova prende il posto della vecchia: da qui…
    mov rsi, dopo
    ; … a qui.
    mov rdi, ora
    ; Quanti byte copiare.
    mov rcx, larga
    ; Una sola istruzione, ripetuta, copia tutti i byte.
    rep movsb
    ; Una riga in meno.
    dec r12
    ; Continua finché ne restano.
    jnz riga

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
               #               
              # #              
             #   #             
            # # # #            
           #       #           
          # #     # #          
         #   #   #   #         
        # # # # # # # #        
       #               #       
      # #             # #      
     #   #           #   #     
    # # # #         # # # #    
   #       #       #       #   
  # #     # #     # #     # #  
 #   #   #   #   #   #   #   # 
# # # # # # # # # # # # # # # #
```

## Una tabella con printf {#tabella}
Chiamare una funzione della libreria C: si preparano gli argomenti nei registri previsti e si salta.

```esempio
; Scrive una tabella di conversione fra gradi Celsius e Fahrenheit usando printf, una funzione della libreria C.

; Dichiara che printf si trova altrove, nella libreria.
extern printf

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il titolo. Per la libreria C un testo finisce con uno zero.
titolo db "Celsius  Fahrenheit", 10, 0
; Il modello di una riga: due numeri interi allineati a destra.
modello db "%7d  %10d", 10, 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Con la libreria C il punto di partenza si chiama main.
global main
; Il programma comincia da qui.
main:
    ; Chi usa rbx deve restituirlo com’era: lo mette da parte. Così lo stack è anche allineato a 16 byte.
    push rbx
    ; Il primo argomento di printf: il testo.
    mov rdi, titolo
    ; In eax il numero di argomenti con la virgola: nessuno.
    mov eax, 0
    ; Chiama la funzione.
    call printf
    ; Il primo valore in gradi Celsius.
    mov ebx, -10
; Il ciclo delle righe.
giro:
    ; Moltiplica per 9…
    imul eax, ebx, 9
    ; … estende il segno in edx, necessario per dividere numeri negativi…
    cdq
    ; … e prepara il divisore 5.
    mov ecx, 5
    ; Divide tenendo conto del segno.
    idiv ecx
    ; Il quoziente va nel terzo argomento…
    mov edx, eax
    ; … con l’aggiunta di 32: ecco i gradi Fahrenheit.
    add edx, 32
    ; Il secondo argomento: i gradi Celsius.
    mov esi, ebx
    ; Il primo argomento: il modello.
    mov rdi, modello
    ; Nessun argomento con la virgola.
    mov eax, 0
    ; Scrive la riga. printf può cambiare molti registri, ma non rbx.
    call printf
    ; Dieci gradi in più.
    add ebx, 10
    ; Confronta con 40.
    cmp ebx, 40
    ; Continua finché non lo supera.
    jle giro
    ; Rimette rbx com’era.
    pop rbx
    ; Il valore restituito da main: tutto bene.
    mov eax, 0
    ; Tornare da main conclude il programma.
    ret
```
```uscita
Celsius  Fahrenheit
    -10          14
      0          32
     10          50
     20          68
     30          86
     40         104
```

## Una lista nello heap {#lista}
La memoria chiesta durante l’esecuzione: ogni elemento contiene un numero e l’indirizzo del seguente.

```esempio
; Costruisce una lista collegata: chiede memoria per ogni elemento, la percorre, poi la restituisce.
; Ogni elemento occupa 16 byte: 8 per il numero e 8 per l’indirizzo del seguente.

; Chiede memoria.
extern malloc
; La restituisce.
extern free
; Scrive un testo.
extern printf

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il modello per un numero.
voce db "%d ", 0
; Il modello per la somma.
totale db "somma %d", 10, 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Il punto di partenza per la libreria C.
global main
; Il programma comincia da qui.
main:
    ; Mette da parte i registri che userà e che deve restituire com’erano.
    push rbx
    ; Il secondo.
    push r12
    ; Il terzo: tre registri lasciano lo stack allineato a 16 byte.
    push r13
    ; L’inizio della lista: zero significa vuota.
    mov rbx, 0
    ; Il primo numero da inserire.
    mov r12, 1
; Il ciclo che crea gli elementi.
crea:
    ; Quanti byte servono.
    mov rdi, 16
    ; In rax arriva l’indirizzo della memoria ottenuta.
    call malloc
    ; Zero significherebbe che la memoria è finita.
    test rax, rax
    ; In quel caso rinuncia.
    jz fine
    ; Il numero…
    mov rcx, r12
    ; … moltiplicato per sé stesso.
    imul rcx, rcx
    ; Lo scrive nella prima metà dell’elemento.
    mov [rax], rcx
    ; Nella seconda mette l’indirizzo di quello che finora era il primo.
    mov [rax + 8], rbx
    ; Il nuovo elemento diventa il primo.
    mov rbx, rax
    ; Passa al numero seguente.
    inc r12
    ; Confronta con 5.
    cmp r12, 5
    ; Continua finché non lo supera.
    jle crea

    ; Ora r12 conta la somma.
    mov r12, 0
; Il ciclo che percorre la lista.
percorri:
    ; L’indirizzo è zero?
    test rbx, rbx
    ; Se lo è la lista è finita.
    jz scrivi_somma
    ; Aggiunge il numero alla somma.
    add r12, [rbx]
    ; Il modello.
    mov rdi, voce
    ; Il numero da scrivere.
    mov rsi, [rbx]
    ; Nessun argomento con la virgola.
    mov eax, 0
    ; Lo scrive.
    call printf
    ; Legge l’indirizzo del seguente prima di liberare questo.
    mov r13, [rbx + 8]
    ; L’elemento da liberare.
    mov rdi, rbx
    ; Restituisce la sua memoria: da qui in poi non va più usata.
    call free
    ; Passa al seguente.
    mov rbx, r13
    ; Continua.
    jmp percorri
; La lista è finita.
scrivi_somma:
    ; Il modello della somma.
    mov rdi, totale
    ; La somma.
    mov rsi, r12
    ; Nessun argomento con la virgola.
    mov eax, 0
    ; La scrive.
    call printf
; La fine.
fine:
    ; Rimette i registri com’erano, in ordine inverso.
    pop r13
    ; Il secondo.
    pop r12
    ; Il primo.
    pop rbx
    ; Tutto è andato bene.
    mov eax, 0
    ; Conclude il programma.
    ret
```
```uscita
25 16 9 4 1 somma 55
```
