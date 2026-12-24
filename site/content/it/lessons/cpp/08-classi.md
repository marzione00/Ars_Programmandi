---
titolo: Strutture e classi
obiettivo: Riunire dati e operazioni in un tipo nuovo.
---
Una struttura riunisce più valori sotto un solo nome. Ogni valore, detto membro, si raggiunge con il punto.

```esempio
// Definisce un tipo nuovo, il punto, e una funzione che lo usa.

// Aggiunge le funzioni matematiche, come la radice quadrata.
#include <cmath>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// struct riunisce più dati sotto un nome.
struct Punto {
    // La prima coordinata, che vale 0 se non viene indicata.
    double x = 0;
    // La seconda.
    double y = 0;
};

// La funzione riceve due punti senza copiarli.
double distanza(const Punto& a, const Punto& b) {
    // hypot() calcola la lunghezza dell’ipotenusa, cioè la distanza.
    return std::hypot(a.x - b.x, a.y - b.y);
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un punto con i valori predefiniti: l’origine.
    Punto origine;
    // Un punto con x = 3 e y = 4.
    Punto p{3, 4};
    // Scrive la distanza, 5.
    std::cout << distanza(origine, p) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
5
```

## Classi

Una classe contiene anche le operazioni, dette metodi. I membri `private` si usano soltanto dall’interno: chi usa la classe deve passare dai metodi `public`, che possono controllare i valori ricevuti.

```esempio
// Una classe che protegge i propri dati: il saldo cambia soltanto attraverso le operazioni previste.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>
// Aggiunge string, il tipo dei testi.
#include <string>

// La parola class apre la definizione.
class Conto {
public:
    // Il costruttore riceve titolare e saldo iniziale e li conserva.
    Conto(const std::string& titolare, double iniziale) : titolare(titolare), saldo(iniziale) {}
    // L’operazione di versamento.
    void versa(double importo) {
        // throw segnala un errore quando l’importo non ha senso.
        if (importo <= 0) throw std::invalid_argument("importo non valido");
        // Aggiunge l’importo.
        saldo += importo;
    }
    // const promette che l’operazione non modifica il conto.
    double leggi_saldo() const { return saldo; }
    // Restituisce il nome senza copiarlo.
    const std::string& leggi_titolare() const { return titolare; }

private:
    // Ciò che segue private non si raggiunge da fuori.
    std::string titolare;
    // Il saldo.
    double saldo;
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea il conto di Ada con 100 euro.
    Conto c("Ada", 100);
    // Versa 50 euro.
    c.versa(50);
    // Legge nome e saldo con le operazioni previste.
    std::cout << c.leggi_titolare() << ": " << c.leggi_saldo() << "\n";
    try {
        // Un importo negativo: il conto lo rifiuta.
        c.versa(-5);
    // catch raccoglie l’errore.
    } catch (const std::invalid_argument& errore) {
        // what() ne dà il messaggio; il saldo è rimasto com’era.
        std::cout << "Rifiutato: " << errore.what() << "\n";
    }
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
Ada: 150
Rifiutato: importo non valido
```

Il costruttore ha il nome della classe e viene eseguito quando si crea un oggetto; dopo i due punti si trovano i valori iniziali dei membri. `const` dopo i parametri indica che il metodo non modifica l’oggetto.

## Ereditarietà e metodi virtuali

Una classe può estenderne un’altra. Un metodo `virtual` viene scelto in base al tipo effettivo dell’oggetto, anche quando vi si accede attraverso un riferimento o un puntatore alla classe di base.

```esempio
// Due forme diverse trattate nello stesso modo: ciascuna sa calcolare la propria area.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i puntatori che liberano la memoria da soli.
#include <memory>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// La classe che descrive ciò che ogni forma sa fare.
class Forma {
public:
    // = 0 significa che ogni forma dovrà scrivere la propria versione.
    virtual double area() const = 0;
    // Serve a liberare correttamente gli oggetti delle classi derivate.
    virtual ~Forma() = default;
};

// Un quadrato è una forma.
class Quadrato : public Forma {
public:
    // Il costruttore riceve il lato.
    Quadrato(double lato) : lato(lato) {}
    // override dichiara che questa è la versione del quadrato.
    double area() const override { return lato * lato; }
private:
    // Il dato del quadrato.
    double lato;
};

// Anche un rettangolo è una forma.
class Rettangolo : public Forma {
public:
    // Il costruttore riceve base e altezza.
    Rettangolo(double b, double h) : b(b), h(h) {}
    // La versione del rettangolo.
    double area() const override { return b * h; }
private:
    // I dati del rettangolo.
    double b, h;
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco di puntatori a forme: può contenere sia quadrati sia rettangoli.
    std::vector<std::unique_ptr<Forma>> forme;
    // Aggiunge un quadrato di lato 3.
    forme.push_back(std::make_unique<Quadrato>(3));
    // Aggiunge un rettangolo di 2 per 5.
    forme.push_back(std::make_unique<Rettangolo>(2, 5));
    // La stessa chiamata esegue ogni volta la versione giusta.
    for (const auto& forma : forme) std::cout << forma->area() << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
9
10
```

`= 0` dichiara un metodo privo di corpo, che ogni classe derivata deve fornire. `override` chiede al compilatore di verificare che il metodo ne ridefinisca davvero uno della classe di base.

## Esercizio: Contatore con limite {#contatore}
Completa la classe `Contatore`. Il costruttore riceve il valore massimo; `avanza()` aumenta il valore di uno, ma quando il valore ha raggiunto il massimo lo riporta a zero; `valore()` restituisce il valore attuale, che all’inizio è zero.

```inizio
#include <iostream>

class Contatore {
public:
    Contatore(int massimo) : massimo(massimo) {}
    void avanza() {
    }
    int valore() const { return 0; }

private:
    int massimo;
};

int main() {
    Contatore c(2);
    for (int i = 0; i < 5; i++) {
        std::cout << c.valore() << " ";
        c.avanza();
    }
    std::cout << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

class Contatore {
public:
    Contatore(int massimo) : massimo(massimo) {}
    void avanza() {
        if (attuale == massimo) attuale = 0;
        else attuale++;
    }
    int valore() const { return attuale; }

private:
    int massimo;
    int attuale = 0;
};

int main() {
    Contatore c(2);
    for (int i = 0; i < 5; i++) {
        std::cout << c.valore() << " ";
        c.avanza();
    }
    std::cout << "\n";
    return 0;
}
```
```sbagliata
class Contatore {
public:
    Contatore(int massimo) : massimo(massimo) {}
    void avanza() { attuale = (attuale + 1) % massimo; }
    int valore() const { return attuale; }

private:
    int massimo;
    int attuale = 0;
};

int main() { return 0; }
```
```verifica nome="Un contatore con massimo 2" uscita="0 1 2 0 1 2 0 "
#include <iostream>
int main() {
    Contatore c(2);
    for (int i = 0; i < 7; i++) { std::cout << c.valore() << " "; c.avanza(); }
    return 0;
}
```
```verifica nome="Due contatori sono indipendenti" uscita="3 1"
#include <iostream>
int main() {
    Contatore a(9), b(9);
    a.avanza(); b.avanza(); a.avanza(); a.avanza();
    std::cout << a.valore() << " " << b.valore() << "\n";
    return 0;
}
```
```suggerimento
La classe ha bisogno di un secondo membro privato che conserva il valore attuale.
```
```suggerimento
Con massimo 2 i valori sono 0, 1, 2 e poi di nuovo 0: il massimo è compreso.
```
