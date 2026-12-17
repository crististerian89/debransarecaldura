# debransaricaldura.ro — Interlinks Services

Site static (HTML, CSS, JS) pentru serviciile de debranșare de la termoficare ale Interlinks Services SRL.

## Structură

- `_src/layout.html`: antetul, meniul și subsolul, comune tuturor paginilor
- `_src/pages/*.html`: conținutul fiecărei pagini (aici se editează textele)
- `css/style.css`: designul (culori, fonturi, așezare)
- `js/main.js`: meniul pe mobil, verificarea dosarului, formularul
- `images/`: sigla (`logo.svg`, `logo-alb.svg` pentru fundal închis, `logo-mark.svg`) și ilustrațiile (`images/ilustratii/`)
- `*.html` din folderul principal: paginile finale, generate de `build.ps1`

## Cum modifici

1. Editezi fișierele din `_src/`.
2. Regenerezi paginile:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\build.ps1
   ```
3. Previzualizezi la http://127.0.0.1:8080/:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\serve.ps1
   ```

## De completat

- CUI, Nr. Reg. Com. și numărul autorizației (subsolul paginilor și `firma-debransare-radet.html`)
- Programul de lucru, dacă vrei să apară pe site
- Fotografii reale din lucrări (opțional)
## Formularul de contact

Cererile se trimit pe contact@debransaricaldura.ro prin FormSubmit (formsubmit.co), fără cont. Adresa e setată în `js/main.js` (`FORM_ENDPOINT`).
La prima cerere, FormSubmit trimite pe acea adresă un email de activare. Până nu se apasă linkul din el, cererile nu sunt livrate.
