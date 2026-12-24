---
titolo: Oltre il confine di un array
obiettivo: Capire perché scrivere un elemento di troppo è pericoloso e come si evita.
---
Un array occupa un tratto di memoria con altri dati subito prima e subito dopo. Che cosa accade se il programma scrive nella posizione che segue l’ultima? Dipende dal linguaggio, e la risposta spiega una buona parte degli attacchi informatici degli ultimi quarant’anni.

## Chi controlla l’indice
:::python java r
Il linguaggio confronta ogni indice con la lunghezza prima di usarlo. L’errore resta un errore, visibile e senza effetti sugli altri dati.
:::
:::cpp
C++ non controlla l’indice di un array: un controllo a ogni accesso costerebbe tempo, e la responsabilità è lasciata a chi scrive. Il laboratorio aggiunge il controllo durante l’esecuzione; un programma compilato in modo ordinario scriverebbe altrove e proseguirebbe.
:::
:::assembly arm
Il processore non sa che cosa sia un array: riceve un indirizzo e, se la pagina appartiene al programma, scrive. Nell’esempio `voti` ha quattro posti e `presenze` si trova subito dopo. Il ciclo ne scrive uno di troppo.
:::
:::r
```esempio vista="perche"
# Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

# Quattro voti.
voti <- c(7, 8, 6, 9)
# La quinta posizione.
posizione <- 5
# Le doppie parentesi quadre controllano la posizione: R rifiuta, e tryCatch() mostra il messaggio.
tryCatch(voti[[posizione]], error = function(e) cat("rifiutato:", conditionMessage(e), "\n"))
# In scrittura R allunga il vettore, senza toccare altri dati.
voti[posizione] <- 10
# Ora i voti sono cinque.
voti
```
```uscita
rifiutato: subscript out of bounds 
[1]  7  8  6  9 10
```
:::
:::python
```esempio vista="perche"
# Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

# Quattro voti, nelle posizioni da 0 a 3.
voti = [7, 8, 6, 9]
try:
    # La posizione 4 non esiste: Python controlla e segnala un errore.
    voti[4] = 10
# Raccoglie l’errore.
except IndexError as errore:
    # Ne scrive il messaggio.
    print("rifiutato:", errore)
# I voti non sono cambiati.
print(voti)
```
```uscita
rifiutato: list assignment index out of range
[7, 8, 6, 9]
```
:::
:::cpp
```esempio errore="out of bounds"
// Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro voti, nelle posizioni da 0 a 3.
    int voti[4] = {7, 8, 6, 9};
    // L’errore: <= al posto di < fa un giro di troppo. Il C++ non controlla; qui lo fa il laboratorio, che ferma il programma.
    for (int i = 0; i <= 4; ++i) voti[i] = 10;
    // Non si arriva fin qui.
    std::cout << voti[0] << "\n";
}
```
:::
:::java
```esempio vista="perche"
// Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Quattro voti, nelle posizioni da 0 a 3.
        int[] voti = {7, 8, 6, 9};
        try {
            // La posizione 4 non esiste: Java controlla e segnala un errore.
            voti[4] = 10;
        // Raccoglie l’errore.
        } catch (ArrayIndexOutOfBoundsException errore) {
            // Ne scrive il messaggio.
            System.out.println("rifiutato: " + errore.getMessage());
        }
    }
}
```
```uscita
rifiutato: Index 4 out of bounds for length 4
```
:::
:::assembly
```esempio vista="perche"
; Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Lo spazio per quattro voti.
voti dq 0, 0, 0, 0
; Subito dopo, un altro dato che non dovrebbe cambiare.
presenze dq 25

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La posizione parte da zero.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Scrive 10 nella posizione indicata: nessuno controlla se esiste.
    mov qword [voti + rcx*8], 10
    ; Passa alla seguente.
    inc rcx
    ; Confronta con 4.
    cmp rcx, 4
    ; L’errore: jle al posto di jl fa un giro di troppo.
    jle giro
    ; Il dato vicino valeva 25 e ora vale 10.
    mov rbx, [presenze]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 10
```
:::
:::arm
```esempio vista="perche"
// Prova a usare una posizione che non esiste: quattro posti, e il programma cerca il quinto.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Lo spazio per quattro voti.
voti: .quad 0, 0, 0, 0
// Subito dopo, un altro dato che non dovrebbe cambiare.
presenze: .quad 25

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo dei voti.
    ldr x1, =voti
    // La posizione parte da zero.
    mov x2, #0
    // Il valore da scrivere.
    mov x3, #10
// L’inizio del ciclo: scrive nella posizione indicata, e nessuno controlla se esiste.
1:  str x3, [x1, x2, lsl #3]
    // Passa alla seguente.
    add x2, x2, #1
    // Confronta con 4.
    cmp x2, #4
    // L’errore: b.le al posto di b.lt fa un giro di troppo.
    b.le 1b
    // L’indirizzo del dato vicino.
    ldr x4, =presenze
    // Valeva 25 e ora vale 10.
    ldr x19, [x4]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 10
```
:::
:::assembly arm
Il numero delle presenze è diventato 10 senza che nessuna istruzione lo nominasse. Il programma prosegue con un dato falso, e l’errore apparirà molto più tardi.
:::
## Perché interessa a chi attacca

