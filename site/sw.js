// Cache the fixed shell and the laboratories already used. The engine of R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '5.0.0';
// Keep aggiorna.html and its script outside the shell, including for future updates.
const paths = [
  './',
  'index.html',
  'crediti.html',
  'assets/entry.js',
  'assets/entry.mjs',
  'assets/entry.css',
  'assets/signature.css',
  'assets/theme.js',
  'assets/theme.css',
  'assets/background.js',
  'assets/symbols.svg',
  'assets/fonts.css',
  'assets/fonts/chakra-petch-600.woff2',
  'assets/fonts/chakra-petch-700.woff2',
  'assets/fonts/ibm-plex-sans-400.woff2',
  'assets/fonts/ibm-plex-sans-600.woff2',
  'assets/fonts/ibm-plex-mono-400.woff2',
  'assets/fonts/ibm-plex-mono-500.woff2',
  'assets/fonts/ibm-plex-mono-600.woff2',
  'assets/lab/theme.mjs',
  'assets/lab/languages/index.mjs',
  'assets/i18n.mjs',
  'assets/worker.mjs',
  'r.html',
  'manifest.webmanifest',
  'assets/app.mjs',
  'assets/core.mjs',
  'assets/editing.mjs',
  'assets/security.mjs',
  'assets/storage.mjs',
  'assets/zip.mjs',
  'assets/advanced.mjs',
  'assets/workbench.css',
  'assets/workspace.css',
  'assets/workspace.mjs',
  'assets/rmd.mjs',
  'assets/notebook-csv.mjs',
  'assets/r-worker.js',
  'assets/recover.js',
  'assets/guard.js',
  'assets/mark.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
];
const shellURLs = new Set(paths.map(path => new URL(path, scope).href));
// The laboratories, their engines and the English pages always come from the network, so that a page and its
// modules belong to the same release. A copy is kept for when the network is missing.
const laboratories = prefix + 'laboratori';
const LABORATORY = /^(?:lab\.html$|en\/|assets\/(?:lab|en)\/|vendor\/(?:clang|java|pyodide)\/)/;
// The pages that work in this way.
const PAGE = /^(?:lab\.html|en\/(?:[a-z]+\.html)?)$/;
const inside = address => new URL(address).pathname.slice(new URL(scope).pathname.length);
let loadingShell;

