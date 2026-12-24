---
titolo: Complete programs
obiettivo: Longer programs, from the problem to the result: bills, games, archives.
---

## Splitting the expenses of a holiday {#splitting-the-expenses-of-a-holiday}
Those who paid too much receive, those who paid too little pay in: which exchanges are enough?

```esempio
# Four friends paid different sums during a holiday. The program computes each person’s share and
# finds a few transfers of money that settle the accounts.

# Every row says who paid, for what and how much. The sums are in cents, so the calculations are exact.
payments = [
    ("Ada", "trains", 18400),
    ("Alan", "hotel", 42000),
    ("Grace", "dinners", 15600),
    ("Ada", "museum", 4800),
]
# All the participants, including those who paid nothing.
friends = ["Ada", "Alan", "Grace", "Linus"]

# Adds all the amounts: the underscore marks the parts that are not needed here.
total = sum(amount for _, _, amount in payments)
# Each person’s share.
share = total // len(friends)
# Writes in euros, with two decimals.
print(f"Total expense {total / 100:.2f} euros, each {share / 100:.2f}")

# The balance starts from minus the share: everyone owes their own part.
balance = {name: -share for name in friends}
# Every payment already made increases the balance of whoever made it.
for name, _, amount in payments:
    # Adds the amount to the balance of the person who paid.
    balance[name] += amount
# A positive balance is what a person receives, a negative one what a person pays.
for name, value in balance.items():
    # +8.2f always writes the sign, on eight characters and with two decimals.
    print(f"  {name:6} {value / 100:+8.2f}")

# Goes on as long as someone still has to pay.
while min(balance.values()) < 0:
    # Whoever owes the most pays whoever has the most to receive.
    debtor = min(balance, key=balance.get)
    # The person who must receive the highest sum.
    creditor = max(balance, key=balance.get)
    # The smaller sum between the debt and the credit is transferred.
    transfer = min(-balance[debtor], balance[creditor])
    # Updates the two balances: at least one reaches zero.
    balance[debtor] += transfer
    # Whoever receives is now owed less.
    balance[creditor] -= transfer
    # Writes the exchange to make.
    print(f"{debtor} pays {transfer / 100:.2f} to {creditor}")
```
```uscita
Total expense 808.00 euros, each 202.00
  Ada      +30.00
  Alan    +218.00
  Grace    -46.00
  Linus   -202.00
Linus pays 202.00 to Alan
Grace pays 30.00 to Ada
Grace pays 16.00 to Alan
```

## Tic-tac-toe against the computer {#tic-tac-toe-against-the-computer}
The computer examines all the possible games and chooses a move that never loses.

