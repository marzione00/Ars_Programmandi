---
titolo: Programmi completi
obiettivo: Programmi più lunghi, dal problema al risultato, con classi, raccolte e controlli.
---

## La biblioteca {#biblioteca}
Libri, lettori e prestiti: ogni regola sta in un punto solo del programma.

```esempio
// Gestisce i prestiti di una biblioteca: ogni lettore può avere due libri, ogni libro un solo lettore.
// Le regole stanno dentro la classe Biblioteca, così nessuno può aggirarle.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// La classe che conosce libri e prestiti.
class Biblioteca {
    // Il numero massimo di prestiti per lettore. final: non cambia mai.
    private static final int MASSIMO = 2;
    // I titoli posseduti e, per ogni libro prestato, chi lo ha. TreeSet e TreeMap li tengono in ordine alfabetico.
    private final Set<String> titoli = new TreeSet<>();
    // A ogni titolo prestato corrisponde il nome del lettore.
    private final Map<String, String> prestiti = new TreeMap<>();

    // Il costruttore riceve i titoli; i tre puntini accettano un numero qualunque di testi.
    Biblioteca(String... iniziali) {
        // Aggiunge tutti i titoli ricevuti.
        titoli.addAll(List.of(iniziali));
    }

    // Presta un libro oppure lancia un errore che dice quale regola è stata violata.
    void presta(String titolo, String lettore) {
        // Prima regola: il libro deve esistere. throw segnala l’errore e conclude il metodo.
        if (!titoli.contains(titolo)) throw new IllegalArgumentException(titolo + " non è in catalogo");
        // containsKey() dice se il libro è già fra i prestiti.
        if (prestiti.containsKey(titolo)) throw new IllegalStateException(titolo + " è già in prestito a " + prestiti.get(titolo));
        // frequency() conta quante volte il lettore compare fra i prestiti.
        if (Collections.frequency(prestiti.values(), lettore) >= MASSIMO)
            // Terza regola: il lettore non deve superare il massimo.
            throw new IllegalStateException(lettore + " ha già " + MASSIMO + " libri");
        // Tutte le regole sono rispettate: registra il prestito.
        prestiti.put(titolo, lettore);
    }

    // Registra una restituzione: remove() dà null se il libro non era in prestito.
    void restituisci(String titolo) {
        // null significa «nessun valore».
        if (prestiti.remove(titolo) == null) throw new IllegalStateException(titolo + " non era in prestito");
    }

    // I libri ancora sugli scaffali: una copia dei titoli meno quelli prestati.
    Set<String> disponibili() {
        // Una copia di tutti i titoli.
        Set<String> liberi = new TreeSet<>(titoli);
        // Toglie quelli in prestito.
        liberi.removeAll(prestiti.keySet());
        // Restituisce ciò che rimane.
        return liberi;
    }
}

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Esegue un’azione e scrive com’è andata. Runnable è un’azione da eseguire più tardi.
    static void prova(String descrizione, Runnable azione) {
        try {
            // Esegue l’azione ricevuta.
            azione.run();
            // Si arriva qui soltanto se non ci sono stati errori.
            System.out.println("Fatto: " + descrizione);
        // La barra verticale raccoglie due tipi di errore con lo stesso trattamento.
        } catch (IllegalStateException | IllegalArgumentException errore) {
            // Scrive la regola violata.
            System.out.println("Rifiutato: " + errore.getMessage());
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea la biblioteca con quattro libri.
        Biblioteca b = new Biblioteca("Decameron", "Flatlandia", "Ficciones", "Frankenstein");
        // () -> introduce un’azione senza nome, da consegnare al metodo prova.
        prova("Ada prende Flatlandia", () -> b.presta("Flatlandia", "Ada"));
        // Rifiutato: il libro è già in prestito.
        prova("Alan prende Flatlandia", () -> b.presta("Flatlandia", "Alan"));
        // Il secondo libro di Ada.
        prova("Ada prende Decameron", () -> b.presta("Decameron", "Ada"));
        // Rifiutato: sarebbe il terzo.
        prova("Ada prende Ficciones", () -> b.presta("Ficciones", "Ada"));
        // Un libro ritorna.
        prova("Ada restituisce Flatlandia", () -> b.restituisci("Flatlandia"));
        // Rifiutato: il titolo non è in catalogo.
        prova("Alan prende Odissea", () -> b.presta("Odissea", "Alan"));
        // Scrive i libri rimasti sugli scaffali.
        System.out.println("Disponibili: " + b.disponibili());
    }
}
```
```uscita
Fatto: Ada prende Flatlandia
Rifiutato: Flatlandia è già in prestito a Ada
Fatto: Ada prende Decameron
Rifiutato: Ada ha già 2 libri
Fatto: Ada restituisce Flatlandia
Rifiutato: Odissea non è in catalogo
Disponibili: [Ficciones, Flatlandia, Frankenstein]
```

