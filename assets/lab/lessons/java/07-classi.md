---
titolo: Classi e oggetti
obiettivo: Riunire dati e operazioni, proteggere lo stato di un oggetto.
---
Una classe descrive un tipo di oggetto: i campi contengono i dati, i metodi le operazioni. `new` crea un oggetto ed esegue il costruttore, che ha il nome della classe e prepara i campi.

```esempio
class Conto {
    private final String titolare;
    private double saldo;

    Conto(String titolare, double iniziale) {
        this.titolare = titolare;
        this.saldo = iniziale;
    }

    void versa(double importo) {
        if (importo <= 0) throw new IllegalArgumentException("importo non valido");
        saldo += importo;
    }

    double getSaldo() { return saldo; }

    @Override
    public String toString() { return titolare + ": " + saldo; }
}

public class Main {
    public static void main(String[] args) {
        Conto primo = new Conto("Ada", 100);
        Conto secondo = new Conto("Alan", 20);
        primo.versa(50);
        System.out.println(primo);
        System.out.println(secondo.getSaldo());
    }
}
```
```uscita
Ada: 150.0
20.0
```

`this` indica l’oggetto su cui il metodo è stato chiamato e distingue il campo `titolare` dal parametro con lo stesso nome. I campi `private` si usano soltanto dentro la classe: dall’esterno si passa dai metodi, che possono rifiutare i valori non validi. Un campo `final` riceve il valore una sola volta.

`println` chiama il metodo `toString` dell’oggetto; `@Override` chiede al compilatore di verificare che il metodo ne ridefinisca uno già esistente.

## Riferimenti

Una variabile di tipo classe contiene un riferimento all’oggetto. Assegnarla a un’altra variabile non copia l’oggetto.

```esempio
class Punto {
    int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }
}

public class Main {
    public static void main(String[] args) {
        Punto a = new Punto(1, 2);
        Punto b = a;
        b.x = 99;
        System.out.println(a.x + " " + (a == b));
        Punto c = null;
        System.out.println(c == null);
    }
}
```
```uscita
99 true
true
```

`null` indica l’assenza di un oggetto; chiamare un metodo su `null` produce una `NullPointerException`.

## Record

Per una classe che contiene soltanto dati immutabili basta un `record`: costruttore, metodi di lettura, `equals` e `toString` vengono generati dal compilatore.

```esempio
record Punto(double x, double y) {
    double distanza(Punto altro) {
        return Math.hypot(x - altro.x, y - altro.y);
    }
}

public class Main {
    public static void main(String[] args) {
        Punto a = new Punto(0, 0), b = new Punto(3, 4);
        System.out.println(a.distanza(b));
        System.out.println(b + " " + b.equals(new Punto(3, 4)));
    }
}
```
```uscita
5.0
Punto[x=3.0, y=4.0] true
```

## Esercizio: Contatore con limite {#contatore}
Completa la classe `Contatore`. Il costruttore riceve il valore massimo; `avanza()` aumenta il valore di uno, ma quando il valore ha raggiunto il massimo lo riporta a zero; `valore()` restituisce il valore attuale, che all’inizio è zero.

```inizio
class Contatore {
    private final int massimo;

    Contatore(int massimo) { this.massimo = massimo; }

    void avanza() {
    }

    int valore() { return 0; }
}

public class Main {
    public static void main(String[] args) {
        Contatore c = new Contatore(2);
        for (int i = 0; i < 5; i++) {
            System.out.print(c.valore() + " ");
            c.avanza();
        }
        System.out.println();
    }
}
```
```soluzione
class Contatore {
    private final int massimo;
    private int attuale = 0;

    Contatore(int massimo) { this.massimo = massimo; }

    void avanza() {
        if (attuale == massimo) attuale = 0;
        else attuale++;
    }

    int valore() { return attuale; }
}

public class Main {
    public static void main(String[] args) {
        Contatore c = new Contatore(2);
        for (int i = 0; i < 5; i++) {
            System.out.print(c.valore() + " ");
            c.avanza();
        }
        System.out.println();
    }
}
```
```sbagliata
class Contatore {
    private final int massimo;
    private static int attuale = 0;
    Contatore(int massimo) { this.massimo = massimo; }
    void avanza() { attuale = attuale == massimo ? 0 : attuale + 1; }
    int valore() { return attuale; }
}

public class Main {
    public static void main(String[] args) {}
}
```
```verifica nome="Un contatore con massimo 2" uscita="0 1 2 0 1 2 0 "
public class Verifica {
    public static void main(String[] args) {
        Contatore c = new Contatore(2);
        for (int i = 0; i < 7; i++) { System.out.print(c.valore() + " "); c.avanza(); }
    }
}
```
```verifica nome="Due contatori sono indipendenti" uscita="3 1"
public class Verifica {
    public static void main(String[] args) {
        Contatore a = new Contatore(9), b = new Contatore(9);
        a.avanza(); b.avanza(); a.avanza(); a.avanza();
        System.out.println(a.valore() + " " + b.valore());
    }
}
```
```suggerimento
La classe ha bisogno di un secondo campo privato che conserva il valore attuale. Senza `static`: ogni oggetto deve avere il proprio.
```
```suggerimento
Con massimo 2 i valori sono 0, 1, 2 e poi di nuovo 0: il massimo è compreso.
```

## Esercizio: Frazioni {#frazione}
Scrivi il record `Frazione(int num, int den)` con il metodo `Frazione per(Frazione altra)`, che restituisce il prodotto ridotto ai minimi termini. Numeratori e denominatori sono positivi. Per esempio 2/3 per 3/4 fa 1/2.

```inizio
record Frazione(int num, int den) {
    Frazione per(Frazione altra) {
        return this;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Frazione(2, 3).per(new Frazione(3, 4)));
    }
}
```
```soluzione
record Frazione(int num, int den) {
    private static int mcd(int a, int b) { return b == 0 ? a : mcd(b, a % b); }

    Frazione per(Frazione altra) {
        int n = num * altra.num, d = den * altra.den, m = mcd(n, d);
        return new Frazione(n / m, d / m);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Frazione(2, 3).per(new Frazione(3, 4)));
    }
}
```
```sbagliata
record Frazione(int num, int den) {
    Frazione per(Frazione altra) {
        return new Frazione(num * altra.num, den * altra.den);
    }
}

public class Main {
    public static void main(String[] args) {}
}
```
```verifica nome="2/3 per 3/4" uscita="1/2"
public class Verifica {
    public static void main(String[] args) {
        Frazione f = new Frazione(2, 3).per(new Frazione(3, 4));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```verifica nome="5/7 per 14/15" uscita="2/3"
public class Verifica {
    public static void main(String[] args) {
        Frazione f = new Frazione(5, 7).per(new Frazione(14, 15));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```verifica nome="5/11 per 11/13" uscita="5/13"
public class Verifica {
    public static void main(String[] args) {
        Frazione f = new Frazione(5, 11).per(new Frazione(11, 13));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```suggerimento
Moltiplica numeratori e denominatori fra loro, poi dividi entrambi per il loro massimo comun divisore.
```
```suggerimento
Il massimo comun divisore si trova nella lezione sui metodi.
```
