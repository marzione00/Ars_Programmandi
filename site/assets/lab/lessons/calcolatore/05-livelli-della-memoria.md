---
titolo: I livelli della memoria
obiettivo: Capire perché due accessi identici alla memoria possono costare tempi molto diversi.
---
Il processore è molto più veloce della RAM: mentre arriva un solo valore potrebbe compiere centinaia di somme. Per ridurre l’attesa contiene memorie piccole e rapide, le cache, in cui restano copie dei dati usati di recente. Sono disposte a livelli: quelle vicine sono veloci e piccole, quelle lontane più lente e più grandi. Di solito L1 e L2 appartengono a un solo nucleo del processore, L3 è condivisa fra tutti.

I tempi seguenti sono indicativi; l’ultima colonna li ingrandisce, come se un ciclo di clock durasse un secondo.

| Dove si trova il dato | Quanto spazio | Tempo reale | In proporzione |
|---|---|---|---|
| Registro | poche centinaia di byte | meno di un nanosecondo | un secondo |
| L1 | decine di migliaia di byte | un nanosecondo | quattro secondi |
| L2 | uno o due milioni di byte | cinque nanosecondi | quattordici secondi |
| L3 | decine di milioni di byte | quindici nanosecondi | cinquanta secondi |
| RAM | miliardi di byte | settanta nanosecondi | più di tre minuti |
| Disco a stato solido | migliaia di miliardi di byte | cento microsecondi | tre giorni e mezzo |
| Un sito lontano | non si applica | cinquanta millisecondi | quasi cinque anni |

## Cercare un dato

Quando un’istruzione legge un indirizzo il processore guarda in L1, poi in L2, poi in L3; se il dato manca ovunque si rivolge alla RAM. Al ritorno ne lascia una copia in ogni livello attraversato. La copia riguarda un blocco intero di 64 byte, perciò chi usa dati vicini fra loro trova già pronti quelli che seguono.

La vista **Cache** segue ogni accesso del programma. Il blocco richiesto scende lungo i livelli finché viene trovato, poi risale; il riquadro in basso mostra quali dei suoi 64 byte servono all’istruzione.

:::python
```esempio vista=cache
# Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

# Tre misure in una lista.
misure = [21.5, 23.9, 22.4]
# Il totale parte da zero.
totale = 0
# Prende una misura alla volta.
for m in misure:
    # La aggiunge al totale.
    totale = totale + m
# Scrive il risultato.
print(totale)
```
```uscita
67.8
```

Una lista di Python contiene riferimenti, otto byte ciascuno, uno accanto all’altro. Il numero è un oggetto a parte: per ogni elemento servono quindi due letture, una nella lista e una dove si trova il valore. Anche ogni nome si cerca in memoria, e questo spiega quanti accessi richieda una somma.
:::
:::cpp
```esempio vista=cache
// Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Tre numeri con la virgola, uno accanto all’altro in memoria.
    double misure[3] = {21.5, 23.9, 22.4};
    // Il totale parte da zero.
    double totale = 0;
    // L’indice va da 0 a 2.
    for (int i = 0; i < 3; i++) {
        // Legge la misura e la aggiunge.
        totale = totale + misure[i];
    }
    // Scrive il risultato.
    std::cout << totale << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
67.8
```

I tre valori occupano 24 byte uno accanto all’altro. Il primo accesso porta nella cache il blocco che li contiene, i seguenti li trovano in L1. Variabili come `totale` e `i` vengono usate a ogni giro e restano sempre nella cache: un compilatore che ottimizza le terrebbe addirittura nei registri.
:::
:::java
```esempio vista=cache
// Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Tre numeri con la virgola in un array.
        double[] misure = {21.5, 23.9, 22.4};
        // Il totale parte da zero.
        double totale = 0;
        // L’indice va da 0 alla fine dell’array.
        for (int i = 0; i < misure.length; i++) {
            // Legge la misura e la aggiunge.
            totale = totale + misure[i];
        }
        // Scrive il risultato.
        System.out.println(totale);
    }
}
```
```uscita
67.8
```

Un array di `double` conserva i numeri uno accanto all’altro, dopo un’intestazione con il tipo e la lunghezza. Il primo accesso porta nella cache il blocco che li contiene, i seguenti li trovano in L1. Una `List<Double>` contiene invece riferimenti: per ogni elemento servono due letture, una nella lista e una dove si trova il valore.
:::
:::r
```esempio vista=cache
# Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

# Tre misure in un vettore: in memoria stanno una accanto all’altra.
misure <- c(21.5, 23.9, 22.4)
# Il totale parte da zero.
totale <- 0
# Prende una misura alla volta.
for (m in misure) {
  # La aggiunge al totale.
  totale <- totale + m
}
# Scrive il risultato.
print(totale)
# sum() fa lo stesso lavoro in una sola operazione.
print(sum(misure))
```
```uscita
[1] 67.8
[1] 67.8
```

