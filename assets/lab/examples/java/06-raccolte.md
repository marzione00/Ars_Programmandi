---
titolo: Raccolte
obiettivo: Liste, mappe, insiemi e code della libreria.
---

## Una lista che cresce {#lista}
`ArrayList` si allunga quando serve; `remove` con un indice toglie quella posizione.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> spesa = new ArrayList<>(List.of("pane", "latte"));
        spesa.add("mele");
        spesa.add(0, "uova");
        String tolto = spesa.remove(1);
        System.out.println(spesa + " tolto: " + tolto);
    }
}
```
```uscita
[uova, latte, mele] tolto: pane
```

## Una rubrica {#mappa}
`TreeMap` tiene le chiavi in ordine; `getOrDefault` evita il valore nullo.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, String> rubrica = new TreeMap<>();
        rubrica.put("Grace", "555 03");
        rubrica.put("Ada", "555 01");
        for (Map.Entry<String, String> voce : rubrica.entrySet()) System.out.println(voce.getKey() + " " + voce.getValue());
        System.out.println(rubrica.getOrDefault("Edsger", "non trovato"));
    }
}
```
```uscita
Ada 555 01
Grace 555 03
non trovato
```

## Contare le parole {#conta}
`merge` mette 1 se la chiave è nuova, altrimenti somma.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> conteggio = new TreeMap<>();
        for (String parola : "il gatto e il cane e il topo".split(" ")) conteggio.merge(parola, 1, Integer::sum);
        System.out.println(conteggio);
    }
}
```
```uscita
{cane=1, e=2, gatto=1, il=3, topo=1}
```

## Insiemi {#insiemi}
Intersezione e differenza si ottengono modificando una copia.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Set<String> inglese = new TreeSet<>(List.of("Ada", "Alan", "Grace"));
        Set<String> tedesco = new TreeSet<>(List.of("Alan", "Edsger"));
        Set<String> entrambe = new TreeSet<>(inglese);
        entrambe.retainAll(tedesco);
        Set<String> solo = new TreeSet<>(inglese);
        solo.removeAll(tedesco);
        System.out.println(entrambe + " " + solo);
    }
}
```
```uscita
[Alan] [Ada, Grace]
```

## Coda e pila {#coda}
`ArrayDeque` lavora da entrambe le estremità.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> d = new ArrayDeque<>();
        for (int n = 1; n <= 3; n++) d.addLast(n);
        System.out.println("in coda: " + d.peekFirst() + ", in pila: " + d.peekLast());
        d.removeFirst();
        System.out.println(d);
    }
}
```
```uscita
in coda: 1, in pila: 3
[2, 3]
```

## Coda di priorità {#priorita}
Esce sempre l’elemento più piccolo secondo il criterio scelto.

```esempio
import java.util.*;

public class Main {
    record Paziente(String nome, int urgenza) {}

    public static void main(String[] args) {
        PriorityQueue<Paziente> attesa = new PriorityQueue<>(Comparator.comparingInt(Paziente::urgenza));
        attesa.add(new Paziente("Ada", 3));
        attesa.add(new Paziente("Alan", 1));
        attesa.add(new Paziente("Grace", 2));
        while (!attesa.isEmpty()) System.out.print(attesa.remove().nome() + " ");
        System.out.println();
    }
}
```
```uscita
Alan Grace Ada 
```

## Ordinare con più criteri {#ordinare}
Prima il voto, dal più alto; a parità, il nome.

```esempio
import java.util.*;

public class Main {
    record Studente(String nome, int voto) {}

    public static void main(String[] args) {
        List<Studente> studenti = new ArrayList<>(List.of(new Studente("Grace", 28), new Studente("Ada", 30), new Studente("Alan", 28)));
        studenti.sort(Comparator.comparingInt(Studente::voto).reversed().thenComparing(Studente::nome));
        for (Studente s : studenti) System.out.println(s.voto() + " " + s.nome());
    }
}
```
```uscita
30 Ada
28 Alan
28 Grace
```

## Raggruppare {#gruppi}
`computeIfAbsent` crea la lista la prima volta che incontra una chiave.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<Character, List<String>> gruppi = new TreeMap<>();
        for (String parola : List.of("sole", "luna", "stella", "lago", "mare"))
            gruppi.computeIfAbsent(parola.charAt(0), k -> new ArrayList<>()).add(parola);
        System.out.println(gruppi);
    }
}
```
```uscita
{l=[luna, lago], m=[mare], s=[sole, stella]}
```

## Togliere mentre si percorre {#rimuovi}
Modificare la lista dentro un `for` genera un’eccezione; `removeIf` lo fa in modo corretto.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> numeri = new ArrayList<>(List.of(3, -1, 4, -1, 5));
        try {
            for (Integer n : numeri) if (n < 0) numeri.remove(n);
        } catch (ConcurrentModificationException errore) {
            System.out.println("lista modificata durante il ciclo");
        }
        numeri.removeIf(n -> n < 0);
        System.out.println(numeri);
    }
}
```
```uscita
lista modificata durante il ciclo
[3, 4, 5]
```
