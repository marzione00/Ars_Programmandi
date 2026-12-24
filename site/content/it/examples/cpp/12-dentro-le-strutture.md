---
titolo: Costruire gli strumenti
obiettivo: Vettori, tabelle hash, cache e gestione della memoria scritti a mano, per capire come lavorano quelli pronti.
---

## Un vettore che cresce {#cresce}
Quello che std::vector fa di nascosto: chiedere spazio, copiare, liberare.

```esempio
// Costruisce una versione minima di std::vector per i numeri interi.
// Mostra quando la memoria viene chiesta, copiata e restituita.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// La classe riunisce i dati e le operazioni permesse.
class Vettore {
    // L’indirizzo dei dati, quanti sono e quanti ce ne possono stare.
    int* dati = nullptr;
    // Quanti valori ci sono e quanti ce ne stanno.
    int quanti = 0, spazio = 0;

public:
    // Il costruttore senza argomenti: usa i valori scritti sopra.
    Vettore() = default;
    // Chi possiede memoria deve decidere che cosa significa copiarlo: qui la copia è vietata.
    Vettore(const Vettore&) = delete;
    // Vieta anche l’assegnazione da un altro Vettore.
    Vettore& operator=(const Vettore&) = delete;
    // Il distruttore viene chiamato da solo quando l’oggetto finisce: restituisce la memoria.
    ~Vettore() {
        // Lo racconta sullo schermo.
        std::cout << "Libera " << spazio << " posti\n";
        // delete[] restituisce un array chiesto con new[].
        delete[] dati;
    }
    // Aggiunge un valore in fondo.
    void aggiungi(int valore) {
        // Non c’è più posto.
        if (quanti == spazio) {
            // Lo spazio è finito: ne chiede il doppio, così le copie restano rare.
            int nuovo_spazio = spazio ? 2 * spazio : 1;
            // new chiede la memoria allo heap e ne dà l’indirizzo.
            int* nuovi = new int[nuovo_spazio];
            // Copia i valori nel posto nuovo.
            for (int i = 0; i < quanti; ++i) nuovi[i] = dati[i];
            // Racconta che cosa è successo.
            std::cout << "Da " << spazio << " a " << nuovo_spazio << " posti, copiati " << quanti << '\n';
            // Restituisce la memoria vecchia e ricorda la nuova.
            delete[] dati;
            // Da qui in poi i dati sono nel posto nuovo.
            dati = nuovi;
            // Ricorda il nuovo limite.
            spazio = nuovo_spazio;
        }
        // Scrive il valore nel primo posto libero, poi aumenta il conto.
        dati[quanti++] = valore;
    }
    // Permette di scrivere v[i]; const promette di non modificare l’oggetto.
    int operator[](int i) const { return dati[i]; }
    // Quanti valori contiene.
    int size() const { return quanti; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea un vettore vuoto.
    Vettore v;
    // Nove aggiunte, cinque richieste di memoria.
    for (int i = 1; i <= 9; ++i) v.aggiungi(i * i);
    // Somma i valori con la sintassi di un vettore normale.
    int somma = 0;
    // Legge ogni valore e lo aggiunge.
    for (int i = 0; i < v.size(); ++i) somma += v[i];
    // Scrive il risultato.
    std::cout << "Somma dei quadrati " << somma << '\n';
    // Qui v finisce e il distruttore libera la memoria.
}
```
```uscita
Da 0 a 1 posti, copiati 0
Da 1 a 2 posti, copiati 1
Da 2 a 4 posti, copiati 2
Da 4 a 8 posti, copiati 4
Da 8 a 16 posti, copiati 8
Somma dei quadrati 285
Libera 16 posti
```

## Una tabella hash {#hash}
Trovare una parola senza cercarla: il testo stesso indica in quale cassetto guardare.

