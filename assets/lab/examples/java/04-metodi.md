---
titolo: Metodi
obiettivo: Argomenti, sovraccarico, ricorsione e tipi generici.
---

## Gli argomenti si copiano {#copia}
Il metodo riceve una copia: del numero, oppure del riferimento all’array.

```esempio
// Mostra che cosa un metodo può cambiare di ciò che riceve.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve un numero e un array. void significa che non restituisce niente.
    static void modifica(int n, int[] v) {
        // Cambia la propria copia del numero.
        n = 100;
        // Cambia un elemento dell’array, che è quello di chi chiama.
        v[0] = n;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un numero.
        int n = 1;
        // Un array con un elemento.
        int[] v = {1};
        // Chiama il metodo con entrambi.
        modifica(n, v);
        // Il numero è rimasto 1, l’elemento dell’array è diventato 100.
        System.out.println(n + " " + v[0]);
    }
}
```
```uscita
1 100
```

## Stesso nome, argomenti diversi {#sovraccarico}
Il compilatore sceglie il metodo adatto ai tipi.

```esempio
// Tre metodi con lo stesso nome: il compilatore sceglie quello adatto al tipo del dato.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Quello per gli interi.
    static String descrivi(int n) { return "intero " + n; }
    // Quello per i numeri con la virgola.
    static String descrivi(double x) { return "reale " + x; }
    // Quello per i testi.
    static String descrivi(String t) { return "testo di " + t.length() + " caratteri"; }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Tre chiamate con tre tipi diversi.
        System.out.println(descrivi(7) + ", " + descrivi(2.5) + ", " + descrivi("ciao"));
    }
}
```
```uscita
intero 7, reale 2.5, testo di 4 caratteri
```

## Numero variabile di argomenti {#varargs}
I valori arrivano come array.

```esempio
// Calcola la media di quanti numeri si vogliono.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // I tre puntini accettano un numero qualunque di valori, raccolti in un array.
    static double media(double... valori) {
        // La somma parte da zero.
        double somma = 0;
        // Aggiunge ogni valore.
        for (double x : valori) somma += x;
        // Senza valori dà 0, altrimenti la somma divisa per quanti sono.
        return valori.length == 0 ? 0 : somma / valori.length;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una chiamata con tre valori e una senza nessuno.
        System.out.println(media(12, 13, 14.5) + " " + media());
    }
}
```
```uscita
13.166666666666666 0.0
```

## Fattoriale {#fattoriale}
Il metodo chiama sé stesso su un numero più piccolo.

```esempio
// Calcola il fattoriale, il prodotto dei numeri da 1 a n, con un metodo che chiama sé stesso.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve n e restituisce un long, un intero grande.
    static long fattoriale(int n) {
        // Quando n vale 1 o meno dà 1; altrimenti moltiplica n per il fattoriale del numero precedente.
        return n <= 1 ? 1 : n * fattoriale(n - 1);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Lo calcola per 0, 5 e 10.
        for (int n = 0; n <= 10; n += 5) System.out.println(n + "! = " + fattoriale(n));
    }
}
```
```uscita
0! = 1
5! = 120
10! = 3628800
```

## Torre di Hanoi {#hanoi}
Per spostare n dischi se ne spostano n−1, poi il più grande, poi di nuovo gli n−1.

```esempio
// Risolve il gioco della torre di Hanoi: spostare una pila di dischi da un piolo a un altro, uno alla volta, senza mai mettere un disco su uno più piccolo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il conto delle mosse, visibile a tutti i metodi.
    static int mosse = 0;
    // Riceve il numero di dischi e i tre pioli: partenza, arrivo, appoggio.
    static void hanoi(int n, char da, char verso, char appoggio) {
        // Senza dischi non c’è niente da fare.
        if (n == 0) return;
        // Sposta tutti i dischi tranne il più grande sull’appoggio, chiamando sé stesso.
        hanoi(n - 1, da, appoggio, verso);
        // Sposta il disco più grande e lo scrive.
        System.out.print(n + ":" + da + verso + " ");
        // Conta una mossa.
        mosse++;
        // Riporta gli altri dischi sopra di lui.
        hanoi(n - 1, appoggio, verso, da);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Risolve il gioco con tre dischi.
        hanoi(3, 'A', 'C', 'B');
        // Scrive il totale.
        System.out.println("\n" + mosse + " mosse");
    }
}
```
```uscita
1:AC 2:AB 1:CB 3:AC 1:BA 2:BC 1:AC 
7 mosse
```

## Metodi generici {#generici}
`T` è un tipo qualunque, purché i suoi valori si possano confrontare.

```esempio
// Trova il valore più grande in un elenco di qualunque tipo che si possa confrontare.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // T sta per il tipo degli elementi; extends Comparable chiede che siano confrontabili.
    static <T extends Comparable<T>> T massimo(List<T> valori) {
        // Suppone che il più grande sia il primo.
        T migliore = valori.get(0);
        // compareTo() dà un numero positivo quando v è più grande: in quel caso lo tiene.
        for (T v : valori) if (v.compareTo(migliore) > 0) migliore = v;
        // Restituisce il migliore.
        return migliore;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Lo usa con dei numeri e con dei testi, confrontati in ordine alfabetico.
        System.out.println(massimo(List.of(3, 8, 5)) + " " + massimo(List.of("mare", "monte", "lago")));
    }
}
```
```uscita
8 monte
```

## Massimo comun divisore {#mcd}
L’algoritmo di Euclide in forma ricorsiva.

```esempio
// Trova il massimo comun divisore di due numeri con il metodo di Euclide.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i due numeri.
    static int mcd(int a, int b) {
        // Se il secondo è zero il risultato è il primo; altrimenti riprova con il secondo e il resto della divisione.
        return b == 0 ? a : mcd(b, a % b);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Lo calcola per 1071 e 462.
        System.out.println(mcd(1071, 462));
    }
}
```
```uscita
21
```
