---
titolo: Classi e oggetti
obiettivo: Riunire dati e operazioni, estendere una classe, scrivere tipi propri.
---

## Conto corrente {#conto}
L’oggetto conserva il saldo e controlla ogni operazione.

```esempio
# Descrive un conto corrente con una classe: riunisce i dati, titolare e saldo, e le operazioni permesse.

# class crea un nuovo tipo di oggetto, Conto.
class Conto:
    # __init__ prepara ogni conto nuovo. self è l’oggetto su cui si lavora.
    def __init__(self, titolare):
        # Conserva il nome del titolare dentro l’oggetto.
        self.titolare = titolare
        # Il saldo parte da zero.
        self.saldo = 0

    # Un metodo è una funzione che appartiene alla classe: questo versa denaro.
    def versa(self, importo):
        # Controlla che l’importo sia positivo.
        if importo <= 0:
            # raise segnala un errore e interrompe l’operazione.
            raise ValueError("importo non valido")
        # Aggiunge l’importo al saldo di questo conto.
        self.saldo += importo

    # Il metodo che preleva.
    def preleva(self, importo):
        # Controlla se il denaro basta.
        if importo > self.saldo:
            # Se non basta risponde falso e lascia il saldo com’è.
            return False
        # Toglie l’importo.
        self.saldo -= importo
        # Risponde vero: il prelievo è riuscito.
        return True

# Crea un conto intestato ad Ada.
conto = Conto("Ada")
# Versa 100: prima del punto l’oggetto, dopo il punto l’operazione.
conto.versa(100)
# Preleva 30: riesce, e il saldo è 70.
print(conto.preleva(30), conto.saldo)
# Prova a prelevare 500: la risposta è falso e il saldo non cambia.
print(conto.preleva(500), conto.saldo)
```
```uscita
True 70
False 70
```

## Classi di dati {#dataclass}
`@dataclass` scrive da sé il costruttore, il confronto e la rappresentazione.

```esempio
# Crea un tipo Libro che contiene soltanto dati; Python scrive da sé i metodi più comuni.

# Carica lo strumento dataclass.
from dataclasses import dataclass

# Applicato alla classe, prepara costruttore, confronto e scrittura; order=True aggiunge l’ordinamento.
@dataclass(order=True)
# La classe Libro.
class Libro:
    # Il primo campo è l’anno, un intero.
    anno: int
    # Il secondo è il titolo, un testo.
    titolo: str

# Crea due libri e li mette in una lista.
libri = [Libro(1979, "Gödel, Escher, Bach"), Libro(1950, "Flatlandia")]
# L’ordinamento usa i campi in ordine: prima l’anno. Scrive il libro più vecchio.
print(sorted(libri)[0])
# Due libri con gli stessi dati sono uguali.
print(Libro(1950, "Flatlandia") == libri[1])
```
```uscita
Libro(anno=1950, titolo='Flatlandia')
True
```

## Ereditarietà {#eredita}
Le classi derivate riscrivono il metodo `area`; il ciclo non deve sapere di quale figura si tratta.

```esempio
# Calcola l’area di figure diverse chiamando per tutte lo stesso metodo.

# Carica il modulo che contiene pi greco.
import math

# Una classe generale: dice che cosa ogni figura deve saper fare.
class Figura:
    # Il metodo area esiste.
    def area(self):
        # Qui però manca il calcolo: chi lo chiama su una figura generica riceve un errore.
        raise NotImplementedError

# Cerchio è una Figura: eredita ciò che ha la classe fra parentesi.
class Cerchio(Figura):
    # Un cerchio nasce con il suo raggio.
    def __init__(self, raggio):
        # Lo conserva.
        self.raggio = raggio
    # Dà la propria versione di area.
    def area(self):
        # Pi greco per il raggio al quadrato.
        return math.pi * self.raggio ** 2

# Anche Rettangolo è una Figura.
class Rettangolo(Figura):
    # Nasce con due lati.
    def __init__(self, base, altezza):
        # Li conserva entrambi in una sola riga.
        self.base, self.altezza = base, altezza
    # La sua versione di area.
    def area(self):
        # Base per altezza.
        return self.base * self.altezza

# Percorre due figure diverse.
for figura in (Cerchio(1), Rettangolo(3, 4)):
    # Scrive il nome della classe e l’area: ogni oggetto usa il proprio calcolo.
    print(type(figura).__name__, round(figura.area(), 3))
```
```uscita
Cerchio 3.142
Rettangolo 12
```

