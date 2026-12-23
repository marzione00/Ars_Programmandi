---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici scritti per intero.
---

## Ricerca binaria {#binaria}
Ogni confronto elimina metà dei valori rimasti.

```esempio
// Cerca un numero fra centomila numeri ordinati, dimezzando a ogni passo la parte da guardare.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il conto dei passi.
    static int passi = 0;
    // Riceve l’array ordinato e il valore cercato.
    static int cerca(int[] v, int obiettivo) {
        // La zona da esaminare va dalla prima all’ultima posizione.
        int basso = 0, alto = v.length - 1;
        // Continua finché la zona non è vuota.
        while (basso <= alto) {
            // Conta un passo.
            passi++;
            // Trova la posizione a metà.
            int centro = basso + (alto - basso) / 2;
            // Trovato: restituisce la posizione.
            if (v[centro] == obiettivo) return centro;
            // Se l’elemento è più piccolo, cerca nella metà destra.
            if (v[centro] < obiettivo) basso = centro + 1;
            // Altrimenti nella metà sinistra.
            else alto = centro - 1;
        }
        // Il valore non c’è.
        return -1;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prepara centomila posti.
        int[] pari = new int[100_000];
        // Li riempie con i numeri pari, già in ordine.
        for (int i = 0; i < pari.length; i++) pari[i] = 2 * i;
        // Bastano pochi passi.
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
// Mette in ordine un elenco scambiando i vicini fuori posto, finché non ce ne sono più.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I numeri da ordinare.
        int[] v = {5, 1, 4, 2, 8};
        // Ricorda se nell’ultima passata ci sono stati scambi.
        boolean scambi = true;
        // Continua finché ce ne sono.
        while (scambi) {
            // Suppone che questa passata non ne abbia bisogno.
            scambi = false;
            // Confronta ogni elemento con il successivo.
            for (int i = 0; i + 1 < v.length; i++)
                // Sono nell’ordine sbagliato?
                if (v[i] > v[i + 1]) {
                    // Mette da parte il primo.
                    int t = v[i];
                    // Copia il secondo al posto del primo.
                    v[i] = v[i + 1];
                    // Mette il primo al posto del secondo.
                    v[i + 1] = t;
                    // Ricorda che c’è stato uno scambio.
                    scambi = true;
                }
            // Scrive l’elenco dopo ogni passata.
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
// Mette in ordine un elenco dividendolo a metà, ordinando le due parti e unendole.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Restituisce un array nuovo.
    static int[] ordina(int[] v) {
        // Con meno di due elementi è già in ordine.
        if (v.length < 2) return v;
        // Ordina la prima metà chiamando sé stesso.
        int[] a = ordina(Arrays.copyOfRange(v, 0, v.length / 2));
        // Ordina la seconda metà.
        int[] b = ordina(Arrays.copyOfRange(v, v.length / 2, v.length));
        // Prepara lo spazio per il risultato.
        int[] unito = new int[v.length];
        // i, j e k sono le posizioni nella prima metà, nella seconda e nel risultato.
        for (int i = 0, j = 0, k = 0; k < unito.length; k++)
            // Prende il più piccolo fra i primi non ancora usati delle due metà.
            unito[k] = j == b.length || i < a.length && a[i] <= b[j] ? a[i++] : b[j++];
        // Restituisce l’array ordinato.
        return unito;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Ordina sette numeri.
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
// Trova i numeri primi fino a 60 cancellando i multipli di ogni primo trovato.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il limite.
        int limite = 60;
        // Un vero o falso per ogni numero; all’inizio nessuno è segnato come composto.
        boolean[] composto = new boolean[limite + 1];
        // Passa i numeri da 2 in poi.
        for (int n = 2; n <= limite; n++) {
            // Se è già stato cancellato passa al successivo.
            if (composto[n]) continue;
            // Altrimenti è primo: lo scrive.
            System.out.print(n + " ");
            // Cancella i suoi multipli, a partire da n per n.
            for (int m = n * n; m <= limite; m += n) composto[m] = true;
        }
        // Va a capo.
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
// Controlla che in un testo ogni parentesi aperta venga chiusa, e nell’ordine giusto.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve il testo e risponde vero o falso.
    static boolean equilibrate(String testo) {
        // Una pila con le chiusure che si aspetta.
        Deque<Character> aperte = new ArrayDeque<>();
        // Guarda un carattere alla volta.
        for (char c : testo.toCharArray()) {
            // indexOf() dà la posizione del carattere fra le aperture, o −1 se non è una di loro.
            int tipo = "([{".indexOf(c);
            // Per ogni apertura mette nella pila la chiusura corrispondente.
            if (tipo >= 0) aperte.push(")]}".charAt(tipo));
            // Una chiusura deve essere quella attesa, altrimenti il testo è sbagliato.
            else if (")]}".indexOf(c) >= 0 && (aperte.isEmpty() || aperte.pop() != c)) return false;
        }
        // Alla fine non deve mancare nessuna chiusura.
        return aperte.isEmpty();
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un testo corretto e uno sbagliato.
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
// Trova la via più breve per uscire da un labirinto, esplorando prima le caselle vicine e poi quelle lontane.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La mappa: S è la partenza, E l’uscita, # un muro.
        String[] mappa = {"S.#.", "..#.", "#...", "#.#E"};
        // Per ogni casella la distanza più 1; 0 significa «mai vista».
        int[][] distanza = new int[4][4];
        // La coda delle caselle da esplorare.
        Deque<int[]> coda = new ArrayDeque<>();
        // Comincia dalla partenza, riga 0 e colonna 0.
        coda.add(new int[] {0, 0});
        // La segna come vista.
        distanza[0][0] = 1;
        // Le quattro mosse: giù, su, destra, sinistra.
        int[][] mosse = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        // Finché ci sono caselle da esplorare.
        while (!coda.isEmpty()) {
            // Prende la prima della coda.
            int[] qui = coda.remove();
            // Se è l’uscita scrive la distanza.
            if (mappa[qui[0]].charAt(qui[1]) == 'E') System.out.println("uscita in " + (distanza[qui[0]][qui[1]] - 1) + " passi");
            // Prova le quattro mosse.
            for (int[] m : mosse) {
                // Calcola la casella vicina.
                int r = qui[0] + m[0], c = qui[1] + m[1];
                // Salta quelle fuori dalla mappa, i muri e quelle già viste.
                if (r < 0 || r > 3 || c < 0 || c > 3 || mappa[r].charAt(c) == '#' || distanza[r][c] > 0) continue;
                // La vicina dista un passo in più.
                distanza[r][c] = distanza[qui[0]][qui[1]] + 1;
                // La mette in coda.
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
// Calcola i numeri di Fibonacci ricordando quelli già trovati, così ognuno si calcola una volta sola.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // A ogni posizione associa il risultato già calcolato.
    static Map<Integer, Long> ricordati = new HashMap<>();
    // Riceve la posizione.
    static long fib(int n) {
        // I primi due valori sono 0 e 1.
        if (n < 2) return n;
        // Cerca il risultato fra quelli ricordati.
        Long noto = ricordati.get(n);
        // Se c’è lo restituisce subito.
        if (noto != null) return noto;
        // Altrimenti somma i due precedenti.
        long valore = fib(n - 1) + fib(n - 2);
        // Conserva il risultato.
        ricordati.put(n, valore);
        // Lo restituisce.
        return valore;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Chiede il numero in posizione 80.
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
// Conta in quanti modi si possono mettere sei regine su una scacchiera di sei righe senza che si minaccino.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // colonne ricorda dove stanno le regine già messe; riga è quella da riempire.
    static int regine(int[] colonne, int riga) {
        // Tutte le righe sono piene: ha trovato una soluzione.
        if (riga == colonne.length) return 1;
        // Il conto delle soluzioni.
        int trovate = 0;
        // Dà un nome al ciclo che segue.
        prova:
        // Prova ogni colonna.
        for (int c = 0; c < colonne.length; c++) {
            // Controlla le regine delle righe precedenti.
            for (int r = 0; r < riga; r++)
                // Stessa colonna o stessa diagonale: passa alla colonna seguente del ciclo esterno.
                if (colonne[r] == c || Math.abs(colonne[r] - c) == riga - r) continue prova;
            // Mette la regina.
            colonne[riga] = c;
            // Riempie le righe successive e somma le soluzioni trovate.
            trovate += regine(colonne, riga + 1);
        }
        // Restituisce il totale.
        return trovate;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Comincia dalla prima riga con sei posti vuoti.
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
// Costruisce un albero in cui i valori più piccoli stanno a sinistra e gli altri a destra: visitandolo escono in ordine.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Descrive un nodo dell’albero.
    static class Nodo {
        // Il valore.
        int valore;
        // I due rami, vuoti finché non servono.
        Nodo sinistra, destra;
        // Il costruttore conserva il valore.
        Nodo(int valore) { this.valore = valore; }
    }
    // Aggiunge un valore sotto un nodo e restituisce il nodo.
    static Nodo inserisci(Nodo nodo, int valore) {
        // Se il posto è vuoto crea lì il nodo.
        if (nodo == null) return new Nodo(valore);
        // Un valore più piccolo va a sinistra.
        if (valore < nodo.valore) nodo.sinistra = inserisci(nodo.sinistra, valore);
        // Gli altri a destra.
        else nodo.destra = inserisci(nodo.destra, valore);
        // Il nodo resta al suo posto.
        return nodo;
    }
    // Visita l’albero a partire da un nodo.
    static void visita(Nodo nodo) {
        // Un ramo vuoto: torna indietro.
        if (nodo == null) return;
        // Prima il ramo sinistro, con i valori più piccoli.
        visita(nodo.sinistra);
        // Poi il valore di questo nodo.
        System.out.print(nodo.valore + " ");
        // Infine il ramo destro.
        visita(nodo.destra);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // L’albero parte vuoto.
        Nodo radice = null;
        // Inserisce sei numeri in ordine sparso.
        for (int n : new int[] {50, 30, 70, 20, 40, 60}) radice = inserisci(radice, n);
        // Li scrive: escono in ordine crescente.
        visita(radice);
        // Va a capo.
        System.out.println();
    }
}
```
```uscita
20 30 40 50 60 70 
```
