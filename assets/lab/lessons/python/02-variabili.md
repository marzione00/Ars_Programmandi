---
titolo: Variabili e valori
obiettivo: Conservare dati, leggerli dalla tastiera e convertirli.
---
Una variabile è un nome associato a un valore. L’associazione si crea con il segno `=`, che si legge «prende il valore di»: a destra sta l’espressione da calcolare, a sinistra il nome che riceve il risultato.

```esempio
base = 6
altezza = 4
area = base * altezza / 2
print("Area:", area)

base = 10
print("Base nuova:", base)
print("Area:", area)
```
```uscita
Area: 12.0
Base nuova: 10
Area: 12.0
```

L’ultima riga merita attenzione. Dopo il cambiamento di `base` il valore di `area` è rimasto lo stesso: l’assegnazione calcola l’espressione una volta sola, nel momento in cui viene eseguita.

## Tipi

Ogni valore appartiene a un tipo, che stabilisce quali operazioni sono possibili.

| Tipo | Contenuto | Esempi |
|---|---|---|
| `int` | numeri interi | `5`, `-12` |
| `float` | numeri con la virgola, scritti con il punto | `2.5`, `1e-3` |
| `str` | testi | `"Ada"`, `'x'` |
| `bool` | valori di verità | `True`, `False` |

Dopo l’esecuzione la scheda **Passo passo** mostra il tipo e il contenuto di ogni variabile.

## Leggere dalla tastiera

`input` scrive una domanda, attende una riga e la restituisce come testo. Per usarla nei calcoli occorre convertirla con `int` oppure `float`.

```esempio
nome = input("Nome: ")
anno = int(input("Anno di nascita: "))
print("Ciao", nome)
print("Nel 2050 compirai", 2050 - anno, "anni")
```
```ingresso
Ada
2004
```
```uscita
Nome: Anno di nascita: Ciao Ada
Nel 2050 compirai 46 anni
```

Senza `int` l’espressione `2050 - anno` produrrebbe un errore, perché la sottrazione fra un numero e un testo non è definita.

## Comporre un testo

Una stringa preceduta dalla lettera `f` può contenere espressioni fra parentesi graffe. Dopo i due punti si indica il formato: `.2f` significa due cifre decimali.

```esempio
prezzo = 12.5
quantita = 3
print(f"{quantita} libri costano {prezzo * quantita:.2f} euro")
```
```uscita
3 libri costano 37.50 euro
```

## Esercizio: Perimetro e area {#rettangolo}
Leggi la base e l’altezza di un rettangolo, due numeri che possono avere decimali, scritti con il punto, e stampa su due righe il perimetro e l’area con due cifre decimali.

Con base 3 e altezza 2.5 l’uscita, tolte le domande, è questa:

```uscita
Perimetro: 11.00
Area: 7.50
```
Per semplificare il confronto usa `input()` senza testo fra le parentesi.

```inizio
base = float(input())
altezza =
```
```soluzione
base = float(input())
altezza = float(input())
print(f"Perimetro: {2 * (base + altezza):.2f}")
print(f"Area: {base * altezza:.2f}")
```
```sbagliata
base = float(input())
altezza = float(input())
print(f"Perimetro: {base + altezza:.2f}")
print(f"Area: {base * altezza:.2f}")
```
```sbagliata
base = int(input())
altezza = int(input())
print(f"Perimetro: {2 * (base + altezza):.2f}")
print(f"Area: {base * altezza:.2f}")
```
```prova ingresso="3\n2.5\n"
Perimetro: 11.00
Area: 7.50
```
```prova ingresso="10\n4\n"
Perimetro: 28.00
Area: 40.00
```
```suggerimento
Il perimetro è il doppio della somma dei due lati: servono le parentesi.
```
```suggerimento
Il formato `:.2f` va scritto dentro le graffe, dopo l’espressione.
```

## Esercizio: Da Celsius a Fahrenheit {#fahrenheit}
Leggi una temperatura in gradi Celsius e stampa il valore corrispondente in gradi Fahrenheit con una cifra decimale. La formula è $F = \frac{9}{5} C + 32$.

```inizio
celsius = float(input())
```
```soluzione
celsius = float(input())
print(f"{9 / 5 * celsius + 32:.1f}")
```
```sbagliata
celsius = float(input())
print(f"{9 // 5 * celsius + 32:.1f}")
```
```prova ingresso="100\n"
212.0
```
```prova ingresso="-40\n"
-40.0
```
```prova ingresso="36.6\n"
97.9
```
```suggerimento
Stampa soltanto il numero, senza altro testo.
```
