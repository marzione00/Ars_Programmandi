---
titolo: Calcolatore e codice sicuro
obiettivo: Bit, byte, precisione, dati ricevuti da fuori.
---

## Bit di un numero {#bit}
Gli interi negativi sono in complemento a due; `>>>` riempie con zeri, `>>` ripete il segno.

```esempio
// Mostra come due numeri sono scritti in bit e che cosa succede spostandoli.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // toBinaryString() scrive i 32 bit di un int; i negativi cominciano con 1.
        System.out.println(Integer.toBinaryString(5) + " " + Integer.toBinaryString(-5));
        // >> sposta a destra conservando il segno e divide per 4; >>> riempie di zeri.
        System.out.println((-16 >> 2) + " " + (-16 >>> 28));
        // bitCount() conta i bit accesi di 2026.
        System.out.println(Integer.bitCount(2026));
    }
}
```
```uscita
101 11111111111111111111111111111011
-4 15
8
```

## Maschere {#maschere}
AND isola, OR accende, XOR inverte, AND con il complemento spegne.

```esempio
// Conserva tre permessi in un solo numero, un bit per ciascuno, e li accende o li spegne.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Ogni permesso è una potenza di 2, cioè un bit diverso.
        final int LETTURA = 4, SCRITTURA = 2, ESECUZIONE = 1;
        // | accende due bit.
        int permessi = LETTURA | ESECUZIONE;
        // |= accende anche la scrittura.
        permessi |= SCRITTURA;
        // ~ rovescia i bit e &= li spegne: toglie l’esecuzione.
        permessi &= ~ESECUZIONE;
        // Scrive il numero e controlla se il bit della lettura è acceso.
        System.out.println(permessi + " " + ((permessi & LETTURA) != 0));
    }
}
```
```uscita
6 true
```

## Un float dentro {#float}
Segno, esponente e mantissa si leggono dai 32 bit del numero.

```esempio
// Apre un numero con la virgola e mostra le tre parti con cui è conservato: segno, esponente, mantissa.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // floatToIntBits() dà i 32 bit del numero come se fossero un intero.
        int bit = Float.floatToIntBits(-6.25f);
        // Il primo bit è il segno; gli otto seguenti sono l’esponente, conservato con 127 in più.
        System.out.println("segno " + (bit >>> 31) + ", esponente " + ((bit >>> 23 & 255) - 127));
        // Gli ultimi 23 bit sono le cifre dopo la virgola.
        System.out.println("mantissa " + Integer.toBinaryString(bit & 0x7FFFFF | 0x800000).substring(1));
    }
}
```
```uscita
segno 1, esponente 2
mantissa 10010000000000000000000
```

## Byte di un testo {#byte}
In UTF-8 un carattere occupa da uno a quattro byte; `& 255` legge il byte senza segno.

```esempio
// Mostra quanti byte servono per tre caratteri nella codifica UTF-8.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;
// Rende disponibili le codifiche dei testi.
import java.nio.charset.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prende un carattere alla volta.
        for (String s : List.of("A", "è", "€")) {
            // Prepara il testo del risultato.
            StringBuilder esadecimale = new StringBuilder();
            // getBytes() dà i byte; toHexString() li scrive in base 16; & 255 li fa leggere senza segno.
            for (byte b : s.getBytes(StandardCharsets.UTF_8)) esadecimale.append(Integer.toHexString(b & 255)).append(" ");
            // Scrive il carattere e i suoi byte: uno, due e tre.
            System.out.println(s + " " + esadecimale);
        }
    }
}
```
```uscita
A 41 
è c3 a8 
€ e2 82 ac 
```

## Un sommatore di porte logiche {#sommatore}
XOR dà la cifra, AND e OR il riporto.

```esempio
// Somma due numeri come fanno i circuiti: un bit alla volta, con il riporto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i due numeri.
    static int somma(int a, int b) {
        // All’inizio il riporto è 0 e il risultato è vuoto.
        int riporto = 0, risultato = 0;
        // Lavora dal bit meno importante al più importante.
        for (int k = 0; k < 16; k++) {
            // Prende il bit k di ciascun numero.
            int x = a >> k & 1, y = b >> k & 1;
            // Il bit della somma è acceso se fra i due bit e il riporto ce n’è un numero dispari.
            risultato |= (x ^ y ^ riporto) << k;
            // C’è riporto se almeno due sono accesi.
            riporto = x & y | riporto & (x ^ y);
        }
        // Restituisce la somma.
        return risultato;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prova due somme.
        System.out.println(somma(77, 55) + " " + somma(1234, 4321));
    }
}
```
```uscita
132 5555
```

## Controllare ciò che arriva {#validare}
Si descrive la forma ammessa e si rifiuta tutto il resto.

```esempio
// Accetta un nome utente soltanto se ha la forma prevista.

// Rende disponibili le raccolte: elenchi, mappe, insiemi.
import java.util.*;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Deve cominciare con una lettera minuscola e avere da 3 a 16 caratteri fra lettere, cifre e trattino basso.
    static boolean valido(String nome) { return nome.matches("[a-z][a-z0-9_]{2,15}"); }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prova tre nomi: il secondo è troppo corto, il terzo contiene un comando per un database.
        for (String nome : List.of("ada_1815", "x", "ada'; --")) System.out.println("«" + nome + "» " + (valido(nome) ? "accettato" : "rifiutato"));
    }
}
```
```uscita
«ada_1815» accettato
«x» rifiutato
«ada'; --» rifiutato
```

