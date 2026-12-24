---
titolo: Dall’accensione al programma
obiettivo: Seguire l’avvio di un calcolatore e il modo in cui i dispositivi chiedono attenzione.
---
All’accensione la RAM è vuota e il processore sa fare una cosa sola: eseguire l’istruzione che si trova a un indirizzo stabilito dal costruttore. Lì è collegata una memoria che non si cancella, con un primo programma, il firmware.

## Una staffetta

1. Il firmware controlla e prepara i componenti essenziali, soprattutto la RAM, poi cerca un disco da cui proseguire.
2. Carica in memoria un programma più grande, il caricatore, e gli cede il controllo. Con l’avvio protetto ne verifica prima la firma digitale: se il file è stato alterato si ferma.
3. Il caricatore porta in RAM il kernel.
4. Il kernel prepara la tabella delle pagine e quella delle eccezioni, riconosce i dispositivi, carica i programmi che li governano, chiamati driver, e avvia il primo processo.
5. Il primo processo avvia tutti gli altri, fino alla schermata di accesso.

Ogni passo si fida di quello precedente. Chi riuscisse a modificare uno dei primi controllerebbe tutti i successivi: è la ragione delle firme.

## Avviare un programma

Quando si preme un’icona la staffetta si ripete in piccolo. Il kernel crea un processo, associa le sue pagine al file eseguibile, prepara lo stack con gli argomenti e salta alla prima istruzione. Da lì il codice della libreria inizializza ciò che serve e chiama la funzione principale.

## I dispositivi interrompono

Un disco o una tastiera sono lentissimi per un processore. Chiedere di continuo «hai finito?» sprecherebbe milioni di istruzioni. Il dispositivo lavora per conto proprio e, quando è pronto, invia un segnale, l’interruzione. Il processore termina l’istruzione in corso, salva il punto in cui era arrivato e guarda in una tabella quale funzione del kernel deve occuparsene; conclusa quella, riprende da dove era rimasto. Per i trasferimenti grandi esiste un aiuto ulteriore: il dispositivo copia da sé i dati nella RAM, senza passare dal processore, e interrompe una volta sola, alla fine. Questo meccanismo si chiama DMA.

