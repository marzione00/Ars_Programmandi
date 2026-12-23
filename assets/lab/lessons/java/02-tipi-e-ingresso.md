---
titolo: Tipi e ingresso
obiettivo: Dichiarare variabili, leggere valori con Scanner e convertirli.
---
Una variabile ha un tipo, un nome e un valore. Il tipo si scrive nella dichiarazione e non cambia più.

```esempio
// Crea una variabile per ciascuno dei tipi più usati e le scrive.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // int contiene un numero intero.
        int anni = 21;
        // double contiene un numero con la virgola; nel codice si usa il punto.
        double altezza = 1.72;
        // char contiene un solo carattere, fra apici semplici.
        char iniziale = 'A';
        // boolean contiene true oppure false.
        boolean iscritto = true;
        // String contiene un testo, fra virgolette doppie.
        String nome = "Ada";
        // Il segno + unisce tutto in un testo solo.
        System.out.println(nome + " " + iniziale + " " + anni + " " + altezza + " " + iscritto);
        // Il valore di una variabile può cambiare, il suo tipo no.
        anni = anni + 1;
        // Scrive il valore nuovo.
        System.out.println(anni);
    }
}
```
```uscita
Ada A 21 1.72 true
22
```

| Tipo | Contenuto |
|---|---|
| `int` | interi fra circa -2,1 e 2,1 miliardi |
| `long` | interi fino a circa $9 \cdot 10^{18}$; il valore si scrive con la `L` finale, `5L` |
| `double` | numeri con la virgola, circa 15 cifre significative |
| `char` | un carattere, fra apici semplici |
| `boolean` | `true` oppure `false` |
| `String` | un testo, fra virgolette |

## Leggere dalla tastiera

La classe `Scanner` si trova nel pacchetto `java.util` e va importata. `nextInt` e `nextDouble` leggono un numero, `next` una parola, `nextLine` una riga intera.

```esempio
// Chiede un nome e un anno, poi risponde con un calcolo.

// Rende disponibile Scanner, che legge dalla tastiera.
import java.util.Scanner;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Scanner legge ciò che arriva dalla tastiera, cioè da System.in.
        Scanner tastiera = new Scanner(System.in);
        // Scrive la domanda.
        System.out.print("Nome: ");
        // nextLine() legge un’intera riga di testo.
        String nome = tastiera.nextLine();
        // La seconda domanda.
        System.out.print("Anno di nascita: ");
        // nextInt() legge un numero intero.
        int anno = tastiera.nextInt();
        // Saluta con il nome ricevuto.
        System.out.println("Ciao " + nome);
        // Le parentesi fanno calcolare la differenza prima di unirla al testo.
        System.out.println("Nel 2050 compirai " + (2050 - anno) + " anni");
    }
}
```
```ingresso
Ada
2004
```
```uscita
Nome: Anno di nascita: Ciao Ada
Nel 2050 compirai 46 anni
```

Una precisazione utile: `nextInt` si ferma subito dopo il numero e lascia la fine della riga. Se poi si vuole leggere un testo con `nextLine`, occorre prima una chiamata a `nextLine` a vuoto.

## Conversioni

Un `int` si può assegnare a un `double` senza altre indicazioni. Il passaggio contrario perde i decimali, quindi va scritto in modo esplicito.

```esempio
// Converte e arrotonda dei numeri, e mostra il limite del tipo int.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un numero con la virgola.
        double media = 26.8;
        // (int) toglie i decimali senza arrotondare.
        int troncata = (int) media;
        // Math.round() arrotonda all’intero più vicino.
        long arrotondata = Math.round(media);
        // Scrive 26 e 27.
        System.out.println(troncata + " " + arrotondata);
        // printf() segue un modello: %.2f è un numero con due decimali, %n va a capo.
        System.out.printf("%.2f euro%n", 12.5 * 3);
        // Oltre il massimo il conto ricomincia dal minimo, senza alcun avviso.
        System.out.println(Integer.MAX_VALUE + 1);
    }
}
```
```uscita
26 27
37.50 euro
-2147483648
```

`printf` compone un testo secondo un formato: `%.2f` è un numero con due decimali, `%d` un intero, `%s` un testo, `%n` la fine della riga. L’ultimo risultato mostra che cosa accade quando un `int` supera il massimo: il conteggio riparte dal valore più piccolo, senza alcun messaggio. Per numeri grandi si usa `long`.

Nel programma e in ingresso il separatore dei decimali è il punto: `2.5`, mentre `2,5` provoca un errore. Su un computer con il sistema in italiano `printf` e `nextDouble` usano invece la virgola; nel laboratorio usano sempre il punto.

## Esercizio: Perimetro e area {#rettangolo}
Leggi base e altezza di un rettangolo, che possono avere decimali, scritti con il punto come in 2.5, e stampa perimetro e area su due righe con due cifre decimali, nel formato `Perimetro: 11.00` e `Area: 7.50`. Il programma non deve scrivere altro: togli le domande, se le hai aggiunte.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        double base = tastiera.nextDouble();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        double base = tastiera.nextDouble();
        double altezza = tastiera.nextDouble();
        System.out.printf("Perimetro: %.2f%n", 2 * (base + altezza));
        System.out.printf("Area: %.2f%n", base * altezza);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        double base = tastiera.nextDouble();
        double altezza = tastiera.nextDouble();
        System.out.println("Perimetro: " + 2 * (base + altezza));
        System.out.println("Area: " + base * altezza);
    }
}
```
```prova ingresso="3 2.5\n"
Perimetro: 11.00
Area: 7.50
```
```prova ingresso="10\n4\n"
Perimetro: 28.00
Area: 40.00
```
```suggerimento
Il formato è `"Perimetro: %.2f%n"`, seguito da una virgola e dal valore.
```

## Esercizio: Media di tre voti {#media}
Leggi tre voti interi e stampa la loro media con due cifre decimali.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int a = tastiera.nextInt(), b = tastiera.nextInt(), c = tastiera.nextInt();
        double media = (a + b + c) / 3;
        System.out.printf("%.2f%n", media);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int a = tastiera.nextInt(), b = tastiera.nextInt(), c = tastiera.nextInt();
        double media = (a + b + c) / 3.0;
        System.out.printf("%.2f%n", media);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int a = tastiera.nextInt(), b = tastiera.nextInt(), c = tastiera.nextInt();
        double media = (double) ((a + b + c) / 3);
        System.out.printf("%.2f%n", media);
    }
}
```
```prova ingresso="24 27 28\n"
26.33
```
```prova nome="Una media intera." ingresso="30 30 30\n"
30.00
```
```suggerimento
Esegui il programma iniziale con 24, 27 e 28: il risultato perde i decimali. Quale operazione è fra due interi?
```
```suggerimento
Scrivere `3.0` al posto di `3` trasforma la divisione.
```
