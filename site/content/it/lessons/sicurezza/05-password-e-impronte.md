---
titolo: Password e impronte
obiettivo: Conservare una password senza conoscerla e confrontarla senza rivelarla.
---
Un servizio deve riconoscere la password di un utente e non dovrebbe mai possederla: se l’archivio viene rubato, le password in chiaro aprono anche gli altri siti in cui la stessa persona le ha usate. La soluzione si basa su una funzione che si calcola in un solo verso.

## Una funzione a senso unico

Una funzione hash trasforma un testo di qualunque lunghezza in un numero di lunghezza fissa, l’impronta. Lo stesso testo dà sempre la stessa impronta, un testo appena diverso ne dà una del tutto diversa. Il servizio conserva l’impronta e, a ogni accesso, calcola quella della password ricevuta e confronta.

Il programma mostra il comportamento con FNV, una funzione hash breve, adatta alle tabelle e del tutto inadatta alla sicurezza: è facile costruire testi con l’impronta voluta.
:::r
```esempio vista="perche"
# Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

# Riceve un testo e dà la sua impronta di 32 bit.
fnv <- function(testo) {
  # Il valore di partenza previsto dal metodo FNV.
  h <- 2166136261
  # Esamina un byte alla volta.
  for (byte in as.integer(charToRaw(testo))) {
    # XOR fra gli ultimi 16 bit e il byte.
    basso <- bitwXor(as.integer(h %% 65536), byte)
    # Rimette il risultato al suo posto.
    h <- h - h %% 65536 + basso
    # Moltiplica per un numero fisso e tiene 32 bit; il calcolo è diviso in due per non perdere cifre.
    h <- ((h %% 65536) * 16777619 + (h %/% 65536 * 16777619) %% 65536 * 65536) %% 2^32
  }
  # Scrive il risultato in base sedici.
  sprintf("%04X%04X", as.integer(h %/% 65536), as.integer(h %% 65536))
}
# La prima parola.
fnv("gatto")
# Cambia una lettera e l’impronta diventa del tutto diversa.
fnv("gatta")
```
```uscita
[1] "B7BC03CE"
[1] "B1BBFA5C"
```
:::
:::python
```esempio vista="bit"
# Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

# Riceve un testo e dà la sua impronta di 32 bit.
def fnv(testo):
    # Il valore di partenza previsto dal metodo FNV.
    h = 2166136261
    # Esamina un byte alla volta.
    for byte in testo.encode():
        # XOR con il byte, poi moltiplica per un numero fisso e tiene 32 bit.
        h = (h ^ byte) * 16777619 % 2**32
    # Scrive il risultato in base sedici, con otto cifre.
    return f"{h:08X}"

# La prima parola.
print("gatto", fnv("gatto"))
# Cambia una lettera e l’impronta diventa del tutto diversa.
print("gatta", fnv("gatta"))
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::cpp
```esempio vista="bit"
// Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge i tipi interi con un numero di bit preciso.
#include <cstdint>

