---
titolo: Il costo di un programma
obiettivo: Contare le operazioni e riconoscere le righe che pesano di più.
---
Due programmi corretti possono dare lo stesso risultato in un millesimo di secondo e in un’ora. Il tempo dipende da tre fattori: quante operazioni si compiono, quanto costa ciascuna, quanto spesso il processore aspetta i dati.

## Contare le operazioni

Il primo fattore pesa più degli altri quando i dati crescono. Per cercare un doppione in una sequenza si può confrontare ogni elemento con tutti i precedenti: con 10 elementi servono 45 confronti, con 1000 quasi mezzo milione. Raddoppiando i dati il lavoro quadruplica.

:::python
```esempio vista=lavoro
# Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

# I codici da controllare: il 3 compare due volte.
codici = [7, 3, 9, 4, 3]
# None significa che per ora non c’è alcun doppione.
doppione = None
# Sceglie un codice.
for i in range(len(codici)):
    # Prende uno per uno i precedenti.
    for j in range(i):
        # Li confronta.
        if codici[i] == codici[j]:
            # Uguali: lo ricorda.
            doppione = codici[i]
# Scrive il doppione.
print(doppione)
```
```uscita
3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. Con un insieme basta un solo passaggio, perché `in` trova un valore calcolandone la posizione.

```esempio vista=lavoro
# Cerca lo stesso doppione ricordando i codici già visti: basta percorrere l’elenco una volta.

# Gli stessi codici.
codici = [7, 3, 9, 4, 3]
# Un insieme vuoto: dice subito se contiene un valore.
visti = set()
# Per ora nessun doppione.
doppione = None
# Prende un codice alla volta.
for c in codici:
    # È già stato visto?
    if c in visti:
        # Allora è un doppione.
        doppione = c
    # Lo aggiunge ai codici visti.
    visti.add(c)
# Scrive il doppione.
print(doppione)
```
```uscita
3
```
:::
:::cpp
```esempio vista=lavoro
// Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I codici da controllare: il 3 compare due volte.
    int codici[5] = {7, 3, 9, 4, 3};
    // −1 significa che per ora non c’è alcun doppione.
    int doppione = -1;
    // Sceglie un codice.
    for (int i = 0; i < 5; i++) {
        // Prende uno per uno i precedenti.
        for (int j = 0; j < i; j++) {
            // Li confronta.
            if (codici[i] == codici[j]) {
                // Uguali: lo ricorda.
                doppione = codici[i];
            }
        }
    }
    // Scrive il doppione.
    std::cout << doppione << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. Con un contenitore come `std::unordered_set` basta un solo passaggio, perché trova un valore calcolandone la posizione.
:::
:::java
```esempio vista=lavoro
// Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I codici da controllare: il 3 compare due volte.
        int[] codici = {7, 3, 9, 4, 3};
        // −1 significa che per ora non c’è alcun doppione.
        int doppione = -1;
        // Sceglie un codice.
        for (int i = 0; i < codici.length; i++) {
            // Prende uno per uno i precedenti.
            for (int j = 0; j < i; j++) {
                // Li confronta.
                if (codici[i] == codici[j]) {
                    // Uguali: lo ricorda.
                    doppione = codici[i];
                }
            }
        }
        // Scrive il doppione.
        System.out.println(doppione);
    }
}
```
```uscita
3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. Con un `HashSet` basta un solo passaggio, perché trova un valore calcolandone la posizione.
:::
:::r
```esempio vista=lavoro
# Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