Se la quantità scritta dipende da un dato esterno, chi lo fornisce decide che cosa finisce oltre il confine. Sullo stack, poco lontano dalle variabili, c’è l’indirizzo a cui la funzione deve tornare: cambiandolo si cambia la prossima istruzione del programma. Questo errore si chiama buffer overflow. Fu sfruttato già nel 1988 da uno dei primi programmi che si diffusero da soli attraverso Internet, e compare ancora fra i difetti più gravi segnalati ogni anno.

Anche leggere oltre il confine è pericoloso. Nel 2014 un difetto di una libreria molto usata, noto come Heartbleed, permetteva di chiedere più byte di quelli inviati: la risposta conteneva pezzi di memoria altrui, talvolta password e chiavi.

## La forma corretta

Il numero di elementi da scrivere si confronta con lo spazio disponibile, sempre prima di scrivere.
:::r
```esempio vista="perche"
# Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

# Riceve i valori e lo spazio disponibile.
copia <- function(origine, spazio) {
  # Copia al massimo quanti posti sono disponibili.
  n <- min(length(origine), spazio)
  # Se qualcosa resta fuori lo dice: un dato perso in silenzio è un altro errore.
  if (n < length(origine)) cat("scartati", length(origine) - n, "valori\n")
  # seq_len(n) dà le posizioni da 1 a n.
  origine[seq_len(n)]
}
# Sei valori per quattro posti.
copia(c(5, 6, 7, 8, 9, 10), 4)
```
```uscita
scartati 2 valori
[1] 5 6 7 8
```
:::
:::python
```esempio vista="perche"
# Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

# Riceve i valori e lo spazio in cui metterli.
def copia(origine, destinazione):
    # Copia al massimo quanti posti sono disponibili.
    n = min(len(origine), len(destinazione))
    # I due punti prendono le prime n posizioni.
    destinazione[:n] = origine[:n]
    # Restituisce quanti valori sono rimasti fuori.
    return len(origine) - n

# Quattro posti.
voti = [0] * 4
# Prova a copiarne sei.
scartati = copia([5, 6, 7, 8, 9, 10], voti)
# Mostra ciò che è stato copiato e quanti valori sono stati scartati.
print(voti, "scartati", scartati)
```
```uscita
[5, 6, 7, 8] scartati 2
```
:::
:::cpp
```esempio vista="perche"
// Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge array, un elenco di lunghezza fissa.
#include <array>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge span, che guarda una sequenza senza copiarla.
#include <span>

// span porta con sé la propria lunghezza: la funzione sa quanto spazio c’è.
std::size_t copia(const std::vector<int>& origine, std::span<int> destinazione) {
    // Copia al massimo quanti posti sono disponibili.
    std::size_t n = std::min(origine.size(), destinazione.size());
    // Copia un valore alla volta.
    for (std::size_t i = 0; i < n; ++i) destinazione[i] = origine[i];
    // Restituisce quanti valori sono rimasti fuori.
    return origine.size() - n;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro posti.
    std::array<int, 4> voti{};
    // Prova a copiarne sei.
    std::size_t scartati = copia({5, 6, 7, 8, 9, 10}, voti);
    // Mostra ciò che è stato copiato.
    for (int v : voti) std::cout << v << " ";
    // Scrive quanti valori sono stati scartati.
    std::cout << "scartati " << scartati << "\n";
}
```
```uscita
5 6 7 8 scartati 2
```
:::
:::java
```esempio vista="perche"
// Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i valori e lo spazio in cui metterli.
    static int copia(int[] origine, int[] destinazione) {
        // Copia al massimo quanti posti sono disponibili.
        int n = Math.min(origine.length, destinazione.length);
        // Copia un valore alla volta.
        for (int i = 0; i < n; i++) destinazione[i] = origine[i];
        // Restituisce quanti valori sono rimasti fuori.
        return origine.length - n;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Quattro posti.
        int[] voti = new int[4];
        // Prova a copiarne sei.
        int scartati = copia(new int[] {5, 6, 7, 8, 9, 10}, voti);
        // Mostra il primo, l’ultimo e il numero degli scartati.
        System.out.println(voti[0] + " … " + voti[3] + ", scartati " + scartati);
    }
}
```
```uscita
5 … 8, scartati 2
```
:::
:::assembly
```esempio vista="perche"
; Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Sei valori da copiare.
origine dq 5, 6, 7, 8, 9, 10
; Quanti sono arrivati.
arrivati equ ($ - origine) / 8
; Quattro posti.
voti dq 0, 0, 0, 0
; Quanti sono i posti.
posti equ ($ - voti) / 8
; Il dato vicino, che non deve cambiare.
presenze dq 25

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; I valori arrivati.
    mov rdx, arrivati
    ; I posti disponibili.
    mov rax, posti
    ; Confronta i due numeri.
    cmp rdx, rax
    ; Se i valori sono di più, ne copierà soltanto quanti sono i posti.
    cmova rdx, rax
    ; La posizione parte da zero.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Confronta con il limite.
    cmp rcx, rdx
    ; Se è stato raggiunto ha finito.
    jae fine
    ; Legge un valore.
    mov rax, [origine + rcx*8]
    ; Lo scrive nel suo posto.
    mov [voti + rcx*8], rax
    ; Passa al seguente.
    inc rcx
    ; Continua.
    jmp giro
; La copia è finita.
fine:
    ; L’ultimo valore copiato, 8.
    mov rbx, [voti + 24]
    ; I valori arrivati…
    mov r12, arrivati
    ; … meno quelli copiati: quanti sono stati scartati.
    sub r12, rdx
    ; Il dato vicino vale ancora 25.
    mov r13, [presenze]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 8
r12 = 2
r13 = 25
```
:::
:::arm
```esempio vista="perche"
// Copia dei valori in uno spazio di quattro posti senza mai superarlo, e dice quanti sono rimasti fuori.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Sei valori da copiare.
origine: .quad 5, 6, 7, 8, 9, 10
// Quanti sono arrivati.
arrivati = (. - origine) / 8
// Quattro posti.
voti: .quad 0, 0, 0, 0
// Quanti sono i posti.
posti = (. - voti) / 8
// Il dato vicino, che non deve cambiare.
presenze: .quad 25

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // I valori arrivati.
    mov x2, #arrivati
    // I posti disponibili.
    mov x3, #posti
    // Confronta i due numeri.
    cmp x2, x3
    // Sceglie il più piccolo: tanti ne copierà.
    csel x4, x2, x3, lo
    // Quanti saranno scartati.
    sub x20, x2, x4
    // L’indirizzo dei valori.
    ldr x0, =origine
    // L’indirizzo dei posti.
    ldr x1, =voti
// L’inizio del ciclo: se non resta nulla da copiare ha finito.
1:  cbz x4, 2f
    // Legge un valore e avanza.
    ldr x5, [x0], #8
    // Lo scrive e avanza.
    str x5, [x1], #8
    // Uno in meno.
    sub x4, x4, #1
    // Continua.
    b 1b
// L’ultimo valore copiato, 8.
2:  ldr x19, [x1, #-8]
    // L’indirizzo del dato vicino.
    ldr x6, =presenze
    // Vale ancora 25.
    ldr x21, [x6]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 8
x20 = 2
x21 = 25
```
:::
## Le difese automatiche

Compilatori e sistemi operativi aggiungono ostacoli. Un valore casuale, il canarino, viene messo prima dell’indirizzo di ritorno e controllato alla fine della funzione: se è cambiato, qualcuno ha scritto troppo e il programma si ferma. Le pagine dei dati non si possono eseguire. Gli indirizzi cambiano a ogni avvio. I processori più recenti possono firmare gli indirizzi di ritorno. Sono reti di sicurezza: rendono l’attacco difficile e lasciano l’errore dov’è.

La soluzione più efficace è un linguaggio in cui l’errore non si può commettere. Per questo parti di sistemi operativi e browser vengono riscritte in linguaggi che controllano la memoria durante la compilazione.
