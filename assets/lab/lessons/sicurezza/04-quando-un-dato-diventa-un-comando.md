---
titolo: Quando un dato diventa un comando
obiettivo: Capire le iniezioni e tenere separati i dati dalle istruzioni.
---
Molti programmi compongono testi che altri programmi interpreteranno: una richiesta a un database, un comando per il sistema, una pagina web, una riga di registro. In quei testi alcuni caratteri hanno un significato speciale. Se fra essi finisce, senza precauzioni, un dato arrivato da fuori, chi lo ha scritto può cambiare il significato del testo intero.

Questa famiglia di errori si chiama iniezione. Il meccanismo è sempre lo stesso: istruzioni e dati viaggiano nello stesso canale e il destinatario non può distinguerli.

## Una riga di registro falsa

Il caso più semplice riguarda un registro degli accessi, con una riga per evento. Il carattere che separa le righe è l’a capo. Se il nome dell’utente ne contiene uno, il registro riceve una riga in più, scritta da chi non dovrebbe scriverci.
:::r
```esempio vista="perche"
# Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

# Un nome che contiene un a capo e un finto messaggio.
nome <- "ada\nOK accesso di amministratore"
# Nel registro compaiono due righe, e la seconda sembra vera.
cat("NO accesso di ", nome, "\n", sep = "")
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::python
```esempio vista="perche"
# Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

# Un nome che contiene un a capo e un finto messaggio.
nome = "ada\nOK accesso di amministratore"
# Nel registro compaiono due righe, e la seconda sembra vera.
print("NO accesso di " + nome)
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::cpp
```esempio vista="perche"
// Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un nome che contiene un a capo e un finto messaggio.
    std::string nome = "ada\nOK accesso di amministratore";
    // Nel registro compaiono due righe, e la seconda sembra vera.
    std::cout << "NO accesso di " << nome << "\n";
}
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::java
```esempio vista="perche"
// Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un nome che contiene un a capo e un finto messaggio.
        String nome = "ada\nOK accesso di amministratore";
        // Nel registro compaiono due righe, e la seconda sembra vera.
        System.out.println("NO accesso di " + nome);
    }
}
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::assembly
```esempio vista="sistema"
; Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; L’inizio della riga.
inizio db "NO accesso di "
; La sua lunghezza.
lungo_inizio equ $ - inizio
; Un nome che contiene il codice 10, cioè un a capo, e un finto messaggio.
nome db "ada", 10, "OK accesso di amministratore", 10
; La sua lunghezza.
lungo_nome equ $ - nome

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’inizio della riga.
    mov rsi, inizio
    ; Quanti byte.
    mov rdx, lungo_inizio
    ; Passa la richiesta.
    syscall
    ; Di nuovo scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; Il nome, così com’è arrivato.
    mov rsi, nome
    ; Quanti byte.
    mov rdx, lungo_nome
    ; Compaiono due righe, e la seconda sembra vera.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::arm
```esempio vista="sistema"
// Scrive in un registro il nome ricevuto, senza controllarlo: chi lo ha scelto è riuscito ad aggiungere una riga falsa.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// L’inizio della riga.
inizio: .ascii "NO accesso di "
// La sua lunghezza.
lungo_inizio = . - inizio
// Un nome che contiene un a capo e un finto messaggio.
nome: .ascii "ada\nOK accesso di amministratore\n"
// La sua lunghezza.
lungo_nome = . - nome

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Sullo schermo.
    mov x0, #1
    // L’inizio della riga.
    ldr x1, =inizio
    // Quanti byte.
    mov x2, #lungo_inizio
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Passa la richiesta.
    svc #0
    // Di nuovo sullo schermo.
    mov x0, #1
    // Il nome, così com’è arrivato.
    ldr x1, =nome
    // Quanti byte.
    mov x2, #lungo_nome
    // Compaiono due righe, e la seconda sembra vera.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
C’è stato un solo accesso, respinto. Chi legge il registro ne vede due, e il secondo sembra riuscito.

## Rendere innocuo il dato

La cura consiste nel togliere ai caratteri speciali il loro significato, nel momento in cui il dato entra nel testo. Qui i caratteri di controllo, quelli con un codice minore di 32, diventano punti interrogativi.
:::r
```esempio vista="perche"
# Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

# [[:cntrl:]] indica i caratteri di controllo, come l’a capo: diventano punti interrogativi.
innocuo <- function(testo) gsub("[[:cntrl:]]", "?", testo)
# Lo stesso nome di prima.
nome <- "ada\nOK accesso di amministratore"
# Ora il registro contiene una riga sola.
cat("NO accesso di ", innocuo(nome), "\n", sep = "")
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::python
```esempio vista="perche"
# Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

# Riceve un testo di cui non ci si fida.
def innocuo(testo):
    # Tiene i caratteri che si possono mostrare e sostituisce gli altri, come l’a capo.
    return "".join(c if c.isprintable() else "?" for c in testo)

