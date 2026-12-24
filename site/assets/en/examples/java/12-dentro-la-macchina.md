---
titolo: Inside the machine
obiettivo: Reclaiming memory, stack code, hash tables, queues between threads: rebuilt in order to understand them.
---

## Who frees the memory {#who-frees-the-memory}
In Java nobody writes “free”: a collector looks for the objects that are no longer needed.

```esempio
// Simulates the memory collector of Java: it starts from the variables, follows the references and
// marks what it reaches. Everything left without a mark is unreachable and is eliminated.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // An object of the heap: the name, the objects it refers to, the mark.
    static class Item {
        // It only serves to recognize it on the screen.
        final String name;
        // The objects that can be reached from this one.
        final List<Item> references = new ArrayList<>();
        // It is true when the collector has reached it.
        boolean marked;
        // The constructor receives the name.
        Item(String name) { this.name = name; }
    }

    // The heap contains all the objects created, including the forgotten ones.
    static final List<Item> heap = new ArrayList<>();

    // Creates an object and records it in the heap.
    static Item create(String name) {
        // Creates the object.
        Item o = new Item(name);
        // Records it.
        heap.add(o);
        // Hands it to whoever asked for it.
        return o;
    }

    // First phase: marks an object and all those that can be reached from it.
    static void mark(Item o) {
        // An object already marked is skipped: this way two objects that point to each other do not create an endless cycle.
        if (o.marked) return;
        // Puts the mark.
        o.marked = true;
        // Goes on toward the objects pointed to by this one.
        for (Item other : o.references) mark(other);
    }

    // Runs the collection starting from the variables of the program, called roots.
    static void collect(Collection<Item> roots) {
        // Marks what can be reached from every variable.
        for (Item r : roots) mark(r);
        // Second phase: eliminates from the heap everything without a mark.
        List<String> removed = new ArrayList<>();
        // An Iterator makes it possible to remove elements while going through the list.
        for (Iterator<Item> i = heap.iterator(); i.hasNext();) {
            // Takes the next object.
            Item o = i.next();
            // Reached: it stays, and the mark is removed for the next collection.
            if (o.marked) o.marked = false;
            // Not reached: remembers its name and eliminates it.
            else { removed.add(o.name); i.remove(); }
        }
        // Tells the result.
        System.out.println("Eliminated " + removed + ", left " + heap.stream().map(o -> o.name).toList());
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The variable phonebook points to an object, which in turn points to two others.
        Item phonebook = create("phonebook"), ada = create("Ada"), alan = create("Alan");
        // The phonebook refers to both.
        phonebook.references.addAll(List.of(ada, alan));
        // Two objects that point to each other, but that no variable reaches.
        Item a = create("node A"), b = create("node B");
        // A refers to B…
        a.references.add(b);
        // … and B to A.
        b.references.add(a);
        // The variables still in use: only phonebook.
        Map<String, Item> variables = new HashMap<>(Map.of("phonebook", phonebook));
        // First collection: the two nodes disappear, even if they point to each other.
        collect(variables.values());
        // The phonebook forgets Alan.
        phonebook.references.remove(alan);
        // Second collection: Alan disappears.
        collect(variables.values());
        // The variable no longer exists: the whole structure becomes unreachable.
        variables.remove("phonebook");
        // Third collection: nothing is left.
        collect(variables.values());
    }
}
```
```uscita
Eliminated [node A, node B], left [phonebook, Ada, Alan]
Eliminated [Alan], left [phonebook, Ada]
Eliminated [phonebook, Ada], left []
```

## A stack machine {#a-stack-machine}
The Java compiler produces instructions for a machine like this one, which computes with a stack.