// Riceve un testo e dà la sua impronta di 32 bit.
std::uint32_t fnv(const std::string& testo) {
    // Il valore di partenza previsto dal metodo FNV; u indica un numero senza segno.
    std::uint32_t h = 2166136261u;
    // XOR con ogni byte, poi moltiplica per un numero fisso: ciò che supera 32 bit si perde, come previsto.
    for (unsigned char byte : testo) h = (h ^ byte) * 16777619u;
    // Restituisce l’impronta.
    return h;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Due parole che differiscono per una lettera.
    for (std::string testo : {"gatto", "gatta"})
        // Le due impronte, in base sedici con otto cifre, sono del tutto diverse.
        std::cout << testo << " " << std::hex << std::uppercase << std::setfill('0') << std::setw(8) << fnv(testo) << "\n";
}
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::java
```esempio vista="bit"
// Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve un testo e dà la sua impronta di 32 bit.
    static int fnv(String testo) {
        // Il valore di partenza previsto dal metodo FNV; (int) ne tiene 32 bit.
        int h = (int) 2166136261L;
        // XOR con ogni carattere, poi moltiplica per un numero fisso: ciò che supera 32 bit si perde, come previsto.
        for (int i = 0; i < testo.length(); i++) h = (h ^ testo.charAt(i)) * 16777619;
        // Restituisce l’impronta.
        return h;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Due parole che differiscono per una lettera.
        for (String testo : new String[] {"gatto", "gatta"})
            // Le due impronte, in base sedici con otto cifre, sono del tutto diverse.
            System.out.println(testo + " " + String.format("%08X", fnv(testo)));
    }
}
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::assembly
```esempio vista="bit"
; Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; La prima parola; lo zero segna la fine.
uno db "gatto", 0
; La seconda, che differisce per una lettera.
due db "gatta", 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; fnv: impronta a 32 bit del testo che comincia a rdi
fnv:
    ; Il valore di partenza previsto dal metodo FNV.
    mov eax, 2166136261
; L’inizio del ciclo.
.giro:
    ; Legge un byte.
    movzx ecx, byte [rdi]
    ; Passa al seguente.
    inc rdi
    ; Controlla se è lo zero finale.
    test ecx, ecx
    ; Se lo è ha finito.
    jz .fine
    ; XOR con il byte.
    xor eax, ecx
    ; Moltiplica per un numero fisso e tiene 32 bit.
    imul eax, eax, 16777619
    ; Continua.
    jmp .giro
; La fine del testo.
.fine:
    ; L’impronta è in eax.
    ret

; Il programma comincia da qui.
_start:
    ; La prima parola.
    mov rdi, uno
    ; Ne calcola l’impronta.
    call fnv
    ; La conserva.
    mov rbx, rax
    ; La seconda parola.
    mov rdi, due
    ; Ne calcola l’impronta.
    call fnv
    ; È del tutto diversa dalla prima.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 3082552270
r12 = 2981886556
```
:::
:::arm
```esempio vista="bit"
// Calcola l’impronta di due parole quasi uguali. È un’impronta didattica, veloce: per le password servono funzioni lente.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// La prima parola; .asciz aggiunge lo zero che segna la fine.
uno: .asciz "gatto"
// La seconda, che differisce per una lettera.
due: .asciz "gatta"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// fnv: impronta a 32 bit del testo che comincia a x0
fnv:
    // Il valore di partenza previsto dal metodo FNV.
    ldr w1, =2166136261
    // Il numero per cui moltiplicare.
    ldr w2, =16777619
// L’inizio del ciclo: legge un byte e avanza.
1:  ldrb w3, [x0], #1
    // Lo zero segna la fine del testo.
    cbz w3, 2f
    // XOR con il byte.
    eor w1, w1, w3
    // Moltiplica e tiene 32 bit.
    mul w1, w1, w2
    // Continua.
    b 1b
// L’impronta va in w0.
2:  mov w0, w1
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // La prima parola.
    ldr x0, =uno
    // Ne calcola l’impronta.
    bl fnv
    // La conserva.
    mov w19, w0
    // La seconda parola.
    ldr x0, =due
    // Ne calcola l’impronta.
    bl fnv
    // È del tutto diversa dalla prima.
    mov w20, w0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 3082552270
x20 = 2981886556
```
:::
## Il sale e la lentezza

Chi ruba un archivio di impronte può calcolare quelle delle password più comuni e cercare le corrispondenze. Due accorgimenti rendono il lavoro molto più lungo.

Il **sale** è un valore casuale, diverso per ogni utente, unito alla password prima del calcolo e conservato accanto all’impronta. Due persone con la stessa password hanno impronte diverse, e un elenco preparato in anticipo non serve più: bisogna ricominciare per ciascun utente.

La **lentezza** è voluta. Le funzioni per le password, come Argon2, scrypt, bcrypt e PBKDF2, ripetono il calcolo migliaia di volte e alcune occupano anche molta memoria. Per chi accede un decimo di secondo in più passa inosservato, per chi deve provare un miliardo di password diventano anni.

Non si scrive mai una propria funzione per le password: si usa una di queste, dalla libreria del linguaggio o da una libreria conosciuta.

## Confrontare senza fretta

Un confronto ordinario si ferma alla prima differenza. Misurando il tempo di molte risposte si può capire quanti caratteri iniziali erano giusti, e indovinare un codice un carattere alla volta. Il confronto a tempo costante esamina sempre tutto e accumula le differenze.
:::r
```esempio vista="lavoro"
# Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

