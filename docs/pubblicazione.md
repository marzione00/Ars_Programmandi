# Pubblicazione e controlli

## Come si pubblica

Il sito è la cartella `site/`. Il flusso `.github/workflows/pubblica.yml` la pubblica su GitHub Pages a ogni modifica del ramo `main`, dopo avere superato le prove Node e il controllo dell’integrità; si può anche avviare a mano dalla scheda **Actions**. Se una prova fallisce il sito resta quello di prima.

Serve una sola impostazione, da fare una volta: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Per l’isolamento fra applicazioni è preferibile un indirizzo dedicato. Su un percorso `github.io` condiviso con altri siti l’avvio di R è manuale e richiede conferma.

## Sul proprio computer

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Aprire `http://localhost:8000/`. Non usare `file://`. Il service worker, che permette l’uso senza rete, si registra soltanto su HTTPS.

## Verifiche

```sh
python3 tools/check.py
```

Il comando esegue le prove unitarie e controlla le impronte SHA-256 e SRI; con `--style` anche la forma del codice. Gli strumenti da installare sono elencati nella [guida allo sviluppo](sviluppo.md#preparazione). Con `--browser` partono le prove nel browser, che richiedono anche OpenSSL e `pdftotext`. Il comando segnala errore se il browser manca; non installa niente da solo.

[Esiti e limiti del collaudo](collaudo/rapporto.md) · [Protocollo manuale](collaudo/protocollo.md) · [Collaudi precedenti](collaudo/storico)

## Una versione nuova

1. Modificare i file in `site/`, in tutte e due le [lingue](struttura.md#le-due-lingue).
2. Scrivere il numero nuovo in tutti i file che lo contengono: `node tools/version.mjs 5.1.0`. Aggiungere una voce alla [cronologia](cronologia.md).
3. Eseguire `npm run format` e `npm run refresh`: senza il secondo il browser rifiuta i file modificati.
4. Eseguire `python3 tools/check.py --style --browser` e annotare l’esito in `docs/collaudo/rapporto.md`; il rapporto precedente passa in `docs/collaudo/storico/`.
5. Proporre la modifica con una pull request. Quando entra in `main` il sito viene pubblicato.
