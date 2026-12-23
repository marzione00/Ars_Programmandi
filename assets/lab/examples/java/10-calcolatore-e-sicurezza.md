---
titolo: Calcolatore e codice sicuro
obiettivo: Bit, byte, precisione, dati ricevuti da fuori.
---

## Bit di un numero {#bit}
Gli interi negativi sono in complemento a due; `>>>` riempie con zeri, `>>` ripete il segno.

```esempio
public class Main {
    public static void main(String[] args) {
        System.out.println(Integer.toBinaryString(5) + " " + Integer.toBinaryString(-5));
        System.out.println((-16 >> 2) + " " + (-16 >>> 28));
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
public class Main {
    public static void main(String[] args) {
        final int LETTURA = 4, SCRITTURA = 2, ESECUZIONE = 1;
        int permessi = LETTURA | ESECUZIONE;
        permessi |= SCRITTURA;
        permessi &= ~ESECUZIONE;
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
public class Main {
    public static void main(String[] args) {
        int bit = Float.floatToIntBits(-6.25f);
        System.out.println("segno " + (bit >>> 31) + ", esponente " + ((bit >>> 23 & 255) - 127));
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
import java.util.*;
import java.nio.charset.*;

public class Main {
    public static void main(String[] args) {
        for (String s : List.of("A", "è", "€")) {
            StringBuilder esadecimale = new StringBuilder();
            for (byte b : s.getBytes(StandardCharsets.UTF_8)) esadecimale.append(Integer.toHexString(b & 255)).append(" ");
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
public class Main {
    static int somma(int a, int b) {
        int riporto = 0, risultato = 0;
        for (int k = 0; k < 16; k++) {
            int x = a >> k & 1, y = b >> k & 1;
            risultato |= (x ^ y ^ riporto) << k;
            riporto = x & y | riporto & (x ^ y);
        }
        return risultato;
    }

    public static void main(String[] args) {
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
import java.util.*;

public class Main {
    static boolean valido(String nome) { return nome.matches("[a-z][a-z0-9_]{2,15}"); }

    public static void main(String[] args) {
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
public class Main {
    static class Registro {
        private final int[] voti = {28, 30};
        int[] esposto() { return voti; }
        int[] protetto() { return voti.clone(); }
    }

    public static void main(String[] args) {
        Registro r = new Registro();
        r.protetto()[0] = 0;
        System.out.print(r.esposto()[0] + " ");
        r.esposto()[0] = 0;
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
public class Main {
    static boolean uguali(byte[] a, byte[] b) {
        if (a.length != b.length) return false;
        int differenze = 0;
        for (int i = 0; i < a.length; i++) differenze |= a[i] ^ b[i];
        return differenze == 0;
    }

    public static void main(String[] args) {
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
public class Main {
    record Prezzo(int centesimi) {
        Prezzo {
            if (centesimi < 0) throw new IllegalArgumentException("prezzo negativo");
        }
        Prezzo scontato(int percento) { return new Prezzo(centesimi * (100 - percento) / 100); }
    }

    public static void main(String[] args) {
        Prezzo pieno = new Prezzo(2000);
        System.out.println(pieno.scontato(15) + " " + pieno);
        try {
            new Prezzo(-1);
        } catch (IllegalArgumentException errore) {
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
public class Main {
    public static void main(String[] args) {
        String[][] programma = {{"moltiplica", "0"}, {"sottrai", "1"}, {"salta_se", "0"}};
        int a = 1, n = 5, passi = 0;
        for (int pc = 0; pc < programma.length; passi++) {
            String[] istruzione = programma[pc++];
            int valore = Integer.parseInt(istruzione[1]);
            switch (istruzione[0]) {
                case "moltiplica" -> a *= n;
                case "sottrai" -> n -= valore;
                case "salta_se" -> { if (n != 0) pc = valore; }
                default -> throw new IllegalStateException();
            }
        }
        System.out.println(a + " in " + passi + " passi");
    }
}
```
```uscita
120 in 15 passi
```
