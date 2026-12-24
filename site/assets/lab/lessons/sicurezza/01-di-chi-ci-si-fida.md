---
titolo: Di chi ci si fida
obiettivo: Riconoscere il punto in cui un dato entra nel programma e controllarlo lì.
---
Un programma sicuro continua a comportarsi come previsto anche quando qualcuno cerca di fargli fare altro. Quasi sempre chi attacca non forza nulla: consegna al programma un dato che l’autore non aveva immaginato. La prima domanda da farsi è quindi da dove arrivano i dati.

## Il confine

Ciò che il programma ha calcolato da sé è affidabile. Tutto il resto viene da fuori: la tastiera, un file, la rete, il nome di un documento, perfino la risposta di un altro servizio. Il punto in cui questi dati entrano si chiama confine di fiducia. L’insieme dei punti di ingresso è la superficie d’attacco: meno sono, meno c’è da difendere.

## Controllare all’ingresso

Il controllo si fa una volta, al confine, prima che il dato si diffonda nel programma. La regola più solida descrive che cosa è ammesso e rifiuta tutto il resto. L’approccio opposto, un elenco di ciò che è vietato, fallisce appena qualcuno trova un caso che manca dall’elenco.

Il programma accetta un’età scritta con sole cifre, fra 0 e 130.
:::r
```esempio vista="perche"
# Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

# Riceve un testo e dà un numero, oppure NA se il testo non è ammesso.
leggi_eta <- function(testo) {
  # Il testo deve essere fatto di una, due o tre cifre, dall’inizio (^) alla fine ($).
  if (!grepl("^[0-9]{1,3}$", testo)) return(NA)
  # Ora la conversione è sicura.
  eta <- as.integer(testo)
  # Un numero può essere scritto bene e non avere senso: oltre 130 viene rifiutato.
  if (eta <= 130) eta else NA
}
# Quattro testi, uno solo corretto.
for (testo in c("42", "-5", "999", "12; esci")) {
  # Prova a leggerlo.
  eta <- leggi_eta(testo)
  # Scrive l’esito.
  cat(testo, if (is.na(eta)) "rifiutato" else "accettato", "\n")
}
```
```uscita
42 accettato 
-5 rifiutato 
999 rifiutato 
12; esci rifiutato
```
:::
:::python
```esempio vista="perche"
# Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

# Riceve un testo e dà un numero, oppure None se il testo non è ammesso.
def leggi_eta(testo):
    # Il testo deve contenere soltanto cifre, al massimo tre.
    if not (testo.isascii() and testo.isdigit() and len(testo) <= 3):
        # Rifiutato: non prova nemmeno a convertirlo.
        return None
    # Ora la conversione è sicura.
    eta = int(testo)
    # Un numero può essere scritto bene e non avere senso: oltre 130 viene rifiutato.
    return eta if eta <= 130 else None

# Quattro testi, uno solo corretto.
for testo in ("42", "-5", "999", "12; esci"):
    # Scrive l’esito.
    print(testo, "rifiutato" if leggi_eta(testo) is None else "accettato")
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::cpp
```esempio vista="perche"
// Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge optional, un valore che può mancare.
#include <optional>

// optional può contenere un numero oppure niente.
std::optional<int> leggi_eta(const std::string& testo) {
    // Un testo vuoto o troppo lungo viene rifiutato.
    if (testo.empty() || testo.size() > 3) return std::nullopt;
    // Il numero parte da zero.
    int eta = 0;
    // Esamina un carattere alla volta.
    for (char c : testo) {
        // Tutto ciò che non è una cifra viene rifiutato.
        if (c < '0' || c > '9') return std::nullopt;
        // Sposta le cifre precedenti e aggiunge la nuova.
        eta = eta * 10 + (c - '0');
    }
    // Un numero può essere scritto bene e non avere senso.
    if (eta > 130) return std::nullopt;
    // Accettato.
    return eta;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro testi, uno solo corretto.
    for (std::string testo : {"42", "-5", "999", "12; esci"})
        // Scrive l’esito.
        std::cout << testo << (leggi_eta(testo) ? " accettato" : " rifiutato") << "\n";
}
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::java
```esempio vista="perche"
// Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Integer, con la maiuscola, può valere null: qui significa «rifiutato».
    static Integer leggiEta(String testo) {
        // Un testo vuoto o troppo lungo viene rifiutato.
        if (testo.isEmpty() || testo.length() > 3) return null;
        // Il numero parte da zero.
        int eta = 0;
        // Esamina un carattere alla volta.
        for (char c : testo.toCharArray()) {
            // Tutto ciò che non è una cifra viene rifiutato.
            if (c < '0' || c > '9') return null;
            // Sposta le cifre precedenti e aggiunge la nuova.
            eta = eta * 10 + (c - '0');
        }
        // Un numero può essere scritto bene e non avere senso: oltre 130 viene rifiutato.
        return eta <= 130 ? eta : null;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Quattro testi, uno solo corretto.
        for (String testo : new String[] {"42", "-5", "999", "12; esci"})
            // Scrive l’esito.
            System.out.println(testo + (leggiEta(testo) == null ? " rifiutato" : " accettato"));
    }
}
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::assembly
```esempio vista="perche"
; Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Un’età corretta; lo zero segna la fine del testo.
buono db "42", 0
; Un numero che non può essere un’età.
grande db "999", 0
; Un testo che non è un numero.
strano db "12; esci", 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; leggi_eta: il numero scritto a rdi, oppure -1 se non è ammesso
leggi_eta:
    ; Il numero parte da zero.
    mov rax, 0
    ; La posizione del carattere.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Legge un carattere.
    movzx rdx, byte [rdi + rcx]
    ; Controlla se è lo zero finale.
    test rdx, rdx
    ; Se lo è il testo è finito.
    jz .fine
    ; Trasforma la cifra in valore.
    sub rdx, '0'
    ; Confronta con 9.
    cmp rdx, 9
    ; Fuori da 0-9 non è una cifra: rifiuta.
    ja .rifiuta
    ; Sposta le cifre precedenti.
    imul rax, 10
    ; Aggiunge la nuova.
    add rax, rdx
    ; Passa al carattere seguente.
    inc rcx
    ; Al massimo tre cifre.
    cmp rcx, 3
    ; Se non le ha superate continua.
    jbe .giro
