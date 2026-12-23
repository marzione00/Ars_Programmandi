---
titolo: Molte istruzioni insieme
obiettivo: Capire come un processore sovrappone le istruzioni e perché un salto sbagliato costa.
---
Le fasi di un’istruzione occupano parti diverse del processore: mentre l’unità aritmetica esegue la prima, i circuiti di decodifica sono liberi. Un processore reale li usa per la seconda, e intanto preleva la terza. È il principio della catena di montaggio, che nei processori si chiama pipeline.

| Ciclo | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| prima | Fetch | Decode | Execute | Write back | | |
| seconda | | Fetch | Decode | Execute | Write back | |
| terza | | | Fetch | Decode | Execute | Write back |

Ogni istruzione impiega lo stesso tempo di prima, ma a regime ne termina una a ogni ciclo. I processori attuali hanno pipeline di dieci o venti stadi e ne tengono parecchie affiancate: possono completare quattro, sei o anche più istruzioni per ciclo. Il disegno del laboratorio ne mostra una alla volta, perché così si vede che cosa fa ciascuna.

## Quando una istruzione aspetta l’altra

Se la seconda istruzione usa il risultato della prima deve aspettarlo. Il processore cerca allora più avanti altre istruzioni che non dipendono da nulla e le esegue nel frattempo; alla fine rimette i risultati nell’ordine del programma, così che nessuno se ne accorga. Una lettura dalla RAM, che dura centinaia di cicli, viene spesso nascosta in questo modo.

## Indovinare la strada

Un salto condizionato mette in difficoltà la catena: finché il confronto non è concluso non si sa quale istruzione prelevare. Il processore fa una previsione e comincia a eseguire la strada più probabile. Se ha indovinato non ha perso nulla; se ha sbagliato butta il lavoro e riparte, con una perdita di dieci o venti cicli.

