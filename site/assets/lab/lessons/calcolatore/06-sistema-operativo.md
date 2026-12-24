---
titolo: Il sistema operativo
obiettivo: Seguire una richiesta fino al kernel e distinguere le due specie di eccezioni.
---
Su un computer lavorano insieme decine di programmi, con un solo schermo, un solo disco e pochi processori. Il sistema operativo distribuisce queste risorse e impedisce ai programmi di danneggiarsi a vicenda.

## Il processo

Un programma in esecuzione si chiama processo. All’avvio il sistema operativo copia le istruzioni nella RAM, prepara lo stack e lo heap, poi scrive nel contatore di programma l’indirizzo della prima istruzione.

Il processo che nasce dipende dal linguaggio.

:::python r
Quando si esegue uno script il processo è l’interprete: lo script è un file di testo, che l’interprete apre e legge. Per il sistema operativo è un documento come un altro.
:::
:::java
Quando si esegue un programma in Java il processo è la macchina virtuale: il bytecode è un file, che la macchina virtuale apre e legge.
:::
:::cpp assembly arm
Il file eseguibile contiene già il codice macchina, quindi il processo è il programma stesso.
:::

Ogni processo vede una memoria tutta sua: gli indirizzi che usa vengono tradotti dal processore, secondo tabelle preparate dal sistema operativo, negli indirizzi reali della RAM. Un processo non può quindi leggere la memoria di un altro. Quando i processi sono più numerosi dei processori, ciascuno lavora per pochi millesimi di secondo e poi cede il posto: l’alternanza è così rapida da sembrare contemporanea.

## Chiedere un servizio

Il processore ha due modi di lavorare. In modalità utente, quella dei programmi, le istruzioni che comandano i dispositivi sono vietate. In modalità privilegiata, riservata al nucleo del sistema operativo, il kernel, sono tutte permesse. Per stampare, leggere un file o usare la rete un programma deve chiedere al kernel, con un’istruzione apposita: è la chiamata di sistema.

:::assembly
In x86-64 l’istruzione è `syscall`. Il numero del servizio va in `rax`, gli argomenti in `rdi`, `rsi`, `rdx`.

```esempio vista=sistema
; Chiede al sistema operativo di scrivere un testo: il programma da solo non può raggiungere lo schermo.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; I caratteri del testo; 10 manda a capo.
    testo db "Ciao", 10
    ; La sua lunghezza.
    lunghezza equ $ - testo

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il numero del servizio: 1 è scrivere.
    mov rax, 1
    ; Dove: 1 è lo schermo.
    mov rdi, 1
    ; L’indirizzo del testo.
    mov rsi, testo
    ; Quanti byte.
    mov rdx, lunghezza
    ; Il processore passa al sistema operativo, che scrive e poi torna qui.
    syscall

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```uscita
Ciao
```

Durante `syscall` il processore conserva `rip` in `rcx` e i flag in `r11`, passa alla modalità privilegiata e salta al kernel. Il kernel controlla che gli indirizzi appartengano al programma, compie il lavoro e restituisce il controllo. In `rax` lascia un risultato: quanti byte ha scritto, oppure un numero negativo che indica l’errore.
:::
:::arm
Sui processori ARM l’istruzione è `svc #0`. Il numero del servizio va in `x8`, gli argomenti in `x0`, `x1`, `x2`.

```esempio vista=sistema
// Chiede al sistema operativo di scrivere un testo: il programma da solo non può raggiungere lo schermo.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// I caratteri del testo; \n manda a capo.
testo:  .ascii "Ciao\n"
        // La sua lunghezza.
        lunghezza = . - testo

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Dove: 1 è lo schermo.
    mov x0, #1
    // L’indirizzo del testo.
    ldr x1, =testo
    // Quanti byte.
    mov x2, #lunghezza
    // Il numero del servizio: 64 è scrivere.
    mov x8, #64
    // Il processore passa al sistema operativo, che scrive e poi torna qui.
    svc #0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```uscita