## Lo scontrino esatto {#scontrino}
Il denaro si conta con BigDecimal: niente centesimi persi per strada.

```esempio
// Prepara uno scontrino con sconti e resto. Gli importi usano BigDecimal, che calcola come a mano, in base dieci.

// Rende disponibili i numeri decimali esatti e le regole di arrotondamento.
import java.math.BigDecimal;
// Le regole di arrotondamento.
import java.math.RoundingMode;
// Rende disponibile List, l’elenco.
import java.util.List;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Una voce: nome, prezzo, quantità, sconto in percentuale. Un record è una classe fatta di soli dati.
    record Voce(String nome, BigDecimal prezzo, int quantita, int sconto) {
        // Il prezzo pieno della riga.
        BigDecimal pieno() {
            // multiply() moltiplica: per questi numeri non si usa il segno *.
            return prezzo.multiply(BigDecimal.valueOf(quantita));
        }
        // Lo sconto in euro: movePointLeft(2) divide per cento, setScale() arrotonda ai centesimi.
        BigDecimal risparmio() {
            // HALF_UP arrotonda la metà verso l’alto, come si fa con il denaro.
            return pieno().multiply(BigDecimal.valueOf(sconto)).movePointLeft(2).setScale(2, RoundingMode.HALF_UP);
        }
    }

    // Scrive una riga: il testo a sinistra su 22 caratteri, l’importo a destra su 8.
    static void riga(String testo, BigDecimal importo) {
        // %-22s allinea a sinistra su 22 caratteri, %8s a destra su 8, %n va a capo.
        System.out.printf("%-22s%8s%n", testo, importo.setScale(2, RoundingMode.HALF_UP));
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I prezzi si scrivono fra virgolette: il numero 0.1 sarebbe già approssimato.
        List<Voce> voci = List.of(
            new Voce("Quaderno", new BigDecimal("1.90"), 4, 0),
            new Voce("Penna", new BigDecimal("0.85"), 3, 10),
            new Voce("Zaino", new BigDecimal("39.90"), 1, 25));
        // Il totale parte da zero.
        BigDecimal totale = BigDecimal.ZERO;
        // Esamina una voce alla volta.
        for (Voce v : voci) {
            // Scrive quantità, nome e prezzo pieno.
            riga(v.quantita() + " x " + v.nome(), v.pieno());
            // signum() vale 0 quando lo sconto è nullo.
            if (v.risparmio().signum() > 0) riga("  sconto " + v.sconto() + "%", v.risparmio().negate());
            // Un BigDecimal non si modifica: add() ne crea uno nuovo, che va conservato.
            totale = totale.add(v.pieno()).subtract(v.risparmio());
        }
        // repeat() ripete un testo.
        System.out.println("-".repeat(30));
        // Scrive il totale.
        riga("TOTALE", totale);
        // Il resto su una banconota da 50.
        riga("Resto su 50", new BigDecimal("50").subtract(totale));
    }
}
```
```uscita
4 x Quaderno              7.60
3 x Penna                 2.55
  sconto 10%             -0.26
1 x Zaino                39.90
  sconto 25%             -9.98
------------------------------
TOTALE                   39.81
Resto su 50              10.19
```

## Un motore di ricerca {#ricerca}
Prima si prepara un indice, poi ogni ricerca diventa quasi immediata.

