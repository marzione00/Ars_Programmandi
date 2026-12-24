---
titolo: Building the tools
obiettivo: Vectors, hash tables, caches and memory management written by hand, to understand how the ready-made ones work.
---

## A vector that grows {#a-vector-that-grows}
What std::vector does behind the scenes: asking for space, copying, freeing.

```esempio
// Builds a minimal version of std::vector for integers. It shows when memory is requested, copied and
// given back.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds pair and the tools to move values.
#include <utility>

// The class puts together the data and the operations allowed.
class Vector {
    // The address of the data, how many there are and how many fit.
    int* data = nullptr;
    // How many values there are and how many fit.
    int how_many = 0, space = 0;

public:
    // The constructor without arguments: it uses the values written above.
    Vector() = default;
    // Whoever owns memory must decide what copying it means: here the copy is forbidden.
    Vector(const Vector&) = delete;
    // Also forbids assignment from another Vector.
    Vector& operator=(const Vector&) = delete;
    // The destructor is called by itself when the object ends: it gives the memory back.
    ~Vector() {
        // Says so on the screen.
        std::cout << "Frees " << space << " places\n";
        // delete[] gives back an array requested with new[].
        delete[] data;
    }
    // Adds a value at the end.
    void add(int value) {
        // There is no more room.
        if (how_many == space) {
            // The space is finished: it asks for twice as much, so that copies stay rare.
            int new_space = space ? 2 * space : 1;
            // new asks the heap for memory and gives its address.
            int* new_items = new int[new_space];
            // Copies the values to the new place.
            for (int i = 0; i < how_many; ++i) new_items[i] = data[i];
            // Tells what has happened.
            std::cout << "From " << space << " to " << new_space << " places, copied " << how_many << '\n';
            // Gives back the old memory and remembers the new one.
            delete[] data;
            // From here on the data are in the new place.
            data = new_items;
            // Remembers the new limit.
            space = new_space;
        }
        // Writes the value in the first free place, then increases the count.
        data[how_many++] = value;
    }
    // Makes it possible to write v[i]; const promises not to change the object.
    int operator[](int i) const { return data[i]; }
    // How many values it contains.
    int size() const { return how_many; }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates an empty vector.
    Vector v;
    // Nine additions, five requests for memory.
    for (int i = 1; i <= 9; ++i) v.add(i * i);
    // Adds the values with the syntax of an ordinary vector.
    int total = 0;
    // Reads every value and adds it.
    for (int i = 0; i < v.size(); ++i) total += v[i];
    // Writes the result.
    std::cout << "Sum of the squares " << total << '\n';
    // Here v ends and the destructor frees the memory.
}
```
```uscita
From 0 to 1 places, copied 0
From 1 to 2 places, copied 1
From 2 to 4 places, copied 2
From 4 to 8 places, copied 4
From 8 to 16 places, copied 8
Sum of the squares 285
Frees 16 places
```

## A hash table {#a-hash-table}
Finding a word without searching for it: the text itself says which drawer to look in.

