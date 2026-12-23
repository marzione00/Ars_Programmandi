---
titolo: Quando qualcosa va storto
obiettivo: Fallire in modo sicuro, dire il giusto, fidarsi soltanto di ciò che si può verificare.
---
Un programma sicuro si giudica da come si comporta quando qualcosa non funziona. Un errore gestito male può aprire una porta che il resto del codice teneva chiusa.

## Nel dubbio, no

Se il controllo di un permesso non può essere completato, la risposta giusta è un rifiuto. Il programma confronta l’impronta di un file ricevuto con quella attesa: il file viene accettato soltanto se il controllo è riuscito e il risultato coincide. In ogni altro caso, compreso un errore imprevisto, resta il rifiuto iniziale.
:::r
```esempio vista="perche"
# Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

# Un’impronta didattica: somma i byte moltiplicati per la loro posizione.
impronta <- function(byte) sum(byte * seq_along(byte)) %% 65521
# Riceve i byte e l’impronta attesa.
verifica <- function(byte, attesa) {
  # Se il calcolo non riesce, tryCatch() risponde FALSE.
  tryCatch(isTRUE(impronta(byte) == attesa), error = function(e) FALSE)
}
# I byte del file.
file <- c(77, 90, 144, 3)
# L’impronta calcolata quando il file era sicuramente buono.
attesa <- impronta(file)
# Tre casi: file intatto, file con un byte cambiato, file che non si riesce a leggere.
c(intatto = verifica(file, attesa),
  alterato = verifica(c(77, 90, 145, 3), attesa),
  illeggibile = verifica("???", attesa))
```
```uscita
    intatto    alterato illeggibile 
       TRUE       FALSE       FALSE
```
:::
:::python
```esempio vista="perche"
# Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

# Riceve i byte del file.
def impronta(byte):
    # Un’impronta didattica: somma i byte moltiplicati per la loro posizione.
    return sum(posto * b for posto, b in enumerate(byte, 1)) % 65521

# Riceve i byte e l’impronta attesa.
def verifica(byte, attesa):
    # Il rifiuto è il punto di partenza.
    accettato = False
    try:
        # Accetta soltanto se le impronte coincidono.
        accettato = impronta(byte) == attesa
    # Il calcolo non è riuscito: qui il file mancava.
    except TypeError:
        # pass non fa nulla: resta il rifiuto.
        pass
    # Restituisce l’esito.
    return accettato

# I byte del file.
file = [77, 90, 144, 3]
# L’impronta calcolata quando il file era sicuramente buono.
attesa = impronta(file)
# Tre casi: file intatto, file con un byte cambiato, nessun file.
print(verifica(file, attesa), verifica([77, 90, 145, 3], attesa), verifica(None, attesa))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="perche"
// Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>

// Riceve i byte del file.
int impronta(const std::vector<int>& byte) {
    // Senza dati non c’è impronta: segnala l’errore.
    if (byte.empty()) throw std::invalid_argument("nessun dato");
    // La somma parte da zero.
    int somma = 0;
    // Un’impronta didattica: somma i byte moltiplicati per la loro posizione.
    for (std::size_t i = 0; i < byte.size(); ++i) somma += static_cast<int>(i + 1) * byte[i];
    // Tiene il resto della divisione per un numero fisso.
    return somma % 65521;
}
// Riceve i byte e l’impronta attesa.
bool verifica(const std::vector<int>& byte, int attesa) {
    // Il rifiuto è il punto di partenza.
    bool accettato = false;
    try {
        // Accetta soltanto se le impronte coincidono.
        accettato = impronta(byte) == attesa;
    // Il calcolo non è riuscito: resta il rifiuto.
    } catch (const std::exception&) {}
    // Restituisce l’esito.
    return accettato;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I byte del file.
    std::vector<int> file{77, 90, 144, 3};
    // L’impronta calcolata quando il file era sicuramente buono.
    int attesa = impronta(file);
    // Tre casi: file intatto, file con un byte cambiato, nessun dato.
    std::cout << std::boolalpha << verifica(file, attesa) << " " << verifica({77, 90, 145, 3}, attesa) << " " << verifica({}, attesa) << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="perche"
// Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i byte del file.
    static int impronta(int[] dati) {
        // La somma parte da zero.
        int somma = 0;
        // Un’impronta didattica: somma i byte moltiplicati per la loro posizione.
        for (int i = 0; i < dati.length; i++) somma += (i + 1) * dati[i];
        // Tiene il resto della divisione per un numero fisso.
        return somma % 65521;
    }
    // Riceve i byte e l’impronta attesa.
    static boolean verifica(int[] dati, int attesa) {
        // Il rifiuto è il punto di partenza.
        boolean accettato = false;
        try {
            // Accetta soltanto se le impronte coincidono.
            accettato = impronta(dati) == attesa;
        // Il calcolo non è riuscito: qui il file mancava.
        } catch (RuntimeException errore) {
            // resta il rifiuto
        }
        // Restituisce l’esito.
        return accettato;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I byte del file.
        int[] file = {77, 90, 144, 3};
        // L’impronta calcolata quando il file era sicuramente buono.
        int attesa = impronta(file);
        // Tre casi: file intatto, file con un byte cambiato, nessun file.
        System.out.println(verifica(file, attesa) + " " + verifica(new int[] {77, 90, 145, 3}, attesa) + " " + verifica(null, attesa));
    }
}
```
```uscita
true false false
```
:::
:::assembly
```esempio vista="perche"
; Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Un file intatto.
intatto db 77, 90, 144, 3
; Lo stesso con un byte cambiato.
alterato db 77, 90, 145, 3
; L’impronta calcolata dall’assemblatore sul file buono: ogni byte per la sua posizione.
attesa equ 77 + 2*90 + 3*144 + 4*3

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; verifica: 1 se i quattro byte a rdi hanno l'impronta attesa
verifica:
    ; Il rifiuto è il punto di partenza.
    mov rax, 0
    ; Controlla se è arrivato un indirizzo.
    test rdi, rdi
    ; Nessun file: resta il rifiuto.
    jz .fine
    ; La somma.
    mov rdx, 0
    ; La posizione, a partire da 1.
    mov rcx, 1
; L’inizio del ciclo.
.giro:
    ; Legge un byte.
    movzx rsi, byte [rdi + rcx - 1]
    ; Lo moltiplica per la posizione.
    imul rsi, rcx
    ; Lo aggiunge alla somma.
    add rdx, rsi
    ; Passa al seguente.
    inc rcx
    ; Confronta con 4.
    cmp rcx, 4
    ; Se ne restano ripete.
    jle .giro
    ; Confronta l’impronta con quella attesa.
    cmp rdx, attesa
    ; 1 soltanto se coincidono.
    sete al
; Il punto di uscita.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il file intatto.
    mov rdi, intatto
    ; Lo controlla.
    call verifica
    ; Accettato: 1.
    mov rbx, rax
    ; Il file alterato.
    mov rdi, alterato
    ; Lo controlla.
    call verifica
    ; Rifiutato: 0.
    mov r12, rax
    ; Nessun file.
    mov rdi, 0
    ; Lo controlla.
    call verifica
    ; Rifiutato: 0.
    mov r13, rax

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
r13 = 0
```
:::
:::arm
```esempio vista="perche"
// Controlla se un file è intatto. Se il controllo stesso fallisce la risposta è un rifiuto, mai un permesso.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Un file intatto.
intatto: .byte 77, 90, 144, 3
// Lo stesso con un byte cambiato.
alterato: .byte 77, 90, 145, 3
// L’impronta calcolata dall’assemblatore sul file buono: ogni byte per la sua posizione.
attesa = 77 + 2*90 + 3*144 + 4*3

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// verifica: 1 se i quattro byte a x0 hanno l'impronta attesa
verifica:
    // Nessun file: x0 vale già 0, un rifiuto.
    cbz x0, 2f
    // La somma.
    mov x1, #0
    // La posizione, a partire da 1.
    mov x2, #1
// L’inizio del ciclo: legge un byte e avanza.
1:  ldrb w3, [x0], #1
    // Lo moltiplica per la posizione e lo aggiunge.
    madd x1, x3, x2, x1
    // Passa al seguente.
    add x2, x2, #1
    // Confronta con 4.
    cmp x2, #4
    // Se ne restano ripete.
    b.le 1b
    // L’impronta attesa.
    mov x3, #attesa
    // Confronta le due.
    cmp x1, x3
    // 1 soltanto se coincidono.
    cset x0, eq
// Torna a chi ha chiamato.
2:  ret

// Il programma comincia da qui.
_start:
    // Il file intatto.
    ldr x0, =intatto
    // Lo controlla.
    bl verifica
    // Accettato: 1.
    mov x19, x0
    // Il file alterato.
    ldr x0, =alterato
    // Lo controlla.
    bl verifica
    // Rifiutato: 0.
    mov x20, x0
    // Nessun file.
    mov x0, #0
    // Lo controlla.
    bl verifica
    // Rifiutato: 0.
    mov x21, x0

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
x21 = 0
```
:::
L’impronta dell’esempio è una semplice somma, facile da imitare. In un caso reale si usa SHA-256.

