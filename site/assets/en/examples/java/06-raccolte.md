---
titolo: Collections
obiettivo: Lists, maps, sets and queues of the library.
---

## A list that grows {#a-list-that-grows}
`ArrayList` gets longer when needed; `remove` with an index removes that position.

```esempio
// Changes a shopping list by adding and removing elements.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // List is an ordered list, ArrayList its form that can grow. The type of the elements is between < >.
        List<String> expense = new ArrayList<>(List.of("bread", "milk"));
        // add() adds at the end.
        expense.add("apples");
        // With a position in front it adds at that point: 0 is the first place.
        expense.add(0, "eggs");
        // remove() removes the element in position 1 and returns it.
        String removed = expense.remove(1);
        // Writes what is left and what has been removed.
        System.out.println(expense + " removed: " + removed);
    }
}
```
```uscita
[eggs, milk, apples] removed: bread
```

## A phonebook {#a-phonebook}
`TreeMap` keeps the keys in order; `getOrDefault` avoids the null value.

```esempio
// Keeps some telephone numbers: a number corresponds to every name.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Map links a key to a value; TreeMap keeps the keys in alphabetical order.
        Map<String, String> phonebook = new TreeMap<>();
        // put() adds an entry.
        phonebook.put("Grace", "555 03");
        // Adds another one.
        phonebook.put("Ada", "555 01");
        // entrySet() gives the entries one at a time, with key and value.
        for (Map.Entry<String, String> entry : phonebook.entrySet()) System.out.println(entry.getKey() + " " + entry.getValue());
        // Looks for a name that is missing: returns the given text.
        System.out.println(phonebook.getOrDefault("Edsger", "not found"));
    }
}
```
```uscita
Ada 555 01
Grace 555 03
not found
```

## Counting words {#counting-words}
`merge` puts 1 if the key is new, otherwise adds.

```esempio
// Counts how many times every word of a sentence appears.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Links a number to every word.
        Map<String, Integer> count = new TreeMap<>();
        // split() divides the sentence into words; merge() puts 1 the first time and then adds.
        for (String word : "the cat and the dog and the mouse".split(" ")) count.merge(word, 1, Integer::sum);
        // Writes all the counts.
        System.out.println(count);
    }
}
```
```uscita
{and=2, cat=1, dog=1, mouse=1, the=3}
```

## Sets {#sets}
Intersection and difference are obtained by changing a copy.

```esempio
// Compares two groups of people: who is in both and who is only in the first.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A set contains no duplicates; TreeSet keeps it in order.
        Set<String> english = new TreeSet<>(List.of("Ada", "Alan", "Grace"));
        // The second group.
        Set<String> german = new TreeSet<>(List.of("Alan", "Edsger"));
        // Starts from a copy of the first.
        Set<String> both = new TreeSet<>(english);
        // retainAll() keeps only those who are also in the second.
        both.retainAll(german);
        // Starts from another copy of the first.
        Set<String> only = new TreeSet<>(english);
        // removeAll() removes those who are also in the second.
        only.removeAll(german);
        // Writes the two results.
        System.out.println(both + " " + only);
    }
}
```
```uscita
[Alan] [Ada, Grace]
```

## Queue and stack {#queue-and-stack}
`ArrayDeque` works from both ends.

```esempio
// Uses the same collection as a queue, where the first one in comes out, and as a stack, where the last one does.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Deque makes it possible to add and remove on both sides.
        Deque<Integer> d = new ArrayDeque<>();
        // Adds 1, 2 and 3 at the end.
        for (int n = 1; n <= 3; n++) d.addLast(n);
        // Looks without removing: from a queue the first would come out, from a stack the last.
        System.out.println("as a queue: " + d.peekFirst() + ", as a stack: " + d.peekLast());
        // Removes the first one.
        d.removeFirst();
        // Writes what is left.
        System.out.println(d);
    }
}
```
```uscita
as a queue: 1, as a stack: 3
[2, 3]
```

## Priority queue {#priority-queue}
The smallest element by the chosen criterion always comes out.

```esempio
// Treats patients by urgency and not by arrival.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A patient has a name and an urgency; 1 is the highest.
    record Patient(String name, int urgency) {}

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A queue that keeps the smallest urgency number in front.
        PriorityQueue<Patient> wait = new PriorityQueue<>(Comparator.comparingInt(Patient::urgency));
        // Ada arrives, urgency 3.
        wait.add(new Patient("Ada", 3));
        // Alan arrives, urgency 1.
        wait.add(new Patient("Alan", 1));
        // Grace arrives, urgency 2.
        wait.add(new Patient("Grace", 2));
        // As long as there is someone, removes the most urgent one and writes their name.
        while (!wait.isEmpty()) System.out.print(wait.remove().name() + " ");
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
Alan Grace Ada 
```

## Sorting by several criteria {#sorting-by-several-criteria}
First the grade, from the highest; for equal grades, the name.

```esempio
// Sorts the students from the highest grade; for equal grades, by name.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A student has a name and a grade.
    record Student(String name, int grade) {}

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates three students.
        List<Student> students = new ArrayList<>(List.of(new Student("Grace", 28), new Student("Ada", 30), new Student("Alan", 28)));
        // Compares the grades, reversed() starts from the highest, thenComparing() decides the ties.
        students.sort(Comparator.comparingInt(Student::grade).reversed().thenComparing(Student::name));
        // Writes them in the order obtained.
        for (Student s : students) System.out.println(s.grade() + " " + s.name());
    }
}
```
```uscita
30 Ada
28 Alan
28 Grace
```

## Grouping {#grouping}
`computeIfAbsent` creates the list the first time it meets a key.

```esempio
// Groups some words by their initial.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Links a list of words to every letter.
        Map<Character, List<String>> groups = new TreeMap<>();
        // Takes one word at a time.
        for (String word : List.of("sun", "moon", "star", "mill", "lane"))
            // If the letter is new creates an empty list, then adds the word.
            groups.computeIfAbsent(word.charAt(0), k -> new ArrayList<>()).add(word);
        // Writes all the groups.
        System.out.println(groups);
    }
}
```
```uscita
{l=[lane], m=[moon, mill], s=[sun, star]}
```

## Removing while going through {#removing-while-going-through}
Changing the list inside a `for` generates an exception; `removeIf` does it correctly.

```esempio
// Shows that an element cannot be removed from a list while going through it, and how to do it instead.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A list with two negative numbers.
        List<Integer> numbers = new ArrayList<>(List.of(3, -1, 4, -1, 5));
        try {
            // Removes an element inside the loop: the loop notices and stops with an error.
            for (Integer n : numbers) if (n < 0) numbers.remove(n);
        // Catches the error.
        } catch (ConcurrentModificationException error) {
            // Explains it.
            System.out.println("list changed during the loop");
        }
        // removeIf() is the right way: it removes all those that meet the condition.
        numbers.removeIf(n -> n < 0);
        // Writes the numbers that are left.
        System.out.println(numbers);
    }
}
```
```uscita
list changed during the loop
[3, 4, 5]
```