La previsione più semplice conserva per ogni salto un contatore da 0 a 3: sale quando il salto avviene, scende quando non avviene, e si prevede il salto se vale almeno 2. Il programma lo applica a due sequenze di confronti: una ordinata, come quella che si ottiene da dati ordinati, e una alternata.
:::r
```esempio vista="perche"
# Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

# Riceve l’elenco dei salti: TRUE se il salto avviene.
errori <- function(salti) {
  # Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga.
  contatore <- 2
  # Le previsioni sbagliate.
  sbagliate <- 0
  # Esamina un salto alla volta.
  for (avviene in salti) {
    # Se previsione e realtà sono diverse conta un errore.
    if ((contatore >= 2) != avviene) sbagliate <- sbagliate + 1
    # Il contatore sale se il salto è avvenuto, scende se non lo è, e resta fra 0 e 3.
    contatore <- if (avviene) min(3, contatore + 1) else max(0, contatore - 1)
  }
  # Restituisce il conto.
  sbagliate
}
# Dieci salti che avvengono, poi dieci che non avvengono.
ordinata <- c(rep(TRUE, 10), rep(FALSE, 10))
# Un salto sì e uno no, per venti volte.
alternata <- rep(c(TRUE, FALSE), 10)
# Confronta i due casi.
c(ordinata = errori(ordinata), alternata = errori(alternata))
```
```uscita
 ordinata alternata 
        2        10
```
:::
:::python
```esempio vista="perche"
# Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

# Riceve l’elenco dei salti: True se il salto avviene.
def errori(salti):
    # Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga. E il conto degli errori.
    contatore, sbagliate = 2, 0
    # Esamina un salto alla volta.
    for avviene in salti:
        # Previsione e realtà sono diverse?
        if (contatore >= 2) != avviene:
            # Conta un errore.
            sbagliate += 1
        # Il contatore sale se il salto è avvenuto, scende se non lo è, e resta fra 0 e 3.
        contatore = min(3, contatore + 1) if avviene else max(0, contatore - 1)
    # Restituisce il conto.
    return sbagliate

# Dieci salti che avvengono, poi dieci che non avvengono.
ordinata = [True] * 10 + [False] * 10
# Un salto sì e uno no, per venti volte.
alternata = [True, False] * 10
# Confronta i due casi.
print("ordinata", errori(ordinata), "alternata", errori(alternata))
```
```uscita
ordinata 2 alternata 10
```
:::
:::cpp
```esempio vista="perche"
// Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Riceve l’elenco dei salti: true se il salto avviene.
int errori(const std::vector<bool>& salti) {
    // Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga. E il conto degli errori.
    int contatore = 2, sbagliate = 0;
    // Esamina un salto alla volta.
    for (bool avviene : salti) {
        // Se previsione e realtà sono diverse conta un errore.
        if ((contatore >= 2) != avviene) ++sbagliate;
        // Il contatore sale se il salto è avvenuto, scende se non lo è, e resta fra 0 e 3.
        contatore = avviene ? std::min(3, contatore + 1) : std::max(0, contatore - 1);
    }
    // Restituisce il conto.
    return sbagliate;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due sequenze di venti salti.
    std::vector<bool> ordinata(20), alternata(20);
    // Le riempie insieme.
    for (int i = 0; i < 20; ++i) {
        // La prima: dieci salti che avvengono, poi dieci che non avvengono.
        ordinata[i] = i < 10;
        // La seconda: un salto sì e uno no.
        alternata[i] = i % 2 == 0;
    }
    // Confronta i due casi.
    std::cout << "ordinata " << errori(ordinata) << " alternata " << errori(alternata) << "\n";
}
```
```uscita
ordinata 2 alternata 10
```
:::
:::java
```esempio vista="perche"
// Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve l’elenco dei salti: true se il salto avviene.
    static int errori(boolean[] salti) {
        // Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga. E il conto degli errori.
        int contatore = 2, sbagliate = 0;
        // Esamina un salto alla volta.
        for (boolean avviene : salti) {
            // Se previsione e realtà sono diverse conta un errore.
            if ((contatore >= 2) != avviene) sbagliate++;
            // Il contatore sale se il salto è avvenuto, scende se non lo è, e resta fra 0 e 3.
            contatore = avviene ? Math.min(3, contatore + 1) : Math.max(0, contatore - 1);
        }
        // Restituisce il conto.
        return sbagliate;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Due sequenze di venti salti.
        boolean[] ordinata = new boolean[20], alternata = new boolean[20];
        // Le riempie insieme.
        for (int i = 0; i < 20; i++) {
            // La prima: dieci salti che avvengono, poi dieci che non avvengono.
            ordinata[i] = i < 10;
            // La seconda: un salto sì e uno no.
            alternata[i] = i % 2 == 0;
        }
        // Confronta i due casi.
        System.out.println("ordinata " + errori(ordinata) + " alternata " + errori(alternata));
    }
}
```
```uscita
ordinata 2 alternata 10
```
:::
:::assembly
```esempio vista="perche"
; Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Dieci salti che avvengono, poi dieci che non avvengono; un byte ciascuno.
ordinata  db 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
; Un salto sì e uno no.
alternata db 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; errori: previsioni sbagliate per i 20 salti che cominciano a rdi
errori:
    ; Le previsioni sbagliate.
    mov rax, 0
    ; Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga.
    mov rsi, 2
    ; La posizione nella sequenza.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Legge che cosa è accaduto davvero.
    movzx rdx, byte [rdi + rcx]
    ; Confronta il contatore con 2.
    cmp rsi, 2
    ; La previsione: 1 se il salto è probabile.
    setae r8b
    ; Confronta la previsione con la realtà.
    cmp r8b, dl
    ; Se coincidono salta il conto dell’errore.
    je .giusta
    ; Conta un errore.
    inc rax
; Da qui i due casi proseguono insieme.
.giusta:
    ; Aggiunge 1 se il salto è avvenuto, toglie 1 se non lo è.
    lea rsi, [rsi + rdx*2 - 1]
    ; Il valore massimo.
    mov r9, 3
    ; Lo confronta con il contatore.
    cmp rsi, r9
    ; Se è stato superato torna a 3.
    cmovg rsi, r9
    ; Il valore minimo.
    mov r9, 0
    ; Lo confronta con il contatore.
    cmp rsi, r9
    ; Se è sceso sotto torna a 0.
    cmovl rsi, r9
    ; Passa al salto seguente.
    inc rcx
    ; Confronta con 20.
    cmp rcx, 20
    ; Se ne restano ripete.
    jl .giro
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; L’indirizzo della sequenza ordinata.
    mov rdi, ordinata
    ; Conta gli errori.
    call errori
    ; Li conserva.
    mov rbx, rax
    ; L’indirizzo di quella alternata.
    mov rdi, alternata
    ; Conta gli errori.
    call errori
    ; Li conserva.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 2
r12 = 10
```
:::
:::arm
```esempio vista="perche"
// Conta quante volte un processore sbaglia a prevedere un salto, con una sequenza ordinata e con una alternata.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Dieci salti che avvengono, poi dieci che non avvengono; un byte ciascuno.
ordinata:  .byte 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
// Un salto sì e uno no.
alternata: .byte 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// errori: previsioni sbagliate per i 20 salti che cominciano a x0
errori:
    // Le previsioni sbagliate.
    mov x1, #0
    // Un contatore da 0 a 3: da 2 in su il processore prevede che il salto avvenga.
    mov x2, #2
    // Quanti salti restano.
    mov x3, #20
    // Il valore massimo del contatore.
    mov x7, #3
// L’inizio del ciclo: legge che cosa è accaduto davvero.
1:  ldrb w4, [x0], #1
    // Confronta il contatore con 2.
    cmp x2, #2
    // La previsione: 1 se il salto è probabile.
    cset x5, ge
    // Confronta la previsione con la realtà.
    cmp x5, x4
    // Se sono diverse conta un errore.
    cinc x1, x1, ne
    // Aggiunge 2 se il salto è avvenuto…
    add x2, x2, x4, lsl #1
    // … e toglie 1 in ogni caso: in tutto più uno o meno uno.
    sub x2, x2, #1
    // Confronta con il massimo.
    cmp x2, #3
    // Se è stato superato torna a 3.
    csel x2, x7, x2, gt
    // Confronta con il minimo.
    cmp x2, #0
    // Se è sceso sotto torna a 0.
    csel x2, xzr, x2, lt
    // Un salto in meno.
    subs x3, x3, #1
    // Se ne restano ripete.
    b.ne 1b
    // Il risultato va in x0.
    mov x0, x1
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // L’indirizzo della sequenza ordinata.
    ldr x0, =ordinata
    // Conta gli errori.
    bl errori
    // Li conserva.
    mov x19, x0
    // L’indirizzo di quella alternata.
    ldr x0, =alternata
    // Conta gli errori.
    bl errori
    // Li conserva.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 2
x20 = 10
```
:::
Con i dati ordinati la previsione sbaglia due volte, nel punto in cui il comportamento cambia; con quelli alternati sbaglia una volta su due. I processori attuali ricordano anche la storia dei salti precedenti e riconoscono uno schema regolare come quello alternato. Resta imprevedibile un esito davvero casuale: in quel caso conviene scegliere il risultato senza saltare.
:::assembly
Le istruzioni `cmov` e `set` servono a questo: calcolano entrambe le possibilità e ne conservano una, senza cambiare strada.
:::
:::arm
Le istruzioni `csel`, `cset` e `cinc` servono a questo: calcolano entrambe le possibilità e ne conservano una, senza cambiare strada.
:::
## Molti dati insieme

