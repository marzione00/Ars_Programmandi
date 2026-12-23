---
titolo: Decisioni e cicli
obiettivo: Scegliere, ripetere, fermarsi.
---

## Dal voto al giudizio {#giudizio}
Vale la prima condizione vera.

```esempio
public class Main {
    static String giudizio(double voto) {
        if (voto >= 9) return "ottimo";
        if (voto >= 7) return "buono";
        if (voto >= 6) return "sufficiente";
        return "da recuperare";
    }

    public static void main(String[] args) {
        for (double voto : new double[] {10, 7.5, 6, 4}) System.out.println(voto + " " + giudizio(voto));
    }
}
```
```uscita
10.0 ottimo
7.5 buono
6.0 sufficiente
4.0 da recuperare
```

## Scegliere con switch {#switch}
La forma con la freccia restituisce un valore e non prosegue nel caso seguente.

```esempio
public class Main {
    public static void main(String[] args) {
        for (int mese : new int[] {2, 4, 7}) {
            int giorni = switch (mese) {
                case 4, 6, 9, 11 -> 30;
                case 2 -> 28;
                default -> 31;
            };
            System.out.println("mese " + mese + ": " + giorni + " giorni");
        }
    }
}
```
```uscita
mese 2: 28 giorni
mese 4: 30 giorni
mese 7: 31 giorni
```

## Tavola pitagorica {#tavola}
Il ciclo interno completa una riga per ogni giro di quello esterno.

```esempio
public class Main {
    public static void main(String[] args) {
        for (int riga = 1; riga <= 5; riga++) {
            for (int colonna = 1; colonna <= 5; colonna++) System.out.print(String.format("%4d", riga * colonna));
            System.out.println();
        }
    }
}
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Media dei valori in ingresso {#media}
`hasNextDouble` risponde falso quando i dati sono finiti.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner ingresso = new Scanner(System.in).useLocale(Locale.ROOT);
        double somma = 0;
        int quanti = 0;
        while (ingresso.hasNextDouble()) {
            somma += ingresso.nextDouble();
            quanti++;
        }
        System.out.println(quanti + " valori, media " + somma / quanti);
    }
}
```
```ingresso
12
13
14.5
```
```uscita
3 valori, media 13.166666666666666
```

## Congettura di Collatz {#collatz}
Un `long` evita che i valori intermedi superino il massimo.

```esempio
public class Main {
    public static void main(String[] args) {
        long n = 27, massimo = n;
        int passi = 0;
        while (n != 1) {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            massimo = Math.max(massimo, n);
            passi++;
        }
        System.out.println(passi + " passi, valore più alto " + massimo);
    }
}
```
```uscita
111 passi, valore più alto 9232
```

## Numeri primi {#primi}
Basta cercare i divisori fino alla radice quadrata.

```esempio
public class Main {
    static boolean primo(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++)
            if (n % d == 0) return false;
        return true;
    }

    public static void main(String[] args) {
        for (int n = 90; n <= 110; n++)
            if (primo(n)) System.out.print(n + " ");
        System.out.println();
    }
}
```
```uscita
97 101 103 107 109 
```

## Uscire da due cicli {#etichetta}
Un’etichetta permette a `break` di fermare anche il ciclo esterno.

```esempio
public class Main {
    public static void main(String[] args) {
        int[][] tabella = {{4, 9, 2}, {3, 5, 7}, {8, 1, 6}};
        ricerca:
        for (int r = 0; r < 3; r++)
            for (int c = 0; c < 3; c++)
                if (tabella[r][c] == 7) {
                    System.out.println("trovato in riga " + r + ", colonna " + c);
                    break ricerca;
                }
    }
}
```
```uscita
trovato in riga 1, colonna 2
```

## Cifre di un numero {#cifre}
Il resto della divisione per dieci è l’ultima cifra.

```esempio
public class Main {
    public static void main(String[] args) {
        int somma = 0;
        for (int resto = 90210; resto > 0; resto /= 10) somma += resto % 10;
        System.out.println("somma delle cifre " + somma);
    }
}
```
```uscita
somma delle cifre 12
```
