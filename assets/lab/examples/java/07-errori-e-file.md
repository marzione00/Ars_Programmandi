---
titolo: Errori e file
obiettivo: Eccezioni, controlli, lettura e scrittura di file.
---

## Gestire un errore {#gestire}
Si raccoglie soltanto l’eccezione che si sa trattare.

```esempio
// Trasforma dei testi in numeri senza fermarsi quando non è possibile.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Restituisce un Integer, che a differenza di int può anche mancare.
    static Integer numero(String testo) {
        try {
            // Prova a convertire; trim() toglie gli spazi intorno.
            return Integer.parseInt(testo.trim());
        // Se il testo non è un numero si arriva qui.
        } catch (NumberFormatException errore) {
            // null significa «nessun valore».
            return null;
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prova tre testi; \" scrive una virgoletta dentro un testo.
        for (String testo : List.of("42", "quaranta", " 7 ")) System.out.println("\"" + testo + "\" → " + numero(testo));
    }
}
```
```uscita
"42" → 42
"quaranta" → null
" 7 " → 7
```

## finally {#finally}
Il blocco `finally` viene eseguito in ogni caso, anche quando c’è un errore.

```esempio
// Mostra in quale ordine vengono eseguite le parti di un controllo degli errori.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i due numeri.
    static void dividi(int a, int b) {
        try {
            // Prova la divisione.
            System.out.println("risultato " + a / b);
        // Se il divisore è zero si arriva qui.
        } catch (ArithmeticException errore) {
            // Scrive il motivo.
            System.out.println("divisione per zero");
        // finally viene eseguito in ogni caso.
        } finally {
            // Scrive che il calcolo è finito.
            System.out.println("fine del calcolo");
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una divisione possibile.
        dividi(10, 4);
        // Una divisione per zero.
        dividi(1, 0);
    }
}
```
```uscita
risultato 2
fine del calcolo
divisione per zero
fine del calcolo
```

## Un’eccezione propria {#propria}
La classe dà un nome al problema e porta con sé i dati utili.

```esempio
// Crea un tipo di errore proprio, che porta con sé la somma mancante.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // extends Exception dice che è un tipo di errore.
    static class SaldoInsufficiente extends Exception {
        // Il dato in più: quanto manca.
        final int manca;
        // Il costruttore lo riceve.
        SaldoInsufficiente(int manca) {
            // super prepara il messaggio.
            super("mancano " + manca + " euro");
            // Conserva il numero.
            this.manca = manca;
        }
    }
    // throws avvisa che questo metodo può segnalare l’errore.
    static int paga(int saldo, int importo) throws SaldoInsufficiente {
        // Se il denaro non basta lo segnala con la differenza.
        if (importo > saldo) throw new SaldoInsufficiente(importo - saldo);
        // Altrimenti restituisce quello che resta.
        return saldo - importo;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        try {
            // Un pagamento possibile.
            System.out.println(paga(50, 35));
            // Un pagamento troppo alto.
            System.out.println(paga(20, 35));
        // Raccoglie proprio quel tipo di errore.
        } catch (SaldoInsufficiente errore) {
            // Scrive il messaggio.
            System.out.println(errore.getMessage());
        }
    }
}
```
```uscita
15
mancano 15 euro
```

## Un errore non raccolto {#interrotto}
Senza `try` il programma si ferma: la traccia elenca i metodi in corso, dal più interno.

```esempio errore="ArrayIndexOutOfBounds"
// Un programma che si interrompe: chiede un elemento che l’array non ha.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // L’array ha tre elementi, nelle posizioni 0, 1 e 2.
        int[] valori = {10, 20, 30};
        // Con <= il ciclo arriva alla posizione 3, che non esiste: Java si ferma con un errore. Il confronto giusto è <.
        for (int i = 0; i <= valori.length; i++) System.out.println(valori[i]);
    }
}
```

## Risorse chiuse da sé {#risorse}
Ciò che si apre fra le parentesi di `try` viene chiuso alla fine, in ordine inverso.

```esempio
// Apre due risorse e lascia che Java le chiuda da sé, anche in caso di errore.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // AutoCloseable promette che esiste un metodo close.
    static class Porta implements AutoCloseable {
        // Il nome della risorsa.
        final String nome;
        // Il costruttore annuncia l’apertura.
        Porta(String nome) { this.nome = nome; System.out.println("apre " + nome); }
        // close annuncia la chiusura.
        @Override public void close() { System.out.println("chiude " + nome); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Le risorse scritte fra le parentesi di try vengono chiuse alla fine, in ordine inverso.
        try (Porta a = new Porta("ingresso"); Porta b = new Porta("archivio")) {
            // Il lavoro da fare mentre sono aperte.
            System.out.println("al lavoro");
        }
    }
}
```
```uscita
apre ingresso
apre archivio
al lavoro
chiude archivio
chiude ingresso
```

## Scrivere e rileggere un file {#scrivere}
`Files` scrive e legge un testo intero in una sola istruzione.

```esempio
// Scrive due righe in un file e poi lo rilegge numerandole.

// Rende disponibili le operazioni sui file.
import java.nio.file.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws Exception {
        // Path indica il file, nella cartella del programma.
        Path file = Path.of("appunti.txt");
        // writeString() crea il file e ci scrive il testo; \n manda a capo.
        Files.writeString(file, "prima riga\nseconda riga\n");
        // Il numero della riga.
        int numero = 1;
        // readAllLines() dà tutte le righe; numero++ usa il numero e poi lo aumenta.
        for (String riga : Files.readAllLines(file)) System.out.println(numero++ + " " + riga);
    }
}
```
```uscita
1 prima riga
2 seconda riga
```

## Leggere una tabella {#csv}
Ogni riga si divide nei suoi campi; la prima contiene i nomi delle colonne.

```file nome=voti.csv
nome,voto
Ada,29
Alan,28
Grace,30
```
```esempio
// Legge una tabella di voti da un file di testo e ne calcola la media.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili le operazioni sui file.
import java.nio.file.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws Exception {
        // Legge tutte le righe del file.
        List<String> righe = Files.readAllLines(Path.of("voti.csv"));
        // La somma parte da zero.
        double somma = 0;
        // Salta la prima riga, che contiene i titoli; di ogni altra prende il secondo campo e lo trasforma in numero.
        for (String riga : righe.subList(1, righe.size())) somma += Double.parseDouble(riga.split(",")[1]);
        // Scrive quante righe di dati ci sono e la media.
        System.out.println(righe.size() - 1 + " righe, media " + somma / (righe.size() - 1));
    }
}
```
```uscita
3 righe, media 29.0
```
