---
titolo: Interfacce e polimorfismo
obiettivo: Trattare allo stesso modo oggetti di classi diverse.
---
Un’interfaccia elenca i metodi che una classe si impegna a fornire con `implements`. Chi usa l’interfaccia conosce le operazioni disponibili e può ignorare come ciascuna classe le realizza.

```esempio
// Due forme diverse trattate nello stesso modo grazie a un’interfaccia.

// Rende disponibile List, l’elenco.
import java.util.List;

// Un’interfaccia elenca ciò che una classe promette di saper fare.
interface Forma {
    // Ogni forma dovrà scrivere la propria versione.
    double area();
    // default offre una versione già pronta, che le classi possono cambiare.
    default String descrivi() { return String.format("area %.2f", area()); }
}

// implements: il quadrato mantiene la promessa.
class Quadrato implements Forma {
    // Il lato.
    private final double lato;
    // Il costruttore.
    Quadrato(double lato) { this.lato = lato; }
    // L’area del quadrato.
    public double area() { return lato * lato; }
}

// Anche il cerchio è una forma.
class Cerchio implements Forma {
    // Il raggio.
    private final double raggio;
    // Il costruttore.
    Cerchio(double raggio) { this.raggio = raggio; }
    // L’area del cerchio.
    public double area() { return Math.PI * raggio * raggio; }
    // Dichiara che si sostituisce un metodo già esistente.
    @Override
    // Aggiunge una parola e poi usa la versione pronta.
    public String descrivi() { return "cerchio, " + Forma.super.descrivi(); }
}

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un elenco che può contenere qualunque forma.
        List<Forma> forme = List.of(new Quadrato(3), new Cerchio(1));
        // Percorre le forme senza sapere di che tipo sono.
        for (Forma f : forme) {
            // Ogni oggetto risponde con la propria versione.
            System.out.println(f.descrivi());
        }
    }
}
```
```uscita
area 9.00
cerchio, area 3.14
```

Il metodo eseguito dipende dal tipo effettivo dell’oggetto, non dal tipo della variabile: è ciò che si chiama polimorfismo. Un metodo `default` fornisce un comportamento già pronto, che la classe può ridefinire.

## Estendere una classe

`extends` crea una classe che eredita campi e metodi di un’altra. Una classe `abstract` non si può istanziare e può lasciare alcuni metodi senza corpo.

```esempio
// Una classe astratta raccoglie ciò che impiegati e consulenti hanno in comune.

// abstract: non si possono creare dipendenti generici.
abstract class Dipendente {
    // Il nome, comune a tutti.
    private final String nome;
    // Il costruttore, usato dalle classi derivate.
    Dipendente(String nome) { this.nome = nome; }
    // Permette di leggere il nome.
    String nome() { return nome; }
    // Il compenso si calcola in modo diverso: ogni classe dovrà scriverlo.
    abstract double compenso();
}

// extends: un impiegato è un dipendente.
class Impiegato extends Dipendente {
    // Lo stipendio del mese.
    private final double mensile;
    // super() passa il nome al costruttore di Dipendente.
    Impiegato(String nome, double mensile) { super(nome); this.mensile = mensile; }
    // Il compenso di un impiegato è fisso.
    double compenso() { return mensile; }
}

// Anche un consulente è un dipendente.
class Consulente extends Dipendente {
    // Il costo di un’ora.
    private final double tariffa;
    // Le ore lavorate.
    private final int ore;
    // Il costruttore riceve tre valori.
    Consulente(String nome, double tariffa, int ore) { super(nome); this.tariffa = tariffa; this.ore = ore; }
    // Il compenso dipende dalle ore.
    double compenso() { return tariffa * ore; }
}

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un array di dipendenti di tipo diverso.
        Dipendente[] tutti = {new Impiegato("Ada", 2100), new Consulente("Alan", 45, 30)};
        // Il totale parte da zero.
        double totale = 0;
        // Percorre tutti i dipendenti.
        for (Dipendente d : tutti) {
            // compenso() esegue ogni volta la versione giusta.
            System.out.println(d.nome() + " " + d.compenso());
            // Aggiunge al totale.
            totale += d.compenso();
        }
        // Scrive il totale.
        System.out.println(totale);
    }
}
```
```uscita
Ada 2100.0
Alan 1350.0
3450.0
```

`super(nome)` esegue il costruttore della classe di base.

## Un’interfaccia per ordinare

`Comparator` descrive un criterio di confronto. Quando un’interfaccia ha un solo metodo, la si può realizzare sul posto con una funzione scritta come `parametri -> risultato`.