# Riceve due testi.
uguali <- function(a, b) {
  # Trasforma il primo in byte.
  a <- as.integer(charToRaw(a))
  # Trasforma il secondo.
  b <- as.integer(charToRaw(b))
  # Lunghezze diverse: non possono essere uguali.
  if (length(a) != length(b)) return(FALSE)
  # Qui si raccolgono le differenze.
  differenze <- 0L
  # XOR dà zero se i byte sono uguali, OR accumula: il ciclo non si ferma alla prima differenza.
  for (i in seq_along(a)) differenze <- bitwOr(differenze, bitwXor(a[i], b[i]))
  # Zero significa nessuna differenza.
  differenze == 0L
}
# Uguali, diversi all’inizio, diversi alla fine: il tempo è lo stesso.
c(uguali("a1b2c3", "a1b2c3"), uguali("a1b2c3", "x1b2c3"), uguali("a1b2c3", "a1b2cX"))
```
```uscita
[1]  TRUE FALSE FALSE
```
:::
:::python
```esempio vista="lavoro"
# Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

# Riceve due testi.
def uguali(a, b):
    # Lunghezze diverse: non possono essere uguali.
    if len(a) != len(b):
        # Risponde subito.
        return False
    # Qui si raccolgono le differenze.
    differenze = 0
    # zip() dà una coppia di byte alla volta.
    for x, y in zip(a.encode(), b.encode()):
        # XOR dà zero se i byte sono uguali, OR accumula: il ciclo non si ferma alla prima differenza.
        differenze |= x ^ y
    # Zero significa nessuna differenza.
    return differenze == 0

