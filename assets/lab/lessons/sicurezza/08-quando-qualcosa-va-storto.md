---
titolo: Quando qualcosa va storto
obiettivo: Fallire in modo sicuro, dire il giusto, fidarsi soltanto di ciò che si può verificare.
---
Un programma sicuro si giudica da come si comporta quando qualcosa non funziona. Un errore gestito male può aprire una porta che il resto del codice teneva chiusa.

## Nel dubbio, no

Se il controllo di un permesso non può essere completato, la risposta giusta è un rifiuto. Il programma confronta l’impronta di un file ricevuto con quella attesa: il file viene accettato soltanto se il controllo è riuscito e il risultato coincide. In ogni altro caso, compreso un errore imprevisto, resta il rifiuto iniziale.
:::r
```esempio vista="perche"
impronta <- function(byte) sum(byte * seq_along(byte)) %% 65521
verifica <- function(byte, attesa) {
  tryCatch(isTRUE(impronta(byte) == attesa), error = function(e) FALSE)
}
file <- c(77, 90, 144, 3)
attesa <- impronta(file)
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
def impronta(byte):
    return sum(posto * b for posto, b in enumerate(byte, 1)) % 65521

def verifica(byte, attesa):
    accettato = False               # il rifiuto è il punto di partenza
    try:
        accettato = impronta(byte) == attesa
    except TypeError:
        pass
    return accettato

file = [77, 90, 144, 3]
attesa = impronta(file)
print(verifica(file, attesa), verifica([77, 90, 145, 3], attesa), verifica(None, attesa))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <vector>
#include <stdexcept>

int impronta(const std::vector<int>& byte) {
    if (byte.empty()) throw std::invalid_argument("nessun dato");
    int somma = 0;
    for (std::size_t i = 0; i < byte.size(); ++i) somma += static_cast<int>(i + 1) * byte[i];
    return somma % 65521;
}
bool verifica(const std::vector<int>& byte, int attesa) {
    bool accettato = false;         // il rifiuto è il punto di partenza
    try {
        accettato = impronta(byte) == attesa;
    } catch (const std::exception&) {}
    return accettato;
}

int main() {
    std::vector<int> file{77, 90, 144, 3};
    int attesa = impronta(file);
    std::cout << std::boolalpha << verifica(file, attesa) << " " << verifica({77, 90, 145, 3}, attesa) << " " << verifica({}, attesa) << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int impronta(int[] dati) {
        int somma = 0;
        for (int i = 0; i < dati.length; i++) somma += (i + 1) * dati[i];
        return somma % 65521;
    }
    static boolean verifica(int[] dati, int attesa) {
        boolean accettato = false;        // il rifiuto è il punto di partenza
        try {
            accettato = impronta(dati) == attesa;
        } catch (RuntimeException errore) {
            // resta il rifiuto
        }
        return accettato;
    }

    public static void main(String[] args) {
        int[] file = {77, 90, 144, 3};
        int attesa = impronta(file);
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
section .data
intatto db 77, 90, 144, 3
alterato db 77, 90, 145, 3
attesa equ 77 + 2*90 + 3*144 + 4*3

section .text
global _start

; verifica: 1 se i quattro byte a rdi hanno l'impronta attesa
verifica:
    mov rax, 0              ; il rifiuto è il punto di partenza
    test rdi, rdi
    jz .fine                ; nessun file: resta il rifiuto
    mov rdx, 0
    mov rcx, 1
.giro:
    movzx rsi, byte [rdi + rcx - 1]
    imul rsi, rcx
    add rdx, rsi
    inc rcx
    cmp rcx, 4
    jle .giro
    cmp rdx, attesa
    sete al
.fine:
    ret

_start:
    mov rdi, intatto
    call verifica
    mov rbx, rax
    mov rdi, alterato
    call verifica
    mov r12, rax
    mov rdi, 0                  ; nessun file
    call verifica
    mov r13, rax

    mov rax, 60
    mov rdi, 0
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
.data
intatto: .byte 77, 90, 144, 3
alterato: .byte 77, 90, 145, 3
attesa = 77 + 2*90 + 3*144 + 4*3

.text
.global _start

// verifica: 1 se i quattro byte a x0 hanno l'impronta attesa
verifica:
    cbz x0, 2f              // nessun file: risponde 0, un rifiuto
    mov x1, #0
    mov x2, #1
1:  ldrb w3, [x0], #1
    madd x1, x3, x2, x1
    add x2, x2, #1
    cmp x2, #4
    b.le 1b
    mov x3, #attesa
    cmp x1, x3
    cset x0, eq
2:  ret

_start:
    ldr x0, =intatto
    bl verifica
    mov x19, x0
    ldr x0, =alterato
    bl verifica
    mov x20, x0
    mov x0, #0                  // nessun file
    bl verifica
    mov x21, x0

    mov x0, #0
    mov x8, #93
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
