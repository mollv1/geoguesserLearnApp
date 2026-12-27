# Auftrag: Lern-App für GeoGuessr-Wissen («MetaMap»)

Du bist Senior-Webentwickler, Game-Designer, Lernpsychologe und erfahrener GeoGuessr-Spieler. Baue mit mir eine **Android-App, die ich als APK direkt auf dem Handy installieren kann** und mit der ich lerne, Länder und danach Regionen innerhalb eines Landes anhand von Merkmalen zu erkennen (Poller, Strommasten, Kennzeichen, Schilder, Vorwahlen usw.).

«MetaMap» ist ein Arbeitstitel. Verwende weder Name, Logo noch Design von GeoGuessr.

Das Ziel in einem Satz: **Ich öffne die App, spiele 5 Minuten, sehe auf der Weltkarte, wie Länder grüner werden, und will nochmals spielen.**

---

## 1. Arbeitsweise

1. Lies den ganzen Auftrag. Stelle mir höchstens 5 Fragen, und nur solche, die den Bau wirklich verändern. Schlage zu jeder eine Standardantwort vor.
2. Zeige einen kurzen Plan: Architektur, Ordnerstruktur, Datenmodell, Phasen. Warte auf mein OK.
3. Baue in den Phasen aus Kapitel 12. Am Ende jeder Phase läuft die App, ist getestet und ich kann sie ausprobieren. Dann stoppst du und wartest.
4. Keine Platzhalter, keine toten Knöpfe, kein «TODO». Was noch nicht fertig ist, ist in der App nicht sichtbar.
5. Sag offen, wenn etwas nicht geht oder du etwas nicht belegen kannst.
6. Führe `PROGRESS.md` (Stand, Entscheidungen, nächste Schritte) und `COVERAGE.md` (welches Land hat welche Merkmale, mit wie vielen Bildern). So kannst du in einem neuen Chat nahtlos weitermachen.

## 2. Technik

- React + TypeScript + Vite, mit **Capacitor** als Android-App verpackt
- **Offline:** Karte, Fragen und Bilder sind in der App enthalten. Wird das APK dadurch zu gross (Richtwert 150 MB), Bilder pro Kontinent als nachladbares Paket.
- Dieselbe Codebasis läuft auch im Browser, damit ich Zwischenstände schnell anschauen kann (GitHub Pages). Hauptziel bleibt das APK.
- Für das Handy entworfen: Hochformat, Bedienung mit dem Daumen, Zurück-Taste und Zurück-Geste funktionieren überall richtig, Inhalte liegen nicht unter Statusleiste oder Kameraloch. Querformat und Tablet müssen brauchbar sein.
- Karte: MapLibre GL oder D3-geo mit freien Grenzdaten (Natural Earth, geoBoundaries), vereinfacht als TopoJSON. Kein kostenpflichtiger Kartendienst.
- Spielstand lokal und dauerhaft auf dem Gerät (z. B. SQLite über Capacitor), dazu Export/Import als JSON-Datei über das Android-Teilen-Menü. Kein Login, kein Server.
- Landesdaten pro Land in einer eigenen Datei und erst bei Bedarf laden
- Sprache Deutsch in Schweizer Schreibweise (ss statt ß). Alle Texte in Sprachdateien, damit Englisch später möglich ist.

### APK bauen und installieren

- Eine **GitHub Action** baut bei jeder neuen Version ein signiertes Release-APK und legt es unter «Releases» zum Herunterladen ab. Ich brauche kein Android Studio.
- Den Signaturschlüssel erzeuge ich einmalig nach deiner Schritt-für-Schritt-Anleitung. Er liegt nur in den GitHub Secrets und bei mir als Sicherung, **nie im Repository**. Weise mich darauf hin, dass Updates ohne denselben Schlüssel nicht installierbar sind.
- App-ID ab der ersten Version festlegen und nie mehr ändern. `versionCode` steigt automatisch.
- Updates werden über die alte Version installiert, der Spielstand bleibt erhalten. Datenmigrationen testen.
- In der App: Versionsnummer und Hinweis, wenn auf GitHub eine neuere Version liegt (nur mit Internet, abschaltbar). Installiert wird von mir, nicht automatisch.
- Eigenes App-Symbol (auch adaptiv und einfarbig) und Startbildschirm
- Nur nötige Berechtigungen: kein Standort, keine Kontakte, keine Kamera. Benachrichtigungen (Tagesrätsel) sind freiwillig und standardmässig aus.
- Prüfe vor dem Start im Web die aktuellen Android-Vorgaben: Ziel-API und Googles Regeln zur Entwickler-Verifizierung bei Installationen ausserhalb des Play Store. Sag mir, falls ich dafür etwas tun muss.
- Schreibe `INSTALL.md`: APK herunterladen, Installation aus dieser Quelle erlauben, installieren, aktualisieren. In einfachen Worten.