# Uguali, diversi all’inizio, diversi alla fine: il tempo è lo stesso.
print(uguali("a1b2c3", "a1b2c3"), uguali("a1b2c3", "x1b2c3"), uguali("a1b2c3", "a1b2cX"))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="lavoro"
// Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Riceve due testi.
bool uguali(const std::string& a, const std::string& b) {
    // Lunghezze diverse: non possono essere uguali.
    if (a.size() != b.size()) return false;
    // Qui si raccolgono le differenze.
    int differenze = 0;
    // XOR dà zero se i caratteri sono uguali, OR accumula: il ciclo non si ferma alla prima differenza.
    for (std::size_t i = 0; i < a.size(); ++i) differenze |= a[i] ^ b[i];
    // Zero significa nessuna differenza.
    return differenze == 0;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Uguali, diversi all’inizio, diversi alla fine: il tempo è lo stesso.
    std::cout << std::boolalpha << uguali("a1b2c3", "a1b2c3") << " " << uguali("a1b2c3", "x1b2c3") << " " << uguali("a1b2c3", "a1b2cX") << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="lavoro"
// Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve due testi.
    static boolean uguali(String a, String b) {
        // Lunghezze diverse: non possono essere uguali.
        if (a.length() != b.length()) return false;
        // Qui si raccolgono le differenze.
        int differenze = 0;
        // XOR dà zero se i caratteri sono uguali, OR accumula: il ciclo non si ferma alla prima differenza.
        for (int i = 0; i < a.length(); i++) differenze |= a.charAt(i) ^ b.charAt(i);
        // Zero significa nessuna differenza.
        return differenze == 0;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Uguali, diversi all’inizio, diversi alla fine: il tempo è lo stesso.
        System.out.println(uguali("a1b2c3", "a1b2c3") + " " + uguali("a1b2c3", "x1b2c3") + " " + uguali("a1b2c3", "a1b2cX"));
    }
}
```
```uscita
true false false
```
:::
:::assembly
```esempio vista="lavoro"
; Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il codice giusto.
giusto db "a1b2c3"
; Un tentativo sbagliato.
prova db "x1b2c3"

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; uguali: 1 se i sei byte a rdi e rsi coincidono; compie sempre sei giri
uguali:
    ; Qui si raccolgono le differenze.
    mov rax, 0
    ; La posizione del carattere.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Legge un carattere del primo.
    mov dl, [rdi + rcx]
    ; XOR con quello del secondo: zero se sono uguali.
    xor dl, [rsi + rcx]
    ; OR accumula: una differenza resta per sempre.
    or al, dl
    ; Passa al carattere seguente.
    inc rcx
    ; Confronta con 6.
    cmp rcx, 6
    ; Ripete sempre sei volte, qualunque cosa abbia trovato.
    jl .giro
    ; Controlla se ci sono state differenze.
    test al, al
    ; setz scrive 1 se non ce ne sono.
    setz al
    ; Riempie di zeri il resto del registro.
    movzx rax, al
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il codice giusto…
    mov rdi, giusto
    ; … confrontato con sé stesso.
    mov rsi, giusto
    ; Chiama la funzione.
    call uguali
    ; Conserva 1: uguali.
    mov rbx, rax
    ; Il codice giusto…
    mov rdi, giusto
    ; … e un tentativo che sbaglia già il primo carattere.
    mov rsi, prova
    ; Il tempo impiegato è lo stesso.
    call uguali
    ; Conserva 0: diversi.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 1
r12 = 0
```
:::
:::arm
```esempio vista="lavoro"
// Confronta due codici segreti impiegando sempre lo stesso tempo, dovunque si trovi la prima differenza.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il codice giusto.
giusto: .ascii "a1b2c3"
// Un tentativo sbagliato.
prova: .ascii "x1b2c3"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// uguali: 1 se i sei byte a x0 e x1 coincidono; compie sempre sei giri
uguali:
    // Sei caratteri da confrontare.
    mov x2, #6
    // Qui si raccolgono le differenze.
    mov w3, #0
// L’inizio del ciclo: legge un carattere del primo.
1:  ldrb w4, [x0], #1
    // Legge quello del secondo.
    ldrb w5, [x1], #1
    // XOR: zero se sono uguali.
    eor w4, w4, w5
    // OR accumula: una differenza resta per sempre.
    orr w3, w3, w4
    // Un carattere in meno.
    subs x2, x2, #1
    // Ripete sempre sei volte, qualunque cosa abbia trovato.
    b.ne 1b
    // Controlla se ci sono state differenze.
    cmp w3, #0
    // 1 se non ce ne sono.
    cset x0, eq
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il codice giusto…
    ldr x0, =giusto
    // … confrontato con sé stesso.
    ldr x1, =giusto
    // Chiama la funzione.
    bl uguali
    // Conserva 1: uguali.
    mov x19, x0
    // Il codice giusto…
    ldr x0, =giusto
    // … e un tentativo che sbaglia già il primo carattere.
    ldr x1, =prova
    // Il tempo impiegato è lo stesso.
    bl uguali
    // Conserva 0: diversi.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 1
x20 = 0
```
:::
La vista **Lavoro** conferma che il numero dei passaggi è lo stesso ovunque si trovi la differenza.

## Fuori dal codice

Una password robusta è lunga, più che complicata, e diversa per ogni servizio: un gestore di password le ricorda al posto nostro. Un secondo fattore, come un codice generato dal telefono o una chiave fisica, protegge anche quando la password è stata scoperta. Nel codice, infine, non si scrivono mai segreti: finirebbero nella cronologia del progetto, dove restano anche dopo averli cancellati.
