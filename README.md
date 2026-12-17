# debransaricaldura.ro — Interlinks Services

Site static (HTML, CSS, JS) pentru serviciile de debranșare de la termoficare ale Interlinks Services SRL.

## Structură

- `_src/layout.html`: antetul, meniul și subsolul, comune tuturor paginilor
- `_src/pages/*.html`: conținutul fiecărei pagini (aici se editează textele)
- `css/style.css`: designul (culori, fonturi, așezare)
- `js/main.js`: meniul pe mobil, verificarea dosarului, formularul
- `images/`: sigla (`logo.svg`, `logo-mark.svg`) și pozele
- `*.html` din folderul principal: paginile finale, generate de `build.ps1`

## Variante de design (temporar)

- Varianta tehnică: `_src/` -> paginile din folderul principal
- Varianta caldă: `_src-cald/` -> `cald/` (stil în `css/cald.css`, peste `style.css`)
- Variantele de siglă: `sigle.html` și `images/sigle/`
- Ilustrațiile: `images/ilustratii/`
- Fotografiile din varianta caldă sunt de pe Unsplash (licență gratuită, fără atribuire obligatorie), încărcate direct de pe images.unsplash.com:
  photo-1762500824959-ad78b31b4161, photo-1575199529471-12f5d98b24d3, photo-1581092160562-40aa08e78837,
  photo-1630313626009-26da82467f8c, photo-1556566353-cdcb88a69f3c

După alegerea variantei, cealaltă se șterge, iar comutatorul „Tehnică / Caldă” din bara de sus se scoate.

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

- CUI, Nr. Reg. Com. și numărul autorizației (subsolul paginilor și `despre.html`)
- Programul de lucru, dacă vrei să apară pe site
- Fotografii reale din lucrări (opțional)
## Formularul de contact

Cererile se trimit pe contact@debransaricaldura.ro prin FormSubmit (formsubmit.co), fără cont. Adresa e setată în `js/main.js` (`FORM_ENDPOINT`).
La prima cerere, FormSubmit trimite pe acea adresă un email de activare. Până nu se apasă linkul din el, cererile nu sunt livrate.
