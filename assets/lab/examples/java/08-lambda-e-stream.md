---
titolo: Lambda e stream
obiettivo: Funzioni come valori ed elaborazione di sequenze.
---

## Filtrare e trasformare {#filtrare}
I passaggi si leggono nell’ordine in cui avvengono.

```esempio
// Tiene i prezzi sopra 5 euro e li dimezza, descrivendo i passaggi uno dopo l’altro.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Uno stream è una sequenza di valori che attraversa vari passaggi.
        List<Double> scontati = Stream.of(12.0, 7.5, 30.0, 4.2)
            // filter() tiene quelli per cui la condizione è vera; p -> p > 5 è una funzione breve che riceve p.
            .filter(p -> p > 5)
            // map() trasforma ogni valore: qui lo dimezza.
            .map(p -> p * 0.5)
            // collect() raccoglie il risultato in una lista.
            .collect(Collectors.toList());
        // La scrive.
        System.out.println(scontati);
    }
}
```
```uscita
[6.0, 3.75, 15.0]
```

## Somme e statistiche {#statistiche}
Un flusso di interi sa calcolare totale, media ed estremi.

```esempio
// Somma i numeri da 1 a 100 e riassume alcune misure.

// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // rangeClosed() produce i numeri da 1 a 100, estremi compresi; sum() li somma.
        System.out.println(IntStream.rangeClosed(1, 100).sum());
        // summaryStatistics() dà in una volta quanti sono, somma, minimo, media e massimo.
        System.out.println(IntStream.of(18, 25, 21, 30).summaryStatistics());
    }
}
```
```uscita
5050
IntSummaryStatistics{count=4, sum=94, min=18, max=30, avg=23.5}
```

## Funzioni in una mappa {#operazioni}
Una lambda è un valore: si conserva e si applica più tardi.

```esempio
// Una piccola calcolatrice: a ogni segno è associata la funzione che esegue il calcolo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili i tipi che contengono una funzione.
import java.util.function.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // IntBinaryOperator è il tipo di una funzione che riceve due interi e ne dà uno.
        Map<String, IntBinaryOperator> operazioni = new TreeMap<>();
        // Al segno + associa la somma.
        operazioni.put("+", (a, b) -> a + b);
        // Al segno - la sottrazione.
        operazioni.put("-", (a, b) -> a - b);
        // Al segno * la moltiplicazione.
        operazioni.put("*", (a, b) -> a * b);
        // forEach() percorre le voci; applyAsInt() chiama la funzione con 8 e 3.
        operazioni.forEach((segno, f) -> System.out.println("8 " + segno + " 3 = " + f.applyAsInt(8, 3)));
    }
}
```
```uscita
8 * 3 = 24
8 + 3 = 11
8 - 3 = 5
```

## Raggruppare {#raggruppare}
`groupingBy` divide gli elementi secondo una chiave.

```esempio
// Raggruppa alcune parole secondo la loro lunghezza.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Le parole da raggruppare entrano nello stream.
        Map<Integer, List<String>> perLunghezza = Stream.of("sole", "luna", "stella", "re", "mare")
            // groupingBy() le divide per lunghezza, in una mappa ordinata che contiene liste.
            .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
        // Scrive i gruppi.
        System.out.println(perLunghezza);
    }
}
```
```uscita
{2=[re], 4=[sole, luna, mare], 6=[stella]}
```

## Comporre funzioni {#comporre}
`andThen` applica la seconda funzione al risultato della prima.

```esempio
// Unisce due funzioni e mostra che l’ordine conta.

// Rende disponibili i tipi che contengono una funzione.
import java.util.function.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una funzione che raddoppia.
        Function<Integer, Integer> doppio = n -> n * 2;
        // Una funzione che aggiunge 1.
        Function<Integer, Integer> piuUno = n -> n + 1;
        // andThen esegue la prima e poi la seconda: 5 → 10 → 11. compose fa il contrario: 5 → 6 → 12.
        System.out.println(doppio.andThen(piuUno).apply(5) + " " + doppio.compose(piuUno).apply(5));
    }
}
```
```uscita
11 12
```

## Un risultato che può mancare {#optional}
`Optional` obbliga a dire che cosa fare quando non c’è risposta.

```esempio
// Cerca un nome che comincia con certe lettere; la risposta può mancare.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Optional contiene un valore oppure niente.
    static Optional<String> cerca(List<String> nomi, String inizio) {
        // Tiene i nomi che cominciano così e prende il primo.
        return nomi.stream().filter(n -> n.startsWith(inizio)).findFirst();
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I nomi in cui cercare.
        List<String> nomi = List.of("Ada", "Alan", "Grace");
        // orElse() dà il testo indicato quando la risposta è vuota.
        System.out.println(cerca(nomi, "Al").orElse("nessuno") + " " + cerca(nomi, "Z").orElse("nessuno"));
    }
}
```
```uscita
Alan nessuno
```

## Ridurre a un valore {#ridurre}
`reduce` combina gli elementi due alla volta; `joining` li unisce in un testo.

```esempio
// Combina una sequenza di valori in un valore solo.

// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // reduce() parte da 1 e moltiplica via via: è il fattoriale di 6.
        System.out.println(IntStream.rangeClosed(1, 6).reduce(1, (a, b) -> a * b));
        // joining() unisce i testi con una virgola, fra parentesi quadre.
        System.out.println(Stream.of("a", "b", "c").collect(Collectors.joining(", ", "[", "]")));
    }
}
```
```uscita
720
[a, b, c]
```

## Una sequenza senza fine {#infinita}
`iterate` genera i valori uno dall’altro; `limit` stabilisce quanti prenderne.

```esempio
// Prende i primi undici valori di una sequenza che non finirebbe mai.

// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // iterate() parte da 1 e raddoppia senza fine; limit(11) si ferma all’undicesimo; map() li trasforma in testo; joining() li unisce.
        System.out.println(Stream.iterate(1, n -> n * 2).limit(11).map(String::valueOf).collect(Collectors.joining(" ")));
    }
}
```
```uscita
1 2 4 8 16 32 64 128 256 512 1024
```
