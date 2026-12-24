---
titolo: Dal sorgente all’eseguibile
obiettivo: Attraversare le fasi di un compilatore costruendone uno minuscolo.
---
Un compilatore legge un testo e ne scrive un altro. Fra i due ci sono quattro fasi, che si ritrovano anche negli interpreti.

| Fase | Che cosa fa | Con `2 + 3 * 4` |
|---|---|---|
| analisi lessicale | divide i caratteri in parole | `2`, `+`, `3`, `*`, `4` |
| analisi sintattica | scopre la struttura | una somma fra 2 e il prodotto di 3 per 4 |
| controllo dei tipi | verifica che le operazioni abbiano senso | tre interi: è lecito |
| generazione del codice | scrive le istruzioni | metti 2, metti 3, metti 4, moltiplica, somma |

L’analisi sintattica costruisce un albero, in cui le operazioni da eseguire prima stanno più in basso. Le parentesi non servono più: la precedenza è diventata forma.

## Eseguire le istruzioni prodotte

La lista di istruzioni dell’ultima riga lavora su una pila: un numero vi viene deposto, un’operazione prende i due valori in cima e vi rimette il risultato. È il modo in cui lavorano le macchine virtuali di Python e di Java e WebAssembly. Il programma contiene questa piccola macchina.
:::r
```esempio vista="perche"
# Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

# Il programma: i numeri vengono prima del segno che li usa.
codice <- c("2", "3", "4", "*", "+")
# La pila è vuota.
pila <- numeric(0)
# Legge un’istruzione alla volta.
for (istruzione in codice) {
  # È un’operazione?
  if (istruzione %in% c("+", "*")) {
    # Quanti valori ci sono nella pila.
    n <- length(pila)
    # Calcola con i due valori in cima.
    risultato <- if (istruzione == "+") pila[n - 1] + pila[n] else pila[n - 1] * pila[n]
    # Li toglie e mette al loro posto il risultato.
    pila <- c(pila[seq_len(n - 2)], risultato)
  } else {
    # Un numero va in cima alla pila.
    pila <- c(pila, as.numeric(istruzione))
  }
}
# Alla fine resta un solo valore: il risultato.
pila
```
```uscita
[1] 14
```
:::
:::python
```esempio vista="istruzioni"
# Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

# ast legge un’espressione e ne ricava la struttura, come fa il compilatore.
import ast

# Riceve un pezzo dell’espressione e dà le istruzioni corrispondenti.
def traduci(nodo):
    # Un numero?
    if isinstance(nodo, ast.Constant):
        # L’istruzione è il numero stesso.
        return [nodo.value]
    # Altrimenti è un’operazione: riconosce il segno.
    segno = "+" if isinstance(nodo.op, ast.Add) else "*"
    # Prima il codice dei due operandi, poi il segno.
    return traduci(nodo.left) + traduci(nodo.right) + [segno]

# Esegue una lista di istruzioni.
def esegui(codice):
    # La pila è vuota.
    pila = []
    # Legge un’istruzione alla volta.
    for istruzione in codice:
        # È un’operazione?
        if istruzione in ("+", "*"):
            # Prende i due valori in cima; il secondo operando esce per primo.
            b, a = pila.pop(), pila.pop()
            # Mette sulla pila il risultato.
            pila.append(a + b if istruzione == "+" else a * b)
        else:
            # Un numero va in cima alla pila.
            pila.append(istruzione)
    # Alla fine resta un solo valore: il risultato.
    return pila[0]

# Traduce l’espressione.
codice = traduci(ast.parse("2 + 3 * 4", mode="eval").body)
# Scrive il codice e il suo risultato.
print(codice, "=", esegui(codice))
```
```uscita
[2, 3, 4, '*', '+'] = 14
```
:::
:::cpp
```esempio vista="perche"
// Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Riceve un programma in cui ogni carattere è un’istruzione.
int esegui(const std::string& codice) {
    // La pila è vuota.
    std::vector<int> pila;
    // Legge un’istruzione alla volta.
    for (char istruzione : codice) {
        // È un’operazione?
        if (istruzione == '+' || istruzione == '*') {
            // Prende il valore in cima e lo toglie.
            int b = pila.back(); pila.pop_back();
            // Prende il seguente.
            int a = pila.back(); pila.pop_back();
            // Mette sulla pila il risultato.
            pila.push_back(istruzione == '+' ? a + b : a * b);
        } else {
            // Un numero va in cima alla pila; togliere '0' trasforma il carattere in valore.
            pila.push_back(istruzione - '0');
        }
    }
    // Alla fine resta un solo valore: il risultato.
    return pila.back();
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il codice di 2 + 3 × 4.
    std::cout << "234*+ = " << esegui("234*+") << "\n";
}
```
```uscita
234*+ = 14
```
:::
:::java
```esempio vista="perche"
// Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve un programma in cui ogni carattere è un’istruzione.
    static int esegui(String codice) {
        // Lo spazio per la pila.
        int[] pila = new int[10];
        // Il primo posto libero.
        int cima = 0;
        // Legge un’istruzione alla volta.
        for (char istruzione : codice.toCharArray()) {
            // È un’operazione?
            if (istruzione == '+' || istruzione == '*') {
                // Prende i due valori in cima: -- arretra prima di leggere.
                int b = pila[--cima], a = pila[--cima];
                // Mette il risultato in cima: ++ avanza dopo avere scritto.
                pila[cima++] = istruzione == '+' ? a + b : a * b;
            } else {
                // Un numero va in cima alla pila; togliere '0' trasforma il carattere in valore.
                pila[cima++] = istruzione - '0';
            }
        }
        // Alla fine resta un solo valore: il risultato.
        return pila[0];
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il codice di 2 + 3 × 4.
        System.out.println("234*+ = " + esegui("234*+"));
    }
}
```
```uscita
234*+ = 14
```
:::
:::assembly
```esempio vista="perche"
; Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il codice di 2 + 3 × 4; lo zero segna la fine.
codice db "234*+", 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; L’indirizzo della prima istruzione. La pila usata è quella del processore.
    mov rsi, codice
; L’inizio del ciclo.
giro:
    ; Legge un’istruzione.
    movzx rax, byte [rsi]
    ; Passa alla seguente.
    inc rsi
    ; Controlla se è lo zero finale.
    test rax, rax
    ; Se lo è ha finito.
    jz fine
    ; È una somma?
    cmp rax, '+'
    ; Va alla somma.
    je somma
    ; È un prodotto?
    cmp rax, '*'
    ; Va al prodotto.
    je prodotto
    ; Altrimenti è un numero: trasforma il carattere in valore.
    sub rax, '0'
    ; Lo mette in cima alla pila.
    push rax
    ; Continua.
    jmp giro
; Il caso della somma.
somma:
    ; Prende il valore in cima.
    pop rcx
    ; Prende il seguente.
    pop rax
    ; Li somma.
    add rax, rcx
    ; Mette in cima il risultato.
    push rax
    ; Continua.
    jmp giro
; Il caso del prodotto.
prodotto:
    ; Prende il valore in cima.
    pop rcx
    ; Prende il seguente.
    pop rax
    ; Li moltiplica.
    imul rax, rcx
    ; Mette in cima il risultato.
    push rax
    ; Continua.
    jmp giro
; Il programma è finito.
fine:
    ; Il valore rimasto è il risultato: 14.
    pop rbx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 14
```
:::
:::arm
```esempio vista="perche"
// Una piccola macchina a pila esegue il codice di 2 + 3 × 4: è il modo in cui lavorano le macchine virtuali.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il codice di 2 + 3 × 4; .asciz aggiunge uno zero alla fine.
codice: .asciz "234*+"

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo della prima istruzione. La pila usata è quella del processore.
    ldr x1, =codice
// L’inizio del ciclo.
giro:
    // Legge un’istruzione e avanza.
    ldrb w0, [x1], #1
    // Lo zero segna la fine.
    cbz w0, fine
    // È una somma?
    cmp w0, #'+'
    // Va alla somma.
    b.eq somma
    // È un prodotto?
    cmp w0, #'*'
    // Va al prodotto.
    b.eq prodotto
    // Altrimenti è un numero: trasforma il carattere in valore.
    sub x0, x0, #'0'
    // Lo mette in cima alla pila.
    str x0, [sp, #-16]!
    // Continua.
    b giro
// Il caso della somma.
somma:
    // Prende il valore in cima.
    ldr x3, [sp], #16
    // Prende il seguente.
    ldr x2, [sp], #16
    // Li somma.
    add x2, x2, x3
    // Mette in cima il risultato.
    str x2, [sp, #-16]!
    // Continua.
    b giro
// Il caso del prodotto.
prodotto:
    // Prende il valore in cima.
    ldr x3, [sp], #16
    // Prende il seguente.
    ldr x2, [sp], #16
    // Li moltiplica.
    mul x2, x2, x3
    // Mette in cima il risultato.
    str x2, [sp, #-16]!
    // Continua.
    b giro
// Il programma è finito.
fine:
    // Il valore rimasto è il risultato: 14.
    ldr x19, [sp], #16

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 14
```
:::
## Fare meno lavoro