```esempio
# A game of tic-tac-toe: X is the person, O is the computer. The computer tries every move until the
# end of the game and keeps the best one: the method is called minimax.

# The eight winning lines: three rows, three columns, two diagonals. The squares are numbered from 0 to 8.
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

# Says who has won, or None if nobody has a line yet.
def winner(grid):
    # Examines one line at a time: a, b, c are its squares.
    for a, b, c in LINES:
        # Three equal signs that are not empty make a line.
        if grid[a] != " " and grid[a] == grid[b] == grid[c]:
            # Returns the winning sign.
            return grid[a]
    # No complete line.
    return None

# The value of a position for the computer: 1 if it wins, −1 if it loses, 0 for a draw.
def value(grid, turn):
    # A game already decided has a known value.
    who = winner(grid)
    # None counts as false: we enter only if there is a winner.
    if who:
        # It is 1 if the computer has won, −1 if the person has won.
        return 1 if who == "O" else -1
    # Without free squares it is a draw.
    if " " not in grid:
        # A draw is worth zero.
        return 0
    # Tries every free square and gathers the values obtained.
    outcomes = [value(grid[:i] + turn + grid[i + 1:], "X" if turn == "O" else "O")
             for i in range(9) if grid[i] == " "]
    # The computer chooses the maximum; it assumes that the person chooses the minimum.
    return max(outcomes) if turn == "O" else min(outcomes)

# Draws the grid, three squares per row.
def draw(grid):
    # An empty line separates a drawing from the previous one.
    print()
    # The rows begin at positions 0, 3 and 6.
    for row in range(0, 9, 3):
        # join() joins three squares with a bar in between.
        print(" | ".join(grid[row:row + 3]))

# The grid is a text of nine spaces; it is the person’s turn.
grid, turn = " " * 9, "X"
# They play as long as nobody wins and there are free squares.
while not winner(grid) and " " in grid:
    # It is the person’s turn.
    if turn == "X":
        # Reads the number of the square, from 1 to 9.
        square = int(input("Square (1-9): ")) - 1
        # A square outside the grid or already taken is not valid: continue goes back to the beginning of the loop.
        if square not in range(9) or grid[square] != " ":
            # Explains why the move is not accepted.
            print("Invalid square")
            # Goes back to the check of the while, with the same turn.
            continue
    else:
        # Among the free squares chooses the one with the highest value.
        free_ones = [i for i in range(9) if grid[i] == " "]
        # max() tries every free square and keeps the one that leads to the highest value.
        square = max(free_ones, key=lambda i: value(grid[:i] + "O" + grid[i + 1:], "X"))
        # The squares are shown from 1 to 9.
        print("The computer chooses", square + 1)
    # Writes the sign in the square and passes the turn.
    grid = grid[:square] + turn + grid[square + 1:]
    # After O it is X’s turn, and vice versa.
    turn = "O" if turn == "X" else "X"
    # Shows the updated grid.
    draw(grid)
# or chooses the second text when there is no winner.
print("The winner is:", winner(grid) or "nobody")
```
```ingresso
1
1
9
8
3
4
```
```uscita
Square (1-9):
X |   |
  |   |
  |   |
The computer chooses 5

X |   |
  | O |
  |   |
Square (1-9): Invalid square
Square (1-9):
X |   |
  | O |
  |   | X
The computer chooses 2

X | O |
  | O |
  |   | X
Square (1-9):
X | O |
  | O |
  | X | X
The computer chooses 7

X | O |
  | O |
O | X | X
Square (1-9):
X | O | X
  | O |
O | X | X
The computer chooses 6

X | O | X
  | O | O
O | X | X
Square (1-9):
X | O | X
X | O | O
O | X | X
The winner is: nobody
```

## A small warehouse {#a-small-warehouse}
Data in a file, checks on the operations, a list of what must be reordered.

```file nome="stock.csv"
article,quantity,minimum,price
screw,240,100,0.05
nut,80,100,0.03
bracket,12,20,1.80
shelf,9,5,14.90
```

```esempio
# Manages the stock of a warehouse: reads it from a file, records the movements, prepares the order.

# csv reads tables written as text; dataclass builds classes made mostly of data.
import csv
# Takes only dataclass from the library.
from dataclasses import dataclass

# The decorator creates by itself the way to build an Article with these four values.
@dataclass
# The name of the class.
class Article:
    # The name and the type of every value.
    name: str
    # The pieces in stock.
    quantity: int
    # The quantity below which it must be reordered.
    minimum: int
    # The price of a piece.
    price: float

    # Takes pieces away, but only if they are there.
    def withdraw(self, pieces):
        # An impossible request becomes an error, which the caller will have to handle.
        if pieces > self.quantity:
            # raise stops the function and reports the error with a message.
            raise ValueError(f"{self.name}: {pieces} requested, {self.quantity} in stock")
        # Updates the quantity.
        self.quantity -= pieces

# Opens the file; with closes it at the end, even if there is an error.
with open("stock.csv", encoding="utf-8") as file:
    # DictReader gives a dictionary per row; int and float turn the texts into numbers.
    warehouse = {r["article"]: Article(r["article"], int(r["quantity"]), int(r["minimum"]), float(r["price"]))
                 # Repeats the construction for every row of the file.
                 for r in csv.DictReader(file)}

# The withdrawals of the day.
for name, pieces in [("screw", 180), ("bracket", 15), ("shelf", 2)]:
    # Tries to withdraw; if it is not possible writes the reason and goes on with the next one.
    try:
        # Calls the function of the article with that name.
        warehouse[name].withdraw(pieces)
        # We arrive here only if the withdrawal succeeded.
        print(f"Withdrawn {pieces} pieces of {name}")
    # Catches the error reported by withdraw.
    except ValueError as error:
        # Writes the message contained in the error.
        print("Refused:", error)

# Keeps the articles that have gone below the minimum.
to_sort = [a for a in warehouse.values() if a.quantity < a.minimum]
# \n starts a new line before the text.
print("\nTo order:")
# For each one asks for enough to go back to twice the minimum.
for a in to_sort:
    # Twice the minimum, less what is already there.
    pieces = 2 * a.minimum - a.quantity
    # The colon in the braces chooses the width and the decimals.
    print(f"  {a.name:8}{pieces:5} pieces{pieces * a.price:9.2f} euros")
# The overall cost of the order.
print(f"Total {sum((2 * a.minimum - a.quantity) * a.price for a in to_sort):.2f} euros")
```
```uscita
Withdrawn 180 pieces of screw
Refused: bracket: 15 requested, 12 in stock
Withdrawn 2 pieces of shelf

To order:
  screw     140 pieces     7.00 euros
  nut       120 pieces     3.60 euros
  bracket    28 pieces    50.40 euros
Total 61.00 euros
```

