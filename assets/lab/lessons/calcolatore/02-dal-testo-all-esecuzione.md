---
titolo: Dal testo all’esecuzione
obiettivo: Seguire una riga di programma fino alle istruzioni che la macchina esegue.
---
Un programma è un testo, mentre il processore riconosce soltanto numeri: il codice macchina. Fra i due serve quindi un altro programma: un compilatore, che traduce il testo una volta per tutte, oppure un interprete, che lo legge e compie le operazioni descritte. I linguaggi si distinguono per chi fa questo lavoro, per il momento in cui avviene e per il risultato.

| Linguaggio | Chi legge il testo | Quando | Risultato |
|---|---|---|---|
| Assembly | l’assemblatore | prima dell’esecuzione | codice macchina, un’istruzione per riga |
| C++ | il compilatore | prima dell’esecuzione | codice macchina |
| Java | il compilatore | prima dell’esecuzione | bytecode, che la macchina virtuale traduce in codice macchina mentre lavora |
| Python | l’interprete | all’avvio | bytecode, eseguito dall’interprete |
| R | l’interprete | durante l’esecuzione | la struttura della riga; bytecode per cicli e funzioni ripetute |

Il bytecode è un codice pensato per una macchina che non esiste come oggetto, la macchina virtuale. Un programma ne imita il comportamento su qualunque computer.

## La media di tre misure

:::python cpp java r
Il programma calcola una media. La vista **Istruzioni** mostra, per la riga in esecuzione, le istruzioni in cui è stata tradotta.
:::
:::assembly arm
Il programma calcola una media fra interi. La vista **Istruzioni** mostra i byte in cui è stata tradotta la riga in esecuzione.
:::

:::python
```esempio vista=istruzioni
misure = [12, 15, 18]
somma = 0
for m in misure:
    somma = somma + m
print(somma / len(misure))
```
```uscita
15.0
```

Per `somma = somma + m` l’interprete esegue quattro istruzioni: mette in cima a una pila il valore di `somma`, poi quello di `m`, li somma, lega il risultato al nome. Una quinta torna all’inizio del ciclo. Ciascuna di queste istruzioni è realizzata da una parte dell’interprete, che a sua volta è codice macchina: una somma in Python costa quindi decine di istruzioni del processore.
:::
:::cpp
```esempio vista=istruzioni
#include <iostream>

int main() {
    int misure[3] = {12, 15, 18};
    int somma = 0;
    for (int i = 0; i < 3; i++) {
        somma = somma + misure[i];
    }
    std::cout << somma / 3 << "\n";
    return 0;
}
```
```uscita
15
```

Per `somma = somma + misure[i]` le istruzioni leggono `somma` e `i` dallo stack, moltiplicano `i` per 4 perché un `int` occupa quattro byte, sommano l’indirizzo dell’array, leggono l’elemento, sommano e scrivono il risultato. La moltiplicazione per 4 diventa uno spostamento di due bit, `shl`.

Il laboratorio produce WebAssembly, il codice che il browser esegue. Su un computer lo stesso compilatore produrrebbe istruzioni x86-64 o ARM. Con le ottimizzazioni attive, inoltre, terrebbe `somma` in un registro ed eliminerebbe molte letture e scritture; qui sono disattivate, perché ogni riga resti riconoscibile.
:::
:::java
```esempio vista=istruzioni
public class Main {
    public static void main(String[] args) {
        int[] misure = {12, 15, 18};
        int somma = 0;
        for (int m : misure) {
            somma = somma + m;
        }
        System.out.println(somma / misure.length);
    }
}
```
```uscita
15
```

Per `somma = somma + m` il bytecode contiene quattro istruzioni: `iload` copia in cima a una pila il valore di `somma`, un secondo `iload` quello di `m`, `iadd` li somma, `istore` conserva il risultato. La lettera `i` indica il tipo `int`. Il bytecode è identico su ogni computer; la macchina virtuale traduce in codice macchina le parti che si ripetono spesso, mentre il programma è in corso.
:::
:::r
```esempio vista=istruzioni
misure <- c(12, 15, 18)
somma <- 0
for (m in misure) {
  somma <- somma + m
}
print(somma / length(misure))
```
```uscita
[1] 15
```