Un vettore di R conserva i numeri uno accanto all’altro, otto byte ciascuno, quindi scorrerlo sfrutta bene la cache. Il ciclo richiede anche, a ogni giro, la ricerca dei nomi `totale` e `m`; `sum` percorre il vettore una volta sola con codice già tradotto.
:::
:::assembly
```esempio vista=cache
; Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; Tre misure di otto byte, in decimi di grado.
    misure dq 215, 239, 224

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il totale.
    mov rbx, 0
    ; La posizione della misura.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Legge dalla memoria e aggiunge.
    add rbx, [misure + rcx*8]
    ; Passa alla seguente.
    inc rcx
    ; Confronta la posizione con 3.
    cmp rcx, 3
    ; Se è minore ripete.
    jl giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 678
```

L1 è divisa in due parti, una per i dati e una per le istruzioni, così il processore può leggere entrambe nello stesso momento. Anche il programma, infatti, sta in memoria: la prima istruzione arriva dalla RAM, le seguenti si trovano nello stesso blocco. A ogni giro del ciclo le istruzioni sono già in L1.
:::
:::arm
```esempio vista=cache
// Somma tre misure vicine in memoria: la prima lettura porta in cache anche le altre.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Tre misure di otto byte, in decimi di grado.
misure: .quad 215, 239, 224

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della prima.
    ldr x1, =misure
    // Il totale.
    mov x19, #0
    // Quante ne restano.
    mov x2, #3
// L’inizio del ciclo.
giro:
    // Legge una misura e avanza di 8 byte.
    ldr x3, [x1], #8
    // La aggiunge al totale.
    add x19, x19, x3
    // Una in meno.
    subs x2, x2, #1
    // Ripete finché ne restano.
    b.ne giro

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 678
```

L1 è divisa in due parti, una per i dati e una per le istruzioni, così il processore può leggere entrambe nello stesso momento. Anche il programma, infatti, sta in memoria: la prima istruzione arriva dalla RAM, le seguenti si trovano nello stesso blocco. Con istruzioni di 4 byte ogni blocco di 64 ne contiene sedici.
:::

## Quando lo spazio finisce

Una cache piena deve liberare un posto prima di accogliere un blocco nuovo. Esce di solito quello usato meno di recente, nell’ipotesi che servirà di meno. Se era stato modificato torna prima al livello inferiore: una scrittura raggiunge quindi la RAM molto dopo l’istruzione che l’ha compiuta. Nella vista i blocchi modificati hanno un colore più rosso.

Un programma lavora bene con la cache quando torna spesso sugli stessi dati, o quando usa dati vicini fra loro. Si parla di località nel tempo e nello spazio.

:::cpp java
## Righe e colonne

Il programma seguente somma una tabella percorrendola per righe.
:::
:::cpp
```esempio vista=cache
// Percorre una tabella una riga alla volta, nell’ordine in cui sta in memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Una tabella di 20 righe e 20 colonne; dichiarata fuori da main, parte con tutti zeri.
int tabella[20][20];

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La somma parte da zero.
    int somma = 0;
    // Il ciclo esterno sceglie la riga.
    for (int riga = 0; riga < 20; riga++)
        // Quello interno scorre le colonne, che sono vicine in memoria.
        for (int colonna = 0; colonna < 20; colonna++)
            // Legge una casella: quasi sempre è già in cache.
            somma += tabella[riga][colonna];
    // Scrive il risultato.
    std::cout << somma << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
0
```
:::
:::java
```esempio vista=cache
// Percorre una tabella una riga alla volta, nell’ordine in cui sta in memoria.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una tabella di 20 righe e 20 colonne, piena di zeri.
        int[][] tabella = new int[20][20];
        // La somma parte da zero.
        int somma = 0;
        // Il ciclo esterno sceglie la riga.
        for (int riga = 0; riga < 20; riga++)
            // Quello interno scorre le colonne, che sono vicine in memoria.
            for (int colonna = 0; colonna < 20; colonna++)
                // Legge una casella: quasi sempre è già in cache.
                somma += tabella[riga][colonna];
        // Scrive il risultato.
        System.out.println(somma);
    }
}
```
```uscita
0
```
:::
:::cpp java
Con **Esegui** la vista mostra il conto finale: per righe gli elementi consecutivi sono vicini in memoria e quasi tutti gli accessi vengono soddisfatti da L1. Scambiando `riga` e `colonna` fra le parentesi quadre ogni accesso cade in un blocco diverso dal precedente e una parte dei dati va cercata in L2. Le operazioni restano uguali e il tempo aumenta. Con tabelle di milioni di elementi la differenza si misura con un cronometro.
:::
:::assembly
## Righe e colonne

