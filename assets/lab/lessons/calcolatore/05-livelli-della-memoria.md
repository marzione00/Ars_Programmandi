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
misure = [21.5, 23.9, 22.4]
totale = 0
for m in misure:
    totale = totale + m
print(totale)
```
```uscita
67.8
```

Una lista di Python contiene riferimenti, otto byte ciascuno, uno accanto all’altro. Il numero è un oggetto a parte: per ogni elemento servono quindi due letture, una nella lista e una dove si trova il valore. Anche ogni nome si cerca in memoria, e questo spiega quanti accessi richieda una somma.
:::
:::cpp
```esempio vista=cache
#include <iostream>

int main() {
    double misure[3] = {21.5, 23.9, 22.4};
    double totale = 0;
    for (int i = 0; i < 3; i++) {
        totale = totale + misure[i];
    }
    std::cout << totale << "\n";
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
public class Main {
    public static void main(String[] args) {
        double[] misure = {21.5, 23.9, 22.4};
        double totale = 0;
        for (int i = 0; i < misure.length; i++) {
            totale = totale + misure[i];
        }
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
misure <- c(21.5, 23.9, 22.4)
totale <- 0
for (m in misure) {
  totale <- totale + m
}
print(totale)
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
section .data
    misure dq 215, 239, 224

section .text
global _start

_start:
    mov rbx, 0                  ; totale
    mov rcx, 0                  ; posizione
giro:
    add rbx, [misure + rcx*8]
    inc rcx
    cmp rcx, 3
    jl giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 678
```

L1 è divisa in due parti, una per i dati e una per le istruzioni, così il processore può leggere entrambe nello stesso momento. Anche il programma, infatti, sta in memoria: la prima istruzione arriva dalla RAM, le seguenti si trovano nello stesso blocco. A ogni giro del ciclo le istruzioni sono già in L1.
:::
:::arm
```esempio vista=cache
.data
misure: .quad 215, 239, 224

.text
.global _start

_start:
    ldr x1, =misure
    mov x19, #0                 // totale
    mov x2, #3                  // quante ne restano
giro:
    ldr x3, [x1], #8
    add x19, x19, x3
    subs x2, x2, #1
    b.ne giro

    mov x0, #0
    mov x8, #93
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
#include <iostream>

int tabella[20][20];

int main() {
    int somma = 0;
    for (int riga = 0; riga < 20; riga++)
        for (int colonna = 0; colonna < 20; colonna++)
            somma += tabella[riga][colonna];
    std::cout << somma << "\n";
    return 0;
}
```
```uscita
0
```
:::
:::java
```esempio vista=cache
public class Main {
    public static void main(String[] args) {
        int[][] tabella = new int[20][20];
        int somma = 0;
        for (int riga = 0; riga < 20; riga++)
            for (int colonna = 0; colonna < 20; colonna++)
                somma += tabella[riga][colonna];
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
section .bss
    tabella resq 32 * 32

section .text
global _start

_start:
    mov rbx, 0                  ; somma
    mov rsi, 0                  ; primo indice
prima:
    mov rdi, 0                  ; secondo indice
seconda:
    mov rax, rsi
    shl rax, 5                  ; primo indice per 32
    add rax, rdi
    add rbx, [tabella + rax*8]
    inc rdi
    cmp rdi, 32
    jl seconda
    inc rsi
    cmp rsi, 32
    jl prima

    mov rax, 60
    mov rdi, 0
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
.bss
tabella: .zero 32 * 32 * 8

.text
.global _start

_start:
    ldr x9, =tabella
    mov x19, #0                 // somma
    mov x1, #0                  // primo indice
prima:
    mov x2, #0                  // secondo indice
seconda:
    add x3, x2, x1, lsl #5      // primo indice per 32, più il secondo
    ldr x4, [x9, x3, lsl #3]
    add x19, x19, x4
    add x2, x2, #1
    cmp x2, #32
    b.lt seconda
    add x1, x1, #1
    cmp x1, #32
    b.lt prima

    mov x0, #0
    mov x8, #93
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