Per `somma <- somma + m` il bytecode cerca i due nomi, `GETVAR`, somma i due vettori, `ADD`, e lega il risultato al nome, `SETVAR`. Anche un numero singolo è un vettore, di lunghezza uno: `ADD` controlla quindi lunghezza e tipo prima di sommare. Una riga isolata, fuori da cicli e funzioni ripetute, viene eseguita percorrendo la sua struttura, senza produrre bytecode.
:::
:::assembly
```esempio vista=istruzioni
section .data
    misure dq 12, 15, 18

section .text
global _start

_start:
    mov rax, 0
    mov rcx, 0
giro:
    add rax, [misure + rcx*8]
    inc rcx
    cmp rcx, 3
    jl giro
    cqo
    mov rbx, 3
    idiv rbx
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 15
```

L’istruzione `inc rcx` diventa tre byte, `48 FF C1`: il primo annuncia operandi a 64 bit, il secondo è il codice dell’operazione, il terzo indica il registro. L’istruzione `add` è più lunga perché contiene anche l’indirizzo di `misure`. Il salto `jl giro` contiene una distanza: quanti byte sommare a `rip` per tornare indietro.
:::
:::arm
```esempio vista=istruzioni
.data
misure: .quad 12, 15, 18

.text
.global _start

_start:
    ldr x1, =misure
    mov x0, #0
    mov x2, #3
giro:
    ldr x3, [x1], #8
    add x0, x0, x3
    subs x2, x2, #1
    b.ne giro
    mov x2, #3
    sdiv x19, x0, x2

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 15
```

Ogni istruzione occupa 32 bit, divisi in campi. In `add x0, x0, x3` cinque bit indicano la destinazione, cinque il primo operando, cinque il secondo; i rimanenti dicono che si tratta di una somma fra registri a 64 bit. Il salto `b.ne giro` contiene la distanza contata in istruzioni, −3. L’indirizzo di `misure`, che da solo occupa 64 bit, non può stare in un’istruzione: l’assemblatore lo conserva dopo il codice e `ldr` lo legge da lì.
:::

## Script e programmi

Un linguaggio di programmazione è un insieme di regole per descrivere un calcolo. Uno script è un testo scritto in uno di questi linguaggi e affidato direttamente a un interprete, che ne esegue le istruzioni una dopo l’altra, dalla prima riga. Un programma compilato è invece il risultato di una traduzione: il testo serve a produrlo, poi si esegue il risultato.

| Aspetto | Script | Programma compilato |
|---|---|---|
| Che cosa si esegue | il testo, letto da un interprete | il file prodotto dal compilatore |
| Da dove si comincia | dalla prima riga | da un punto stabilito, `main` o `_start` |
| Quando si scopre un nome sbagliato | arrivando alla riga che lo usa | durante la compilazione, prima di partire |
| Che cosa serve per eseguirlo | l’interprete installato | il solo file, con lo stesso tipo di processore e di sistema operativo |
| Quando conviene | prove, analisi di dati, operazioni da automatizzare | programmi lunghi, usati spesso, in cui conta la velocità |

La distinzione riguarda il modo di eseguire più del linguaggio in sé. Python e R si usano quasi sempre come script, C++ e assembly si compilano, Java sta nel mezzo: il compilatore produce bytecode e una macchina virtuale lo esegue.

La fascia sopra il disegno mostra questa differenza durante l’esecuzione.

:::python r
Le righe chiare sono quelle già raggiunte. Nel programma seguente l’ultima riga contiene un nome sbagliato: l’interprete lo scopre soltanto arrivandoci, quando le righe precedenti hanno già prodotto il loro effetto.
:::
:::python
```esempio vista=istruzioni errore="NameError"
prezzo = 12
quantita = 3
totale = prezzo * quantita
print("Totale:", totale)
print("Sconto:", sconto)
```