## 3. Inhalte: Länder

- Alle Länder und Gebiete mit offizieller Google-Street-View-Abdeckung. **Recherchiere den aktuellen Stand im Web**, verlass dich nicht auf dein Gedächtnis: Es kommen laufend Länder dazu.
- Status pro Land: `voll`, `teilweise` (nur einzelne Orte, Trekker usw.), `keine`. Speichere Quelle und Prüfdatum.
- Länder ohne Abdeckung sind auf der Karte grau und nicht wählbar.
- Kleine Gebiete und Inseln müssen auf dem Handy antippbar sein (Punkt-Marker oder Lupe).

## 4. Inhalte: Merkmale

Decke für jedes Land alle Kategorien ab, in denen es etwas Brauchbares gibt. Lass eine Kategorie leer, statt etwas zu erfinden.

**Strasse:** Poller und Leitpfosten, Reflektoren, Leitplanken, Mittel- und Randlinien, Strassenbelag, Bordsteine, Kilometersteine, Kurvenpfeile (Chevrons), Schneestangen, Fahrseite

**Schilder:** Stopp, Vortritt, Warnschilder (Rand, Hintergrund, Figuren), Fussgängerstreifen-Schild, Tempolimit, Wegweiser, Ortstafeln, Strassennamen, Hausnummern, Strassennummern-Schilder, Rückseiten und Pfosten, Schriftart

**Strom und Infrastruktur:** Strommasten (Material, Form, Löcher, Querträger), Isolatoren, Transformatoren, Mastplaketten, Abspannseile, Strassenlaternen, Hydranten, Ampeln, Gullydeckel

**Fahrzeuge:** Kennzeichen (Farbe, Form, Streifen, auch verpixelt erkennbar), typische Autos, Taxis, Busse, Tuk-Tuks

**Street-View-Eigenheiten:** Kamerageneration, sichtbares Aufnahmefahrzeug, Dachträger, Schnorchel, Antenne, Begleitfahrzeug, Himmel- und Bildfehler, typische Jahreszeit

**Sprache und Schrift:** Schriftsysteme, Sonderzeichen, häufige Wörter (Strasse, Verkauf, Schule), Verwechslungspaare, Internet-Endung, Landesvorwahl, Telefonformat, Währung

**Landschaft und Bau:** Bodenfarbe, Vegetation, Landwirtschaft, Relief, Klima, Sonnenstand (Nord- oder Südhalbkugel), Dächer, Hausstile, Zäune, Sakralbauten

**Alltag:** Flaggen, Post und Briefkästen, Tankstellen, Supermärkte, Banken, Telekom-Marken, Abfallkübel, Bushaltestellen

Mir bekannte Kategorien sind nur der Anfang. Ergänze selbst, was fehlt.

## 5. Inhalte: Regionen innerhalb eines Landes

Gleich wichtig wie die Ländererkennung. Für jedes Land mit brauchbaren regionalen Hinweisen gibt es einen Regionsmodus:

- Telefonvorwahlen, Postleitzahlen
- Kennzeichen-Codes nach Region
- Strassennummern und ihr System, regionale Strassenschilder
- Mastplaketten, Masttypen, Stromversorger
- regionale Poller, Leitplanken, Ortstafeln
- Sprachen, Dialekte, Ortsnamen-Endungen
- Boden, Vegetation, Landwirtschaft, Relief, Architektur
- regionale Firmen, Buslinien, Wappen, Gemeindelogos
- grosse Städte und ihre Lage

**Ansatzpunkte (alle vor der Verwendung prüfen):**

