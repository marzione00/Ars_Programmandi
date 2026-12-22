---
titolo: Strutture e classi
obiettivo: Riunire dati e operazioni in un tipo nuovo.
---
Una struttura riunisce più valori sotto un solo nome. Ogni valore, detto membro, si raggiunge con il punto.

```esempio
#include <cmath>
#include <iostream>

struct Punto {
    double x = 0;
    double y = 0;
};

double distanza(const Punto& a, const Punto& b) {
    return std::hypot(a.x - b.x, a.y - b.y);
}

int main() {
    Punto origine;
    Punto p{3, 4};
    std::cout << distanza(origine, p) << "\n";
    return 0;
}
```
```uscita
5
```

## Classi

Una classe contiene anche le operazioni, dette metodi. I membri `private` si usano soltanto dall’interno: chi usa la classe deve passare dai metodi `public`, che possono controllare i valori ricevuti.

```esempio
#include <iostream>
#include <stdexcept>
#include <string>

class Conto {
public:
    Conto(const std::string& titolare, double iniziale) : titolare(titolare), saldo(iniziale) {}
    void versa(double importo) {
        if (importo <= 0) throw std::invalid_argument("importo non valido");
        saldo += importo;
    }
    double leggi_saldo() const { return saldo; }
    const std::string& leggi_titolare() const { return titolare; }

private:
    std::string titolare;
    double saldo;
};

int main() {
    Conto c("Ada", 100);
    c.versa(50);
    std::cout << c.leggi_titolare() << ": " << c.leggi_saldo() << "\n";
    try {
        c.versa(-5);
    } catch (const std::invalid_argument& errore) {
        std::cout << "Rifiutato: " << errore.what() << "\n";
    }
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
#include <iostream>
#include <memory>
#include <vector>

class Forma {
public:
    virtual double area() const = 0;
    virtual ~Forma() = default;
};

class Quadrato : public Forma {
public:
    Quadrato(double lato) : lato(lato) {}
    double area() const override { return lato * lato; }
private:
    double lato;
};

class Rettangolo : public Forma {
public:
    Rettangolo(double b, double h) : b(b), h(h) {}
    double area() const override { return b * h; }
private:
    double b, h;
};

int main() {
    std::vector<std::unique_ptr<Forma>> forme;
    forme.push_back(std::make_unique<Quadrato>(3));
    forme.push_back(std::make_unique<Rettangolo>(2, 5));
    for (const auto& forma : forme) std::cout << forma->area() << "\n";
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