## Operatori su un tipo proprio {#vettore}
I metodi con due trattini bassi danno un significato a `+`, `*` e `print`.

```esempio
# Crea un tipo Vettore che si può sommare e moltiplicare con i segni + e *.

# La classe Vettore.
class Vettore:
    # Ogni vettore nasce con due componenti.
    def __init__(self, x, y):
        # Le conserva.
        self.x, self.y = x, y
    # __add__ dice che cosa fare quando si scrive a + b.
    def __add__(self, altro):
        # Restituisce un vettore nuovo con le componenti sommate.
        return Vettore(self.x + altro.x, self.y + altro.y)
    # __mul__ dice che cosa fare quando si scrive a * numero.
    def __mul__(self, k):
        # Moltiplica le due componenti.
        return Vettore(self.x * k, self.y * k)
    # __repr__ dice come scrivere il vettore sullo schermo.
    def __repr__(self):
        # Lo scrive fra parentesi.
        return f"({self.x}, {self.y})"

# Il primo vettore.
a = Vettore(1, 2)
# Il secondo vettore.
b = Vettore(3, -1)
# Usa i due segni come con i numeri.
print(a + b, a * 10)
```
```uscita
(4, 1) (10, 20)
```

## Proprietà calcolate {#property}
`@property` si usa come una variabile, ma il valore viene calcolato e controllato.

```esempio
# Un termometro che si può leggere in gradi Celsius o Kelvin e che rifiuta temperature impossibili.

# La classe Termometro.
class Termometro:
    # Nasce con una temperatura in gradi Celsius.
    def __init__(self, celsius):
        # Questa assegnazione passa dal controllo scritto più sotto.
        self.celsius = celsius

    # property fa leggere un metodo come se fosse un dato, senza parentesi.
    @property
    # Che cosa succede quando si legge celsius.
    def celsius(self):
        # Restituisce il valore conservato; il trattino basso iniziale avvisa che è riservato alla classe.
        return self._celsius

    # setter indica il metodo da eseguire quando si assegna un valore.
    @celsius.setter
    # Riceve il nuovo valore.
    def celsius(self, valore):
        # Controlla che non sia sotto lo zero assoluto.
        if valore < -273.15:
            # Altrimenti segnala un errore.
            raise ValueError("sotto lo zero assoluto")
        # Se va bene lo conserva.
        self._celsius = valore

    # Un altro dato calcolato.
    @property
    # La temperatura in Kelvin.
    def kelvin(self):
        # Si ottiene ogni volta da quella in Celsius.
        return self._celsius + 273.15

# Crea un termometro a 20 gradi.
t = Termometro(20)
# Legge i Kelvin.
print(t.kelvin)
try:
    # Prova ad assegnare una temperatura impossibile.
    t.celsius = -300
# except raccoglie l’errore e gli dà un nome.
except ValueError as errore:
    # Scrive il messaggio.
    print("Rifiutato:", errore)
```
```uscita
293.15
Rifiutato: sotto lo zero assoluto
```

## Una pila {#pila}
L’ultimo elemento entrato è il primo a uscire: serve, per esempio, ad annullare le modifiche.

```esempio
# Costruisce una pila: l’ultimo elemento messo è il primo a uscire. Serve per esempio ad annullare le ultime modifiche.

# La classe Pila.
class Pila:
    # Una pila nuova.
    def __init__(self):
        # È vuota: gli elementi stanno in una lista.
        self._elementi = []
    # spingi mette un elemento in cima.
    def spingi(self, x):
        # Lo aggiunge in fondo alla lista.
        self._elementi.append(x)
    # togli prende l’elemento in cima.
    def togli(self):
        # pop() lo toglie dalla lista e lo restituisce.
        return self._elementi.pop()
    # __len__ permette di usare len() sulla pila.
    def __len__(self):
        # Dice quanti elementi ci sono.
        return len(self._elementi)

# Crea una pila per le modifiche a un documento.
modifiche = Pila()
# Prende tre modifiche, una alla volta.
for testo in ("titolo", "grassetto", "immagine"):
    # Le mette nella pila.
    modifiche.spingi(testo)
# Annulla l’ultima: è l’immagine.
print("annullata:", modifiche.togli())
# Scrive quante ne restano.
print("restano:", len(modifiche))
```
```uscita
annullata: immagine
restano: 2
```

