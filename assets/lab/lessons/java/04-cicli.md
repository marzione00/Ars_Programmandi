---
titolo: Ripetere
obiettivo: Usare for e while, accumulare un risultato.
---
Il ciclo `for` riunisce fra parentesi il valore iniziale, la condizione per continuare e l’aggiornamento da compiere dopo ogni giro.

```esempio
// Scrive i quadrati dei numeri da 1 a 5.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Tre parti: si comincia da 1, si continua finché i è al massimo 5, a ogni giro i aumenta di 1.
        for (int i = 1; i <= 5; i++) {
            // Si ripete a ogni giro.
            System.out.println(i + " al quadrato fa " + i * i);
        }
    }
}
```
```uscita
1 al quadrato fa 1
2 al quadrato fa 4
3 al quadrato fa 9
4 al quadrato fa 16
5 al quadrato fa 25
```

## Accumulare

```esempio
// Somma i numeri da 1 a 100.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La somma parte da zero, prima del ciclo.
        int somma = 0;
        // Percorre i numeri da 1 a 100.
        for (int i = 1; i <= 100; i++) {
            // += aggiunge il numero alla somma.
            somma += i;
        }
        // Scrive il risultato una volta sola, dopo il ciclo.
        System.out.println(somma);
    }
}
```
```uscita
5050
```

`somma` è dichiarata prima del ciclo perché deve conservare il valore da un giro all’altro ed essere ancora disponibile alla fine.

## Ripetere finché serve

`while` controlla la condizione prima di ogni giro. `hasNextDouble` è vera finché nell’ingresso c’è un altro numero.

```esempio
// Legge numeri finché ce ne sono e ne calcola la media.

// Rende disponibile Scanner, che legge dalla tastiera.
import java.util.Scanner;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prepara la lettura dalla tastiera.
        Scanner tastiera = new Scanner(System.in);
        // La somma parte da zero.
        double somma = 0;
        // Il conto dei numeri.
        int quanti = 0;
        // hasNextDouble() dice se c’è ancora un numero da leggere.
        while (tastiera.hasNextDouble()) {
            // Legge il numero e lo aggiunge alla somma.
            somma += tastiera.nextDouble();
            // Conta un numero in più.
            quanti++;
        }
        // Scrive quanti erano e la loro media.
        System.out.println(quanti + " valori, media " + somma / quanti);
    }
}
```
```ingresso
12.5 11.5
13 11
```
```uscita
4 valori, media 12.0
```

Quando provi questo programma nell’editor, il pulsante **Fine dell’ingresso** segnala che non ci sono altri valori, come la combinazione Ctrl+D in un terminale.

`do { … } while (condizione);` controlla la condizione dopo il giro, quindi esegue il blocco almeno una volta.

## Esercizio: Fattoriale {#fattoriale}
Leggi un numero intero `n` fra 0 e 20 e stampa il suo fattoriale, cioè il prodotto dei numeri da 1 a `n`. Il fattoriale di 0 è 1. Scegli con cura il tipo del risultato: il fattoriale di 20 ha 19 cifre.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int risultato = 1;

        System.out.println(risultato);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long risultato = 1;
        for (int i = 2; i <= n; i++) {
            risultato *= i;
        }
        System.out.println(risultato);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int risultato = 1;
        for (int i = 2; i <= n; i++) {
            risultato *= i;
        }
        System.out.println(risultato);
    }
}
```
```prova ingresso="5\n"
120
```
```prova nome="Il caso dello zero." ingresso="0\n"
1
```
```prova nome="Un risultato di 19 cifre." ingresso="20\n"
2432902008176640000
```
```suggerimento
Il risultato parte da 1 e a ogni giro viene moltiplicato per `i`.
```
```suggerimento
Un `int` arriva a circa due miliardi: per il risultato serve `long`.
```

## Esercizio: Successione di Collatz {#collatz}
Dato un intero positivo, se è pari lo si divide per 2, se è dispari lo si moltiplica per 3 e si aggiunge 1; il procedimento si ripete finché si arriva a 1. Leggi il numero iniziale e stampa quanti passi servono. Partendo da 6 i passi sono 8.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int passi = 0;

        System.out.println(passi);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int passi = 0;
        while (n != 1) {
            if (n % 2 == 0) {
                n = n / 2;
            } else {
                n = 3 * n + 1;
            }
            passi++;
        }
        System.out.println(passi);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int passi = 0;
        do {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            passi++;
        } while (n != 1);
        System.out.println(passi);
    }
}
```
```prova ingresso="6\n"
8
```
```prova ingresso="27\n"
111
```
```prova nome="Il numero di partenza è già 1." ingresso="1\n"
0
```
```suggerimento
Il numero di giri non è noto in anticipo: usa `while` con la condizione `n != 1`.
```
