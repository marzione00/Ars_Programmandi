---
titolo: Array e testi
obiettivo: Sequenze di dimensione fissa, stringhe e loro trasformazioni.
---

## Massimo e posizione {#massimo}
La lunghezza di un array non cambia; gli indici vanno da 0 a `length - 1`.

```esempio
// Trova la misura più grande e la sua posizione.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un array di interi: una fila di valori dello stesso tipo, con le posizioni contate da 0.
        int[] misure = {18, 25, 21, 30, 27};
        // Suppone che il più grande sia il primo.
        int posizione = 0;
        // Passa gli altri; length dice quanti sono.
        for (int i = 1; i < misure.length; i++)
            // Se ne trova uno più grande ne ricorda la posizione.
            if (misure[i] > misure[posizione]) posizione = i;
        // Scrive il valore e la posizione.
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
// Mostra la differenza fra dare un secondo nome a un array e farne una copia.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea un array e lo chiama a.
        int[] a = {1, 2, 3};
        // b indica lo stesso array: nessuna copia.
        int[] b = a;
        // clone() crea un array nuovo con gli stessi valori.
        int[] c = a.clone();
        // Cambia il primo elemento passando da a.
        a[0] = 99;
        // La modifica si vede anche da b; la copia è rimasta com’era.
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
// Scambia righe e colonne di una tabella di numeri.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La tabella di partenza: due righe, tre colonne.
        int[][] m = {{1, 2, 3}, {4, 5, 6}};
        // Prepara quella nuova: tre righe, due colonne, piene di zeri.
        int[][] t = new int[3][2];
        // Passa le righe della prima.
        for (int r = 0; r < 2; r++)
            // Copia ogni elemento scambiando riga e colonna.
            for (int c = 0; c < 3; c++) t[c][r] = m[r][c];
        // Scrive la tabella nuova.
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
// Mette in ordine dei numeri e poi dei nomi secondo la loro lunghezza.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I numeri in ordine sparso.
        int[] numeri = {5, 2, 8, 1};
        // sort() li ordina dal più piccolo.
        Arrays.sort(numeri);
        // toString() trasforma l’array in un testo da scrivere.
        System.out.println(Arrays.toString(numeri));
        // Tre nomi.
        String[] nomi = {"Grace", "Ada", "Edsger"};
        // Con un criterio proprio: String::length usa la lunghezza del nome.
        Arrays.sort(nomi, Comparator.comparing(String::length));
        // Li scrive, dal più corto al più lungo.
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
// Mostra perché due testi si confrontano con equals e non con ==.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un testo.
        String a = "ciao";
        // Un altro oggetto con lo stesso contenuto.
        String b = new String("ciao");
        // == chiede se sono lo stesso oggetto: falso. equals chiede se il contenuto è uguale: vero.
        System.out.println((a == b) + " " + a.equals(b));
        // compareTo() dà un numero negativo quando il primo testo viene prima in ordine alfabetico.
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
// Costruisce un testo pezzo dopo pezzo senza creare ogni volta un testo nuovo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // StringBuilder è un testo che si può allungare.
        StringBuilder testo = new StringBuilder();
        // Aggiunge i numeri da 1 a 10, con un trattino dopo ciascuno tranne l’ultimo.
        for (int i = 1; i <= 10; i++) testo.append(i).append(i < 10 ? "-" : "");
        // Scrive il risultato.
        System.out.println(testo);
        // reverse() rovescia una parola.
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
// Legge una riga con un nome e due voti separati da punto e virgola e ne calcola la media.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La riga da dividere: contiene anche qualche spazio di troppo.
        String riga = "Ada; 28 ; 30";
        // La somma dei voti.
        int somma = 0;
        // split() divide il testo dove trova il punto e virgola.
        String[] campi = riga.split(";");
        // Dal secondo pezzo in poi: trim() toglie gli spazi, parseInt() trasforma il testo in numero.
        for (int i = 1; i < campi.length; i++) somma += Integer.parseInt(campi[i].trim());
        // Scrive il nome e la media; dividere per 2.0 conserva i decimali.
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
// Controlla se una frase si legge uguale anche al contrario, senza badare a spazi e maiuscole.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La frase da controllare.
        String frase = "I topi non avevano nipoti";
        // La scrive in minuscolo e toglie tutto ciò che non è una lettera.
        String lettere = frase.toLowerCase().replaceAll("[^a-z]", "");
        // Confronta le lettere con le stesse lettere rovesciate.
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
// Conta quante volte compare ogni lettera di una parola.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Ventisei contatori, uno per lettera, tutti a zero.
        int[] conteggio = new int[26];
        // Prende una lettera alla volta; c - 'a' vale 0 per la a, 1 per la b, e indica il contatore da aumentare.
        for (char c : "mississippi".toCharArray()) conteggio[c - 'a']++;
        // Passa tutti i contatori.
        for (int i = 0; i < 26; i++)
            // Scrive soltanto le lettere trovate, con il loro numero.
            if (conteggio[i] > 0) System.out.print((char) ('a' + i) + "" + conteggio[i] + " ");
        // Va a capo.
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
// Scrive un listino in colonne allineate.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I nomi degli articoli.
        String[] nomi = {"Matita", "Quaderno", "Zaino"};
        // I prezzi, nello stesso ordine.
        double[] prezzi = {0.8, 2.35, 39.9};
        // %-10s scrive il nome su dieci posti a sinistra, %7.2f il prezzo su sette posti con due decimali.
        for (int i = 0; i < 3; i++) System.out.println(String.format(Locale.ROOT, "%-10s%7.2f", nomi[i], prezzi[i]));
    }
}
```
```uscita
Matita       0.80
Quaderno     2.35
Zaino       39.90
```
