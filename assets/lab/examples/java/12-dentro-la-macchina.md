---
titolo: Dentro la macchina
obiettivo: Il recupero della memoria, il codice a pila, le tabelle hash, le code fra thread: ricostruiti per capirli.
---

## Chi libera la memoria {#raccoglitore}
In Java nessuno scrive «libera»: un raccoglitore cerca gli oggetti che non servono più.

```esempio
// Simula il raccoglitore di memoria di Java: parte dalle variabili, segue i riferimenti e segna ciò che raggiunge.
// Tutto ciò che resta senza segno è irraggiungibile e viene eliminato.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un oggetto dello heap: il nome, gli oggetti a cui si riferisce, il segno.
    static class Oggetto {
        // Serve soltanto a riconoscerlo sullo schermo.
        final String nome;
        // Gli oggetti che si raggiungono da questo.
        final List<Oggetto> riferimenti = new ArrayList<>();
        // Vale true quando il raccoglitore lo ha raggiunto.
        boolean segnato;
        // Il costruttore riceve il nome.
        Oggetto(String nome) { this.nome = nome; }
    }

    // Lo heap contiene tutti gli oggetti creati, anche quelli dimenticati.
    static final List<Oggetto> heap = new ArrayList<>();

    // Crea un oggetto e lo registra nello heap.
    static Oggetto crea(String nome) {
        // Crea l’oggetto.
        Oggetto o = new Oggetto(nome);
        // Lo registra.
        heap.add(o);
        // Lo consegna a chi lo ha chiesto.
        return o;
    }

    // Prima fase: segna un oggetto e tutti quelli che si raggiungono da lui.
    static void segna(Oggetto o) {
        // Un oggetto già segnato si salta: così due oggetti che si indicano a vicenda non creano un giro infinito.
        if (o.segnato) return;
        // Mette il segno.
        o.segnato = true;
        // Prosegue verso gli oggetti indicati da questo.
        for (Oggetto altro : o.riferimenti) segna(altro);
    }

    // Esegue la raccolta partendo dalle variabili del programma, dette radici.
    static void raccogli(Collection<Oggetto> radici) {
        // Segna ciò che si raggiunge da ogni variabile.
        for (Oggetto r : radici) segna(r);
        // Seconda fase: elimina dallo heap tutto ciò che non ha il segno.
        List<String> eliminati = new ArrayList<>();
        // Un Iterator permette di togliere elementi mentre si percorre l’elenco.
        for (Iterator<Oggetto> i = heap.iterator(); i.hasNext();) {
            // Prende l’oggetto seguente.
            Oggetto o = i.next();
            // Raggiunto: resta, e il segno si toglie per la prossima raccolta.
            if (o.segnato) o.segnato = false;
            // Non raggiunto: ne ricorda il nome e lo elimina.
            else { eliminati.add(o.nome); i.remove(); }
        }
        // Racconta il risultato.
        System.out.println("Eliminati " + eliminati + ", restano " + heap.stream().map(o -> o.nome).toList());
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La variabile rubrica indica un oggetto, che a sua volta ne indica altri due.
        Oggetto rubrica = crea("rubrica"), ada = crea("Ada"), alan = crea("Alan");
        // La rubrica si riferisce a tutti e due.
        rubrica.riferimenti.addAll(List.of(ada, alan));
        // Due oggetti che si indicano a vicenda, ma che nessuna variabile raggiunge.
        Oggetto a = crea("nodo A"), b = crea("nodo B");
        // A si riferisce a B…
        a.riferimenti.add(b);
        // … e B ad A.
        b.riferimenti.add(a);
        // Le variabili ancora in uso: soltanto rubrica.
        Map<String, Oggetto> variabili = new HashMap<>(Map.of("rubrica", rubrica));
        // Prima raccolta: i due nodi scompaiono, anche se si indicano a vicenda.
        raccogli(variabili.values());
        // La rubrica dimentica Alan.
        rubrica.riferimenti.remove(alan);
        // Seconda raccolta: scompare Alan.
        raccogli(variabili.values());
        // La variabile non esiste più: l’intera struttura diventa irraggiungibile.
        variabili.remove("rubrica");
        // Terza raccolta: non resta nulla.
        raccogli(variabili.values());
    }
}
```
```uscita
Eliminati [nodo A, nodo B], restano [rubrica, Ada, Alan]
Eliminati [Alan], restano [rubrica, Ada]
Eliminati [rubrica, Ada], restano []
```

