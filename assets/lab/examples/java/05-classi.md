---
titolo: Classi e interfacce
obiettivo: Oggetti, ereditarietà, interfacce, record ed enumerazioni.
---

## Conto corrente {#conto}
Il campo privato si modifica soltanto con i metodi della classe.

```esempio
public class Main {
    static class Conto {
        private double saldo;
        void versa(double importo) {
            if (importo <= 0) throw new IllegalArgumentException("importo non valido");
            saldo += importo;
        }
        boolean preleva(double importo) {
            if (importo > saldo) return false;
            saldo -= importo;
            return true;
        }
        double saldo() { return saldo; }
    }

    public static void main(String[] args) {
        Conto conto = new Conto();
        conto.versa(100);
        System.out.println(conto.preleva(30) + " " + conto.preleva(500) + " " + conto.saldo());
    }
}
```
```uscita
true false 70.0
```

## Interfacce {#interfaccia}
Il ciclo conosce soltanto l’interfaccia: ogni classe calcola l’area a modo suo.

```esempio
public class Main {
    interface Figura { double area(); }
    static class Cerchio implements Figura {
        final double raggio;
        Cerchio(double raggio) { this.raggio = raggio; }
        public double area() { return Math.PI * raggio * raggio; }
    }
    static class Rettangolo implements Figura {
        final double base, altezza;
        Rettangolo(double base, double altezza) { this.base = base; this.altezza = altezza; }
        public double area() { return base * altezza; }
    }

    public static void main(String[] args) {
        for (Figura f : new Figura[] {new Cerchio(1), new Rettangolo(3, 4)})
            System.out.println(f.getClass().getSimpleName() + " " + Math.round(f.area() * 100) / 100.0);
    }
}
```
```uscita
Cerchio 3.14
Rettangolo 12.0
```

## Record {#record}
Un record è una classe di soli dati: costruttore, confronto e testo sono già scritti.

```esempio
public class Main {
    record Punto(int x, int y) {
        double distanza() { return Math.sqrt(x * x + y * y); }
    }

    public static void main(String[] args) {
        Punto p = new Punto(3, 4);
        System.out.println(p + " " + p.distanza() + " " + p.equals(new Punto(3, 4)));
    }
}
```
```uscita
Punto[x=3, y=4] 5.0 true
```

## Classe astratta {#astratta}
La parte comune sta nella classe astratta, quella che cambia nelle classi derivate.

```esempio
import java.util.*;

public class Main {
    static abstract class Animale {
        private final String nome;
        Animale(String nome) { this.nome = nome; }
        abstract String verso();
        String presenta() { return nome + ": " + verso(); }
    }
    static class Gatto extends Animale {
        Gatto(String nome) { super(nome); }
        String verso() { return "miao"; }
    }
    static class Cane extends Animale {
        Cane(String nome) { super(nome); }
        String verso() { return "bau"; }
    }

    public static void main(String[] args) {
        for (Animale a : List.of(new Gatto("Micio"), new Cane("Argo"))) System.out.println(a.presenta());
    }
}
```
```uscita
Micio: miao
Argo: bau
```

## Enumerazioni {#enum}
Ogni valore può avere dati propri.

```esempio
public class Main {
    enum Luce {
        ROSSO(30), VERDE(25), GIALLO(5);
        final int secondi;
        Luce(int secondi) { this.secondi = secondi; }
        Luce prossima() { return values()[(ordinal() + 1) % values().length]; }
    }

    public static void main(String[] args) {
        Luce luce = Luce.ROSSO;
        for (int i = 0; i < 4; i++) {
            System.out.print(luce + " " + luce.secondi + "s → ");
            luce = luce.prossima();
        }
        System.out.println("…");
    }
}
```
```uscita
ROSSO 30s → VERDE 25s → GIALLO 5s → ROSSO 30s → …
```

## Una pila generica {#pila}
La stessa classe vale per qualunque tipo di elemento.

```esempio
import java.util.*;

public class Main {
    static class Pila<T> {
        private final ArrayList<T> elementi = new ArrayList<>();
        void spingi(T x) { elementi.add(x); }
        T togli() { return elementi.remove(elementi.size() - 1); }
        boolean vuota() { return elementi.isEmpty(); }
    }

    public static void main(String[] args) {
        Pila<String> modifiche = new Pila<>();
        modifiche.spingi("titolo");
        modifiche.spingi("immagine");
        while (!modifiche.vuota()) System.out.println("annullata: " + modifiche.togli());
    }
}
```
```uscita
annullata: immagine
annullata: titolo
```

## Lista collegata {#lista}
Ogni nodo contiene un valore e il riferimento al seguente.

```esempio vista="perche"
public class Main {
    static class Nodo {
        int valore;
        Nodo prossimo;
        Nodo(int valore, Nodo prossimo) { this.valore = valore; this.prossimo = prossimo; }
    }

    public static void main(String[] args) {
        Nodo testa = null;
        for (int n = 3; n > 0; n--) testa = new Nodo(n, testa);
        for (Nodo p = testa; p != null; p = p.prossimo) System.out.print(p.valore + " → ");
        System.out.println("fine");
    }
}
```
```uscita
1 → 2 → 3 → fine
```

## Uguaglianza degli oggetti {#equals}
Chi riscrive `equals` riscrive anche `hashCode`: gli insiemi usano entrambi.

```esempio
import java.util.*;

public class Main {
    static class Libro {
        final String titolo;
        Libro(String titolo) { this.titolo = titolo; }
        @Override public boolean equals(Object altro) { return altro instanceof Libro l && l.titolo.equals(titolo); }
        @Override public int hashCode() { return titolo.hashCode(); }
    }

    public static void main(String[] args) {
        Set<Libro> biblioteca = new HashSet<>();
        biblioteca.add(new Libro("Flatlandia"));
        biblioteca.add(new Libro("Flatlandia"));
        System.out.println(biblioteca.size() + " libro");
    }
}
```
```uscita
1 libro
```

## Campi comuni {#statico}
Un campo `static` appartiene alla classe ed è condiviso da tutti gli oggetti.

```esempio
public class Main {
    static class Biglietto {
        private static int emessi = 0;
        final int numero = ++emessi;
    }

    public static void main(String[] args) {
        Biglietto a = new Biglietto(), b = new Biglietto(), c = new Biglietto();
        System.out.println(a.numero + " " + c.numero + " " + Biglietto.emessi);
    }
}
```
```uscita
1 3 3
```
