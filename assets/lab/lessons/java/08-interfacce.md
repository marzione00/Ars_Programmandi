---
titolo: Interfacce e polimorfismo
obiettivo: Trattare allo stesso modo oggetti di classi diverse.
---
Un’interfaccia elenca i metodi che una classe si impegna a fornire con `implements`. Chi usa l’interfaccia conosce le operazioni disponibili e può ignorare come ciascuna classe le realizza.

```esempio
import java.util.List;

interface Forma {
    double area();
    default String descrivi() { return String.format("area %.2f", area()); }
}

class Quadrato implements Forma {
    private final double lato;
    Quadrato(double lato) { this.lato = lato; }
    public double area() { return lato * lato; }
}

class Cerchio implements Forma {
    private final double raggio;
    Cerchio(double raggio) { this.raggio = raggio; }
    public double area() { return Math.PI * raggio * raggio; }
    @Override
    public String descrivi() { return "cerchio, " + Forma.super.descrivi(); }
}

public class Main {
    public static void main(String[] args) {
        List<Forma> forme = List.of(new Quadrato(3), new Cerchio(1));
        for (Forma f : forme) {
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
abstract class Dipendente {
    private final String nome;
    Dipendente(String nome) { this.nome = nome; }
    String nome() { return nome; }
    abstract double compenso();
}

class Impiegato extends Dipendente {
    private final double mensile;
    Impiegato(String nome, double mensile) { super(nome); this.mensile = mensile; }
    double compenso() { return mensile; }
}

class Consulente extends Dipendente {
    private final double tariffa;
    private final int ore;
    Consulente(String nome, double tariffa, int ore) { super(nome); this.tariffa = tariffa; this.ore = ore; }
    double compenso() { return tariffa * ore; }
}

public class Main {
    public static void main(String[] args) {
        Dipendente[] tutti = {new Impiegato("Ada", 2100), new Consulente("Alan", 45, 30)};
        double totale = 0;
        for (Dipendente d : tutti) {
            System.out.println(d.nome() + " " + d.compenso());
            totale += d.compenso();
        }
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
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Main {
    record Citta(String nome, int abitanti) {}

    public static void main(String[] args) {
        List<Citta> citta = new ArrayList<>(List.of(
            new Citta("Lodi", 45000), new Citta("Pavia", 71000), new Citta("Como", 84000)));
        citta.sort(Comparator.comparing(c -> c.nome()));
        System.out.println(citta.get(0).nome());
        citta.sort((a, b) -> b.abitanti() - a.abitanti());
        for (Citta c : citta) System.out.print(c.nome() + " ");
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