Il programma imita la tabella: a ogni numero corrisponde una funzione, e una sequenza di interruzioni la fa lavorare.
:::r
```esempio vista="perche"
# Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

# La funzione per il numero 1: conta un ticchio; <<- modifica il nome esterno.
orologio <- function() ticchi <<- ticchi + 1
# La funzione per il numero 2: conta un tasto.
tastiera <- function() tasti <<- tasti + 1
# La tabella: una lista di funzioni.
tabella <- list(orologio, tastiera)
# I ticchi contati.
ticchi <- 0
# I tasti contati.
tasti <- 0
# Per ogni evento prende dalla tabella la funzione giusta e la esegue.
for (numero in c(1, 1, 2, 1, 2)) tabella[[numero]]()
# Mostra i due conti.
c(ticchi = ticchi, tasti = tasti)
```
```uscita
ticchi  tasti 
     3      2
```
:::
:::python
```esempio vista="perche"
# Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

# La funzione per il numero 0.
def orologio(stato):
    # Conta un ticchio.
    stato["ticchi"] += 1

# La funzione per il numero 1.
def tastiera(stato):
    # Conta un tasto.
    stato["tasti"] += 1

# La tabella: una lista di funzioni, che qui non vengono eseguite.
tabella = [orologio, tastiera]
# I due conti partono da zero.
stato = {"ticchi": 0, "tasti": 0}
# Gli eventi, nell’ordine in cui arrivano.
for numero in (0, 0, 1, 0, 1):
    # Prende dalla tabella la funzione giusta e la esegue.
    tabella[numero](stato)
# Mostra i due conti.
print(stato)
```
```uscita
{'ticchi': 3, 'tasti': 2}
```
:::
:::cpp
```esempio vista="perche"
// Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// I due conti partono da zero.
int ticchi = 0, tasti = 0;
// La funzione per il numero 0: conta un ticchio.
void orologio() { ++ticchi; }
// La funzione per il numero 1: conta un tasto.
void tastiera() { ++tasti; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La tabella contiene gli indirizzi delle due funzioni.
    void (*tabella[])() = {orologio, tastiera};
    // Per ogni evento prende dalla tabella la funzione giusta e la esegue.
    for (int numero : {0, 0, 1, 0, 1}) tabella[numero]();
    // Mostra i due conti.
    std::cout << "ticchi " << ticchi << ", tasti " << tasti << "\n";
}
```
```uscita
ticchi 3, tasti 2
```
:::
:::java
```esempio vista="perche"
// Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // I due conti partono da zero.
    static int ticchi = 0, tasti = 0;
    // Il metodo per il numero 0: conta un ticchio.
    static void orologio() { ticchi++; }
    // Il metodo per il numero 1: conta un tasto.
    static void tastiera() { tasti++; }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La tabella: :: indica un metodo senza eseguirlo.
        Runnable[] tabella = {Main::orologio, Main::tastiera};
        // Per ogni evento prende dalla tabella il metodo giusto e lo esegue.
        for (int numero : new int[] {0, 0, 1, 0, 1}) tabella[numero].run();
        // Mostra i due conti.
        System.out.println("ticchi " + ticchi + ", tasti " + tasti);
    }
}
```
```uscita
ticchi 3, tasti 2
```
:::
:::assembly
```esempio vista="perche"
; Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La tabella contiene gli indirizzi delle due funzioni.
tabella dq orologio, tastiera
; Gli eventi, nell’ordine in cui arrivano.
eventi db 0, 0, 1, 0, 1

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione per il numero 0.
orologio:
    ; Conta un ticchio.
    inc r12
    ; Torna al programma.
    ret

; La funzione per il numero 1.
tastiera:
    ; Conta un tasto.
    inc r13
    ; Torna al programma.
    ret

; Il programma comincia da qui.
_start:
    ; I ticchi contati.
    mov r12, 0
    ; I tasti contati.
    mov r13, 0
    ; La posizione nell’elenco degli eventi.
    mov rbx, 0
; L’inizio del ciclo.
giro:
    ; Legge il numero dell’evento.
    movzx rax, byte [eventi + rbx]
    ; Prende dalla tabella l’indirizzo della funzione e la chiama.
    call [tabella + rax*8]
    ; Passa all’evento seguente.
    inc rbx
    ; Confronta con 5.
    cmp rbx, 5
    ; Se ne restano ripete.
    jl giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
r12 = 3
r13 = 2
```
:::
:::arm
```esempio vista="perche"
// Imita la tabella delle interruzioni: un numero arriva dall’esterno e la tabella dice quale funzione eseguire.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La tabella contiene gli indirizzi delle due funzioni.
tabella: .quad orologio, tastiera
// Gli eventi, nell’ordine in cui arrivano.
eventi: .byte 0, 0, 1, 0, 1

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione per il numero 0.
orologio:
    // Conta un ticchio.
    add x19, x19, #1
    // Torna al programma.
    ret

// La funzione per il numero 1.
tastiera:
    // Conta un tasto.
    add x20, x20, #1
    // Torna al programma.
    ret

// Il programma comincia da qui.
_start:
    // I ticchi contati.
    mov x19, #0
    // I tasti contati.
    mov x20, #0
    // L’indirizzo degli eventi.
    ldr x21, =eventi
    // L’indirizzo della tabella.
    ldr x22, =tabella
    // Quanti eventi restano.
    mov x23, #5
// L’inizio del ciclo: legge il numero dell’evento.
1:  ldrb w0, [x21], #1
    // Prende dalla tabella l’indirizzo della funzione.
    ldr x1, [x22, x0, lsl #3]
    // blr la chiama.
    blr x1
    // Un evento in meno.
    subs x23, x23, #1
    // Se ne restano ripete.
    b.ne 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 3
x20 = 2
```
:::
## L’orologio che divide il tempo

Una interruzione arriva anche quando nessuno ha premuto nulla: la genera un orologio, da cento a mille volte al secondo. È il momento in cui il kernel riprende il controllo e può dare il turno a un altro processo. Senza di essa un ciclo infinito in un programma bloccherebbe tutto il calcolatore.
