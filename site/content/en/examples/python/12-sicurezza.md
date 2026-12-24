---
titolo: Secure code
obiettivo: Passwords, fingerprints, data that come from outside: the right choices on a small scale.
---

## Fingerprint of a text {#fingerprint-of-a-text}
A hash function reduces any text to 256 bits, half of which are shown here. A single different letter changes about one bit in two, and there is no way back from the fingerprint to the text.

```esempio
# Computes the fingerprint of two almost equal texts: one letter is enough to change it completely.

# Loads the module that computes fingerprints.
import hashlib

# Takes the two texts, one at a time.
for text in ("contract", "contrast"):
    # encode() gives the bytes of the text, sha256() the fingerprint, hexdigest() writes it in base 16. Shows 32 of its digits.
    print(hashlib.sha256(text.encode()).hexdigest()[:32])
```
```uscita
cc8321d6375c494d043fdd0260f21bc0
3426125bf109d4bb9ab5d64b07e07fe5
```

## Keeping a password {#keeping-a-password}
What is kept is a fingerprint that is slow to compute and different for every user thanks to the salt: whoever steals the archive has to try one password at a time. The function is PBKDF2; in a real program the library provides it, with `hashlib.pbkdf2_hmac`.

```esempio
# Keeps a password so that whoever steals the archive cannot read it. In place of the password it
# saves a fingerprint obtained with thousands of steps, slow to repeat for anyone who tries to guess.

# hmac computes fingerprints with a key.
import hmac
# secrets gives unpredictable values.
import secrets

# Receives the password, a random value called salt and the number of iterations, loops.
def fingerprint(password, salt, loops=5_000):
    # The first step uses the password and the salt.
    block = u = hmac.digest(password.encode(), salt + b"\0\0\0\1", "sha256")
    # Repeats for all the other iterations.
    for _ in range(loops - 1):
        # Every step starts from the result of the previous one.
        u = hmac.digest(password.encode(), u, "sha256")
        # ^ combines the bytes of the two results.
        block = bytes(a ^ b for a, b in zip(block, u))
    # Returns the final fingerprint.
    return block

# Checks a password written by someone who wants to enter.
def verify(password, salt, stored):
    # Repeats the calculation and compares the fingerprints, always taking the same time.
    return hmac.compare_digest(fingerprint(password, salt), stored)

# A new salt for every person: two equal passwords will have different fingerprints.
salt = secrets.token_bytes(16)
# Keeps the fingerprint.
stored = fingerprint("three cats in the garden", salt)
# The right password is accepted.
print(verify("three cats in the garden", salt, stored))
# A wrong one is refused.
print(verify("123456", salt, stored))
```
```uscita
True
False
```

## Unpredictable codes {#unpredictable-codes}
`secrets` uses the generator of the operating system. `random` is predictable: it is fine for games, never for access codes.

```esempio
# Generates a code that nobody can predict.

# secrets is suitable for secrets; random is not, because its numbers can be reconstructed.
import secrets

# Chooses ten characters from a list without those that are easily confused, such as O and 0.
code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(10))
# Checks the length and that there are only letters and digits.
print(len(code), code.isalnum())
# token_urlsafe() gives a code suitable for a web address; here it shows its length.
print(len(secrets.token_urlsafe(32)))
```
```uscita
10 True
43
```

## Checking what arrives {#checking-what-arrives}
Describe what is allowed and refuse everything else.

```esempio
# Accepts a username only if it has the expected form.

# Loads the module of regular expressions.
import re

# The function receives the text to check.
def username(text):
    # It must begin with a lowercase letter and have from 3 to 16 characters among letters, digits and underscores.
    if not re.fullmatch(r"[a-z][a-z0-9_]{2,15}", text):
        # Otherwise reports an error.
        raise ValueError("invalid name")
    # If it is fine, returns the name.
    return text

# Tries three names: the second one is too short, the third contains a command for a database.
for test in ("ada_1815", "x", "ada'; --"):
    try:
        # Tries to accept it.
        print(username(test), "accepted")
    # Catches the error.
    except ValueError as error:
        # Writes the refused name and the reason.
        print(repr(test), error)
```
```uscita
ada_1815 accepted
'x' invalid name
"ada'; --" invalid name
```