```esempio
// Un motore di ricerca minimo: per ogni parola ricorda in quali pagine compare e quante volte.
// Una ricerca somma i punteggi delle parole richieste.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // L’indice: parola → (pagina → numero di volte).
    static final Map<String, Map<String, Integer>> indice = new HashMap<>();

    // Divide un testo in parole minuscole. \\PL+ indica uno o più caratteri che non sono lettere.
    static List<String> parole(String testo) {
        // filter() tiene le parole con più di due lettere, toList() le raccoglie in un elenco.
        return Arrays.stream(testo.toLowerCase().split("\\PL+")).filter(p -> p.length() > 2).toList();
    }

    // Aggiunge una pagina all’indice.
    static void aggiungi(String pagina, String testo) {
        // Esamina le parole della pagina.
        for (String parola : parole(testo))
            // computeIfAbsent() crea la mappa interna la prima volta; merge() aggiunge 1 al conto.
            indice.computeIfAbsent(parola, p -> new HashMap<>()).merge(pagina, 1, Integer::sum);
    }

    // Cerca alcune parole e restituisce le pagine, dalla più adatta.
    static List<String> cerca(String domanda) {
        // I punti di ogni pagina.
        Map<String, Integer> punti = new HashMap<>();
        // Esamina le parole cercate.
        for (String parola : parole(domanda))
            // getOrDefault() dà una mappa vuota se la parola non esiste.
            indice.getOrDefault(parola, Map.of()).forEach((pagina, volte) -> punti.merge(pagina, volte, Integer::sum));
        // Ordina prima per punteggio, dal più alto, poi per nome.
        return punti.keySet().stream()
            // Il segno meno fa venire prima i punteggi alti.
            .sorted(Comparator.comparing((String pagina) -> -punti.get(pagina)).thenComparing(p -> p))
            // Accanto al nome scrive il punteggio.
            .map(p -> p + " (" + punti.get(p) + ")")
            // Raccoglie il risultato in un elenco.
            .toList();
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La prima pagina.
        aggiungi("cpu.html", "Il processore legge le istruzioni dalla memoria e le esegue.");
        // La seconda, in cui la parola memoria compare tre volte.
        aggiungi("memoria.html", "La memoria conserva dati e istruzioni. La memoria cache è veloce, la memoria centrale è grande.");
        // La terza.
        aggiungi("rete.html", "La rete collega i calcolatori e trasporta i dati.");
        // Quante parole diverse conosce l’indice.
        System.out.println("Parole nell’indice: " + indice.size());
        // Tre ricerche; l’ultima non trova nulla e dà un elenco vuoto.
        for (String domanda : List.of("memoria cache", "dati e istruzioni", "stampante"))
            // Scrive la domanda e le pagine trovate.
            System.out.println(domanda + " -> " + cerca(domanda));
    }
}
```
```uscita
Parole nell’indice: 16
memoria cache -> [memoria.html (4), cpu.html (1)]
dati e istruzioni -> [memoria.html (2), cpu.html (1), rete.html (1)]
stampante -> []
```

## Il risultato di un esame {#esame}
Raggruppare, contare, ordinare: un registro intero elaborato con gli stream.

```file nome="esame.csv"
Ada;informatica;29
Alan;informatica;17
Grace;fisica;30
Linus;fisica;22
Barbara;informatica;25
Edsger;fisica;assente
Donald;informatica;30
```

