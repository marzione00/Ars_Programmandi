---
titolo: Dentro la RAM
obiettivo: Seguire un indirizzo fino al banco, alla riga e alla colonna.
---
Un bit della RAM è un condensatore, cioè un piccolissimo serbatoio di carica, con un interruttore: carico vale 1, scarico vale 0. È una costruzione così semplice che in un chip ne stanno miliardi. Ha però due conseguenze: la carica si disperde da sola, e leggerla la consuma.

## Un indirizzo diviso in campi

Le celle sono disposte in tabelle, i banchi, fatte di righe e colonne. Il controllore di memoria divide l’indirizzo in gruppi di bit, e ciascun gruppo risponde a una domanda: quale canale, quale banco, quale riga, quale colonna. Nella disposizione usata dal laboratorio gli ultimi sei bit scelgono il byte dentro il blocco, i due che precedono il canale, poi sei la colonna, cinque il banco, sedici la riga.

Il programma divide così l’indirizzo `0x404A40`.
:::r
```esempio vista="ram"
indirizzo <- strtoi("404A40", 16)
canale  <- indirizzo %/% 2^6  %% 4
colonna <- indirizzo %/% 2^8  %% 64
banco   <- indirizzo %/% 2^14 %% 32
riga    <- indirizzo %/% 2^19
c(riga = riga, banco = banco, colonna = colonna, canale = canale)
```
```uscita
   riga   banco colonna  canale 
      8       1      10       1 
```
:::
:::python
```esempio vista="ram"
indirizzo = 0x404A40
canale = indirizzo >> 6 & 0b11
colonna = indirizzo >> 8 & 0b111111
banco = indirizzo >> 14 & 0b11111
riga = indirizzo >> 19
print("riga", riga, "banco", banco, "colonna", colonna, "canale", canale)
```
```uscita
riga 8 banco 1 colonna 10 canale 1
```
:::
:::cpp
```esempio vista="ram"
#include <iostream>

int main() {
    unsigned indirizzo = 0x404A40;
    unsigned canale = indirizzo >> 6 & 3;
    unsigned colonna = indirizzo >> 8 & 63;
    unsigned banco = indirizzo >> 14 & 31;
    unsigned riga = indirizzo >> 19;
    std::cout << "riga " << riga << " banco " << banco << " colonna " << colonna << " canale " << canale << "\n";
}
```
```uscita
riga 8 banco 1 colonna 10 canale 1
```
:::
:::java
```esempio vista="ram"
public class Main {
    public static void main(String[] args) {
        int indirizzo = 0x404A40;
        int canale = indirizzo >> 6 & 3;
        int colonna = indirizzo >> 8 & 63;
        int banco = indirizzo >> 14 & 31;
        int riga = indirizzo >> 19;
        System.out.println("riga " + riga + " banco " + banco + " colonna " + colonna + " canale " + canale);
    }
}
```
```uscita
riga 8 banco 1 colonna 10 canale 1
```
:::
:::assembly
```esempio vista="ram"
section .data
indirizzo dq 0x404A40

section .text
global _start

_start:
    mov rax, [indirizzo]
    mov r12, rax
    shr r12, 19                 ; riga
    mov r13, rax
    shr r13, 14
    and r13, 31                 ; banco
    mov r14, rax
    shr r14, 8
    and r14, 63                 ; colonna
    mov r15, rax
    shr r15, 6
    and r15, 3                  ; canale

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
r12 = 8
r13 = 1
r14 = 10
r15 = 1
```
:::
:::arm
```esempio vista="ram"
.data
indirizzo: .quad 0x404A40

.text
.global _start

_start:
    ldr x1, =indirizzo
    ldr x0, [x1]
    lsr x19, x0, #19            // riga
    ubfx x20, x0, #14, #5       // banco: 5 bit a partire dal 14
    ubfx x21, x0, #8, #6        // colonna
    ubfx x22, x0, #6, #2        // canale

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 8
x20 = 1
x21 = 10
x22 = 1
```
:::

La vista **RAM** fa la stessa divisione per ogni blocco che il programma riceve dalla memoria. In un calcolatore vero l’ordine dei bit cambia da un controllore all’altro, e spesso i gruppi vengono mescolati per distribuire meglio il lavoro fra i banchi.

## Aprire una riga

Le celle non si possono leggere una alla volta. Il banco collega un’intera riga a una fila di amplificatori, che ne misurano le cariche debolissime e le riportano a livelli netti. Solo a quel punto si sceglie la colonna, e il blocco di 64 byte parte verso il processore.

| Stato del banco | Che cosa serve | Attesa tipica |
|---|---|---|
| riga già aperta | scegliere la colonna | 14 ns |
| banco a riposo | aprire la riga, scegliere la colonna | 28 ns |
| aperta un’altra riga | chiuderla, aprire quella giusta, scegliere la colonna | 42 ns |

Chi legge dati vicini trova spesso la riga aperta. Chi salta da un punto all’altro della memoria paga quasi sempre il prezzo pieno: è un motivo in più, oltre alle cache, per percorrere una tabella nell’ordine in cui è conservata.

## Una memoria che dimentica

La lettura svuota le celle, e gli amplificatori riscrivono la riga prima di chiuderla. Anche senza letture la carica si disperde: per ordine del controllore ogni riga viene perciò riletta e riscritta ogni poche decine di millisecondi. È il motivo della parola *dinamica* nella sigla DRAM. Quando manca la corrente nessuno rinnova più le cariche e il contenuto svanisce, in un tempo che va da frazioni di secondo a qualche minuto se i chip sono molto freddi.

Le cache usano un’altra costruzione, la memoria *statica*: sei transistor per ogni bit, che si sostengono a vicenda e non hanno bisogno di essere rinnovati. È molto più veloce e occupa molto più spazio, e per questo è poca.

## Errori e difese

Una cella può cambiare valore per un difetto o per una particella carica. I calcolatori che custodiscono dati importanti usano moduli con bit in più, detti ECC, che permettono di accorgersi dell’errore e di correggere un bit sbagliato. Anche leggere molte volte di seguito la stessa riga può disturbare quelle accanto: i moduli recenti sorvegliano le righe aperte troppo spesso e rinnovano in anticipo quelle vicine.