# I codici da controllare: il 3 compare due volte.
codici <- c(7, 3, 9, 4, 3)
# NA significa che per ora non c’è alcun doppione.
doppione <- NA
# Sceglie un codice, a partire dal secondo.
for (i in 2:length(codici)) {
  # Prende uno per uno i precedenti.
  for (j in 1:(i - 1)) {
    # Li confronta.
    if (codici[i] == codici[j]) {
      # Uguali: lo ricorda.
      doppione <- codici[i]
    }
  }
}
# Scrive il doppione.
print(doppione)
```
```uscita
[1] 3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. La funzione `duplicated` compie un solo passaggio, perché ricorda i valori già visti e ne calcola la posizione.
:::
:::assembly
```esempio vista=lavoro
; Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; I codici da controllare: il 3 compare due volte.
    codici dq 7, 3, 9, 4, 3
    ; Quanti sono.
    quanti equ ($ - codici) / 8

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; −1 significa che per ora non c’è alcun doppione.
    mov rbx, -1
    ; Il primo indice parte dal secondo codice.
    mov rcx, 1
; Il ciclo esterno sceglie un codice.
esterno:
    ; Il secondo indice riparte da zero.
    mov rdx, 0
; Il ciclo interno percorre i precedenti.
interno:
    ; Legge il codice scelto.
    mov rax, [codici + rcx*8]
    ; Lo confronta con uno dei precedenti.
    cmp rax, [codici + rdx*8]
    ; cmove lo ricorda soltanto se sono uguali.
    cmove rbx, rax
    ; Passa al precedente successivo.
    inc rdx
    ; È arrivato al codice scelto?
    cmp rdx, rcx
    ; Se non lo è ripete.
    jl interno
    ; Passa a un altro codice.
    inc rcx
    ; Sono finiti?
    cmp rcx, quanti
    ; Se ne restano ripete.
    jl esterno

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: quelle del ciclo interno sono le più frequenti. Il ciclo interno compie dieci giri: un’istruzione tolta da lì ne risparmia dieci, e con più dati molte di più.
:::
:::arm
```esempio vista=lavoro
// Cerca un codice ripetuto confrontando ogni elemento con tutti i precedenti.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// I codici da controllare: il 3 compare due volte.
codici: .quad 7, 3, 9, 4, 3
        // Quanti sono.
        quanti = (. - codici) / 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo.
    ldr x9, =codici
    // Il loro numero.
    mov x10, #quanti
    // −1 significa che per ora non c’è alcun doppione.
    mov x19, #-1
    // Il primo indice parte dal secondo codice.
    mov x1, #1
// Il ciclo esterno sceglie un codice.
esterno:
    // Lo legge.
    ldr x3, [x9, x1, lsl #3]
    // Il secondo indice riparte da zero.
    mov x2, #0
// Il ciclo interno percorre i precedenti.
interno:
    // Legge uno dei precedenti.
    ldr x4, [x9, x2, lsl #3]
    // Lo confronta con il codice scelto.
    cmp x3, x4
    // csel lo ricorda soltanto se sono uguali.
    csel x19, x3, x19, eq
    // Passa al precedente successivo.
    add x2, x2, #1
    // È arrivato al codice scelto?
    cmp x2, x1
    // Se non lo è ripete.
    b.lt interno
    // Passa a un altro codice.
    add x1, x1, #1
    // Sono finiti?
    cmp x1, x10
    // Se ne restano ripete.
    b.lt esterno

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: quelle del ciclo interno sono le più frequenti. Il ciclo interno compie dieci giri: un’istruzione tolta da lì ne risparmia dieci, e con più dati molte di più. Per questo `codici[i]` viene letto una volta sola, nel ciclo esterno.
:::

## Il peso di ciascuna operazione

Le operazioni non costano tutte allo stesso modo. Una somma richiede un ciclo di clock, una divisione da dieci a qualche decina, una lettura dalla RAM circa duecento, una chiamata al sistema operativo centinaia o migliaia. Per questo due programmi che compiono lo stesso numero di operazioni possono avere tempi diversi: conta anche quante volte i dati si trovano già nella cache, come mostra la lezione sui livelli della memoria.

:::python r
## Un’operazione per molti elementi

Un ciclo scritto nel linguaggio paga, a ogni giro, il lavoro dell’interprete. Un’operazione su un intero vettore lo paga una volta sola: il ciclo esiste ancora, però lo esegue codice macchina già pronto.
:::
:::python
```esempio vista=istruzioni
# Sottrae la media da tre misure senza alcun ciclo nel programma.

# Rende disponibile NumPy.
import numpy as np

# Tre misure in un vettore.
misure = np.array([12.0, 15.0, 18.0])
# Una sola istruzione per tutto il vettore: il ciclo è dentro NumPy, già tradotto in istruzioni del processore.
scarti = misure - misure.mean()
# Scrive gli scarti.
print(scarti)
```
```uscita
[-3.  0.  3.]
```

La vista **Istruzioni** mostra che la riga degli scarti richiede poche istruzioni dell’interprete, le stesse per tre misure o per tre milioni.
:::
:::r
```esempio vista=istruzioni
# Sottrae la media da tre misure senza alcun ciclo nel programma.

# Tre misure in un vettore.
misure <- c(12, 15, 18)
# Una sola istruzione per tutto il vettore: il ciclo è dentro R.
scarti <- misure - mean(misure)
# Scrive gli scarti.
print(scarti)
```
```uscita
[1] -3  0  3
```

La vista **Istruzioni** mostra che la riga degli scarti richiede poche istruzioni dell’interprete, le stesse per tre misure o per tre milioni.
:::

## Prima misurare, poi modificare

In un programma lungo quasi tutto il tempo si concentra in poche righe. Conviene cominciare da un programma chiaro, misurare quali righe costano di più e lavorare soltanto su quelle. Tre domande aiutano: si può ripetere meno volte? si può usare un’operazione già pronta? i dati che servono insieme sono vicini in memoria?
