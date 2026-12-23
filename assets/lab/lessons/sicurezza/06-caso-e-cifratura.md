---
titolo: Il caso e la cifratura
obiettivo: Distinguere i numeri casuali dai numeri imprevedibili e vedere come si nasconde un messaggio.
---
Un calcolatore esegue istruzioni: dati gli stessi valori di partenza arriva sempre allo stesso risultato. I numeri «casuali» di quasi tutti i linguaggi escono da una formula che parte da un numero, il seme. Per una simulazione è un vantaggio, perché l’esperimento si può ripetere. Per un codice segreto è un disastro.

## Prevedere il prossimo numero

Il generatore dell’esempio moltiplica il valore precedente, aggiunge una costante e conserva 31 bit. Chi conosce la formula, che è pubblica, e osserva un solo valore, sa calcolare tutti i seguenti.
:::r
```esempio vista="perche"
# Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

# x * 1103515245 + 12345, ultimi 31 bit: a pezzi, per non perdere cifre
prossimo <- function(x) {
  # I bit più alti del numero.
  alto <- x %/% 65536
  # I 16 bit più bassi.
  basso <- x %% 65536
  # Il nuovo numero dipende soltanto da quello precedente.
  ((alto * 1103515245) %% 32768 * 65536 + basso * 1103515245 + 12345) %% 2^31
}
# Un numero che chiunque può vedere, per esempio in una pagina.
osservato <- prossimo(2026)
# Chi osserva applica la stessa formula.
previsto <- prossimo(osservato)
# Il numero prodotto davvero dopo quello.
effettivo <- prossimo(prossimo(2026))
# Previsto ed effettivo coincidono: per un segreto serve un generatore diverso.
c(osservato, previsto, effettivo)
```
```uscita
[1] 191421147 783686008 783686008
```
:::
:::python
```esempio vista="perche"
# Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

# Riceve un numero e dà il seguente.
def prossimo(x):
    # Il nuovo numero dipende soltanto da quello precedente.
    return (x * 1103515245 + 12345) % 2**31

# Un numero che chiunque può vedere, per esempio in una pagina.
osservato = prossimo(2026)
# Chi osserva applica la stessa formula.
previsto = prossimo(osservato)
# Il numero prodotto davvero dopo quello.
effettivo = prossimo(prossimo(2026))
# Previsto ed effettivo coincidono: per un segreto si usa il modulo secrets.
print(osservato, previsto, effettivo, previsto == effettivo)
```
```uscita
191421147 783686008 783686008 True
```
:::
:::cpp
```esempio vista="perche"
// Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>

// Riceve un numero e dà il seguente: dipende soltanto da quello precedente.
std::uint32_t prossimo(std::uint32_t x) { return (x * 1103515245u + 12345u) & 0x7FFFFFFF; }

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un numero che chiunque può vedere, per esempio in una pagina.
    std::uint32_t osservato = prossimo(2026);
    // Chi osserva applica la stessa formula.
    std::uint32_t previsto = prossimo(osservato);
    // Il numero prodotto davvero dopo quello.
    std::uint32_t effettivo = prossimo(prossimo(2026));
    // Previsto ed effettivo coincidono: per un segreto serve un generatore diverso.
    std::cout << osservato << " " << previsto << " " << effettivo << "\n";
}
```
```uscita
191421147 783686008 783686008
```
:::
:::java
```esempio vista="perche"
// Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve un numero e dà il seguente: dipende soltanto da quello precedente.
    static int prossimo(int x) { return (x * 1103515245 + 12345) & 0x7FFFFFFF; }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un numero che chiunque può vedere, per esempio in una pagina.
        int osservato = prossimo(2026);
        // Chi osserva applica la stessa formula.
        int previsto = prossimo(osservato);
        // Il numero prodotto davvero dopo quello.
        int effettivo = prossimo(prossimo(2026));
        // Previsto ed effettivo coincidono: per un segreto si usa SecureRandom.
        System.out.println(osservato + " " + previsto + " " + effettivo);
    }
}
```
```uscita
191421147 783686008 783686008
```
:::
:::assembly
```esempio vista="perche"
; Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione che dà il numero seguente.
prossimo:
    ; Moltiplica il numero precedente per un valore fisso.
    imul eax, edi, 1103515245
    ; Aggiunge un altro valore fisso.
    add eax, 12345
    ; Tiene 31 bit.
    and eax, 0x7FFFFFFF
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il numero di partenza.
    mov edi, 2026
    ; Calcola il seguente.
    call prossimo
    ; Un numero che chiunque può vedere.
    mov rbx, rax
    ; Chi osserva lo usa come partenza…
    mov edi, eax
    ; … e applica la stessa formula.
    call prossimo
    ; Il numero previsto.
    mov r12, rax
    ; Ora ciò che il programma produce davvero.
    mov edi, 2026
    ; Il primo numero.
    call prossimo
    ; Lo usa come partenza.
    mov edi, eax
    ; Il secondo.
    call prossimo
    ; Coincide con quello previsto: per un segreto serve un generatore diverso.
    mov r13, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 191421147
r12 = 783686008
r13 = 783686008
```
:::
:::arm
```esempio vista="perche"
// Mostra che un generatore comune di numeri casuali si può prevedere: chi vede un numero calcola il seguente.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione che dà il numero seguente.
prossimo:
    // Il valore fisso per cui moltiplicare.
    ldr w1, =1103515245
    // Quello da aggiungere.
    ldr w2, =12345
    // Moltiplica il numero precedente e aggiunge.
    madd w0, w0, w1, w2
    // Tiene 31 bit.
    and w0, w0, #0x7FFFFFFF
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il numero di partenza.
    mov w0, #2026
    // Calcola il seguente.
    bl prossimo
    // Un numero che chiunque può vedere.
    mov w19, w0
    // Chi osserva applica la stessa formula.
    bl prossimo
    // Il numero previsto.
    mov w20, w0
    // Ora ciò che il programma produce davvero.
    mov w0, #2026
    // Il primo numero.
    bl prossimo
    // Il secondo.
    bl prossimo
    // Coincide con quello previsto: per un segreto serve un generatore diverso.
    mov w21, w0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 191421147
x20 = 783686008
x21 = 783686008
```
:::
Per codici di accesso, chiavi e password provvisorie serve un generatore crittografico. Il sistema operativo lo alimenta con fenomeni che nessuno può prevedere, come gli istanti esatti delle interruzioni e il rumore di alcuni circuiti.
:::python
In Python è il modulo `secrets`; `random` è per i giochi e le simulazioni.
:::
:::java
In Java è la classe `SecureRandom`; `Random` e `Math.random` sono prevedibili.
:::
:::cpp
In C++ la libreria standard non lo garantisce: si usa una funzione del sistema, come `getrandom` su Linux, oppure una libreria crittografica.
:::
:::r
In R si usa il pacchetto `openssl`, con `rand_bytes`; `sample` e `runif` sono per la statistica.
:::
:::assembly
Su Linux il servizio 318, `getrandom`, riempie un’area di memoria con byte imprevedibili e risponde quanti ne ha scritti. A ogni esecuzione il segreto è diverso.