```esempio
// Legge i voti di un esame da un file, scarta le righe senza voto e prepara il riepilogo per corso.

// Rende disponibile la lettura dei file.
import java.io.*;
// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili gli stream, che elaborano sequenze di valori.
import java.util.stream.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Una prova d’esame: tre dati.
    record Prova(String nome, String corso, int voto) {
        // Una prova è superata con almeno 18.
        boolean superata() { return voto >= 18; }
    }

    // Trasforma una riga in una Prova, oppure in niente se il voto non è un numero.
    static Optional<Prova> leggi(String riga) {
        // Divide la riga a ogni punto e virgola.
        String[] parti = riga.split(";");
        // \\d{1,2} significa una o due cifre.
        if (parti.length != 3 || !parti[2].matches("\\d{1,2}")) return Optional.empty();
        // Costruisce la prova; parseInt() trasforma il testo in numero.
        return Optional.of(new Prova(parti[0], parti[1], Integer.parseInt(parti[2])));
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws IOException {
        // L’elenco delle prove, che verrà riempito fra poco.
        List<Prova> prove;
        // Il file aperto fra parentesi viene chiuso da solo alla fine del blocco.
        try (BufferedReader file = new BufferedReader(new FileReader("esame.csv"))) {
            // lines() dà una riga alla volta; flatMap() con Optional::stream lascia cadere quelle senza voto.
            prove = file.lines().map(Main::leggi).flatMap(Optional::stream).toList();
        }
        // La riga con «assente» è stata scartata.
        System.out.println("Prove valide: " + prove.size());

        // Divide le prove per corso. TreeMap mette i corsi in ordine alfabetico.
        Map<String, List<Prova>> perCorso = prove.stream()
            // groupingBy() riceve tre indicazioni: il corso come chiave, una mappa ordinata, un elenco per ogni corso.
            .collect(Collectors.groupingBy(Prova::corso, TreeMap::new, Collectors.toList()));
        // Ripete per ogni corso, con il suo elenco.
        perCorso.forEach((corso, elenco) -> {
            // count() conta le prove superate, average() calcola la media dei loro voti.
            long superate = elenco.stream().filter(Prova::superata).count();
            double media = elenco.stream().filter(Prova::superata).mapToInt(Prova::voto).average().orElse(0);
            System.out.println(corso + ": superate " + superate + " su " + elenco.size() + ", media " + media);
        });

        // I voti più alti: ordina, tiene i primi tre, unisce i nomi in un testo solo.
        String migliori = prove.stream()
            // reversed() mette davanti i voti alti; a parità di voto decide il nome.
            .sorted(Comparator.comparingInt(Prova::voto).reversed().thenComparing(Prova::nome))
            // joining() unisce i testi con una virgola.
            .limit(3).map(p -> p.nome() + " " + p.voto()).collect(Collectors.joining(", "));
        // Scrive il risultato.
        System.out.println("Voti più alti: " + migliori);
    }
}
```
```uscita
Prove valide: 6
fisica: superate 2 su 2, media 26.0
informatica: superate 3 su 4, media 28.0
Voti più alti: Donald 30, Grace 30, Ada 29
```

## Forza quattro {#forza}
Due giocatori, una griglia, quattro direzioni da controllare.

```esempio
// Una partita a forza quattro: a turno si sceglie una colonna e il gettone cade fino in fondo.
// Vince chi allinea quattro gettoni.

// Rende disponibile Scanner, che legge dalla tastiera.
import java.util.Scanner;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Le misure della griglia.
    static final int RIGHE = 5, COLONNE = 7;
    // Una tabella di caratteri, uno per casella.
    static final char[][] griglia = new char[RIGHE][COLONNE];

    // Fa cadere un gettone: cerca dal basso la prima casella libera. Restituisce la riga, o −1 se la colonna è piena.
    static int cala(int colonna, char gettone) {
        // Parte dalla riga più bassa e sale.
        for (int r = RIGHE - 1; r >= 0; r--)
            // Il punto indica una casella libera.
            if (griglia[r][colonna] == '.') {
                // Il gettone si ferma qui.
                griglia[r][colonna] = gettone;
                // Restituisce la riga raggiunta.
                return r;
            }
        // Nessuna casella libera nella colonna.
        return -1;
    }

    // Conta i gettoni uguali partendo da una casella e andando in una direzione.
    static int uguali(int r, int c, int passoR, int passoC) {
        // Il gettone di partenza, da confrontare con gli altri.
        char gettone = griglia[r][c];
        // Il conto parte da zero.
        int quanti = 0;
        // Si ferma al bordo o al primo gettone diverso.
        for (r += passoR, c += passoC; r >= 0 && r < RIGHE && c >= 0 && c < COLONNE && griglia[r][c] == gettone; r += passoR, c += passoC)
            // Un altro gettone uguale.
            quanti++;
        // Restituisce il conto.
        return quanti;
    }

    // Controlla l’ultimo gettone nelle quattro direzioni: orizzontale, verticale, due diagonali.
    static boolean vince(int r, int c) {
        // Ogni direzione è una coppia: di quante righe e di quante colonne spostarsi.
        int[][] direzioni = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
        // Prova una direzione alla volta.
        for (int[] d : direzioni)
            // Somma i gettoni da una parte e dall’altra, più quello appena messo.
            if (1 + uguali(r, c, d[0], d[1]) + uguali(r, c, -d[0], -d[1]) >= 4) return true;
        // Nessuna direzione arriva a quattro.
        return false;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Riempie la griglia di punti, che indicano le caselle vuote.
        for (char[] riga : griglia) java.util.Arrays.fill(riga, '.');
        // Prepara la lettura dalla tastiera.
        Scanner tastiera = new Scanner(System.in);
        // Comincia il giocatore con i gettoni O.
        char gettone = 'O';
        // Una partita dura al massimo quante sono le caselle.
        for (int mosse = 0; mosse < RIGHE * COLONNE;) {
            // Chiede una colonna.
            System.out.print("Colonna per " + gettone + " (1-7): ");
            // hasNextInt() evita un errore quando non c’è un numero da leggere.
            if (!tastiera.hasNextInt()) { System.out.println("partita interrotta"); return; }
            // Chi gioca conta da 1, l’array da 0.
            int colonna = tastiera.nextInt() - 1;
            // Va a capo dopo la risposta.
            System.out.println();
            // Una colonna fuori dalla griglia vale come una colonna piena.
            int riga = colonna < 0 || colonna >= COLONNE ? -1 : cala(colonna, gettone);
            // Mossa impossibile: tocca ancora allo stesso giocatore.
            if (riga < 0) { System.out.println("Colonna non valida"); continue; }
            // La mossa è valida: la conta.
            mosse++;
            // Controlla se l’ultimo gettone completa una fila.
            if (vince(riga, colonna)) {
                // Mostra la griglia finale e chiude.
                for (char[] r : griglia) System.out.println(new String(r));
                // Annuncia il vincitore.
                System.out.println("Vince " + gettone + " in " + mosse + " mosse");
                // Conclude il programma.
                return;
            }
            // Passa il turno.
            gettone = gettone == 'O' ? 'X' : 'O';
        }
        // La griglia è piena e nessuno ha vinto.
        System.out.println("Pareggio");
    }
}
```
```ingresso
4
4
5
9
5
6
6
7
```
```uscita
Colonna per O (1-7): 
Colonna per X (1-7): 
Colonna per O (1-7): 
Colonna per X (1-7): 
Colonna non valida
Colonna per X (1-7): 
Colonna per O (1-7): 
Colonna per X (1-7): 
Colonna per O (1-7): 
.......
.......
.......
...XXX.
...OOOO
Vince O in 7 mosse
```