// SHA-256 of every file that can be kept, written by tools/verify_release.py. The caches of the browser are
// shared by all the sites of the same origin: a copy is served only if it is still the file of this release.
const sums = {
  'assets/advanced.mjs': 'DDHDBFnIhzGLLU5cNMKbL7kWACyOHBbm06d2QVtC4c8=',
  'assets/app.mjs': 'whi1ca4wZsvGHTl7j0IY/8vflmuKK8tSi8iN5rQDjI4=',
  'assets/background.js': '+Lshoubrx52YXr0NUX2yGRfCClERhmqtFqBD6LdPiU4=',
  'assets/core.mjs': '6bZVMe6RbTa+XGSrvJsfDSHCkrtXY3lDvfbD46Vx/vo=',
  'assets/editing.mjs': '1Nd2faLfjnT9lwXYrASfEUpxhEFAyXuhZxmk6RWzDok=',
  'assets/en/examples/arm/01-aritmetica.md': 'SM9A77AsP3M5E5id1yecLvlYG0gZ/HMGnHTmARTYrxk=',
  'assets/en/examples/arm/02-memoria-e-testi.md': 'rlzhMilYUC1Cj3rX5YgzyKq0uo7RlttbY9LhekWAn7Q=',
  'assets/en/examples/arm/03-decisioni-e-cicli.md': 'tmBzotke0t3VHUjSfBPIlp6mKewjAbzOPLRKOpToyAc=',
  'assets/en/examples/arm/04-funzioni.md': 'WIU+Bqv+Ibz0uHQmHO947GS3uD4aD3PP4KZ8fdPZvuk=',
  'assets/en/examples/arm/05-bit.md': 'oHddc4xmf2odsf49pgI+42T/t/oSehEnvA+MY8kYyk0=',
  'assets/en/examples/arm/06-schermo-e-tastiera.md': 'JP6tteal4bUDNFB3yX02SDyQojtHgN4KUo1mcVWZuVs=',
  'assets/en/examples/arm/07-algoritmi.md': 'mQ5wcJbQb6AZqRRMYReEv9JodkvHHauPjCGtdvE3J3o=',
  'assets/en/examples/arm/08-codice-sicuro.md': 'npggG1XGsw5SHALd112C0OttAR2NKpxxxqZhpeCy9l8=',
  'assets/en/examples/arm/09-programmi-completi.md': 'By1pTixQEj3fQWPWrdJTyHWMjxqIfLm4M9HFlc2y6tc=',
  'assets/en/examples/arm/indice.json': 'iWeUPqP71RwW0wpB30zhwkNJ9a6PwBup3iAthAhYw4M=',
  'assets/en/examples/assembly/01-aritmetica.md': 'DrT2P7SQ/OPcCWOYkaOxtbsKLcCtQB2g6fao2l5cxEs=',
  'assets/en/examples/assembly/02-memoria-e-testi.md': '7p8VqzoUqzGERxXlDTCZlwfpRfqg9Mrbb5OEGilWfKA=',
  'assets/en/examples/assembly/03-decisioni-e-cicli.md': '+Vgijnsue7aiE1yjxc82OqlElicxA927QQlqAcKnb8A=',
  'assets/en/examples/assembly/04-funzioni.md': '65OdJ9FdFMS54IcjeHOCTG0wkewPQhKzJd2AFiE5AkM=',
  'assets/en/examples/assembly/05-bit.md': 'jFwutZrNHCcALRxxk9V9+tAhie33TnGpcOU19ivuohw=',
  'assets/en/examples/assembly/06-schermo-e-tastiera.md': 'gHh0uKp6ODfWcYCLtGfaNVtHPXsJrqII7h1q3uJ2tfE=',
  'assets/en/examples/assembly/07-algoritmi.md': 'liKLcjV3n2jzcrc+8oQVUBPGDYBivIofAVF2eKeN8GM=',
  'assets/en/examples/assembly/08-codice-sicuro.md': '+aU58qm0Lp5S9O+slSHZBFlT2hFmUd+ZF3CJgnH7f88=',
  'assets/en/examples/assembly/09-programmi-completi.md': 'K+HUWi4OQ21nqkTMS+Hbrx2hABAuIYTuX4uzucy4Txk=',
  'assets/en/examples/assembly/indice.json': 'FyBJtEUclJUXYW7O0594kW/FiBhsD15ohCfgL7jALTU=',
  'assets/en/examples/cpp/01-calcoli.md': 'Xw6f2Ll7Ah2w9laqClLzplaA+tDYh+pakH82rchKwbw=',
  'assets/en/examples/cpp/02-decisioni-e-cicli.md': '9upX0lr7g5Tj4kCQU9Km8akQetje4JuFG/DVZJ2Aj3o=',
  'assets/en/examples/cpp/03-vettori-e-testi.md': 'jqg3AzI7E0qx+uTq60n3s4V9Irbb0TtvR4SykluRDCs=',
  'assets/en/examples/cpp/04-funzioni.md': 'WgiWoRz3vPRhY+tNbqERV9btwmTMgKYyquG0ldjL7ZQ=',
  'assets/en/examples/cpp/05-memoria.md': 'RVLddx/you1W3+25Eu8cJnpKn0LOguhcyoC8oNJiVk0=',
  'assets/en/examples/cpp/06-classi.md': 'Ztzyhn1Eh8rhu0w3W/nDc4TI07sHVTWBvaoNZHNH6LA=',
  'assets/en/examples/cpp/07-libreria.md': 'b+eyNtvP/7ibEhXBE7jYWTqVCR/+pBk2HxBOeK9hv5Y=',
  'assets/en/examples/cpp/08-algoritmi.md': 'vrfc+s+jmMiCEZEnoxTiCUa548sOPQgNQOA7nkKXHQk=',
  'assets/en/examples/cpp/09-codice-sicuro.md': 'dN4eMNYdUJUUzU4apeZCfKEDMU8EnXUai+xo/u1QfF4=',
  'assets/en/examples/cpp/10-calcolatore.md': 'YOlBe2ft4smwxYr2DZO3nLTr+TcNy/mvn2R9dwhxpFo=',
  'assets/en/examples/cpp/11-programmi-completi.md': 'GI5qYGEg0ecSuQoPdDc04zpis8MXhW1Kw4fJMaVLxLk=',
  'assets/en/examples/cpp/12-dentro-le-strutture.md': 'RBCpxDXPpgmAeucC8HasbnAkpEfGYXn4z9TEHj3rtnk=',
  'assets/en/examples/cpp/indice.json': 'CXfn3NtR720nOw5W8Iyy0M3+rFD7iiNY7Z9uW9T/OgM=',
  'assets/en/examples/java/01-calcoli.md': 'GYcVGI3pgWFS8lYovUUlznvnAYY8SRK1LMjGbSvqHtA=',
  'assets/en/examples/java/02-decisioni-e-cicli.md': 'bociDoWQeh6iNIYtUZSc9LyUocBIRNs3O6ED7TAoVFQ=',
  'assets/en/examples/java/03-array-e-testi.md': '1hXXj6tdo40Np4vycseZ+cbJK12hmZXE6NMN6PJeuNA=',
  'assets/en/examples/java/04-metodi.md': 'MR8iRRhWeRZdhAvOD8Cxp/x9qQIREkDviP0CtilORsY=',
  'assets/en/examples/java/05-classi.md': 'RUImq0IW4qZhk1wPpPezt9Up80oa2+4SpCBDBamYujM=',
  'assets/en/examples/java/06-raccolte.md': 'YHPmh8AQ2csxW8ja+vgOy7bFY8zdHbtjkdpXsTzvx3w=',
  'assets/en/examples/java/07-errori-e-file.md': 'EwIsjPWF13/5x24wHavxN9TtxNAHQJnGrOhcK93H4SY=',
  'assets/en/examples/java/08-lambda-e-stream.md': 'xKCKSTVIaCrKFD+xrpJRgd/X11rEiOlIzj9t+4sMYI0=',
  'assets/en/examples/java/09-algoritmi.md': '6+Bui++Pmt9fO54jShgfPugdSknYJIdfUnRNTAS9ueU=',
  'assets/en/examples/java/10-calcolatore-e-sicurezza.md': 'bpRTeOzN43nUKohImnJdbljFm3J0+rIXY2UE7oEGNj8=',
  'assets/en/examples/java/11-programmi-completi.md': 'KBwK/wApoSP7CM8/bhJH6AHgfGex2O/LcJ/OITkoFSA=',
  'assets/en/examples/java/12-dentro-la-macchina.md': '9xBbuowTor9cx06YQEgBny9N5nHwndiokz+mOVz/ZIo=',
  'assets/en/examples/java/indice.json': 'boRkJ8oX8+aK9PN0hlux7i6GMh6cr1DHOeH5L7q8W1s=',
  'assets/en/examples/python/01-numeri.md': 'hlVq8TO2+GoBbGxQ3a9/D0ISr5uGVwqPvrNQ1hLOMpQ=',
  'assets/en/examples/python/02-testi.md': 'p1UPrSOi2AAP6hbujJNTMWoje+xfS6jPLHfpzMjCXmI=',
  'assets/en/examples/python/03-decisioni-e-cicli.md': 'I9FbDXG8kCIDxLcLjjeOw/p1+6Zgro0EnwO4iy9D+6c=',
  'assets/en/examples/python/04-liste-e-tuple.md': 'zdR7lCMAgRZzijVov5tOSBRct23RO/k5cUwjI5zq/JA=',
  'assets/en/examples/python/05-dizionari-e-insiemi.md': 'rFy1DENPlS2xIo+oyepOdjomeUhovKEqYYuomIiR/a4=',
  'assets/en/examples/python/06-funzioni.md': 'QVm7wpLJTH64MI4Oae+OixkTpmGPCceIrYoXpIKRM5w=',
  'assets/en/examples/python/07-classi.md': 'TJrFhpJ8Tbve/gFx3v9Xp5ZSr/j3+2JS0V55kOVcWpA=',
  'assets/en/examples/python/08-file-ed-errori.md': 'UDxG3jlH/UtqpDQwUjMGxAb3XaKbPWpyKoVpcak+udI=',
  'assets/en/examples/python/09-algoritmi.md': 'jphNSV/BUC/ORnYjp/SG3gSaycXdS1h1twG5FhRQGv4=',
  'assets/en/examples/python/10-libreria.md': 'msVIrsgl8GXXcgR1qi2WoxfkO+CopdhXXd3qxiAtYmo=',
  'assets/en/examples/python/11-numpy.md': 'XTJ/d0HbWxgZl5S7FfHQDpM6/0faWycYH5gvuMJy+tQ=',
  'assets/en/examples/python/12-sicurezza.md': 'fXXDTKtz3ckJc+56GUHSA9v/+19RT/9/Soc2ExOHey8=',
  'assets/en/examples/python/13-calcolatore.md': 'TWTQ7s5MmCbBRaWQlJ+X642RD6SecHeDm7Rqg/cyApQ=',
  'assets/en/examples/python/14-programmi-completi.md': 'Q/LBflF2dPwXIjbsYYEj6yKk8gQ7ZOu71uDB54/Dy6s=',
  'assets/en/examples/python/15-simulatori.md': 'doSq1+agoA5HKZVJuVMqPn6zvyym+OhrfXjeCWSzyHk=',
  'assets/en/examples/python/16-dati-e-modelli.md': 'O2QLdF9rt88y+312M9y/nHYoZlipxL4W1Ghd78TI1S4=',
  'assets/en/examples/python/indice.json': '7+TwSzQzVt1aNjK1oUt7LqnQlthzR0bPJxB0eqcU+gg=',
  'assets/en/examples/r/01-vettori.md': '/dax3+6PX/1muobPp38jKtLhuvj0zN5+jctFJbEPtFA=',
  'assets/en/examples/r/02-statistica.md': '74Scw6ExqHLVhrnw1vRMxUVcv8VBtfWAF7XdSCqWII0=',
  'assets/en/examples/r/03-tabelle.md': 'iXfL+k5tIKHa2fDdqgWWUr16qirigVXafu7G6Mxfqwo=',
  'assets/en/examples/r/04-funzioni.md': 'MBMgCFxLUhW6IiaU04XmMbHSQLecyUBq6v5LF8+/hE4=',
  'assets/en/examples/r/05-grafici.md': 'imGv564RP2avGgoCtSBI/JlJzGsjPjDyhR8drDy8Fmc=',
  'assets/en/examples/r/06-modelli.md': 'vSU3nJ5H1VHPItM19TpEavhbuwJVCahcJNY/rCYTGkk=',
  'assets/en/examples/r/07-testi-e-date.md': 'qbEz2wHPwBhyDF70jJ6FacE2gdch1pjfwph8Nn9O+hM=',
  'assets/en/examples/r/08-matrici-e-liste.md': '6zP2Bg9BSmQT3Xu04rNgzsVZApUFjLFBeGml/pJQ/qw=',
  'assets/en/examples/r/09-simulazioni.md': 'InoTH00evUq6JntDNKj67FBhbnwOsoEVQC0pTn1T8iw=',
  'assets/en/examples/r/10-calcolatore-e-sicurezza.md': 'g+t7tHqxEtj5xsR7oIoDP5EWxdqPA2uZZ1T3jLuTwqg=',
  'assets/en/examples/r/11-analisi-complete.md': 'pwWBPfx9bfUk8DK5uifo8443jlvfx4OBDu7i+7iDPx4=',
  'assets/en/examples/r/12-programmi-completi.md': '/3hdjKOEZMY8mx6muv0H1tBq5TeC/rAgeMACSJwYlZc=',
  'assets/en/examples/r/13-preparare-i-dati.md': 'RXNY0cXiQxml0DcU+5gfgsquIr9V4gOwBZDrewPs7tc=',
  'assets/en/examples/r/14-modelli-e-previsioni.md': '9NY4f6BZlFfI7fJLMDdPx3gZO1pCM7S2osCa/oiG4Jw=',
  'assets/en/examples/r/indice.json': 'YXjajSddDDRD35RvItvYhCxbrzoBbzcKLqR6y6p+Grs=',
  'assets/en/lessons/arm/01-registri.md': 'BhRR1BC6N/YdQ0KG3WDvMgvsZDSdouo8cuULJF41UzI=',
  'assets/en/lessons/arm/02-memoria.md': 'Q5Q85KjGfa89mXY6nrc6KBKjHf6yY3dCniHbOnZOSoU=',
  'assets/en/lessons/arm/03-aritmetica.md': 'pNBoLyhlkqja06VSq5dEY09voWyJ8JnJkVcsIRWJTN0=',
  'assets/en/lessons/arm/04-salti.md': 'zM/mLIyY1R7FoOtHPLUEo/YZvCbY9rGI2711pWidC8E=',
  'assets/en/lessons/arm/05-cicli-e-array.md': 'aAYQUvasPM+WEgGSvSdRvf/Yd2UKoTlqMJh0SxzNXNQ=',
  'assets/en/lessons/arm/06-funzioni-e-stack.md': 'mrpMLELQbUEOb7zqifSPZ9zc2h3Uc9vOl8pqWDb+XIM=',
  'assets/en/lessons/arm/07-ingresso-e-uscita.md': '4zMd1mGT8phxPizixNfHmOcMvfNXHYEXVBs4bevZ0f4=',
  'assets/en/lessons/arm/08-bit.md': '8GPV59huUbrhpQ7vPYgrgDCLREoBjTrfQAEGm1PIuRk=',
  'assets/en/lessons/arm/indice.json': 'mUcVH3snm5g8ubfKGwVSAnEPHuE8zE/PF5hlPp0QCgw=',
  'assets/en/lessons/assembly/01-registri.md': '5zcO9FSzJLMi6BkCIDi/SALEq2ZEUI7gP1xkamg36Qc=',
  'assets/en/lessons/assembly/02-memoria.md': 'nXaagIoi4HBs7gVAa9gAYLXWTo771bXrlTHBSwoWU1c=',
  'assets/en/lessons/assembly/03-aritmetica.md': 'ikzzxUUBK9D1ynKU+ouuSURlaUAPBVrDI5LCoieOdK0=',
  'assets/en/lessons/assembly/04-salti.md': '16vSmh7KISZ3qLVeC+iJIzZjiO6fgRSbByTXK79REVg=',
  'assets/en/lessons/assembly/05-cicli-e-array.md': 'nRq9536LvXcQsF99vRF+PdtMKkRh9NyKuEY2/rl25L4=',
  'assets/en/lessons/assembly/06-funzioni-e-stack.md': '7ziPG1E81W9fGBJwCsnhCmn+8/oAn2BXcrf7faSZMho=',
  'assets/en/lessons/assembly/07-ingresso-e-uscita.md': 'P8t1q061+Gc3mtfFIiZpIoFHl95fYPQ4A525rdqYbfA=',
  'assets/en/lessons/assembly/08-bit.md': 'KQMXI9qcJE+BVr8fG4tXRoT5HXBnjckbGzCW7DDtKdE=',
  'assets/en/lessons/assembly/indice.json': 'eKf5uJeEEoJTxXCeW8qhZWL7djam4OjT0O+xGCHxx3g=',
  'assets/en/lessons/calcolatore/01-macchina.md': 'HS8p9r0UXy9/Clc23YwYnseQuKOLPJAXWBmVw3BUIbs=',
  'assets/en/lessons/calcolatore/02-dal-testo-all-esecuzione.md':
    'njAAyBvBUH6F4ga/fn6h3RbLtKKr0n0zUj+agxvFtgo=',
  'assets/en/lessons/calcolatore/03-numeri-e-testi.md': 'pPFkJPqDciW2uXboQ0wSdLpLBisl70oM+gIuy1cbexA=',
  'assets/en/lessons/calcolatore/04-memoria.md': 'zudKal/+m0XWXFLEOv4SzNUxv7gZ/Y/YQpWXxHBF7YE=',
  'assets/en/lessons/calcolatore/05-livelli-della-memoria.md': 'YclYIYN+Rkp/iWRDxLxwo0q4S+UZyPL+qMG/7C5XzyE=',
  'assets/en/lessons/calcolatore/06-sistema-operativo.md': '1u5av0g96iFxm/BnbVDQc03sKMn7CXVR/Y29yQWFwKU=',
  'assets/en/lessons/calcolatore/07-costo.md': 'e/vS1BoJqSgC6VODpVSD6cSqEnIAjHaZE0sDtVSxVN0=',
  'assets/en/lessons/calcolatore/08-porte-logiche.md': '5D2pPfFmoV0uICftZ/yL61BEIsinBzQRlWii4/IhCzY=',
  'assets/en/lessons/calcolatore/09-molte-istruzioni-insieme.md':
    'WPWqzNWmwkKI9wkmzZbvqBRnQQZsmoRPOiGslAMW5G4=',
  'assets/en/lessons/calcolatore/10-processi-e-memoria-virtuale.md':
    '9URjqDsKau5iZoGTJdXH7ZkkUBeNrXzuplObkI/DSHY=',
  'assets/en/lessons/calcolatore/11-piu-lavori-insieme.md': 'kue0yRehPpWPrIWI6x8M9OM0cY/j7uTf25dIz++WA7Q=',
  'assets/en/lessons/calcolatore/12-dischi-e-file.md': 'jXngSBY+zRMImGk8RTbcL6xpMTicGL3szbEX1symPlw=',
  'assets/en/lessons/calcolatore/13-dall-accensione-al-programma.md':
    'rhm/5UEEErPe4QCoUM9+pVPm86ToTueGwvZoDxlTdI0=',
  'assets/en/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md':
    'RChTYYMvC0sOb7hfcQTdHcN7JY74DbGY1XgrsUdsN4g=',
  'assets/en/lessons/calcolatore/15-due-famiglie-di-processori.md':
    'gJfHR645nH/0JA3Juda8VWHUZVfCr1besJRq8SDSXuI=',
  'assets/en/lessons/calcolatore/16-un-messaggio-in-rete.md': 'v3GgbleVEhdl2r2yQRWPGZkKfaMH4RlSwGaCI6O+BHc=',
  'assets/en/lessons/calcolatore/17-la-scheda-madre.md': 'FvoeuVpu5DGbIUKufA/WyIDPXoL2dAeLjHYcQEakhYo=',
  'assets/en/lessons/calcolatore/18-dentro-la-ram.md': 'DdDRlxpn5LdwQFZDlfX/tOWcvVve1DPYlRYLfLTlgx4=',
  'assets/en/lessons/calcolatore/19-dentro-un-disco.md': 'n9jP84yc8Czs7uOHji1zrQ6eOzQ1r9YuR641tKSLj+4=',
  'assets/en/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'q49qUOU9GcQQFA38XnWeJRZCSZivaSFhFJwG4RM2JCk=',
  'assets/en/lessons/calcolatore/21-corrente-e-calore.md': 'g9lJFxkYEpgNKqgdl/GmN56ZN111+FXgQts6o5omXwY=',
  'assets/en/lessons/calcolatore/indice.json': 'vqnXVyK0cMwETzFRa043+RknLEfCKvAC5qHQA29T45U=',
  'assets/en/lessons/cpp/01-struttura.md': 'DeHfSnvDoXxl8t2qLCxgYaJx5DORUyCyRSY73oGzmbQ=',
  'assets/en/lessons/cpp/02-tipi-e-ingresso.md': 'gBOodQCFssDsrUwr5S2IVAIW5dJn2I996H8AXKfNzmo=',
  'assets/en/lessons/cpp/03-decisioni.md': 'IFUClIFLNFuNGDgvK3AoSmVTmLSIq68oYCo8tp6BBaI=',
  'assets/en/lessons/cpp/04-cicli.md': 'JN87VxITiba9xvZmAyhusucD5YM9Pu8qSQzywf9BveE=',
  'assets/en/lessons/cpp/05-vettori-e-stringhe.md': 'dA734g6wqSrx2sNncEwvcrh+LQpqX9L+1oBXYYFshIg=',
  'assets/en/lessons/cpp/06-funzioni.md': 'ihWfilj09QvKxZCfI51Dk9T6Zeq6FlJ6PMP/RxsnhL0=',
  'assets/en/lessons/cpp/07-puntatori.md': 'FLjfFDsqT9WNIXBxNiDbLdlfK3/5w8Kshj8BRADns4M=',
  'assets/en/lessons/cpp/08-classi.md': 'aAgrqmgo+VBkZWn0Wdw5QInZtztaakl7Blx7tbO1LGo=',
  'assets/en/lessons/cpp/09-libreria-standard.md': 'WTMcGOzyrHyMMhS2dXXrp/3HrUhRrKa2CWzpOrwR4Hw=',
  'assets/en/lessons/cpp/indice.json': 'su5nR/Ut/EJ1YmqBUJgC5wANN8Po+I+uI+E9ZJDwLFo=',
  'assets/en/lessons/java/01-struttura.md': 'dUpuJc+O49kpNeckduYbyBuhei1LBC66+LgSC7V3dS0=',
  'assets/en/lessons/java/02-tipi-e-ingresso.md': 'khW5uTC0f37e+AVG+diG556Vv95j36YyYivVwRQu/XU=',
  'assets/en/lessons/java/03-decisioni.md': 'MnEHq3QrXxs9s0/dcEGBIqlHeb6BjYiVQ7ISyMBQow4=',
  'assets/en/lessons/java/04-cicli.md': 'eIlrCzJP/SpfI/CHWzGzih2zU6Smg9862yDlFO1KVK4=',
  'assets/en/lessons/java/05-array-e-liste.md': 'MUIRYnOiC/Ew65swLST5EEpDOpRRITgCUCKBEuj0SsA=',
  'assets/en/lessons/java/06-metodi.md': 'ErnUBXqmHGb7nKWVxhSW98TTWD2HbHD079jjVZfewZA=',
  'assets/en/lessons/java/07-classi.md': 'NiUE/6Emvz0VoxnG98TeHoT+Nl00OTW+R/pi8BsQ+4I=',
  'assets/en/lessons/java/08-interfacce.md': 'tLIIGVTgoyuo8bksYItoj9KUMFCJXp+Tw9wlYSe2JLc=',
  'assets/en/lessons/java/09-raccolte-ed-eccezioni.md': '7liL21d01973uzD8e1Seda/BHFyu0fSW1Ii4wc2pXIE=',
  'assets/en/lessons/java/indice.json': 'iZyiQ0N4BkSJEo7tsiLZQNimNPob69BE/kE/FgMktjI=',
  'assets/en/lessons/python/01-primi-passi.md': 'bL4wk+5iHoyXK7XoZ6FMSI6shxvuVRI0PYz6ihQV3p8=',
  'assets/en/lessons/python/02-variabili.md': '0BYVDN5UZJt+Grh1luqa89cSAYi0raC4y8pSX8z/PIU=',
  'assets/en/lessons/python/03-decisioni.md': 'MqzW6+Brd0lAH59M6ySJMPK2kKsAh558INObVvzI/z4=',
  'assets/en/lessons/python/04-cicli.md': 'mdSZbGXyq3DK5sfyZSooWhvPP3sG4P5+3lfZaEyw3gI=',
  'assets/en/lessons/python/05-liste.md': 'lNvcjXEmWvlLkA6jxXsEANX0ivzkrReeYY+PyjQvU7M=',
  'assets/en/lessons/python/06-funzioni.md': 'BXb0jYm9Gm/uWzE9DONzd2KOcVLyoU4zSRNmpdEqwAU=',
  'assets/en/lessons/python/07-testi-e-dizionari.md': 'qrAZbvO+QH9ZYS0ayaFMfOtVbwdOmNTaT7AAxDHe91o=',
  'assets/en/lessons/python/08-file-ed-errori.md': 'J4gVZYXzjDJaWJaSwsbHgtJ7TmwL5mBYyJJC/eGUUJc=',
  'assets/en/lessons/python/09-numpy.md': 'wKr8d2tR5lkmsIZm5RywPkT6FZ3BfO5dz4n1zCQ88tY=',
  'assets/en/lessons/python/indice.json': 'ieW4e3RJOheDb4l6w5d6bqoh5MzbLvO5iaA1+CebxYQ=',
  'assets/en/lessons/r/01-primi-passi.md': 'QjuzsojpT5xTDMwbqiSdqUdpIa7dv7C/IVoqsfySU6A=',
  'assets/en/lessons/r/02-nomi-e-valori.md': 'RBsbgFXaNED7wq8WKCx40pfT6GauOUAJALYIyEKL6xc=',
  'assets/en/lessons/r/03-vettori.md': 'bq1Dmc6/aP/h8CfLGnFLcAdLZR9v+jQETUoy1OQhgqQ=',
  'assets/en/lessons/r/04-decisioni.md': 'u7bH1OtLqBXo/2bodxJPy+dx7IBW8Tk4/fFnp3Z0IAI=',
  'assets/en/lessons/r/05-cicli.md': 'ZEfxqgfOOeLQzXjIHk7+kWNOccRw76MWH80eUF0I+qg=',
  'assets/en/lessons/r/06-funzioni.md': 'NkHGG4DRdkxHeJ+VSBxIBKeR2Jz+4iEEcp6V8lE2vzI=',
  'assets/en/lessons/r/07-tabelle.md': '20vLTMyx8y6RquBomqrJHILNz2QO9xwlN8xG7EcyykY=',
  'assets/en/lessons/r/08-testi-e-liste.md': 'GMmHdw5vRTxwVckhyjGoS/sb8xhujhQW8k3ezwp88nE=',
  'assets/en/lessons/r/09-file-e-dati-mancanti.md': 'Bnf6ql8ErimZY3pGSygjL/UGWPlz3qLAteOB6oDb6Z4=',
  'assets/en/lessons/r/10-grafici-e-modelli.md': 'QBxlHBL90/FqHK9WMg6bOw3qf4JgYXCQ9aUmKOPrTgw=',
  'assets/en/lessons/r/indice.json': 'SCDVT7kGx6rtJTDlz5N15vo3SaX2UphwbRlrNOnQgpk=',
  'assets/en/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'jOuAlaQfy+7VFB+txzJYwoYVrEOHnXuA2LZrJpQPD74=',
  'assets/en/lessons/sicurezza/02-oltre-il-confine.md': '+arPtTqzV3Wab0HlnRd9Q419biRpm5kxGnxEDYAhyno=',
  'assets/en/lessons/sicurezza/03-numeri-che-traboccano.md': 'pbHTnmEne9fPV0JtOdgSsivBRmTPYERcEB2fH4LkIsE=',
  'assets/en/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md':
    'a9ikjyjpDrlRYJjE5tyYGkocIFdZX/13R0Th9dJIfz8=',
  'assets/en/lessons/sicurezza/05-password-e-impronte.md': 'gqqeICMCTsvlgvWm8NQcjIz28YRNFr9VnqdjKRr0ggs=',
  'assets/en/lessons/sicurezza/06-caso-e-cifratura.md': 'wn+KWF/FYWTLsv+faRxHrh9RgDT+b/KkBtx/gwtLFdw=',
  'assets/en/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md':
    '28noKDPvc7Ho12UgVlAKs1PNPHIDB+WW2CBknyPSe5U=',
  'assets/en/lessons/sicurezza/08-quando-qualcosa-va-storto.md':
    '0AJRHk9GGaYByRsx5anz0eu56trHmtBCO4XfRwz8eJM=',
  'assets/en/lessons/sicurezza/indice.json': '5JNNZZwBsqcLICK6jn6P0ud5cyhMNBMwfjIs/SohdyA=',
  'assets/en/texts.mjs': '2uciQASdNC2eCipNdTI4gdB8peQ8tx/9eK3VemWCtK8=',
  'assets/entry.css': 'Nz067AQoyrWp8kQRntd28TKxIYlPq+RXlr6LTGNSZj8=',
  'assets/entry.js': 'Esu7Dd86oYmuXqkaQdWRdFq/cGyxU64HK+0Hr9BmxYA=',
  'assets/entry.mjs': 'klE7N7dZNHZACn1xwUZ5x8DFxxMWDSw/shE7ReToy5k=',
  'assets/fonts.css': 'SakeJZgbek7EeRWSKehV1VfqNQB7otV5fjoYtDZhcVs=',
  'assets/fonts/chakra-petch-600.woff2': 'pYiGlunrG0u77MjrOSK4Np9J1L3bciY+Azy9F/OZvnY=',
  'assets/fonts/chakra-petch-700.woff2': 'zlCV3ByyAKqpOeOAZ6BncBjRDp8m7DjNzxVXrFJPx3U=',
  'assets/fonts/ibm-plex-mono-400.woff2': 'CJSfco3FLVKOabFmfRXImlaGpO6aKW/5CYOYX5nDgPc=',
  'assets/fonts/ibm-plex-mono-500.woff2': 'AdKFRHQJyKWIaSFiQ5oDi4y9eHEwnuICZ7DS2RxujiI=',
  'assets/fonts/ibm-plex-mono-600.woff2': 'DR8LjQciIk4y6fKCYb3IbHkRW+c0RK5ezrc5dqG834M=',
  'assets/fonts/ibm-plex-sans-400.woff2': 'O2RpkdMAVak6TsxJlxPUNHlTp0qUfsq0NatyBwy9qw4=',
  'assets/fonts/ibm-plex-sans-600.woff2': 'iWCFHWkcBU7TjiWb3PGmGQ0Ve0ID7VuzLGMqhj+47C8=',
  'assets/guard.js': 'nH6tzAdqxamB7KmBJI/0o6t0U/W/MxAAE4Szd06QGIg=',
  'assets/i18n.mjs': 'fhW4HuT2hfTvVSI7EewDOFnaFdHWmZelWFLGC1YMYkY=',
  'assets/icon-192.png': 's0W3Qs6DT3RiN/eIf33q5f5m5Ed5iqdbT+dwr9yRoyU=',
  'assets/icon-512.png': '8+yVtIgHQzIlbyylzyec+gpcwD1Tf81ZtB7es1m8REk=',
  'assets/lab/app.mjs': 'St6HsQxMFdtXkTjrTbt3fFart0W7UzS68bVSptY0s5s=',
  'assets/lab/archive.mjs': '12NAAIBW8WmVXzIj9QsJB6rjYfQEMTkFOTma99zbD8I=',
  'assets/lab/arm/assembler.mjs': 'Jor9+Miw/YKhlPt1f+DqRASmUk105qwhZ1WojDU6RNg=',
  'assets/lab/arm/encoder.mjs': 'Sw2Kl5CrXMlRs9bGwwWwE5pvzigClj0vCK6GMRvbNS8=',
  'assets/lab/arm/isa.mjs': 'Fj5u2iEJDa4wZFeYfh0JBLwN5P5QAAWlrkyW+5pnTno=',
  'assets/lab/arm/layout.mjs': 'mbjCU+eLn19l2gLKU4vEBwdSErFXJUa1BTOH1n/wtXA=',
  'assets/lab/arm/machine.mjs': '6hvgxRM18XnOrK7V2J2TxUxmCUTElevulqqpJoD8pCo=',
  'assets/lab/arm/processor.mjs': 'oJsr6xvHCD8GiJTu/BB+ueyvkuLmhlWkhOqbduUhX1M=',
  'assets/lab/arm/story.mjs': '+iOB4u8Xbb6UvCqGUBYDd7GptW1wirCCuVErWU3LUes=',
  'assets/lab/arm/vector.mjs': 'DaclOv/sahPCvQBh8kWP3h1NpB+DMwuxxoYgjZMBO0g=',
  'assets/lab/asm/computer.mjs': 'lLFXRVUZHGQBDwCQ5uJ7M0Abmd/crxscH0YwuiWg2MA=',
  'assets/lab/asm/library.mjs': 'gOFKum3+rRt5COW8NKjL1gHjLTvE/eLeSSalJzn6mTk=',
  'assets/lab/asm/lines.mjs': '9lgvihK97AYJxJUBrsljFgalXPE92rmaVEvBW0Vv09g=',
  'assets/lab/asm/source.mjs': 'cxieQto3Azl97xhIXFkBvrxiuH+T4G5kbEZRxkDviZc=',
  'assets/lab/asm/system.mjs': '98D6hn1DzOGhFjFFQ+SyZZDZQUhVtjz+oBiBR5j3/GU=',
  'assets/lab/asm/tale.mjs': 'WSV9c7IRDVe3D5K99WQ45FWseo1eRqtoVwHpNr7e8bY=',
  'assets/lab/asm/text.mjs': 'zwJJlb56xnsvvDO10fp4BZ7gNWdEPKA84QMusEiQ43s=',
  'assets/lab/asm/values.mjs': 'q4zicZiRlRO859bAZvbz8rRpDNiHXTVFac+CJ5+1w5I=',
  'assets/lab/checks.mjs': 'CF5GppvD/ieUQq0jiynapYIg/gS7PMRecF5bNePtA9Q=',
  'assets/lab/computer/board.mjs': 'Rem7Y9tyTJ2q0oY/QdGAp9urKb73qp9T6gH815IUBs0=',
  'assets/lab/computer/boot.mjs': '9TfkciJUhdzTN6xp4rFmkGH5Ks8xS7rdap5pLCVjd/s=',
  'assets/lab/computer/chip.mjs': 'Wk402wKMQVE0c5Q9JQiwqHUTiHMOigqHpGDqN0gcFAc=',
  'assets/lab/computer/dram.mjs': '2Yf9kvbaMliTDLuQpQbZYTd8AVyYK0g8Z0eT1lHPpX8=',
  'assets/lab/computer/font.mjs': 'SIm73nsK1ArwP3lu9qihfV1gtW08HbnZ26RM7ce26TY=',
  'assets/lab/computer/insides.mjs': 'uXLaU1QZBczyoBVeq3VRJnSUzQCJXG+EGST6u39XCGY=',
  'assets/lab/computer/journey.mjs': 'Mu5BZipXg3VtS7XmVymb2RT6h2fSObObmJBUSO4Fj48=',
  'assets/lab/computer/single.mjs': 'vJugf4qht3RPAzB/gthxrrUc+5LX8MB+e6VfvIImR1M=',
  'assets/lab/computer/solids.mjs': 'M6kZniLEa+R1dgUNjOvdpi9DEnGJPQ8o4hKSCYXfGlM=',
  'assets/lab/computer/times.mjs': 'R2lg3pEwS9n+TWTuRk+KSq8fGm5ULNRW/owxYM3EStM=',
  'assets/lab/computer/tower.mjs': '83Xg0YB0vPiKZXY8CMv50YZhUUQ03/pGkFR/k+J24+4=',
  'assets/lab/computer/views.mjs': 'nKNRsXC+1DOU0fa0nXVxL6YBM4N61HT+mXjrWaIi3os=',
  'assets/lab/dom.mjs': 'VRrVRDgcQAweEuFWCQ51qgICflhC0ROet88yndg4/ng=',
  'assets/lab/draw.mjs': 'hmrUDqryGcMCS637Vaq9B01IKdReQ0nU2VjQsi2gJ/c=',
  'assets/lab/editor.mjs': 'Pu3ZQoD0eX2d38zJhlA7vP2YNEJw4HH5MZ16HqkTkUI=',
  'assets/lab/engines/assembly.mjs': 'v3uFKw6xug7nHzLcRNe3hkqx0ss194TE2vzj51m2Xlk=',
  'assets/lab/engines/bytecode.R': '+fK/pFTaP63luDDyzODQcjzKfuaxWlrofECVXt9l/qc=',
  'assets/lab/engines/bytecode.py': 'wd/KsNl1f3VxU8JDsIUtSp/zRGj/bgpDbeOgfU9E18g=',
  'assets/lab/engines/cpp-code.mjs': 'Aee2a6fubXfTj/1Wz7AbKCd7DyHDOlPam1wAel2g/EI=',
  'assets/lab/engines/cpp-flags.mjs': 'GqibsYsRbXY0qU1nZpZsOU8t06Pxr3ZJHTTieVmq1Ko=',
  'assets/lab/engines/cpp-observe.mjs': 'VemJMoRxHKOlx4kjKQrzEvsHNvctjIFvdsOObIGTGVg=',
  'assets/lab/engines/cpp-state.mjs': 'H0a3xw0JTUehFwuojhd9Uz+yxlyjj/+/rKsuRHPDt50=',
  'assets/lab/engines/cpp-trace.mjs': 'tfIUhsoOKeD30U7tfbz8Zbsf41EEl5sWYeGWmfpA1vE=',
  'assets/lab/engines/cpp.worker.mjs': 'sxQr/iIbmy1VTsotSQc8bYIT+TJo4svqTdi78y8rg5M=',
  'assets/lab/engines/gently.mjs': 'fi+aTacmcyi6TtkU7jFxe5fYvuw1jw6RwXBTiJL0x5A=',
  'assets/lab/engines/java-classfile.mjs': 'Nwv2gn5wlYv54jO2mDt3m22j7+/p1Nx5T2iYhtGBHC0=',
  'assets/lab/engines/java-code.mjs': '6wv7iHTpAJ5OUXkUVAROwgAnbvIzVvWXbTH3d7ScklY=',
  'assets/lab/engines/java-library.mjs': 'zeSzzBhKGnA27Bm6T1aC6UohTsKrWKeeiI9LX537ATI=',
  'assets/lab/engines/java-names.mjs': 'Nqtopchdth4w1RgEozG6XEmgH6U7VLNMNG6cPFzHQeE=',
  'assets/lab/engines/java-observe.mjs': '+M2MbCrFRvZsKFfcMXGgcs+3kPGF6/PlqjrhDUgN2qY=',
  'assets/lab/engines/java-runtime.mjs': 'A4O/c5HOUsCgxi8vZsI8AFISEtS4SQjYuOj2gKkHY68=',
  'assets/lab/engines/java-support.mjs': 'shp1Uz/5wK3suwkm4GR14vT9U7QzN4zQRrtscWuNYBU=',
  'assets/lab/engines/java-trace.mjs': 'h6NOodbXaB5LTg6rBZhUXHkb7ZCvJS+HaFRCJE9+GTo=',
  'assets/lab/engines/java-tree.mjs': 'BIMT7MB6SxHzVTC/OsOVZILJh3d795g7jyH3PtXlRnQ=',
  'assets/lab/engines/java.worker.mjs': 'ee63sGzh6eIOXTuhxdh/MMcS2VQL221sBNyWSfNy9Vw=',
  'assets/lab/engines/lab.py': 'XnMleuXWQU1OXco6q4xxngCEn5KOs1e5hLHEVx3wV2M=',
  'assets/lab/engines/observe-memory.cpp': '6X9sWe6rRy8sYBBr7vflyvAp4uzp3eNCIzCnsVzfFcs=',
  'assets/lab/engines/observe.R': '0xSTaZcJRMkRXXfYAmXOlLHe8XpraaOdJTYyu7HEfro=',
  'assets/lab/engines/observe.h': '4xb8urNH6lYo3CclVESCMS3KW3vu34HWoNY/t0YQcq0=',
  'assets/lab/engines/observe.java': '/nk8rNx1J4QYlkFwFx+6ogZKXmZrgyV5JufFDnOAL5o=',
  'assets/lab/engines/observe.py': 'k71WkcdApRSXtifFZcMjH52cRaaUqMhQUpjJ9Fymtx0=',
  'assets/lab/engines/python.worker.mjs': '0gybc/NR1d0gOseQHqhh2C3YUkdzLLt2HWDj32xnQvs=',
  'assets/lab/engines/r.mjs': '5T5bPrJ9IcXFyRBh0BOx8//hf8qR97EXy2dO6nosAwE=',
  'assets/lab/engines/session.R': '7u1EsxJJNpdit2i9cQK6N4K3/ikw1isL1IBGY9nAlNI=',
  'assets/lab/engines/steps.mjs': 'x2QZPRNWo3eUut4wHe3PUHCjLUtaubr0wlij67i766I=',
  'assets/lab/engines/trap.mjs': '/DYxY5vxJp/Fqv4PXVQsQpjba63sZHO5BGHM2WiXbfg=',
  'assets/lab/engines/wasi.mjs': 'sLAgscY+37SAguN1m7iHUFNj4QuEfBFtbS8++6ERGek=',
  'assets/lab/engines/words.mjs': 'oK2fZ35rQPyBxgLNBl8dw4z688F04MeZK1q78KVsJ/E=',
  'assets/lab/engines/worker-engine.mjs': '2lMiAfXRm6Zw0ZlJr5k2zAS1GQpvTXItna29AhWqXKQ=',
  'assets/lab/engines/worker-host.mjs': '4GdymysQdjEkjAZH2qoL0LgB+ghITffMhTeE5qvOpuM=',
  'assets/lab/examples/arm/01-aritmetica.md': 'Cng/fPKkNzvA62k00Dk+wl2eU7gBiotHh6mzIV9Js7w=',
  'assets/lab/examples/arm/02-memoria-e-testi.md': 'kQFmD4URXRPFslFyk+Zmwze9JWHnL/d9UozxJSg+Pww=',
  'assets/lab/examples/arm/03-decisioni-e-cicli.md': 'QZo+fNq68Hi/Af9BV23dxV1NOf9p/z+G2JVSRrB/vYg=',
  'assets/lab/examples/arm/04-funzioni.md': 'Qr+mVdvts1KYCyHgPuCdOKIkZbM/+JnWMDJQ7b5EvHI=',
  'assets/lab/examples/arm/05-bit.md': 'XqOnm7MBbvnpwig1zDWu5XK1ChVIOBUDo48F4YiIxlI=',
  'assets/lab/examples/arm/06-schermo-e-tastiera.md': 'yXZB8Z3lLPPDnqrOoYpgobx0kmOg+a7g0rAaEW5ek/o=',
  'assets/lab/examples/arm/07-algoritmi.md': 'V4EmWDS/DqqUyiCci6Z0IBtydpRsSCSTdlXU7mC/fVw=',
  'assets/lab/examples/arm/08-codice-sicuro.md': 'W2azociWqvns7+QBgyvqef1OU44jpEiU0jIoqZHBMP8=',
  'assets/lab/examples/arm/09-programmi-completi.md': 'jcaaeGrh9NtoVSani2fysOBuNBslg3KhbtB05BQxoKU=',
  'assets/lab/examples/arm/indice.json': 'JWZGjAm31NF71NP9eUaDJ16apukrbFx2QXbKsXmIADU=',
  'assets/lab/examples/assembly/01-aritmetica.md': 'GVcf6fa+YdpoUkr9DvrC1i/t4e0aBipJT6VnH30nwTk=',
  'assets/lab/examples/assembly/02-memoria-e-testi.md': 'bDYYWNUljFLeSxBBNcFJU15wOc90xvMcXgb2Phb+Jt8=',
  'assets/lab/examples/assembly/03-decisioni-e-cicli.md': 'nAyxgFqhBQoan3MewBhJiETksGaw6koD1NZlnW3g8vM=',
  'assets/lab/examples/assembly/04-funzioni.md': 'ZydKd0AIrqRXakO1yREhuFsz77Nm1qLsAdOEkSAfp3Y=',
  'assets/lab/examples/assembly/05-bit.md': 'E45WVwoLT7iRo8+2P/dX/HCzAwuhRrmlVv2DlI1ncSg=',
  'assets/lab/examples/assembly/06-schermo-e-tastiera.md': 'hlWfyWwS3PsRJsDwx/gBQDXjQYmdu/cLfOs+XWJwf6M=',
  'assets/lab/examples/assembly/07-algoritmi.md': 'tLg3r5DveGpZW/I6eaR0HYj6aB9Mq7k/O+NzsbDsMgc=',
  'assets/lab/examples/assembly/08-codice-sicuro.md': 'mYS1Hgf7KhmLfWk3VsPuDnyIgMe9dgOcwS7yrmUXKtc=',
  'assets/lab/examples/assembly/09-programmi-completi.md': 'laCrgS99w2ZOwbs2OxJ2SyNln7KB/JrmsYlZkO2/i+E=',
  'assets/lab/examples/assembly/indice.json': 'y9FmEbsVLnfbHXbDEyW6LjsUphHbUa6GiWX289+K6Gw=',
  'assets/lab/examples/cpp/01-calcoli.md': 'XxEbOMmjlyXJ9/4ZMYoLnHZe9l7ZpPUpXBjhw4wgk60=',
  'assets/lab/examples/cpp/02-decisioni-e-cicli.md': 'KxGPVLYqK2bjjFGKL8AOeYQuePZw0la5sOclDaHyMnc=',
  'assets/lab/examples/cpp/03-vettori-e-testi.md': '3oCESjzeISbpO0CmyHVgSyLhB2Jc1zxaQG8uWse6wfw=',
  'assets/lab/examples/cpp/04-funzioni.md': 'YJ3mKgOkzRAbXAbon3erJB6yHGYS5Silh45YK1RNcHw=',
  'assets/lab/examples/cpp/05-memoria.md': 'YDr2IIUy4C3+AjhgCwb5wKNwCRWGQDTevE0iR5SQr8Q=',
  'assets/lab/examples/cpp/06-classi.md': 'B0qyDtu7d7EU9N2phqWOl/r3DKh7aBMENxhkBySb71Q=',
  'assets/lab/examples/cpp/07-libreria.md': '08NrtHAoAXUoe+TOJCmy7Lvts1lz0zoxCoiJwmlfgT4=',
  'assets/lab/examples/cpp/08-algoritmi.md': 'MgzAXT3dqq2QzBisamiUx/lRtTcyylLYzJThhjJnYUY=',
  'assets/lab/examples/cpp/09-codice-sicuro.md': 'IGafgdO8eyEqSWotJe8XYAd2kLubOSegbe7ViCIrzHA=',
  'assets/lab/examples/cpp/10-calcolatore.md': '2Pku282+8q8ObTqF+90OVDGcEepGldbov2Tgw8qNEEM=',
  'assets/lab/examples/cpp/11-programmi-completi.md': 'r7WJXaMfhLdGRfz+dM0bL7HEilDfmiY1iVQhaXOaUUc=',
  'assets/lab/examples/cpp/12-dentro-le-strutture.md': 'SwzrnkeNlubxy6hzxCb+OcuZAK8nH8p7P9AmOnw/a50=',
  'assets/lab/examples/cpp/indice.json': 'AcH+RTajFi/GZHDR2aDFaUT/UWw5+i52Bv/dpjc5L0c=',
  'assets/lab/examples/java/01-calcoli.md': 'sJvTirKGnZWgf2Cl/hH33/Q3FF8bcoNcArjOurARO/U=',
  'assets/lab/examples/java/02-decisioni-e-cicli.md': 'i9D5vD2gnUYzBm3wDY8+iWtab0uqe38pnDZ+Lk24hmk=',
  'assets/lab/examples/java/03-array-e-testi.md': '/aPpKyjCScPXBxa/Vvt50DvwIsWhbM0+JR0TzauYD8k=',
  'assets/lab/examples/java/04-metodi.md': 'TYvXgJSBfLXnBnMYnmdEsacr7VaFO52oFQzRKcX+B9M=',
  'assets/lab/examples/java/05-classi.md': 'iVa2kroB0lDgDB2nOnw+wsVbpfHIcLqW9Zs8ePTeHKM=',
  'assets/lab/examples/java/06-raccolte.md': 'ABND1ZP+CS64qrue1OpZ5JG3eGZO7Pl7hOjI9sV1/Jk=',
  'assets/lab/examples/java/07-errori-e-file.md': 'o8HFtY/4Wwt/tQLzEdbCGijxkysEVbgAIzG1Tvo94eg=',
  'assets/lab/examples/java/08-lambda-e-stream.md': 'tFkvvA+kleqGH1yCko1jiMq7ibD3tOiNr628b/VKFLk=',
  'assets/lab/examples/java/09-algoritmi.md': 'ly9BUze4LZRYMayWL3tcn9sRgi9Tmx5E4NWlmXy3Gdc=',
  'assets/lab/examples/java/10-calcolatore-e-sicurezza.md': 'EDZ2WWISzG77s6ptx+Q0KqJStBvxCNKkyR0oqS8Wen8=',
  'assets/lab/examples/java/11-programmi-completi.md': 'WNv5V7m4l3j8ePwYoMN6SktEgNxM4pctkAvLa3EVbFM=',
  'assets/lab/examples/java/12-dentro-la-macchina.md': 'na4jkoukB4W/35n8hPRWUDtTw286ytB77uG6Kbe1o8k=',
  'assets/lab/examples/java/indice.json': 'O5WAwU71oul/6+8vmFn7RKEtsRwIPvBSv8No3UqGHeo=',
  'assets/lab/examples/python/01-numeri.md': 'lkouQawAxjXiDngcyrmAh0Uv7NetN31m0NPs12ATZ/g=',
  'assets/lab/examples/python/02-testi.md': 'Q3/2sMXsFabCcTCdIufmjHZTAi+p47c72jp3vrz8TgA=',
  'assets/lab/examples/python/03-decisioni-e-cicli.md': '1UJRuOplVAqmqdT9mYClfAgMnNFxWNXDDufGzqejca8=',
  'assets/lab/examples/python/04-liste-e-tuple.md': 'BNAop+fVLyw6IKj4LbQ8r/E3Rlm46AIJSA7rjDRm1QI=',
  'assets/lab/examples/python/05-dizionari-e-insiemi.md': 'urgVnIrSRj4JUV6q/fVHkS/kk9CAtXmrFdoz8ENNVDQ=',
  'assets/lab/examples/python/06-funzioni.md': 'PjHkBmnIs/k3GS+crsRxGxxZQr1buVsM6K9E4NFa9vI=',
  'assets/lab/examples/python/07-classi.md': 'JPUiUThlc8hjnftdN1DrT5xBzlb6eSaTfCU9g/5ZV2U=',
  'assets/lab/examples/python/08-file-ed-errori.md': 'xRIS+gAnCIQoMOEQfFyJig3vSNkx5N46ESYJHXWcfhg=',
  'assets/lab/examples/python/09-algoritmi.md': '5fCbYomIfEXgI/AEozWSz6EfLSxukd5ga7OHk+vnGd4=',
  'assets/lab/examples/python/10-libreria.md': '2UlE8i4+2oGgTCxY3q1uApT6u67YFNliSGBrE2bcHmE=',
  'assets/lab/examples/python/11-numpy.md': 'QRaFW2mX1GEqt3YJxAjZAi7Q75VTNnQfignOABGdpIU=',
  'assets/lab/examples/python/12-sicurezza.md': 'Ret/QmZ3lVvm+9C7+Otl6HlhactlCOa0AFUexds77mw=',
  'assets/lab/examples/python/13-calcolatore.md': '6cb79rSRJ2NFKfM7QOFmGiiTyLHK5FlbnKLgCY7w8Ws=',
  'assets/lab/examples/python/14-programmi-completi.md': 'R2WHHqXCB9YwrRjdiUkRX5YqUt751cEaQnC0p5GTLE8=',
  'assets/lab/examples/python/15-simulatori.md': 'Ub037tqqK1vsPms+1UCYW9Fl3uLJCpZ6XzRofwXuzNA=',
  'assets/lab/examples/python/16-dati-e-modelli.md': 'newXShQ7VHFIbB96C69lmXSbnDZn/Vg1HOE2vwkIAbU=',
  'assets/lab/examples/python/indice.json': 'ONq8pdVjhCkueT+sswZx7/vOLayIDqt3Xifr1SSr208=',
  'assets/lab/examples/r/01-vettori.md': 'Yc8szKU2lYDX28e8Dt1yIx4WlwLqCnCsObk0m43E2LM=',
  'assets/lab/examples/r/02-statistica.md': 'Z76Pp6tcEGOt2SvTG4ag2X8I2FnHFhSJhE+ypxbXL9A=',
  'assets/lab/examples/r/03-tabelle.md': 'Oeb3PdEX63KA0K6sOJJFsewSyk0iBv5gr84pJ/DLL3k=',
  'assets/lab/examples/r/04-funzioni.md': 'IHM2HgGK2lT5jktcJX5d8IjamQ6IKbxbNPnVOyY6nao=',
  'assets/lab/examples/r/05-grafici.md': 'vMsCegrugrxHdgaOLqnCiDU2xlmSGZ2hVOzPZZLxgbk=',
  'assets/lab/examples/r/06-modelli.md': 'CkVc51XpFUSQ4UfplTbbetFRIRtssYQUs0pQn4fOo/I=',
  'assets/lab/examples/r/07-testi-e-date.md': 'Y8zayLvSbURrcFppDdECHExIMkmsNRs4MuotJ6lXXhs=',
  'assets/lab/examples/r/08-matrici-e-liste.md': 'vLj6fPsLeUN18P1VoqfnQSJCW/GybrA3+wSlpmyAfTQ=',
  'assets/lab/examples/r/09-simulazioni.md': 'R0QLB/MZEn8/0IWGf+3DIJ6kTjpzlHEjoyuJMsZcMhg=',
  'assets/lab/examples/r/10-calcolatore-e-sicurezza.md': 'YbfOGZOqzUUWqh14OIy7EC1x6xtZsUUC3wXA06/t2/c=',
  'assets/lab/examples/r/11-analisi-complete.md': '8z9KxF9AiNN4ZDN0l1BSqeTgteblZZqd20+pxWuSCVc=',
  'assets/lab/examples/r/12-programmi-completi.md': 'DTLI54b2rufHEBbO4uwZ6Tct7OasJSe+XwsJ7jYADeI=',
  'assets/lab/examples/r/13-preparare-i-dati.md': 'VV0JKh61HsDAWMxlymv5S0o86Uc2MFHjVk9536L99wI=',
  'assets/lab/examples/r/14-modelli-e-previsioni.md': 'ElptTNyuOelaq3Z6KPYPCyNYfxeKsg1uqzWRm7hB+EQ=',
  'assets/lab/examples/r/indice.json': 'yvBpZ1t/Wqy2B6cUtbsgSVY+TCGXhej1zn5gW/p+hxQ=',
  'assets/lab/gallery.mjs': 'PlDmDvN7BaxG3K0Kt56ru470sr2oZ+Tm2gB1cJ3QCsw=',
  'assets/lab/highlight.mjs': 'lqIKRQV9mOIo0FsYnZxqzePAmm3AFMrSWEcfvVa9WDc=',
  'assets/lab/inspector.mjs': '7yhsE+TfxH7a86JlMpB2YcD5BQJse+F82vXvmonB6do=',
  'assets/lab/lab.css': 'KbFKGXdNOu2sAn8oLfL+EPynaME2gNDyzDcCup+7cKc=',
  'assets/lab/languages/arm.mjs': 'Je7NY59oXlMQ05lwrUxdlVWvsppnf42esiQcenQen0g=',
  'assets/lab/languages/assembly.mjs': '6NM+ySDbnx1ruPl1Nx5BoOWEh9iimeGVRWsfyXFwex4=',
  'assets/lab/languages/cpp.mjs': 'zT7imNY+smfW1Xh5dYbhbgmBkSDgn73AGyOFaND0+ew=',
  'assets/lab/languages/index.mjs': 'J1rFnSFtVG5W8bFXpmx1bGW+CEXtfFYTuHJkKwkqkZ0=',
  'assets/lab/languages/java.mjs': '2IM5yudrah5U/4F6yQCY7VpSwXEZLjMt+0a+gBtVNDA=',
  'assets/lab/languages/python.mjs': 'Un6O+4Kq9tJV76DExPRiA6iYy4dgeyAQZ0IGRbeJqv4=',
  'assets/lab/languages/r.mjs': 'kQkDRtrpu9n261Tx9OGyb/ymgWnwR4NnBxqMODBv+F0=',
  'assets/lab/lens/bits.mjs': 'UnVgIWPdqGZUzrvEnGsvJOXMFse5Nxb1VS+9WizbC94=',
  'assets/lab/lens/cache.mjs': 'cPJHVmGUL3+vWjZPMPqTQhR+qAWjDtEevLko7q7IAr0=',
  'assets/lab/lens/calls.mjs': '2IvOjj2w8wphCOIODZeq2eLWs/E1lZlelvCAQGWiccs=',
  'assets/lab/lens/code.mjs': 'qPtJbIOu3XzRsI5zVkShRD55nviGyOi1VycMgAyXb2U=',
  'assets/lab/lens/files.mjs': 'xA5khMlWc9fnuHgh2gzefrFWdd11cjXy/RzHq/H4/E8=',
  'assets/lab/lens/lens.mjs': 'QQIod4guude3DDVgwbQdw6O2M25jXseQ2o5+t7+FT5g=',
  'assets/lab/lens/levels.mjs': 'Oifw5StqT7y55fEiVhWfjXd7Z1NUoPv4gNKN3YE0MIQ=',
  'assets/lab/lens/menu.mjs': 'GoYQ1lF1In157cfhXiEs1hUHHugmMe2PxKTb1ZNqSu8=',
  'assets/lab/lens/road.mjs': 'K8tCNVZ8J+doKlAzWH2FbfdD7cdyHy92Zciqw7tKMGE=',
  'assets/lab/lens/sketch.mjs': 'C4X/i0X8zZdNw65hJOFZCZx/wY0qZcvqmyb4RnwQEmU=',
  'assets/lab/lens/system.mjs': 'uqwKIWHC8Gr0mkw3XSIcJZfg1C2i3Buxm08+DyTF8/U=',
  'assets/lab/lens/why.mjs': 'gKeQv+6o6/lp77WqCdgly7/ajwivtDcgmfUEQIpz5GU=',
  'assets/lab/lens/work.mjs': 'YU7lOe4W8IR1zcSxzTEUurUomhySEOmT4Zi0lX6RsMs=',
  'assets/lab/lesson.mjs': 'fULLZSypYtYHbwa6iIk/jmSWL2ssPFO88MK5BZCv8f8=',
  'assets/lab/lessons/arm/01-registri.md': 'T58tuKfugvTvnKUQQbVp2qrpwnPmCAyyjcLVDrgI2OQ=',
  'assets/lab/lessons/arm/02-memoria.md': 's/0hq/3YuvvZhfm2B0UPwAHD4z7K1HLSvKJnBqHt8lc=',
  'assets/lab/lessons/arm/03-aritmetica.md': 'gUs+ES1goBDBMb+ek2zRb/m6zuzgiyNawP6/IxQwmgQ=',
  'assets/lab/lessons/arm/04-salti.md': 'xQRwOIfytFfTwBGJM15Ww6QLlWOR8juQrf7FOi/m92A=',
  'assets/lab/lessons/arm/05-cicli-e-array.md': 'LvVlnYhS57goAp34ZNEPUqmX+8/1zZMDkbEqMBtRyzc=',
  'assets/lab/lessons/arm/06-funzioni-e-stack.md': 'qWnemVWyCv8DaZRbdZdeU4DOJr1cHfkgnEnCImRL93U=',
  'assets/lab/lessons/arm/07-ingresso-e-uscita.md': '7v++F2GfBTjBdjbtyR4O26i69PFmJP+bAR6XgGJYQwU=',
  'assets/lab/lessons/arm/08-bit.md': '1mXv+B8MNWHDykw2KGwtKl3Csp5XnU/0GuI8VQF4G+8=',
  'assets/lab/lessons/arm/indice.json': '+mewB/eH6ATFP5KNt3uazaerVvvk2ICgLtFK3ghzb9Q=',
  'assets/lab/lessons/assembly/01-registri.md': 'JlrIvA0fPUsHJ8xiuRdm8sC3k8+Rrh8438sTaa9HSeA=',
  'assets/lab/lessons/assembly/02-memoria.md': 'tYOMDyh6k6VWvvidCkDDgADNXp4ufVOEgguhHgVePOo=',
  'assets/lab/lessons/assembly/03-aritmetica.md': 'vMjNK/0FjznWYqHfEWHEVugcfyEy2/2JlNVtH0CyDk8=',
  'assets/lab/lessons/assembly/04-salti.md': 'QJHc0oZKZLTvwwT8iOk6dOfIv2+3f2DaWtXXCVi0zLE=',
  'assets/lab/lessons/assembly/05-cicli-e-array.md': 'ckwTWMItzFH+VKr5jzfcjIOlqv5VkuK8euJeQrhZFt4=',
  'assets/lab/lessons/assembly/06-funzioni-e-stack.md': 'U/PpVco6cHq2Z0xi9Wvfej7wmQDmHS1rBdrkqkgATlo=',
  'assets/lab/lessons/assembly/07-ingresso-e-uscita.md': 'fFkXKBUp/qiAWcueFSIiriiZjZSFRxBVXywlOkM4TO0=',
  'assets/lab/lessons/assembly/08-bit.md': 'oAmsDfoSFi+g3gn0vCpL3DPP4q9xyOLyDcl7nXdoe+w=',
  'assets/lab/lessons/assembly/indice.json': 'SNU5ZUEm/kQqeK4O8pVW3ayYJLRzRF2S8JYeBMw/HRs=',
  'assets/lab/lessons/calcolatore/01-macchina.md': 'OT7+Nan1huh0TjDv+mKuRBKLoxsTb/uVf2M0IPH7UME=',
  'assets/lab/lessons/calcolatore/02-dal-testo-all-esecuzione.md':
    'R4tUJqqxlCH79n0ubaioWd0+WPGppaV8C3fejfWy7NM=',
  'assets/lab/lessons/calcolatore/03-numeri-e-testi.md': '2cxNhk8kK3g+OdITz5lVxyZSPSL8NYKEowTUScRul0s=',
  'assets/lab/lessons/calcolatore/04-memoria.md': 'YzEQgp5uPvB4N5fHr56AsIAingOENYy/Yp6fGdbrEaU=',
  'assets/lab/lessons/calcolatore/05-livelli-della-memoria.md':
    'mzjvL5Ev3gyME4t2dMru1q6W+0bPVKzlopAo5KKRv3w=',
  'assets/lab/lessons/calcolatore/06-sistema-operativo.md': 'yAqm21I5y+//LYgpLNZXw7r6KNvR8MNEK8ZGL9DMkNo=',
  'assets/lab/lessons/calcolatore/07-costo.md': 'XGP3w2I2sTai6cw+2DO+ML2R0mVQQ6FaRHkzDgcHiW4=',
  'assets/lab/lessons/calcolatore/08-porte-logiche.md': 'rj1dd5Hrr1x6136Qd7z4hdb3cTcDZ1wEJgF+o/vPmEI=',
  'assets/lab/lessons/calcolatore/09-molte-istruzioni-insieme.md':
    'ESzJPhVzt3XA0qPz6AuMc3VI5csy5LPwslzI2kgLteI=',
  'assets/lab/lessons/calcolatore/10-processi-e-memoria-virtuale.md':
    'QQvhwC14Q12sOwmmH4P//JdU212vBVm9/qpi80AiS0U=',
  'assets/lab/lessons/calcolatore/11-piu-lavori-insieme.md': '/PPr9lcR0xnWR574JgxamK/Q6JcMR4iw/t8qH4ntPP8=',
  'assets/lab/lessons/calcolatore/12-dischi-e-file.md': 'qxnleO5w5ezwggiUQxhwwWALSmRLuA5lnoxhxpeD6/A=',
  'assets/lab/lessons/calcolatore/13-dall-accensione-al-programma.md':
    'HmdzUHTXtQFz1mtyOtkOOkEx3hGfyDVBwFSE9wU17wg=',
  'assets/lab/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md':
    'BecB3+oQkdTV1PkHJrWCk/Of87l27Tw/xj0pk0v9GfM=',
  'assets/lab/lessons/calcolatore/15-due-famiglie-di-processori.md':
    'WxO/SuuCzWBrC5A6fqtRc65rhHuYLXx3QqvxbXJLrSY=',
  'assets/lab/lessons/calcolatore/16-un-messaggio-in-rete.md': 'dzAjpvYToJ2OwW2iaRqxBYfg/dZ88lnZzdfk+hoxAd4=',
  'assets/lab/lessons/calcolatore/17-la-scheda-madre.md': 'FukcdHIAZPzWRDCMgRL+UtyezbCgkNImnV1C75q4iPk=',
  'assets/lab/lessons/calcolatore/18-dentro-la-ram.md': 'PF2lkGdhhwTmrmMokJnQgjAAZ7bKpMtgYvtyh2x3qAs=',
  'assets/lab/lessons/calcolatore/19-dentro-un-disco.md': 'vdtCiyw1ljIeqYRFARraTisRE4dQzdFi3xRnTbfgAKU=',
  'assets/lab/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'VjiwTl6HRIk60FtPiQW28hY5EDrcWzD/tgfFopOpHSo=',
  'assets/lab/lessons/calcolatore/21-corrente-e-calore.md': '+K3E2WN3uV5USPKK8OSKlE09oz1QFYPZOG/diY1Rgdo=',
  'assets/lab/lessons/calcolatore/indice.json': 'gEwjQYNRBhne5hg732A1enAn+1atf8poejZywMKHEF4=',
  'assets/lab/lessons/cpp/01-struttura.md': 'HCmMZx4PVN4OrUqGL2de1Dg2hLPI/VwObnbsv9ZNNTE=',
  'assets/lab/lessons/cpp/02-tipi-e-ingresso.md': 'dfcuU8im2VYgsdLgk3Lk8TZHruA2sHylVRq8z8OV4b0=',
  'assets/lab/lessons/cpp/03-decisioni.md': 'RTCU43zR/lCnG4TNFaQwzp2S2AvJjSN0gv0i/tOzeNg=',
  'assets/lab/lessons/cpp/04-cicli.md': '3dqL75ikYV9Y5uYmEWKF2K18qUUT7374YWQd/IGPpy4=',
  'assets/lab/lessons/cpp/05-vettori-e-stringhe.md': 'JgivwTYuUPXoIrrWbNjEhvtjshtL3O69LQVgpvyEU9Y=',
  'assets/lab/lessons/cpp/06-funzioni.md': 'vMrW7bB/ASdUF/qGuxjpsv9yrEMM3Tt1hQNOqO0u65Q=',
  'assets/lab/lessons/cpp/07-puntatori.md': 'j0K5cRaYZT58UD1eVOZzlV6MStbJDKClXA/2zxwhQaE=',
  'assets/lab/lessons/cpp/08-classi.md': 'faD+jV3X5Hhdj/QYoBgD2A3prxAPmtQ/vEPW2mCdnn0=',
  'assets/lab/lessons/cpp/09-libreria-standard.md': 'ICWpDyBMSbDxpPyTlPy5ojKoNEHMR527pRpysnaR/eI=',
  'assets/lab/lessons/cpp/indice.json': '1TVdcpYWtdttJPKrJuZfwgbUC5S736jP+//c8AEg36c=',
  'assets/lab/lessons/java/01-struttura.md': 'yed+n5y08hrMLbRu+7vnUfUSiAGHqXpQiVVstDLwsUk=',
  'assets/lab/lessons/java/02-tipi-e-ingresso.md': '+nC9MqrpNn9r5+Lh9wERurmJ0CUPN1MTCSgS4T5WLgs=',
  'assets/lab/lessons/java/03-decisioni.md': 'v6lIeqWjAEP7pfQbdbtUnBsllmvZvok7hql0/+gML+c=',
  'assets/lab/lessons/java/04-cicli.md': 'vYxb0lwKt2zmtc2X7q7piezBTqui0azKPooKltDtyFk=',
  'assets/lab/lessons/java/05-array-e-liste.md': '1/LkkcPm25hOU/gkaVfTugAN51Ey9EA/CfQ2IeL/ItA=',
  'assets/lab/lessons/java/06-metodi.md': '/YdcxxwllqTv8O3tk9RPLn0nOHRti4vAj8ae+HbkWVI=',
  'assets/lab/lessons/java/07-classi.md': 'dVJ/3p2svFvmyapKvobw6+5eMSm6LR1uQujVRHxIQ0o=',
  'assets/lab/lessons/java/08-interfacce.md': 'pVyXUYPHaVvawVrHjlULN4y4yb+x0mQ9pAyS5Q9yRlI=',
  'assets/lab/lessons/java/09-raccolte-ed-eccezioni.md': 'lMkWfb33n1g4BquZWR5TZZnPdpWp561idbfKthYW9a0=',
  'assets/lab/lessons/java/indice.json': '8OECMKBPPtcgkfU3AkiFBEe4cloq2wby1lZD1IYV6bI=',
  'assets/lab/lessons/python/01-primi-passi.md': 'DdtU3vZrpIz4UTU9MsPKhPSzg9ej7eN5w7ZxNI6ie0Q=',
  'assets/lab/lessons/python/02-variabili.md': 'vLhwCpRJDaYSpsLRIX6P+UzRLaWfP5r0DVSxL6EXN2U=',
  'assets/lab/lessons/python/03-decisioni.md': '20yYeVlhhw/VyiHRe1jsABsM38x4RahCUL0s7LaCCGk=',
  'assets/lab/lessons/python/04-cicli.md': 'qIsnOTErGPCvyCrihTs9zj+fR4A2NvM3pbt03df6fRM=',
  'assets/lab/lessons/python/05-liste.md': '13STDJDBaVv1z6iX4dXqlY+lTlD/Jhwijqqd8AfXa4g=',
  'assets/lab/lessons/python/06-funzioni.md': '7HvUltW+Aa+7/5FqwCpUk0mfnH+wX/eKk+cKviVYKRU=',
  'assets/lab/lessons/python/07-testi-e-dizionari.md': 'pxrNn6jZJeLiFS95gCerzlmlYmnrl5aXAX7gL1mGmXc=',
  'assets/lab/lessons/python/08-file-ed-errori.md': 'ZAzlH58lf+hUx5c5/wnn87TVHaJ19uNKev/Nu4v48n8=',
  'assets/lab/lessons/python/09-numpy.md': 'xSJDbjoTEPEY0AZJ3zEIg2vlBCNshEYOPEzNqKFVNC0=',
  'assets/lab/lessons/python/indice.json': 'ZhtdI9kaPx9s+bJwwYWJG15Tf+8B63CU8wYpv6utt+Q=',
  'assets/lab/lessons/r/01-primi-passi.md': 'EuMunyjuaNDjIurggtoqSaSBbw4dfxp2p4qMVG5XemI=',
  'assets/lab/lessons/r/02-nomi-e-valori.md': 'mMM/EPt/qLn01mbvCT0nUuar32wHx5MBJQ6FZn2dVSo=',
  'assets/lab/lessons/r/03-vettori.md': '+oxS94cIS3FhJVGnUlT8flJb6k4TBiARTSmwKIM+aOc=',
  'assets/lab/lessons/r/04-decisioni.md': 'WoBLEzHhbtHhbpcCfZE6XMj2kbGm3pX4AXGkDFiA4Wk=',
  'assets/lab/lessons/r/05-cicli.md': 'tlpZz/pUCyLEiVNtJbZXDHqNh246CqPZ2THrg9LtVW8=',
  'assets/lab/lessons/r/06-funzioni.md': 'HbaUTC1+KX7vLq4qivHf/WM60pz8WGM38/gOPU3VTaQ=',
  'assets/lab/lessons/r/07-tabelle.md': 'jszAYs6g02h+sTnHaTvRqVdpm4RuHa19DYAfHiVgCJ8=',
  'assets/lab/lessons/r/08-testi-e-liste.md': 'gcKRNggAc4J0Iu8L7wpG662xFxUDKPzb10Dn1jxP50I=',
  'assets/lab/lessons/r/09-file-e-dati-mancanti.md': '6mtEsK4+dAEzOLJpTZ3p51EJNG+jD/R1UU9po77Fu+E=',
  'assets/lab/lessons/r/10-grafici-e-modelli.md': 'gOu4mM1Wl7J3W6RlRyE1nzzV3BShAq3cx6EHvh6NBkU=',
  'assets/lab/lessons/r/indice.json': 'mGb0MKumPGbLbpOwO1nhmvQ93SSf7b7+Lndfwnej7D4=',
  'assets/lab/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'bb+S6wL6HVehXvY/8Py071o+yjb9mJB3n788Josjh4k=',
  'assets/lab/lessons/sicurezza/02-oltre-il-confine.md': 's7qz0qQqAh1t6ZYITp9GjFxviVQ+qZXvBbqBiy5Im08=',
  'assets/lab/lessons/sicurezza/03-numeri-che-traboccano.md': '+DhDKNffJM0D4bPnm3ZogD8Zq/2/QI3Vo+WaG5m1ADQ=',
  'assets/lab/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md':
    'a2jEj/TR02GbUv6z6wKRL03SaXw0yJPjPeQcyEDYeQo=',
  'assets/lab/lessons/sicurezza/05-password-e-impronte.md': '9/WjY4bhxZFYuvTR4fKv/erHxIVEEfeV8CH7uay4+vw=',
  'assets/lab/lessons/sicurezza/06-caso-e-cifratura.md': '6vQdikpoH/OmXlqGZUD6nNXfUkx8LDB9X4pd8kCd6XM=',
  'assets/lab/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md':
    '6kR9bbRXnNCR8+VoEa0ZVkzYJUS5J+ZLcUnY+pOfGtM=',
  'assets/lab/lessons/sicurezza/08-quando-qualcosa-va-storto.md':
    'ycTMjTd73L3857hHVgUVemDVTaMKKhja63JBUEMNh/U=',
  'assets/lab/lessons/sicurezza/indice.json': 'RGmC+05QFLlLWBXj7QLDzcaNrVAXaH7kkDSLKpo+9ak=',
  'assets/lab/notes.mjs': 'LQkqnK5f0C53j4cIHxdWDUG2Tz0KUEukfkbM3diGLkY=',
  'assets/lab/output.mjs': 'xmXq/dPRDfwtGxsH+461wmnfGNPK1sdWVWbfM1KCxzM=',
  'assets/lab/player.mjs': 'dlEid6sIHK96OE7R7s5dDOvNAT2gUiYV6jHD0gIZLzM=',
  'assets/lab/project.mjs': 'pReoLjArr5hX5SJWyx9oABlzP+jvskzM2tTdJUjHycI=',
  'assets/lab/scene.mjs': 'm3XheuSHomzlD7It8P1A0+VuoSgsVU2jQlSvyJfb9wk=',
  'assets/lab/session.mjs': 'wr/eal4KrJVdCr7LgE3iYzfsRnRtyVS+RNkMhYgw/9U=',
  'assets/lab/store.mjs': 'a9/KT8XX4X1NScnWFOPD8DhVTCI7vjgWDF7pYrftQdw=',
  'assets/lab/study.css': 'o2q6hQnhQXIWW+7dLzn+qZqebC3xNsxw5p8VEVXeZOc=',
  'assets/lab/study.mjs': 'kqBL2AgRl1mAuleoxkMepVCDLEFWzW5wl89FALi5Y+Q=',
  'assets/lab/theme.mjs': 'F4A9NH9xp+caTIiDdY1DNfPFzGMI9XN93Nv8y5fUqaw=',
  'assets/lab/trace.css': 'jhxrlit++UDEx89D0vLkFCRLLgYlgcBFfwtApe5NCiI=',
  'assets/lab/trace/board.mjs': 'j9NUUqrBDYFyLInf2vOr7RnUw45NAhlSsLeP+YTUbF0=',
  'assets/lab/trace/r.mjs': '1My8Bw23FgQKiUPUX6xCw4sY7stpxqNBrgTiSoVR53Q=',
  'assets/lab/trace/recording.mjs': '2j/8JkFgWmseViVeDshRDMI3kPSsqyXZSgO5yudb/p8=',
  'assets/lab/trace/replay.mjs': 'ecDb3n8uX6EE3lHLQGiAzkoSr7b2VEPllFCYTGJI1y0=',
  'assets/lab/trace/tale.mjs': 'iLC5gZ+QoC6+G2KwrSDCY2GMiRmqUvPo1zWH0vax7T8=',
  'assets/lab/trace/view.mjs': 'DAiRMorR3Xgs+6s4esBIk9+xyqGzC/CtT4uf8hPcLG0=',
  'assets/lab/trace/voice.mjs': 's0ev8KwcHn+KYI8jf7bhi11ZcZ52iyS1YtVdxjTW+PY=',
  'assets/lab/x86/assembler.mjs': 'AGkP45uohE+EClElIloVu/anTI7Ha2nYydFpUX/cexo=',
  'assets/lab/x86/att.mjs': 'weW46t9nzOU5+YtAlrbuTgwrhYins36TYYVAf+dQ2VM=',
  'assets/lab/x86/encoder.mjs': 'iEffos1PuHVxPEKxj5ZSIhMgozspGTMAL9BlyWtcTQA=',
  'assets/lab/x86/isa.mjs': 'Q2nEwUjlqFoOcQ/V65wDX5YaNp/EjH23eYRmcFDgCF0=',
  'assets/lab/x86/machine.mjs': 'y4eBWJuoXTe4RfRmCJ8noM5B86f8J6RU/jV21+0l8xw=',
  'assets/lab/x86/processor.mjs': '1ro5AGXgr/c8mZkT7/4kXkL5E1zNiHDx2YEXQ7Z7J54=',
  'assets/lab/x86/story.mjs': 'hmmyP6/e4Nu8aEKjuYTuJLCgOhdoECRtjOglmLPh0/E=',
  'assets/lab/x86/vector.mjs': 'l24ZMqvTjGtGNTlV0LcNBGLWqBWOGmOISskZyQEVamo=',
  'assets/mark.svg': 'pjfA+kAgEhPXnGqXGc4VrWJcBdXrT3WBRwO+zV00MAg=',
  'assets/notebook-csv.mjs': 'qTaua+C4I7mFynOC35vpi1X0DcSsg9XDtgfK2Er+vYc=',
  'assets/r-worker.js': 'eKEPQ+YQUu8JmTgPp/G7jq79vw8lbZzoPvxttjIXoZE=',
  'assets/recover.js': '0vsegPCY9rdqqt97my4Ss0vQZBT000yQjVxGm54Ft5Y=',
  'assets/rmd.mjs': '2U2a8pa2gUxu2tdrxiAUUqu3+WfHVuuRpSB/bG3geB8=',
  'assets/security.mjs': 'a3SGiT/2jMBcK4XUNyxYavTDRA6Q222KWE7l0QwkLA0=',
  'assets/signature.css': 'oaZiuV4ErKn35mePEtuQmq7jDPyVGmllMVW+cIaZo7M=',
  'assets/storage.mjs': 'vU3ZHC1eO0TQfRwdv/Kka1DIveDVTwiUHisr0Mx+S/4=',
  'assets/symbols.svg': '0VuRHBmFFfteSnjLqMNukJzDuUgWEjrkMGDmya9l6pY=',
  'assets/theme.css': 'Or7D4QVNV9qM3XKskWRCgPKQDFdqWIFn+tFnEw8MASY=',
  'assets/theme.js': 'AlUjxr46zYcLyjoOYy9ssHQoNswhPvcWZWP/2m4i8kY=',
  'assets/workbench.css': 'sI/1TfxIix6i5AtVWwChBnFp4MX58eS6NnzGNLVEw5o=',
  'assets/worker.mjs': 'rNIcyYFimrisBgyIrNPP6OUXdm8xQWuYTG7sQrrRZTA=',
  'assets/workspace.css': 'HUPKNeCyEpOLKgo0/+ElrZ5HpdgAjyUn4dOnXZw5PJk=',
  'assets/workspace.mjs': 'LFecabNgYlVQINgP5VLcr0MAopZXXPLjQYKGqaQc9vo=',
  'assets/zip.mjs': 'awtaDYfe1+n6U9RaLBTkVRrxhnzYXMitn6qfRdEUVg0=',
  'crediti.html': 'swZhI09f61J0tKTpvm5M+pBTBaTUgN90n2Y5nyq2uYc=',
  'en/credits.html': 'VraemB+6548BSCFwhUVuJsRQy1NWHuQh+j4qawMCRbo=',
  'en/index.html': 'wdVrpdxIyqoC/Vk1mWzk9F7vIbl5fuPnbebcKBYD6Tk=',
  'en/lab.html': 'zQTaYebqABKtX6tWrFidi8xtoXHLVayf7RbtbZnG2tk=',
  'en/manifest.webmanifest': '4e4llHWCcVlHVQpAzkYlDq/gR5fvgBZZiApGkHpjEN4=',
  'en/r.html': '4DEjYQ30LlGKuz0+N7H7WxwH6zzgx5OBtQJ6pzv8E9E=',
  'index.html': 'x4PyVwa4cFfQ4EPwds7SDm6WnN3wr6j9BH7XiN7Pgkc=',
  'lab.html': 'aUJRXVZRdWQyNDTjQEDVFtj7aJTpT00Xp5cTrwAgOZA=',
  'manifest.webmanifest': 'XSXJ+yC8a36+y4MCYOAjErdvVY0PgfU+0miAymno1v8=',
  'r.html': 'HbXTr1GHkQ148vPomETNzxY1js9aGU09a6EH6hlPjKI=',
  'vendor/clang/bundle.js': 'Lp+m7QkHRs/W/H/Dh2ORDr0BTl1OleBPSYMIEUizoos=',
  'vendor/clang/lab-runtime.o.gz': 'SQHpo5jJp6ZBKNnpQ1CKAeEOsI9qea0QNk0KANiOQA0=',
  'vendor/clang/lab.h': '2B1X/GnUkWx/nluKMP+648nMgmTzG73XbGMtMxTauPk=',
  'vendor/clang/lab.pch.gz': 'a/0H+HYDdUOeOc+U8PAJxa7wNW9tbYQPFR+QDWCtotM=',
  'vendor/clang/libc++.a.gz': 'h4nhrJnWwD0XueR1nrEKYJIubFZrqJiGl0eqRFu1xNU=',
  'vendor/clang/libc++abi.a.gz': '4aIlndlJUDQ2Idb3gfn1HJHg9eWgDcKNHCo530BT+ws=',
  'vendor/clang/llvm-resources.tar.gz': 'cxJqFXCzAfgWcdHLJbfP7/erV/eWP/uKQRLp6igNmw8=',
  'vendor/clang/llvm.core.wasm.gz': '76ycUpDPgV+CaM8dx5qycZECnXTChSwg+L8VsMFfvVM=',
  'vendor/clang/llvm.core2.wasm.gz': 'FU8/OFe9KmRymAgyi2WCODS258v1o/LfLBTeREy/vy0=',
  'vendor/clang/llvm.core3.wasm.gz': 'qC72dS3bGsVuU622BHAwXCH50q9ckoZd50ZuRlfC23A=',
  'vendor/clang/llvm.core4.wasm.gz': '/tKhvJLcv08lAiyMj0a//bP7gJg9/i5Cy15vhkN6f7M=',
  'vendor/java/LICENSE': 'z8d0m5b2O9McPEK1xHG/dWgUBT6EfBDz6wA0F7xSPTA=',
  'vendor/java/compile-classlib-teavm.bin': 'IUjwPR/1VMgRTUNMuCbUxKutnYmN+C+RFdqmrBvhbbo=',
  'vendor/java/compiler.wasm': 'utK5hW4mPRhdCbs3faqF8loJWY2osoVBEePbU1jcPcg=',
  'vendor/java/compiler.wasm-deobfuscator.wasm': 'qqjAtv7DlNu/il+QCmaCTlVMcVfMnopALzekp98UTHM=',
  'vendor/java/lezer-java.mjs': 'IAaszfEz7MWhYbw58gWdU+DGd1a8ZqAfkdX8D1X87tA=',
  'vendor/java/runtime-classlib-teavm.bin': '9nel9qLp2qlKFDiYJzfnd4d3zyPsk+yjA+Saqd7kWhY=',
  'vendor/pyodide/numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl':
    '5xbeinJM8Se4oKzPIA0TzB+YUCHfqZiUCF6mDBZ1Xag=',
  'vendor/pyodide/pyodide-lock.json': 'XcL8EZEIvBSMdFfchudnW1yH4cr9QgucNMHq73s2wBA=',
  'vendor/pyodide/pyodide.asm.mjs': 'IlFLi+aYDiigLIsdY4fOjf5mb8Tt+NVHz/Xc4p/02XI=',
  'vendor/pyodide/pyodide.asm.wasm': '4U1JzsqbSg4nTqkY86iY3i04gLblVzps/hoiZ+zHAyk=',
  'vendor/pyodide/pyodide.mjs': 'G7jMFPlAWqp81OAMEu3QqFOd6cwCZhjW7lqWY/Nn3HA=',
  'vendor/pyodide/python_stdlib.zip': 'K9M5ShRb+75bvJ2darkTaru5hsb+9sFCs6KWIieqXCg=',
};
const nameOf = address => decodeURIComponent(address.slice(scope.length)).replace(/(^|\/)$/, '$1index.html');
async function genuine(address, response) {
  const expected = sums[nameOf(address)];
  if (!expected || !response) return false;
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return btoa(String.fromCharCode(...new Uint8Array(digest))) === expected;
}
// The copy of a file, if there is one and nobody has changed it.
async function copyOf(cache, address) {
  const stored = await cache?.match(address);
  if (!stored) return null;
  if (await genuine(address, stored)) return stored;
  await cache.delete(address);
  return null;
}