## Solving a sudoku {#solving-a-sudoku}
Try, check, go back: backtracking search.

```esempio
# Solves a sudoku. In the first empty square it tries an allowed number, then solves the rest; if it
# gets stuck later, it goes back and tries the next number.

# Every text is a row; the point marks an empty square.
schema = """
53..7....
6..195...
.98....6.
8...6...3
4..8.3..1
7...2...6
.6....28.
...419..5
....8..79
""".split()
# Turns every row into a list of numbers: 0 means empty.
grid = [[0 if c == "." else int(c) for c in row] for row in schema]

# The numbers that can be written in a square.
def allowed(r, c):
    # The top left corner of the three by three box.
    r0, c0 = r - r % 3, c - c % 3
    # Gathers what is already present in the row, in the column and in the box.
    present = set(grid[r]) | {grid[i][c] for i in range(9)}
    # Adds the numbers of the box.
    present |= {grid[i][j] for i in range(r0, r0 + 3) for j in range(c0, c0 + 3)}
    # The numbers from 1 to 9 that are missing.
    return [n for n in range(1, 10) if n not in present]

# Counts how many times a number is written.
tests = 0

# Returns True when the scheme is complete.
def solve_it():
    # global makes it possible to change the counter created outside the function.
    global tests
    # Looks for the first empty square.
    for r in range(9):
        # In every row examines the nine columns.
        for c in range(9):
            # Zero means an empty square.
            if grid[r][c] == 0:
                # Tries the allowed numbers one by one.
                for n in allowed(r, c):
                    # Writes the trial number.
                    grid[r][c] = n
                    # Counts it.
                    tests += 1
                    # If the rest can be solved, the number was right.
                    if solve_it():
                        # Tells the caller that the solution is complete.
                        return True
                # No number works: empties the square and tells the caller.
                grid[r][c] = 0
                # The number written earlier was wrong: go back.
                return False
    # There are no empty squares: finished.
    return True

# Starts the search.
solve_it()
# Writes the rows of the solution.
for row in grid:
    # The asterisk passes the elements to print one by one, separated by spaces.
    print(*row)
# Writes how many tests were needed.
print("Numbers written during the search:", tests)
```
```uscita
5 3 4 6 7 8 9 1 2
6 7 2 1 9 5 3 4 8
1 9 8 3 4 2 5 6 7
8 5 9 7 6 1 4 2 3
4 2 6 8 5 3 7 9 1
7 1 3 9 2 4 8 5 6
9 6 1 5 3 7 2 8 4
2 8 7 4 1 9 6 3 5
3 4 5 2 8 6 1 7 9
Numbers written during the search: 4208
```

## An expression calculator {#an-expression-calculator}
How does a program understand that 2 + 3 * 4 is 14? In two steps: dividing the text, then following its structure.