Ciao
```

ARM chiama livelli le modalità di lavoro: i programmi stanno al livello EL0, il kernel al livello EL1. Durante `svc` il processore conserva il `pc` e i flag in due registri riservati al kernel, sale a EL1 e salta all’indirizzo stabilito dal sistema. Il kernel controlla che gli indirizzi appartengano al programma, compie il lavoro e restituisce il controllo. In `x0` lascia un risultato: quanti byte ha scritto, oppure un numero negativo che indica l’errore.
:::
:::python cpp java r
Nei linguaggi ad alto livello la chiamata è nascosta dentro una funzione di libreria. La funzione che stampa compie tre passaggi: trasforma i valori in caratteri, li raccoglie in un’area di memoria detta buffer, consegna il buffer al kernel.
:::

:::python
```esempio vista=sistema
# Scrive due testi e un totale: mostra quando il programma si rivolge davvero al sistema operativo.

# end="" evita di andare a capo: il testo resta in attesa in una memoria di passaggio.
print("Carico i dati", end="")
# Il fine riga fa partire la richiesta di scrivere.
print("...")
# Un calcolo non ha bisogno del sistema operativo.
totale = 12 + 30
# Un’altra scrittura, un’altra richiesta.
print("Totale:", totale)
```
```uscita
Carico i dati...
Totale: 42
```

Verso lo schermo il buffer parte alla fine di ogni riga, quindi le prime due istruzioni producono una sola chiamata.
:::
:::cpp
```esempio vista=sistema
// Scrive due testi e un totale: mostra quando il programma si rivolge davvero al sistema operativo.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il testo resta in attesa in una memoria di passaggio.
    std::cout << "Carico i dati";
    // Anche questo, finché non serve mostrarlo.
    std::cout << "...\n";
    // Un calcolo non ha bisogno del sistema operativo.
    int totale = 12 + 30;
    // std::endl va a capo e chiede di scrivere subito tutto.
    std::cout << "Totale: " << totale << std::endl;
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Carico i dati...
Totale: 42
```

Verso lo schermo il buffer parte alla fine di ogni riga, quindi le prime due istruzioni producono una sola chiamata. Verso un file parte quando è pieno: `std::endl` lo consegna ogni volta, `"\n"` si limita ad andare a capo, e con migliaia di righe la seconda forma è molto più veloce.
:::
:::java
```esempio vista=sistema
// Scrive due testi e un totale: mostra quando il programma si rivolge davvero al sistema operativo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Scrive senza andare a capo.
        System.out.print("Carico i dati");
        // Aggiunge il resto e va a capo.
        System.out.println("...");
        // Un calcolo non ha bisogno del sistema operativo.
        int totale = 12 + 30;
        // Un’altra scrittura, un’altra richiesta.
        System.out.println("Totale: " + totale);
    }
}
```
```uscita
Carico i dati...
Totale: 42
```

`System.out` consegna il testo alla fine di ogni istruzione, anche quando la riga non è completa: qui le chiamate sono tre. Un programma che stampa migliaia di righe le raccoglie prima in uno `StringBuilder` e le consegna insieme.
:::
:::r
```esempio vista=sistema
# Scrive due testi e un totale: mostra quando il programma si rivolge davvero al sistema operativo.

# Scrive senza andare a capo.
cat("Carico i dati")
# Aggiunge il resto e va a capo.
cat("...\n")
# Un calcolo non ha bisogno del sistema operativo.
totale <- 12 + 30
# Un’altra scrittura, un’altra richiesta.
cat("Totale:", totale, "\n")
```
```uscita
Carico i dati...
Totale: 42 
```

R non aspetta la fine della riga: ogni `cat` consegna subito il proprio testo.
:::

:::python cpp java r
Il buffer esiste perché ogni chiamata di sistema costa centinaia di volte più di una somma: conviene consegnare molti caratteri insieme. Se un programma si interrompe all’improvviso, ciò che era ancora nel buffer può andare perduto.
:::

## I file

Un file è una sequenza di byte sul disco, con un nome in una cartella. Per usarlo si chiede al kernel di aprirlo; in cambio si riceve un numero, il descrittore, che identifica il file nelle richieste seguenti. Anche qui la libreria usa un buffer: alla prima lettura chiede un blocco intero, mentre ciò che si scrive si accumula. Quando il file si chiude, quello che restava nel buffer viene consegnato al kernel, che lo scrive sul disco. Tre descrittori esistono dall’inizio: 0 per la tastiera, 1 per lo schermo, 2 per i messaggi di errore.

:::python
```esempio vista=sistema
# Scrive un file e lo rilegge: ogni passaggio è una richiesta al sistema operativo.