function populateShell(cache) {
  if (!loadingShell) {
    const fresh = [...shellURLs].map(url => new Request(url, { cache: 'reload' }));
    loadingShell = cache.addAll(fresh).finally(() => {
      loadingShell = undefined;
    });
  }
  return loadingShell;
}

self.addEventListener('install', event => {
  // Switch only after all assets are present. Do not navigate clients or restart R
  // in other tabs, which can still contain unsaved analyses.
  event.waitUntil(
    caches
      .open(cacheName)
      .then(populateShell)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith(prefix) && key !== cacheName && key !== laboratories)
            .map(key => caches.delete(key)),
        ),
      )
      .then(renewLaboratories),
  );
});

// The laboratories already used stay available without network after a new release: only the files that have
// changed are downloaded again, one at a time.
async function renewLaboratories() {
  if (!(await caches.has(laboratories))) return;
  const cache = await caches.open(laboratories);
  for (const { url } of await cache.keys()) {
    try {
      if ((await copyOf(cache, url)) || !sums[nameOf(url)]) continue;
      const answer = await fetch(url, { cache: 'reload' });
      if (answer.status === 200 && (await genuine(url, answer))) await cache.put(url, answer);
    } catch {
      /* without network the file comes back at the next visit */
    }
  }
}

// An earlier worker may still be active while the browser downloads this one.
// Only acknowledge the update page in this exact scope after activation.
self.addEventListener('message', event => {
  if (event.data !== 'lab-r:notebook-ready' || !event.source?.url) return;
  const page = new URL(event.source.url);
  page.search = page.hash = '';
  if (page.href === new URL('aggiorna.html', scope).href) {
    event.ports[0]?.postMessage(scope);
  }
});

