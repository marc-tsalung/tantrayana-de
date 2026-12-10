# tantrayana.de

Website zum tibetischen Buddhismus, gebaut mit [Astro](https://astro.build), gehostet auf GitHub Pages.

## Befehle

- `npm run dev` – Vorschau beim Arbeiten
- `npm run build` – Website nach `dist/` bauen
- `node scripts/pruefen.mjs` – Links, Sprungziele, Titel und Bilder in `dist/` prüfen
- `node scripts/uebernehmen.mjs <Ordner> de` – vom Generator erzeugte Seiten (`*.dc.html`) übernehmen
- `node scripts/uebersetzen.mjs <Textdatei>` – englische Seiten aus der Übersetzungsdatei erzeugen

## Aufbau

- `src/lib/seiten.json` – alle Seiten und ihre Adressen, deutsch und englisch. Daraus entstehen Sprachumschalter und `hreflang`.
- `src/inhalt/de`, `src/inhalt/en` – Seiteninhalte. Fehlt eine englische Datei, erscheint ein Platzhalter (noindex, nicht in der Sitemap).
- `src/layouts/Layout.astro` – Kopf, Menü, Umschalter, Fuß, Meta-Angaben
- `src/lib/seiten.ts` – `TSALUNG_LIVE` auf `true`, sobald die Unterseiten von tsalung.de online sind
- `scripts/bilder.json` – Zuordnung der Bilder; die Dateien liegen ohne Metadaten in `src/assets/bilder`

Jeder Push auf `main` veröffentlicht die Website.
