---
titolo: Metodi
obiettivo: Argomenti, sovraccarico, ricorsione e tipi generici.
---

## Gli argomenti si copiano {#copia}
Il metodo riceve una copia: del numero, oppure del riferimento all’array.

```esempio
public class Main {
    static void modifica(int n, int[] v) {
        n = 100;
        v[0] = n;
    }

    public static void main(String[] args) {
        int n = 1;
        int[] v = {1};
        modifica(n, v);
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
public class Main {
    static String descrivi(int n) { return "intero " + n; }
    static String descrivi(double x) { return "reale " + x; }
    static String descrivi(String t) { return "testo di " + t.length() + " caratteri"; }

    public static void main(String[] args) {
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
public class Main {
    static double media(double... valori) {
        double somma = 0;
        for (double x : valori) somma += x;
        return valori.length == 0 ? 0 : somma / valori.length;
    }

    public static void main(String[] args) {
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
public class Main {
    static long fattoriale(int n) {
        return n <= 1 ? 1 : n * fattoriale(n - 1);
    }

    public static void main(String[] args) {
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
public class Main {
    static int mosse = 0;
    static void hanoi(int n, char da, char verso, char appoggio) {
        if (n == 0) return;
        hanoi(n - 1, da, appoggio, verso);
        System.out.print(n + ":" + da + verso + " ");
        mosse++;
        hanoi(n - 1, appoggio, verso, da);
    }

    public static void main(String[] args) {
        hanoi(3, 'A', 'C', 'B');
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
import java.util.*;

public class Main {
    static <T extends Comparable<T>> T massimo(List<T> valori) {
        T migliore = valori.get(0);
        for (T v : valori) if (v.compareTo(migliore) > 0) migliore = v;
        return migliore;
    }

    public static void main(String[] args) {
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
public class Main {
    static int mcd(int a, int b) {
        return b == 0 ? a : mcd(b, a % b);
    }

    public static void main(String[] args) {
        System.out.println(mcd(1071, 462));
    }
}
```
```uscita
21
```
