# PROGRESS

**Stand (27.12.2026):** Master-Prompt gelesen, Vorgaben geprüft, Plan erstellt. Noch kein App-Code. Es wird auf das OK zum Plan gewartet (Kapitel 1, Schritt 2).

## Architektur (Vorschlag)

- React, TypeScript, Vite und Capacitor 9 (minSdk 26 = Android 8, targetSdk 37)
- Karte: D3-geo auf Canvas mit vereinfachtem TopoJSON aus Natural Earth. Das braucht weder Kartenkacheln noch Internet, und Muster für den Farbenblind-Modus sind einfach. MapLibre wäre für reine Flächen mehr als nötig.
- Spielstand: SQLite auf Android, IndexedDB im Browser, beide hinter derselben Schnittstelle, mit Versionsnummer und getesteten Migrationen
- Wiederholung: `ts-fsrs`
- Spiellogik (Punkte, Beherrschung, Fragenauswahl, Falschantworten) ohne React, damit sie einzeln testbar ist

## Ordner

```
content/countries/CH.json …   Merkmale pro Land
content/regions/JP.json …     Regionsgruppen (ab Phase 2)
content/coverage.json         Street-View-Status, Quelle, Prüfdatum
content/media/                Bilder und SVG, Name ohne Lösung
src/engine/                   Spiellogik
src/map/  src/screens/  src/storage/  src/i18n/
scripts/validate-content.ts   Prüfskript, bricht den Build ab
android/                      Capacitor-Projekt
.github/workflows/            Prüfung, Pages, signiertes APK
```

## Datenmodell

`Clue` wie in Kapitel 7, mit drei Ergänzungen:

- `value`: maschinenlesbarer Wert, z. B. `+41` oder `.ch`, für Codefragen und zur Erkennung mehrdeutiger Antworten
- `alsoIn`: Länder, in denen das Merkmal seltener oder ähnlich vorkommt. Sie dürfen nie als falsche Antwort erscheinen.
- `revealsText`: das Bild enthält lesbaren Text, der die Lösung verrät, und wird im Quiz nicht gezeigt

## Phasen

Wie in Kapitel 12. Phase 1 wird in dieser Reihenfolge gebaut: Gerüst und Prüfskript, Karte, 10 Länder, Fragetypen 1 bis 3, Beherrschung und Highscore, Speicherung, signiertes APK.

## Geprüfte Vorgaben

- **Entwickler-Verifizierung:** Seit 30.09.2026 in Brasilien, Indonesien, Singapur und Thailand, 2027 weltweit. Nicht registrierte Apps bleiben über ADB oder den «Advanced Flow» installierbar. Für Hobby-Entwickler gibt es ein kostenloses Konto mit begrenzter Verteilung. ([Android Developers](https://developer.android.com/blog/posts/android-developer-verification-rolling-out-to-all-developers-on-play-console-and-android-developer-console))
- Laut [BitCritiq](https://bitcritiq.com/android-sideloading-developer-verification/) (Zweitquelle) startet die weltweite Einführung im Januar 2027. Der Advanced Flow verlangt einmalig 24 Stunden Wartezeit. Ein Termin für die Schweiz ist nicht bekannt.
- **Capacitor 9:** Node 24 oder neuer, compileSdk und targetSdk 37 ([Doku](https://capacitorjs.com/docs/updating/9-0))
- **Bauumgebung:** Kein lokaler Android-Emulator möglich. Das APK entsteht in der GitHub Action, dort soll auch der Emulator-Test laufen.

## Offene Fragen

1. App-Name «MetaMap» und App-ID `io.github.mollv1.metamap` (nie mehr änderbar)?
2. App nur für dich oder auch für andere?
3. Computer für den Signaturschlüssel: Windows, Mac oder Linux?
4. Die 10 Startländer wie vorgeschlagen?

## Nächster Schritt

Nach dem OK: Phase 1.