```esempio
// Costruisce una tabella hash: da ogni parola calcola un numero, che indica il cassetto in cui conservarla.
// Così una ricerca guarda pochissimi elementi anche quando la tabella è grande.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// La classe della tabella.
class Tabella {
    // Ogni cassetto è un piccolo elenco di coppie: due parole possono capitare nello stesso.
    std::vector<std::vector<std::pair<std::string, int>>> cassetti;

public:
    // Prepara il numero di cassetti richiesto.
    explicit Tabella(int quanti) : cassetti(quanti) {}
    // Trasforma un testo in un numero di cassetto. Il risultato dipende da ogni lettera e dalla sua posizione.
    std::size_t cassetto(const std::string& chiave) const {
        // Un tipo senza segno: se il numero supera il massimo ricomincia da zero, senza errori.
        unsigned h = 0;
        // Moltiplica per 31 e aggiunge il codice della lettera.
        for (unsigned char c : chiave) h = h * 31 + c;
        // Il resto della divisione dà un cassetto che esiste.
        return h % cassetti.size();
    }
    // Restituisce il valore di una chiave; se manca lo crea uguale a zero, come fa std::map.
    int& operator[](const std::string& chiave) {
        // Trova il cassetto; il segno & evita di copiarlo.
        auto& qui = cassetti[cassetto(chiave)];
        // Nel cassetto confronta le poche chiavi presenti.
        for (auto& [k, valore] : qui)
            // Trovata: ne dà il valore.
            if (k == chiave) return valore;
        // Non c’era: la aggiunge con il valore zero.
        qui.push_back({chiave, 0});
        // Restituisce il valore appena creato.
        return qui.back().second;
    }
    // Mostra il contenuto, un cassetto per riga.
    void mostra() const {
        // Percorre i cassetti.
        for (std::size_t i = 0; i < cassetti.size(); ++i) {
            // Scrive il numero del cassetto.
            std::cout << i << ':';
            // Scrive le coppie che contiene.
            for (const auto& [k, valore] : cassetti[i]) std::cout << ' ' << k << '=' << valore;
            // Va a capo.
            std::cout << '\n';
        }
    }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una tabella con cinque cassetti.
    Tabella eta(5);
    // Le stesse parentesi quadre servono a scrivere e a leggere.
    eta["Ada"] = 36;
    // Aggiunge un secondo nome.
    eta["Alan"] = 41;
    // Un terzo.
    eta["Grace"] = 85;
    // Un quarto.
    eta["Linus"] = 54;
    // Aumenta di uno il valore di Ada.
    ++eta["Ada"];
    // Legge un valore e dice in quale cassetto si trova.
    std::cout << "Ada: " << eta["Ada"] << ", nel cassetto " << eta.cassetto("Ada") << '\n';
    // Nomi diversi possono condividere un cassetto: si chiama collisione.
    eta.mostra();
}
```
```uscita
Ada: 37, nel cassetto 2
0: Alan=41
1:
2: Ada=37 Grace=85
3: Linus=54
4:
```

## Una cache che dimentica {#lru}
Conservare gli ultimi risultati usati ed eliminare il più vecchio, come fanno i programmi e i processori.

```esempio
// Costruisce una cache di tre posti: quando è piena esce l’elemento non usato da più tempo.
// Il metodo si chiama LRU, dall’inglese least recently used.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge list, un elenco di elementi collegati.
#include <list>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge unordered_map, un dizionario veloce senza ordine.
#include <unordered_map>

// La classe della cache.
class Cache {
    // L’elenco va dalla pagina più recente alla più vecchia.
    std::list<std::string> ordine;
    // Per ogni pagina ricorda la sua posizione nell’elenco, così la trova subito.
    std::unordered_map<std::string, std::list<std::string>::iterator> dove;
    // Quante pagine può contenere.
    std::size_t posti;

public:
    // Il costruttore riceve il numero dei posti.
    explicit Cache(std::size_t n) : posti(n) {}
    // Chiede una pagina: true se era già presente.
    bool chiedi(const std::string& pagina) {
        // Cerca la pagina.
        auto trovata = dove.find(pagina);
        // end() significa «non trovata»: qui è stata trovata.
        if (trovata != dove.end()) {
            // C’è: splice() la sposta in testa cambiando soltanto i collegamenti, senza copie.
            ordine.splice(ordine.begin(), ordine, trovata->second);
            // Era presente.
            return true;
        }
        // Non c’è: se la cache è piena toglie l’ultima.
        if (ordine.size() == posti) {
            // back() è la pagina meno recente: la dimentica…
            dove.erase(ordine.back());
            // … e la toglie dall’elenco.
            ordine.pop_back();
        }
        // Mette la nuova in testa e ne ricorda la posizione.
        ordine.push_front(pagina);
        // Ricorda dove si trova.
        dove[pagina] = ordine.begin();
        // Non era presente.
        return false;
    }
    // Scrive il contenuto, dalla più recente.
    void mostra() const {
        // Scrive le pagine in ordine.
        for (const auto& pagina : ordine) std::cout << ' ' << pagina;
        // Va a capo.
        std::cout << '\n';
    }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una cache di tre posti.
    Cache cache(3);
    // Quante pagine erano già presenti e quante sono state chieste.
    int presenti = 0, richieste = 0;
    // Una sequenza di pagine visitate.
    for (std::string pagina : {"home", "corsi", "home", "orari", "aule", "home", "corsi"}) {
        // Chiede la pagina alla cache.
        bool c_era = cache.chiedi(pagina);
        // Un valore bool vale 1 o 0, quindi si può sommare.
        presenti += c_era;
        // Conta la richiesta.
        ++richieste;
        // Il punto interrogativo sceglie fra due testi.
        std::cout << pagina << (c_era ? " presente ->" : " caricata ->");
        // Mostra il contenuto.
        cache.mostra();
    }
    // Scrive il bilancio.
    std::cout << presenti << " richieste su " << richieste << " evitate\n";
}
```
```uscita
home caricata -> home
corsi caricata -> corsi home
home presente -> home corsi
orari caricata -> orari home corsi
aule caricata -> aule orari home
home presente -> home aule orari
corsi caricata -> corsi home aule
2 richieste su 7 evitate
```

