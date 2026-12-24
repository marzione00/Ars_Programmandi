---
titolo: Numeri che traboccano
obiettivo: Riconoscere un calcolo che supera il massimo e le conseguenze di una dimensione sbagliata.
---
Un registro ha un numero fisso di bit. Se un risultato non vi entra, i bit in più vanno perduti e resta un numero più piccolo, spesso del tutto plausibile. Il programma prosegue convinto di avere la risposta giusta.
:::python
In Python un `int` cresce quanto serve, quindi il problema non si presenta. Ricompare appena si usano dati di dimensione fissa: file binari, NumPy, protocolli di rete, codice scritto in altri linguaggi.
:::
:::r
In R un intero che supera il massimo diventa `NA` e un avviso lo segnala. I numeri ordinari hanno la virgola: oltre $2^{53}$ perdono le unità, senza alcun avviso.
:::
:::cpp
In C++ un tipo senza segno ricomincia da zero; superare il massimo di un tipo con segno è invece un comportamento non definito, su cui non si può contare in alcun modo.
:::
:::java
In Java un `int` ricomincia dal valore più negativo, sempre e senza avvisare.
:::
:::assembly arm
Il processore esegue l’operazione e annota l’accaduto nei flag. Guardarli è compito del programma.
:::
## Il caso classico

Un programma riceve il numero degli elementi, lo moltiplica per la dimensione di ciascuno e chiede al sistema la memoria necessaria. Con numeri a 32 bit basta un valore scelto con cura perché il prodotto torni piccolo: la memoria concessa è poca, gli elementi da scrivere sono moltissimi, e si ricade nell’errore della lezione precedente.
:::r
```esempio vista="perche"
# Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

# Un numero ricevuto da fuori: 2^30 + 1.
elementi <- 1073741825
# Ogni elemento occupa quattro byte.
byte <- elementi * 4
# R usa numeri con la virgola, e il risultato è giusto.
byte
# In 32 bit resterebbe soltanto questo: 4 byte.
byte %% 2^32
```
```uscita
[1] 4294967300
[1] 4
```
:::
:::python
```esempio vista="bit"
# Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

# Un numero ricevuto da fuori: 2**30 + 1.
elementi = 1_073_741_825
# Ogni elemento occupa quattro byte.
byte = elementi * 4
# Gli interi di Python crescono quanto serve, e il risultato è giusto.
print("byte necessari:", byte)
# & tiene soltanto 32 bit: ecco che cosa resterebbe in altri linguaggi.
print("in 32 bit resta:", byte & 0xFFFFFFFF)
```
```uscita
byte necessari: 4294967300
in 32 bit resta: 4
```
:::
:::cpp
```esempio vista="bit"
// Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un numero ricevuto da fuori: 2^30 + 1, in 32 bit senza segno.
    std::uint32_t elementi = 1073741825;
    // Il prodotto non entra in 32 bit: la parte in più si perde senza avvisi.
    std::uint32_t byte = elementi * 4;
    // Il programma chiederebbe soltanto 4 byte.
    std::cout << "byte richiesti: " << byte << "\n";
    // Con 64 bit si vede quanti ne servivano davvero.
    std::cout << "byte necessari: " << std::uint64_t{elementi} * 4 << "\n";
}
```
```uscita
byte richiesti: 4
byte necessari: 4294967300
```
:::
:::java
```esempio vista="bit"
// Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un numero ricevuto da fuori: 2^30 + 1.
        int elementi = 1_073_741_825;
        // Il prodotto non entra in un int: la parte in più si perde senza avvisi.
        int byteRichiesti = elementi * 4;
        // Il programma chiederebbe soltanto 4 byte.
        System.out.println("byte richiesti: " + byteRichiesti);
        // Con long, di 64 bit, si vede quanti ne servivano davvero.
        System.out.println("byte necessari: " + (long) elementi * 4);
    }
}
```
```uscita
byte richiesti: 4
byte necessari: 4294967300
```
:::
:::assembly
```esempio vista="bit"
; Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Un numero ricevuto da fuori: 2^30 + 1.
    mov eax, 1073741825
    ; Un prodotto a 32 bit: la parte che non entra si perde.
    imul ecx, eax, 4
    ; Quello che resta: 4.
    mov rbx, rcx
    ; Riprende il numero in 64 bit.
    mov r12, rax
    ; Lo moltiplica per 4 spostando due bit: quello che serviva davvero.
    shl r12, 2

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 4
r12 = 4294967300
```
:::
:::arm
```esempio vista="bit"
// Calcola quanti byte servono per un miliardo di elementi: il prodotto non entra in 32 bit, e il risultato sembra minuscolo.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Un numero ricevuto da fuori: 2^30 + 1.
    ldr w0, =1073741825
    // Quattro byte per elemento.
    mov w1, #4
    // Un prodotto a 32 bit: la parte che non entra si perde, e resta 4.
    mul w19, w0, w1
    // umull moltiplica due numeri di 32 bit e dà un risultato di 64: quello che serviva davvero.
    umull x20, w0, w1

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 4
x20 = 4294967300
```
:::
Quattro byte al posto di quattro miliardi.

## Controllare prima

