# 4.4.0 · Stato delle verifiche

Verifica del 24 dicembre 2026.

## Che cosa cambia

Il progetto passa dalla repository `R_Lab` a `Ars_Programmandi` e prende una struttura ordinata. Le pagine, le lezioni, gli esempi e i motori sono quelli della 4.3.0: valgono i risultati del [collaudo precedente](storico/4.3.0.md).

- Il sito sta in `site/`, la documentazione in `docs/`, le prove in `tests/`, i comandi in `tools/`. Le prove del browser vedono `site/` come lo vede chi visita il sito.
- Viene pubblicata soltanto `site/`. Prove e strumenti, prima raggiungibili dall’indirizzo del sito, restano nella repository.
- La pubblicazione parte da `.github/workflows/pubblica.yml`, che ripete le prove Node e il controllo dell’integrità e si ferma se una fallisce.
- `site/SHA256SUMS` elenca i file pubblicati.

## Verifiche automatiche

@ESITI@

## Limiti noti e punti non verificati

Quelli della [4.3.0](storico/4.3.0.md). La prima pubblicazione dal nuovo indirizzo va controllata a mano con il [protocollo](protocollo.md).
