---
titolo: Raccolte ed eccezioni
obiettivo: Associare valori a chiavi e gestire gli errori.
---
Una mappa associa un valore a ogni chiave. `TreeMap` mantiene le chiavi in ordine, `HashMap` è più rapida e non garantisce alcun ordine.

```esempio
// Conta quante volte compare ogni parola di una frase.

// Rende disponibile Map, che associa chiavi e valori.
import java.util.Map;
// Rende disponibile TreeMap, che tiene le chiavi in ordine.
import java.util.TreeMap;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // A ogni parola corrisponde un numero.
        Map<String, Integer> conteggi = new TreeMap<>();
        // split(" ") divide la frase agli spazi.
        for (String parola : "il gatto e il topo".split(" ")) {
            // Legge il conto attuale, oppure 0, e aggiunge 1.
            conteggi.put(parola, conteggi.getOrDefault(parola, 0) + 1);
        }
        // Ogni voce della mappa è una coppia.
        for (Map.Entry<String, Integer> voce : conteggi.entrySet()) {
            // La chiave e il suo valore.
            System.out.println(voce.getKey() + ": " + voce.getValue());
        }
        // Per una chiave che manca get() dà null.
        System.out.println(conteggi.containsKey("cane") + " " + conteggi.get("cane"));
    }
}
```
```uscita
e: 1
gatto: 1
il: 2
topo: 1
false null
```

`Set` contiene invece valori distinti: `TreeSet` in ordine, `HashSet` senza ordine.

## Gestire un errore

Un’eccezione interrompe il metodo e risale fino al primo `catch` adatto. Se nessuno la raccoglie il programma termina, e il messaggio elenca i metodi attraversati con il numero di riga.

```esempio
// Converte dei testi in numeri e prosegue anche quando uno non è un numero.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Esamina i testi uno alla volta.
        for (String testo : new String[] {"12", "ventidue", "30"}) {
            try {
                // Prova a convertire: con «ventidue» Java segnala un errore.
                int n = Integer.parseInt(testo);
                // Si esegue soltanto se la conversione è riuscita.
                System.out.println(n * 2);
            // catch raccoglie l’errore, così il programma non si ferma.
            } catch (NumberFormatException e) {
                // Dice quale testo è stato saltato.
                System.out.println(testo + " non è un numero e viene saltato");
            }
        }
    }
}
```
```uscita
24
ventidue non è un numero e viene saltato
60
```

## Segnalare un errore

```esempio errore="IllegalArgumentException: la radice richiede un numero non negativo"
// Un errore che nessuno raccoglie interrompe il programma.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il metodo riceve un numero.
    static double radice(double x) {
        // throw segnala un errore se il valore non è accettabile.
        if (x < 0) throw new IllegalArgumentException("la radice richiede un numero non negativo");
        // Altrimenti calcola la radice.
        return Math.sqrt(x);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un valore accettabile.
        System.out.println(radice(9));
        // Un valore rifiutato: senza try e catch il programma finisce qui.
        System.out.println(radice(-1));
    }
}
```

Le eccezioni che derivano da `RuntimeException`, come questa, indicano di solito un errore di programmazione. Le altre, per esempio `IOException`, riguardano circostanze esterne e il compilatore obbliga a gestirle con `try` oppure a dichiararle con `throws`.

## Leggere un file

La forma `try (…)` chiude il file al termine del blocco, anche in caso di errore.

```file nome=temperature.txt
Milano 4.5
Roma 11.2
Palermo 15.8
```

```esempio
// Legge un file di temperature e ne calcola la media.

// Rende disponibile File, che indica un file per nome.
import java.io.File;
// Rende disponibile il tipo di errore dei file.
import java.io.IOException;
// Rende disponibile Scanner, che legge dalla tastiera.
import java.util.Scanner;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws IOException {
        // La somma parte da zero.
        double somma = 0;
        // Il conto delle righe.
        int righe = 0;
        // Ciò che si apre fra queste parentesi viene chiuso da solo alla fine.
        try (Scanner lettore = new Scanner(new File("temperature.txt"))) {
            // Continua finché c’è qualcosa da leggere.
            while (lettore.hasNext()) {
                // Legge il nome della città.
                String citta = lettore.next();
                // Legge la temperatura e la aggiunge.
                somma += lettore.nextDouble();
                // Conta la riga.
                righe++;
            }
        }
        // %d è un intero, %.2f un numero con due decimali.
        System.out.printf("%d città, media %.2f%n", righe, somma / righe);
    }
}
```
```uscita
3 città, media 10.50
```