## Chi assegna la memoria {#allocatore}
Dietro ogni new c’è un programma che tiene il conto degli spazi liberi. Eccone uno in miniatura.

```esempio
// Simula il gestore della memoria: assegna blocchi, li libera e riunisce gli spazi vicini.
// Usa la regola del primo spazio sufficiente.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge list, un elenco di elementi collegati.
#include <list>
// Aggiunge string, il tipo dei testi.
#include <string>

// Un tratto di memoria: dove comincia, quanto è lungo, a chi appartiene. Il punto significa libero.
struct Tratto { int inizio; int lungo; char di; };

// La classe del gestore.
class Memoria {
    // All’inizio c’è un solo tratto libero di 24 byte.
    std::list<Tratto> tratti{{0, 24, '.'}};

public:
    // Cerca un tratto libero abbastanza grande e ne assegna una parte.
    bool chiedi(char chi, int byte) {
        // Esamina i tratti dal primo all’ultimo.
        for (auto t = tratti.begin(); t != tratti.end(); ++t) {
            // Salta quelli occupati e quelli troppo corti.
            if (t->di != '.' || t->lungo < byte) continue;
            // Se avanza spazio, il resto diventa un nuovo tratto libero subito dopo; std::next() dà la posizione seguente.
            if (t->lungo > byte) tratti.insert(std::next(t), {t->inizio + byte, t->lungo - byte, '.'});
            // Il tratto trovato cambia proprietario.
            t->lungo = byte;
            // Ora appartiene a chi lo ha chiesto.
            t->di = chi;
            // La richiesta è riuscita.
            return true;
        }
        // Nessun tratto era adatto.
        return false;
    }
    // Libera il blocco di chi lo possiede.
    void libera(char chi) {
        // Cerca i tratti di quel proprietario.
        for (auto& t : tratti)
            // Il punto li segna come liberi.
            if (t.di == chi) t.di = '.';
        // Riunisce due tratti liberi vicini, altrimenti resterebbero frammenti troppo piccoli.
        for (auto t = tratti.begin(); std::next(t) != tratti.end();) {
            // Il tratto seguente.
            auto dopo = std::next(t);
            // Sono liberi tutti e due?
            if (t->di == '.' && dopo->di == '.') {
                // Il primo assorbe la lunghezza del secondo…
                t->lungo += dopo->lungo;
                // … che scompare dall’elenco.
                tratti.erase(dopo);
            // Altrimenti passa al prossimo.
            } else ++t;
        }
    }
    // Disegna la memoria, un carattere per byte.
    void mostra(const std::string& azione) const {
        // Il bordo sinistro.
        std::cout << '|';
        // Ripete la lettera del proprietario per la lunghezza del tratto.
        for (const auto& t : tratti) std::cout << std::string(t.lungo, t.di);
        // Il bordo destro e la spiegazione.
        std::cout << "| " << azione << '\n';
    }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea la memoria.
    Memoria m;
    // Mostra la situazione di partenza.
    m.mostra("tutto libero");
    // Tre richieste, una dopo l’altra.
    m.chiedi('a', 8); m.chiedi('b', 6); m.chiedi('c', 6);
    // Mostra i tre blocchi.
    m.mostra("a, b, c ottengono spazio");
    // Il blocco di mezzo torna libero.
    m.libera('b');
    // Mostra il vuoto che ha lasciato.
    m.mostra("b libera il suo blocco");
    // Ci sono 10 byte liberi, ma divisi in due parti: la richiesta fallisce.
    std::cout << (m.chiedi('d', 9) ? "d ottiene 9 byte\n" : "d chiede 9 byte: nessuno spazio unito è abbastanza grande\n");
    // Torna libero anche l’ultimo blocco.
    m.libera('c');
    // Mostra lo spazio riunito.
    m.mostra("anche c libera: gli spazi vicini si uniscono");
    // Ora la stessa richiesta riesce.
    m.chiedi('d', 9);
    // Mostra il risultato.
    m.mostra("d ottiene 9 byte");
}
```
```uscita
|........................| tutto libero
|aaaaaaaabbbbbbcccccc....| a, b, c ottengono spazio
|aaaaaaaa......cccccc....| b libera il suo blocco
d chiede 9 byte: nessuno spazio unito è abbastanza grande
|aaaaaaaa................| anche c libera: gli spazi vicini si uniscono
|aaaaaaaaddddddddd.......| d ottiene 9 byte
```

