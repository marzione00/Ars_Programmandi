# 5.0.2 · Stato delle verifiche

Verifica del 26 dicembre 2026.

## Che cosa cambia

I laboratori e il banco di analisi di R si aprono anche nella finestra del sito dell’autore. Dentro ogni altra pagina non si avviano, come prima. Lezioni, esempi e motori sono quelli della [5.0.0](storico/5.0.0.md), di cui restano validi i risultati; per i riquadri della pagina iniziale vale il rapporto della [5.0.1](storico/5.0.1.md).

## Verifiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 295 prove unitarie superate. `tests/unit/portal.test.mjs`: pagina aperta da sola, sito dell’autore ai due indirizzi, pagina muta, origine estranea o simile, risposta di un’altra finestra, due pagine una dentro l’altra. |
| Cornici | `tests/browser/attacks.py`, scenario `frame`: `lab.html` e `r.html` rifiutati dentro una pagina qualsiasi, avviati nella finestra del sito dell’autore. |
| Chromium, motori reali | Superate le suite `laboratories`, `offline` e `upgrade`. Le altre riguardano parti non modificate e non sono state ripetute. |
| Integrità | SHA-256 degli 845 file pubblicati e SRI di 72 risorse locali verificati. |

## Limiti noti e parti non verificate

Quelli della [5.0.0](storico/5.0.0.md#limiti-noti). La finestra è stata provata soltanto in Chromium. Il protocollo per le prove manuali è in [protocollo.md](protocollo.md).
