---
titolo: Lambda e stream
obiettivo: Funzioni come valori ed elaborazione di sequenze.
---

## Filtrare e trasformare {#filtrare}
I passaggi si leggono nell’ordine in cui avvengono.

```esempio
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<Double> scontati = Stream.of(12.0, 7.5, 30.0, 4.2)
            .filter(p -> p > 5)
            .map(p -> p * 0.5)
            .collect(Collectors.toList());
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
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(IntStream.rangeClosed(1, 100).sum());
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
import java.util.*;
import java.util.function.*;

public class Main {
    public static void main(String[] args) {
        Map<String, IntBinaryOperator> operazioni = new TreeMap<>();
        operazioni.put("+", (a, b) -> a + b);
        operazioni.put("-", (a, b) -> a - b);
        operazioni.put("*", (a, b) -> a * b);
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
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        Map<Integer, List<String>> perLunghezza = Stream.of("sole", "luna", "stella", "re", "mare")
            .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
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
import java.util.function.*;

public class Main {
    public static void main(String[] args) {
        Function<Integer, Integer> doppio = n -> n * 2;
        Function<Integer, Integer> piuUno = n -> n + 1;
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
import java.util.*;

public class Main {
    static Optional<String> cerca(List<String> nomi, String inizio) {
        return nomi.stream().filter(n -> n.startsWith(inizio)).findFirst();
    }

    public static void main(String[] args) {
        List<String> nomi = List.of("Ada", "Alan", "Grace");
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
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(IntStream.rangeClosed(1, 6).reduce(1, (a, b) -> a * b));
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
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(Stream.iterate(1, n -> n * 2).limit(11).map(String::valueOf).collect(Collectors.joining(" ")));
    }
}
```
```uscita
1 2 4 8 16 32 64 128 256 512 1024
```
