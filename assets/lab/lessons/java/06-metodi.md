---
titolo: Metodi
obiettivo: Suddividere un programma in parti con un nome.
---
Un metodo raccoglie alcune istruzioni sotto un nome. La dichiarazione indica il tipo del risultato, il nome e i parametri; `return` consegna il risultato a chi l’ha chiamato.

```esempio
public class Main {
    static double areaCerchio(double raggio) {
        return Math.PI * raggio * raggio;
    }

    static void saluta(int volte) {
        for (int i = 0; i < volte; i++) System.out.print("ciao ");
        System.out.println();
    }

    public static void main(String[] args) {
        System.out.printf("%.4f%n", areaCerchio(1));
        System.out.printf("%.4f%n", areaCerchio(2));
        saluta(3);
    }
}
```
```uscita
3.1416
12.5664
ciao ciao ciao 
```

`void` indica che il metodo compie un’azione e non restituisce un valore. `static` significa che il metodo appartiene alla classe e si può chiamare senza creare un oggetto. L’ordine dei metodi nella classe non ha importanza.

## Che cosa riceve un metodo

Il metodo riceve una copia del valore di ciascun argomento. Per i numeri questo impedisce di modificare la variabile di partenza. Per gli array e gli oggetti la copia riguarda il riferimento: il metodo raggiunge lo stesso array e può cambiarne gli elementi.

```esempio
import java.util.Arrays;

public class Main {
    static void azzera(int x) { x = 0; }
    static void azzeraPrimo(int[] v) { v[0] = 0; }

    public static void main(String[] args) {
        int a = 7;
        int[] v = {7, 8, 9};
        azzera(a);
        azzeraPrimo(v);
        System.out.println(a + " " + Arrays.toString(v));
    }
}
```
```uscita
7 [0, 8, 9]
```

## Metodi con lo stesso nome

Più metodi possono avere lo stesso nome se i parametri sono diversi: il compilatore sceglie in base agli argomenti.

```esempio
public class Main {
    static int doppio(int n) { return 2 * n; }
    static String doppio(String s) { return s + s; }

    public static void main(String[] args) {
        System.out.println(doppio(21) + " " + doppio("bis"));
    }
}
```
```uscita
42 bisbis
```

## Un metodo che richiama se stesso

Un problema può ridursi a uno più piccolo dello stesso tipo. Serve sempre un caso che si risolve senza altre chiamate.

```esempio
public class Main {
    static int massimoComunDivisore(int a, int b) {
        if (b == 0) return a;
        return massimoComunDivisore(b, a % b);
    }

    public static void main(String[] args) {
        System.out.println(massimoComunDivisore(84, 36));
    }
}
```
```uscita
12
```

## Esercizio: Numeri primi {#primo}
Scrivi il metodo `static boolean primo(int n)`, vero se `n` è un numero primo. Un numero primo è maggiore di 1 e ha come divisori soltanto 1 e se stesso. Il `main` già presente serve a provare; la verifica chiama il tuo metodo con altri numeri.

```inizio
public class Main {
    static boolean primo(int n) {
        return false;
    }

    public static void main(String[] args) {
        for (int n = 0; n <= 20; n++) {
            if (primo(n)) System.out.print(n + " ");
        }
        System.out.println();
    }
}
```
```soluzione
public class Main {
    static boolean primo(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        for (int n = 0; n <= 20; n++) {
            if (primo(n)) System.out.print(n + " ");
        }
        System.out.println();
    }
}
```
```sbagliata
public class Main {
    static boolean primo(int n) {
        for (int d = 2; d < n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {}
}
```
```sbagliata
public class Main {
    static boolean primo(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d < n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="I numeri primi fino a 30" uscita="2 3 5 7 11 13 17 19 23 29 "
public class Verifica {
    public static void main(String[] args) {
        for (int n = 2; n <= 30; n++) if (Main.primo(n)) System.out.print(n + " ");
    }
}
```
```verifica nome="0 e 1 non sono primi" uscita="false false"
public class Verifica {
    public static void main(String[] args) {
        System.out.println(Main.primo(0) + " " + Main.primo(1));
    }
}
```
```verifica nome="Il quadrato di un primo: 49, 121, 169" uscita="false false false"
public class Verifica {
    public static void main(String[] args) {
        System.out.println(Main.primo(49) + " " + Main.primo(121) + " " + Main.primo(169));
    }
}
```
```verifica nome="Numeri più grandi: 97, 7919, 7917" uscita="true true false"
public class Verifica {
    public static void main(String[] args) {
        System.out.println(Main.primo(97) + " " + Main.primo(7919) + " " + Main.primo(7917));
    }
}
```
```suggerimento
Tratta prima i numeri minori di 2, poi cerca un divisore.
```
```suggerimento
Se trovi un divisore puoi terminare subito con `return false;`. `return true;` va dopo il ciclo.
```

## Esercizio: Contare le vocali {#vocali}
Scrivi il metodo `static int vocali(String testo)`, che restituisce il numero di vocali di un testo senza distinguere fra maiuscole e minuscole. Le vocali sono `a`, `e`, `i`, `o`, `u`; quelle accentate non compaiono nelle prove. `testo.length()` è il numero di caratteri, `testo.charAt(i)` il carattere in posizione `i`.

```inizio
public class Main {
    static int vocali(String testo) {
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(vocali("Laboratorio"));
    }
}
```
```soluzione
public class Main {
    static int vocali(String testo) {
        int quante = 0;
        String minuscolo = testo.toLowerCase();
        for (int i = 0; i < minuscolo.length(); i++) {
            if ("aeiou".indexOf(minuscolo.charAt(i)) >= 0) quante++;
        }
        return quante;
    }

    public static void main(String[] args) {
        System.out.println(vocali("Laboratorio"));
    }
}
```
```sbagliata
public class Main {
    static int vocali(String testo) {
        int quante = 0;
        for (int i = 0; i < testo.length(); i++) {
            if ("aeiou".indexOf(testo.charAt(i)) > 0) quante++;
        }
        return quante;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="Laboratorio" uscita="6"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.vocali("Laboratorio")); }
}
```
```verifica nome="Lettere maiuscole e spazi: AIUOLE E prati" uscita="8"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.vocali("AIUOLE E prati")); }
}
```
```verifica nome="Un testo vuoto" uscita="0"
public class Verifica {
    public static void main(String[] args) { System.out.println(Main.vocali("")); }
}
```
```suggerimento
`testo.toLowerCase()` restituisce il testo in minuscolo.
```
```suggerimento
`"aeiou".indexOf(c)` vale -1 se `c` non è una vocale, altrimenti è la sua posizione, che per la lettera a è 0.
```
