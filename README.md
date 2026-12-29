# MetaMap

Lern-App für Länderwissen: Poller, Schilder, Kennzeichen, Schriften und mehr erkennen. Läuft als Android-App und im Browser, offline und ohne Konto. Privates Projekt ohne Verbindung zu GeoGuessr oder Google.

- Installieren: [INSTALL.md](INSTALL.md)
- Stand und nächste Schritte: [PROGRESS.md](PROGRESS.md)
- Abdeckung pro Land: [COVERAGE.md](COVERAGE.md)

## Entwickeln

Node 24 oder neuer.

```bash
npm install
npm run dev     # im Browser
npm run check   # Inhalte prüfen, bauen, testen
```

Städte: `content/cities.json`, erzeugt mit `scripts/cities.py` aus Daten von [GeoNames](https://www.geonames.org/) (CC BY 4.0) und Natural Earth.

Merkmale stehen in `content/visual.ts`, `content/pro.ts` (Strassenbilder) und `content/signs.ts` (Wegweiser), Regionen in `content/regions.ts` , `content/regions-pro.ts` und `content/regions-codes.ts` (Fotos: `content/region-photos.json`), Länder und Grunddaten in `content/countries.ts`, die Zeichnungen in `content/draw.ts` und `content/draw-car.ts` (Aufnahmefahrzeug).