Il programma somma una tabella di 32 righe e 32 colonne percorrendola per righe.

```esempio vista=cache
; Percorre una tabella una riga alla volta, nell’ordine in cui sta in memoria.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
    ; Una tabella di 32 righe e 32 colonne, otto byte per casella.
    tabella resq 32 * 32

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La somma.
    mov rbx, 0
    ; Il primo indice, la riga.
    mov rsi, 0
; Il ciclo esterno.
prima:
    ; Il secondo indice, la colonna.
    mov rdi, 0
; Il ciclo interno.
seconda:
    ; Copia il numero della riga…
    mov rax, rsi
    ; … e lo moltiplica per 32 spostando i bit.
    shl rax, 5
    ; Aggiunge la colonna: ecco la posizione della casella.
    add rax, rdi
    ; Legge la casella e la aggiunge alla somma.
    add rbx, [tabella + rax*8]
    ; Passa alla colonna seguente, vicina in memoria.
    inc rdi
    ; Confronta con 32.
    cmp rdi, 32
    ; Se restano colonne ripete.
    jl seconda
    ; Passa alla riga seguente.
    inc rsi
    ; Confronta con 32.
    cmp rsi, 32
    ; Se restano righe ripete.
    jl prima

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0
```

Ogni blocco di 64 byte contiene otto valori consecutivi: su otto letture della tabella una arriva dalla RAM e sette si trovano in L1. Scambiando `rsi` e `rdi` nelle due righe che calcolano l’indirizzo, `mov rax, rsi` e `add rax, rdi`, la tabella viene percorsa per colonne. Ogni accesso cade a 256 byte dal precedente, L1 non basta più e i dati vanno cercati in L2. Le operazioni restano uguali e il tempo aumenta.
:::
:::arm
## Righe e colonne

Il programma somma una tabella di 32 righe e 32 colonne percorrendola per righe.

```esempio vista=cache
// Percorre una tabella una riga alla volta, nell’ordine in cui sta in memoria.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Una tabella di 32 righe e 32 colonne, otto byte per casella.
tabella: .zero 32 * 32 * 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della prima casella.
    ldr x9, =tabella
    // La somma.
    mov x19, #0
    // Il primo indice, la riga.
    mov x1, #0
// Il ciclo esterno.
prima:
    // Il secondo indice, la colonna.
    mov x2, #0
// Il ciclo interno.
seconda:
    // La posizione della casella: riga per 32, più la colonna.
    add x3, x2, x1, lsl #5
    // Legge la casella.
    ldr x4, [x9, x3, lsl #3]
    // La aggiunge alla somma.
    add x19, x19, x4
    // Passa alla colonna seguente, vicina in memoria.
    add x2, x2, #1
    // Confronta con 32.
    cmp x2, #32
    // Se restano colonne ripete.
    b.lt seconda
    // Passa alla riga seguente.
    add x1, x1, #1
    // Confronta con 32.
    cmp x1, #32
    // Se restano righe ripete.
    b.lt prima

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0
```

Ogni blocco di 64 byte contiene otto valori consecutivi: su otto letture della tabella una arriva dalla RAM e sette si trovano in L1. Scambiando `x1` e `x2` nella riga che calcola la posizione, `add x3, x1, x2, lsl #5`, la tabella viene percorsa per colonne. Ogni accesso cade a 256 byte dal precedente, L1 non basta più e i dati vanno cercati in L2. Le operazioni restano uguali e il tempo aumenta.
:::
:::r
Una matrice di R è conservata per colonne: percorrerla per colonne costa meno che per righe, perché gli elementi vicini nella colonna sono vicini anche in memoria.
:::
:::python
Un array di NumPy conserva i numeri uno accanto all’altro, senza un oggetto per ciascuno. È una delle ragioni per cui, con molti dati, i suoi calcoli sono decine di volte più veloci di un ciclo su una lista.
:::