```esempio
# Computes arithmetic expressions written as text, respecting parentheses and precedence. It is the
# work that every language does when it reads a program.

# re looks for parts of text that follow a pattern.
import re

# First step: divides the text into numbers and signs.
def divide(text):
    # A number with decimals if any, or one of the allowed signs.
    return re.findall(r"\d+(?:\.\d+)?|[-+*/()]", text)

# Second step: every function reads a part of the expression and returns its value.
def compute(text):
    # The pieces still to be read.
    pieces = divide(text)

    # The next piece, without removing it; None if they are finished.
    def next_one():
        # pieces counts as false when the list is empty.
        return pieces[0] if pieces else None

    # A sum is made of products separated by + and −.
    def addition():
        # The first product.
        value = product()
        # As long as it finds + or − it reads another product and joins it.
        while next_one() in ("+", "-"):
            # pop(0) removes and returns the first piece.
            sign = pieces.pop(0)
            # Adds or takes away, according to the sign.
            value = value + product() if sign == "+" else value - product()
        # The value of the whole sum.
        return value

    # A product is made of values separated by * and /: it is read first, so it has precedence.
    def product():
        # The first factor.
        value = factor()
        # As long as it finds * or / it reads another factor.
        while next_one() in ("*", "/"):
            # Removes the sign from the list.
            sign = pieces.pop(0)
            # Multiplies or divides.
            value = value * factor() if sign == "*" else value / factor()
        # The value of the whole product.
        return value

    # A factor is a number, a minus sign followed by a factor, or an expression between parentheses.
    def factor():
        # If the pieces are finished, something is missing from the expression.
        if not pieces:
            # Reports the error.
            raise ValueError("incomplete expression")
        # Takes the next piece.
        piece = pieces.pop(0)
        # A minus in front of a value changes its sign.
        if piece == "-":
            # Reads the factor and returns it with the sign changed.
            return -factor()
        # Inside the parentheses it starts again from the sum.
        if piece == "(":
            # Computes what is between the parentheses.
            value = addition()
            # The parenthesis must be closed.
            if not pieces or pieces.pop(0) != ")":
                # Reports the missing parenthesis.
                raise ValueError("a parenthesis is missing")
            # The value between parentheses is used like a number.
            return value
        # Everything else must be a number: float reports an error if it is not.
        return float(piece)

    # Reads the whole expression.
    result = addition()
    # If something is left over, the text was not a correct expression.
    if pieces:
        # Reports the first piece left.
        raise ValueError(f"unexpected sign: {pieces[0]}")
    # Everything has been read: returns the result.
    return result

# Tries some expressions, the last one wrong.
for text in ["2 + 3 * 4", "(2 + 3) * 4", "-7 / (1 + 1)", "10 - 2 - 3", "2 * (3 + 1"]:
    try:
        # Writes the expression and its value.
        print(text, "=", compute(text))
    # Catches the errors reported during the reading.
    except ValueError as error:
        # Writes what is wrong.
        print(text, "->", error)
```
```uscita
2 + 3 * 4 = 14.0
(2 + 3) * 4 = 20.0
-7 / (1 + 1) = -3.5
10 - 2 - 3 = 5.0
2 * (3 + 1 -> a parenthesis is missing
```

## The queue at the supermarket {#the-queue-at-the-supermarket}
A single queue or one queue per register? A simulation gives the answer with numbers.

```esempio
# Compares two ways to organize three registers: a single queue or one queue for each register. The
# same people arrive at the same moments: only the rule changes.

# random produces random numbers, statistics computes means and the like.
import random
# The second module, for the means.
import statistics

# With the same seed the random numbers are always the same.
random.seed(4)
# The number of open registers.
registers = 3
# Prepares one hundred people: the minute of arrival and the minutes they need at the register.
people, now = [], 0
# Repeats one hundred times; the underscore is a name for a value that is not needed.
for _ in range(100):
    # Between one arrival and the next one minute passes on average.
    now += random.expovariate(1)
    # At the register it takes two and a half minutes on average.
    people.append((now, random.expovariate(1 / 2.5)))

# Simulates the day. choose decides which register a person goes to.
def simulate(choose):
    # The minute in which every register will be free.
    free_one = [0] * registers
    # The minutes of waiting are gathered here.
    waits = []
    # Examines the people in order of arrival.
    for arrival, duration in people:
        # Applies the rule it has received.
        register = choose(free_one)
        # Service begins when both the person and the register are there.
        start = max(arrival, free_one[register])
        # The wait is the time between the arrival and the beginning.
        waits.append(start - arrival)
        # The register is busy until the end.
        free_one[register] = start + duration
    # Returns all the waits.
    return waits

# Single queue: go to the first register that becomes free.
single = simulate(lambda free_one: free_one.index(min(free_one)))
# Separate queues: choose a register at random and stay there.
separate = simulate(lambda free_one: random.randrange(registers))
# Summarizes the two results.
for name, waits in [("single queue", single), ("separate queues", separate)]:
    # :5.1f writes a number on five characters with one decimal.
    print(f"{name:15} mean {statistics.mean(waits):5.1f}  maximum {max(waits):5.1f}  "
          f"over 5 minutes {sum(a > 5 for a in waits):3}")
```
```uscita
single queue    mean   0.6  maximum   4.7  over 5 minutes   0
separate queues mean   2.4  maximum  15.1  over 5 minutes  17
```