```esempio
// Ordina un elenco di città prima per nome e poi per numero di abitanti.

// Rende disponibile ArrayList, una lista modificabile.
import java.util.ArrayList;
// Rende disponibili gli strumenti per confrontare.
import java.util.Comparator;
// Rende disponibile List, l’elenco.
import java.util.List;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Una città è fatta di nome e abitanti.
    record Citta(String nome, int abitanti) {}

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una lista modificabile con tre città.
        List<Citta> citta = new ArrayList<>(List.of(
            new Citta("Lodi", 45000), new Citta("Pavia", 71000), new Citta("Como", 84000)));
        // Il criterio è il nome: c -> c.nome() dice quale dato guardare.
        citta.sort(Comparator.comparing(c -> c.nome()));
        // La prima in ordine alfabetico.
        System.out.println(citta.get(0).nome());
        // Un criterio scritto per esteso: b prima di a dà l’ordine dal più grande.
        citta.sort((a, b) -> b.abitanti() - a.abitanti());
        // Scrive i nomi in fila.
        for (Citta c : citta) System.out.print(c.nome() + " ");
        // Va a capo.
        System.out.println();
    }
}
```
```uscita
Como
Como Pavia Lodi 
```

## Esercizio: Sensori {#sensori}
L’interfaccia `Sensore` ha il metodo `double leggi()`. Scrivi la classe `Fisso`, che restituisce sempre il valore ricevuto dal costruttore, e la classe `Corretto`, il cui costruttore riceve un altro sensore e uno scarto: `leggi()` restituisce la lettura dell’altro sensore più lo scarto. Completa infine `media`, che calcola la media delle letture di un elenco di sensori.

```inizio
import java.util.List;

interface Sensore {
    double leggi();
}

public class Main {
    static double media(List<Sensore> sensori) {
        return 0;
    }

    public static void main(String[] args) {
    }
}
```
```soluzione
import java.util.List;

interface Sensore {
    double leggi();
}

class Fisso implements Sensore {
    private final double valore;
    Fisso(double valore) { this.valore = valore; }
    public double leggi() { return valore; }
}

class Corretto implements Sensore {
    private final Sensore interno;
    private final double scarto;
    Corretto(Sensore interno, double scarto) { this.interno = interno; this.scarto = scarto; }
    public double leggi() { return interno.leggi() + scarto; }
}

public class Main {
    static double media(List<Sensore> sensori) {
        double somma = 0;
        for (Sensore s : sensori) somma += s.leggi();
        return somma / sensori.size();
    }

    public static void main(String[] args) {
        Sensore s = new Corretto(new Fisso(20), 0.5);
        System.out.println(media(List.of(s, new Fisso(21.5))));
    }
}
```
```sbagliata
import java.util.List;

interface Sensore {
    double leggi();
}

class Fisso implements Sensore {
    private final double valore;
    Fisso(double valore) { this.valore = valore; }
    public double leggi() { return valore; }
}

class Corretto implements Sensore {
    private final double scarto;
    Corretto(Sensore interno, double scarto) { this.scarto = scarto; }
    public double leggi() { return scarto; }
}

public class Main {
    static double media(List<Sensore> sensori) {
        double somma = 0;
        for (Sensore s : sensori) somma += s.leggi();
        return somma / sensori.size();
    }

    public static void main(String[] args) {}
}
```
```verifica nome="Un sensore corretto" uscita="20.5"
public class Verifica {
    public static void main(String[] args) {
        Sensore s = new Corretto(new Fisso(20), 0.5);
        System.out.println(s.leggi());
    }
}
```
```verifica nome="Una correzione sopra l’altra" uscita="11.0"
public class Verifica {
    public static void main(String[] args) {
        System.out.println(new Corretto(new Corretto(new Fisso(10), 2), -1).leggi());
    }
}
```
```verifica nome="La media di tre sensori" uscita="4.0"
import java.util.List;

public class Verifica {
    public static void main(String[] args) {
        System.out.println(Main.media(List.of(new Fisso(1), new Corretto(new Fisso(3), 1), new Fisso(7))));
    }
}
```
```verifica nome="Un sensore che cambia lettura" uscita="1.5 2.5"
public class Verifica {
    public static void main(String[] args) {
        double[] conta = {0};
        Sensore corretto = new Corretto(() -> ++conta[0], 0.5);
        System.out.println(corretto.leggi() + " " + corretto.leggi());
    }
}
```
```suggerimento
`Corretto` conserva in un campo di tipo `Sensore` l’altro sensore, di qualunque classe sia.
```
```suggerimento
I metodi di un’interfaccia sono pubblici: nella classe serve `public double leggi()`.
```