```esempio vista="sistema"
; Chiede al sistema operativo otto byte imprevedibili, adatti a un segreto.

; Da qui in poi c’è memoria riservata, che alla partenza vale zero.
section .bss
; Lo spazio per otto byte.
segreto resb 8

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 318: numeri casuali del sistema, detta getrandom.
    mov rax, 318
    ; Dove metterli.
    mov rdi, segreto
    ; Quanti byte.
    mov rsi, 8
    ; Nessuna opzione.
    mov rdx, 0
    ; Passa la richiesta.
    syscall
    ; In rax il sistema dice quanti byte ha scritto: va sempre controllato.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 8
```
:::
:::arm
Su Linux il servizio 278, `getrandom`, riempie un’area di memoria con byte imprevedibili e risponde quanti ne ha scritti. A ogni esecuzione il segreto è diverso.

```esempio vista="sistema"
// Chiede al sistema operativo otto byte imprevedibili, adatti a un segreto.

// Da qui in poi c’è memoria riservata, che alla partenza vale zero.
.bss
// Lo spazio per otto byte.
segreto: .skip 8

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Richiesta numero 278: numeri casuali del sistema, detta getrandom.
    mov x8, #278
    // Dove metterli.
    ldr x0, =segreto
    // Quanti byte.
    mov x1, #8
    // Nessuna opzione.
    mov x2, #0
    // Passa la richiesta.
    svc #0
    // In x0 il sistema dice quanti byte ha scritto: va sempre controllato.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 8
```
:::
## Nascondere un messaggio

