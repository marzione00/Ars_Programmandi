---
titolo: Dischi e file system
obiettivo: Seguire un file dal nome ai blocchi del disco.
---
La RAM perde il contenuto quando manca la corrente. I dati da conservare stanno su un disco, che oggi è quasi sempre fatto di memoria flash. Un disco si legge e si scrive a blocchi, tipicamente di 4096 byte: per cambiare un carattere si legge il blocco che lo contiene, lo si modifica in RAM e lo si riscrive per intero.

| Dove si trova il dato | Tempo per raggiungerlo |
|---|---|
| cache L1 | circa un miliardesimo di secondo |
| RAM | circa cento miliardesimi |
| disco a memoria flash | da venti a cento milionesimi |
| disco magnetico | circa dieci millesimi |

Fra la prima e l’ultima riga c’è un fattore di dieci milioni.

## Un nome, un numero, tanti blocchi

Il file system trasforma una distesa di blocchi numerati in cartelle e file. Per ogni file conserva una scheda, che nei sistemi derivati da Unix si chiama inode: dimensione, proprietario, permessi, date, e l’elenco dei blocchi in cui si trova il contenuto. Il nome non fa parte della scheda. Una cartella è a sua volta un file, che associa nomi a numeri di inode: per questo un file può avere più nomi, e rinominarlo non sposta nemmeno un byte del contenuto.

Il programma cerca il byte 9000 di un file i cui blocchi stanno in punti lontani del disco.
:::r
```esempio vista="perche"
blocchi <- c(120, 121, 500, 87)              # dove si trova il contenuto del file
posizione <- 9000
indice <- posizione %/% 4096
distanza <- posizione %% 4096
c(blocco_del_file = indice, blocco_del_disco = blocchi[indice + 1], distanza = distanza)
```
```uscita
 blocco_del_file blocco_del_disco         distanza 
               2              500              808
```
:::
:::python
```esempio vista="perche"
blocchi = [120, 121, 500, 87]     # dove si trova il contenuto del file
posizione = 9000
indice, distanza = divmod(posizione, 4096)
print("blocco", indice, "del file, blocco", blocchi[indice], "del disco, distanza", distanza)
```
```uscita
blocco 2 del file, blocco 500 del disco, distanza 808
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <vector>

int main() {
    std::vector<int> blocchi{120, 121, 500, 87};   // dove si trova il contenuto del file
    int posizione = 9000;
    int indice = posizione / 4096, distanza = posizione % 4096;
    std::cout << "blocco " << indice << " del file, blocco " << blocchi[indice] << " del disco, distanza " << distanza << "\n";
}
```
```uscita
blocco 2 del file, blocco 500 del disco, distanza 808
```
:::
:::java
```esempio vista="perche"
public class Main {
    public static void main(String[] args) {
        int[] blocchi = {120, 121, 500, 87};      // dove si trova il contenuto del file
        int posizione = 9000;
        int indice = posizione / 4096, distanza = posizione % 4096;
        System.out.println("blocco " + indice + " del file, blocco " + blocchi[indice] + " del disco, distanza " + distanza);
    }
}
```
```uscita
blocco 2 del file, blocco 500 del disco, distanza 808
```
:::
:::assembly
```esempio vista="perche"
section .data
blocchi dq 120, 121, 500, 87    ; dove si trova il contenuto del file

section .text
global _start

_start:
    mov rax, 9000
    mov rbx, rax
    shr rbx, 12                 ; blocco del file: diviso 4096
    mov r12, [blocchi + rbx*8]  ; blocco del disco
    mov r13, rax
    and r13, 4095               ; distanza dentro il blocco

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 2
r12 = 500
r13 = 808
```
:::
:::arm
```esempio vista="perche"
.data
blocchi: .quad 120, 121, 500, 87    // dove si trova il contenuto del file

.text
.global _start

_start:
    mov x0, #9000
    lsr x19, x0, #12            // blocco del file: diviso 4096
    ldr x1, =blocchi
    ldr x20, [x1, x19, lsl #3]  // blocco del disco
    and x21, x0, #4095          // distanza dentro il blocco

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 2
x20 = 500
x21 = 808
```
:::
## La strada di una scrittura

Quando un programma scrive in un file, i caratteri si fermano prima nel buffer della libreria. Quando questo è pieno, o il file viene chiuso, passano al kernel, che li conserva in RAM e risponde subito. Al disco arrivano poco dopo, insieme ad altri. Ogni sosta riunisce molte piccole scritture in poche grandi e fa risparmiare tempo.

Il prezzo è un rischio: se la corrente manca nel momento sbagliato, ciò che era ancora in RAM va perduto. Un programma che non può permetterselo, come un database, chiede al kernel di aspettare che i dati siano davvero sul disco, con una chiamata che si chiama `fsync`.

## Restare interi

Aggiungere un blocco a un file richiede più scritture: il contenuto, la scheda, l’elenco dei blocchi liberi. Se il calcolatore si spegne a metà, le informazioni non concordano più. Molti file system annotano prima in un registro, il journal, ciò che stanno per fare: al riavvio rileggono il registro e completano o annullano l’operazione rimasta in sospeso.

Anche un programma può proteggersi. Per sostituire un file importante si scrive prima un file nuovo con un altro nome, poi lo si rinomina: il cambio di nome avviene tutto insieme, e in ogni momento esiste una versione completa.

## Cancellare

Cancellare un file toglie il nome dalla cartella e segna i blocchi come liberi. Il contenuto resta sul disco finché altri dati non lo sovrascrivono: per questo un file cancellato per errore a volte si recupera. Un disco a memoria flash viene avvisato dal sistema e svuota quei blocchi quando gli conviene, in un momento che nessuno conosce. Per questo un disco va cifrato prima di contenere dati riservati. Senza la chiave ciò che rimane è illeggibile.