```esempio
// Builds a hash table: from every word it computes a number, which gives the drawer to keep it in.
// This way a search looks at very few elements even when the table is large.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds pair and the tools to move values.
#include <utility>
// Adds vector, a list that can grow.
#include <vector>

// The class of the table.
class Table {
    // Every drawer is a small list of pairs: two words can end up in the same one.
    std::vector<std::vector<std::pair<std::string, int>>> drawers;

public:
    // Prepares the number of drawers requested.
    explicit Table(int how_many) : drawers(how_many) {}
    // Turns a text into a drawer number. The result depends on every letter and on its position.
    std::size_t drawer(const std::string& key) const {
        // An unsigned type: if the number goes over the maximum it starts again from zero, without errors.
        unsigned h = 0;
        // Multiplies by 31 and adds the code of the letter.
        for (unsigned char c : key) h = h * 31 + c;
        // The remainder of the division gives a drawer that exists.
        return h % drawers.size();
    }
    // Returns the value of a key; if it is missing creates it equal to zero, as std::map does.
    int& operator[](const std::string& key) {
        // Finds the drawer; the sign & avoids copying it.
        auto& here = drawers[drawer(key)];
        // In the drawer it compares the few keys present.
        for (auto& [k, value] : here)
            // Found: gives its value.
            if (k == key) return value;
        // It was not there: adds it with the value zero.
        here.push_back({key, 0});
        // Returns the value just created.
        return here.back().second;
    }
    // Shows the content, one drawer per line.
    void show() const {
        // Goes through the drawers.
        for (std::size_t i = 0; i < drawers.size(); ++i) {
            // Writes the number of the drawer.
            std::cout << i << ':';
            // Writes the pairs it contains.
            for (const auto& [k, value] : drawers[i]) std::cout << ' ' << k << '=' << value;
            // Starts a new line.
            std::cout << '\n';
        }
    }
};

// The program begins here: main is the first function to run.
int main() {
    // A table with five drawers.
    Table age(5);
    // The same square brackets are used to write and to read.
    age["Ada"] = 36;
    // Adds a second name.
    age["Alan"] = 41;
    // A third one.
    age["Grace"] = 85;
    // A fourth one.
    age["Linus"] = 54;
    // Increases Ada’s value by one.
    ++age["Ada"];
    // Reads a value and says which drawer it is in.
    std::cout << "Ada: " << age["Ada"] << ", in drawer " << age.drawer("Ada") << '\n';
    // Different names can share a drawer: this is called a collision.
    age.show();
}
```
```uscita
Ada: 37, in drawer 2
0: Alan=41
1:
2: Ada=37 Grace=85
3: Linus=54
4:
```

## A cache that forgets {#a-cache-that-forgets}
Keeping the last results used and dropping the oldest one, as programs and processors do.

```esempio
// Builds a cache with three places: when it is full, the element unused for the longest time leaves.
// The method is called LRU, from least recently used.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds list, a list of linked elements.
#include <list>
// Adds string, the type of texts.
#include <string>
// Adds unordered_map, a fast dictionary without order.
#include <unordered_map>

// The class of the cache.
class Cache {
    // The list goes from the most recent page to the oldest.
    std::list<std::string> order;
    // For every page remembers its position in the list, so that it is found at once.
    std::unordered_map<std::string, std::list<std::string>::iterator> where;
    // How many pages it can contain.
    std::size_t seats;

public:
    // The constructor receives the number of places.
    explicit Cache(std::size_t n) : seats(n) {}
    // Asks for a page: true if it was already present.
    bool ask(const std::string& page) {
        // Looks for the page.
        auto found = where.find(page);
        // end() means “not found”: here it has been found.
        if (found != where.end()) {
            // It is there: splice() moves it to the front by changing only the links, without copies.
            order.splice(order.begin(), order, found->second);
            // It was present.
            return true;
        }
        // It is not there: if the cache is full removes the last one.
        if (order.size() == seats) {
            // back() is the least recent page: forgets it…
            where.erase(order.back());
            // … and removes it from the list.
            order.pop_back();
        }
        // Puts the new one at the front and remembers its position.
        order.push_front(page);
        // Remembers where it is.
        where[page] = order.begin();
        // It was not present.
        return false;
    }
    // Writes the content, from the most recent.
    void show() const {
        // Writes the pages in order.
        for (const auto& page : order) std::cout << ' ' << page;
        // Starts a new line.
        std::cout << '\n';
    }
};

// The program begins here: main is the first function to run.
int main() {
    // A cache with three places.
    Cache cache(3);
    // How many pages were already present and how many have been requested.
    int present = 0, requests = 0;
    // A sequence of visited pages.
    for (std::string page : {"home", "courses", "home", "timetable", "rooms", "home", "courses"}) {
        // Asks the cache for the page.
        bool was_there = cache.ask(page);
        // A bool value is 1 or 0, so it can be added.
        present += was_there;
        // Counts the request.
        ++requests;
        // The question mark chooses between two texts.
        std::cout << page << (was_there ? " present ->" : " loaded ->");
        // Shows the content.
        cache.show();
    }
    // Writes the balance.
    std::cout << present << " requests out of " << requests << " avoided\n";
}
```
```uscita
home loaded -> home
courses loaded -> courses home
home present -> home courses
timetable loaded -> timetable home courses
rooms loaded -> rooms timetable home
home present -> home rooms timetable
courses loaded -> courses home rooms
2 requests out of 7 avoided
```