## Una macchina a pila {#macchina}
Il compilatore di Java produce istruzioni per una macchina come questa, che calcola con una pila.

```esempio
// Una macchina virtuale con otto istruzioni, simile a quella che esegue i programmi Java.
// Esegue il codice che somma i numeri da 1 a 5.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Le istruzioni della macchina.
    enum Codice { METTI, LEGGI, SALVA, SOMMA, SOTTRAI, SALTA_SE_ZERO, SALTA, STAMPA }
    // Un’istruzione è fatta del codice e di un operando, che non sempre serve.
    record Istruzione(Codice codice, int operando) {}

    // Esegue un programma e restituisce il numero di istruzioni eseguite.
    static int esegui(List<Istruzione> programma) {
        // La pila dei valori, le variabili locali, la posizione dell’istruzione da eseguire.
        Deque<Integer> pila = new ArrayDeque<>();
        // Due variabili, che partono da zero.
        int[] variabili = new int[2];
        // Si comincia dalla prima istruzione.
        int posizione = 0, eseguite = 0;
        // Il programma finisce quando non ci sono altre istruzioni.
        while (posizione < programma.size()) {
            // Prende l’istruzione da eseguire.
            Istruzione i = programma.get(posizione);
            // Di norma si passa alla seguente; un salto può cambiare la posizione.
            posizione++;
            // La conta.
            eseguite++;
            // Sceglie che cosa fare secondo il codice.
            switch (i.codice()) {
                // Mette un numero in cima alla pila.
                case METTI -> pila.push(i.operando());
                // Copia una variabile sulla pila, oppure sposta la cima in una variabile.
                case LEGGI -> pila.push(variabili[i.operando()]);
                // pop() toglie il valore in cima.
                case SALVA -> variabili[i.operando()] = pila.pop();
                // Le operazioni tolgono due valori e mettono il risultato.
                case SOMMA -> pila.push(pila.pop() + pila.pop());
                // Per la sottrazione l’ordine conta: in cima c’è il secondo operando.
                case SOTTRAI -> { int b = pila.pop(); pila.push(pila.pop() - b); }
                // Il salto condizionato è ciò che permette cicli e scelte.
                case SALTA_SE_ZERO -> { if (pila.pop() == 0) posizione = i.operando(); }
                // Il salto senza condizioni.
                case SALTA -> posizione = i.operando();
                // Toglie il valore in cima e lo scrive.
                case STAMPA -> System.out.println("Risultato: " + pila.pop());
            }
        }
        // Restituisce il conto.
        return eseguite;
    }

    // Scorciatoia per scrivere un’istruzione.
    static Istruzione i(Codice c, int operando) { return new Istruzione(c, operando); }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La variabile 0 è il contatore, la variabile 1 è la somma.
        List<Istruzione> programma = List.of(
            // 0-1: contatore = 5. La somma vale già zero.
            i(Codice.METTI, 5), i(Codice.SALVA, 0),
            // 2-3: se il contatore è zero va all’istruzione 13, la stampa.
            i(Codice.LEGGI, 0), i(Codice.SALTA_SE_ZERO, 13),
            // 4-7: somma = somma + contatore.
            i(Codice.LEGGI, 1), i(Codice.LEGGI, 0), i(Codice.SOMMA, 0), i(Codice.SALVA, 1),
            // 8-11: contatore = contatore − 1.
            i(Codice.LEGGI, 0), i(Codice.METTI, 1), i(Codice.SOTTRAI, 0), i(Codice.SALVA, 0),
            // 12: torna al controllo.
            i(Codice.SALTA, 2),
            // 13-14: scrive la somma.
            i(Codice.LEGGI, 1), i(Codice.STAMPA, 0));
        // Esegue il programma.
        int eseguite = esegui(programma);
        // Il ciclo ripete le stesse istruzioni: quelle eseguite sono molte di più.
        System.out.println(programma.size() + " istruzioni scritte, " + eseguite + " eseguite");
    }
}
```
```uscita
Risultato: 15
15 istruzioni scritte, 61 eseguite
```

