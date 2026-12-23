---
titolo: Errori e file
obiettivo: Eccezioni, controlli, lettura e scrittura di file.
---

## Gestire un errore {#gestire}
Si raccoglie soltanto l’eccezione che si sa trattare.

```esempio
import java.util.*;

public class Main {
    static Integer numero(String testo) {
        try {
            return Integer.parseInt(testo.trim());
        } catch (NumberFormatException errore) {
            return null;
        }
    }

    public static void main(String[] args) {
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
public class Main {
    static void dividi(int a, int b) {
        try {
            System.out.println("risultato " + a / b);
        } catch (ArithmeticException errore) {
            System.out.println("divisione per zero");
        } finally {
            System.out.println("fine del calcolo");
        }
    }

    public static void main(String[] args) {
        dividi(10, 4);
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
public class Main {
    static class SaldoInsufficiente extends Exception {
        final int manca;
        SaldoInsufficiente(int manca) {
            super("mancano " + manca + " euro");
            this.manca = manca;
        }
    }
    static int paga(int saldo, int importo) throws SaldoInsufficiente {
        if (importo > saldo) throw new SaldoInsufficiente(importo - saldo);
        return saldo - importo;
    }

    public static void main(String[] args) {
        try {
            System.out.println(paga(50, 35));
            System.out.println(paga(20, 35));
        } catch (SaldoInsufficiente errore) {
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
public class Main {
    public static void main(String[] args) {
        int[] valori = {10, 20, 30};
        for (int i = 0; i <= valori.length; i++) System.out.println(valori[i]);
    }
}
```

## Risorse chiuse da sé {#risorse}
Ciò che si apre fra le parentesi di `try` viene chiuso alla fine, in ordine inverso.

```esempio
public class Main {
    static class Porta implements AutoCloseable {
        final String nome;
        Porta(String nome) { this.nome = nome; System.out.println("apre " + nome); }
        @Override public void close() { System.out.println("chiude " + nome); }
    }

    public static void main(String[] args) {
        try (Porta a = new Porta("ingresso"); Porta b = new Porta("archivio")) {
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
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Path file = Path.of("appunti.txt");
        Files.writeString(file, "prima riga\nseconda riga\n");
        int numero = 1;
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
import java.util.*;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws Exception {
        List<String> righe = Files.readAllLines(Path.of("voti.csv"));
        double somma = 0;
        for (String riga : righe.subList(1, righe.size())) somma += Double.parseDouble(riga.split(",")[1]);
        System.out.println(righe.size() - 1 + " righe, media " + somma / (righe.size() - 1));
    }
}
```
```uscita
3 righe, media 29.0
```