Prima di cominciare l’interprete ha controllato la forma del testo e l’ha tradotto in bytecode: una parentesi mancante avrebbe impedito la partenza. Che `sconto` non esista dipende invece da ciò che è accaduto prima, perciò lo si scopre durante l’esecuzione.
:::
:::r
```esempio vista=istruzioni errore="sconto"
prezzo <- 12
quantita <- 3
totale <- prezzo * quantita
print(totale)
print(sconto)
```

Prima di cominciare l’interprete ha controllato la forma del testo: una parentesi mancante avrebbe impedito la partenza. Che `sconto` non esista dipende invece da ciò che è accaduto prima, perciò lo si scopre durante l’esecuzione.
:::
:::cpp java assembly arm
Il compilatore ha già letto tutto il testo quando il programma parte. Nel codice seguente l’ultima riga contiene un nome sbagliato: il programma non viene prodotto, quindi nemmeno le righe corrette vengono eseguite.
:::
:::cpp
```esempio errore="sconto"
#include <iostream>

int main() {
    int prezzo = 12;
    int quantita = 3;
    std::cout << "Totale: " << prezzo * quantita << "\n";
    std::cout << "Sconto: " << sconto << "\n";
    return 0;
}
```
:::
:::java
```esempio errore="sconto"
public class Main {
    public static void main(String[] args) {
        int prezzo = 12;
        int quantita = 3;
        System.out.println("Totale: " + prezzo * quantita);
        System.out.println("Sconto: " + sconto);
    }
}
```
:::
:::assembly
```esempio errore="sconto"
section .text
global _start

_start:
    mov rax, 12         ; prezzo
    imul rax, 3         ; quantità
    sub rax, [sconto]

    mov rax, 60
    mov rdi, 0
    syscall
```
:::
:::arm
```esempio errore="sconto"
.text
.global _start

_start:
    mov x0, #12         // prezzo
    mov x1, #3          // quantità
    mul x0, x0, x1
    ldr x2, =sconto
    ldr x2, [x2]
    sub x0, x0, x2

    mov x0, #0
    mov x8, #93
    svc #0
```
:::

## Dai pezzi al programma

Un programma usa parti scritte da altri: `print`, la radice quadrata, la lettura di un file. Queste parti si trovano nelle librerie, spesso già tradotte.

:::cpp
In C++ un ultimo passaggio, il collegamento, unisce il codice del programma con quello delle librerie e sostituisce ogni nome di funzione con un indirizzo. Un errore come «undefined symbol» nasce qui: il testo è corretto, però nessun pezzo contiene la funzione richiesta.
:::
:::java
La macchina virtuale carica una classe la prima volta che il programma la usa e sostituisce allora i nomi con gli indirizzi. Se il file della classe manca, l’errore `NoClassDefFoundError` nasce in questo momento, a programma già avviato.
:::
:::python
Python carica un modulo quando incontra `import`: ne esegue il codice una volta e conserva il risultato. Molti moduli per il calcolo, come NumPy, contengono codice macchina prodotto da un compilatore, e questo spiega la loro velocità.
:::
:::r
R carica un pacchetto quando incontra `library`. Molte funzioni di base, come `sum` e `mean`, contengono codice macchina prodotto da un compilatore C o Fortran, e questo spiega la loro velocità.
:::
:::assembly arm
Quando un programma è diviso in più file, un ultimo passaggio, il collegamento, unisce i pezzi e scrive gli indirizzi definitivi. Il risultato è il file eseguibile, che il sistema operativo copia nella RAM.
:::

## Che cosa cambia per chi scrive

Una traduzione completa prima dell’esecuzione permette di trovare in anticipo molti errori e di produrre codice veloce. Un interprete permette di provare una riga e vederne subito l’effetto, e di usare lo stesso testo su computer diversi. Il significato del programma resta lo stesso; cambiano il momento in cui si scopre un errore e il tempo richiesto.