; Il caso del rifiuto.
.rifiuta:
    ; −1 è la risposta convenuta.
    mov rax, -1
    ; Torna a chi ha chiamato.
    ret
; Il testo è finito.
.fine:
    ; Controlla quante cifre c’erano.
    test rcx, rcx
    ; Un testo vuoto viene rifiutato.
    jz .rifiuta
    ; Confronta con il massimo ammesso.
    cmp rax, 130
    ; Oltre 130 rifiuta.
    ja .rifiuta
    ; Accettato: il numero è in rax.
    ret

; Il programma comincia da qui.
_start:
    ; Il primo testo.
    mov rdi, buono
    ; Lo legge.
    call leggi_eta
    ; Conserva 42.
    mov rbx, rax
    ; Il secondo testo.
    mov rdi, grande
    ; Lo legge.
    call leggi_eta
    ; Conserva −1.
    mov r12, rax
    ; Il terzo testo.
    mov rdi, strano
    ; Lo legge.
    call leggi_eta
    ; Conserva −1.
    mov r13, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 42
r12 = -1
r13 = -1
```
:::
:::arm
```esempio vista="perche"
// Legge un’età arrivata come testo e accetta soltanto ciò che è certamente un’età.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Un’età corretta; .asciz aggiunge lo zero che segna la fine.
buono: .asciz "42"
// Un numero che non può essere un’età.
grande: .asciz "999"
// Un testo che non è un numero.
strano: .asciz "12; esci"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// leggi_eta: il numero scritto a x0, oppure -1 se non è ammesso
leggi_eta:
    // Il numero parte da zero.
    mov x1, #0
    // La posizione del carattere.
    mov x2, #0
    // Servirà per spostare le cifre.
    mov x3, #10
// L’inizio del ciclo: legge un carattere.
1:  ldrb w4, [x0, x2]
    // Lo zero segna la fine del testo.
    cbz w4, 2f
    // Trasforma la cifra in valore.
    sub w4, w4, #'0'
    // Confronta con 9.
    cmp w4, #9
    // Fuori da 0-9 non è una cifra: rifiuta.
    b.hi 3f
    // Sposta le cifre precedenti e aggiunge la nuova.
    madd x1, x1, x3, x4
    // Passa al carattere seguente.
    add x2, x2, #1
    // Al massimo tre cifre.
    cmp x2, #3
    // Se non le ha superate continua.
    b.ls 1b
// Il caso del rifiuto: −1 è la risposta convenuta.
3:  mov x0, #-1
    // Torna a chi ha chiamato.
    ret
// Il testo è finito: se era vuoto rifiuta.
2:  cbz x2, 3b
    // Confronta con il massimo ammesso.
    cmp x1, #130
    // Oltre 130 rifiuta.
    b.hi 3b
    // Accettato: il numero va in x0.
    mov x0, x1
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il primo testo.
    ldr x0, =buono
    // Lo legge.
    bl leggi_eta
    // Conserva 42.
    mov x19, x0
    // Il secondo testo.
    ldr x0, =grande
    // Lo legge.
    bl leggi_eta
    // Conserva −1.
    mov x20, x0
    // Il terzo testo.
    ldr x0, =strano
    // Lo legge.
    bl leggi_eta
    // Conserva −1.
    mov x21, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 42
x20 = -1
x21 = -1
```
:::
Il controllo riguarda tre aspetti: la forma, sole cifre; la lunghezza, al massimo tre; il significato, un valore plausibile. Dimenticarne uno lascia aperta una strada.

## Il minimo necessario

Anche un programma scritto bene può contenere un errore. Il danno dipende da ciò che il programma ha il permesso di fare. Un’applicazione che legge le previsioni del tempo non ha bisogno dei contatti né dei file personali: se non li può usare, nemmeno chi la controlla li può rubare. Il principio del privilegio minimo chiede di concedere a ogni parte soltanto ciò che le serve, per il tempo in cui le serve.

## Più difese, una dietro l’altra

Nessuna difesa è perfetta, quindi se ne dispongono diverse. Questo sito ne è un esempio: i programmi che scrivi vengono eseguiti in un ambiente separato dalla pagina; il browser riceve l’elenco dei soli indirizzi che la pagina può contattare; ogni file ha un’impronta che viene controllata prima dell’uso. Perché un attacco riesca devono cedere tutte.