## Una mappa costruita a mano {#mappa}
Ciò che HashMap fa dietro le quinte: scegliere una casella, gestire le collisioni, crescere.

```esempio
// Costruisce una piccola HashMap: hashCode() indica la casella, equals() riconosce la chiave.
// Quando le caselle sono troppo piene la tabella raddoppia e ridistribuisce tutto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Una voce indica la seguente nella stessa casella: insieme formano una lista collegata.
    static class Voce {
        // La chiave non cambia mai.
        final String chiave;
        // Il valore può cambiare.
        int valore;
        // La voce seguente nella stessa casella, oppure null.
        Voce prossima;
        // Il costruttore copia i tre dati nell’oggetto.
        Voce(String chiave, int valore, Voce prossima) { this.chiave = chiave; this.valore = valore; this.prossima = prossima; }
    }

    // La mappa vera e propria.
    static class Mappa {
        // Si comincia con quattro caselle vuote.
        private Voce[] caselle = new Voce[4];
        // Quante voci contiene.
        private int quante = 0;

        // Dal codice hash alla casella: floorMod() dà un resto mai negativo.
        private int casella(String chiave) { return Math.floorMod(chiave.hashCode(), caselle.length); }

        // Aggiunge una chiave o ne cambia il valore.
        void metti(String chiave, int valore) {
            // Se la chiave esiste già ne cambia il valore.
            for (Voce v = caselle[casella(chiave)]; v != null; v = v.prossima)
                // equals() confronta il contenuto dei testi.
                if (v.chiave.equals(chiave)) { v.valore = valore; return; }
            // Oltre tre quarti di riempimento conviene avere più caselle.
            if (quante >= caselle.length * 3 / 4) cresci();
            // La nuova voce va in testa alla lista della sua casella.
            int c = casella(chiave);
            // La voce nuova indica quella che finora era la prima.
            caselle[c] = new Voce(chiave, valore, caselle[c]);
            // Una voce in più.
            quante++;
        }

        // Integer, con la maiuscola, può valere null: qui significa che la chiave non c’è.
        Integer cerca(String chiave) {
            // Percorre la lista della casella giusta.
            for (Voce v = caselle[casella(chiave)]; v != null; v = v.prossima)
                // Trovata.
                if (v.chiave.equals(chiave)) return v.valore;
            // Non trovata.
            return null;
        }

        // Raddoppia le caselle e rimette ogni voce al posto giusto, che ora può essere diverso.
        private void cresci() {
            // Tiene da parte le caselle attuali.
            Voce[] vecchie = caselle;
            // Ne prepara il doppio.
            caselle = new Voce[2 * vecchie.length];
            // Esamina ogni casella vecchia…
            for (Voce prima : vecchie)
                // … e ogni voce della sua lista.
                for (Voce v = prima; v != null; v = v.prossima) {
                    // Calcola la nuova posizione.
                    int c = casella(v.chiave);
                    // La mette in testa alla lista nuova.
                    caselle[c] = new Voce(v.chiave, v.valore, caselle[c]);
                }
            // Racconta la crescita.
            System.out.println("Da " + vecchie.length + " a " + caselle.length + " caselle");
        }

        // Scrive il contenuto di ogni casella non vuota.
        void mostra() {
            // Percorre le caselle.
            for (int c = 0; c < caselle.length; c++) {
                // Salta quelle vuote.
                if (caselle[c] == null) continue;
                // StringBuilder compone un testo un pezzo alla volta.
                StringBuilder riga = new StringBuilder(c + ":");
                // Aggiunge chiave e valore di ogni voce.
                for (Voce v = caselle[c]; v != null; v = v.prossima) riga.append(' ').append(v.chiave).append('=').append(v.valore);
                // Scrive la riga.
                System.out.println(riga);
            }
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea la mappa.
        Mappa abitanti = new Mappa();
        // Abitanti in migliaia, valori arrotondati. La quarta aggiunta fa crescere la tabella.
        abitanti.metti("Milano", 1370);
        // Una seconda voce.
        abitanti.metti("Bergamo", 120);
        // Una terza: le caselle sono piene per tre quarti.
        abitanti.metti("Lodi", 45);
        // Prima di questa la tabella raddoppia.
        abitanti.metti("Pavia", 71);
        // Una quinta.
        abitanti.metti("Como", 84);
        // Una chiave già presente: cambia il valore, non aggiunge una voce.
        abitanti.metti("Como", 83);
        // Mostra dove si trova ogni voce.
        abitanti.mostra();
        // Una chiave presente e una assente.
        System.out.println("Como: " + abitanti.cerca("Como") + ", Roma: " + abitanti.cerca("Roma"));
    }
}
```
```uscita
Da 4 a 8 caselle
0: Lodi=45
2: Milano=1370
3: Bergamo=120
5: Pavia=71
6: Como=83
Como: 83, Roma: null
```

