---
titolo: Array e liste
obiettivo: Raccogliere molti valori ed elaborarli in sequenza.
---
Un array contiene un numero fisso di valori dello stesso tipo. Il primo elemento ha indice 0, l’ultimo `length - 1`.

```esempio
// Crea un array di misure, lo modifica e ne calcola la media.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Quattro numeri in fila: la lunghezza di un array non cambia più.
        double[] misure = {12.1, 11.8, 12.4, 12.0};
        // Il secondo elemento ha posizione 1, perché si comincia da 0.
        misure[1] = 11.7;
        // Il primo elemento e l’ultimo, che ha posizione length − 1.
        System.out.println(misure[0] + " " + misure[misure.length - 1]);
        // La somma parte da zero.
        double somma = 0;
        // A ogni giro m è un elemento dell’array.
        for (double m : misure) {
            // Lo aggiunge alla somma.
            somma += m;
        }
        // Divide per il numero degli elementi e scrive tre decimali.
        System.out.printf("%.3f%n", somma / misure.length);
        // new crea un array di cinque interi.
        int[] contatori = new int[5];
        // Gli elementi di un array nuovo valgono zero.
        System.out.println(contatori[3]);
    }
}
```
```uscita
12.1 12.0
12.050
0
```

Il ciclo `for (double m : misure)` assegna a `m`, uno dopo l’altro, tutti gli elementi. `new int[5]` crea un array di cinque elementi, tutti uguali a zero.

## Un indice che non esiste

```esempio errore="ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3"
// Mostra un errore frequente: un giro di troppo, oltre la fine dell’array.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Tre elementi, nelle posizioni 0, 1 e 2.
        int[] v = {3, 1, 2};
        // Il segno <= fa arrivare i fino a 3: per fermarsi in tempo servirebbe <.
        for (int i = 0; i <= v.length; i++) {
            // La posizione 3 non esiste: Java interrompe il programma con un errore.
            System.out.println(v[i]);
        }
    }
}
```

La macchina virtuale controlla ogni accesso e lancia un’eccezione. La condizione corretta è `i < v.length`.

## Liste

`ArrayList` è una sequenza che può crescere. Il tipo degli elementi si scrive fra parentesi angolari e deve essere una classe: per gli interi si usa `Integer`, per i numeri con la virgola `Double`.

```esempio
// Usa una lista, che può crescere e diminuire.

// Rende disponibile ArrayList, il tipo di lista più usato.
import java.util.ArrayList;
// Rende disponibili gli strumenti per ordinare.
import java.util.Collections;
// Rende disponibile List, l’elenco.
import java.util.List;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea una lista vuota di testi.
        List<String> nomi = new ArrayList<>();
        // add() aggiunge in fondo.
        nomi.add("Grace");
        // Un secondo nome.
        nomi.add("Ada");
        // Un terzo.
        nomi.add("Alan");
        // Mette i nomi in ordine alfabetico.
        Collections.sort(nomi);
        // Una lista si può scrivere intera.
        System.out.println(nomi);
        // get(0) dà il primo elemento, size() il loro numero.
        System.out.println(nomi.get(0) + ", " + nomi.size() + " nomi");
        // contains() dice se un nome c’è, indexOf() in quale posizione.
        System.out.println(nomi.contains("Grace") + " " + nomi.indexOf("Alan"));
        // remove() toglie un elemento.
        nomi.remove("Ada");
        // La lista si è accorciata.
        System.out.println(nomi);
    }
}
```
```uscita
[Ada, Alan, Grace]
Ada, 3 nomi
true 1
[Alan, Grace]
```

| Operazione | Array | Lista |
|---|---|---|
| leggere | `v[i]` | `l.get(i)` |
| modificare | `v[i] = x` | `l.set(i, x)` |
| aggiungere | non possibile | `l.add(x)` |
| lunghezza | `v.length` | `l.size()` |

## Esercizio: Sopra la media {#media}
Leggi numeri finché l’ingresso termina, poi stampa la media con due decimali e, nella riga successiva, quanti valori la superano. Si può supporre che ci sia almeno un numero.

```inizio
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        List<Double> valori = new ArrayList<>();
        while (tastiera.hasNextDouble()) {
            valori.add(tastiera.nextDouble());
        }

    }
}
```
```soluzione
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        List<Double> valori = new ArrayList<>();
        while (tastiera.hasNextDouble()) {
            valori.add(tastiera.nextDouble());
        }
        double somma = 0;
        for (double v : valori) somma += v;
        double media = somma / valori.size();
        int sopra = 0;
        for (double v : valori) {
            if (v > media) sopra++;
        }
        System.out.printf("%.2f%n", media);
        System.out.println(sopra);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        double somma = 0;
        int quanti = 0, sopra = 0;
        while (tastiera.hasNextDouble()) {
            double v = tastiera.nextDouble();
            somma += v;
            quanti++;
            if (v > somma / quanti) sopra++;
        }
        System.out.printf("%.2f%n", somma / quanti);
        System.out.println(sopra);
    }
}
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="Valori crescenti." ingresso="1 2 3 4\n"
2.50
2
```
```prova nome="Valori tutti uguali." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
Servono due cicli: il primo calcola la somma, il secondo conta gli elementi quando la media è già nota.
```

## Esercizio: Invertire un array {#inverti}
Leggi un intero `n` e poi `n` numeri interi. Inverti l’ordine degli elementi all’interno dello stesso array, scambiandoli a coppie, e stampali su una riga separati da uno spazio.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int n = tastiera.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = tastiera.nextInt();

        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int n = tastiera.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = tastiera.nextInt();
        for (int i = 0; i < n / 2; i++) {
            int copia = v[i];
            v[i] = v[n - 1 - i];
            v[n - 1 - i] = copia;
        }
        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int n = tastiera.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = tastiera.nextInt();
        for (int i = 0; i < n; i++) {
            int copia = v[i];
            v[i] = v[n - 1 - i];
            v[n - 1 - i] = copia;
        }
        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```prova ingresso="4\n1 2 3 4\n"
4 3 2 1
```
```prova nome="Un numero dispari di elementi." ingresso="5\n7 1 9 3 5\n"
5 3 9 1 7
```
```prova nome="Un solo elemento." ingresso="1\n8\n"
8
```
```regola richiede="\]\s*=(?!=)[\s\S]*\]\s*=(?!=)"
Scambia gli elementi dentro l’array: stamparli dall’ultimo al primo non modifica l’array.
```
```suggerimento
L’elemento che va scambiato con `v[i]` è `v[n - 1 - i]`.
```
```suggerimento
Bastano `n / 2` scambi: proseguire fino a `n` riporterebbe gli elementi al loro posto.
```
