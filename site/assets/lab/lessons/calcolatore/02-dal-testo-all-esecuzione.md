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
# Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

# Tre misure in una lista.
misure = [12, 15, 18]
# La somma parte da zero.
somma = 0
# Prende una misura alla volta.
for m in misure:
    # La aggiunge alla somma.
    somma = somma + m
# Divide per il numero delle misure e scrive.
print(somma / len(misure))
```
```uscita
15.0
```

Per `somma = somma + m` l’interprete esegue quattro istruzioni: mette in cima a una pila il valore di `somma`, poi quello di `m`, li somma, lega il risultato al nome. Una quinta torna all’inizio del ciclo. Ciascuna di queste istruzioni è realizzata da una parte dell’interprete, che a sua volta è codice macchina: una somma in Python costa quindi decine di istruzioni del processore.
:::
:::cpp
```esempio vista=istruzioni
// Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre misure una accanto all’altra in memoria.
    int misure[3] = {12, 15, 18};
    // La somma parte da zero.
    int somma = 0;
    // L’indice va da 0 a 2.
    for (int i = 0; i < 3; i++) {
        // Aggiunge la misura alla somma.
        somma = somma + misure[i];
    }
    // Divide per tre e scrive.
    std::cout << somma / 3 << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Tre misure in un array.
        int[] misure = {12, 15, 18};
        // La somma parte da zero.
        int somma = 0;
        // Prende una misura alla volta.
        for (int m : misure) {
            // La aggiunge alla somma.
            somma = somma + m;
        }
        // Divide per il numero delle misure e scrive.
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
# Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

# Tre misure in un vettore.
misure <- c(12, 15, 18)
# La somma parte da zero.
somma <- 0
# Prende una misura alla volta.
for (m in misure) {
  # La aggiunge alla somma.
  somma <- somma + m
}
# Divide per il numero delle misure e scrive.
print(somma / length(misure))
```
```uscita
[1] 15
```

Per `somma <- somma + m` il bytecode cerca i due nomi, `GETVAR`, somma i due vettori, `ADD`, e lega il risultato al nome, `SETVAR`. Anche un numero singolo è un vettore, di lunghezza uno: `ADD` controlla quindi lunghezza e tipo prima di sommare. Una riga isolata, fuori da cicli e funzioni ripetute, viene eseguita percorrendo la sua struttura, senza produrre bytecode.
:::
:::assembly
```esempio vista=istruzioni
; Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; Tre misure di otto byte ciascuna.
    misure dq 12, 15, 18

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La somma parte da zero.
    mov rax, 0
    ; L’indice parte da zero.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Legge la misura: l’indirizzo è l’inizio più indice per 8.
    add rax, [misure + rcx*8]
    ; Passa alla seguente.
    inc rcx
    ; Confronta l’indice con 3.
    cmp rcx, 3
    ; Se è minore ripete.
    jl giro
    ; Prepara rdx con il segno di rax, come richiede la divisione.
    cqo
    ; Il divisore.
    mov rbx, 3
    ; Divide: in rax resta la media.
    idiv rbx
    ; La copia, perché rax servirà per terminare.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 15
```

L’istruzione `inc rcx` diventa tre byte, `48 FF C1`: il primo annuncia operandi a 64 bit, il secondo è il codice dell’operazione, il terzo indica il registro. L’istruzione `add` è più lunga perché contiene anche l’indirizzo di `misure`. Il salto `jl giro` contiene una distanza: quanti byte sommare a `rip` per tornare indietro.
:::
:::arm
```esempio vista=istruzioni
// Calcola la media di tre misure: serve a vedere in quali istruzioni viene tradotta ogni riga.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Tre misure di otto byte ciascuna.
misure: .quad 12, 15, 18

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della prima.
    ldr x1, =misure
    // La somma parte da zero.
    mov x0, #0
    // Quante misure restano.
    mov x2, #3
// L’inizio del ciclo.
giro:
    // Legge una misura e avanza di 8 byte.
    ldr x3, [x1], #8
    // La aggiunge alla somma.
    add x0, x0, x3
    // Una misura in meno.
    subs x2, x2, #1
    // Ripete finché ne restano.
    b.ne giro
    // Il divisore.
    mov x2, #3
    // Divide: ecco la media.
    sdiv x19, x0, x2

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
# Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

# Il prezzo di un pezzo.
prezzo = 12
# Quanti pezzi.
quantita = 3
# Calcola il totale.
totale = prezzo * quantita
# Lo scrive: fin qui tutto funziona.
print("Totale:", totale)
# sconto non ha mai ricevuto un valore: l’interprete se ne accorge soltanto adesso.
print("Sconto:", sconto)
```

Prima di cominciare l’interprete ha controllato la forma del testo e l’ha tradotto in bytecode: una parentesi mancante avrebbe impedito la partenza. Che `sconto` non esista dipende invece da ciò che è accaduto prima, perciò lo si scopre durante l’esecuzione.
:::
:::r
```esempio vista=istruzioni errore="sconto"
# Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

# Il prezzo di un pezzo.
prezzo <- 12
# Quanti pezzi.
quantita <- 3
# Calcola il totale.
totale <- prezzo * quantita
# Lo scrive: fin qui tutto funziona.
print(totale)
# sconto non ha mai ricevuto un valore: l’interprete se ne accorge soltanto adesso.
print(sconto)
```

Prima di cominciare l’interprete ha controllato la forma del testo: una parentesi mancante avrebbe impedito la partenza. Che `sconto` non esista dipende invece da ciò che è accaduto prima, perciò lo si scopre durante l’esecuzione.
:::
:::cpp java assembly arm
Il compilatore ha già letto tutto il testo quando il programma parte. Nel codice seguente l’ultima riga contiene un nome sbagliato: il programma non viene prodotto, quindi nemmeno le righe corrette vengono eseguite.
:::
:::cpp
```esempio errore="sconto"
// Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il prezzo di un pezzo.
    int prezzo = 12;
    // Quanti pezzi.
    int quantita = 3;
    // Questa riga è corretta, ma non viene eseguita: il programma non nasce.
    std::cout << "Totale: " << prezzo * quantita << "\n";
    // sconto non è stato dichiarato: il compilatore lo scopre prima della partenza.
    std::cout << "Sconto: " << sconto << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
:::
:::java
```esempio errore="sconto"
// Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il prezzo di un pezzo.
        int prezzo = 12;
        // Quanti pezzi.
        int quantita = 3;
        // Questa riga è corretta, ma non viene eseguita: il programma non nasce.
        System.out.println("Totale: " + prezzo * quantita);
        // sconto non è stato dichiarato: il compilatore lo scopre prima della partenza.
        System.out.println("Sconto: " + sconto);
    }
}
```
:::
:::assembly
```esempio errore="sconto"
; Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il prezzo di un pezzo.
    mov rax, 12
    ; Moltiplica per il numero dei pezzi.
    imul rax, 3
    ; sconto non è stato definito: l’assemblatore lo scopre prima della partenza.
    sub rax, [sconto]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
:::
:::arm
```esempio errore="sconto"
// Contiene un errore nell’ultima riga: un nome che non esiste. Mostra quando viene scoperto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il prezzo di un pezzo.
    mov x0, #12
    // Quanti pezzi.
    mov x1, #3
    // Calcola il totale.
    mul x0, x0, x1
    // sconto non è stato definito: l’assemblatore lo scopre prima della partenza.
    ldr x2, =sconto
    // Queste righe sono corrette, ma il programma non nasce.
    ldr x2, [x2]
    // Toglierebbe lo sconto dal totale.
    sub x0, x0, x2

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