## Leggere un file di configurazione {#configurazione}
Ogni valore che arriva da fuori viene controllato prima di essere usato.

```file nome="server.conf"
# impostazioni del server
porta = 8080
tentativi = 5
nome = laboratorio
attesa = -3
limite = 99999999999
senza uguale
```

```esempio
// Legge un file di configurazione e accetta soltanto valori riconosciuti e nei limiti.
// Un file sbagliato produce messaggi chiari, mai un comportamento imprevisto.

// Aggiunge le conversioni controllate fra testo e numero.
#include <charconv>
// Aggiunge la lettura e la scrittura dei file.
#include <fstream>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>
// Aggiunge optional, un valore che può mancare.
#include <optional>
// Aggiunge string, il tipo dei testi.
#include <string>

// Toglie gli spazi all’inizio e alla fine.
std::string rifila(const std::string& testo) {
    // Il primo e l’ultimo carattere che non sono spazi.
    auto primo = testo.find_first_not_of(" \t\r"), ultimo = testo.find_last_not_of(" \t\r");
    // npos significa «non trovato»: il testo era fatto di soli spazi.
    return primo == std::string::npos ? "" : testo.substr(primo, ultimo - primo + 1);
}

// Converte un testo in un intero, oppure non restituisce nulla.
std::optional<int> intero(const std::string& testo) {
    // Qui andrà il numero.
    int valore = 0;
    // from_chars() segnala sia i caratteri estranei sia i numeri troppo grandi.
    auto [fine, errore] = std::from_chars(testo.data(), testo.data() + testo.size(), valore);
    // Un errore, o dei caratteri rimasti, significano che non era un intero.
    if (errore != std::errc() || fine != testo.data() + testo.size()) return std::nullopt;
    // Il numero letto.
    return valore;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le chiavi numeriche ammesse, con il minimo e il massimo di ciascuna.
    struct Limiti { int minimo, massimo; };
    // Per ogni chiave i valori accettati.
    const std::map<std::string, Limiti> ammesse{{"porta", {1024, 65535}}, {"tentativi", {1, 10}}, {"attesa", {0, 60}}, {"limite", {1, 100000}}};
    // I valori di partenza valgono quando il file non dice altro o dice qualcosa di sbagliato.
    std::map<std::string, int> valori{{"porta", 8000}, {"tentativi", 3}, {"attesa", 10}, {"limite", 1000}};

    // Apre il file per leggerlo.
    std::ifstream file("server.conf");
    // Il numero della riga, utile nei messaggi.
    int numero = 0;
    // Legge una riga alla volta fino alla fine.
    for (std::string riga; std::getline(file, riga);) {
        // La conta.
        ++numero;
        // Toglie gli spazi intorno.
        riga = rifila(riga);
        // Salta le righe vuote e i commenti.
        if (riga.empty() || riga[0] == '#') continue;
        // Divide la riga al primo segno di uguale.
        auto uguale = riga.find('=');
        // npos: nella riga non c’è il segno di uguale.
        if (uguale == std::string::npos) { std::cout << "riga " << numero << ": manca il segno =\n"; continue; }
        // Prende ciò che sta prima e ciò che sta dopo.
        std::string chiave = rifila(riga.substr(0, uguale)), testo = rifila(riga.substr(uguale + 1));
        // Una chiave sconosciuta potrebbe essere un errore di battitura: va detto.
        auto ammessa = ammesse.find(chiave);
        // Segnala la riga e passa alla seguente.
        if (ammessa == ammesse.end()) { std::cout << "riga " << numero << ": " << chiave << " non è un’impostazione numerica\n"; continue; }
        // Prova a leggere il numero.
        auto valore = intero(testo);
        // Il valore deve essere un intero e stare nei limiti.
        if (!valore || *valore < ammessa->second.minimo || *valore > ammessa->second.massimo) {
            // Dice quali valori sono ammessi.
            std::cout << "riga " << numero << ": " << chiave << " deve essere fra " << ammessa->second.minimo << " e " << ammessa->second.massimo << '\n';
            // Il valore sbagliato viene ignorato: resta quello di partenza.
            continue;
        }
        // Il valore è buono: sostituisce quello di partenza.
        valori[chiave] = *valore;
    }
    // La configurazione finale: valori accettati e valori di partenza.
    for (const auto& [chiave, valore] : valori) std::cout << chiave << " = " << valore << '\n';
}
```
```uscita
riga 4: nome non è un’impostazione numerica
riga 5: attesa deve essere fra 0 e 60
riga 6: limite deve essere fra 1 e 100000
riga 7: manca il segno =
attesa = 10
limite = 1000
porta = 8080
tentativi = 5
```