## Elaborare una sequenza

Uno `Stream` descrive una catena di operazioni sugli elementi di una raccolta.

```esempio
// Elabora una lista con uno stream: una catena di operazioni al posto di un ciclo.

// Rende disponibile List, l’elenco.
import java.util.List;
// Rende disponibili gli strumenti che raccolgono i risultati.
import java.util.stream.Collectors;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I numeri di partenza.
        List<Integer> numeri = List.of(3, 8, 5, 12, 7);
        // stream() fa scorrere gli elementi uno dopo l’altro.
        List<Integer> quadrati = numeri.stream()
            // filter() lascia passare i dispari.
            .filter(n -> n % 2 == 1)
            // map() trasforma ogni numero nel suo quadrato.
            .map(n -> n * n)
            // collect() raccoglie i risultati in una lista nuova.
            .collect(Collectors.toList());
        // Scrive i quadrati.
        System.out.println(quadrati);
        // mapToInt() prepara dei numeri interi, sum() li somma.
        System.out.println(numeri.stream().mapToInt(n -> n).sum());
    }
}
```
```uscita
[9, 25, 49]
35
```

## Esercizio: Conteggio delle parole {#parole}
Leggi una riga e conta quante volte compare ciascuna parola, senza distinguere fra maiuscole e minuscole. Stampa le parole in ordine alfabetico, una per riga, nel formato `parola: conteggio`.

```inizio
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String frase = new Scanner(System.in).nextLine();

    }
}
```
```soluzione
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String frase = new Scanner(System.in).nextLine();
        Map<String, Integer> conteggi = new TreeMap<>();
        for (String parola : frase.toLowerCase().split(" ")) {
            conteggi.put(parola, conteggi.getOrDefault(parola, 0) + 1);
        }
        for (String parola : conteggi.keySet()) {
            System.out.println(parola + ": " + conteggi.get(parola));
        }
    }
}
```
```sbagliata
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String frase = new Scanner(System.in).nextLine();
        Map<String, Integer> conteggi = new TreeMap<>();
        for (String parola : frase.split(" ")) {
            conteggi.put(parola, conteggi.getOrDefault(parola, 0) + 1);
        }
        for (String parola : conteggi.keySet()) {
            System.out.println(parola + ": " + conteggi.get(parola));
        }
    }
}
```
```prova ingresso="il gatto e il topo\n"
e: 1
gatto: 1
il: 2
topo: 1
```
```prova nome="Maiuscole e minuscole indicano la stessa parola." ingresso="Un giorno un re un Regno\n"
giorno: 1
re: 1
regno: 1
un: 3
```
```suggerimento
`getOrDefault(parola, 0)` restituisce il conteggio attuale, oppure 0 se la parola non è ancora nella mappa.
```

## Esercizio: Somma dei soli numeri {#somma_valida}
Scrivi il metodo `static int somma(String testo)`, che riceve un testo con elementi separati da spazi e restituisce la somma di quelli che sono numeri interi, ignorando gli altri. Per `"12 tre 5"` il risultato è 17.

```inizio
public class Main {
    static int somma(String testo) {
        int totale = 0;
        for (String parte : testo.split(" ")) {
            totale += Integer.parseInt(parte);
        }
        return totale;
    }

    public static void main(String[] args) {
        System.out.println(somma("12 tre 5"));
    }
}
```
```soluzione
public class Main {
    static int somma(String testo) {
        int totale = 0;
        for (String parte : testo.split(" ")) {
            try {
                totale += Integer.parseInt(parte);
            } catch (NumberFormatException e) {
                // l'elemento non è un numero: si passa al successivo
            }
        }
        return totale;
    }

    public static void main(String[] args) {
        System.out.println(somma("12 tre 5"));
    }
}
```
```sbagliata
public class Main {
    static int somma(String testo) {
        int totale = 0;
        try {
            for (String parte : testo.split(" ")) {
                totale += Integer.parseInt(parte);
            }
        } catch (NumberFormatException e) {
            return totale;
        }
        return totale;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="12 tre 5" uscita="17"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.somma("12 tre 5")); }
}
```
```verifica nome="Nessun numero valido" uscita="0"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.somma("uno 2.5 x")); }
}
```
```verifica nome="Anche i numeri negativi: -5 x 3 -10" uscita="-12"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.somma("-5 x 3 -10")); }
}
```
```suggerimento
Il blocco `try` va dentro il ciclo: in questo modo un elemento non valido non interrompe gli altri.
```
