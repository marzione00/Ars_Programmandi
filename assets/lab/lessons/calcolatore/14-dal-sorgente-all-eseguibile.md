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
codice <- c("2", "3", "4", "*", "+")
pila <- numeric(0)
for (istruzione in codice) {
  if (istruzione %in% c("+", "*")) {
    n <- length(pila)
    risultato <- if (istruzione == "+") pila[n - 1] + pila[n] else pila[n - 1] * pila[n]
    pila <- c(pila[seq_len(n - 2)], risultato)
  } else {
    pila <- c(pila, as.numeric(istruzione))
  }
}
pila
```
```uscita
[1] 14
```
:::
:::python
```esempio vista="istruzioni"
import ast

def traduci(nodo):
    if isinstance(nodo, ast.Constant):
        return [nodo.value]
    segno = "+" if isinstance(nodo.op, ast.Add) else "*"
    return traduci(nodo.left) + traduci(nodo.right) + [segno]

def esegui(codice):
    pila = []
    for istruzione in codice:
        if istruzione in ("+", "*"):
            b, a = pila.pop(), pila.pop()
            pila.append(a + b if istruzione == "+" else a * b)
        else:
            pila.append(istruzione)
    return pila[0]

codice = traduci(ast.parse("2 + 3 * 4", mode="eval").body)
print(codice, "=", esegui(codice))
```
```uscita
[2, 3, 4, '*', '+'] = 14
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <string>
#include <vector>

int esegui(const std::string& codice) {
    std::vector<int> pila;
    for (char istruzione : codice) {
        if (istruzione == '+' || istruzione == '*') {
            int b = pila.back(); pila.pop_back();
            int a = pila.back(); pila.pop_back();
            pila.push_back(istruzione == '+' ? a + b : a * b);
        } else {
            pila.push_back(istruzione - '0');
        }
    }
    return pila.back();
}

int main() {
    std::cout << "234*+ = " << esegui("234*+") << "\n";
}
```
```uscita
234*+ = 14
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int esegui(String codice) {
        int[] pila = new int[10];
        int cima = 0;
        for (char istruzione : codice.toCharArray()) {
            if (istruzione == '+' || istruzione == '*') {
                int b = pila[--cima], a = pila[--cima];
                pila[cima++] = istruzione == '+' ? a + b : a * b;
            } else {
                pila[cima++] = istruzione - '0';
            }
        }
        return pila[0];
    }

    public static void main(String[] args) {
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
section .data
codice db "234*+", 0

section .text
global _start

_start:
    mov rsi, codice             ; la pila è quella del processore
giro:
    movzx rax, byte [rsi]
    inc rsi
    test rax, rax
    jz fine
    cmp rax, '+'
    je somma
    cmp rax, '*'
    je prodotto
    sub rax, '0'
    push rax                    ; un numero: in cima alla pila
    jmp giro
somma:
    pop rcx
    pop rax
    add rax, rcx
    push rax
    jmp giro
prodotto:
    pop rcx
    pop rax
    imul rax, rcx
    push rax
    jmp giro
fine:
    pop rbx

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 14
```
:::
:::arm
```esempio vista="perche"
.data
codice: .asciz "234*+"

.text
.global _start

_start:
    ldr x1, =codice             // la pila è quella del processore
giro:
    ldrb w0, [x1], #1
    cbz w0, fine
    cmp w0, #'+'
    b.eq somma
    cmp w0, #'*'
    b.eq prodotto
    sub x0, x0, #'0'
    str x0, [sp, #-16]!         // un numero: in cima alla pila
    b giro
somma:
    ldr x3, [sp], #16
    ldr x2, [sp], #16
    add x2, x2, x3
    str x2, [sp, #-16]!
    b giro
prodotto:
    ldr x3, [sp], #16
    ldr x2, [sp], #16
    mul x2, x2, x3
    str x2, [sp, #-16]!
    b giro
fine:
    ldr x19, [sp], #16

    mov x0, #0
    mov x8, #93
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
