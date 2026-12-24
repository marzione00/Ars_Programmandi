---
titolo: Collections and exceptions
obiettivo: Associating values with keys and handling errors.
---
A map associates a value with every key. `TreeMap` keeps the keys in order, `HashMap` is faster and guarantees no order.

```esempio
// Counts how many times every word of a sentence appears.

// Makes Map available, which associates keys and values.
import java.util.Map;
// Makes TreeMap available, which keeps the keys in order.
import java.util.TreeMap;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number corresponds to every word.
        Map<String, Integer> counts = new TreeMap<>();
        // split(" ") splits the sentence at the spaces.
        for (String word : "the cat and the mouse".split(" ")) {
            // Reads the current count, or 0, and adds 1.
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }
        // Every entry of the map is a pair.
        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            // The key and its value.
            System.out.println(entry.getKey() + ": " + entry.getValue());
        }
        // For a key that is missing get() gives null.
        System.out.println(counts.containsKey("dog") + " " + counts.get("dog"));
    }
}
```
```uscita
and: 1
cat: 1
mouse: 1
the: 2
false null
```

`Set` instead contains distinct values: `TreeSet` in order, `HashSet` without order.

## Handling an error

An exception interrupts the method and goes up to the first suitable `catch`. If nobody catches it the program ends, and the message lists the methods it went through with the line number.

```esempio
// Converts some texts into numbers and goes on even when one is not a number.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Examines the texts one at a time.
        for (String text : new String[] {"12", "twenty-two", "30"}) {
            try {
                // Tries to convert: with “twenty-two” Java reports an error.
                int n = Integer.parseInt(text);
                // Runs only if the conversion succeeded.
                System.out.println(n * 2);
            // catch catches the error, so the program does not stop.
            } catch (NumberFormatException e) {
                // Says which text was skipped.
                System.out.println(text + " is not a number and is skipped");
            }
        }
    }
}
```
```uscita
24
twenty-two is not a number and is skipped
60
```

## Reporting an error

```esempio errore="IllegalArgumentException: the root requires a non-negative number"
// An error that nobody catches interrupts the program.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The method receives a number.
    static double root(double x) {
        // throw reports an error if the value is not acceptable.
        if (x < 0) throw new IllegalArgumentException("the root requires a non-negative number");
        // Otherwise computes the root.
        return Math.sqrt(x);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // An acceptable value.
        System.out.println(root(9));
        // A refused value: without try and catch the program ends here.
        System.out.println(root(-1));
    }
}
```

The exceptions that derive from `RuntimeException`, such as this one, usually point to a programming error. The others, for example `IOException`, concern outside circumstances, and the compiler requires them to be handled with `try` or declared with `throws`.

## Reading a file

The form `try (…)` closes the file at the end of the block, even in case of error.

```file nome=temperatures.txt
Milan 4.5
Rome 11.2
Palermo 15.8
```

```esempio
// Reads a file of temperatures and computes their average.

// Makes File available, which refers to a file by name.
import java.io.File;
// Makes the type of the file errors available.
import java.io.IOException;
// Makes Scanner available, which reads from the keyboard.
import java.util.Scanner;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws IOException {
        // The sum starts from zero.
        double total = 0;
        // The count of the rows.
        int rows = 0;
        // What is opened between these parentheses is closed by itself at the end.
        try (Scanner reader = new Scanner(new File("temperatures.txt"))) {
            // Goes on as long as there is something to read.
            while (reader.hasNext()) {
                // Reads the name of the city.
                String city = reader.next();
                // Reads the temperature and adds it.
                total += reader.nextDouble();
                // Counts the row.
                rows++;
            }
        }
        // %d is an integer, %.2f a number with two decimals.
        System.out.printf("%d cities, average %.2f%n", rows, total / rows);
    }
}
```
```uscita
3 cities, average 10.50
```

## Processing a sequence

A `Stream` describes a chain of operations on the elements of a collection.