Prima di scrivere il codice il compilatore lo migliora. Calcola in anticipo ciò che non dipende dai dati, `2 + 3 * 4` diventa 14; porta fuori da un ciclo i calcoli che danno sempre lo stesso risultato; sostituisce la chiamata di una funzione breve con il suo contenuto; elimina ciò che nessuno usa. Il comportamento del programma non cambia, la velocità spesso raddoppia o triplica.

Queste trasformazioni si basano su una promessa: che il programma rispetti le regole del linguaggio. In C++ leggere oltre la fine di un array, o superare il massimo di un `int`, è un comportamento non definito, e il compilatore può ragionare come se non accadesse mai. Un errore del genere può quindi produrre effetti lontani dal punto in cui si trova.

## Unire i pezzi

Un programma grande è diviso in molti file, tradotti uno per volta in file oggetto. Ciascuno contiene istruzioni e un elenco di nomi: quelli che offre e quelli che cerca altrove. Il collegatore li unisce, assegna a ogni nome un indirizzo e segnala quelli che mancano: il messaggio «undefined reference» viene da lui.

Le librerie si possono copiare nell’eseguibile oppure caricare all’avvio. Nel secondo caso molti programmi ne condividono una copia sola, e aggiornarla corregge tutti insieme. È anche il motivo per cui un programma può smettere di funzionare quando una libreria cambia: chi la usa e chi la scrive devono concordare su come si passano gli argomenti, quali registri si conservano, quanto occupa ogni tipo. Quest’accordo si chiama ABI.