## Who assigns the memory {#who-assigns-the-memory}
Behind every new there is a program that keeps track of the free spaces. Here is a miniature one.

```esempio
// Simulates the memory manager: it assigns blocks, frees them and joins neighboring spaces. It uses
// the rule of the first sufficient space.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds list, a list of linked elements.
#include <list>
// Adds string, the type of texts.
#include <string>

// A segment of memory: where it begins, how long it is, who it belongs to. The point means free.
struct Segment { int start; int long_text; char from_who; };

// The class of the manager.
class Memory {
    // At the beginning there is a single free segment of 24 bytes.
    std::list<Segment> segments{{0, 24, '.'}};

public:
    // Looks for a large enough free segment and assigns a part of it.
    bool ask(char who, int byte) {
        // Examines the segments from the first to the last.
        for (auto t = segments.begin(); t != segments.end(); ++t) {
            // Skips those that are taken and those that are too short.
            if (t->from_who != '.' || t->long_text < byte) continue;
            // If space is left over, the rest becomes a new free segment right after; std::next() gives the next position.
            if (t->long_text > byte) segments.insert(std::next(t), {t->start + byte, t->long_text - byte, '.'});
            // The segment found changes owner.
            t->long_text = byte;
            // Now it belongs to whoever asked for it.
            t->from_who = who;
            // The request succeeded.
            return true;
        }
        // No segment was suitable.
        return false;
    }
    // Frees the block of its owner.
    void free_one(char who) {
        // Looks for the segments of that owner.
        for (auto& t : segments)
            // The point marks them as free.
            if (t.from_who == who) t.from_who = '.';
        // Joins two neighboring free segments, otherwise fragments that are too small would remain.
        for (auto t = segments.begin(); std::next(t) != segments.end();) {
            // The next segment.
            auto after = std::next(t);
            // Are they both free?
            if (t->from_who == '.' && after->from_who == '.') {
                // The first absorbs the length of the second…
                t->long_text += after->long_text;
                // … which disappears from the list.
                segments.erase(after);
            // Otherwise goes to the next one.
            } else ++t;
        }
    }
    // Draws the memory, one character per byte.
    void show(const std::string& action) const {
        // The left edge.
        std::cout << '|';
        // Repeats the letter of the owner for the length of the segment.
        for (const auto& t : segments) std::cout << std::string(t.long_text, t.from_who);
        // The right edge and the explanation.
        std::cout << "| " << action << '\n';
    }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates the memory.
    Memory m;
    // Shows the initial situation.
    m.show("all free");
    // Three requests, one after the other.
    m.ask('a', 8); m.ask('b', 6); m.ask('c', 6);
    // Shows the three blocks.
    m.show("a, b, c obtain space");
    // The middle block becomes free again.
    m.free_one('b');
    // Shows the gap it has left.
    m.show("b frees its block");
    // There are 10 free bytes, but divided into two parts: the request fails.
    std::cout << (m.ask('d', 9) ? "d obtains 9 bytes\n" : "d asks for 9 bytes: no single space is large enough\n");
    // The last block becomes free again too.
    m.free_one('c');
    // Shows the joined space.
    m.show("c frees its block too: neighboring spaces join");
    // Now the same request succeeds.
    m.ask('d', 9);
    // Shows the result.
    m.show("d obtains 9 bytes");
}
```
```uscita
|........................| all free
|aaaaaaaabbbbbbcccccc....| a, b, c obtain space
|aaaaaaaa......cccccc....| b frees its block
d asks for 9 bytes: no single space is large enough
|aaaaaaaa................| c frees its block too: neighboring spaces join
|aaaaaaaaddddddddd.......| d obtains 9 bytes
```

