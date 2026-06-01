# Få indkøbsappen på Android

Denne mappe er gjort klar som en lille PWA. Det betyder, at den kan installeres fra Chrome på Android uden Play Store.

## Nemmeste metode

1. Læg hele `outputs`-mappen på en webhost som Netlify, Vercel eller GitHub Pages.
2. Åbn linket i Chrome på Android.
3. Tryk på menuen med de tre prikker.
4. Vælg `Føj til startskærm` eller `Installer app`.

Efter første åbning virker appen også offline, fordi filerne caches på telefonen.

## Helt privat

Hvis den kun skal være til dig, kan du bruge en privat eller svært gætbar Netlify/Vercel-adresse. Den er ikke i Play Store, og andre får den kun, hvis du deler linket.

## Filer

- `index.html` er appen.
- `app.js` er logikken.
- `styles.css` er designet.
- `manifest.webmanifest`, `service-worker.js` og `icon.svg` gør den installérbar på Android.