## Una copia per difendersi {#copia-difensiva}
Restituendo l’array interno si permette a chiunque di modificarlo. Una copia protegge l’oggetto.

```esempio
// Mostra che cosa succede quando un oggetto consegna i propri dati invece di una copia.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un registro di voti.
    static class Registro {
        // I voti sono privati.
        private final int[] voti = {28, 30};
        // Questo metodo consegna proprio il suo array.
        int[] esposto() { return voti; }
        // Questo ne consegna una copia.
        int[] protetto() { return voti.clone(); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea un registro.
        Registro r = new Registro();
        // Modifica la copia: il registro non cambia.
        r.protetto()[0] = 0;
        // Il primo voto è ancora 28.
        System.out.print(r.esposto()[0] + " ");
        // Modifica l’array consegnato: è quello vero.
        r.esposto()[0] = 0;
        // Il primo voto è diventato 0.
        System.out.println(r.esposto()[0]);
    }
}
```
```uscita
28 0
```

## Confronto a tempo costante {#tempo-costante}
Si esaminano sempre tutti i byte: il tempo non rivela quanti erano giusti.

```esempio
// Confronta due codici segreti impiegando sempre lo stesso tempo, così la durata non rivela dove differiscono.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve i byte dei due codici.
    static boolean uguali(byte[] a, byte[] b) {
        // Lunghezze diverse: non sono uguali.
        if (a.length != b.length) return false;
        // Raccoglierà tutte le differenze.
        int differenze = 0;
        // Percorre tutto, anche dopo una differenza: ^ dà zero se i byte sono uguali, |= accumula.
        for (int i = 0; i < a.length; i++) differenze |= a[i] ^ b[i];
        // Sono uguali se non se n’è raccolta nessuna.
        return differenze == 0;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Due confronti: codici uguali e codici diversi nell’ultimo carattere.
        System.out.println(uguali("a1b2c3".getBytes(), "a1b2c3".getBytes()) + " " + uguali("a1b2c3".getBytes(), "a1b2c4".getBytes()));
    }
}
```
```uscita
true false
```

## Oggetti immutabili {#immutabili}
Senza metodi che modificano, un oggetto si può condividere senza rischi: ogni cambiamento produce un oggetto nuovo.

```esempio
// Crea un prezzo che dopo la nascita non cambia e che non può essere negativo.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Un record contiene dati che non si possono modificare.
    record Prezzo(int centesimi) {
        // Il controllo eseguito alla nascita.
        Prezzo {
            // Un prezzo negativo viene rifiutato con un errore.
            if (centesimi < 0) throw new IllegalArgumentException("prezzo negativo");
        }
        // Lo sconto dà un prezzo nuovo e lascia intatto quello di partenza.
        Prezzo scontato(int percento) { return new Prezzo(centesimi * (100 - percento) / 100); }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Venti euro, in centesimi.
        Prezzo pieno = new Prezzo(2000);
        // Scrive il prezzo scontato e quello pieno, che non è cambiato.
        System.out.println(pieno.scontato(15) + " " + pieno);
        try {
            // Prova a crearne uno negativo.
            new Prezzo(-1);
        // Raccoglie l’errore.
        } catch (IllegalArgumentException errore) {
            // Scrive il messaggio.
            System.out.println(errore.getMessage());
        }
    }
}
```
```uscita
Prezzo[centesimi=1700] Prezzo[centesimi=2000]
prezzo negativo
```

## Un processore in miniatura {#processore}
Il ciclo prendi, riconosci, esegui su un programma di tre istruzioni.

```esempio
// Simula un processore in miniatura che calcola il fattoriale di 5 con tre tipi di istruzioni.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il programma: ogni istruzione ha un nome e un valore.
        String[][] programma = {{"moltiplica", "0"}, {"sottrai", "1"}, {"salta_se", "0"}};
        // I registri a e n, e il conto dei passi.
        int a = 1, n = 5, passi = 0;
        // pc indica la prossima istruzione.
        for (int pc = 0; pc < programma.length; passi++) {
            // Preleva l’istruzione e avanza.
            String[] istruzione = programma[pc++];
            // Trasforma il suo valore in numero.
            int valore = Integer.parseInt(istruzione[1]);
            // Sceglie che cosa fare secondo il nome.
            switch (istruzione[0]) {
                // Moltiplica a per n.
                case "moltiplica" -> a *= n;
                // Toglie il valore da n.
                case "sottrai" -> n -= valore;
                // Se n non è zero cambia pc: torna all’istruzione indicata.
                case "salta_se" -> { if (n != 0) pc = valore; }
                // Un nome sconosciuto è un errore.
                default -> throw new IllegalStateException();
            }
        }
        // Scrive il risultato e quanti passi sono serviti.
        System.out.println(a + " in " + passi + " passi");
    }
}
```
```uscita
120 in 15 passi
```