## Reading a configuration file {#reading-a-configuration-file}
Every value that arrives from outside is checked before being used.

```file nome="server.conf"
# settings of the server
port = 8080
attempts = 5
name = laboratory
wait = -3
limit = 99999999999
without equals
```

```esempio
// Reads a configuration file and accepts only known values within the limits. A wrong file produces
// clear messages, never unexpected behavior.

// Adds the checked conversions between text and number.
#include <charconv>
// Adds reading and writing files.
#include <fstream>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds map, which links a value to every key.
#include <map>
// Adds optional, a value that may be missing.
#include <optional>
// Adds string, the type of texts.
#include <string>

// Removes the spaces at the beginning and at the end.
std::string trim(const std::string& text) {
    // The first and the last character that are not spaces.
    auto first = text.find_first_not_of(" \t\r"), last = text.find_last_not_of(" \t\r");
    // npos means “not found”: the text was made only of spaces.
    return first == std::string::npos ? "" : text.substr(first, last - first + 1);
}

// Converts a text into an integer, or returns nothing.
std::optional<int> whole(const std::string& text) {
    // The number will go here.
    int value = 0;
    // from_chars() reports both foreign characters and numbers that are too large.
    auto [finish, error] = std::from_chars(text.data(), text.data() + text.size(), value);
    // An error, or characters left over, mean that it was not an integer.
    if (error != std::errc() || finish != text.data() + text.size()) return std::nullopt;
    // The number read.
    return value;
}

// The program begins here: main is the first function to run.
int main() {
    // The numeric keys allowed, with the minimum and the maximum of each.
    struct Limits { int smallest, largest; };
    // For every key the accepted values.
    const std::map<std::string, Limits> allowed_ones{{"port", {1024, 65535}}, {"attempts", {1, 10}}, {"wait", {0, 60}}, {"limit", {1, 100000}}};
    // The initial values hold when the file says nothing else or says something wrong.
    std::map<std::string, int> values{{"port", 8000}, {"attempts", 3}, {"wait", 10}, {"limit", 1000}};

    // Opens the file to read it.
    std::ifstream file("server.conf");
    // The number of the line, useful in the messages.
    int number = 0;
    // Reads one line at a time to the end.
    for (std::string row; std::getline(file, row);) {
        // Counts it.
        ++number;
        // Removes the spaces around.
        row = trim(row);
        // Skips the empty lines and the comments.
        if (row.empty() || row[0] == '#') continue;
        // Divides the line at the first equals sign.
        auto same = row.find('=');
        // npos: there is no equals sign in the line.
        if (same == std::string::npos) { std::cout << "line " << number << ": the sign = is missing\n"; continue; }
        // Takes what comes before and what comes after.
        std::string key = trim(row.substr(0, same)), text = trim(row.substr(same + 1));
        // An unknown key could be a typing error: it must be said.
        auto allowed = allowed_ones.find(key);
        // Reports the line and goes to the next one.
        if (allowed == allowed_ones.end()) { std::cout << "line " << number << ": " << key << " is not a numeric setting\n"; continue; }
        // Tries to read the number.
        auto value = whole(text);
        // The value must be an integer and be within the limits.
        if (!value || *value < allowed->second.smallest || *value > allowed->second.largest) {
            // Says which values are allowed.
            std::cout << "line " << number << ": " << key << " must be between " << allowed->second.smallest << " and " << allowed->second.largest << '\n';
            // The wrong value is ignored: the initial one stays.
            continue;
        }
        // The value is good: it replaces the initial one.
        values[key] = *value;
    }
    // The final configuration: accepted values and initial values.
    for (const auto& [key, value] : values) std::cout << key << " = " << value << '\n';
}
```
```uscita
line 4: name is not a numeric setting
line 5: wait must be between 0 and 60
line 6: limit must be between 1 and 100000
line 7: the sign = is missing
attempts = 5
limit = 1000
port = 8080
wait = 10
```