## Il traffico in un ufficio {#eventi}
Una simulazione a eventi: il tempo salta da un fatto al successivo.

```esempio
// Simula uno sportello con due impiegati: ogni evento avviene a un’ora precisa e può generarne altri.
// Una coda di priorità dà sempre l’evento più vicino nel tempo.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // I due tipi di evento.
    enum Tipo { ARRIVO, FINE }
    // Un evento ha un’ora, un tipo e una persona; compareTo stabilisce chi viene prima.
    record Evento(int ora, Tipo tipo, String chi) implements Comparable<Evento> {
        // Dà un numero negativo, zero o positivo, secondo chi viene prima.
        public int compareTo(Evento altro) {
            // A parità di ora le uscite precedono gli arrivi: un posto si libera prima di essere richiesto.
            return ora != altro.ora ? Integer.compare(ora, altro.ora) : altro.tipo.compareTo(tipo);
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La coda che tiene gli eventi in ordine di tempo.
        PriorityQueue<Evento> eventi = new PriorityQueue<>();
        // I minuti necessari a ogni persona.
        Map<String, Integer> durata = Map.of("Ada", 8, "Alan", 5, "Grace", 6, "Linus", 2);
        // Gli arrivi già noti.
        eventi.add(new Evento(0, Tipo.ARRIVO, "Ada"));
        // Alan arriva dopo un minuto.
        eventi.add(new Evento(1, Tipo.ARRIVO, "Alan"));
        // Grace arriva al terzo minuto.
        eventi.add(new Evento(3, Tipo.ARRIVO, "Grace"));
        // Linus al quarto.
        eventi.add(new Evento(4, Tipo.ARRIVO, "Linus"));

        // Chi aspetta e quanti impiegati sono liberi.
        Deque<String> sala = new ArrayDeque<>();
        // Gli impiegati liberi.
        int liberi = 2;
        // Continua finché deve ancora accadere qualcosa.
        while (!eventi.isEmpty()) {
            // poll() toglie l’evento più vicino.
            Evento e = eventi.poll();
            // È un arrivo o la fine di un servizio?
            if (e.tipo() == Tipo.ARRIVO) {
                // Racconta l’arrivo.
                System.out.println(e.ora() + " min: arriva " + e.chi());
                // La persona si mette in fondo alla fila.
                sala.addLast(e.chi());
            } else {
                // Racconta l’uscita.
                System.out.println(e.ora() + " min: esce " + e.chi());
                // Un impiegato torna libero.
                liberi++;
            }
            // Finché c’è un impiegato libero e qualcuno in sala, comincia un servizio.
            while (liberi > 0 && !sala.isEmpty()) {
                // Chiama la prima persona della fila.
                String chi = sala.removeFirst();
                // Un impiegato è occupato.
                liberi--;
                // L’inizio di un servizio decide già quando finirà: è un nuovo evento.
                eventi.add(new Evento(e.ora() + durata.get(chi), Tipo.FINE, chi));
                // Racconta l’inizio del servizio.
                System.out.println("       servizio per " + chi);
            }
        }
    }
}
```
```uscita
0 min: arriva Ada
       servizio per Ada
1 min: arriva Alan
       servizio per Alan
3 min: arriva Grace
4 min: arriva Linus
6 min: esce Alan
       servizio per Grace
8 min: esce Ada
       servizio per Linus
10 min: esce Linus
12 min: esce Grace
```

