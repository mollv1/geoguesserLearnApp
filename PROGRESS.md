# PROGRESS

**Stand (27.12.2026):** Phase 1 ist gebaut. Version 0.2.0 brachte nach Vales Test echte Fotos und Vergleichsländer, Version 0.3.0 das Car Meta, Version 0.4.0 Fotos von Pollern, Masten und Linien, das Vergrössern von Bildern und den Verzicht auf die Währung, Version 0.5.0 mehr Poller und Masten ausserhalb Europas. Vale testet, danach folgt Phase 2.

## Was läuft

- Weltkarte mit 135 Ländern und Gebieten, 622 Merkmale. Zahlen pro Land: [COVERAGE.md](COVERAGE.md)
- Lernen (zeigen, abfragen, wiederholen) und Quiz mit Punkten und Rekord, Fragetypen 1 bis 3
- Lernen mit 1 bis 3 gewählten Ländern mischt bis zu 5 Merkmale ähnlicher Länder dazu, sonst wäre die Antwort immer gleich
- 708 Fotos aus 75 Ländern (Mapillary und Wikimedia Commons), alle einzeln von Auge geprüft. Urheber und Lizenz erscheinen erst nach der Antwort, die ganze Liste steht in den Einstellungen
- Car Meta: 41 Merkmale zum Google-Auto mit Zeichnungen aus Sicht der Kamera (Autofarbe, Dachträger, Spiegel, Antenne, Schnorchel, Zelt, Begleitauto, Kamerageneration)
- Jedes Bild lässt sich antippen und vergrössern (Finger, Doppeltipp, Tasten). Zurück schliesst zuerst das grosse Bild
- Beherrschung pro Land und Kategorie, FSRS-7, automatische oder feste Stufe 1 bis 4, Verblassen
- Filter nach Kontinent und Merkmal, Länderliste, Export und Import, hell und dunkel, Info-Seiten
- GitHub Actions: Prüfung mit Emulator-Test, Webseite, signiertes APK

## Entscheidungen

- Vale: Name «MetaMap», App vorerst nur für ihn, später vielleicht für Freunde. Computer mit Linux. **Alle GeoGuessr-Länder schon in Phase 1** statt nur 10.
- Vale: Kennzeichen unscharf wie in GeoGuessr, nur Farbe, Form und Streifen abfragen.
- Fotos liegen in `content/photos/`, Liste mit Urheber, Lizenz und Quelle in `content/photos.json`. Mapillary verlangt Logo und Link zum Bild. Street View ist nicht erlaubt zum Speichern, live höchstens später als Zusatz.
- Vale: Währung entfernt, sie hilft beim Spielen nicht.
- App-ID `io.github.mollv1.metamap`, nie ändern.
- Karte: D3-geo auf Canvas, einmal projiziert. Kein MapLibre, weil es nur Flächen braucht.
- Spielstand: JSON-Datei im App-Speicher mit Sicherungskopie statt SQLite. Der Stand ist klein und wird immer ganz geladen. Im Browser IndexedDB.
- Falsche Antworten: Ein Land ist nur dann falsche Antwort, wenn es weder in `countries` noch in `alsoIn` steht und für diese Kategorie selbst ein Merkmal erfasst ist. `npm run validate` prüft das für jedes Merkmal in jedem Land.
- Beherrschung 100 % verlangt mindestens 85 % in jeder Kategorie. Der Goldrand durch die Boss-Prüfung kommt in Phase 3.
- Nicht spielbar: Antarktis, Südgeorgien, BIOT, US-Aussengebiete, Akrotiri und Dekelia (`EXCLUDED` in `content/countries.ts`).

## Unsicher oder offen

- **Fotos decken noch nicht alles ab.** Ohne Foto sind Schriften, viele Kennzeichen, Poller in Irland, Grossbritannien und in einem Teil der Länder ausserhalb Europas (zum Beispiel Südkorea, Israel, Südafrika, Uruguay, Malaysia), dazu Masten in Indonesien, Nigeria, Israel, Uruguay, Ecuador, Südafrika, Eswatini und Puerto Rico. Dort zeigt die App eine Zeichnung.
- **Poller und Masten ausserhalb Europas** stützen sich auf Community-Seiten (GeoMastr, Signlore, GeoCoach, Geometas, Metaspotter), Sicherheit `medium`. Weggelassen, weil nur eine Quelle sie nennt oder die Quellen sich widersprechen: Poller in Argentinien, Bolivien, Katar und Bhutan, bemalte Masten in Guatemala, Masten in Malaysia und in der Mongolei. Kommt eine Form auch anderswo vor, steht das Land in `alsoIn` und wird nie als falsche Antwort gezählt.
- In Ecuador zeigen die Fotos ein breites rotes Feld statt zwei Ringe, in Kasachstan ein schräges schwarzes Feld statt eines schwarzen Kopfs. Beide Texte sind angepasst.
- Das Aufnahmeland der neuen Fotos ist über die Koordinaten geprüft. Vier ältere Fotos lagen knapp jenseits der Grenze (Narwa, Ostjerusalem) und sind entfernt.
- Der Fotovergleich hat zwei Fehler gezeigt: Warnschilder in Nordmazedonien sind auf den Fotos weiss statt gelb, Stoppschilder im Irak zeigen nur «STOP». Beide Länder werden dafür nicht mehr abgefragt, gelten aber auch nicht als falsche Antwort.
- **Car Meta stützt sich nur auf Community-Quellen** (Geometas, GeoCoach, GeoSolver, GeoHints, Plonk It). Google fährt laufend neu, ein Land kann also mehrere Autos haben. Mehrdeutige Merkmale haben darum lange `alsoIn`-Listen. Weggelassen, weil nur eine Quelle sie nennt oder die Quellen sich widersprechen: Türkei und Paraguay (Pick-up-Farbe), Ruanda, Panama (Antenne), Kasachstan (Schraubenantenne), Serbien und Nordmazedonien (fehlende Antenne).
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

1. Vale testet Version 0.5.0.
2. Weitere Fotos ergänzen, wo noch Zeichnungen stehen.
3. Phase 2: Regionskarte und Fragetypen 4 und 5 für Japan, USA, Brasilien.
