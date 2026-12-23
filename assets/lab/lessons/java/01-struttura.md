---
titolo: Struttura di un programma
obiettivo: Compilare, eseguire e scrivere sullo schermo.
---
In Java ogni istruzione appartiene a un metodo e ogni metodo a una classe. Il programma comincia dal metodo `main`. Una classe pubblica si trova in un file con il suo stesso nome: `Main` sta in `Main.java`.

```esempio
// Il primo programma: scrive un saluto e il risultato di una somma.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // System.out.println() scrive sullo schermo e va a capo; un testo va fra virgolette.
        System.out.println("Benvenuti nel laboratorio");
        // Un calcolo senza virgolette: si scrive il risultato.
        System.out.println(7 + 5);
    }
}
```
```uscita
Benvenuti nel laboratorio
12
```

Il compilatore controlla l’intero programma e lo traduce in un codice intermedio, che viene poi eseguito da una macchina virtuale. Se il controllo trova un errore il programma non parte.

| Parte | Significato |
|---|---|
| `public class Main` | classe che contiene il programma |
| `public static void main(String[] args)` | metodo da cui comincia l’esecuzione |
| `System.out.println(…)` | scrive un valore e va a capo |
| `;` | termina ogni istruzione |
| `{` e `}` | delimitano il contenuto di una classe o di un metodo |

Il significato di `static` e degli altri termini diventerà chiaro nelle lezioni sui metodi e sulle classi; per ora si può considerare questa struttura come la cornice di ogni programma.

## Comporre una riga

`print` scrive senza andare a capo. Il segno `+` unisce un testo a qualunque altro valore.

```esempio
// Scrive alcuni calcoli e mostra che cosa fa il segno + accanto a un testo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // print() scrive senza andare a capo.
        System.out.print("7 + 5 = ");
        // Il risultato compare sulla stessa riga.
        System.out.println(7 + 5);
        // Il + unisce testo e numero; la divisione fra interi perde i decimali e dà 3.
        System.out.println("7 / 2 = " + 7 / 2);
        // Se uno dei due numeri ha la virgola il risultato è 3.5.
        System.out.println("7.0 / 2 = " + 7.0 / 2);
        // Si procede da sinistra: al testo si attacca prima il 7 e poi il 5.
        System.out.println("Somma: " + 7 + 5);
        // Con le parentesi la somma viene calcolata per prima.
        System.out.println("Somma: " + (7 + 5));
    }
}
```
```uscita
7 + 5 = 12
7 / 2 = 3
7.0 / 2 = 3.5
Somma: 75
Somma: 12
```

Due risultati meritano attenzione. La divisione fra interi scarta la parte decimale. Nella quarta riga dell’uscita il calcolo procede da sinistra: `"Somma: " + 7` è già un testo, a cui viene unito il 5; le parentesi impongono di eseguire prima l’addizione.

## Esercizio: Due righe {#due_righe}
Scrivi un programma che stampa `Risultato:` nella prima riga e il prodotto di 123 e 45, calcolato dal programma, nella seconda.

```inizio
public class Main {
    public static void main(String[] args) {
        // Scrivi qui le istruzioni
    }
}
```
```soluzione
public class Main {
    public static void main(String[] args) {
        System.out.println("Risultato:");
        System.out.println(123 * 45);
    }
}
```
```sbagliata
public class Main {
    public static void main(String[] args) {
        System.out.print("Risultato:");
        System.out.println(123 * 45);
    }
}
```
```prova
Risultato:
5535
```
```regola vieta="5535" ovunque=si
Il prodotto deve essere calcolato dal programma: scrivi l’operazione, non il risultato già pronto.
```
```suggerimento
Servono due istruzioni `System.out.println`, una per riga.
```

## Esercizio: Ore e minuti {#minuti}
Un film dura 137 minuti. Stampa `2 ore e 17 minuti`, calcolando le ore con la divisione intera e i minuti con il resto, che si scrive `%`.

```inizio
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60);
    }
}
```
```soluzione
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60 + " ore e " + 137 % 60 + " minuti");
    }
}
```
```sbagliata
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60 + "ore e" + 137 % 60 + "minuti");
    }
}
```
```prova
2 ore e 17 minuti
```
```regola vieta="\b17\b" ovunque=si
I minuti devono essere calcolati dal programma: scrivi l’operazione, non il risultato già pronto.
```
```regola richiede="%"
I minuti rimanenti sono il resto della divisione per 60, che si calcola con l’operatore %.
```
```suggerimento
Gli spazi non vengono aggiunti da soli: scrivili dentro le virgolette, come in `" ore e "`.
```
