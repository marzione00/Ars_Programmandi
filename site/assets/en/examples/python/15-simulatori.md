---
titolo: Simulating a computer
obiettivo: Cache, virtual memory, turns between programs, compression: the parts of a computer rebuilt in Python.
---

## A cache memory {#a-cache-memory}
The same sum, done in two different orders, finds the data ready in one case and almost never in the other.

```esempio
# Simulates a small cache memory and counts how many times the requested piece of data is already
# there. Compares two ways to read the same table: by rows and by columns.

# The cache contains 8 lines, each of 4 consecutive numbers.
LINES, PER_LINE = 8, 4
# The table has 16 rows and 16 columns, laid out in memory one row after the other.
SIDE = 16

# Receives the addresses requested, in order, and returns the percentage found in the cache.
def hits(addresses):
    # For every line it remembers which block of memory it contains; None means empty.
    cache = [None] * LINES
    # How many times the data were already there.
    successes = 0
    # Examines the requests in order.
    for address in addresses:
        # Four neighboring addresses belong to the same block.
        block = address // PER_LINE
        # Every block can stay in a single line, chosen with the remainder of the division.
        line = block % LINES
        # Does the line contain the very block being looked for?
        if cache[line] == block:
            # The data are already near the processor.
            successes += 1
        else:
            # The data come from memory, together with their three neighbors, and replace the previous block.
            cache[line] = block
    # Turns the count into a percentage.
    return 100 * successes / len(addresses)

# The address of a square is row × side + column.
by_rows = [r * SIDE + c for r in range(SIDE) for c in range(SIDE)]
# The same addresses, going down along the columns.
by_columns = [r * SIDE + c for c in range(SIDE) for r in range(SIDE)]
# The sum would be identical, the time would not.
print(f"By rows:    {hits(by_rows):.0f}% already in the cache")
# The same calculation in the other order: every step falls in a different block.
print(f"By columns: {hits(by_columns):.0f}% already in the cache")
```
```uscita
By rows:    75% already in the cache
By columns: 0% already in the cache
```

## Virtual memory {#virtual-memory}
Every program uses addresses of its own; the operating system translates them, one page at a time.

```esempio
# Simulates the translation of addresses with a memory of only three pages. When the memory is full,
# the page unused for the longest time leaves.

# OrderedDict is a dictionary whose order can be changed: here from the least to the most recently used.
from collections import OrderedDict

# A page contains 4096 bytes; the memory has three spaces, called frames.
PAGE, FRAME = 4096, 3
# A frame corresponds to every page that is present.
table = OrderedDict()
# Counts the pages that were not in memory.
shortages = 0

# Translates an address of the program into an address of the real memory.
def translate(virtual_address):
    # Makes it possible to update the outer counter.
    global shortages
    # divmod() gives together the number of the page and the position inside the page.
    page, offset = divmod(virtual_address, PAGE)
    # Is the page already in memory?
    if page in table:
        # No other work is needed.
        note = "present"
    else:
        # The page is not there: the processor stops and calls the operating system.
        shortages += 1
        # There are fewer than three pages: there is room left.
        if len(table) < FRAME:
            # There is still a free frame.
            frame, note = len(table), "loaded"
        else:
            # Removes the first one in the order, that is the one unused for the longest time, and reuses its frame.
            evicted, frame = table.popitem(last=False)
            # Remembers which page has been evicted.
            note = f"loaded in place of page {evicted}"
        # Records in which frame the page is.
        table[page] = frame
    # The page just used goes to the end of the order.
    table.move_to_end(page)
    # The position inside the page stays the same: only the upper part of the address changes.
    print(f"{virtual_address:6} = page {page} + {offset:4} -> {table[page] * PAGE + offset:6}  {note}")

# The addresses requested by a program.
for address in [100, 4200, 300, 8192, 12300, 4100, 120]:
    # Translates every address and writes its path.
    translate(address)
# The total of the missing pages.
print("Missing pages:", shortages)
```
```uscita
   100 = page 0 +  100 ->    100  loaded
  4200 = page 1 +  104 ->   4200  loaded
   300 = page 0 +  300 ->    300  present
  8192 = page 2 +    0 ->   8192  loaded
 12300 = page 3 +   12 ->   4108  loaded in place of page 1
  4100 = page 1 +    4 ->      4  loaded in place of page 0
   120 = page 0 +  120 ->   8312  loaded in place of page 2
Missing pages: 6
```

## Turns between programs {#turns-between-programs}
A single processor and three programs: the operating system makes them advance a little at a time.