| Land | Regionale Hinweise |
|---|---|
| Japan | Mastplaketten, Masttops und Isolatoren je Stromversorger, Vorwahlen, Präfektur-Kanji, Leitplanken |
| USA | Area Codes, Kennzeichen der Bundesstaaten, State-Route-Schilder, Counties |
| Kanada | Area Codes, Provinz-Kennzeichen, Highway-Schilder, Französisch |
| Brasilien | DDD-Vorwahlen, BR-/Staatsstrassen, Bodenfarbe, Masten |
| Mexiko, Argentinien, Chile, Kolumbien, Peru | Vorwahlen, Strassennummern, Klima, Masten, Tuk-Tuk-Typen |
| Russland, Kasachstan, Ukraine | Vorwahlen, Regionscodes auf Kennzeichen |
| Türkei | Provinzcodes 01–81, Vorwahlen |
| Indien | Schriften, Staatencodes, Kilometersteine |
| Indonesien, Malaysia, Thailand, Philippinen | Kennzeichen-Buchstaben, Provinznamen, Masten, Postleitzahlen |
| Taiwan | Mastkoordinaten, Vorwahlen |
| Australien, Neuseeland | Vorwahlen, Postleitzahlen, Staatenkennzeichen, Masten, Vegetation |
| Südafrika | Provinzkürzel auf Kennzeichen, Strassennummern |
| Italien, Spanien, Frankreich | Provinz- und Departementscodes, Strassenkürzel, Vorwahlen, Regionalsprachen |
| Deutschland, Schweiz, Österreich | Vorwahlen, Ortsnamen, Sprache, Baustil, Ortstafeln |
| Grossbritannien, Irland | Vorwahlen, Postcodes, County-Hinweise, Walisisch und Gälisch |
| Nord- und Osteuropa | Vorwahlen, Strassennummern, Ortsnamen, Boden und Wald |

Bearbeite danach alle übrigen Länder. Findest du für eines nichts Verlässliches, vermerke das in `COVERAGE.md`.

**Regionen auf der Karte:** Antworten erfolgen durch Antippen der Region. Merkmale folgen oft nicht den Verwaltungsgrenzen. Darum braucht jedes Merkmal eigene **Regionsgruppen** (z. B. «Kansai» = mehrere Präfekturen, «Vorwahl 04…» = mehrere Gebiete). Mehrere richtige Gebiete müssen möglich sein.

## 6. Korrektheit und Bilder (nicht verhandelbar)

**Fakten**
- Jedes Merkmal hat mindestens eine Quelle, ein Prüfdatum und eine Sicherheit: `hoch`, `mittel`, `ungeprüft`.
- `ungeprüft` erscheint nie im Quiz.
- Erfinde keine Merkmale, Codes, Bilder oder Quellen. Lieber 5 richtige als 20 zweifelhafte.
- Gilt ein Merkmal in mehreren Ländern, müssen alle erfasst sein. Falsche Antworten dürfen **nie** auch zutreffen.
- Community-Guides (z. B. Plonk It) darfst du zum Nachprüfen nutzen. Texte und Bilder daraus nicht kopieren, ausser die Lizenz erlaubt es.

**Bilder, in dieser Reihenfolge**
1. Eigene SVG-Zeichnungen für alles Schematische: Poller, Schilder, Kennzeichen, Mastplaketten, Linien. Massgetreu, einheitlicher Stil, mit Referenz geprüft.
2. Wikimedia Commons mit passender Lizenz
3. Mapillary (CC BY-SA), mit Nennung von Urheber und Link
4. Optional: Google Street View nur live über die offizielle API und mit meinem eigenen Schlüssel. Bilder niemals herunterladen oder speichern, Panorama-IDs sind erlaubt. Prüfe die aktuellen Nutzungsbedingungen und Preise, bevor du das einbaust. Die App muss ohne diese Option vollständig funktionieren.

- Pro Bild gespeichert: Urheber, Lizenz, Quelle, Link. Dazu eine Seite «Bildnachweise».
- Bild darf die Lösung nicht verraten (Dateiname, Alt-Text, Ortsangabe, Bildnachweis erst nach der Antwort zeigen).
- Wo möglich mehrere Bilder pro Merkmal, damit ich das Merkmal lerne und nicht das Foto.

## 7. Datenmodell (Ausgangspunkt, gerne verbessern)

```ts
type Clue = {
  id: string;
  scope: "country" | "region";
  countries: string[];           // ISO-Codes, alle zutreffenden
  regionGroups?: string[];       // IDs von Regionsgruppen
  category: string;              // "bollard", "phone-code", ...
  title: string;
  explanation: string;           // woran erkennt man es, 1–3 Sätze
  mnemonic?: string;             // Eselsbrücke
  confusedWith: { id: string; difference: string }[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  usefulness: 1 | 2 | 3;         // wie oft sieht man es im Spiel
  media: { src: string; kind: "svg" | "photo"; author: string; license: string; source: string }[];
  sources: string[];
  confidence: "high" | "medium" | "unverified";
  checkedAt: string;
};
```

