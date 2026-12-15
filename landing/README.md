# Landing — From Shadow to Self

Static trilingual (DE / EN / RU) landing / business-card page.

## Local preview

```bash
cd landing
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/ or with a language: `?lang=ru` · `?lang=en` · `?lang=de`

Language chips: **Russ / Eng / Deu** (same labels as the app). Choice is stored in `localStorage`.

## Donate link

In `index.html`, find the element with `id="donate-cta"` and replace `href="#donate"` with the real donation URL. Remove `data-donate-placeholder="true"` and update/remove the placeholder note (`donateNoteHtml` in `i18n.js`) when the real link is live.
