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
nome <- "ada\nOK accesso di amministratore"
cat("NO accesso di ", nome, "\n", sep = "")
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::python
```esempio vista="perche"
nome = "ada\nOK accesso di amministratore"
print("NO accesso di " + nome)
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <string>

int main() {
    std::string nome = "ada\nOK accesso di amministratore";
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
public class Main {
    public static void main(String[] args) {
        String nome = "ada\nOK accesso di amministratore";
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
section .data
inizio db "NO accesso di "
lungo_inizio equ $ - inizio
nome db "ada", 10, "OK accesso di amministratore", 10
lungo_nome equ $ - nome

section .text
global _start

_start:
    mov rax, 1
    mov rdi, 1
    mov rsi, inizio
    mov rdx, lungo_inizio
    syscall
    mov rax, 1
    mov rdi, 1
    mov rsi, nome
    mov rdx, lungo_nome
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
NO accesso di ada
OK accesso di amministratore
```
:::
:::arm
```esempio vista="sistema"
.data
inizio: .ascii "NO accesso di "
lungo_inizio = . - inizio
nome: .ascii "ada\nOK accesso di amministratore\n"
lungo_nome = . - nome

.text
.global _start

_start:
    mov x0, #1
    ldr x1, =inizio
    mov x2, #lungo_inizio
    mov x8, #64
    svc #0
    mov x0, #1
    ldr x1, =nome
    mov x2, #lungo_nome
    svc #0

    mov x0, #0
    mov x8, #93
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
innocuo <- function(testo) gsub("[[:cntrl:]]", "?", testo)
nome <- "ada\nOK accesso di amministratore"
cat("NO accesso di ", innocuo(nome), "\n", sep = "")
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::python
```esempio vista="perche"
def innocuo(testo):
    return "".join(c if c.isprintable() else "?" for c in testo)

nome = "ada\nOK accesso di amministratore"
print("NO accesso di " + innocuo(nome))
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <string>

std::string innocuo(std::string testo) {
    for (char& c : testo)
        if (static_cast<unsigned char>(c) < 32) c = '?';
    return testo;
}

int main() {
    std::string nome = "ada\nOK accesso di amministratore";
    std::cout << "NO accesso di " << innocuo(nome) << "\n";
}
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::java
```esempio vista="perche"
public class Main {
    static String innocuo(String testo) {
        return testo.replaceAll("\\p{Cntrl}", "?");
    }

    public static void main(String[] args) {
        String nome = "ada\nOK accesso di amministratore";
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
section .data
riga db "NO accesso di "
nome db "ada", 10, "OK accesso di amministratore"
lungo_nome equ $ - nome
db 10
lunga equ $ - riga

section .text
global _start

_start:
    mov rcx, 0
giro:
    cmp byte [nome + rcx], 32
    jae avanti
    mov byte [nome + rcx], '?'  ; un carattere di controllo
avanti:
    inc rcx
    cmp rcx, lungo_nome
    jl giro
    mov rax, 1
    mov rdi, 1
    mov rsi, riga
    mov rdx, lunga
    syscall

    mov rax, 60
    mov rdi, 0
    syscall
```
```uscita
NO accesso di ada?OK accesso di amministratore
```
:::
:::arm
```esempio vista="sistema"
.data
riga: .ascii "NO accesso di "
nome: .ascii "ada\nOK accesso di amministratore"
lungo_nome = . - nome
.ascii "\n"
lunga = . - riga

.text
.global _start

_start:
    ldr x1, =nome
    mov x2, #lungo_nome
    mov w4, #'?'
1:  ldrb w3, [x1]
    cmp w3, #32
    csel w3, w4, w3, lo         // un carattere di controllo
    strb w3, [x1], #1
    subs x2, x2, #1
    b.ne 1b
    mov x0, #1
    ldr x1, =riga
    mov x2, #lunga
    mov x8, #64
    svc #0

    mov x0, #0
    mov x8, #93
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