```esempio
# Simulates the operating system that shares the processor among three programs. Every program
# receives a fixed time, then goes back to the end of the line: the method is called round robin.

# deque is a line from which the first element is removed quickly.
from collections import deque

# The maximum time of a turn and the time it takes to go from one program to another.
SHIFT, EXCHANGE = 3, 1
# The work left for every program, in milliseconds.
left_over = {"browser": 7, "music": 2, "compute": 5}
# The line of the programs that are ready.
ready = deque(left_over)
# The time elapsed, the drawing of the turns, the moments when every program ends.
now, history, finish = 0, "", {}

# Goes on as long as someone is ready.
while ready:
    # Takes the first in line.
    program = ready.popleft()
    # Works for a whole turn, or less if it finishes first.
    duration = min(SHIFT, left_over[program])
    # Draws a sign for every millisecond: the initial of the program.
    history += program[0] * duration
    # Time moves forward.
    now += duration
    # The remaining work decreases.
    left_over[program] -= duration
    # Zero counts as false: we enter if some work is left.
    if left_over[program]:
        # It has not finished: it goes back to the end.
        ready.append(program)
    else:
        # Remembers when it finished.
        finish[program] = now
    # Changing program costs time, during which nobody advances.
    if ready:
        # Draws the change with a point.
        history += "·" * EXCHANGE
        # The change takes time too.
        now += EXCHANGE

# Shows the turns.
print(history)
# Examines the programs in the order in which they finished.
for program, when in finish.items():
    # Writes the moment of the end.
    print(f"{program:8} ends at {when} ms")
# The share of time spent on the changes.
print(f"Time spent on the changes: {100 * history.count('·') / now:.0f}%")
```
```uscita
bbb·mm·ccc·bbb·cc·b
music    ends at 6 ms
compute  ends at 17 ms
browser  ends at 19 ms
Time spent on the changes: 26%
```

## An assembler {#an-assembler}
From words to numbers: the translation that comes before running an assembly program.

```esempio
# Translates an assembly program for an invented processor, then runs it. The assembler reads the text
# twice: first it finds the labels, then it writes the numbers.

# The numeric code of every instruction.
CODES = {"load": 1, "add": 2, "remove": 3, "jump_if_not_zero": 4, "write": 5, "stop": 0}

# Adds the numbers from 4 to 1: a is the total, b the counter.
source = """
    load a 0
    load b 4
loop:
    add a b
    remove b 1
    jump_if_not_zero b loop
    write a 0
    stop 0 0
"""

# First reading: every instruction takes three numbers, a label takes none.
labels, instructions = {}, []
# Examines the text one line at a time.
for row in source.split("\n"):
    # Divides the line into words.
    words = row.split()
    # Skips the empty lines.
    if not words:
        # Goes to the next line.
        continue
    # A word that ends with a colon is a label.
    if words[0].endswith(":"):
        # The label is the name of the position where the next instruction begins.
        labels[words[0][:-1]] = 3 * len(instructions)
    else:
        # Keeps the instruction for the second reading.
        instructions.append(words)

# An operand becomes a number: 100 for register a, 101 for b, the position for a label.
def number(text):
    # First checks whether it is a number, then whether it is a register, finally whether it is a label.
    return {"a": 100, "b": 101}.get(text, labels.get(text)) if not text.isdigit() else int(text)

# Second reading: writes the machine code.
code = [n for name, x, y in instructions for n in (CODES[name], number(x), number(y))]
# Shows the positions found.
print("Labels:", labels)
# Shows the program as the processor sees it.
print("Machine code:", code)

# Now the processor: it reads three numbers, interprets them, goes to the next three.
registers, counter = {100: 0, 101: 0}, 0
# Goes on until the instruction that stops the machine.
while code[counter] != CODES["stop"]:
    # Takes the three numbers of the instruction.
    operation, x, y = code[counter:counter + 3]
    # Gets ready for the next one.
    counter += 3
    # If y points to a register takes its content, otherwise it is already the value.
    value = registers.get(y, y)
    # Compares the code with those it knows.
    if operation == CODES["load"]:
        # Puts the value in the register.
        registers[x] = value
    # The addition.
    elif operation == CODES["add"]:
        # Adds the value to the register.
        registers[x] += value
    # The subtraction.
    elif operation == CODES["remove"]:
        # Takes the value away from the register.
        registers[x] -= value
    # The jump changes the counter: the next instruction will be the one of the label.
    elif operation == CODES["jump_if_not_zero"] and registers[x] != 0:
        # Puts the position of the label in the counter.
        counter = y
    # The output on the screen.
    elif operation == CODES["write"]:
        # Shows the content of the register.
        print("The program writes", registers[x])
```
```uscita
Labels: {'loop': 6}
Machine code: [1, 100, 0, 1, 101, 4, 2, 100, 101, 3, 101, 1, 4, 101, 6, 5, 100, 0, 0, 0, 0]
The program writes 10
```

## Compressing a text {#compressing-a-text}
Short codes for the frequent letters, long ones for the rare ones: the idea behind compressed files.

