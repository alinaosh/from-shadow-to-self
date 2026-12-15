# From Shadow to Self

A private workbook for adult women, from Anastasia Zorina’s method: six parts, from awakening to a project of one’s own. The first build is the iPhone app. The same Expo project can later open on Android.

## Run it on an iPhone

```bash
npm install
npm start
```

Install Expo Go, then scan the QR code. In the iOS simulator, press `i`. In a browser, for layout only:

```bash
npm run web
```

## What the first version does

1. **Where am I.** Five questions suggest a place to begin. They do not diagnose, rank, or lock any chapter.
2. **The book.** Six stages, the author’s chapters, and the exercises, kept on the phone.
3. **Journal.** Entries, letters, and insights.
4. **Personal project.** A project card, a 90-day plan, and the Creation chapters.
5. **Quiet.** Covers the book with a shopping note. It does not hide the icon or erase anything.
6. **A door code and erase.** Optional. The code is not full encryption.

## The glass

A gilt mark appears when a page has words in it. There is no streak, no score for healing, and no penalty for leaving. The thin bar on the project screen counts project pages only. The opening image is a woman and her mirror.

## Texts

`src/content/workbook.json` is structured from the approved English workbook. Wording is the author’s. The stage heading for Analysis was missing in the export and restored from the technical brief. New interface sentences are separate from the chapters.

UI and workbook copy ship in **English, Russian, and German** (`en` / `ru` / `de`). Switch languages in the app chrome, or open the web preview with `?lang=de` (also `en`, `ru`).

## Web preview

Shareable static build (GitHub Pages from this repo’s `gh-pages` branch):

https://alinaosh.github.io/from-shadow-to-self/?lang=de