## What a log tells {#what-a-log-tells}
The lines written by a site, read by a program: those who insist too much can be recognized from the numbers.

```file nome="access.log"
10:01:12 192.0.2.10 GET /home 200
10:01:15 198.51.100.7 POST /login 401
10:01:16 198.51.100.7 POST /login 401
10:01:18 192.0.2.10 GET /courses 200
10:01:19 198.51.100.7 POST /login 401
10:01:21 203.0.113.5 GET /home 200
10:01:22 198.51.100.7 POST /login 401
unreadable line
10:01:40 203.0.113.5 POST /login 401
10:01:52 203.0.113.5 POST /login 200
10:02:03 192.0.2.10 GET /old 404
```

```esempio
# Reads the access log of a site and reports the addresses that get the password wrong too many times.
# It is one of the checks with which an administrator recognizes those who try to guess credentials.

# Counter counts, defaultdict creates by itself the initial value of a new key, re recognizes a pattern.
import re
# The two collections needed to count and group.
from collections import Counter, defaultdict

# The pattern of a line: time, address, method, page, code. Every part between parentheses has a name.
SCHEMA = re.compile(r"(?P<time>[\d:]{8}) (?P<ip>[\d.]+) (?P<method>[A-Z]+) (?P<page>\S+) (?P<code>\d{3})")

# The response codes, the failed accesses per address and the lines not recognized.
codes, failed, discarded = Counter(), defaultdict(list), 0
# Opens the file; with will close it.
with open("access.log", encoding="utf-8") as log:
    # The file is gone through one line at a time, so it can be very long.
    for row in log:
        # fullmatch() requires the whole line to follow the pattern; strip() removes the line break.
        found = SCHEMA.fullmatch(row.strip())
        # A spoiled line is counted and skipped: incoming data are never guaranteed.
        if not found:
            # Adds one to the discarded lines.
            discarded += 1
            # Goes to the next line.
            continue
        # Counts the response code.
        codes[found["code"]] += 1
        # 401 means: credentials refused.
        if found["page"] == "/login" and found["code"] == "401":
            # Keeps the time of the attempt under its address.
            failed[found["ip"]].append(found["time"])

# The general picture.
print("Responses:", dict(codes), "- discarded lines:", discarded)
# Decides the threshold beyond which an address deserves attention.
THRESHOLD = 3
# Examines one address at a time.
for ip, times in failed.items():
    # A single error can be a distraction; many in a few seconds cannot.
    verdict = "to be checked" if len(times) >= THRESHOLD else "normal"
    # Writes the report; [0] is the first time, [-1] the last one.
    print(f"{ip}  failed accesses: {len(times)}, from {times[0]} to {times[-1]}, {verdict}")
```
```uscita
Responses: {'200': 4, '401': 5, '404': 1} - discarded lines: 1
198.51.100.7  failed accesses: 4, from 10:01:15 to 10:01:22, to be checked
203.0.113.5  failed accesses: 1, from 10:01:40 to 10:01:40, normal
```

## A diary you question in words {#a-diary-you-question-in-words}
A program with commands: it reads, understands, executes, and does not stop at an error.