```esempio
// A virtual machine with eight instructions, similar to the one that runs Java programs. It runs the
// code that adds the numbers from 1 to 5.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The instructions of the machine.
    enum Code { PUT, READ, STORE, ADD, SUBTRACT, JUMP_IF_ZERO, JUMP, PRINT }
    // An instruction is made of the code and of an operand, which is not always needed.
    record Instruction(Code code, int operand) {}

    // Runs a program and returns the number of instructions executed.
    static int run(List<Instruction> program) {
        // The stack of the values, the local variables, the position of the instruction to execute.
        Deque<Integer> stack = new ArrayDeque<>();
        // Two variables, which start from zero.
        int[] variables = new int[2];
        // It begins from the first instruction.
        int position = 0, executed = 0;
        // The program ends when there are no other instructions.
        while (position < program.size()) {
            // Takes the instruction to execute.
            Instruction i = program.get(position);
            // Normally it goes to the next one; a jump can change the position.
            position++;
            // Counts it.
            executed++;
            // Chooses what to do according to the code.
            switch (i.code()) {
                // Puts a number on top of the stack.
                case PUT -> stack.push(i.operand());
                // Copies a variable onto the stack, or moves the top into a variable.
                case READ -> stack.push(variables[i.operand()]);
                // pop() removes the value on top.
                case STORE -> variables[i.operand()] = stack.pop();
                // The operations remove two values and put the result.
                case ADD -> stack.push(stack.pop() + stack.pop());
                // For subtraction the order matters: the second operand is on top.
                case SUBTRACT -> { int b = stack.pop(); stack.push(stack.pop() - b); }
                // The conditional jump is what makes loops and choices possible.
                case JUMP_IF_ZERO -> { if (stack.pop() == 0) position = i.operand(); }
                // The jump without conditions.
                case JUMP -> position = i.operand();
                // Removes the value on top and writes it.
                case PRINT -> System.out.println("Result: " + stack.pop());
            }
        }
        // Returns the count.
        return executed;
    }

    // A shortcut to write an instruction.
    static Instruction i(Code c, int operand) { return new Instruction(c, operand); }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Variable 0 is the counter, variable 1 is the sum.
        List<Instruction> program = List.of(
            // 0-1: counter = 5. The sum is already zero.
            i(Code.PUT, 5), i(Code.STORE, 0),
            // 2-3: if the counter is zero goes to instruction 13, the print.
            i(Code.READ, 0), i(Code.JUMP_IF_ZERO, 13),
            // 4-7: sum = sum + counter.
            i(Code.READ, 1), i(Code.READ, 0), i(Code.ADD, 0), i(Code.STORE, 1),
            // 8-11: counter = counter − 1.
            i(Code.READ, 0), i(Code.PUT, 1), i(Code.SUBTRACT, 0), i(Code.STORE, 0),
            // 12: goes back to the check.
            i(Code.JUMP, 2),
            // 13-14: writes the sum.
            i(Code.READ, 1), i(Code.PRINT, 0));
        // Runs the program.
        int executed = run(program);
        // The loop repeats the same instructions: those executed are many more.
        System.out.println(program.size() + " instructions written, " + executed + " executed");
    }
}
```
```uscita
Result: 15
15 instructions written, 61 executed
```

## A map built by hand {#a-map-built-by-hand}
What HashMap does behind the scenes: choosing a square, handling collisions, growing.