```esempio
# Compresses a text with Huffman’s method and verifies that it can be rebuilt without losses.

# heapq maintains a queue from which the smallest element is always extracted.
import heapq
# Counter counts how many times every element appears.
from collections import Counter

# The text to compress.
text = "she sells sea shells by the sea"
# Counts how many times every character appears.
frequencies = Counter(text)
# Every element of the queue: frequency, order number for the ties, codes of the characters gathered.
queue = [(how_many, i, {character: ""}) for i, (character, how_many) in enumerate(frequencies.items())]
# heapify() arranges the list so that the smallest is always in front.
heapq.heapify(queue)
# The order number for the next groups.
order = len(queue)
# Always merges the two least frequent groups until only one is left.
while len(queue) > 1:
    # Extracts the least frequent group…
    before, _, left = heapq.heappop(queue)
    # … and the second one.
    second, _, right = heapq.heappop(queue)
    # At every merge the codes get one digit longer: 0 for one group, 1 for the other.
    joined = {c: "0" + k for c, k in left.items()} | {c: "1" + k for c, k in right.items()}
    # The frequency of the new group is the sum of the two.
    heapq.heappush(queue, (before + second, order, joined))
    # The next group will have a different number.
    order += 1
# In the last group left there are all the codes.
codes = queue[0][2]

# Frequent characters have shorter codes.
for character, how_many in frequencies.most_common():
    # Writes the character, how many times it appears and its code.
    print(repr(character), how_many, codes[character])

# Encodes the text and compares the sizes: without compression every character uses 8 bits.
bit = "".join(codes[c] for c in text)
# Compares the bits before and after.
print(f"From {8 * len(text)} to {len(bit)} bits, plus the table of the codes")

# Rebuilds the text: no code is the beginning of another one, so separators are not needed.
backwards = {k: c for c, k in codes.items()}
# The rebuilt text and the bits read but not yet recognized.
rebuilt, piece = "", ""
# Reads one bit at a time.
for b in bit:
    # Adds it to the piece.
    piece += b
    # As soon as the piece matches a code, the character is recognized.
    if piece in backwards:
        # Adds the recognized character.
        rebuilt += backwards[piece]
        # Starts again with an empty piece.
        piece = ""
# The final comparison says True if nothing has been lost.
print("Equal to the original:", rebuilt == text)
```
```uscita
's' 7 01
'e' 6 111
' ' 6 00
'l' 4 101
'h' 3 1101
'a' 2 1001
'b' 1 11000
'y' 1 11001
't' 1 1000
From 248 to 90 bits, plus the table of the codes
Equal to the original: True
```

## Correcting a transmission error {#correcting-a-transmission-error}
Three check bits are enough to find which of seven arrived wrong.

```esempio
# The Hamming code: it adds three bits to four bits of data and makes it possible to correct an error.
# Memories and networks use methods of this family.

# Prepares the seven bits. The positions go from 1 to 7: 1, 2 and 4 are for the check.
def encoding_of(data):
    # Puts the data in positions 3, 5, 6 and 7; position 0 stays unused.
    bit = [0, 0, 0, data[0], 0, data[1], data[2], data[3]]
    # Computes the three check bits, one at a time.
    for check in (1, 2, 4):
        # Every check makes the number of 1s even in the positions it is responsible for: those whose
        # number, written in binary, contains its digit. & compares the bits.
        bit[check] = sum(bit[p] for p in range(1, 8) if p & check) % 2
    # Removes position 0, which is not used.
    return bit[1:]

# Finds and corrects the error.
def correct(received):
    # Adds a position 0, so that the numbers match those of the method.
    bit = [0] + received
    # Repeats the three checks: the sum of those that failed is exactly the wrong position.
    position = sum(check for check in (1, 2, 4)
                    if sum(bit[p] for p in range(1, 8) if p & check) % 2)
    # Zero means that everything adds up.
    if position:
        # A wrong bit is corrected by inverting it.
        bit[position] = 1 - bit[position]
    # Returns the position of the error and the four bits of data.
    return position, [bit[3], bit[5], bit[6], bit[7]]

# The four bits to send.
data = [1, 0, 1, 1]
# Adds the check bits.
sent = encoding_of(data)
# Shows the seven bits.
print("Data", data, "-> sent", sent)
# Simulates a disturbance that changes one bit at a time, in every position.
for fault in range(1, 8):
    # Makes a copy of it, so as not to spoil the original.
    received = sent.copy()
    # Inverts the fault bit: 1 minus 0 is 1, 1 minus 1 is 0.
    received[fault - 1] = 1 - received[fault - 1]
    # Asks for the correction.
    position, correct_ones = correct(received)
    # Compares the corrected data, correct_ones, with the initial ones.
    print("Received", received, "error in position", position, "correct data:", correct_ones == data)
```
```uscita
Data [1, 0, 1, 1] -> sent [0, 1, 1, 0, 0, 1, 1]
Received [1, 1, 1, 0, 0, 1, 1] error in position 1 correct data: True
Received [0, 0, 1, 0, 0, 1, 1] error in position 2 correct data: True
Received [0, 1, 0, 0, 0, 1, 1] error in position 3 correct data: True
Received [0, 1, 1, 1, 0, 1, 1] error in position 4 correct data: True
Received [0, 1, 1, 0, 1, 1, 1] error in position 5 correct data: True
Received [0, 1, 1, 0, 0, 0, 1] error in position 6 correct data: True
Received [0, 1, 1, 0, 0, 1, 0] error in position 7 correct data: True
```