```esempio
# A diary with four commands: add, show, done, end. It shows how to build a program that holds a
# dialogue: a loop, a command, a function for each command.

# date represents a day of the calendar.
from datetime import date

# Every appointment is a dictionary; the list contains them all.
appointments = []

# Adds an appointment: the first word is the date, the rest is the text.
def add(remainder):
    # partition() divides at the first space into three parts: before, space, after.
    day, _, text = remainder.partition(" ")
    # fromisoformat() accepts only real dates, written like 2027-01-15.
    appointments.append({"day": date.fromisoformat(day), "text": text, "done": False})
    # Keeps the list in order of date.
    appointments.sort(key=lambda i: i["day"])
    # Confirms.
    print("Added")

# Shows the appointments with their number, starting from 1.
def show(_):
    # A title for the list.
    print("Appointments:")
    # enumerate() counts starting from 1.
    for number, i in enumerate(appointments, 1):
        # A filled box for what is already done.
        print(f"{number}. [{'x' if i['done'] else ' '}] {i['day']:%d/%m} {i['text']}")

# Marks the appointment with that number as done.
def done(remainder):
    # Turns the text into a number; if it is not one, int() reports an error.
    number = int(remainder)
    # In Python position −1 is the last one: without this check zero would mark the wrong appointment.
    if number < 1:
        # Reports a number that does not exist.
        raise IndexError
    # Lists start from 0, the list shown from 1: this is why one is taken away.
    appointments[number - 1]["done"] = True
    # Confirms.
    print("Marked")

# A dictionary links every word to the function that executes it.
commands = {"add": add, "show": show, "done": done}
# A loop without end: the command end will lead out of it.
while True:
    # Divides what has been written into command and remainder.
    command, _, remainder = input("> ").strip().partition(" ")
    # The command that closes the program.
    if command == "end":
        # Leaves the loop.
        break
    # A command that does not exist, an impossible date or a wrong number produce a message and the program goes on.
    try:
        # Looks for the function in the dictionary and calls it with the rest of the line.
        commands[command](remainder)
    # KeyError: the dictionary has no command with that name.
    except KeyError:
        # Reminds which commands exist.
        print("Commands:", ", ".join(commands), "or end")
    # ValueError: date or number badly written. IndexError: number that is not in the list.
    except (ValueError, IndexError):
        # Repeats what was not understood.
        print("I did not understand:", remainder)
# At the end counts what is left.
print("Still to do:", sum(not i["done"] for i in appointments))
```
```ingresso
add 2027-02-10 deliver report
add 2027-01-15 physics exam
add 2027-02-30 day that does not exist
print
show
done 1
done 9
show
end
```
```uscita
> Added
> Added
> I did not understand: 2027-02-30 day that does not exist
> Commands: add, show, done or end
> Appointments:
1. [ ] 15/01 physics exam
2. [ ] 10/02 deliver report
> Marked
> I did not understand: 9
> Appointments:
1. [x] 15/01 physics exam
2. [ ] 10/02 deliver report
> Still to do: 1
```

## A maze generated and solved {#a-maze-generated-and-solved}
Two algorithms that work together: one digs the corridors, the other finds the exit.