```esempio
// Builds a small HashMap: hashCode() gives the square, equals() recognizes the key. When the squares
// are too full the table doubles and distributes everything again.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // An entry points to the next one in the same square: together they form a linked list.
    static class Entry {
        // The key never changes.
        final String key;
        // The value can change.
        int value;
        // The next entry in the same square, or null.
        Entry nextOne;
        // The constructor copies the three pieces of data into the object.
        Entry(String key, int value, Entry nextOne) { this.key = key; this.value = value; this.nextOne = nextOne; }
    }

    // The map itself.
    static class Grid {
        // It begins with four empty squares.
        private Entry[] squares = new Entry[4];
        // How many entries it contains.
        private int howMany = 0;

        // From the hash code to the square: floorMod() gives a remainder that is never negative.
        private int square(String key) { return Math.floorMod(key.hashCode(), squares.length); }

        // Adds a key or changes its value.
        void put(String key, int value) {
            // If the key already exists changes its value.
            for (Entry v = squares[square(key)]; v != null; v = v.nextOne)
                // equals() compares the content of the texts.
                if (v.key.equals(key)) { v.value = value; return; }
            // Beyond three quarters full it is better to have more squares.
            if (howMany >= squares.length * 3 / 4) grow();
            // The new entry goes to the head of the list of its square.
            int c = square(key);
            // The new entry points to the one that was first until now.
            squares[c] = new Entry(key, value, squares[c]);
            // One more entry.
            howMany++;
        }

        // Integer, with a capital letter, can be null: here it means that the key is not there.
        Integer search(String key) {
            // Goes through the list of the right square.
            for (Entry v = squares[square(key)]; v != null; v = v.nextOne)
                // Found.
                if (v.key.equals(key)) return v.value;
            // Not found.
            return null;
        }

        // Doubles the squares and puts every entry back in the right place, which may now be different.
        private void grow() {
            // Keeps the current squares aside.
            Entry[] oldOnes = squares;
            // Prepares twice as many.
            squares = new Entry[2 * oldOnes.length];
            // Examines every old square…
            for (Entry before : oldOnes)
                // … and every entry of its list.
                for (Entry v = before; v != null; v = v.nextOne) {
                    // Computes the new position.
                    int c = square(v.key);
                    // Puts it at the head of the new list.
                    squares[c] = new Entry(v.key, v.value, squares[c]);
                }
            // Tells about the growth.
            System.out.println("From " + oldOnes.length + " to " + squares.length + " squares");
        }

        // Writes the content of every square that is not empty.
        void show() {
            // Goes through the squares.
            for (int c = 0; c < squares.length; c++) {
                // Skips the empty ones.
                if (squares[c] == null) continue;
                // StringBuilder composes a text one piece at a time.
                StringBuilder row = new StringBuilder(c + ":");
                // Adds the key and value of every entry.
                for (Entry v = squares[c]; v != null; v = v.nextOne) row.append(' ').append(v.key).append('=').append(v.value);
                // Writes the row.
                System.out.println(row);
            }
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates the map.
        Grid inhabitants = new Grid();
        // Inhabitants in thousands, rounded values. The fourth addition makes the table grow.
        inhabitants.put("Milan", 1370);
        // A second entry.
        inhabitants.put("Bergamo", 120);
        // A third one: the squares are three quarters full.
        inhabitants.put("Lodi", 45);
        // Before this one the table doubles.
        inhabitants.put("Pavia", 71);
        // A fifth one.
        inhabitants.put("Como", 84);
        // A key already present: it changes the value, it does not add an entry.
        inhabitants.put("Como", 83);
        // Shows where every entry is.
        inhabitants.show();
        // A key that is present and one that is absent.
        System.out.println("Como: " + inhabitants.search("Como") + ", Rome: " + inhabitants.search("Rome"));
    }
}
```
```uscita
From 4 to 8 squares
0: Lodi=45
3: Bergamo=120
5: Pavia=71 Milan=1370
6: Como=83
Como: 83, Rome: null
```

## Producer and consumer {#producer-and-consumer}
Two activities with different speeds coordinate through a queue of limited size.

```esempio
// One thread produces, another consumes. Between the two there is a queue of two places: the producer
// stops when it is full, the consumer stops when it is empty.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The shared queue. synchronized lets one thread at a time into its methods.
    static class Queue {
        // The waiting values, two at most.
        private final Deque<Integer> values = new ArrayDeque<>();

        // Adds a value, after waiting for room.
        synchronized void put(int v) throws InterruptedException {
            // wait() suspends the thread and lets the other one in. The check is in a loop, because on waking up the situation may have changed.
            while (values.size() == 2) {
                // Tells about the wait.
                System.out.println("  queue full: the producer waits");
                // Suspends itself until someone calls notifyAll().
                wait();
            }
            // Puts the value at the end.
            values.addLast(v);
            // Shows the queue.
            System.out.println("produced " + v + " " + values);
            // Wakes up whoever was waiting for a value.
            notifyAll();
        }

        // Removes a value, after waiting for one to be there.
        synchronized int take() throws InterruptedException {
            // If the queue is empty it waits.
            while (values.isEmpty()) wait();
            // Removes the value that has been waiting longest.
            int v = values.removeFirst();
            // Wakes up whoever was waiting for a place.
            notifyAll();
            // Hands it over.
            return v;
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws InterruptedException {
        // The queue used by both.
        Queue queue = new Queue();
        // The producer puts six numbers in the queue, without pauses.
        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 6; i++) queue.put(i);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        // Sets the producer in motion.
        producer.start();
        // The main program consumes slowly: 20 milliseconds for every number.
        int total = 0;
        // Takes six values.
        for (int i = 0; i < 6; i++) {
            // Simulates a job that takes time.
            Thread.sleep(20);
            // Adds the value to the sum.
            total += queue.take();
        }
        // Waits for the other thread to finish.
        producer.join();
        // No value has been lost: 1+2+3+4+5+6.
        System.out.println("Sum of the values received: " + total);
    }
}
```
```uscita
produced 1 [1]
produced 2 [1, 2]
  queue full: the producer waits
produced 3 [2, 3]
  queue full: the producer waits
produced 4 [3, 4]
  queue full: the producer waits
produced 5 [4, 5]
  queue full: the producer waits
produced 6 [5, 6]
Sum of the values received: 21
```