// A page opened before this worker existed asks to keep its own files: the next ones pass from here.
async function keepLaboratory(urls) {
  const cache = await caches.open(laboratories);
  await self.clients.claim();
  await Promise.all(
    urls
      .filter(url => typeof url === 'string')
      .slice(0, 200)
      .map(async url => {
        const address = new URL(url);
        address.hash = '';
        if (!address.href.startsWith(scope)) return;
        if (PAGE.test(inside(address))) address.search = '';
        if (!sums[nameOf(address.href)] || (await cache.match(address.href))) return;
        const answer = await fetch(address.href);
        if (answer.status === 200) await cache.put(address.href, answer);
      }),
  );
}
self.addEventListener('message', event => {
  if (
    event.data?.type !== 'lab-r:keep' ||
    !Array.isArray(event.data.urls) ||
    !event.source?.url?.startsWith(scope) ||
    !PAGE.test(inside(event.source.url))
  )
    return;
  event.waitUntil(keepLaboratory(event.data.urls).catch(() => {}));
});

// The address in the shell: without the fragment and, for the page itself, without the query. A link
// such as Ars_Programmandi/#guida or Ars_Programmandi/?utm_source=... opens the same shell as Ars_Programmandi/, online and offline,
// so the page and its scripts always come from the same release.
function shellAddress(request) {
  const address = new URL(request.url);
  address.hash = '';
  if (request.mode === 'navigate') address.search = '';
  return address.href;
}