```esempio
# Builds a random maze and finds the way from the entrance to the exit.

# deque is a queue that is fast at both ends.
import random
# Takes deque from the module collections.
from collections import deque

# With the same seed the maze is always the same.
random.seed(11)
# Odd sizes, so that a wall always remains between two corridors.
ROWS, COLUMNS = 11, 31
# It starts from a full block: # is a wall.
plan = [["#"] * COLUMNS for _ in range(ROWS)]

# Digs starting from a cell: the stack remembers the way already covered.
stack = [(1, 1)]
# Digs the first cell.
plan[1][1] = " "
# Goes on as long as there is a cell to start again from.
while stack:
    # The cell on top of the stack.
    r, c = stack[-1]
    # The cells two steps away that are still full.
    neighbors = [(r + a, c + b) for a, b in ((-2, 0), (2, 0), (0, -2), (0, 2))
              if 0 < r + a < ROWS and 0 < c + b < COLUMNS and plan[r + a][c + b] == "#"]
    # There is at least one direction to dig in.
    if neighbors:
        # Chooses one at random, opens the wall in between and moves there.
        r2, c2 = random.choice(neighbors)
        # Opens together the wall in between and the new cell.
        plan[(r + r2) // 2][(c + c2) // 2] = plan[r2][c2] = " "
        # Moves there by putting it on top of the stack.
        stack.append((r2, c2))
    else:
        # Dead end: goes back to the previous cell.
        stack.pop()

# Now looks for the way: explores the neighbors first, then the more distant cells.
origin, destination = (1, 1), (ROWS - 2, COLUMNS - 2)
# For every cell reached remembers where it was reached from.
came_from, queue = {origin: None}, deque([origin])
# Goes on as long as there are cells to explore.
while queue:
    # Takes the cell that has been waiting longest.
    r, c = queue.popleft()
    # Tries the four directions.
    for cell in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
        # Adds only corridors never seen.
        if plan[cell[0]][cell[1]] == " " and cell not in came_from:
            # Remembers where it came from.
            came_from[cell] = (r, c)
            # It will explore it later.
            queue.append(cell)

# Goes back from the destination to the origin and marks the way with points.
cell, steps = destination, 0
# The origin comes from no cell: with None the loop ends.
while cell:
    # Marks the cell with a point.
    plan[cell[0]][cell[1]] = "."
    # Goes to the previous cell and counts a step.
    cell, steps = came_from[cell], steps + 1
# Draws the result.
for row in plan:
    # Joins the characters of a row and writes them.
    print("".join(row))
# Writes the length of the way.
print("Cells covered:", steps)
```
```uscita
###############################
#.......#  .....#.............#
#######.# #.###.#.###########.#
#     #.# #...#.#.#...#     #.#
##### #.### #.#.#.#.#.### # #.#
#   # #...# #.#.#...#...# # #.#
# # # ###.###.#.# #####.# ###.#
# #     #.....#.# #...#.# #...#
# #############.###.#.#.# #.###
#              .....#...#  ...#
###############################
Cells covered: 93
```

## An invented language {#an-invented-language}
An interpreter reads the instructions one at a time and executes them: it is what Python does with your program.

```esempio
# An interpreter for a tiny language, with five instructions. It shows what an interpreter does: it
# reads a line, understands the instruction, updates the memory, goes to the next line.

# The program to run, written in the invented language: it computes the factorial of 5.
program = """
put n 5
put f 1
multiply f n
add n -1
jump_if n 2
write f
""".strip().splitlines()

# The memory: a number corresponds to every name.
memory = {}
# The number of the line to execute, like the program counter of a processor.
row = 0
# Counts the instructions carried out.
executed = 0

# An operand can be a number or the name of a variable.
def value(text):
    # lstrip removes the minus sign before checking whether only digits are left.
    return int(text) if text.lstrip("-").isdigit() else memory[text]

# Repeats as long as there are lines.
while row < len(program):
    # Divides the line into words: the first is the instruction, the others the operands.
    instruction, *operands = program[row].split()
    # Goes at once to the next line; a jump may change this number.
    row += 1
    # Counts this instruction.
    executed += 1
    # match compares the instruction with the expected cases.
    match instruction:
        # Gives a name a value.
        case "put":
            # The first operand is the name, the second the value.
            memory[operands[0]] = value(operands[1])
        # Adds a value.
        case "add":
            # += adds to the value that is there.
            memory[operands[0]] += value(operands[1])
        # Multiplies by a value.
        case "multiply":
            # *= multiplies the value that is there.
            memory[operands[0]] *= value(operands[1])
        # Goes back to the given line if the value is greater than zero: this is how a loop is born.
        case "jump_if":
            # Checks the condition.
            if value(operands[0]) > 0:
                # Changes the next line to execute.
                row = int(operands[1])
        # Shows a value.
        case "write":
            # Shows the requested value.
            print("The program writes", value(operands[0]))
        # Any other word is an error.
        case _:
            # Stops the interpreter and says on which line the error is.
            raise SyntaxError(f"line {row}: unknown instruction {instruction}")

# Because of the loop, the instructions executed are more than the lines written.
print("Lines of the program:", len(program), "- instructions executed:", executed)
# The content of the memory at the end.
print("Final memory:", memory)
```
```uscita
The program writes 120
Lines of the program: 6 - instructions executed: 18
Final memory: {'n': 0, 'f': 120}
```