## Chi produce e chi consuma {#produttore}
Due attività con velocità diverse si coordinano attraverso una coda di grandezza limitata.

```esempio
// Un thread produce, un altro consuma. Fra i due c’è una coda di due posti:
// chi produce si ferma quando è piena, chi consuma si ferma quando è vuota.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // La coda condivisa. synchronized fa entrare un thread alla volta nei suoi metodi.
    static class Coda {
        // I valori in attesa, al massimo due.
        private final Deque<Integer> valori = new ArrayDeque<>();

        // Aggiunge un valore, dopo avere aspettato che ci sia posto.
        synchronized void metti(int v) throws InterruptedException {
            // wait() sospende il thread e lascia entrare l’altro. Si controlla in un ciclo, perché al risveglio la situazione può essere cambiata.
            while (valori.size() == 2) {
                // Racconta l’attesa.
                System.out.println("  coda piena: chi produce aspetta");
                // Si sospende finché qualcuno chiama notifyAll().
                wait();
            }
            // Mette il valore in fondo.
            valori.addLast(v);
            // Mostra la coda.
            System.out.println("prodotto " + v + " " + valori);
            // Sveglia chi stava aspettando un valore.
            notifyAll();
        }

        // Toglie un valore, dopo avere aspettato che ci sia.
        synchronized int prendi() throws InterruptedException {
            // Se la coda è vuota aspetta.
            while (valori.isEmpty()) wait();
            // Toglie il valore che aspetta da più tempo.
            int v = valori.removeFirst();
            // Sveglia chi stava aspettando un posto.
            notifyAll();
            // Lo consegna.
            return v;
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws InterruptedException {
        // La coda usata da entrambi.
        Coda coda = new Coda();
        // Chi produce mette in coda sei numeri, senza pause.
        Thread produttore = new Thread(() -> {
            try {
                for (int i = 1; i <= 6; i++) coda.metti(i);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        // Mette in moto il produttore.
        produttore.start();
        // Il programma principale consuma lentamente: 20 millisecondi per ogni numero.
        int somma = 0;
        // Preleva sei valori.
        for (int i = 0; i < 6; i++) {
            // Simula un lavoro che richiede tempo.
            Thread.sleep(20);
            // Aggiunge il valore alla somma.
            somma += coda.prendi();
        }
        // Aspetta che l’altro thread finisca.
        produttore.join();
        // Nessun valore è andato perso: 1+2+3+4+5+6.
        System.out.println("Somma dei valori ricevuti: " + somma);
    }
}
```
```uscita
prodotto 1 [1]
prodotto 2 [1, 2]
  coda piena: chi produce aspetta
prodotto 3 [2, 3]
  coda piena: chi produce aspetta
prodotto 4 [3, 4]
  coda piena: chi produce aspetta
prodotto 5 [4, 5]
  coda piena: chi produce aspetta
prodotto 6 [5, 6]
Somma dei valori ricevuti: 21
```

## Il file di un disco {#disco}
Un disco è una fila di blocchi; una tabella ricorda quali blocchi formano ogni file.

