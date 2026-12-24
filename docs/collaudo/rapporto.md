# 5.0.1 · Stato delle verifiche

Verifica del 24 dicembre 2026.

## Che cosa cambia

Nella pagina iniziale i riquadri «Come funziona un calcolatore», «Scrivere codice sicuro» e «Raccolta di esempi» si aprono, nel linguaggio usato l’ultima volta o in uno dei sei. Lezioni, esempi e motori sono quelli della [5.0.0](storico/5.0.0.md), di cui restano validi i risultati.

## Verifiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 292 prove unitarie superate. |
| Riquadri | `tests/browser/laboratories.py`: ciascuno dei tre si apre con un clic sul riquadro, nell’ultimo linguaggio, e con un clic su un altro linguaggio; le lezioni o gli esempi richiesti sono in vista. `tests/browser/english.py`: lo stesso passaggio nelle pagine inglesi. |
| Chromium, motori reali | Superate le suite `laboratories`, `english`, `navigation`, `attacks`, `upgrade`, `offline` e `bench_learning`. Le altre nove riguardano parti non modificate e non sono state ripetute. |
| Accessibilità | axe-core sulla pagina iniziale italiana e inglese, con i due temi, da computer e da telefono: nessuna violazione. |
| Integrità | SHA-256 degli 844 file pubblicati e SRI di 72 risorse locali verificati. |

## Limiti noti e parti non verificate

Quelli della [5.0.0](storico/5.0.0.md#limiti-noti). Il protocollo per le prove manuali è in [protocollo.md](protocollo.md).
