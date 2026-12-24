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
# Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

# L’indirizzo, in base sedici.
indirizzo <- strtoi("404A40", 16)
# Ogni divisione toglie dei bit in fondo, ogni resto ne isola alcuni: qui i due bit del canale.
canale  <- indirizzo %/% 2^6  %% 4
# I sei bit della colonna.
colonna <- indirizzo %/% 2^8  %% 64
# I cinque bit del banco.
banco   <- indirizzo %/% 2^14 %% 32
# I bit rimasti sono la riga.
riga    <- indirizzo %/% 2^19
# Mostra le quattro parti.
c(riga = riga, banco = banco, colonna = colonna, canale = canale)
```
```uscita
   riga   banco colonna  canale 
      8       1      10       1 
```
:::
:::python
```esempio vista="ram"
# Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

# L’indirizzo, in base sedici.
indirizzo = 0x404A40
# >> toglie i bit in fondo, & isola quelli che servono: i due bit del canale.
canale = indirizzo >> 6 & 0b11
# I sei bit della colonna.
colonna = indirizzo >> 8 & 0b111111
# I cinque bit del banco.
banco = indirizzo >> 14 & 0b11111
# I bit rimasti sono la riga.
riga = indirizzo >> 19
# Mostra le quattro parti.
print("riga", riga, "banco", banco, "colonna", colonna, "canale", canale)
```
```uscita
riga 8 banco 1 colonna 10 canale 1
```
:::
:::cpp
```esempio vista="ram"
// Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // L’indirizzo, in base sedici.
    unsigned indirizzo = 0x404A40;
    // >> toglie i bit in fondo, & isola quelli che servono: i due bit del canale.
    unsigned canale = indirizzo >> 6 & 3;
    // I sei bit della colonna.
    unsigned colonna = indirizzo >> 8 & 63;
    // I cinque bit del banco.
    unsigned banco = indirizzo >> 14 & 31;
    // I bit rimasti sono la riga.
    unsigned riga = indirizzo >> 19;
    // Mostra le quattro parti.
    std::cout << "riga " << riga << " banco " << banco << " colonna " << colonna << " canale " << canale << "\n";
}
```
```uscita
riga 8 banco 1 colonna 10 canale 1
```
:::
:::java
```esempio vista="ram"
// Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // L’indirizzo, in base sedici.
        int indirizzo = 0x404A40;
        // >> toglie i bit in fondo, & isola quelli che servono: i due bit del canale.
        int canale = indirizzo >> 6 & 3;
        // I sei bit della colonna.
        int colonna = indirizzo >> 8 & 63;
        // I cinque bit del banco.
        int banco = indirizzo >> 14 & 31;
        // I bit rimasti sono la riga.
        int riga = indirizzo >> 19;
        // Mostra le quattro parti.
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
; Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; L’indirizzo da dividere, in base sedici.
indirizzo dq 0x404A40

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Lo porta in un registro.
    mov rax, [indirizzo]
    ; Una copia per la riga.
    mov r12, rax
    ; Toglie i 19 bit in fondo: resta la riga.
    shr r12, 19
    ; Una copia per il banco.
    mov r13, rax
    ; Toglie i 14 bit in fondo…
    shr r13, 14
    ; … e tiene i cinque che indicano il banco.
    and r13, 31
    ; Una copia per la colonna.
    mov r14, rax
    ; Toglie gli 8 bit in fondo…
    shr r14, 8
    ; … e tiene i sei della colonna.
    and r14, 63
    ; Una copia per il canale.
    mov r15, rax
    ; Toglie i 6 bit in fondo…
    shr r15, 6
    ; … e tiene i due del canale.
    and r15, 3

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Divide un indirizzo della RAM nelle sue parti: riga, banco, colonna e canale.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// L’indirizzo da dividere, in base sedici.
indirizzo: .quad 0x404A40

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Dove si trova in memoria.
    ldr x1, =indirizzo
    // Lo porta in un registro.
    ldr x0, [x1]
    // Toglie i 19 bit in fondo: resta la riga.
    lsr x19, x0, #19
    // ubfx estrae un gruppo di bit: il banco, 5 bit a partire dal 14.
    ubfx x20, x0, #14, #5
    // La colonna, 6 bit a partire dall’8.
    ubfx x21, x0, #8, #6
    // Il canale, 2 bit a partire dal 6.
    ubfx x22, x0, #6, #2

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