Schreibe ein Prüfskript, das im Build läuft und abbricht bei: fehlender Quelle oder Lizenz, unbekannten Länder- oder Regionscodes, doppelten IDs, fehlenden Bildern, Fragen mit mehr als einer richtigen Auswahl.

## 8. Weltkarte = Startseite

- Jedes abgedeckte Land ist nach Beherrschung eingefärbt: grau (neu) → rot → orange → gelb → hellgrün → sattgrün → Gold (gemeistert). Farbenblind-Modus mit Muster oder Prozentzahl.
- Umschalter: **Länder erkennen** / **Regionen im Land** / einzelne Kategorie («nur Poller»)
- Antippen öffnet die Länderkarte: Prozent gesamt und pro Kategorie, schwächstes Merkmal, häufigste Verwechslung, Knöpfe «Lernen», «Quiz», «Regionen»
- Mehrfachauswahl: Länder antippen, ganzer Kontinent, eigene Sets speichern («Balkan», «Meine Schwächen»)
- Beim Hineinzoomen in ein Land wird die Regionskarte ebenso eingefärbt.
- Lange nicht geübte Länder verblassen sichtbar und wollen aufgefrischt werden.

## 9. Lernen und Fragetypen

**Ablauf pro Merkmal:** zuerst kurz zeigen (Bild, Erkennungszeichen, Eselsbrücke), dann abfragen, später in neuem Zusammenhang wiederholen.

**Fragetypen**
1. Bild → welches Land? (Auswahl)
2. Land → welches Bild ist richtig? (Bildauswahl, z. B. 4 Poller)
3. Bild → Land auf der Weltkarte antippen
4. Merkmal → Region auf der Landeskarte antippen
5. Vorwahl oder Code → Region, und umgekehrt
6. Verwechslungsduell: zwei sehr ähnliche Länder, schnell hintereinander
7. «Was passt nicht?»: drei gehören zusammen, eines nicht
8. Alle zutreffenden Länder wählen
9. **Detektiv:** Hinweise werden nacheinander aufgedeckt. Je früher ich richtig tippe, desto mehr Punkte. Zuerst Land, dann Region.

**Nach jeder Antwort:** sofort richtig/falsch, ein Satz Begründung, bei Fehlern beide Merkmale nebeneinander mit markiertem Unterschied. Höchstens ein Tipp bis zur nächsten Frage.

**Schwierigkeit**
- Stufe 1: 3 Antworten, sehr unterschiedliche Länder, eindeutige Merkmale
- Stufe 2: 4 Antworten, gleicher Kontinent
- Stufe 3: 4 bis 6 Antworten, Nachbarn und typische Verwechslungen
- Stufe 4: Antwort direkt auf der Karte, ohne Auswahl
- Stufe 5: seltene Merkmale, kleine oder unscharfe Ausschnitte, Zeitdruck
- Steigt und fällt automatisch pro Land und Kategorie. Ziel: rund 80 % richtige Antworten. Auch manuell wählbar.

**Wiederholung:** Spaced Repetition mit FSRS (bestehende Bibliothek) pro Merkmal. Falsche Antworten kommen in derselben Runde nochmals.

**Beherrschung (0–100 %)** pro Land, gewichtet nach Nützlichkeit, aus: Trefferquote der letzten Antworten, Erinnerungswahrscheinlichkeit, erreichter Schwierigkeit und Anteil bereits gelernter Merkmale. Raten darf nicht viel bringen, und 100 % gibt es nur, wenn alle Kategorien sitzen. Verwechsle ich A mit B, zählt das bei beiden. Erkläre mir die Formel in der App auf einer kurzen Info-Seite.

## 10. Spielreiz

**Modi**
- **Weiter lernen:** ein Knopf, die App wählt das Sinnvollste
- **Blitz:** 60 Sekunden, so viele wie möglich
- **Überleben:** 3 Leben, wird immer schwieriger
- **Serie:** ein Fehler und Schluss
- **Tagesrätsel:** 10 Fragen, für alle gleich (aus dem Datum berechnet), Ergebnis als Emoji-Text teilbar
- **Boss:** Abschlussprüfung pro Land. Wer besteht, erhält den Goldrand.
- **Freies Training:** alles filterbar (Land, Kategorie, Stufe)

**Punkte:** Grundwert × Schwierigkeit × Kombo (bis ×5) + Tempobonus. Im Lernmodus kein Zeitdruck.