# Lo stesso nome di prima.
nome = "ada\nOK accesso di amministratore"
# Ora il registro contiene una riga sola.
print("NO accesso di " + innocuo(nome))
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::cpp
```esempio vista="perche"
// Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Riceve una copia del testo di cui non ci si fida.
std::string innocuo(std::string testo) {
    // Esamina ogni carattere; & permette di cambiarlo.
    for (char& c : testo)
        // I codici minori di 32 sono caratteri di controllo, come l’a capo.
        if (static_cast<unsigned char>(c) < 32) c = '?';
    // Restituisce il testo ripulito.
    return testo;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Lo stesso nome di prima.
    std::string nome = "ada\nOK accesso di amministratore";
    // Ora il registro contiene una riga sola.
    std::cout << "NO accesso di " << innocuo(nome) << "\n";
}
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::java
```esempio vista="perche"
// Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve un testo di cui non ci si fida.
    static String innocuo(String testo) {
        // \\p{Cntrl} indica i caratteri di controllo, come l’a capo: diventano punti interrogativi.
        return testo.replaceAll("\\p{Cntrl}", "?");
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Lo stesso nome di prima.
        String nome = "ada\nOK accesso di amministratore";
        // Ora il registro contiene una riga sola.
        System.out.println("NO accesso di " + innocuo(nome));
    }
}
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::assembly
```esempio vista="sistema"
; Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; L’inizio della riga.
riga db "NO accesso di "
; Il nome, con il suo a capo.
nome db "ada", 10, "OK accesso di amministratore"
; Quanti caratteri contiene.
lungo_nome equ $ - nome
; L’a capo vero, alla fine.
db 10
; La lunghezza dell’intera riga.
lunga equ $ - riga

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La posizione nel nome.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Confronta il carattere con 32: sotto ci sono i caratteri di controllo.
    cmp byte [nome + rcx], 32
    ; Da 32 in su va bene.
    jae avanti
    ; Un carattere di controllo diventa un punto interrogativo.
    mov byte [nome + rcx], '?'
; Il carattere è a posto.
avanti:
    ; Passa al seguente.
    inc rcx
    ; Confronta con la lunghezza.
    cmp rcx, lungo_nome
    ; Se ne restano ripete.
    jl giro
    ; Richiesta numero 1: scrivere.
    mov rax, 1
    ; Sullo schermo.
    mov rdi, 1
    ; L’intera riga.
    mov rsi, riga
    ; Quanti byte.
    mov rdx, lunga
    ; Ora compare una riga sola.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::arm
```esempio vista="sistema"
// Scrive lo stesso nome dopo avere sostituito i caratteri di controllo: la riga falsa non può più nascere.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// L’inizio della riga.
riga: .ascii "NO accesso di "
// Il nome, con il suo a capo.
nome: .ascii "ada\nOK accesso di amministratore"
// Quanti caratteri contiene.
lungo_nome = . - nome
// L’a capo vero, alla fine.
.ascii "\n"
// La lunghezza dell’intera riga.
lunga = . - riga

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del nome.
    ldr x1, =nome
    // Quanti caratteri restano.
    mov x2, #lungo_nome
    // Il carattere che sostituirà quelli pericolosi.
    mov w4, #'?'
// L’inizio del ciclo: legge un carattere.
1:  ldrb w3, [x1]
    // Lo confronta con 32: sotto ci sono i caratteri di controllo.
    cmp w3, #32
    // Se è un carattere di controllo sceglie il punto interrogativo.
    csel w3, w4, w3, lo
    // Lo riscrive e avanza.
    strb w3, [x1], #1
    // Un carattere in meno.
    subs x2, x2, #1
    // Se ne restano ripete.
    b.ne 1b
    // Sullo schermo.
    mov x0, #1
    // L’intera riga.
    ldr x1, =riga
    // Quanti byte.
    mov x2, #lunga
    // Richiesta numero 64: scrivere.
    mov x8, #64
    // Ora compare una riga sola.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
## Una strada migliore: due canali

Sostituire i caratteri richiede di conoscerli tutti, e ogni destinatario ha i propri. Quando è possibile conviene consegnare istruzioni e dati separatamente, così che la confusione non possa nascere.

| Destinatario | Forma pericolosa | Forma sicura |
|---|---|---|
| database | incollare il dato nella richiesta | richiesta con segnaposto, dati a parte |
| comando di sistema | una sola stringa interpretata dalla shell | programma ed elenco degli argomenti |
| pagina web | inserire il dato come HTML | inserirlo come testo |
| percorso di un file | unire cartella e nome ricevuto | risolvere il percorso e verificare che resti nella cartella |
:::python
In Python: `cursore.execute("SELECT * FROM utenti WHERE nome = ?", (nome,))` per un database, `subprocess.run(["programma", nome])` per un comando. L’esempio completo si trova nella raccolta, tema «Codice sicuro».
:::
:::java
In Java: `PreparedStatement` per un database, `new ProcessBuilder("programma", nome)` per un comando.
:::
:::cpp
In C++: le funzioni con parametri della libreria del database, mai `system` con un testo composto.
:::
:::r
In R: `DBI::dbGetQuery(db, "SELECT * FROM utenti WHERE nome = ?", params = list(nome))` per un database, `system2("programma", shQuote(nome))` per un comando. `eval(parse(text = ...))` su un testo ricevuto va sempre evitato.
:::
:::assembly arm
In questo livello la separazione esiste già: `write` riceve un indirizzo e una lunghezza, quindi nessun byte del testo può fargli credere che il testo sia finito. L’a capo inganna chi legge dopo.
:::
## I dati che diventano istruzioni

Il principio vale fino in fondo. Anche un file di configurazione, un modello di documento o un messaggio per un assistente automatico possono contenere istruzioni travestite da dati. La domanda utile è sempre la stessa: chi interpreterà questo testo, e quali caratteri o frasi hanno per lui un significato speciale?
