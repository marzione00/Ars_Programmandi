---
titolo: Raccolte
obiettivo: Liste, mappe, insiemi e code della libreria.
---

## Una lista che cresce {#lista}
`ArrayList` si allunga quando serve; `remove` con un indice toglie quella posizione.

```esempio
// Modifica una lista della spesa aggiungendo e togliendo elementi.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // List è un elenco ordinato, ArrayList la sua forma che può crescere. Fra < > c’è il tipo degli elementi.
        List<String> spesa = new ArrayList<>(List.of("pane", "latte"));
        // add() aggiunge in fondo.
        spesa.add("mele");
        // Con una posizione davanti aggiunge in quel punto: 0 è il primo posto.
        spesa.add(0, "uova");
        // remove() toglie l’elemento in posizione 1 e lo restituisce.
        String tolto = spesa.remove(1);
        // Scrive ciò che resta e ciò che è stato tolto.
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
// Conserva dei numeri di telefono: a ogni nome corrisponde un numero.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Map associa una chiave a un valore; TreeMap tiene le chiavi in ordine alfabetico.
        Map<String, String> rubrica = new TreeMap<>();
        // put() aggiunge una voce.
        rubrica.put("Grace", "555 03");
        // Ne aggiunge un’altra.
        rubrica.put("Ada", "555 01");
        // entrySet() dà le voci una alla volta, con chiave e valore.
        for (Map.Entry<String, String> voce : rubrica.entrySet()) System.out.println(voce.getKey() + " " + voce.getValue());
        // Cerca un nome che manca: restituisce il testo indicato.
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
// Conta quante volte compare ogni parola di una frase.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // A ogni parola associa un numero.
        Map<String, Integer> conteggio = new TreeMap<>();
        // split() divide la frase in parole; merge() mette 1 la prima volta e poi somma.
        for (String parola : "il gatto e il cane e il topo".split(" ")) conteggio.merge(parola, 1, Integer::sum);
        // Scrive tutti i conteggi.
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
// Confronta due gruppi di persone: chi sta in entrambi e chi soltanto nel primo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un insieme non contiene doppioni; TreeSet lo tiene in ordine.
        Set<String> inglese = new TreeSet<>(List.of("Ada", "Alan", "Grace"));
        // Il secondo gruppo.
        Set<String> tedesco = new TreeSet<>(List.of("Alan", "Edsger"));
        // Parte da una copia del primo.
        Set<String> entrambe = new TreeSet<>(inglese);
        // retainAll() tiene soltanto chi sta anche nel secondo.
        entrambe.retainAll(tedesco);
        // Parte da un’altra copia del primo.
        Set<String> solo = new TreeSet<>(inglese);
        // removeAll() toglie chi sta anche nel secondo.
        solo.removeAll(tedesco);
        // Scrive i due risultati.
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
// Usa la stessa raccolta come coda, dove esce il primo entrato, e come pila, dove esce l’ultimo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Deque permette di aggiungere e togliere da entrambe le parti.
        Deque<Integer> d = new ArrayDeque<>();
        // Aggiunge 1, 2 e 3 in fondo.
        for (int n = 1; n <= 3; n++) d.addLast(n);
        // Guarda senza togliere: in una coda uscirebbe il primo, in una pila l’ultimo.
        System.out.println("in coda: " + d.peekFirst() + ", in pila: " + d.peekLast());
        // Toglie il primo.
        d.removeFirst();
        // Scrive ciò che resta.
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
// Serve i pazienti secondo l’urgenza e non secondo l’arrivo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un paziente ha un nome e un’urgenza; 1 è la più alta.
    record Paziente(String nome, int urgenza) {}

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una coda che tiene davanti il numero più piccolo di urgenza.
        PriorityQueue<Paziente> attesa = new PriorityQueue<>(Comparator.comparingInt(Paziente::urgenza));
        // Arriva Ada, urgenza 3.
        attesa.add(new Paziente("Ada", 3));
        // Arriva Alan, urgenza 1.
        attesa.add(new Paziente("Alan", 1));
        // Arriva Grace, urgenza 2.
        attesa.add(new Paziente("Grace", 2));
        // Finché c’è qualcuno toglie il più urgente e ne scrive il nome.
        while (!attesa.isEmpty()) System.out.print(attesa.remove().nome() + " ");
        // Va a capo.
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
// Ordina gli studenti dal voto più alto; a parità di voto, per nome.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Uno studente ha un nome e un voto.
    record Studente(String nome, int voto) {}

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea tre studenti.
        List<Studente> studenti = new ArrayList<>(List.of(new Studente("Grace", 28), new Studente("Ada", 30), new Studente("Alan", 28)));
        // Confronta i voti, reversed() parte dal più alto, thenComparing() decide i casi pari.
        studenti.sort(Comparator.comparingInt(Studente::voto).reversed().thenComparing(Studente::nome));
        // Li scrive nell’ordine ottenuto.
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
// Raggruppa alcune parole secondo la loro iniziale.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // A ogni lettera associa un elenco di parole.
        Map<Character, List<String>> gruppi = new TreeMap<>();
        // Prende una parola alla volta.
        for (String parola : List.of("sole", "luna", "stella", "lago", "mare"))
            // Se la lettera è nuova crea un elenco vuoto, poi aggiunge la parola.
            gruppi.computeIfAbsent(parola.charAt(0), k -> new ArrayList<>()).add(parola);
        // Scrive tutti i gruppi.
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
// Mostra che non si può togliere un elemento da una lista mentre la si percorre, e come fare invece.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una lista con due numeri negativi.
        List<Integer> numeri = new ArrayList<>(List.of(3, -1, 4, -1, 5));
        try {
            // Toglie un elemento dentro il ciclo: il ciclo se ne accorge e si ferma con un errore.
            for (Integer n : numeri) if (n < 0) numeri.remove(n);
        // Raccoglie l’errore.
        } catch (ConcurrentModificationException errore) {
            // Lo spiega.
            System.out.println("lista modificata durante il ciclo");
        }
        // removeIf() è il modo giusto: toglie tutti quelli che rispettano la condizione.
        numeri.removeIf(n -> n < 0);
        // Scrive i numeri rimasti.
        System.out.println(numeri);
    }
}
```
```uscita
lista modificata durante il ciclo
[3, 4, 5]
```
