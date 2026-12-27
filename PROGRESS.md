# PROGRESS

**Stand (27.12.2026):** Phase 1 ist gebaut, Version 0.1.0. Vale testet, danach folgt Phase 2.

## Was läuft

- Weltkarte mit 135 Ländern und Gebieten, 652 Merkmale. Zahlen pro Land: [COVERAGE.md](COVERAGE.md)
- Lernen (zeigen, abfragen, wiederholen) und Quiz mit Punkten und Rekord, Fragetypen 1 bis 3
- Beherrschung pro Land und Kategorie, FSRS-7, automatische oder feste Stufe 1 bis 4, Verblassen
- Filter nach Kontinent und Merkmal, Länderliste, Export und Import, hell und dunkel, Info-Seiten
- GitHub Actions: Prüfung mit Emulator-Test, Webseite, signiertes APK

## Entscheidungen

- Vale: Name «MetaMap», App vorerst nur für ihn, später vielleicht für Freunde. Computer mit Linux. **Alle GeoGuessr-Länder schon in Phase 1** statt nur 10.
- App-ID `io.github.mollv1.metamap`, nie ändern.
- Karte: D3-geo auf Canvas, einmal projiziert. Kein MapLibre, weil es nur Flächen braucht.
- Spielstand: JSON-Datei im App-Speicher mit Sicherungskopie statt SQLite. Der Stand ist klein und wird immer ganz geladen. Im Browser IndexedDB.
- Falsche Antworten: Ein Land ist nur dann falsche Antwort, wenn es weder in `countries` noch in `alsoIn` steht und für diese Kategorie selbst ein Merkmal erfasst ist. `npm run validate` prüft das für jedes Merkmal in jedem Land.
- Beherrschung 100 % verlangt mindestens 85 % in jeder Kategorie. Der Goldrand durch die Boss-Prüfung kommt in Phase 3.
- Nicht spielbar: Antarktis, Südgeorgien, BIOT, US-Aussengebiete, Akrotiri und Dekelia (`EXCLUDED` in `content/countries.ts`).

## Unsicher oder offen

- **Fotos fehlen noch.** Alle Bilder sind eigene Zeichnungen oder Flaggen. Wikimedia liefert automatisch nur Vorschaubilder über `thumb.wikimedia.org`, dieser Zugriff muss in der Umgebung erlaubt werden.
- **Die Zeichnungen beruhen auf Beschreibungen, nicht auf einem Bildvergleich.** Form und Proportion der Poller sind vereinfacht.
- Strassenmerkmale stützen sich meist auf eine Community-Quelle (Plonk It) und haben Sicherheit `medium`. Grunddaten und Schriften haben `high`.
- Plonk It verbietet automatisches Auslesen in `robots.txt`. Künftig nur noch einzelne Seiten von Hand prüfen, keine Massenabfragen und keine Bilder.
- Seiten zu Rumänien, Mongolei, Belgien, Vietnam, Georgien, Kosovo, Bosnien, Ruanda, Paraguay und Libanon fehlten in der Community-Quelle. Diese Länder haben darum weniger Strassenmerkmale.
- 19 Gebiete haben nur Grunddaten. Liste am Ende der Ausgabe von `npm run content`.

## Phasen

Wie in Kapitel 12. Phase 1 wird in dieser Reihenfolge gebaut: Gerüst und Prüfskript, Karte, 10 Länder, Fragetypen 1 bis 3, Beherrschung und Highscore, Speicherung, signiertes APK.

## Geprüfte Vorgaben

- **Entwickler-Verifizierung:** Seit 30.09.2026 in Brasilien, Indonesien, Singapur und Thailand, 2027 weltweit. Nicht registrierte Apps bleiben über ADB oder den «Advanced Flow» installierbar. Für Hobby-Entwickler gibt es ein kostenloses Konto mit begrenzter Verteilung. ([Android Developers](https://developer.android.com/blog/posts/android-developer-verification-rolling-out-to-all-developers-on-play-console-and-android-developer-console))
- Laut [BitCritiq](https://bitcritiq.com/android-sideloading-developer-verification/) (Zweitquelle) startet die weltweite Einführung im Januar 2027. Der Advanced Flow verlangt einmalig 24 Stunden Wartezeit. Ein Termin für die Schweiz ist nicht bekannt.
- **Capacitor 9:** Node 24 oder neuer, compileSdk und targetSdk 37 ([Doku](https://capacitorjs.com/docs/updating/9-0))
- **Bauumgebung:** Kein lokaler Android-Emulator möglich. Das APK entsteht in der GitHub Action, dort soll auch der Emulator-Test laufen.

## Nächste Schritte

1. Vale legt den Signaturschlüssel an ([INSTALL.md](INSTALL.md)) und testet Phase 1.
2. Fotos von Wikimedia ergänzen, Zeichnungen damit abgleichen.
3. Phase 2: Regionskarte und Fragetypen 4 und 5 für Japan, USA, Brasilien.
