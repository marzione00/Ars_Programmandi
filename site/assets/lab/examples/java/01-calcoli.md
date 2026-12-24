---
titolo: Calcoli e tipi
obiettivo: Variabili, divisioni, conversioni e formato dell’uscita.
---

## Area di un cerchio {#cerchio}
`Math.PI` è una costante della libreria; `%.3f` chiede tre decimali.

```esempio
// Calcola l’area di un cerchio conoscendo il suo raggio.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea la variabile raggio. double è il tipo dei numeri con la virgola; il separatore è il punto.
        double raggio = 2.5;
        // Calcola pi greco per il raggio al quadrato. format scrive il numero con tre decimali, Locale.ROOT usa il punto; println scrive e va a capo.
        System.out.println(String.format(Locale.ROOT, "%.3f", Math.PI * raggio * raggio));
    }
}
```
```uscita
19.635
```

## Divisione fra interi {#divisione}
Fra due `int` il risultato perde i decimali: basta convertire un operando per conservarli.

```esempio
// Mostra che la divisione fra due interi perde i decimali, e come conservarli.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // int è il tipo dei numeri interi: crea due variabili in una sola riga.
        int punti = 7, prove = 2;
        // Fra interi / dà la parte intera, 3, e % il resto, 1. Il segno + unisce numeri e testi.
        System.out.println(punti / prove + " resto " + punti % prove);
        // (double) trasforma il primo numero in uno con la virgola: ora il risultato è 3.5.
        System.out.println((double) punti / prove);
    }
}
```
```uscita
3 resto 1
3.5
```

## Leggere due numeri {#leggere}
`Scanner` divide l’ingresso in parole e le converte.

```esempio
// Chiede due numeri e calcola l’area di un rettangolo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Scanner legge dalla tastiera, cioè da System.in; Locale.ROOT fa usare il punto nei decimali.
        Scanner ingresso = new Scanner(System.in).useLocale(Locale.ROOT);
        // nextDouble() aspetta un numero e lo mette in base.
        double base = ingresso.nextDouble();
        // Lo stesso per l’altezza.
        double altezza = ingresso.nextDouble();
        // Scrive il prodotto.
        System.out.println("Area: " + base * altezza);
    }
}
```
```ingresso
12.5 8
```
```uscita
Area: 100.0
```

## Limiti dei tipi {#limiti}
Un `int` ha sempre 32 bit, un `long` 64, su qualunque computer.

```esempio
// Mostra fin dove arrivano i numeri interi e che cosa succede oltre il limite.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il più grande e il più piccolo valore di un int, che occupa 32 bit.
        System.out.println(Integer.MAX_VALUE + " " + Integer.MIN_VALUE);
        // Il più grande valore di un long, che ne occupa 64.
        System.out.println(Long.MAX_VALUE);
        // Aggiungendo 1 al massimo il conto ricomincia dal valore più piccolo, senza alcun avviso.
        System.out.println(Integer.MAX_VALUE + 1);
    }
}
```
```uscita
2147483647 -2147483648
9223372036854775807
-2147483648
```

## Traboccamento segnalato {#esatto}
Superato il massimo un `int` ricomincia dal minimo senza avvisare. `Math.addExact` genera invece un’eccezione.

```esempio
// Somma due numeri grandi e si accorge quando il risultato non entra nel tipo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        try {
            // addExact() fa la somma e segnala un errore se supera il limite. I trattini bassi separano le migliaia.
            System.out.println(Math.addExact(2_000_000_000, 2_000_000_000));
        // catch raccoglie quell’errore.
        } catch (ArithmeticException errore) {
            // Lo dice sullo schermo.
            System.out.println("non entra in un int");
        }
        // La L indica numeri di tipo long: qui la somma entra.
        System.out.println(2_000_000_000L + 2_000_000_000L);
    }
}
```
```uscita
non entra in un int
4000000000
```

## Numeri senza limiti {#grandi}
`BigInteger` cresce quanto serve; le operazioni si scrivono come metodi.

```esempio
// Calcola il fattoriale di 30, un numero troppo grande per i tipi normali.

// Rende disponibili i numeri senza limite di cifre.
import java.math.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Parte da 1. BigInteger può avere quante cifre servono.
        BigInteger fattoriale = BigInteger.ONE;
        // Moltiplica per 2, poi per 3, fino a 30. Con BigInteger si usa multiply al posto del segno *.
        for (int i = 2; i <= 30; i++) fattoriale = fattoriale.multiply(BigInteger.valueOf(i));
        // Scrive il risultato per intero.
        System.out.println(fattoriale);
    }
}
```
```uscita
265252859812191058636308480000000
```

## Denaro {#denaro}
`BigDecimal` conserva le cifre decimali come si scrivono: è adatto agli importi.

```esempio
// Calcola un conto con l’imposta senza gli errori dei numeri decimali del calcolatore.

// Rende disponibili i numeri decimali esatti.
import java.math.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea il prezzo a partire da un testo, così resta esatto.
        BigDecimal prezzo = new BigDecimal("19.90");
        // Lo moltiplica per tre pezzi.
        BigDecimal totale = prezzo.multiply(BigDecimal.valueOf(3));
        // Calcola il 22 per cento e lo arrotonda ai centesimi; il mezzo centesimo va verso l’alto.
        BigDecimal iva = totale.multiply(new BigDecimal("0.22")).setScale(2, RoundingMode.HALF_UP);
        // Scrive totale, imposta e somma.
        System.out.println(totale + " + " + iva + " = " + totale.add(iva));
        // Per confronto: con i numeri normali 0.1 + 0.2 non fa esattamente 0.3.
        System.out.println(0.1 + 0.2);
    }
}
```
```uscita
59.70 + 13.13 = 72.83
0.30000000000000004
```

## Caratteri e codici {#caratteri}
Un `char` è un numero di 16 bit: sommando 1 si passa al carattere seguente.

```esempio
// Scrive le lettere da A a F con il numero che le rappresenta.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Parte da 'A' e passa alla lettera seguente finché non supera 'F'; (int) c dà il numero della lettera. print scrive senza andare a capo.
        for (char c = 'A'; c <= 'F'; c++) System.out.print(c + "=" + (int) c + " ");
        // Va a capo.
        System.out.println();
    }
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```
