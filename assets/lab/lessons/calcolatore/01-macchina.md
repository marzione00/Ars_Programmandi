---
titolo: Le parti e il ciclo
obiettivo: Riconoscere le parti di un calcolatore e i passi con cui esegue un’istruzione.
---
Un calcolatore esegue istruzioni elementari, una dopo l’altra, a grande velocità. Un testo sullo schermo, un’immagine, una previsione del tempo si riducono sempre a quattro operazioni: copiare un valore, calcolare, confrontare, passare a un’altra istruzione. Il lavoro è diviso fra quattro parti.

| Parte | Compito | Senza corrente |
|---|---|---|
| Processore, o CPU | esegue le istruzioni e tiene pochi valori nei registri | perde tutto |
| Memoria, o RAM | contiene il programma in esecuzione e i suoi dati | perde tutto |
| Disco | conserva programmi e file | conserva tutto |
| Dispositivi | schermo, tastiera, rete: portano i dati dentro e fuori | |

Un collegamento comune, il bus, trasporta indirizzi e dati fra queste parti.

## La memoria è una fila di caselle

La RAM è una lunga fila di caselle numerate. Ogni casella contiene un byte, cioè otto cifre binarie, e il suo numero si chiama indirizzo. Per leggere, il processore invia un indirizzo e riceve il contenuto; per scrivere, invia l’indirizzo e il nuovo valore, che prende il posto del precedente. Una variabile è un nome per chi scrive il programma e un gruppo di caselle per la macchina.

Nella stessa RAM si trovano anche le istruzioni del programma, scritte come numeri. L’idea risale al 1945 e porta il nome di John von Neumann: un programma è un dato come gli altri, quindi si può caricare, copiare e sostituire senza modificare i circuiti.

## Il ciclo di un’istruzione

Il processore ripete sempre gli stessi passi.

1. **Fetch**: prende dalla RAM l’istruzione che si trova all’indirizzo contenuto in un registro particolare, il contatore di programma.
2. **Decode**: riconosce l’operazione e i registri che servono.
3. **Execute**: l’unità aritmetica e logica, la ALU, calcola.
4. **Memory**: se l’istruzione lo richiede, legge o scrive nella RAM.
5. **Write back**: conserva il risultato in un registro.
6. **PC**: aggiorna il contatore di programma, che indica così l’istruzione seguente.

Un segnale periodico, il clock, dà il ritmo. Un clock da 3 GHz batte tre miliardi di volte al secondo.

## Un programma da seguire

Il programma calcola un prezzo scontato.

:::python
```esempio vista=perche
# Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

# Mette da parte il prezzo.
prezzo = 42
# Mette da parte lo sconto.
sconto = 7
# Legge i due valori, li sottrae e conserva il risultato.
finale = prezzo - sconto
# Scrive il risultato sullo schermo.
print(finale)
```
```uscita
35
```
:::
:::cpp
```esempio vista=perche
// Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // int riserva quattro byte per un numero intero e vi scrive il prezzo.
    int prezzo = 42;
    // Lo stesso per lo sconto.
    int sconto = 7;
    // Legge i due valori, li sottrae e conserva il risultato.
    int finale = prezzo - sconto;
    // Scrive il risultato sullo schermo.
    std::cout << finale << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
35
```
:::
:::java
```esempio vista=perche
// Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // int riserva quattro byte per un numero intero e vi scrive il prezzo.
        int prezzo = 42;
        // Lo stesso per lo sconto.
        int sconto = 7;
        // Legge i due valori, li sottrae e conserva il risultato.
        int finale = prezzo - sconto;
        // Scrive il risultato sullo schermo.
        System.out.println(finale);
    }
}
```
```uscita
35
```
:::
:::r
```esempio vista=perche
# Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

# Mette da parte il prezzo.
prezzo <- 42
# Mette da parte lo sconto.
sconto <- 7
# Legge i due valori, li sottrae e conserva il risultato.
finale <- prezzo - sconto
# Scrive il risultato sullo schermo.
print(finale)
```
```uscita
[1] 35
```
:::
:::assembly
```esempio vista=perche
; Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; Otto byte di memoria che contengono il prezzo.
    prezzo dq 42
    ; Altri otto con lo sconto.
    sconto dq 7
    ; Il posto per il risultato, che per ora vale zero.
    finale dq 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Porta il prezzo dalla RAM a un registro: la CPU calcola soltanto sui registri.
    mov rax, [prezzo]
    ; Legge lo sconto e la ALU lo sottrae.
    sub rax, [sconto]
    ; Riporta il risultato dal registro alla RAM.
    mov [finale], rax
    ; Lo rilegge, per controllo.
    mov rbx, [finale]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 35
```
:::
:::arm
```esempio vista=perche
// Calcola un prezzo scontato: tre valori, una sottrazione, un risultato da mostrare.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Otto byte di memoria che contengono il prezzo.
prezzo: .quad 42
// Altri otto con lo sconto.
sconto: .quad 7
// Il posto per il risultato, che per ora vale zero.
finale: .quad 0

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del prezzo.
    ldr x0, =prezzo
    // Porta il prezzo dalla RAM a un registro: la CPU calcola soltanto sui registri.
    ldr x1, [x0]
    // Legge il valore seguente, lo sconto.
    ldr x2, [x0, #8]
    // La ALU sottrae.
    sub x1, x1, x2
    // Riporta il risultato dal registro alla RAM.
    str x1, [x0, #16]
    // Lo rilegge, per controllo.
    ldr x19, [x0, #16]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 35
```
:::

