---
titolo: Lambdas and streams
obiettivo: Functions as values and processing of sequences.
---

## Filtering and transforming {#filtering-and-transforming}
The steps are read in the order in which they happen.

```esempio
// Keeps the prices above 5 euros and halves them, describing the steps one after the other.

// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A stream is a sequence of values that goes through several steps.
        List<Double> discounted = Stream.of(12.0, 7.5, 30.0, 4.2)
            // filter() keeps those for which the condition is true; p -> p > 5 is a short function that receives p.
            .filter(p -> p > 5)
            // map() transforms every value: here it halves it.
            .map(p -> p * 0.5)
            // collect() gathers the result in a list.
            .collect(Collectors.toList());
        // Writes it.
        System.out.println(discounted);
    }
}
```
```uscita
[6.0, 3.75, 15.0]
```

## Sums and statistics {#sums-and-statistics}
A stream of integers can compute total, average and extremes.

```esempio
// Adds the numbers from 1 to 100 and summarizes some measurements.

// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // rangeClosed() produces the numbers from 1 to 100, ends included; sum() adds them.
        System.out.println(IntStream.rangeClosed(1, 100).sum());
        // summaryStatistics() gives all at once how many there are, sum, minimum, average and maximum.
        System.out.println(IntStream.of(18, 25, 21, 30).summaryStatistics());
    }
}
```
```uscita
5050
IntSummaryStatistics{count=4, sum=94, min=18, max=30, avg=23.5}
```

## Functions in a map {#functions-in-a-map}
A lambda is a value: it is kept and applied later.

```esempio
// A small calculator: every sign is linked to the function that performs the calculation.

// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes the types that contain a function available.
import java.util.function.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // IntBinaryOperator is the type of a function that receives two integers and gives one.
        Map<String, IntBinaryOperator> operations = new TreeMap<>();
        // Links the sum to the sign +.
        operations.put("+", (a, b) -> a + b);
        // Subtraction to the sign -.
        operations.put("-", (a, b) -> a - b);
        // Multiplication to the sign *.
        operations.put("*", (a, b) -> a * b);
        // forEach() goes through the entries; applyAsInt() calls the function with 8 and 3.
        operations.forEach((sign, f) -> System.out.println("8 " + sign + " 3 = " + f.applyAsInt(8, 3)));
    }
}
```
```uscita
8 * 3 = 24
8 + 3 = 11
8 - 3 = 5
```

## Grouping {#grouping}
`groupingBy` divides the elements by a key.

```esempio
// Groups some words by their length.

// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The words to group enter the stream.
        Map<Integer, List<String>> byLength = Stream.of("sun", "moon", "star", "oar", "lane")
            // groupingBy() divides them by length, in a sorted map that contains lists.
            .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
        // Writes the groups.
        System.out.println(byLength);
    }
}
```
```uscita
{3=[sun, oar], 4=[moon, star, lane]}
```

## Composing functions {#composing-functions}
`andThen` applies the second function to the result of the first.

```esempio
// Joins two functions and shows that the order matters.

// Makes the types that contain a function available.
import java.util.function.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A function that doubles.
        Function<Integer, Integer> doubleValue = n -> n * 2;
        // A function that adds 1.
        Function<Integer, Integer> plusOne = n -> n + 1;
        // andThen runs the first and then the second: 5 → 10 → 11. compose does the opposite: 5 → 6 → 12.
        System.out.println(doubleValue.andThen(plusOne).apply(5) + " " + doubleValue.compose(plusOne).apply(5));
    }
}
```
```uscita
11 12
```

## A result that may be missing {#a-result-that-may-be-missing}
`Optional` forces us to say what to do when there is no answer.

```esempio
// Looks for a name that begins with certain letters; the answer may be missing.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Optional contains a value or nothing.
    static Optional<String> search(List<String> names, String start) {
        // Keeps the names that begin this way and takes the first one.
        return names.stream().filter(n -> n.startsWith(start)).findFirst();
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The names to search.
        List<String> names = List.of("Ada", "Alan", "Grace");
        // orElse() gives the given text when the answer is empty.
        System.out.println(search(names, "Al").orElse("nobody") + " " + search(names, "Z").orElse("nobody"));
    }
}
```
```uscita
Alan nobody
```

## Reducing to a single value {#reducing-to-a-single-value}
`reduce` combines the elements two at a time; `joining` joins them in a text.

```esempio
// Combines a sequence of values into a single value.

// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // reduce() starts from 1 and multiplies along the way: it is the factorial of 6.
        System.out.println(IntStream.rangeClosed(1, 6).reduce(1, (a, b) -> a * b));
        // joining() joins the texts with a comma, between square brackets.
        System.out.println(Stream.of("a", "b", "c").collect(Collectors.joining(", ", "[", "]")));
    }
}
```
```uscita
720
[a, b, c]
```

## A sequence without end {#a-sequence-without-end}
`iterate` generates the values one from the other; `limit` sets how many to take.

```esempio
// Takes the first eleven values of a sequence that would never end.

// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // iterate() starts from 1 and doubles without end; limit(11) stops at the eleventh; map() turns them into text; joining() joins them.
        System.out.println(Stream.iterate(1, n -> n * 2).limit(11).map(String::valueOf).collect(Collectors.joining(" ")));
    }
}
```
```uscita
1 2 4 8 16 32 64 128 256 512 1024
```
