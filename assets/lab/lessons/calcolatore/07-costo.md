---
titolo: Il costo di un programma
obiettivo: Contare le operazioni e riconoscere le righe che pesano di più.
---
Due programmi corretti possono dare lo stesso risultato in un millesimo di secondo e in un’ora. Il tempo dipende da tre fattori: quante operazioni si compiono, quanto costa ciascuna, quanto spesso il processore aspetta i dati.

## Contare le operazioni

Il primo fattore pesa più degli altri quando i dati crescono. Per cercare un doppione in una sequenza si può confrontare ogni elemento con tutti i precedenti: con 10 elementi servono 45 confronti, con 1000 quasi mezzo milione. Raddoppiando i dati il lavoro quadruplica.

:::python
```esempio vista=lavoro
codici = [7, 3, 9, 4, 3]
doppione = None
for i in range(len(codici)):
    for j in range(i):
        if codici[i] == codici[j]:
            doppione = codici[i]
print(doppione)
```
```uscita
3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. Con un insieme basta un solo passaggio, perché `in` trova un valore calcolandone la posizione.

```esempio vista=lavoro
codici = [7, 3, 9, 4, 3]
visti = set()
doppione = None
for c in codici:
    if c in visti:
        doppione = c
    visti.add(c)
print(doppione)
```
```uscita
3
```
:::
:::cpp
```esempio vista=lavoro
#include <iostream>

int main() {
    int codici[5] = {7, 3, 9, 4, 3};
    int doppione = -1;
    for (int i = 0; i < 5; i++) {
        for (int j = 0; j < i; j++) {
            if (codici[i] == codici[j]) {
                doppione = codici[i];
            }
        }
    }
    std::cout << doppione << "\n";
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
public class Main {
    public static void main(String[] args) {
        int[] codici = {7, 3, 9, 4, 3};
        int doppione = -1;
        for (int i = 0; i < codici.length; i++) {
            for (int j = 0; j < i; j++) {
                if (codici[i] == codici[j]) {
                    doppione = codici[i];
                }
            }
        }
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
codici <- c(7, 3, 9, 4, 3)
doppione <- NA
for (i in 2:length(codici)) {
  for (j in 1:(i - 1)) {
    if (codici[i] == codici[j]) {
      doppione <- codici[i]
    }
  }
}
print(doppione)
```
```uscita
[1] 3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: in testa si trovano il ciclo interno e il suo confronto. La funzione `duplicated` compie un solo passaggio, perché ricorda i valori già visti e ne calcola la posizione.
:::
:::assembly
```esempio vista=lavoro
section .data
    codici dq 7, 3, 9, 4, 3
    quanti equ ($ - codici) / 8

section .text
global _start

_start:
    mov rbx, -1                 ; doppione
    mov rcx, 1                  ; i
esterno:
    mov rdx, 0                  ; j
interno:
    mov rax, [codici + rcx*8]
    cmp rax, [codici + rdx*8]
    cmove rbx, rax
    inc rdx
    cmp rdx, rcx
    jl interno
    inc rcx
    cmp rcx, quanti
    jl esterno

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 3
```

La vista **Lavoro** conta quante volte viene eseguita ogni riga: quelle del ciclo interno sono le più frequenti. Il ciclo interno compie dieci giri: un’istruzione tolta da lì ne risparmia dieci, e con più dati molte di più.
:::
:::arm
```esempio vista=lavoro
.data
codici: .quad 7, 3, 9, 4, 3
        quanti = (. - codici) / 8

.text
.global _start

_start:
    ldr x9, =codici
    mov x10, #quanti
    mov x19, #-1                    // doppione
    mov x1, #1                      // i
esterno:
    ldr x3, [x9, x1, lsl #3]
    mov x2, #0                      // j
interno:
    ldr x4, [x9, x2, lsl #3]
    cmp x3, x4
    csel x19, x3, x19, eq
    add x2, x2, #1
    cmp x2, x1
    b.lt interno
    add x1, x1, #1
    cmp x1, x10
    b.lt esterno

    mov x0, #0
    mov x8, #93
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
import numpy as np

misure = np.array([12.0, 15.0, 18.0])
scarti = misure - misure.mean()
print(scarti)
```
```uscita
[-3.  0.  3.]
```

La vista **Istruzioni** mostra che la riga degli scarti richiede poche istruzioni dell’interprete, le stesse per tre misure o per tre milioni.
:::
:::r
```esempio vista=istruzioni
misure <- c(12, 15, 18)
scarti <- misure - mean(misure)
print(scarti)
```
```uscita
[1] -3  0  3
```

La vista **Istruzioni** mostra che la riga degli scarti richiede poche istruzioni dell’interprete, le stesse per tre misure o per tre milioni.
:::

## Prima misurare, poi modificare

In un programma lungo quasi tutto il tempo si concentra in poche righe. Conviene cominciare da un programma chiaro, misurare quali righe costano di più e lavorare soltanto su quelle. Tre domande aiutano: si può ripetere meno volte? si può usare un’operazione già pronta? i dati che servono insieme sono vicini in memoria?