Lo XOR ha una proprietà utile: applicato due volte con la stessa chiave restituisce il valore di partenza. Se la chiave è casuale, lunga quanto il messaggio e usata una volta sola, il testo cifrato non contiene alcuna informazione sul messaggio.
:::r
```esempio vista="bit"
# Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

# Il testo in byte.
messaggio <- charToRaw("domani")
# La chiave: un byte per ogni lettera, da usare una volta sola.
chiave <- as.raw(c(23, 201, 88, 14, 170, 61))
# XOR mescola ogni lettera con il suo byte della chiave.
cifrato <- xor(messaggio, chiave)
# Senza la chiave questi byte non dicono nulla.
cifrato
# La stessa operazione, con la stessa chiave, restituisce il testo.
rawToChar(xor(cifrato, chiave))
```
```uscita
[1] 73 a6 35 6f c4 54
[1] "domani"
```
:::
:::python
```esempio vista="bit"
# Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

# La b davanti al testo indica dei byte.
messaggio = b"domani"
# La chiave: un byte per ogni lettera, da usare una volta sola.
chiave = bytes([23, 201, 88, 14, 170, 61])
# XOR mescola ogni lettera con il suo byte della chiave.
cifrato = bytes(m ^ c for m, c in zip(messaggio, chiave))
# Senza la chiave questi byte non dicono nulla.
print(cifrato.hex(" "))
# La stessa operazione, con la stessa chiave, restituisce il testo.
print(bytes(x ^ c for x, c in zip(cifrato, chiave)).decode())
```
```uscita
73 a6 35 6f c4 54
domani
```
:::
:::cpp
```esempio vista="bit"
// Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il testo da cifrare.
    std::string testo = "domani";
    // La chiave: un byte per ogni lettera, da usare una volta sola.
    const unsigned char chiave[] = {23, 201, 88, 14, 170, 61};
    // XOR mescola ogni lettera con il suo byte della chiave.
    for (int i = 0; i < 6; ++i) testo[i] ^= chiave[i];
    // Senza la chiave questi byte non dicono nulla.
    for (unsigned char c : testo) std::cout << std::hex << int(c) << " ";
    // La stessa operazione, con la stessa chiave.
    for (int i = 0; i < 6; ++i) testo[i] ^= chiave[i];
    // Il testo è tornato.
    std::cout << "\n" << testo << "\n";
}
```
```uscita
73 a6 35 6f c4 54 
domani
```
:::
:::java
```esempio vista="bit"
// Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il testo in byte.
        byte[] testo = "domani".getBytes();
        // La chiave: un byte per ogni lettera, da usare una volta sola.
        int[] chiave = {23, 201, 88, 14, 170, 61};
        // XOR mescola ogni lettera con il suo byte della chiave.
        for (int i = 0; i < 6; i++) testo[i] ^= chiave[i];
        // Senza la chiave questi byte non dicono nulla; & 255 evita i numeri negativi.
        for (byte b : testo) System.out.print(Integer.toHexString(b & 255) + " ");
        // La stessa operazione, con la stessa chiave.
        for (int i = 0; i < 6; i++) testo[i] ^= chiave[i];
        // Il testo è tornato.
        System.out.println("\n" + new String(testo));
    }
}
```
```uscita
73 a6 35 6f c4 54 
domani
```
:::
:::assembly
```esempio vista="bit"
; Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il testo da cifrare e un a capo.
testo db "domani", 10
; La chiave: un byte per ogni lettera, da usare una volta sola.
chiave db 23, 201, 88, 14, 170, 61

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione che cifra e decifra.
cifra:
    ; La posizione della lettera.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Legge un byte della chiave.
    mov al, [chiave + rcx]
    ; XOR con la lettera, direttamente in memoria.
    xor [testo + rcx], al
    ; Passa alla lettera seguente.
    inc rcx
    ; Confronta con 6.
    cmp rcx, 6
    ; Se ne restano ripete.
    jl .giro
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Cifra il testo.
    call cifra
    ; Ora è illeggibile.
    mov rbx, [testo]
    ; La stessa operazione lo riporta com’era.
    call cifra
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Il testo.
    mov rsi, testo
    ; Sette byte, a capo compreso.
    mov rdx, 7
    ; Passa la richiesta.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
domani
```
:::
:::arm
```esempio vista="bit"
// Cifra una parola con una chiave casuale lunga quanto il testo, poi la riporta com’era.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il testo da cifrare e un a capo.
testo: .ascii "domani\n"
// La chiave: un byte per ogni lettera, da usare una volta sola.
chiave: .byte 23, 201, 88, 14, 170, 61

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione che cifra e decifra.
cifra:
    // L’indirizzo del testo.
    ldr x1, =testo
    // L’indirizzo della chiave.
    ldr x2, =chiave
    // Sei lettere.
    mov x3, #6
// L’inizio del ciclo: legge una lettera.
1:  ldrb w4, [x1]
    // Legge un byte della chiave.
    ldrb w5, [x2], #1
    // XOR fra i due.
    eor w4, w4, w5
    // Riscrive la lettera e avanza.
    strb w4, [x1], #1
    // Una lettera in meno.
    subs x3, x3, #1
    // Se ne restano ripete.
    b.ne 1b
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Cifra il testo.
    bl cifra
    // L’indirizzo del testo.
    ldr x1, =testo
    // Ora è illeggibile.
    ldr w19, [x1]
    // La stessa operazione lo riporta com’era.
    bl cifra
    // Sullo schermo.
    mov x0, #1
    // Il testo.
    ldr x1, =testo
    // Sette byte, a capo compreso.
    mov x2, #7
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
domani
```
:::
Se la stessa chiave viene usata per due messaggi la protezione crolla: lo XOR dei due testi cifrati elimina la chiave e lascia lo XOR dei due messaggi, da cui spesso si ricostruiscono entrambi. È accaduto più volte nella storia.

## Come si fa davvero

Una chiave lunga quanto il messaggio è scomoda. I cifrari moderni, come AES e ChaCha20, partono da una chiave breve, per esempio di 256 bit, e da un numero diverso per ogni messaggio, e ne ricavano una sequenza che nessuno sa distinguere dal caso. Aggiungono un codice di autenticazione, che rivela qualunque modifica.

Per scambiarsi la chiave senza essersi mai incontrati si usa la crittografia a chiave pubblica: ognuno ha una chiave da diffondere e una da tenere nascosta, e ciò che si cifra con la prima si legge soltanto con la seconda. La sicurezza poggia su problemi matematici per cui non si conosce una soluzione rapida. Un calcolatore quantistico abbastanza grande ne risolverebbe alcuni: per questo sono già in uso nuovi metodi, detti post-quantistici.

La regola pratica è una sola: gli algoritmi si prendono da una libreria conosciuta. Un cifrario inventato da soli sembra sicuro al suo autore perché l’autore non sa come romperlo.