# Chiede di aprire il file per scriverlo.
with open("misure.txt", "w") as f:
    # Prepara il testo da scrivere.
    f.write("12\n15\n")
# Il primo blocco è finito e il file è stato chiuso; ora chiede di aprirlo per leggerlo.
with open("misure.txt") as f:
    # Legge tutto e lo divide in parole.
    righe = f.read().split()
# Scrive l’elenco ottenuto.
print(righe)
```
```uscita
['12', '15']
```

`with` chiude il file alla fine del blocco, anche se nel frattempo avviene un errore.
:::
:::cpp
```esempio vista=sistema
// Scrive un file e lo rilegge: ogni passaggio è una richiesta al sistema operativo.

// Aggiunge la lettura e la scrittura dei file.
#include <fstream>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un blocco a sé: alla sua fine il file viene chiuso.
    {
        // Chiede di aprire il file per scriverlo.
        std::ofstream uscita("misure.txt");
        // Prepara il testo da scrivere.
        uscita << "12\n15\n";
    }
    // Chiede di aprire lo stesso file per leggerlo.
    std::ifstream ingresso("misure.txt");
    // Il primo numero.
    int a = 0;
    // Il secondo.
    int b = 0;
    // Li legge dal file.
    ingresso >> a >> b;
    // Ne scrive la somma.
    std::cout << a + b << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
27
```

Il file aperto in scrittura si chiude quando la variabile esce dal suo blocco: per questo la lettura che segue trova i dati.
:::
:::java
```esempio vista=sistema
// Scrive un file e lo rilegge: ogni passaggio è una richiesta al sistema operativo.

// Rende disponibili le operazioni sui file.
import java.nio.file.Files;
// Rende disponibile Path, il nome di un file.
import java.nio.file.Path;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws Exception {
        // Il nome del file.
        Path file = Path.of("misure.txt");
        // Chiede di crearlo e di scrivervi il testo.
        Files.writeString(file, "12\n15\n");
        // Chiede di aprirlo e di leggerlo tutto.
        String contenuto = Files.readString(file);
        // trim() toglie l’ultimo a capo, replace() sostituisce quello in mezzo.
        System.out.println(contenuto.trim().replace("\n", " e "));
    }
}
```
```uscita
12 e 15
```
:::
:::r
```esempio vista=sistema
# Scrive un file e lo rilegge: ogni passaggio è una richiesta al sistema operativo.

# Crea il file con due righe.
writeLines(c("12", "15"), "misure.txt")
# Lo rilegge: ogni riga diventa un testo.
righe <- readLines("misure.txt")
# Trasforma i testi in numeri.
misure <- as.numeric(righe)
# Ne scrive la somma.
print(sum(misure))
```
```uscita
[1] 27
```
:::

Nel laboratorio il browser svolge il ruolo del sistema operativo: ogni programma ha una memoria separata, i file restano nella pagina e una pagina non può leggere il disco. La regola è la stessa, un programma ottiene soltanto ciò che chiede e che gli viene concesso.

## Tre modi di entrare nel kernel

Dalla modalità utente si passa alla modalità kernel in tre casi. Il primo è la chiamata di sistema, voluta dal programma. Il secondo è l’interruzione, che arriva dall’esterno: un tasto premuto, un dato pronto dal disco, l’orologio che segnala la fine del turno di un processo. Il terzo è l’eccezione, che nasce dall’istruzione in corso quando non può essere completata. In ogni caso il processore conserva il punto a cui è arrivato e salta a un indirizzo scelto dal kernel all’avvio.

## Le eccezioni

La stessa parola indica due meccanismi diversi, che si incontrano spesso insieme.

| Aspetto | Eccezione del processore | Eccezione del linguaggio |
|---|---|---|
| Chi la segnala | la CPU, durante un’istruzione | l’interprete, la macchina virtuale, la libreria o il programma |
| Dove passa | dal kernel, che ha preparato una tabella con una voce per ogni caso | dalle funzioni in corso, a ritroso, una dopo l’altra |
| Chi la gestisce | il kernel | il primo blocco adatto, `except` o `catch` |
| Se nessuno la gestisce | il processo riceve un segnale e viene chiuso | il programma termina con un messaggio |

Un indirizzo che non appartiene al programma fa scattare un’eccezione del processore, che Linux chiama «segmentation fault». Su x86-64 lo stesso accade con una divisione fra interi per zero; un processore ARM, come quello di un telefono, dà invece 0 e prosegue. Alcune eccezioni del processore fanno parte del funzionamento normale: quando un programma usa per la prima volta una pagina di memoria, di solito 4096 byte, la CPU segnala che manca, il kernel la assegna e l’istruzione riparte da capo.

:::python
Python controlla indici e divisori prima di usarli, quindi l’errore diventa un’eccezione del linguaggio, con un messaggio che indica la riga.

```esempio vista=sistema
# Una divisione per zero nasce in una funzione e risale fino a chi sa gestirla.

