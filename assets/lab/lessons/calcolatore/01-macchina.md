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
prezzo = 42
sconto = 7
finale = prezzo - sconto
print(finale)
```
```uscita
35
```
:::
:::cpp
```esempio vista=perche
#include <iostream>

int main() {
    int prezzo = 42;
    int sconto = 7;
    int finale = prezzo - sconto;
    std::cout << finale << "\n";
    return 0;
}
```
```uscita
35
```
:::
:::java
```esempio vista=perche
public class Main {
    public static void main(String[] args) {
        int prezzo = 42;
        int sconto = 7;
        int finale = prezzo - sconto;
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
prezzo <- 42
sconto <- 7
finale <- prezzo - sconto
print(finale)
```
```uscita
[1] 35
```
:::
:::assembly
```esempio vista=perche
section .data
    prezzo dq 42
    sconto dq 7
    finale dq 0

section .text
global _start

_start:
    mov rax, [prezzo]       ; dalla RAM a un registro
    sub rax, [sconto]       ; la ALU sottrae
    mov [finale], rax       ; dal registro alla RAM
    mov rbx, [finale]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 35
```
:::
:::arm
```esempio vista=perche
.data
prezzo: .quad 42
sconto: .quad 7
finale: .quad 0

.text
.global _start

_start:
    ldr x0, =prezzo
    ldr x1, [x0]            // dalla RAM a un registro
    ldr x2, [x0, #8]        // il valore seguente: lo sconto
    sub x1, x1, x2          // la ALU sottrae
    str x1, [x0, #16]       // dal registro alla RAM
    ldr x19, [x0, #16]

    mov x0, #0
    mov x8, #93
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
temperatura = 31
if temperatura > 28:
    print("Accendi il ventilatore")
print("Fine")
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::cpp
```esempio vista=perche
#include <iostream>

int main() {
    int temperatura = 31;
    if (temperatura > 28) {
        std::cout << "Accendi il ventilatore\n";
    }
    std::cout << "Fine\n";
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
public class Main {
    public static void main(String[] args) {
        int temperatura = 31;
        if (temperatura > 28) {
            System.out.println("Accendi il ventilatore");
        }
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
temperatura <- 31
if (temperatura > 28) {
  cat("Accendi il ventilatore\n")
}
cat("Fine\n")
```
```uscita
Accendi il ventilatore
Fine
```
:::
:::assembly
```esempio vista=perche
section .text
global _start

_start:
    mov rbx, 0
    mov rax, 31         ; temperatura
    cmp rax, 28
    jle fine
    mov rbx, 1          ; ventilatore acceso
fine:
    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
```
:::
:::arm
```esempio vista=perche
.text
.global _start

_start:
    mov x19, #0
    mov x0, #31         // temperatura
    cmp x0, #28
    b.le fine
    mov x19, #1         // ventilatore acceso
fine:
    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
```
:::

Cambiando il primo numero in 20 l’esecuzione prende l’altra strada. Cicli e chiamate di funzione usano lo stesso meccanismo: un ciclo riporta il contatore a un indirizzo precedente, una chiamata lo porta all’inizio della funzione.
