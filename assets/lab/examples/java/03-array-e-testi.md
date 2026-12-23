---
titolo: Array e testi
obiettivo: Sequenze di dimensione fissa, stringhe e loro trasformazioni.
---

## Massimo e posizione {#massimo}
La lunghezza di un array non cambia; gli indici vanno da 0 a `length - 1`.

```esempio
public class Main {
    public static void main(String[] args) {
        int[] misure = {18, 25, 21, 30, 27};
        int posizione = 0;
        for (int i = 1; i < misure.length; i++)
            if (misure[i] > misure[posizione]) posizione = i;
        System.out.println(misure[posizione] + " in posizione " + posizione);
    }
}
```
```uscita
30 in posizione 3
```

## Copia o riferimento {#copia}
Assegnando un array si copia il riferimento; `clone` crea un secondo array.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        int[] b = a;
        int[] c = a.clone();
        a[0] = 99;
        System.out.println(Arrays.toString(b) + " " + Arrays.toString(c));
    }
}
```
```uscita
[99, 2, 3] [1, 2, 3]
```

## Tabella trasposta {#trasposta}
Un array di array: la riga `r` e la colonna `c` si scambiano.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}};
        int[][] t = new int[3][2];
        for (int r = 0; r < 2; r++)
            for (int c = 0; c < 3; c++) t[c][r] = m[r][c];
        System.out.println(Arrays.deepToString(t));
    }
}
```
```uscita
[[1, 4], [2, 5], [3, 6]]
```

## Ordinare {#ordinare}
`Arrays.sort` ordina sul posto; con gli oggetti si può indicare un criterio.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] numeri = {5, 2, 8, 1};
        Arrays.sort(numeri);
        System.out.println(Arrays.toString(numeri));
        String[] nomi = {"Grace", "Ada", "Edsger"};
        Arrays.sort(nomi, Comparator.comparing(String::length));
        System.out.println(Arrays.toString(nomi));
    }
}
```
```uscita
[1, 2, 5, 8]
[Ada, Grace, Edsger]
```

## Confrontare testi {#equals}
`==` chiede se è lo stesso oggetto, `equals` se il contenuto è uguale.

```esempio
public class Main {
    public static void main(String[] args) {
        String a = "ciao";
        String b = new String("ciao");
        System.out.println((a == b) + " " + a.equals(b));
        System.out.println("Ada".compareTo("Alan") < 0);
    }
}
```
```uscita
false true
true
```

## Costruire un testo lungo {#builder}
Una `String` non cambia mai: nei cicli si usa `StringBuilder`, che evita di copiare tutto a ogni giunta.

```esempio
public class Main {
    public static void main(String[] args) {
        StringBuilder testo = new StringBuilder();
        for (int i = 1; i <= 10; i++) testo.append(i).append(i < 10 ? "-" : "");
        System.out.println(testo);
        System.out.println(new StringBuilder("lezione").reverse());
    }
}
```
```uscita
1-2-3-4-5-6-7-8-9-10
enoizel
```

## Dividere una riga {#dividere}
`split` riceve un modello; `trim` toglie gli spazi intorno.

```esempio
public class Main {
    public static void main(String[] args) {
        String riga = "Ada; 28 ; 30";
        int somma = 0;
        String[] campi = riga.split(";");
        for (int i = 1; i < campi.length; i++) somma += Integer.parseInt(campi[i].trim());
        System.out.println(campi[0] + " " + somma / 2.0);
    }
}
```
```uscita
Ada 29.0
```

## Palindromo {#palindromo}
Si tolgono i caratteri che non sono lettere, poi si confronta con il testo rovesciato.

```esempio
public class Main {
    public static void main(String[] args) {
        String frase = "I topi non avevano nipoti";
        String lettere = frase.toLowerCase().replaceAll("[^a-z]", "");
        System.out.println(lettere.contentEquals(new StringBuilder(lettere).reverse()));
    }
}
```
```uscita
true
```

## Contare le lettere {#conta}
Un array di 26 contatori: la distanza da `'a'` è la posizione.

```esempio
public class Main {
    public static void main(String[] args) {
        int[] conteggio = new int[26];
        for (char c : "mississippi".toCharArray()) conteggio[c - 'a']++;
        for (int i = 0; i < 26; i++)
            if (conteggio[i] > 0) System.out.print((char) ('a' + i) + "" + conteggio[i] + " ");
        System.out.println();
    }
}
```
```uscita
i4 m1 p2 s4 
```

## Formattare una tabella {#tabella}
Il segno meno allinea a sinistra; il numero indica la larghezza.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String[] nomi = {"Matita", "Quaderno", "Zaino"};
        double[] prezzi = {0.8, 2.35, 39.9};
        for (int i = 0; i < 3; i++) System.out.println(String.format(Locale.ROOT, "%-10s%7.2f", nomi[i], prezzi[i]));
    }
}
```
```uscita
Matita       0.80
Quaderno     2.35
Zaino       39.90
```
