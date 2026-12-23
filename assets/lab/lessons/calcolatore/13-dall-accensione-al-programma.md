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
orologio <- function() ticchi <<- ticchi + 1
tastiera <- function() tasti <<- tasti + 1
tabella <- list(orologio, tastiera)
ticchi <- 0
tasti <- 0
for (numero in c(1, 1, 2, 1, 2)) tabella[[numero]]()
c(ticchi = ticchi, tasti = tasti)
```
```uscita
ticchi  tasti 
     3      2
```
:::
:::python
```esempio vista="perche"
def orologio(stato):
    stato["ticchi"] += 1

def tastiera(stato):
    stato["tasti"] += 1

tabella = [orologio, tastiera]
stato = {"ticchi": 0, "tasti": 0}
for numero in (0, 0, 1, 0, 1):
    tabella[numero](stato)
print(stato)
```
```uscita
{'ticchi': 3, 'tasti': 2}
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>

int ticchi = 0, tasti = 0;
void orologio() { ++ticchi; }
void tastiera() { ++tasti; }

int main() {
    void (*tabella[])() = {orologio, tastiera};
    for (int numero : {0, 0, 1, 0, 1}) tabella[numero]();
    std::cout << "ticchi " << ticchi << ", tasti " << tasti << "\n";
}
```
```uscita
ticchi 3, tasti 2
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int ticchi = 0, tasti = 0;
    static void orologio() { ticchi++; }
    static void tastiera() { tasti++; }

    public static void main(String[] args) {
        Runnable[] tabella = {Main::orologio, Main::tastiera};
        for (int numero : new int[] {0, 0, 1, 0, 1}) tabella[numero].run();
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
section .data
tabella dq orologio, tastiera
eventi db 0, 0, 1, 0, 1

section .text
global _start

orologio:
    inc r12
    ret

tastiera:
    inc r13
    ret

_start:
    mov r12, 0                  ; ticchi
    mov r13, 0                  ; tasti
    mov rbx, 0
giro:
    movzx rax, byte [eventi + rbx]
    call [tabella + rax*8]      ; la tabella dice dove andare
    inc rbx
    cmp rbx, 5
    jl giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
r12 = 3
r13 = 2
```
:::
:::arm
```esempio vista="perche"
.data
tabella: .quad orologio, tastiera
eventi: .byte 0, 0, 1, 0, 1

.text
.global _start

orologio:
    add x19, x19, #1
    ret

tastiera:
    add x20, x20, #1
    ret

_start:
    mov x19, #0                 // ticchi
    mov x20, #0                 // tasti
    ldr x21, =eventi
    ldr x22, =tabella
    mov x23, #5
1:  ldrb w0, [x21], #1
    ldr x1, [x22, x0, lsl #3]
    blr x1                      // la tabella dice dove andare
    subs x23, x23, #1
    b.ne 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 3
x20 = 2
```
:::
## L’orologio che divide il tempo

Una interruzione arriva anche quando nessuno ha premuto nulla: la genera un orologio, da cento a mille volte al secondo. È il momento in cui il kernel riprende il controllo e può dare il turno a un altro processo. Senza di essa un ciclo infinito in un programma bloccherebbe tutto il calcolatore.
