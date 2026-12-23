---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici scritti per intero.
---

## Ricerca binaria {#binaria}
Ogni confronto elimina metà dei valori rimasti.

```esempio
public class Main {
    static int passi = 0;
    static int cerca(int[] v, int obiettivo) {
        int basso = 0, alto = v.length - 1;
        while (basso <= alto) {
            passi++;
            int centro = basso + (alto - basso) / 2;
            if (v[centro] == obiettivo) return centro;
            if (v[centro] < obiettivo) basso = centro + 1;
            else alto = centro - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] pari = new int[100_000];
        for (int i = 0; i < pari.length; i++) pari[i] = 2 * i;
        System.out.println(cerca(pari, 77_778) + " in " + passi + " passi");
    }
}
```
```uscita
38889 in 12 passi
```

## Ordinamento a bolle {#bolle}
Si scambiano i vicini fuori posto finché un giro intero non trova nulla da scambiare.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] v = {5, 1, 4, 2, 8};
        boolean scambi = true;
        while (scambi) {
            scambi = false;
            for (int i = 0; i + 1 < v.length; i++)
                if (v[i] > v[i + 1]) {
                    int t = v[i];
                    v[i] = v[i + 1];
                    v[i + 1] = t;
                    scambi = true;
                }
            System.out.println(Arrays.toString(v));
        }
    }
}
```
```uscita
[1, 4, 2, 5, 8]
[1, 2, 4, 5, 8]
[1, 2, 4, 5, 8]
```

## Ordinamento per fusione {#fusione}
Si ordinano le due metà, poi si uniscono prendendo ogni volta il più piccolo.

```esempio
import java.util.*;

public class Main {
    static int[] ordina(int[] v) {
        if (v.length < 2) return v;
        int[] a = ordina(Arrays.copyOfRange(v, 0, v.length / 2));
        int[] b = ordina(Arrays.copyOfRange(v, v.length / 2, v.length));
        int[] unito = new int[v.length];
        for (int i = 0, j = 0, k = 0; k < unito.length; k++)
            unito[k] = j == b.length || i < a.length && a[i] <= b[j] ? a[i++] : b[j++];
        return unito;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(ordina(new int[] {38, 27, 43, 3, 9, 82, 10})));
    }
}
```
```uscita
[3, 9, 10, 27, 38, 43, 82]
```

## Crivello di Eratostene {#crivello}
I multipli di ogni primo si cancellano; ciò che resta è primo.

```esempio
public class Main {
    public static void main(String[] args) {
        int limite = 60;
        boolean[] composto = new boolean[limite + 1];
        for (int n = 2; n <= limite; n++) {
            if (composto[n]) continue;
            System.out.print(n + " ");
            for (int m = n * n; m <= limite; m += n) composto[m] = true;
        }
        System.out.println();
    }
}
```
```uscita
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 
```

## Parentesi equilibrate {#parentesi}
Una pila ricorda le parentesi aperte nell’ordine giusto.

```esempio
import java.util.*;

public class Main {
    static boolean equilibrate(String testo) {
        Deque<Character> aperte = new ArrayDeque<>();
        for (char c : testo.toCharArray()) {
            int tipo = "([{".indexOf(c);
            if (tipo >= 0) aperte.push(")]}".charAt(tipo));
            else if (")]}".indexOf(c) >= 0 && (aperte.isEmpty() || aperte.pop() != c)) return false;
        }
        return aperte.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(equilibrate("f(a[2], {x})") + " " + equilibrate("f(a[2)]"));
    }
}
```
```uscita
true false
```

## Labirinto {#labirinto}
La visita in ampiezza trova il percorso più breve.

```esempio
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String[] mappa = {"S.#.", "..#.", "#...", "#.#E"};
        int[][] distanza = new int[4][4];
        Deque<int[]> coda = new ArrayDeque<>();
        coda.add(new int[] {0, 0});
        distanza[0][0] = 1;
        int[][] mosse = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!coda.isEmpty()) {
            int[] qui = coda.remove();
            if (mappa[qui[0]].charAt(qui[1]) == 'E') System.out.println("uscita in " + (distanza[qui[0]][qui[1]] - 1) + " passi");
            for (int[] m : mosse) {
                int r = qui[0] + m[0], c = qui[1] + m[1];
                if (r < 0 || r > 3 || c < 0 || c > 3 || mappa[r].charAt(c) == '#' || distanza[r][c] > 0) continue;
                distanza[r][c] = distanza[qui[0]][qui[1]] + 1;
                coda.add(new int[] {r, c});
            }
        }
    }
}
```
```uscita
uscita in 6 passi
```

## Fibonacci con memoria {#fibonacci}
La mappa conserva i valori già calcolati: ciascuno si calcola una volta sola.

```esempio
import java.util.*;

public class Main {
    static Map<Integer, Long> ricordati = new HashMap<>();
    static long fib(int n) {
        if (n < 2) return n;
        Long noto = ricordati.get(n);
        if (noto != null) return noto;
        long valore = fib(n - 1) + fib(n - 2);
        ricordati.put(n, valore);
        return valore;
    }

    public static void main(String[] args) {
        System.out.println(fib(80));
    }
}
```
```uscita
23416728348467685
```

## Otto regine {#regine}
Si prova una riga alla volta e si torna indietro quando nessuna colonna è libera.

```esempio
public class Main {
    static int regine(int[] colonne, int riga) {
        if (riga == colonne.length) return 1;
        int trovate = 0;
        prova:
        for (int c = 0; c < colonne.length; c++) {
            for (int r = 0; r < riga; r++)
                if (colonne[r] == c || Math.abs(colonne[r] - c) == riga - r) continue prova;
            colonne[riga] = c;
            trovate += regine(colonne, riga + 1);
        }
        return trovate;
    }

    public static void main(String[] args) {
        System.out.println(regine(new int[6], 0) + " soluzioni su 6 righe");
    }
}
```
```uscita
4 soluzioni su 6 righe
```

## Albero di ricerca {#albero}
I valori più piccoli vanno a sinistra, gli altri a destra: la visita li restituisce in ordine.

```esempio
public class Main {
    static class Nodo {
        int valore;
        Nodo sinistra, destra;
        Nodo(int valore) { this.valore = valore; }
    }
    static Nodo inserisci(Nodo nodo, int valore) {
        if (nodo == null) return new Nodo(valore);
        if (valore < nodo.valore) nodo.sinistra = inserisci(nodo.sinistra, valore);
        else nodo.destra = inserisci(nodo.destra, valore);
        return nodo;
    }
    static void visita(Nodo nodo) {
        if (nodo == null) return;
        visita(nodo.sinistra);
        System.out.print(nodo.valore + " ");
        visita(nodo.destra);
    }

    public static void main(String[] args) {
        Nodo radice = null;
        for (int n : new int[] {50, 30, 70, 20, 40, 60}) radice = inserisci(radice, n);
        visita(radice);
        System.out.println();
    }
}
```
```uscita
20 30 40 50 60 70 
```