## Che cosa dire

A chi usa il programma si dice che cosa può fare: «Il file non è leggibile, prova a scaricarlo di nuovo». I dettagli tecnici, come percorsi, versioni e richieste al database, vanno in un registro riservato: a un estraneo descriverebbero l’interno del sistema. Per lo stesso motivo un accesso respinto risponde «nome o password non corretti» in entrambi i casi: precisare quale dei due è sbagliato rivelerebbe quali nomi esistono.

Il registro, a sua volta, non deve contenere password, chiavi o dati personali: è un file, e un file si può copiare.

## Il codice degli altri

Un programma usa decine di librerie, che ne usano altre. Un difetto o una modifica malevola in una di esse entra in tutti i programmi che la contengono. Alcune abitudini riducono il rischio:

- usare poche librerie, conosciute e mantenute;
- fissare la versione esatta e l’impronta di ogni file scaricato, così che un cambiamento non passi inosservato;
- aggiornare con regolarità, leggendo gli avvisi di sicurezza;
- togliere ciò che non serve: un file dimenticato può contenere un difetto che nessuno controlla.

## Un esempio dal vivo

Questo sito applica le stesse regole. Ogni motore è conservato insieme alle pagine con l’impronta SHA-256; le pagine dichiarano al browser quali file possono eseguire e quali indirizzi possono contattare; le copie salvate sul dispositivo vengono ricontrollate prima dell’uso; aprire un progetto non ne esegue il codice. Durante una revisione è stata trovata una pagina di prova, arrivata insieme a uno dei motori, che eseguiva il codice contenuto in un collegamento: nessun laboratorio la usava, ed è stata tolta. È l’esempio più semplice dell’ultimo punto dell’elenco.

## Imparare dagli errori

Quando un difetto viene trovato lo si corregge, poi si scrive una prova automatica che fallirebbe se tornasse. Infine ci si chiede dove altro potrebbe trovarsi lo stesso errore. La sicurezza è un’abitudine: progettare il controllo insieme alla funzione, far rileggere il codice a qualcun altro, dubitare di ciò che arriva da fuori.