async function serveShell(request, address) {
  try {
    const cache = await caches.open(cacheName);
    const stored = await copyOf(cache, address);
    if (stored) return stored;
    // An explicit local purge or browser eviction may remove the cache of an active worker.
    await populateShell(cache);
    const restored = await copyOf(cache, address);
    if (restored) return restored;
  } catch {
    // Online access should still work when browser storage is unavailable.
  }
  return fetch(request);
}

async function serveLaboratory(request, address) {
  const cache = await caches.open(laboratories).catch(() => null);
  try {
    const answer = await fetch(request);
    if (cache && answer.status === 200) {
      const stored = await cache.match(address);
      const mark = response => response?.headers.get('etag') ?? response?.headers.get('last-modified');
      // The engines weigh tens of megabytes: the copy is written again only when the file has changed.
      if (!stored || !mark(answer) || mark(stored) !== mark(answer))
        await cache.put(address, answer.clone()).catch(() => {});
    }
    return answer;
  } catch (error) {
    // Without network a module of the shell can also come from there.
    const stored =
      (await copyOf(cache, address)) ??
      (await copyOf(await caches.open(cacheName).catch(() => null), address));
    if (stored) return stored;
    throw error;
  }
}

// A laboratory also uses some modules of the shell: it receives them from the network like the others.
async function serve(event, address) {
  if (LABORATORY.test(inside(address)) && !shellURLs.has(address))
    return serveLaboratory(event.request, address);
  const client =
    event.request.mode === 'navigate' ? null : await self.clients.get(event.clientId).catch(() => null);
  if (client?.url.startsWith(scope) && PAGE.test(inside(client.url)))
    return serveLaboratory(event.request, address);
  return serveShell(event.request, address);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const address = request.method === 'GET' ? shellAddress(request) : '';
  if (shellURLs.has(address) || (address.startsWith(scope) && LABORATORY.test(address.slice(scope.length)))) {
    event.respondWith(serve(event, address));
  }
});
