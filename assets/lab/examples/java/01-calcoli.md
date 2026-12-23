---
titolo: Calcoli e tipi
obiettivo: Variabili, divisioni, conversioni e formato dell’uscita.
---

## Area di un cerchio {#cerchio}
`Math.PI` è una costante della libreria; `%.3f` chiede tre decimali.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        double raggio = 2.5;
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
public class Main {
    public static void main(String[] args) {
        int punti = 7, prove = 2;
        System.out.println(punti / prove + " resto " + punti % prove);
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
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner ingresso = new Scanner(System.in).useLocale(Locale.ROOT);
        double base = ingresso.nextDouble();
        double altezza = ingresso.nextDouble();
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
public class Main {
    public static void main(String[] args) {
        System.out.println(Integer.MAX_VALUE + " " + Integer.MIN_VALUE);
        System.out.println(Long.MAX_VALUE);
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
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println(Math.addExact(2_000_000_000, 2_000_000_000));
        } catch (ArithmeticException errore) {
            System.out.println("non entra in un int");
        }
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
import java.math.*;

public class Main {
    public static void main(String[] args) {
        BigInteger fattoriale = BigInteger.ONE;
        for (int i = 2; i <= 30; i++) fattoriale = fattoriale.multiply(BigInteger.valueOf(i));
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
import java.math.*;

public class Main {
    public static void main(String[] args) {
        BigDecimal prezzo = new BigDecimal("19.90");
        BigDecimal totale = prezzo.multiply(BigDecimal.valueOf(3));
        BigDecimal iva = totale.multiply(new BigDecimal("0.22")).setScale(2, RoundingMode.HALF_UP);
        System.out.println(totale + " + " + iva + " = " + totale.add(iva));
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
public class Main {
    public static void main(String[] args) {
        for (char c = 'A'; c <= 'F'; c++) System.out.print(c + "=" + (int) c + " ");
        System.out.println();
    }
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```
