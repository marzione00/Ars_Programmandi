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

Il comando esegue le prove Node e controlla le impronte SHA-256 e SRI. Per le suite nel browser installare le dipendenze di `tests/requirements.txt` e Chromium in un ambiente di prova, poi usare `python3 tools/check.py --browser`. Servono anche OpenSSL e `pdftotext`. Il comando segnala errore se il browser manca; non installa niente da solo.

[Esiti e limiti del collaudo](collaudo/rapporto.md) · [Protocollo manuale](collaudo/protocollo.md) · [Collaudi precedenti](collaudo/storico)

## Una versione nuova

1. Modificare i file in `site/`, in tutte e due le [lingue](struttura.md#le-due-lingue): `node tools/english_pages.mjs` riscrive le pagine inglesi e `node tools/example_index.mjs` gli indici degli esempi.
2. Aggiornare il numero di versione in `site/sw.js`, `site/r.html`, `site/aggiorna.html`, `CITATION.cff`, `README.md` e `tests/upgrade.py`.
3. Eseguire `python3 tools/verify_release.py --refresh`: senza questo passaggio il browser rifiuta i file modificati.
4. Eseguire `python3 tools/check.py --browser` e annotare l’esito in `docs/collaudo/rapporto.md`; il rapporto precedente passa in `docs/collaudo/storico/`.
5. Aggiungere una voce alla [cronologia](cronologia.md) e proporre la modifica con una pull request.