## Derivare un’espressione {#derivata}
Un’espressione è un albero: ogni nodo sa calcolarsi e sa trovare la propria derivata.

```esempio
// Rappresenta espressioni con la x, le calcola e ne trova la derivata seguendo le regole dell’analisi.
// È il modo in cui lavorano i programmi di calcolo simbolico.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un’espressione può essere soltanto uno dei quattro tipi elencati: sealed lo garantisce.
    sealed interface Espressione permits Numero, X, Somma, Prodotto {}
    // Un numero, la variabile, la somma e il prodotto di due espressioni.
    record Numero(double valore) implements Espressione {}
    // La variabile non ha bisogno di dati.
    record X() implements Espressione {}
    // Una somma conserva i suoi due termini.
    record Somma(Espressione a, Espressione b) implements Espressione {}
    // Un prodotto conserva i suoi due fattori.
    record Prodotto(Espressione a, Espressione b) implements Espressione {}

    // Il valore dell’espressione quando la variabile vale x. switch riconosce il tipo e ne estrae le parti.
    static double calcola(Espressione e, double x) {
        // Sceglie il caso secondo il tipo dell’espressione.
        return switch (e) {
            // Un numero vale sé stesso.
            case Numero(double valore) -> valore;
            // La variabile vale x.
            case X() -> x;
            // Calcola i due termini e li somma: il metodo richiama sé stesso.
            case Somma(Espressione a, Espressione b) -> calcola(a, x) + calcola(b, x);
            // Calcola i due fattori e li moltiplica.
            case Prodotto(Espressione a, Espressione b) -> calcola(a, x) * calcola(b, x);
        };
    }

    // Le regole di derivazione, una per tipo.
    static Espressione deriva(Espressione e) {
        // Anche qui un caso per ogni tipo.
        return switch (e) {
            // La derivata di un numero è 0, quella di x è 1.
            case Numero n -> new Numero(0);
            // La derivata della variabile.
            case X x -> new Numero(1);
            // La derivata di una somma è la somma delle derivate.
            case Somma(Espressione a, Espressione b) -> semplifica(new Somma(deriva(a), deriva(b)));
            // Per il prodotto: la prima derivata per la seconda, più la prima per la seconda derivata.
            case Prodotto(Espressione a, Espressione b) ->
                // Le due parti vengono semplificate prima di sommarle.
                semplifica(new Somma(semplifica(new Prodotto(deriva(a), b)), semplifica(new Prodotto(a, deriva(b)))));
        };
    }

    // Riconosce un numero preciso.
    static boolean vale(Espressione e, double n) {
        // instanceof controlla il tipo e dà un nome all’oggetto.
        return e instanceof Numero m && m.valore() == n;
    }

    // Toglie le somme con zero e i prodotti con zero o uno.
    static Espressione semplifica(Espressione e) {
        // Se un termine è zero resta l’altro.
        if (e instanceof Somma(Espressione a, Espressione b)) return vale(a, 0) ? b : vale(b, 0) ? a : e;
        // Il caso del prodotto.
        if (e instanceof Prodotto(Espressione a, Espressione b)) {
            // Moltiplicare per zero dà zero.
            if (vale(a, 0) || vale(b, 0)) return new Numero(0);
            // Moltiplicare per uno non cambia nulla.
            return vale(a, 1) ? b : vale(b, 1) ? a : e;
        }
        // Negli altri casi l’espressione resta com’è.
        return e;
    }

    // Scrive l’espressione come in matematica.
    static String scrivi(Espressione e) {
        // Un caso per ogni tipo.
        return switch (e) {
            // I numeri interi si scrivono senza decimali.
            case Numero(double v) -> v == (long) v ? String.valueOf((long) v) : String.valueOf(v);
            // La variabile si scrive x.
            case X() -> "x";
            // Una somma va fra parentesi.
            case Somma(Espressione a, Espressione b) -> "(" + scrivi(a) + " + " + scrivi(b) + ")";
            // Il punto a mezza altezza indica il prodotto.
            case Prodotto(Espressione a, Espressione b) -> scrivi(a) + "·" + scrivi(b);
        };
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Costruisce 3·x·x + 5·x + 2, dall’interno verso l’esterno.
        Espressione x = new X();
        // La somma di 3·x·x con il resto.
        Espressione f = new Somma(new Prodotto(new Numero(3), new Prodotto(x, x)),
                                  new Somma(new Prodotto(new Numero(5), x), new Numero(2)));
        // Trova la derivata.
        Espressione derivata = deriva(f);
        // Scrive la funzione.
        System.out.println("f(x)  = " + scrivi(f));
        // Scrive la sua derivata.
        System.out.println("f'(x) = " + scrivi(derivata));
        // Confronta con una stima numerica: la variazione in un tratto piccolissimo.
        double h = 1e-6;
        // La differenza fra due punti vicini, divisa per la loro distanza.
        double stima = (calcola(f, 2 + h) - calcola(f, 2 - h)) / (2 * h);
        // I due valori coincidono: la regola è applicata bene.
        System.out.println("f'(2) = " + calcola(derivata, 2) + ", stima numerica " + Math.round(stima * 1000) / 1000.0);
    }
}
```
```uscita
f(x)  = (3·x·x + (5·x + 2))
f'(x) = (3·(x + x) + 5)
f'(2) = 17.0, stima numerica 17.0
```

