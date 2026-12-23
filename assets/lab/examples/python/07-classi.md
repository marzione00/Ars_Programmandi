---
titolo: Classi e oggetti
obiettivo: Riunire dati e operazioni, estendere una classe, scrivere tipi propri.
---

## Conto corrente {#conto}
L’oggetto conserva il saldo e controlla ogni operazione.

```esempio
class Conto:
    def __init__(self, titolare):
        self.titolare = titolare
        self.saldo = 0

    def versa(self, importo):
        if importo <= 0:
            raise ValueError("importo non valido")
        self.saldo += importo

    def preleva(self, importo):
        if importo > self.saldo:
            return False
        self.saldo -= importo
        return True

conto = Conto("Ada")
conto.versa(100)
print(conto.preleva(30), conto.saldo)
print(conto.preleva(500), conto.saldo)
```
```uscita
True 70
False 70
```

## Classi di dati {#dataclass}
`@dataclass` scrive da sé il costruttore, il confronto e la rappresentazione.

```esempio
from dataclasses import dataclass

@dataclass(order=True)
class Libro:
    anno: int
    titolo: str

libri = [Libro(1979, "Gödel, Escher, Bach"), Libro(1950, "Flatlandia")]
print(sorted(libri)[0])
print(Libro(1950, "Flatlandia") == libri[1])
```
```uscita
Libro(anno=1950, titolo='Flatlandia')
True
```

## Ereditarietà {#eredita}
Le classi derivate riscrivono il metodo `area`; il ciclo non deve sapere di quale figura si tratta.

```esempio
import math

class Figura:
    def area(self):
        raise NotImplementedError

class Cerchio(Figura):
    def __init__(self, raggio):
        self.raggio = raggio
    def area(self):
        return math.pi * self.raggio ** 2

class Rettangolo(Figura):
    def __init__(self, base, altezza):
        self.base, self.altezza = base, altezza
    def area(self):
        return self.base * self.altezza

for figura in (Cerchio(1), Rettangolo(3, 4)):
    print(type(figura).__name__, round(figura.area(), 3))
```
```uscita
Cerchio 3.142
Rettangolo 12
```

## Operatori su un tipo proprio {#vettore}
I metodi con due trattini bassi danno un significato a `+`, `*` e `print`.

```esempio
class Vettore:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, altro):
        return Vettore(self.x + altro.x, self.y + altro.y)
    def __mul__(self, k):
        return Vettore(self.x * k, self.y * k)
    def __repr__(self):
        return f"({self.x}, {self.y})"

a = Vettore(1, 2)
b = Vettore(3, -1)
print(a + b, a * 10)
```
```uscita
(4, 1) (10, 20)
```

## Proprietà calcolate {#property}
`@property` si usa come una variabile, ma il valore viene calcolato e controllato.

```esempio
class Termometro:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, valore):
        if valore < -273.15:
            raise ValueError("sotto lo zero assoluto")
        self._celsius = valore

    @property
    def kelvin(self):
        return self._celsius + 273.15

t = Termometro(20)
print(t.kelvin)
try:
    t.celsius = -300
except ValueError as errore:
    print("Rifiutato:", errore)
```
```uscita
293.15
Rifiutato: sotto lo zero assoluto
```

## Una pila {#pila}
L’ultimo elemento entrato è il primo a uscire: serve, per esempio, ad annullare le modifiche.

```esempio
class Pila:
    def __init__(self):
        self._elementi = []
    def spingi(self, x):
        self._elementi.append(x)
    def togli(self):
        return self._elementi.pop()
    def __len__(self):
        return len(self._elementi)

modifiche = Pila()
for testo in ("titolo", "grassetto", "immagine"):
    modifiche.spingi(testo)
print("annullata:", modifiche.togli())
print("restano:", len(modifiche))
```
```uscita
annullata: immagine
restano: 2
```

## Lista concatenata {#concatenata}
Ogni nodo contiene un valore e il riferimento al nodo che segue.

```esempio
class Nodo:
    def __init__(self, valore, prossimo=None):
        self.valore = valore
        self.prossimo = prossimo

testa = Nodo("a", Nodo("b", Nodo("c")))
testa = Nodo("inizio", testa)

nodo = testa
while nodo:
    print(nodo.valore, end=" → ")
    nodo = nodo.prossimo
print("fine")
```
```uscita
inizio → a → b → c → fine
```

## Oggetti da percorrere {#iterabile}
Con `__iter__` un oggetto si può usare in un ciclo `for`.

```esempio
class Settimana:
    giorni = ("lun", "mar", "mer", "gio", "ven")
    def __init__(self, inizio):
        self.inizio = inizio
    def __iter__(self):
        for k in range(5):
            yield self.giorni[(self.inizio + k) % 5]

print(list(Settimana(3)))
```
```uscita
['gio', 'ven', 'lun', 'mar', 'mer']
```

## Classe e oggetto {#classe-oggetto}
Una variabile della classe è comune a tutti gli oggetti; quelle create con `self` appartengono a ciascuno.

```esempio
class Biglietto:
    emessi = 0
    def __init__(self, nome):
        Biglietto.emessi += 1
        self.numero = Biglietto.emessi
        self.nome = nome

primo = Biglietto("Ada")
secondo = Biglietto("Alan")
print(primo.numero, secondo.numero, Biglietto.emessi)
```
```uscita
1 2 2
```

## Valori con un nome {#enum}
Un’enumerazione elenca i valori possibili ed evita gli errori di battitura nei testi.

```esempio
from enum import Enum

class Semaforo(Enum):
    ROSSO = 30
    VERDE = 25
    GIALLO = 5

for luce in Semaforo:
    print(luce.name, luce.value, "secondi")
print(Semaforo(25))
```
```uscita
ROSSO 30 secondi
VERDE 25 secondi
GIALLO 5 secondi
Semaforo.VERDE
```
