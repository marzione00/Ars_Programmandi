---
titolo: Raccolte ed eccezioni
obiettivo: Associare valori a chiavi e gestire gli errori.
---
Una mappa associa un valore a ogni chiave. `TreeMap` mantiene le chiavi in ordine, `HashMap` è più rapida e non garantisce alcun ordine.

```esempio
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> conteggi = new TreeMap<>();
        for (String parola : "il gatto e il topo".split(" ")) {
            conteggi.put(parola, conteggi.getOrDefault(parola, 0) + 1);
        }
        for (Map.Entry<String, Integer> voce : conteggi.entrySet()) {
            System.out.println(voce.getKey() + ": " + voce.getValue());
        }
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
public class Main {
    public static void main(String[] args) {
        for (String testo : new String[] {"12", "ventidue", "30"}) {
            try {
                int n = Integer.parseInt(testo);
                System.out.println(n * 2);
            } catch (NumberFormatException e) {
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
public class Main {
    static double radice(double x) {
        if (x < 0) throw new IllegalArgumentException("la radice richiede un numero non negativo");
        return Math.sqrt(x);
    }

    public static void main(String[] args) {
        System.out.println(radice(9));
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
import java.io.File;
import java.io.IOException;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        double somma = 0;
        int righe = 0;
        try (Scanner lettore = new Scanner(new File("temperature.txt"))) {
            while (lettore.hasNext()) {
                String citta = lettore.next();
                somma += lettore.nextDouble();
                righe++;
            }
        }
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
import java.util.List;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<Integer> numeri = List.of(3, 8, 5, 12, 7);
        List<Integer> quadrati = numeri.stream()
            .filter(n -> n % 2 == 1)
            .map(n -> n * n)
            .collect(Collectors.toList());
        System.out.println(quadrati);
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