## Requests to a database {#requests-to-a-database}
When the text of the user is pasted into the request, an apostrophe changes the meaning of the request. With the placeholder it remains a piece of data.

```esempio
# Shows how a malicious text can change a request to a database, and how to prevent it.

# Loads the module for databases.
import sqlite3

# Creates a database in memory.
db = sqlite3.connect(":memory:")
# Creates the table of the users.
db.execute("CREATE TABLE users (name TEXT, balance INTEGER)")
# Inserts two users.
db.executemany("INSERT INTO users VALUES (?, ?)", [("ada", 10), ("alan", 20)])
# The text written by the attacker: it contains a piece of command.
text = "nobody' OR '1'='1"
# Pasted into the request, the piece becomes part of the command and the condition is always true.
pasted = db.execute("SELECT name FROM users WHERE name = '" + text + "'").fetchall()
# With ? the text remains a piece of data: the database looks for a user with exactly that name.
separated = db.execute("SELECT name FROM users WHERE name = ?", (text,)).fetchall()
# The first request reveals all the users.
print("pasted:", pasted)
# The second one finds nobody, as it should.
print("separate:", separated)
```
```uscita
pasted: [('ada',), ('alan',)]
separate: []
```

## A path that leaves the folder {#a-path-that-leaves-the-folder}
The name chosen by the user can contain `..`: after resolving it, check that it is still in the allowed folder.

```esempio
# Prevents anyone who asks for a file from leaving the public folder with the two points that go up.

# Path works with the paths of files.
from pathlib import Path

# The only allowed folder.
FOLDER = Path("/data/public")

# The function receives the requested name.
def path(name):
    # resolve() computes where the path really leads, after resolving the “..”.
    chosen = (FOLDER / name).resolve()
    # Checks that it is still inside the folder.
    if not chosen.is_relative_to(FOLDER):
        # Otherwise reports an error.
        raise PermissionError("outside the folder")
    # Returns the checked path.
    return chosen

# A normal request.
print(path("guide.txt"))
try:
    # A request that tries to go up.
    print(path("../../etc/passwd"))
# Catches the error.
except PermissionError as error:
    # Writes the reason.
    print(error)
```
```uscita
/data/public/guide.txt
outside the folder
```

## A message that cannot be altered {#a-message-that-cannot-be-altered}
The HMAC code depends on the message and on a secret key: whoever changes the message cannot compute it again.

```esempio
# Adds to a message a signature that can be computed only by knowing the key: every change is discovered.

# hashlib contains the SHA-256 method.
import hashlib
# hmac puts together the method and the key.
import hmac

# The key, known to whoever writes and whoever receives. The b in front marks bytes.
key = b"shared key for the example"

# The function receives the message.
def signature(message):
    # Returns the signature, written in base 16.
    return hmac.new(key, message.encode(), hashlib.sha256).hexdigest()

# Signs a message with an amount of 100.
code = signature("amount=100")
# The original message matches the signature.
print(hmac.compare_digest(code, signature("amount=100")))
# The changed message does not.
print(hmac.compare_digest(code, signature("amount=900")))
```
```uscita
True
False
```

## Reading data without running them {#reading-data-without-running-them}
`eval` runs any expression. `ast.literal_eval` accepts only values: numbers, texts, lists, dictionaries.

```esempio
# Reads data written as text without running what they contain.

# Loads the module that analyzes the text of a program.
import ast

# literal_eval() accepts only values: numbers, texts, lists, dictionaries.
print(ast.literal_eval("[1, 2, {'a': 3}]"))
try:
    # A text that calls a function is refused; eval() would have run it.
    ast.literal_eval("__import__('os').getcwd()")
# Catches the error.
except ValueError:
    # Gives the reason.
    print("refused: it contains a call")
```
```uscita
[1, 2, {'a': 3}]
refused: it contains a call
```