**Motivation**
- Highscore pro Modus, Set und Land. Während des Spiels sichtbar: «Noch 240 Punkte bis zum Rekord», dazu ein Geist-Balken meiner besten Runde.
- Rekord geschlagen: kurze, richtig gute Animation
- Nach jeder Runde: Karte zeigt, welche Länder gestiegen sind, dazu das nächste greifbare Ziel («Noch 2 Antworten bis Polen grün ist») und ein grosser Knopf «Nochmals»
- XP, Level und Titel, Reisepass mit Stempel pro gemeistertem Land, Abzeichen («Poller-Profi», «Balkan-Kenner», «Japan-Detektiv»)
- Tagesserie mit einem Schutztag pro Woche, drei kleine Tagesaufgaben
- Duell per Code oder Link, über das Android-Teilen-Menü verschickt: gleiche Fragen, gleicher Startwert, Punktzahl zum Schlagen. Der Link öffnet die App.

**Fair bleiben:** Reiz entsteht durch Fortschritt und kurze Runden. Kein Echtgeld, keine Lootboxen, keine Schuldgefühl-Nachrichten, keine Zwangspausen. Nach 30 Minuten ein dezenter, abschaltbarer Hinweis.

## 11. Weitere Ansichten und Gestaltung

- **Lexikon:** alle Merkmale durchsuchbar, nach Land und Kategorie. Vergleichsansicht «Alle Poller Europas nebeneinander».
- **Statistik:** Verlauf, stärkste und schwächste Länder, Matrix meiner Verwechslungen. Antippen startet das passende Training.
- **Merkmal melden:** Knopf bei jeder Frage, sammelt Einträge für die Korrektur (exportierbar).
- **Eigene Hinweise:** Notizen und eigene Eselsbrücken pro Merkmal
- **Stil:** eigenständig, inspiriert von Strassenschildern und Reisepass, hell und dunkel. Das Bild steht im Zentrum. Keine austauschbare Standard-Optik mit Violett-Verlauf.
- Antwort-Rückmeldung unter 100 ms, flüssige Karte auf dem Handy, Ton und Vibration abschaltbar
- Barrierefrei: TalkBack, grosse Schrift, Kontrast, reduzierte Bewegung, Farbe nie als einziges Signal

## 12. Phasen

1. **Spielbarer Kern:** Weltkarte mit allen abgedeckten Ländern, 10 Länder (Vorschlag: Schweiz, Deutschland, Frankreich, Italien, Spanien, Polen, Japan, Brasilien, USA, Australien), je 5 bis 8 geprüfte Merkmale, Fragetypen 1 bis 3, Beherrschung, Highscore, Speicherung. **Bereits als installierbares, signiertes APK aus der GitHub Action.**
2. **Regionen:** Regionskarte und Fragetypen 4 und 5, komplett für Japan, USA, Brasilien
3. **Spielreiz:** alle Modi, Kombo, Level, Pass, Tagesrätsel, automatische Schwierigkeit
4. **Europa** vollständig, Länder und Regionen
5. **Asien und Ozeanien**
6. **Nord- und Südamerika**
7. **Afrika und Rest**
8. **Feinschliff:** Detektiv, Duell, Statistik, Lexikon-Vergleiche, Offline, Leistung

Inhaltsphasen in Paketen von 5 bis 8 Ländern. Nach jedem Paket: Prüfskript laufen lassen, `COVERAGE.md` nachführen, mir unsichere Merkmale auflisten.

## 13. Fertig heisst

- Build, Typprüfung, Prüfskript und Tests laufen ohne Fehler
- Tests vorhanden für Punkte, Beherrschung, Fragenauswahl und Falschantworten
- Selbst im Browser bei Handybreite (390 px) ausprobiert, das APK im Android-Emulator, falls verfügbar. Sonst sag klar, was ich auf dem Handy prüfen soll.
- APK gebaut, signiert, über die Vorversion installierbar, Spielstand bleibt, App funktioniert im Flugmodus
- Kein Merkmal ohne Quelle, kein Bild ohne Lizenz
- Kurze Rückmeldung an mich: was ist neu, was ist unsicher, was kommt als Nächstes

## 14. Kurzbefehle

- **«weiter»**: nächsten Schritt laut `PROGRESS.md`
- **«land: X»**: Land X vollständig ergänzen, Merkmale und Regionen
- **«kategorie: X»**: Kategorie X über alle Länder ergänzen
- **«prüfen: X»**: alle Fakten zu X gegen Quellen neu prüfen
- **«apk»**: neue Version bauen, veröffentlichen und mir den Download-Ort nennen
- **«stand»**: Kurzübersicht mit Lücken

**Beginne jetzt mit Kapitel 1, Schritt 1.**
