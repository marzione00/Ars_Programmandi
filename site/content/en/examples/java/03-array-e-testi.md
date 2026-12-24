---
titolo: Arrays and texts
obiettivo: Sequences of fixed size, strings and their transformations.
---

## Maximum and position {#maximum-and-position}
The length of an array does not change; the indices go from 0 to `length - 1`.

```esempio
// Finds the largest size and its position.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // An array of integers: a row of values of the same type, with positions counted from 0.
        int[] sizes = {18, 25, 21, 30, 27};
        // Assumes that the largest is the first.
        int position = 0;
        // Goes through the others; length says how many there are.
        for (int i = 1; i < sizes.length; i++)
            // If it finds a larger one remembers its position.
            if (sizes[i] > sizes[position]) position = i;
        // Writes the value and the position.
        System.out.println(sizes[position] + " in position " + position);
    }
}
```
```uscita
30 in position 3
```

## Copy or reference {#copy-or-reference}
Assigning an array copies the reference; `clone` creates a second array.

```esempio
// Shows the difference between giving an array a second name and making a copy of it.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates an array and calls it a.
        int[] a = {1, 2, 3};
        // b refers to the same array: no copy.
        int[] b = a;
        // clone() creates a new array with the same values.
        int[] c = a.clone();
        // Changes the first element by going through a.
        a[0] = 99;
        // The change can be seen from b too; the copy has stayed as it was.
        System.out.println(Arrays.toString(b) + " " + Arrays.toString(c));
    }
}
```
```uscita
[99, 2, 3] [1, 2, 3]
```

## Transposed table {#transposed-table}
An array of arrays: row `r` and column `c` are swapped.

```esempio
// Swaps the rows and columns of a table of numbers.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The initial table: two rows, three columns.
        int[][] m = {{1, 2, 3}, {4, 5, 6}};
        // Prepares the new one: three rows, two columns, full of zeros.
        int[][] t = new int[3][2];
        // Goes through the rows of the first one.
        for (int r = 0; r < 2; r++)
            // Copies every element swapping row and column.
            for (int c = 0; c < 3; c++) t[c][r] = m[r][c];
        // Writes the new table.
        System.out.println(Arrays.deepToString(t));
    }
}
```
```uscita
[[1, 4], [2, 5], [3, 6]]
```

## Sorting {#sorting}
`Arrays.sort` sorts in place; with objects a criterion can be given.

```esempio
// Puts some numbers in order and then some names by their length.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The numbers in no particular order.
        int[] numbers = {5, 2, 8, 1};
        // sort() sorts them from the smallest.
        Arrays.sort(numbers);
        // toString() turns the array into a text to write.
        System.out.println(Arrays.toString(numbers));
        // Three names.
        String[] names = {"Grace", "Ada", "Edsger"};
        // With a criterion of our own: String::length uses the length of the name.
        Arrays.sort(names, Comparator.comparing(String::length));
        // Writes them, from the shortest to the longest.
        System.out.println(Arrays.toString(names));
    }
}
```
```uscita
[1, 2, 5, 8]
[Ada, Grace, Edsger]
```

## Comparing texts {#comparing-texts}
`==` asks whether it is the same object, `equals` whether the content is equal.

```esempio
// Shows why two texts are compared with equals and not with ==.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A text.
        String a = "hello";
        // Another object with the same content.
        String b = new String("hello");
        // == asks whether they are the same object: false. equals asks whether the content is equal: true.
        System.out.println((a == b) + " " + a.equals(b));
        // compareTo() gives a negative number when the first text comes first in alphabetical order.
        System.out.println("Ada".compareTo("Alan") < 0);
    }
}
```
```uscita
false true
true
```

## Building a long text {#building-a-long-text}
A `String` never changes: in loops use `StringBuilder`, which avoids copying everything at every addition.

```esempio
// Builds a text piece by piece without creating a new text every time.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // StringBuilder is a text that can be made longer.
        StringBuilder text = new StringBuilder();
        // Adds the numbers from 1 to 10, with a dash after each except the last.
        for (int i = 1; i <= 10; i++) text.append(i).append(i < 10 ? "-" : "");
        // Writes the result.
        System.out.println(text);
        // reverse() reverses a word.
        System.out.println(new StringBuilder("lesson").reverse());
    }
}
```
```uscita
1-2-3-4-5-6-7-8-9-10
nossel
```

## Splitting a line {#splitting-a-line}
`split` receives a pattern; `trim` removes the spaces around.

```esempio
// Reads a line with a name and two grades separated by semicolons and computes their average.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The line to divide: it also contains some extra spaces.
        String row = "Ada; 28 ; 30";
        // The sum of the grades.
        int total = 0;
        // split() divides the text where it finds the semicolon.
        String[] fields = row.split(";");
        // From the second piece on: trim() removes the spaces, parseInt() turns the text into a number.
        for (int i = 1; i < fields.length; i++) total += Integer.parseInt(fields[i].trim());
        // Writes the name and the average; dividing by 2.0 keeps the decimals.
        System.out.println(fields[0] + " " + total / 2.0);
    }
}
```
```uscita
Ada 29.0
```

## Palindrome {#palindrome}
The characters that are not letters are removed, then the text is compared with its reverse.

```esempio
// Checks whether a sentence reads the same backwards, ignoring spaces and capitals.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The sentence to check.
        String sentence = "Never odd or even";
        // Writes it in lowercase and removes everything that is not a letter.
        String letters = sentence.toLowerCase().replaceAll("[^a-z]", "");
        // Compares the letters with the same letters reversed.
        System.out.println(letters.contentEquals(new StringBuilder(letters).reverse()));
    }
}
```
```uscita
true
```

## Counting the letters {#counting-the-letters}
An array of 26 counters: the distance from `'a'` is the position.

```esempio
// Counts how many times every letter of a word appears.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Twenty-six counters, one per letter, all at zero.
        int[] count = new int[26];
        // Takes one letter at a time; c - 'a' is 0 for a, 1 for b, and gives the counter to increase.
        for (char c : "mississippi".toCharArray()) count[c - 'a']++;
        // Goes through all the counters.
        for (int i = 0; i < 26; i++)
            // Writes only the letters found, with their number.
            if (count[i] > 0) System.out.print((char) ('a' + i) + "" + count[i] + " ");
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
i4 m1 p2 s4 
```

## Formatting a table {#formatting-a-table}
The minus sign aligns to the left; the number gives the width.

```esempio
// Writes a price list in aligned columns.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The names of the articles.
        String[] names = {"Pencil", "Notebook", "Backpack"};
        // The prices, in the same order.
        double[] prices = {0.8, 2.35, 39.9};
        // %-10s writes the name on ten places to the left, %7.2f the price on seven places with two decimals.
        for (int i = 0; i < 3; i++) System.out.println(String.format(Locale.ROOT, "%-10s%7.2f", names[i], prices[i]));
    }
}
```
```uscita
Pencil       0.80
Notebook     2.35
Backpack    39.90
```
