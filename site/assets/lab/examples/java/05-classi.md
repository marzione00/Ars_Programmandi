---
titolo: Classi e interfacce
obiettivo: Oggetti, ereditarietà, interfacce, record ed enumerazioni.
---

## Conto corrente {#conto}
Il campo privato si modifica soltanto con i metodi della classe.

```esempio
// Descrive un conto corrente con una classe: riunisce il saldo e le sole operazioni che possono modificarlo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // class crea un tipo nuovo, Conto.
    static class Conto {
        // private: da fuori il saldo non si può toccare. Parte da zero.
        private double saldo;
        // versa aggiunge denaro.
        void versa(double importo) {
            // throw segnala un errore quando l’importo non è positivo, e interrompe l’operazione.
            if (importo <= 0) throw new IllegalArgumentException("importo non valido");
            // Aggiunge l’importo al saldo.
            saldo += importo;
        }
        // preleva risponde vero o falso.
        boolean preleva(double importo) {
            // Se il denaro non basta risponde falso e lascia il saldo com’è.
            if (importo > saldo) return false;
            // Altrimenti toglie l’importo.
            saldo -= importo;
            // Risponde vero.
            return true;
        }
        // saldo permette soltanto di leggere il valore.
        double saldo() { return saldo; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // new crea un conto.
        Conto conto = new Conto();
        // Versa 100: prima del punto l’oggetto, dopo il punto l’operazione.
        conto.versa(100);
        // Un prelievo riesce, l’altro no; alla fine restano 70.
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
// Calcola l’area di figure diverse chiamando per tutte lo stesso metodo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un’interfaccia dice che cosa un oggetto sa fare, senza dire come.
    interface Figura { double area(); }
    // Cerchio promette di essere una Figura.
    static class Cerchio implements Figura {
        // Ha un raggio; final dice che dopo la nascita non cambia.
        final double raggio;
        // Il costruttore riceve il raggio; this indica l’oggetto che sta nascendo.
        Cerchio(double raggio) { this.raggio = raggio; }
        // Il suo modo di calcolare l’area.
        public double area() { return Math.PI * raggio * raggio; }
    }
    // Anche Rettangolo è una Figura.
    static class Rettangolo implements Figura {
        // Ha due lati.
        final double base, altezza;
        // Il costruttore li conserva.
        Rettangolo(double base, double altezza) { this.base = base; this.altezza = altezza; }
        // Il suo modo di calcolare l’area.
        public double area() { return base * altezza; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Percorre due figure di tipo diverso.
        for (Figura f : new Figura[] {new Cerchio(1), new Rettangolo(3, 4)})
            // Scrive il nome della classe e l’area arrotondata a due decimali.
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
// Crea un tipo Punto che contiene soltanto dati; Java scrive da sé costruttore, confronto e scrittura.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // record elenca i dati: due coordinate intere.
    record Punto(int x, int y) {
        // Si può aggiungere un metodo: la distanza dall’origine con il teorema di Pitagora.
        double distanza() { return Math.sqrt(x * x + y * y); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea un punto.
        Punto p = new Punto(3, 4);
        // Lo scrive, ne calcola la distanza e lo confronta con un altro punto uguale.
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
// Descrive gli animali con una classe generale e lascia a ogni animale il proprio verso.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // abstract: di questa classe non si possono creare oggetti, serve da base.
    static abstract class Animale {
        // Ogni animale ha un nome.
        private final String nome;
        // Il costruttore lo conserva.
        Animale(String nome) { this.nome = nome; }
        // Il verso è dichiarato senza scriverlo: tocca alle classi che seguono.
        abstract String verso();
        // presenta usa il verso anche se qui non è noto.
        String presenta() { return nome + ": " + verso(); }
    }
    // Gatto eredita ciò che ha Animale.
    static class Gatto extends Animale {
        // super passa il nome al costruttore della classe base.
        Gatto(String nome) { super(nome); }
        // Il verso del gatto.
        String verso() { return "miao"; }
    }
    // Anche Cane eredita da Animale.
    static class Cane extends Animale {
        // Passa il nome.
        Cane(String nome) { super(nome); }
        // Il verso del cane.
        String verso() { return "bau"; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Percorre un gatto e un cane: ciascuno si presenta con il proprio verso.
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
// Descrive un semaforo con tre luci, ciascuna con la sua durata, e le fa scorrere.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // enum elenca i soli valori possibili.
    enum Luce {
        // Ogni luce ha fra parentesi i suoi secondi.
        ROSSO(30), VERDE(25), GIALLO(5);
        // Il dato associato a ogni luce.
        final int secondi;
        // Il costruttore lo conserva.
        Luce(int secondi) { this.secondi = secondi; }
        // ordinal() è la posizione nell’elenco; il resto della divisione fa tornare alla prima dopo l’ultima.
        Luce prossima() { return values()[(ordinal() + 1) % values().length]; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Comincia dal rosso.
        Luce luce = Luce.ROSSO;
        // Ripete quattro volte.
        for (int i = 0; i < 4; i++) {
            // Scrive la luce e la sua durata.
            System.out.print(luce + " " + luce.secondi + "s → ");
            // Passa a quella seguente.
            luce = luce.prossima();
        }
        // Indica che il giro continua.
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
// Costruisce una pila per valori di qualunque tipo: l’ultimo messo è il primo a uscire.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // T sta per il tipo degli elementi, deciso da chi usa la pila.
    static class Pila<T> {
        // Gli elementi stanno in un elenco privato.
        private final ArrayList<T> elementi = new ArrayList<>();
        // spingi aggiunge in cima.
        void spingi(T x) { elementi.add(x); }
        // togli rimuove l’ultimo e lo restituisce.
        T togli() { return elementi.remove(elementi.size() - 1); }
        // vuota dice se non c’è più niente.
        boolean vuota() { return elementi.isEmpty(); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una pila di testi per le modifiche a un documento.
        Pila<String> modifiche = new Pila<>();
        // La prima modifica.
        modifiche.spingi("titolo");
        // La seconda.
        modifiche.spingi("immagine");
        // Le annulla una alla volta: la più recente per prima. Il segno ! significa «non».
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
// Costruisce una lista collegata: ogni nodo contiene un valore e indica il nodo che segue.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Descrive un nodo.
    static class Nodo {
        // Il valore.
        int valore;
        // Il collegamento al nodo successivo.
        Nodo prossimo;
        // Il costruttore li conserva entrambi.
        Nodo(int valore, Nodo prossimo) { this.valore = valore; this.prossimo = prossimo; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // null significa «nessun nodo»: la lista parte vuota.
        Nodo testa = null;
        // Aggiunge ogni nodo davanti: il nuovo riceve la vecchia testa come successivo.
        for (int n = 3; n > 0; n--) testa = new Nodo(n, testa);
        // Parte dalla testa e segue i collegamenti fino a null.
        for (Nodo p = testa; p != null; p = p.prossimo) System.out.print(p.valore + " → ");
        // Arrivato in fondo lo dice.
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
// Insegna a Java quando due libri sono lo stesso libro.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // La classe Libro.
    static class Libro {
        // Ha un titolo.
        final String titolo;
        // Il costruttore lo conserva.
        Libro(String titolo) { this.titolo = titolo; }
        // equals risponde vero se l’altro oggetto è un Libro con lo stesso titolo. @Override fa controllare il nome del metodo.
        @Override public boolean equals(Object altro) { return altro instanceof Libro l && l.titolo.equals(titolo); }
        // hashCode deve essere uguale per oggetti uguali: gli insiemi lo usano per cercare.
        @Override public int hashCode() { return titolo.hashCode(); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un insieme, che non accetta doppioni.
        Set<Libro> biblioteca = new HashSet<>();
        // Aggiunge un libro.
        biblioteca.add(new Libro("Flatlandia"));
        // Ne aggiunge un altro uguale: viene riconosciuto e ignorato.
        biblioteca.add(new Libro("Flatlandia"));
        // Nell’insieme c’è un libro solo.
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
// Numera i biglietti: il conto appartiene alla classe, il numero a ogni biglietto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // La classe Biglietto.
    static class Biglietto {
        // static: questo dato è uno solo, comune a tutti i biglietti.
        private static int emessi = 0;
        // Alla nascita ogni biglietto aumenta il conto e lo usa come numero.
        final int numero = ++emessi;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea tre biglietti.
        Biglietto a = new Biglietto(), b = new Biglietto(), c = new Biglietto();
        // Scrive il primo numero, il terzo e quanti ne sono stati emessi.
        System.out.println(a.numero + " " + c.numero + " " + Biglietto.emessi);
    }
}
```
```uscita
1 3 3
```