## Lista concatenata {#concatenata}
Ogni nodo contiene un valore e il riferimento al nodo che segue.

```esempio
# Costruisce una lista concatenata: ogni nodo contiene un valore e indica il nodo che segue.

# La classe Nodo.
class Nodo:
    # Riceve il valore e, se c’è, il nodo successivo.
    def __init__(self, valore, prossimo=None):
        # Conserva il valore.
        self.valore = valore
        # Conserva il collegamento; None significa che dopo non c’è niente.
        self.prossimo = prossimo

# Crea tre nodi, uno dentro l’altro.
testa = Nodo("a", Nodo("b", Nodo("c")))
# Aggiunge un nodo davanti: basta che indichi la vecchia testa.
testa = Nodo("inizio", testa)

# Comincia dal primo nodo.
nodo = testa
# Continua finché c’è un nodo.
while nodo:
    # Ne scrive il valore.
    print(nodo.valore, end=" → ")
    # Passa a quello successivo.
    nodo = nodo.prossimo
# Arrivato in fondo lo dice.
print("fine")
```
```uscita
inizio → a → b → c → fine
```

## Oggetti da percorrere {#iterabile}
Con `__iter__` un oggetto si può usare in un ciclo `for`.

```esempio
# Un oggetto che si può percorrere con un ciclo: dà i giorni di lavoro a partire da uno qualunque.

# La classe Settimana.
class Settimana:
    # Un dato della classe, comune a tutti i suoi oggetti.
    giorni = ("lun", "mar", "mer", "gio", "ven")
    # Ogni oggetto ha un giorno di inizio.
    def __init__(self, inizio):
        # Lo conserva.
        self.inizio = inizio
    # __iter__ viene chiamato quando qualcuno percorre l’oggetto.
    def __iter__(self):
        # Conta cinque giorni.
        for k in range(5):
            # yield consegna un giorno alla volta; % 5 fa ricominciare da lunedì.
            yield self.giorni[(self.inizio + k) % 5]

# Parte dal giorno in posizione 3, giovedì, e raccoglie tutto in una lista.
print(list(Settimana(3)))
```
```uscita
['gio', 'ven', 'lun', 'mar', 'mer']
```

## Classe e oggetto {#classe-oggetto}
Una variabile della classe è comune a tutti gli oggetti; quelle create con `self` appartengono a ciascuno.

```esempio
# Numera i biglietti: il conto appartiene alla classe, il numero e il nome a ogni biglietto.

# La classe Biglietto.
class Biglietto:
    # Questo dato è uno solo, condiviso da tutti i biglietti.
    emessi = 0
    # Che cosa succede quando nasce un biglietto.
    def __init__(self, nome):
        # Aumenta il conto comune.
        Biglietto.emessi += 1
        # Usa quel conto come numero di questo biglietto.
        self.numero = Biglietto.emessi
        # Conserva il nome.
        self.nome = nome

# Il primo biglietto.
primo = Biglietto("Ada")
# Il secondo.
secondo = Biglietto("Alan")
# Scrive i due numeri e quanti biglietti sono stati emessi.
print(primo.numero, secondo.numero, Biglietto.emessi)
```
```uscita
1 2 2
```

## Valori con un nome {#enum}
Un’enumerazione elenca i valori possibili ed evita gli errori di battitura nei testi.

```esempio
# Dà un nome ai tre stati di un semaforo e associa a ciascuno la durata in secondi.

# Enum crea un elenco chiuso di valori con un nome.
from enum import Enum

# Il tipo Semaforo.
class Semaforo(Enum):
    # Il rosso dura 30 secondi.
    ROSSO = 30
    # Il verde 25.
    VERDE = 25
    # Il giallo 5.
    GIALLO = 5

# Percorre gli stati nell’ordine in cui sono scritti.
for luce in Semaforo:
    # Scrive il nome e il valore di ciascuno.
    print(luce.name, luce.value, "secondi")
# Dal valore si torna allo stato.
print(Semaforo(25))
```
```uscita
ROSSO 30 secondi
VERDE 25 secondi
GIALLO 5 secondi
Semaforo.VERDE
```
