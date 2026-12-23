---
titolo: Decisioni e cicli
obiettivo: Scegliere, ripetere, fermarsi.
---

## Dal voto al giudizio {#giudizio}
Vale la prima condizione vera.

```esempio
// Trasforma un voto in un giudizio a parole.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un metodo che riceve un numero e restituisce un testo, String. static permette di usarlo senza creare oggetti.
    static String giudizio(double voto) {
        // Se il voto è almeno 9 restituisce ottimo e il metodo finisce qui.
        if (voto >= 9) return "ottimo";
        // Altrimenti, se è almeno 7.
        if (voto >= 7) return "buono";
        // Altrimenti, se è almeno 6.
        if (voto >= 6) return "sufficiente";
        // In tutti gli altri casi.
        return "da recuperare";
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prende uno alla volta i quattro voti e scrive il giudizio di ciascuno.
        for (double voto : new double[] {10, 7.5, 6, 4}) System.out.println(voto + " " + giudizio(voto));
    }
}
```
```uscita
10.0 ottimo
7.5 buono
6.0 sufficiente
4.0 da recuperare
```

## Scegliere con switch {#switch}
La forma con la freccia restituisce un valore e non prosegue nel caso seguente.

```esempio
// Dice quanti giorni ha un mese a partire dal suo numero.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prova tre mesi.
        for (int mese : new int[] {2, 4, 7}) {
            // switch confronta il numero con i casi e dà un valore, che finisce in giorni.
            int giorni = switch (mese) {
                // Quattro mesi ne hanno 30.
                case 4, 6, 9, 11 -> 30;
                // Febbraio ne ha 28.
                case 2 -> 28;
                // default vale per tutti gli altri.
                default -> 31;
            };
            // Scrive il risultato.
            System.out.println("mese " + mese + ": " + giorni + " giorni");
        }
    }
}
```
```uscita
mese 2: 28 giorni
mese 4: 30 giorni
mese 7: 31 giorni
```

## Tavola pitagorica {#tavola}
Il ciclo interno completa una riga per ogni giro di quello esterno.

```esempio
// Scrive la tavola pitagorica dei numeri da 1 a 5.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il ciclo esterno sceglie la riga: parte da 1, si ripete finché non supera 5, aumenta di 1 ogni volta.
        for (int riga = 1; riga <= 5; riga++) {
            // Il ciclo interno passa le colonne; %4d scrive ogni prodotto su quattro posti.
            for (int colonna = 1; colonna <= 5; colonna++) System.out.print(String.format("%4d", riga * colonna));
            // Finita la riga va a capo.
            System.out.println();
        }
    }
}
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Media dei valori in ingresso {#media}
`hasNextDouble` risponde falso quando i dati sono finiti.

```esempio
// Legge numeri finché ce ne sono e ne calcola la media.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Scanner legge dalla tastiera.
        Scanner ingresso = new Scanner(System.in).useLocale(Locale.ROOT);
        // La somma parte da zero.
        double somma = 0;
        // Il conto dei numeri letti.
        int quanti = 0;
        // Continua finché c’è un altro numero da leggere.
        while (ingresso.hasNextDouble()) {
            // Legge il numero e lo aggiunge alla somma.
            somma += ingresso.nextDouble();
            // Conta un numero in più.
            quanti++;
        }
        // Scrive quanti sono e la media.
        System.out.println(quanti + " valori, media " + somma / quanti);
    }
}
```
```ingresso
12
13
14.5
```
```uscita
3 valori, media 13.166666666666666
```

## Congettura di Collatz {#collatz}
Un `long` evita che i valori intermedi superino il massimo.

```esempio
// Segue la regola di Collatz: se un numero è pari lo dimezza, se è dispari lo triplica e aggiunge 1, finché arriva a 1.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il numero di partenza e il valore più alto incontrato; long è un intero grande.
        long n = 27, massimo = n;
        // Il conto dei passi.
        int passi = 0;
        // != significa «diverso da»: continua finché n non è 1.
        while (n != 1) {
            // La domanda prima del ? decide: se n è pari vale n / 2, altrimenti 3 * n + 1.
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            // Tiene il più grande dei due.
            massimo = Math.max(massimo, n);
            // Conta un passo in più.
            passi++;
        }
        // Scrive il risultato.
        System.out.println(passi + " passi, valore più alto " + massimo);
    }
}
```
```uscita
111 passi, valore più alto 9232
```

## Numeri primi {#primi}
Basta cercare i divisori fino alla radice quadrata.

```esempio
// Trova i numeri primi fra 90 e 110.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // boolean è il tipo che contiene vero o falso: il metodo risponde se n è primo.
    static boolean primo(int n) {
        // I numeri sotto il 2 non sono primi.
        if (n < 2) return false;
        // Prova i divisori finché d per d non supera n: oltre non serve.
        for (int d = 2; d * d <= n; d++)
            // Se la divisione non ha resto, n ha un divisore e la risposta è falso.
            if (n % d == 0) return false;
        // Nessun divisore trovato: è primo.
        return true;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Passa tutti i numeri da 90 a 110.
        for (int n = 90; n <= 110; n++)
            // Scrive soltanto quelli per cui il metodo risponde vero.
            if (primo(n)) System.out.print(n + " ");
        // Alla fine va a capo.
        System.out.println();
    }
}
```
```uscita
97 101 103 107 109 
```

## Uscire da due cicli {#etichetta}
Un’etichetta permette a `break` di fermare anche il ciclo esterno.

```esempio
// Cerca un numero in una tabella e, appena lo trova, esce da due cicli insieme.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una tabella è un array di righe: qui tre righe di tre numeri.
        int[][] tabella = {{4, 9, 2}, {3, 5, 7}, {8, 1, 6}};
        // Dà il nome ricerca al ciclo che segue.
        ricerca:
        // Passa le righe, contate da 0.
        for (int r = 0; r < 3; r++)
            // Dentro ogni riga passa le colonne.
            for (int c = 0; c < 3; c++)
                // Controlla se l’elemento è 7.
                if (tabella[r][c] == 7) {
                    // Scrive dove si trova.
                    System.out.println("trovato in riga " + r + ", colonna " + c);
                    // break con il nome chiude anche il ciclo esterno.
                    break ricerca;
                }
    }
}
```
```uscita
trovato in riga 1, colonna 2
```

## Cifre di un numero {#cifre}
Il resto della divisione per dieci è l’ultima cifra.

```esempio
// Somma le cifre di un numero.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La somma parte da zero.
        int somma = 0;
        // Il resto della divisione per 10 è l’ultima cifra; dividere per 10 la toglie. Continua finché non resta niente.
        for (int resto = 90210; resto > 0; resto /= 10) somma += resto % 10;
        // Scrive la somma.
        System.out.println("somma delle cifre " + somma);
    }
}
```
```uscita
somma delle cifre 12
```