```esempio
// Simula un disco di 12 blocchi con una tabella in cui ogni blocco indica il seguente.
// È l’idea della tabella FAT, usata da molte schede di memoria.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Quanti caratteri entrano in un blocco e i due segni speciali della tabella.
    static final int BLOCCO = 4, LIBERO = -2, ULTIMO = -1;
    // Per ogni blocco del disco il numero del seguente; e il contenuto dei blocchi.
    static final int[] tabella = new int[12];
    // Ciò che è scritto in ogni blocco.
    static final String[] disco = new String[12];
    // La cartella: a ogni nome il primo blocco del file.
    static final Map<String, Integer> cartella = new TreeMap<>();

    // Scrive un file dividendo il testo in blocchi di quattro caratteri.
    static void scrivi(String nome, String testo) {
        // Cerca prima i blocchi necessari: un file scritto a metà sarebbe inutile.
        int servono = (testo.length() + BLOCCO - 1) / BLOCCO;
        // I blocchi liberi scelti per il file.
        List<Integer> trovati = new ArrayList<>();
        // Li cerca dall’inizio, finché non bastano.
        for (int b = 0; b < tabella.length && trovati.size() < servono; b++)
            // Aggiunge ogni blocco libero.
            if (tabella[b] == LIBERO) trovati.add(b);
        // Non c’è posto: il disco resta com’era.
        if (trovati.size() < servono) { System.out.println(nome + ": disco pieno"); return; }
        // Riempie un blocco alla volta.
        for (int i = 0; i < servono; i++) {
            // Il numero del blocco.
            int b = trovati.get(i);
            // Copia una parte del testo; l’ultima può essere più corta.
            disco[b] = testo.substring(i * BLOCCO, Math.min(testo.length(), (i + 1) * BLOCCO));
            // Collega il blocco al seguente, oppure segna la fine.
            tabella[b] = i + 1 < servono ? trovati.get(i + 1) : ULTIMO;
        }
        // Nella cartella basta il primo blocco: gli altri si trovano seguendo la tabella.
        cartella.put(nome, trovati.get(0));
        // Mostra i blocchi usati.
        System.out.println(nome + ": blocchi " + trovati);
    }

    // Rilegge un file seguendo la catena dei blocchi.
    static String leggi(String nome) {
        // Il testo da ricomporre.
        StringBuilder testo = new StringBuilder();
        // Passa da un blocco al seguente fino all’ultimo.
        for (int b = cartella.get(nome); b != ULTIMO; b = tabella[b]) testo.append(disco[b]);
        // Restituisce il testo completo.
        return testo.toString();
    }

    // Cancella un file: segna liberi i blocchi, ma il contenuto resta sul disco finché qualcuno non lo ricopre.
    static void cancella(String nome) {
        // Toglie il nome dalla cartella e ne ricava il primo blocco.
        int b = cartella.remove(nome);
        // Segue la catena.
        while (b != ULTIMO) {
            // Legge il seguente prima di cancellare il collegamento.
            int prossimo = tabella[b];
            // Il blocco torna libero.
            tabella[b] = LIBERO;
            // Passa al seguente.
            b = prossimo;
        }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // All’inizio tutti i blocchi sono liberi.
        Arrays.fill(tabella, LIBERO);
        // Tredici caratteri: servono quattro blocchi.
        scrivi("uno.txt", "Il primo file");
        // Dieci caratteri: tre blocchi.
        scrivi("due.txt", "Il secondo");
        // Libera i blocchi in mezzo al disco.
        cancella("uno.txt");
        // Cancellare non distrugge i dati: per questo un file eliminato a volte si recupera.
        System.out.println("Dopo la cancellazione il blocco 0 contiene ancora: " + disco[0]);
        // Il nuovo file è più lungo: occupa i blocchi liberati e altri più lontani.
        scrivi("tre.txt", "Un file diviso in più parti");
        // La lettura ricompone il file, anche se i blocchi non sono vicini.
        System.out.println("tre.txt contiene: " + leggi("tre.txt"));
        // Il primo blocco di ogni file.
        System.out.println("Cartella: " + cartella);
        // Restano pochi blocchi: questo non entra.
        scrivi("quattro.txt", "Troppo lungo per lo spazio rimasto");
    }
}
```
```uscita
uno.txt: blocchi [0, 1, 2, 3]
due.txt: blocchi [4, 5, 6]
Dopo la cancellazione il blocco 0 contiene ancora: Il p
tre.txt: blocchi [0, 1, 2, 3, 7, 8, 9]
tre.txt contiene: Un file diviso in più parti
Cartella: {due.txt=4, tre.txt=0}
quattro.txt: disco pieno
```