# Calcola la media dei valori ricevuti.
def media(valori):
    # Con un elenco vuoto qui si divide per zero.
    return sum(valori) / len(valori)

# Prepara una riga con il nome e la media.
def scheda(nome, valori):
    # Chiama media: se fallisce, l’errore attraversa anche questa funzione.
    return nome + ": " + str(media(valori))

try:
    # Un caso normale.
    print(scheda("Ada", [28, 30]))
    # Leo non ha voti: qui comincia l’errore.
    print(scheda("Leo", []))
# L’errore si ferma qui.
except ZeroDivisionError:
    # Il programma prosegue con una risposta sensata.
    print("Leo non ha voti")
```
```uscita
Ada: 29.0
Leo non ha voti
```

L’eccezione nasce in `media`, che non la gestisce; passa a `scheda`, che non la gestisce; raggiunge lo script, dove `except` la raccoglie. I due riquadri spariscono dallo stack e il programma prosegue. Il kernel interviene soltanto per scrivere sullo schermo.
:::
:::cpp
In C++ molti controlli mancano, per risparmiare tempo: un indice sbagliato può leggere un’altra variabile senza alcun segnale. Il laboratorio aggiunge controlli propri, così l’errore viene indicato con la sua riga. Un’eccezione del linguaggio nasce quando il programma, o la libreria, usa `throw`.

```esempio vista=sistema
// Una funzione segnala un errore e chi l’ha chiamata lo gestisce.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>