```esempio
// Processes a list with a stream: a chain of operations in place of a loop.

// Makes List available, the list.
import java.util.List;
// Makes the tools that gather the results available.
import java.util.stream.Collectors;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The initial numbers.
        List<Integer> numbers = List.of(3, 8, 5, 12, 7);
        // stream() makes the elements flow one after the other.
        List<Integer> squares = numbers.stream()
            // filter() lets the odd ones through.
            .filter(n -> n % 2 == 1)
            // map() turns every number into its square.
            .map(n -> n * n)
            // collect() gathers the results in a new list.
            .collect(Collectors.toList());
        // Writes the squares.
        System.out.println(squares);
        // mapToInt() prepares integers, sum() adds them.
        System.out.println(numbers.stream().mapToInt(n -> n).sum());
    }
}
```
```uscita
[9, 25, 49]
35
```

## Esercizio: Word count {#parole}
Read a line and count how many times each word appears, without distinguishing between uppercase and lowercase. Print the words in alphabetical order, one per line, in the format `word: count`.

```inizio
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String sentence = new Scanner(System.in).nextLine();

    }
}
```
```soluzione
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String sentence = new Scanner(System.in).nextLine();
        Map<String, Integer> counts = new TreeMap<>();
        for (String word : sentence.toLowerCase().split(" ")) {
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }
        for (String word : counts.keySet()) {
            System.out.println(word + ": " + counts.get(word));
        }
    }
}
```
```sbagliata
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String sentence = new Scanner(System.in).nextLine();
        Map<String, Integer> counts = new TreeMap<>();
        for (String word : sentence.split(" ")) {
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }
        for (String word : counts.keySet()) {
            System.out.println(word + ": " + counts.get(word));
        }
    }
}
```
```prova ingresso="the cat and the mouse\n"
and: 1
cat: 1
mouse: 1
the: 2
```
```prova nome="Uppercase and lowercase refer to the same word." ingresso="One king one day one Kingdom\n"
day: 1
king: 1
kingdom: 1
one: 3
```
```suggerimento
`getOrDefault(word, 0)` returns the current count, or 0 if the word is not in the map yet.
```

## Esercizio: Sum of the numbers only {#somma_valida}
Write the method `static int total(String text)`, which receives a text with elements separated by spaces and returns the sum of those that are integers, ignoring the others. For `"12 three 5"` the result is 17.

```inizio
public class Main {
    static int total(String text) {
        int grandTotal = 0;
        for (String part : text.split(" ")) {
            grandTotal += Integer.parseInt(part);
        }
        return grandTotal;
    }

    public static void main(String[] args) {
        System.out.println(total("12 three 5"));
    }
}
```
```soluzione
public class Main {
    static int total(String text) {
        int grandTotal = 0;
        for (String part : text.split(" ")) {
            try {
                grandTotal += Integer.parseInt(part);
            } catch (NumberFormatException e) {
                // the element is not a number: go to the next one
            }
        }
        return grandTotal;
    }

    public static void main(String[] args) {
        System.out.println(total("12 three 5"));
    }
}
```
```sbagliata
public class Main {
    static int total(String text) {
        int grandTotal = 0;
        try {
            for (String part : text.split(" ")) {
                grandTotal += Integer.parseInt(part);
            }
        } catch (NumberFormatException e) {
            return grandTotal;
        }
        return grandTotal;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="12 three 5" uscita="17"
public class Check {
    public static void main(String[] args) { System.out.println(Main.total("12 three 5")); }
}
```
```verifica nome="No valid number" uscita="0"
public class Check {
    public static void main(String[] args) { System.out.println(Main.total("one 2.5 x")); }
}
```
```verifica nome="Negative numbers too: -5 x 3 -10" uscita="-12"
public class Check {
    public static void main(String[] args) { System.out.println(Main.total("-5 x 3 -10")); }
}
```
```suggerimento
The `try` block goes inside the loop: in this way an element that is not valid does not interrupt the others.
```