Con **Al rallentatore** il programma avanza una fase alla volta e la vista **Perché** spiega che cosa accade nella macchina in quel momento.

:::python cpp java r
Nel disegno i colori delle fasi corrispondono alle parti del calcolatore.

| Fase | Che cosa accade |
|---|---|
| Legge | un valore passa dalla RAM al processore |
| Valuta | la ALU calcola o confronta |
| Assegna | il risultato torna nella RAM |
| Stampa | i caratteri escono verso un dispositivo |

Una sola riga del programma richiede quindi più passi, e ogni passo richiede a sua volta una o più istruzioni del processore.
:::
:::assembly arm
In assembly ogni riga è una sola istruzione, quindi le sei fasi si vedono direttamente. Alcune istruzioni usano la fase Memory per leggere, altre per scrivere. Una fase tratteggiata non serve all’istruzione in corso.
:::

## Le stesse parti in ogni programma

:::python cpp java r
Il programma seguente contiene una decisione. Il processore confronta i due numeri, poi sceglie quale istruzione eseguire: la scelta consiste nello scrivere un indirizzo diverso nel contatore di programma.
:::
:::assembly
Il programma seguente contiene una decisione. `cmp` confronta i due numeri e lascia l’esito nei flag; il salto condizionato li legge e, se la condizione è vera, scrive un altro indirizzo in `rip`, il contatore di programma di x86-64.
:::
:::arm
Il programma seguente contiene una decisione. `cmp` confronta i due numeri e lascia l’esito nei flag; il salto condizionato li legge e, se la condizione è vera, scrive un altro indirizzo nel `pc`, il contatore di programma.
:::

:::python
```esempio vista=perche
# Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

# La temperatura misurata.
temperatura = 31
# Confronta: la riga rientrata si esegue soltanto se la condizione è vera.
if temperatura > 28:
    # Qui la condizione è vera.
    print("Accendi il ventilatore")
# Questa riga si esegue in ogni caso.
print("Fine")
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::cpp
```esempio vista=perche
// Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La temperatura misurata.
    int temperatura = 31;
    // Confronta: il blocco fra graffe si esegue soltanto se la condizione è vera.
    if (temperatura > 28) {
        // Qui la condizione è vera.
        std::cout << "Accendi il ventilatore\n";
    }
    // Questa riga si esegue in ogni caso.
    std::cout << "Fine\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::java
```esempio vista=perche
// Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La temperatura misurata.
        int temperatura = 31;
        // Confronta: il blocco fra graffe si esegue soltanto se la condizione è vera.
        if (temperatura > 28) {
            // Qui la condizione è vera.
            System.out.println("Accendi il ventilatore");
        }
        // Questa riga si esegue in ogni caso.
        System.out.println("Fine");
    }
}
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::r
```esempio vista=perche
# Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

# La temperatura misurata.
temperatura <- 31
# Confronta: il blocco fra graffe si esegue soltanto se la condizione è vera.
if (temperatura > 28) {
  # Qui la condizione è vera.
  cat("Accendi il ventilatore\n")
}
# Questa riga si esegue in ogni caso.
cat("Fine\n")
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::assembly
```esempio vista=perche
; Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; 0 significa ventilatore spento.
    mov rbx, 0
    ; La temperatura misurata.
    mov rax, 31
    ; La confronta con 28: il risultato accende o spegne dei bit chiamati flag.
    cmp rax, 28
    ; jle guarda i flag e salta a fine se la temperatura non supera 28.
    jle fine
    ; Si arriva qui soltanto se non c’è stato il salto: 1 significa acceso.
    mov rbx, 1
; Il punto in cui le due strade si riuniscono.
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
:::
:::arm
```esempio vista=perche
// Decide se accendere un ventilatore: il programma prende una strada o l’altra secondo un confronto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // 0 significa ventilatore spento.
    mov x19, #0
    // La temperatura misurata.
    mov x0, #31
    // La confronta con 28: il risultato accende o spegne dei bit chiamati flag.
    cmp x0, #28
    // b.le guarda i flag e salta a fine se la temperatura non supera 28.
    b.le fine
    // Si arriva qui soltanto se non c’è stato il salto: 1 significa acceso.
    mov x19, #1
// Il punto in cui le due strade si riuniscono.
fine:
    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
```
:::

Cambiando il primo numero in 20 l’esecuzione prende l’altra strada. Cicli e chiamate di funzione usano lo stesso meccanismo: un ciclo riporta il contatore a un indirizzo precedente, una chiamata lo porta all’inizio della funzione.