// Riceve la somma dei voti e il loro numero.
int media(int somma, int quanti) {
    // Controlla prima di dividere.
    if (quanti == 0) {
        // throw segnala l’errore e abbandona la funzione.
        throw std::invalid_argument("nessun voto");
    }
    // Qui la divisione è sicura.
    return somma / quanti;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    try {
        // Un caso normale.
        std::cout << media(58, 2) << "\n";
        // Nessun voto: qui nasce l’errore.
        std::cout << media(0, 0) << "\n";
    // L’errore si ferma qui.
    } catch (const std::invalid_argument& errore) {
        // Scrive il messaggio ricevuto.
        std::cout << errore.what() << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
29
nessun voto
```

L’eccezione nasce in `media`, che non la gestisce, e raggiunge `main`, dove `catch` la raccoglie. Togliendo il controllo su `quanti` la divisione arriverebbe al processore: su x86-64 l’eccezione passerebbe dal kernel, che chiuderebbe il processo, e `catch` non servirebbe.
:::
:::java
La macchina virtuale controlla indici, divisori e riferimenti prima di usarli, quindi l’errore diventa un’eccezione del linguaggio, con un messaggio che indica la riga.

```esempio vista=sistema
// Una divisione per zero nasce in un metodo e risale fino a chi sa gestirla.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i voti.
    static int media(int[] voti) {
        // La somma parte da zero.
        int somma = 0;
        // Aggiunge ogni voto.
        for (int v : voti) somma += v;
        // Con un array vuoto qui si divide per zero.
        return somma / voti.length;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        try {
            // Un caso normale.
            System.out.println(media(new int[]{28, 30}));
            // Nessun voto: qui nasce l’errore.
            System.out.println(media(new int[]{}));
        // L’errore si ferma qui.
        } catch (ArithmeticException errore) {
            // Il programma prosegue con una risposta sensata.
            System.out.println("nessun voto");
        }
    }
}
```
```uscita
29
nessun voto
```

L’eccezione nasce in `media`, che non la gestisce, e raggiunge `main`, dove `catch` la raccoglie. Il riquadro di `media` sparisce dallo stack e il programma prosegue. Il kernel interviene soltanto per scrivere sullo schermo.
:::
:::r
R controlla indici e tipi prima di usarli. Molte situazioni che altrove sarebbero errori danno qui un valore speciale: `1/0` dà `Inf`, un elemento che manca dà `NA`. Per segnalare un problema una funzione usa `stop`.

```esempio vista=sistema errore="nessun voto"
# Una funzione segnala un errore che nessuno raccoglie: lo script si ferma.

# Riceve i voti.
media <- function(voti) {
  # Controlla prima di dividere.
  if (length(voti) == 0) {
    # stop() segnala l’errore e abbandona la funzione.
    stop("nessun voto")
  }
  # Qui la divisione è sicura.
  sum(voti) / length(voti)
}
# Un caso normale.
print(media(c(28, 30)))
# Nessun voto: qui nasce l’errore.
print(media(c()))
# Questa riga non viene eseguita.
print("fine")
```

L’errore nasce in `media`, che non lo gestisce, e raggiunge lo script. Nessuno lo raccoglie: l’interprete scrive il messaggio e termina, e l’ultima riga non viene eseguita. `tryCatch` permette di raccoglierlo e di proseguire.
:::
:::assembly
In assembly esistono soltanto le eccezioni del processore.

```esempio vista=sistema errore="Divisione per zero"
; Una divisione impossibile: il processore se ne accorge e chiama il sistema operativo.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La somma dei voti.
    mov rax, 58
    ; Quanti sono: nessuno.
    mov rbx, 0
    ; Prepara rdx per la divisione.
    cqo
    ; Dividere per zero è impossibile: nasce un’eccezione e il sistema ferma il programma.
    idiv rbx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```

`idiv` non può essere completata. La CPU legge la voce 0 della tabella preparata dal kernel, quella delle divisioni, e vi trova l’indirizzo da cui proseguire in modalità kernel. Linux invia al processo il segnale SIGFPE e lo chiude; il simulatore si ferma nello stesso punto con una spiegazione. Chi scrive in assembly controlla quindi il divisore prima di dividere.
:::
:::arm
In assembly esistono soltanto le eccezioni del processore. La divisione per zero, che su x86 ne provoca una, su ARM dà 0 e il programma prosegue. Un indirizzo che non appartiene al programma, invece, la provoca su entrambi.

```esempio vista=sistema errore="indirizzo"
// Una lettura impossibile: il processore se ne accorge e chiama il sistema operativo.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Un indirizzo che non è mai stato assegnato al programma.
    mov x1, #0
    // La lettura non può avvenire: nasce un’eccezione e il sistema ferma il programma.
    ldr x0, [x1]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```

`ldr` non può essere completata. La CPU annota il motivo in un registro riservato al kernel, `ESR`, e salta alla tabella che il kernel ha preparato all’avvio. Linux invia al processo il segnale SIGSEGV e lo chiude; il simulatore si ferma nello stesso punto con una spiegazione.
:::

:::python java r
Le due parti si incontrano quando un programma apre un file che non esiste. Il kernel risponde con un numero negativo, che indica il motivo; la libreria lo riceve e lo trasforma in un’eccezione del linguaggio.
:::
:::cpp
Le due parti si incontrano quando un programma apre un file che non esiste. Il kernel risponde con un numero negativo, che indica il motivo; la libreria lo annota nella variabile, che da quel momento vale falso. Per questo dopo l’apertura si scrive `if (!ingresso)`.
:::

## Come termina un processo

Al termine un programma consegna al sistema operativo un numero, il codice di uscita: 0 significa che tutto è andato bene, un altro valore segnala un problema. Gli altri programmi usano questo numero per decidere come proseguire.
