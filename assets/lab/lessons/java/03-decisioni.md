---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi e confrontare numeri e testi.
---
`if` esegue un blocco soltanto se la condizione è vera; `else if` ed `else` indicano gli altri casi. Le condizioni vengono esaminate dall’alto e la prima vera esclude tutte le successive.

```esempio
// Descrive una temperatura con una parola, scegliendo fra quattro casi.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La temperatura da descrivere.
        double temperatura = 12;
        // La condizione sta fra parentesi tonde: il primo caso è sotto zero.
        if (temperatura < 0) {
            // Si scrive soltanto se il primo caso è vero.
            System.out.println("gelo");
        // «Altrimenti, se»: si controlla quando il primo è falso.
        } else if (temperatura < 15) {
            // Il secondo caso.
            System.out.println("freddo");
        // Il terzo controllo.
        } else if (temperatura < 25) {
            // Il terzo caso.
            System.out.println("mite");
        } else {
            // Nessuna delle condizioni era vera.
            System.out.println("caldo");
        }
    }
}
```
```uscita
freddo
```

I confronti sono `==`, `!=`, `<`, `<=`, `>`, `>=`. Le condizioni si combinano con `&&` (entrambe vere), `||` (almeno una vera) e `!` (contrario).

## Confrontare testi

Una variabile di tipo `String` contiene il riferimento a un oggetto. L’operatore `==` stabilisce se due variabili indicano lo stesso oggetto, il metodo `equals` se due testi hanno lo stesso contenuto.

```esempio
// Confronta un testo letto dalla tastiera nel modo sbagliato e in quello giusto.

// Rende disponibile Scanner, che legge dalla tastiera.
import java.util.Scanner;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Prepara la lettura dalla tastiera.
        Scanner tastiera = new Scanner(System.in);
        // Legge la risposta.
        String risposta = tastiera.nextLine();
        // == chiede se sono lo stesso oggetto: dà false anche quando le lettere sono uguali.
        System.out.println(risposta == "si");
        // equals() confronta le lettere: è il modo giusto.
        System.out.println(risposta.equals("si"));
        // Questo confronto ignora la differenza fra maiuscole e minuscole.
        System.out.println("SI".equalsIgnoreCase(risposta));
    }
}
```
```ingresso
si
```
```uscita
false
true
true
```

Per i testi si usa quindi sempre `equals`.

## Scegliere fra valori precisi

`switch` associa un risultato a ciascun valore. Nella forma con la freccia ogni caso è indipendente dagli altri.

```esempio
// Trova quanti giorni ha un mese con una switch che restituisce un valore.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il numero del mese: aprile.
        int mese = 4;
        // Il valore scelto finisce nella variabile giorni.
        int giorni = switch (mese) {
            // Febbraio, in un anno non bisestile.
            case 2 -> 28;
            // Un caso può elencare più valori.
            case 4, 6, 9, 11 -> 30;
            // default vale per tutti gli altri mesi.
            default -> 31;
        };
        // Scrive 30.
        System.out.println(giorni);
    }
}
```
```uscita
30
```

## Esercizio: Anno bisestile {#bisestile}
Leggi un anno e stampa `bisestile` oppure `comune`. Un anno è bisestile se è divisibile per 4; gli anni divisibili per 100 lo sono soltanto se divisibili anche per 400.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int anno = tastiera.nextInt();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int anno = tastiera.nextInt();
        if (anno % 400 == 0 || (anno % 4 == 0 && anno % 100 != 0)) {
            System.out.println("bisestile");
        } else {
            System.out.println("comune");
        }
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        int anno = tastiera.nextInt();
        System.out.println(anno % 4 == 0 ? "bisestile" : "comune");
    }
}
```
```prova ingresso="2024\n"
bisestile
```
```prova ingresso="2023\n"
comune
```
```prova nome="Un anno divisibile per 100 e non per 400." ingresso="1900\n"
comune
```
```prova nome="Un anno divisibile per 400." ingresso="2000\n"
bisestile
```
```suggerimento
`anno % 4 == 0` è vero quando l’anno è divisibile per 4.
```
```suggerimento
Unisci le condizioni con `&&` e `||`, e usa le parentesi per rendere evidente l’ordine.
```

## Esercizio: Accesso {#accesso}
Leggi due righe, un nome e una parola d’ordine. Stampa `benvenuta` se il nome è `ada` e la parola d’ordine è `1815`, `parola errata` se il nome è giusto ma la parola no, `utente sconosciuto` negli altri casi.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        String nome = tastiera.nextLine();
        String parola = tastiera.nextLine();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        String nome = tastiera.nextLine();
        String parola = tastiera.nextLine();
        if (!nome.equals("ada")) {
            System.out.println("utente sconosciuto");
        } else if (parola.equals("1815")) {
            System.out.println("benvenuta");
        } else {
            System.out.println("parola errata");
        }
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner tastiera = new Scanner(System.in);
        String nome = tastiera.nextLine();
        String parola = tastiera.nextLine();
        if (nome == "ada" && parola == "1815") {
            System.out.println("benvenuta");
        } else if (nome == "ada") {
            System.out.println("parola errata");
        } else {
            System.out.println("utente sconosciuto");
        }
    }
}
```
```prova ingresso="ada\n1815\n"
benvenuta
```
```prova nome="Il nome è giusto, la parola no." ingresso="ada\n1234\n"
parola errata
```
```prova nome="Un altro nome con la parola giusta." ingresso="alan\n1815\n"
utente sconosciuto
```
```prova nome="Un altro nome con una parola errata." ingresso="alan\n1234\n"
utente sconosciuto
```
```suggerimento
I testi si confrontano con `equals`, per esempio `nome.equals("ada")`.
```