## The files of a disk {#the-files-of-a-disk}
A disk is a row of blocks; a table remembers which blocks form every file.

```esempio
// Simulates a disk of 12 blocks with a table in which every block points to the next one. It is the
// idea of the FAT table, used by many memory cards.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // How many characters fit in a block and the two special marks of the table.
    static final int BLOCK = 4, FREE = -2, LAST = -1;
    // For every block of the disk the number of the next one; and the content of the blocks.
    static final int[] table = new int[12];
    // What is written in every block.
    static final String[] disk = new String[12];
    // The folder: for every name the first block of the file.
    static final Map<String, Integer> folder = new TreeMap<>();

    // Writes a file by dividing the text into blocks of four characters.
    static void write(String name, String text) {
        // First looks for the blocks needed: a file written halfway would be useless.
        int needed = (text.length() + BLOCK - 1) / BLOCK;
        // The free blocks chosen for the file.
        List<Integer> foundItems = new ArrayList<>();
        // Looks for them from the beginning, until they are enough.
        for (int b = 0; b < table.length && foundItems.size() < needed; b++)
            // Adds every free block.
            if (table[b] == FREE) foundItems.add(b);
        // There is no room: the disk stays as it was.
        if (foundItems.size() < needed) { System.out.println(name + ": disk full"); return; }
        // Fills one block at a time.
        for (int i = 0; i < needed; i++) {
            // The number of the block.
            int b = foundItems.get(i);
            // Copies a part of the text; the last one may be shorter.
            disk[b] = text.substring(i * BLOCK, Math.min(text.length(), (i + 1) * BLOCK));
            // Links the block to the next one, or marks the end.
            table[b] = i + 1 < needed ? foundItems.get(i + 1) : LAST;
        }
        // In the folder the first block is enough: the others are found by following the table.
        folder.put(name, foundItems.get(0));
        // Shows the blocks used.
        System.out.println(name + ": blocks " + foundItems);
    }

    // Reads a file back by following the chain of the blocks.
    static String read(String name) {
        // The text to put back together.
        StringBuilder text = new StringBuilder();
        // Goes from one block to the next up to the last one.
        for (int b = folder.get(name); b != LAST; b = table[b]) text.append(disk[b]);
        // Returns the complete text.
        return text.toString();
    }

    // Deletes a file: marks its blocks as free, but the content stays on the disk until someone covers it.
    static void clearCopy(String name) {
        // Removes the name from the folder and gets its first block.
        int b = folder.remove(name);
        // Follows the chain.
        while (b != LAST) {
            // Reads the next one before deleting the link.
            int nextOne = table[b];
            // The block becomes free again.
            table[b] = FREE;
            // Goes to the next one.
            b = nextOne;
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // At the beginning all the blocks are free.
        Arrays.fill(table, FREE);
        // Thirteen characters: four blocks are needed.
        write("one.txt", "The first one");
        // Ten characters: three blocks.
        write("two.txt", "The second");
        // Frees the blocks in the middle of the disk.
        clearCopy("one.txt");
        // Deleting does not destroy the data: this is why a deleted file can sometimes be recovered.
        System.out.println("After the deletion block 0 still contains: " + disk[0]);
        // The new file is longer: it takes the freed blocks and others further away.
        write("three.txt", "A file split into more parts");
        // Reading puts the file back together, even if the blocks are not close.
        System.out.println("three.txt contains: " + read("three.txt"));
        // The first block of every file.
        System.out.println("Folder: " + folder);
        // Few blocks are left: this one does not fit.
        write("four.txt", "Too long for the space that is left");
    }
}
```
```uscita
one.txt: blocks [0, 1, 2, 3]
two.txt: blocks [4, 5, 6]
After the deletion block 0 still contains: The
three.txt: blocks [0, 1, 2, 3, 7, 8, 9]
three.txt contains: A file split into more parts
Folder: {three.txt=0, two.txt=4}
four.txt: disk full
```