Una parte del processore lavora su registri larghi, che contengono quattro, otto o sedici numeri affiancati: una sola istruzione li somma tutti. Queste istruzioni si chiamano vettoriali, o SIMD, e si usano per immagini, suoni, calcolo scientifico.
:::python
In Python le usa NumPy: `v * 2` su un vettore viene eseguito da codice già tradotto, che moltiplica più elementi per volta.
:::
:::r
In R le usano molte funzioni di base e le librerie di algebra lineare: è uno dei motivi per cui un’operazione su un vettore intero è più rapida di un ciclo.
:::
:::cpp
Il compilatore le inserisce da sé, quando le ottimizzazioni sono attive e il ciclo è semplice: elementi consecutivi, nessuna dipendenza fra un giro e l’altro.
:::
:::java
La macchina virtuale le inserisce da sé nei cicli semplici ed eseguiti molte volte.
:::
:::assembly
In x86 lavorano sui registri `xmm`, larghi 16 byte: `paddd` li considera quattro interi di 32 bit e li somma tutti insieme.

```esempio vista="perche"
; Somma quattro coppie di numeri con una sola istruzione.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Mette i dati a un indirizzo multiplo di 16, come richiedono queste istruzioni.
align 16
; Quattro numeri di quattro byte.
a dd 1, 2, 3, 4
; Altri quattro.
b dd 10, 20, 30, 40

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Legge quattro numeri in una volta: xmm0 contiene 16 byte.
    movdqa xmm0, [a]
    ; Quattro somme insieme.
    paddd xmm0, [b]
    ; Scrive i quattro risultati.
    movdqa [a], xmm0
    ; Il primo risultato, 11.
    mov ebx, [a]
    ; Il quarto, 44.
    mov r12d, [a+12]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 11
r12 = 44
```
:::
:::arm
Su ARM lavorano sui registri da `v0` a `v31`, larghi 16 byte: `add v0.4s, v0.4s, v1.4s` li considera quattro interi di 32 bit e li somma tutti insieme. Il simulatore comprende gli stessi registri usati per un numero solo, con i nomi `d0` e `s0`, e non queste istruzioni.
:::
## Un effetto inatteso

Il lavoro eseguito sulla strada sbagliata viene annullato, ma lascia una traccia: i dati che ha letto restano nella cache, e misurando il tempo di una lettura si può capire quali fossero. Nel 2018 due studi, noti come Spectre e Meltdown, mostrarono che in questo modo un programma poteva ricostruire dati che non aveva il permesso di leggere. Da allora processori, sistemi operativi e browser hanno aggiunto protezioni apposite.