## Un conto condiviso {#condiviso}
Due attività usano lo stesso dato: senza un accordo il risultato è sbagliato.

```esempio
// Due thread versano denaro sullo stesso conto. Senza protezione alcuni versamenti si perdono.
// Il programma mostra il problema e la soluzione.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il dato usato da entrambi i thread.
    static int saldo = 0;
    // Un oggetto usato come chiave: chi la possiede può entrare, gli altri aspettano.
    static final Object chiave = new Object();

    // Un versamento in tre passi: legge, calcola, scrive.
    static void versa() {
        // Primo passo: legge il saldo.
        int letto = saldo;
        // Una pausa di un millisecondo: intanto l’altro thread può leggere lo stesso valore.
        try { Thread.sleep(1); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        // Secondo e terzo passo: aggiunge uno e scrive. Un versamento fatto nel frattempo viene cancellato.
        saldo = letto + 1;
    }

    // Avvia due thread che eseguono la stessa azione e aspetta che finiscano entrambi.
    static int insieme(Runnable azione) throws InterruptedException {
        // Ogni prova riparte da zero.
        saldo = 0;
        // Prepara due thread con la stessa azione.
        Thread primo = new Thread(azione), secondo = new Thread(azione);
        // start() lo mette in moto.
        primo.start();
        // Ora i due lavorano nello stesso periodo.
        secondo.start();
        // join() aspetta la fine del thread.
        primo.join();
        // Aspetta anche il secondo.
        secondo.join();
        // Il saldo alla fine.
        return saldo;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws InterruptedException {
        // Venti versamenti per ciascuno, senza protezione.
        int perso = insieme(() -> { for (int i = 0; i < 20; i++) versa(); });
        // Due volte venti versamenti dovrebbero dare 40.
        System.out.println("Senza protezione il saldo è giusto? " + (perso == 40));
        // synchronized fa entrare un thread alla volta: i tre passi diventano un’azione sola.
        int protetto = insieme(() -> { for (int i = 0; i < 20; i++) synchronized (chiave) { versa(); } });
        // Ora il conto è esatto.
        System.out.println("Con la protezione il saldo è " + protetto);
    }
}
```
```uscita
Senza protezione il saldo è giusto? false
Con la protezione il saldo è 40
```
