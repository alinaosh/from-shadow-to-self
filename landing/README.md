# Landing — Aus dem Schatten zu sich selbst

Static German landing / business-card page for From Shadow to Self.

## Local preview

```bash
cd landing
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/

## Donate link

In `index.html`, find the element with `id="donate-cta"` and replace `href="#donate"` with the real donation URL. Remove `data-donate-placeholder="true"` and the placeholder note under the button when the real link is live.