Il controllo non può avvenire dopo il calcolo, quando l’informazione è già perduta. Si divide il massimo per uno dei fattori e si confronta con l’altro: la divisione non può traboccare.
:::r
```esempio vista="perche"
# Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

# Riceve quanti elementi e quanto è grande ciascuno.
dimensione <- function(elementi, ciascuno, massimo = 2^32 - 1) {
  # La divisione non può traboccare: se gli elementi sono troppi rifiuta.
  if (elementi > massimo %/% ciascuno) return(NA)
  # Ora il prodotto è sicuro.
  elementi * ciascuno
}
# Una richiesta ragionevole.
dimensione(1000, 4)
# Una richiesta che non entra: NA.
dimensione(1073741825, 4)
```
```uscita
[1] 4000
[1] NA
```
:::
:::python
```esempio vista="perche"
# Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

# Riceve quanti elementi e quanto è grande ciascuno.
def dimensione(elementi, ciascuno, massimo=2**32 - 1):
    # La divisione non può traboccare: se gli elementi sono troppi rifiuta.
    if elementi > massimo // ciascuno:
        # None significa «rifiutato».
        return None
    # Ora il prodotto è sicuro.
    return elementi * ciascuno

# Una richiesta ragionevole.
print(dimensione(1000, 4))
# Una richiesta che non entra.
print(dimensione(1_073_741_825, 4))
```
```uscita
4000
None
```
:::
:::cpp
```esempio vista="perche"
// Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge optional, un valore che può mancare.
#include <optional>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>
// Aggiunge i valori estremi di ogni tipo.
#include <limits>

// optional può contenere un numero oppure niente.
std::optional<std::uint32_t> dimensione(std::uint32_t elementi, std::uint32_t ciascuno) {
    // La divisione non può traboccare: se gli elementi sono troppi rifiuta.
    if (ciascuno != 0 && elementi > std::numeric_limits<std::uint32_t>::max() / ciascuno) return std::nullopt;
    // Ora il prodotto è sicuro.
    return elementi * ciascuno;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una richiesta ragionevole e una che non entra.
    for (std::uint32_t elementi : {1000u, 1073741825u}) {
        // Chiede la dimensione.
        auto byte = dimensione(elementi, 4);
        // Scrive il numero oppure il rifiuto.
        std::cout << elementi << ": " << (byte ? std::to_string(*byte) : "rifiutato") << "\n";
    }
}
```
```uscita
1000: 4000
1073741825: rifiutato
```
:::
:::java
```esempio vista="perche"
// Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve quanti elementi e quanto è grande ciascuno.
    static int dimensione(int elementi, int ciascuno) {
        // multiplyExact() moltiplica e segnala un errore se il risultato non entra.
        return Math.multiplyExact(elementi, ciascuno);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una richiesta ragionevole e una che non entra.
        for (int elementi : new int[] {1000, 1_073_741_825}) {
            try {
                // Scrive la dimensione, se il calcolo riesce.
                System.out.println(elementi + ": " + dimensione(elementi, 4));
            // Raccoglie l’errore.
            } catch (ArithmeticException errore) {
                // Scrive il rifiuto.
                System.out.println(elementi + ": rifiutato");
            }
        }
    }
}
```
```uscita
1000: 4000
1073741825: rifiutato
```
:::
:::assembly
```esempio vista="perche"
; Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; dimensione: edi * 4 a 32 bit, oppure -1 se il prodotto non entra
dimensione:
    ; Copia il numero ricevuto.
    mov eax, edi
    ; Quattro byte per elemento.
    mov ecx, 4
    ; mul mette in edx la metà alta del prodotto.
    mul ecx
    ; Il flag CF vale 1 se la metà alta non è vuota: il risultato non entra.
    jc .rifiuta
    ; Entra: torna con il prodotto in rax.
    ret
; Il caso del rifiuto.
.rifiuta:
    ; −1 è la risposta convenuta.
    mov rax, -1
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Una richiesta ragionevole.
    mov edi, 1000
    ; Chiede la dimensione.
    call dimensione
    ; Conserva 4000.
    mov rbx, rax
    ; Una richiesta che non entra.
    mov edi, 1073741825
    ; Chiede la dimensione.
    call dimensione
    ; Conserva −1.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 4000
r12 = -1
```
:::
:::arm
```esempio vista="perche"
// Fa lo stesso calcolo controllando prima che il risultato entri, e altrimenti rifiuta.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// dimensione: w0 * 4 a 32 bit, oppure -1 se il prodotto non entra
dimensione:
    // Quattro byte per elemento.
    mov w1, #4
    // Il prodotto intero, a 64 bit.
    umull x0, w0, w1
    // Prende la metà alta.
    lsr x2, x0, #32
    // Se è vuota il risultato entra in 32 bit.
    cbz x2, 1f
    // Altrimenti −1 è la risposta convenuta.
    mov x0, #-1
// Torna a chi ha chiamato.
1:  ret

// Il programma comincia da qui.
_start:
    // Una richiesta ragionevole.
    mov w0, #1000
    // Chiede la dimensione.
    bl dimensione
    // Conserva 4000.
    mov x19, x0
    // Una richiesta che non entra.
    ldr w0, =1073741825
    // Chiede la dimensione.
    bl dimensione
    // Conserva −1.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 4000
x20 = -1
```
:::
## Altri casi frequenti

- **Un numero negativo dove si aspettava una quantità.** Se la lunghezza è un intero con segno, −1 supera il controllo «minore di 100» e, letto poi senza segno, diventa il numero più grande possibile.
- **Una conversione che accorcia.** Copiare un valore a 64 bit in una variabile a 32 ne butta la metà alta: 4 294 967 297 diventa 1.
- **Un contatore che ricomincia.** Un contatore a 32 bit di millisecondi torna a zero dopo circa 49 giorni: i programmi che confrontano due istanti devono prevederlo.
- **La virgola nei soldi.** Gli importi si contano in centesimi, con numeri interi, oppure con un tipo decimale.
