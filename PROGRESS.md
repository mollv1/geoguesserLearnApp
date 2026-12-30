# PROGRESS

**Stand (27.12.2026):** Phase 1 ist gebaut. Version 0.2.0 brachte nach Vales Test echte Fotos und Vergleichsländer, Version 0.3.0 das Car Meta, Version 0.4.0 Fotos von Pollern, Masten und Linien, das Vergrössern von Bildern und den Verzicht auf die Währung, Version 0.5.0 mehr Poller und Masten ausserhalb Europas, Version 0.6.0 Strassenbilder, Wegweiser, ähnliche Länder und den Tab «Regionen» (Teil von Phase 2). Version 0.13.0 ergänzt Lücken bei 8 Ländern. Vale testet.

## Was läuft

- Weltkarte mit 104 Ländern, rund 470 Merkmale. Zahlen pro Land: [COVERAGE.md](COVERAGE.md)
- Lernen (zeigen, abfragen, wiederholen) und Quiz mit Punkten und Rekord, Fragetypen 1 bis 3
- Lernen mit 1 bis 3 gewählten Ländern mischt bis zu 5 Merkmale ähnlicher Länder dazu, sonst wäre die Antwort immer gleich
- 1987 Fotos für Länder und Regionen (Mapillary und Wikimedia Commons), alle von Auge geprüft. Urheber und Lizenz erscheinen erst nach der Antwort, die ganze Liste steht in den Einstellungen
- Strassenbilder aus 121 Ländern mit Text, woran man das Land erkennt, dazu 18 Merkmale zu Wegweisern und Tempotafeln
- 31 Gruppen ähnlicher Länder (zum Beispiel Indien, Nepal, Bangladesch) mit eigener Runde und Unterschieden nach Fehlern
- Tab «Regionen»: 21 Länder, 701 Merkmale (Masten und Plaketten, Schrift, Pflanzen und Erde, Häuser, Strassenschilder, Vorwahlen), 362 Fotos und 232 Zeichnungen. Antwort durch Antippen der Region, Auswahl der Region oder Auswahl des Merkmals (Fragetypen 4 und 5). Eigene Beherrschung pro Land, sie zählt nicht zur Weltkarte
- Themen «Regionen» und «Städte» (je 78 Länder, 2647 Städte): Name lesen, Gebiet auf der Karte antippen. Eigene Beherrschung und eigener Rekord pro Thema
- Umrisse: Umschliesst ein Gebiet ein anderes (St. Gallen beide Appenzell, Brandenburg das Land Berlin, dazu Wien, Prag, Kiew, Seoul und weitere), bleibt im äusseren ein Loch. Bis 0.16.0 deckte das äussere das innere zu, und Städte wie Berlin oder Wien standen beim falschen Gebiet. `tests/outlines.test.ts` prüft das für alle Länder
- Seen ab 20 km² auf allen Karten (`content/lakes.json`, erzeugt mit `scripts/lakes.py` aus Natural Earth). Sie sind nur Bild, Antippen trifft das Gebiet darunter
- Prüfung vom 29.12.2026: Städte zusätzlich mit den Regionsangaben von Natural Earth verglichen (1956 von 2647 vorhanden, alle Abweichungen einzeln angesehen), Gebietsnamen aller 78 Länder durchgesehen. Berichtigt: Bogotá, Lima, Vientiane und Sewastopol als eigene Gebiete, Elías Piña, Sarpang, Schreibweise Sumatera
- Reihenfolge der Profis: Neues kommt in Stufen (Schrift, Linksverkehr, dann Poller, Masten, Linien, dann Strassenbild und Schilder, zuletzt Internet-Endung). In den Regionen kommen Schrift und Masten zuerst, im Quiz höchstens zwei Zahlenfragen pro Runde. Brasilien (67 Vorwahlen) und Russland (alle dreistelligen) haben bis zu vier, weil Vorwahlen dort am meisten bringen
- Car Meta: 37 Merkmale mit eigenen Zeichnungen im Street-View-Blick und Beschreibung. Nach der Antwort ist das Merkmal gelb eingekreist (`content/draw-car.ts`)
- Web-App für iPhone, iPad und Browser: Symbol, Vollbild, offline (`scripts/web-app.ts`, `src/ui/webapp.ts`). Auf einem echten iPhone noch nicht getestet, nur in Chromium mit iPhone-Grösse.
- Jedes Bild lässt sich antippen und vergrössern (Finger, Doppeltipp, Tasten). Zurück schliesst zuerst das grosse Bild
- Beherrschung pro Land und Kategorie, FSRS-7, automatische oder feste Stufe 1 bis 4, Verblassen
- Filter nach Kontinent und Merkmal, Länderliste, Export und Import, hell und dunkel, Info-Seiten
- GitHub Actions: Prüfung mit Emulator-Test, Webseite, signiertes APK

## Entscheidungen

- Vale: Name «MetaMap», App vorerst nur für ihn, später vielleicht für Freunde. Computer mit Linux. **Alle GeoGuessr-Länder schon in Phase 1** statt nur 10.
- Vale: Kennzeichen unscharf wie in GeoGuessr, nur Farbe, Form und Streifen abfragen.
- Fotos liegen in `content/photos/`, Liste mit Urheber, Lizenz und Quelle in `content/photos.json`. Mapillary verlangt Logo und Link zum Bild. Street View ist nicht erlaubt zum Speichern, live höchstens später als Zusatz.
- Vale: Währung entfernt, sie hilft beim Spielen nicht.
- Vale (27.12.2026): Nur Merkmale, die Profis brauchen. Was die Schrift schon verrät (Stoppschild in Japan), fällt weg. Liste der stillgelegten IDs in `content/selection.ts`, sie bleiben reserviert.
- Vale: Kennzeichen und Taxis gibt es nur mit Foto. Das Car Meta war in 0.6.0 bis 0.8.0 in Worten mit Link, seit 0.9.0 wieder gezeichnet, dafür ohne Link (Vales Wunsch).
- Vale: Fotos müssen zeigen, was der Text sagt. In 0.9.0 sind alle Strassenbilder einzeln angesehen: 354 unpassende entfernt, 39 neue dazu, jedes hat in `content/photos.json` unter `shows` eine eigene Beschreibung. Neue Strassenbilder brauchen dieses Feld, sonst bricht der Bau ab.
- Vale: Überall mehr Beispielbilder, aber nur gute, sonst Illustrationen. 0.10.0: 95 neue Fotos für Regionen und 5 für Länder, 16 schwache Fotos entfernt, 108 eigene Zeichnungen in `content/draw-region.ts`. Die App zeigt unter «Weitere Beispiele» bis zu 8 weitere Fotos pro Merkmal.
- Vale: Kein eigener Google-Schlüssel, das ist zu aufwendig. Stattdessen offizielle Maps-Links ohne Schlüssel (`content/places.json` enthält die Orte). Google zeigt dort den Ortsnamen.
- Regionen: `content/regions.ts` (Merkmale), `content/regions/*.json` (Flächen aus Natural Earth, erzeugt mit `scripts/region-shapes.py`). `alsoIn` zählt auf der Karte als richtig und steht nie in der Auswahl.
- Merkmale der Profis für Regionen: `content/regions-pro.ts`, Fotos in `content/region-photos/` mit Liste `content/region-photos.json`. Die Region jedes Fotos ist aus den Koordinaten berechnet. Eine Frage mit Foto fragt immer nach der Region, aus der es stammt.
- Vorwahlen Brasilien und Russland, Sprachen der Republiken und Fernstrassen: `content/regions-codes.ts`.
- Vale (29.12.2026): Bundesstaaten und Städte lernen, in möglichst vielen Ländern. Flächen von 57 weiteren Ländern aus `scripts/region-shapes.py` (Liste `MORE`), Städte aus `scripts/cities.py` nach `content/cities.json`. Eine Stadt kommt nur hinein, wenn der Umriss (Natural Earth) und der Verwaltungscode (GeoNames) dieselbe Region ergeben. Städte, die wie ihre Region heissen (New York), sind auf Vales Wunsch dabei. Bei Lage und Städten nennt der Knopf zum Bestätigen den Namen des Gebiets nicht, sonst stünde die Antwort da. Bei den Merkmalen darf er dort stehen (Vale). Gibt es den Namen in einer anderen Region nochmals, zählt auch diese als richtig. IDs: `region:XX:city:GeoNames-Nummer`.
- Vale (29.12.2026): Länder ohne GeoGuessr-Abdeckung kommen heraus. Entfernt sind elf Gebiete, für die Wikipedia und GeoHints nur Trekker-Aufnahmen nennen (`UNCOVERED` in `content/countries.ts`): Afghanistan, Ägypten, Belarus, China, Falklandinseln, Irak, Mali, Martinique, Pitcairninseln, Tansania und Vanuatu. Der Lernstand dazu bleibt gespeichert.
- Liegen die Gebiete zur Wahl sehr dicht (Russland), zeigt die Karte in der Frage nur ihre Umgebung, nach der Antwort wieder das ganze Land.
- App-ID `io.github.mollv1.metamap`, nie ändern.
- Karte: D3-geo auf Canvas, einmal projiziert. Kein MapLibre, weil es nur Flächen braucht.
- Spielstand: JSON-Datei im App-Speicher mit Sicherungskopie statt SQLite. Der Stand ist klein und wird immer ganz geladen. Im Browser IndexedDB.
- Falsche Antworten: Ein Land ist nur dann falsche Antwort, wenn es weder in `countries` noch in `alsoIn` steht und für diese Kategorie selbst ein Merkmal erfasst ist. `npm run validate` prüft das für jedes Merkmal in jedem Land.
- Beherrschung 100 % verlangt mindestens 85 % in jeder Kategorie. Ab 95 % zeigt die App 100 %. Seit 0.16.2 gilt das auch bei Regionen und Städten (jede Frage mindestens 85 %), vorher blieb man bei 98 % stehen, weil die Erinnerung schon kurz nach der Antwort sinkt. Der Goldrand durch die Boss-Prüfung kommt in Phase 3.
- Nicht spielbar: Antarktis, Südgeorgien, BIOT, US-Aussengebiete, Akrotiri und Dekelia (`EXCLUDED` in `content/countries.ts`).

- Vale: Man muss immer ein Land oder eine Region wählen. Seit 0.11.0 gibt es darum keine Fragen «Was gehört zu …?» mit Merkmalen als Antwort mehr (Fragetyp 2 im Master-Prompt).
- Vale: Geantwortet wird nur auf der Karte, bei Regionen und Ländern, nie über eine Liste mit Namen. Seit 0.12.0 gibt es darum nur noch einen Fragetyp, die Einstellung «Kartenfragen» entfällt. Für die Vorlesefunktion liegen die Namen unsichtbar als Tasten auf der Seite (`src/ui/NameButtons.tsx`).
- Vale: Die Schwierigkeit grenzt die Regionen ein. Auf der Karte stehen je nach Stufe 4, bis 8, bis 16 oder alle Regionen zur Wahl (`mapChoices`), bei Ländern 4, 8, 12 oder alle.
- Vale: Man soll wissen, wo eine Region liegt, wenn ihr Name irgendwo steht. Seit 0.11.0 hat jedes Land im Tab «Regionen» neben «Merkmale» auch «Lage auf der Karte»: Name lesen und Gebiet antippen. Ab Stufe 3 steht der Name nur noch so da wie auf Schildern (Japanisch, Koreanisch, Russisch, Thai) oder als Kürzel (USA, Kanada, Australien, Brasilien, Frankreich, Türkei). Neue Regionen kommen in Vierergruppen von Nachbarn. Eigene IDs `region:CC:place:XX` und eigener Rekord, damit der bisherige Stand gleich bleibt.
- Vale: Auf jeder Stufe stehen ähnliche Länder zur Wahl, sonst ist es zu einfach. Seit 0.13.0 kommen zuerst die Doppelgänger aus `LOOKALIKES`, dann frühere Verwechslungen, dann weitere passende Länder aus `RELATED` (beides in `content/lookalikes.ts`). Die Stufe bestimmt nur noch die Zahl der Länder.
- Vale: Lernen soll man, was Profis brauchen. Nachgelesen am 29.12.2026: Einstiegsguides (geomastr.com, geotips.net), Rainbolt bei WIRED und r/geoguessr nennen Fahrseite, Schrift, Poller, Masten, Linien, Kennzeichen, Car Meta und Sonnenstand. Landesvorwahl und Internet-Endung nennen sie nicht oder nur für Runden mit Herumfahren. Die Landesvorwahl ist weg, die Internet-Endung fehlt in normalen Runden und im Prozentwert (`EXTRA_CATEGORIES`), bleibt aber unter «Merkmal wählen». Länder fast ohne Strassenmerkmale behalten sie.
- Vale (29.12.2026): Postleitzahlen und Landesvorwahlen sind ganz aus der App entfernt, auch unter «Merkmal wählen». Regionale Telefonvorwahlen bleiben, dort nutzen sie auch Profis. Alte Karten im Spielstand zu entfernten IDs übergeht die App.
- Vale (29.12.2026): Den Regionen fehlten Bilder. Neu sind rund 100 Fotos (Mapillary, Wikimedia Commons) und 72 Zeichnungen von Strassennummern und zweisprachigen Ortstafeln. Bei den Ortstafeln ist der russische oder englische Name durch einen grauen Balken ersetzt, damit die Tafel die Lösung nicht verrät.
- Neu seit 0.13.0: Merkmal «Sonne im Norden» (Südhalbkugel) und 52 Vorwahlen der US-Bundesstaaten im Tab «Regionen», abgeglichen mit Wikipedia und geomastr.com.

- Vale (29.12.2026): Zuerst die Lücken in 14 Ländern füllen, die im Spiel oft vorkommen, ohne Plonk It als Quelle.
- Vale (29.12.2026): Die Schwierigkeitsstufen wirkten bei den Ländern kaum. Seit 0.16.2 stehen 4, 8, 16 oder alle Länder zur Wahl, auch wenn es nicht genug ähnliche gibt (dann füllen andere auf). Fehlen auf «Schwer» sichere falsche Antworten, gilt die ganze Karte. «Leicht» fragt eindeutige Merkmale häufiger, «Schwer» und «Profi» die kniffligen. «Auto» beginnt beim Lernen mit 4 Ländern statt mit 8. Die Stufe ist auch auf der Startseite wählbar.
- Vale (29.12.2026): Länder lernt man nur noch über die ganze Welt oder einen Kontinent. Tippt man ein Land an, stehen dort seine Merkmale, aber kein Lernen, Quiz oder Duell mehr. Der Tab «Regionen» bleibt, wie er ist, weil dort immer ein einzelnes Land gelernt wird.
- Vale (29.12.2026): Åland entfernen, generell nur richtige Länder. Seit 0.17.2 sind 20 Gebiete draussen, die zu einem anderen Staat gehören (`TERRITORIES` in `content/countries.ts`): Åland, Färöer, Gibraltar, Insel Man, Jersey, Spitzbergen, Grönland, Bermuda, Curaçao, Puerto Rico, Amerikanische Jungferninseln, Saint-Pierre und Miquelon, Réunion, Hongkong, Macau, Amerikanisch-Samoa, Guam, Nördliche Marianen, Weihnachtsinsel und Kokosinseln. Kosovo, Palästina und Taiwan bleiben. Die Inhalte liegen weiter in `content/`. In Ozeanien bleiben Australien und Neuseeland, dort stehen darum immer zwei Länder zur Wahl.
- Vale (29.12.2026): Mehr Merkmale für ganze Länder, vor allem Strassenlinien, mit Bildern. Seit 0.18.0: neue Linien, Fussgängerstreifen, Randsteine, Schilderpfosten, Poller und Masten. Zeichnungen in `drawRoad`, `drawPost` und `drawPole` (`content/draw.ts`), Merkmale in `moreLines`, `posts` und `morePosts` (`content/visual.ts`). Quellen: geotips.net, geometas.com, metaguessr.io, geomastr.com und Wikipedia, nur verglichen. Vieles stützt sich auf eine einzige Quelle (`confidence: medium`), dort braucht es noch eine zweite. Wo dieselbe Linie anderswo vorkommen kann, steht das Land in `alsoIn` und nie als falsche Antwort zur Wahl. Ohne eigenes Foto sind: `fi-mixed`, `latam-yellow`, `fr-offset`, `gb-studs`, `my-double`, `asia-yellow`, `ke-yellow`, `ua-bare`, die Schilderpfosten ausser blau-weiss, die neuen Masten und die neuen Poller ausser Litauen. Weiter dünn: Pakistan, Madagaskar, Monaco, Georgien, Kosovo, Andorra, Libanon.
- 0.19.0 (Vale, 30.12.2026: weitermachen, Bilder, Merkmale, App verbessern): 28 Merkmale für Länder mit wenigen (`thin` in `content/visual.ts`), Fotos für Masten in PT, ES, FI, LV, LT, SK, HU, TR, BE, IN und DO, für gelbe Mittellinien und zwei Schilder. Neu in der App: «Fehler üben» auf der Startseite und am Ende einer Runde. Weiter sehr dünn: Monaco, Pakistan, Kosovo (die Quellen nennen kaum etwas ausser Schrift und Kennzeichen). Fotosuche: Masten findet man mit `object--support--utility-pole` rund um Orte aus `cities.json`.
- 0.19.1 (Vale, 30.12.2026: weiter Bilder finden): 44 neue Fotos. Zum ersten Mal ein Foto haben die Masten in LB, MG, ST, MT, RO, CR und ID, die Poller in SE, EE, BE, JP und PH und die orangen Schilderpfosten in BE. Berichtigt nach den Fotos: Das schwarze Feld des schwedischen Pollers kann auch schräge Kanten haben. Ohne passendes Foto geblieben: Masten in NP, KE, BD, JO, OM, GT, BO, EC, UY, ZA, NG, AL, IT, PL, DE, Poller in NO, IE, GB, KR, TW, IL, CA, UY, ZA. Fotosuche: Poller findet man mit `object--support--pole`, 6 bis 40 % der Bildhöhe, Oberkante unter der Bildmitte. Dazu 15 Fotos für Regionen: erstes Foto für die Masten im Northern Territory, in Southland, Goa, Yucatán und Ostdeutschland, das Halteseil auf Hokkaidō, die Felswände bei Monterrey, die Pampa, die Kiefernküste bei Antalya und die Strassennummern CM-. Erfolglos gesucht: Strassennummern in Brasilien und den USA (Mapillary erkennt kaum lesbare), Mastköpfe in Japan (zu unscharf), Landschaften in Russland, Peru, Kolumbien und Sonora.
- 0.20.0 (Vale, 30.12.2026: nur eine Unterkategorie lernen, zum Beispiel Vorwahl): Im Tab «Regionen» gibt es bei «Merkmale» eine Auswahl (Alle, Vorwahl, Schrift, Masten, Landschaft, Häuser und Strasse, Strassennummer). Sie gilt für Länderliste, Karte, Prozent, Lernen und Quiz. Jede Unterkategorie hat einen eigenen Rekord (`regionScoreKey`), der Lernstand der einzelnen Karten ist derselbe. Fehlt sie in einem Land, gelten dort alle Merkmale.
- 0.21.0 (Vale, 30.12.2026: Einstellungen überall, Fortschritt pro Schwierigkeitsstufe): Ein Zahnrad (`src/ui/Gear.tsx`) steht auf jeder Seite, auch in der Runde und beim Ergebnis. Die Einstellungen legen sich darüber, die Runde bleibt stehen. Jede Stufe (Auto, Leicht, Mittel, Schwer, Profi) hat eigene Karten, Verwechslungen und Rekorde, für Länder, Regionen und Städte (`switchLevel` in `src/engine/progress.ts`, Spielstand Version 2). Ein alter Spielstand zählt bei der Stufe weiter, die beim Update gewählt ist, die Einstellungen nennen sie. Auf einer festen Stufe sind 100 % erreichbar (`goalOf`), bei «Auto» braucht es dafür wie bisher «Profi». Ein Stufenwechsel mitten in der Runde beginnt sie neu. Löschen geht für eine oder alle Stufen. Exporte aus 0.21.0 lassen sich in älteren Versionen nicht importieren, ältere Exporte in 0.21.0 schon.
- 0.18.1: Vale wünscht auch feine Details. Neu Masten für Deutschland (weisses Plättchen), Kroatien (Haken im Wechsel), Russland (Betonfuss) und Malta (eine Quelle), dazu 8 Regionen-Merkmale an Masten in Deutschland, Österreich und Russland, alle gezeichnet, noch ohne Foto. Nachgeschlagen und weiter weggelassen: Schweiz, Slowenien, Bosnien, Montenegro und Kosovo (die Quellen sagen selbst, dass der Mast dort nichts beweist), Serbien (nur das Dreieck, das bei Albanien steht), Niederlande und Dänemark (kaum Masten).
- Vale (29.12.2026) fragte nach Strommasten für ganz Europa. 0.18.0: 20 Masten, damit haben 28 statt 7 der 43 Länder Europas einen Mast (`euroPoles` in `content/visual.ts`, Zeichnungen in `content/draw-pole.ts`). Fast alle stehen in mindestens zwei unabhängigen Übersichten. Fotos gibt es erst für Bulgarien, Grossbritannien und Litauen. Ohne Mast bleiben mit Absicht: Niederlande und Dänemark (Leitungen im Boden, kaum Masten), Deutschland, Österreich, Schweiz, Liechtenstein, Slowenien und Kroatien (viele verschiedene Masten, nichts Eindeutiges), dazu Kosovo, Montenegro, Bosnien, Serbien, Russland, Malta und Monaco (keine klare Quelle oder gleich wie beim Nachbarn).
- **Ähnliche Länder** (seit 0.17.0, `src/engine/similar.ts`): bekannte Doppelgänger zählen am meisten, dann gemeinsame Merkmale (Poller, Masten, Linien, Schrift, Schilder), Verwandtschaft und Entfernung. Danach richten sich die Länder zur Wahl und die fünf Länder einer Lernrunde. Bei einem Kontinent stehen nur Länder von dort zur Wahl (Vale, 29.12.2026, streng seit 0.17.1). Sind dort weniger als zwei Länder sicher falsch, steht der ganze Kontinent zur Wahl. Merkmale, die fast überall auf dem Kontinent gelten, kommen nur bei «Welt» vor. In kleinen Kontinenten unterscheiden sich die Stufen darum weniger.

## Unsicher oder offen

- **Sonnenstand:** Australien, Südafrika, Argentinien und Chile reichen im Norden über den Wendekreis hinaus. Dort steht die Mittagssonne einen kleinen Teil des Jahres im Süden.
- **Ähnliche Länder (`RELATED`)** sind eine eigene Einteilung nach Landschaft, Schrift und Bauweise, ohne einzelne Quelle. Sie bestimmt nur, was zur Wahl steht, nie was richtig ist.
- **Lücken in 14 Ländern (0.14.0):** Neu sind Merkmale für Belgien, Bhutan, Hongkong, Kenia, die Philippinen, Ruanda und Singapur sowie drei Masttypen für Regionen in Indien. Der Kilometerstein (Bhutan), der Mast (Belgien), die Linien (Ruanda) und die indischen Masten stützen sich auf Community-Seiten, die Zeichnungen auf deren Beschreibung. Ohne neues Merkmal blieben Ghana, Uganda, Bosnien, Nordmazedonien, Georgien und Kosovo, weil die gelesenen Quellen nichts Eindeutiges nennen.
- **Kennzeichen warten auf Fotos:** Für Hongkong, Kenia und Uganda (vorne weiss, hinten gelb), Bhutan (rot), Singapur (schwarz) und Belgien (rote Schrift) ist der Text in `content/visual.ts` fertig. Es fehlt nur je ein freies Foto.

- **Regionen und Städte (0.15.0):** Ohne Karte bleiben Länder, deren Gebiete in Natural Earth veraltet oder zu klein sind, zum Beispiel Ghana, Kenia, Vietnam, Nepal, Kasachstan, Uganda, der Libanon und der Westbalkan ausser Albanien, Kroatien und Slowenien. Neuere Teilungen fehlen: Mymensingh (Bangladesch), Tboung Khmum (Kambodscha) und Panamá Oeste stehen beim alten Gebiet, ebenso Ariana (Tunesien), Nordkalimantan und die neuen Papua-Provinzen (Indonesien). Der Name in der App nennt das. Xaisomboun (Laos) und Naso Tjër Di (Panama) fehlen, die Stadt Osch (Kirgistan) steht beim Gebiet Osch. Grossbritannien, Ungarn, die Philippinen, Lettland und Slowenien sind in grössere Gebiete zusammengefasst. Städtenamen, die es in vielen Regionen gibt (Springfield), sind nur bei Grossstädten dabei. Washington D.C. fehlt, weil der District keine eigene Region der Karte ist. Einwohnerzahlen bestimmen nur die Reihenfolge und sind bei GeoNames teilweise ungenau. Landesschrift gibt es nur für Städte, die Natural Earth kennt.
- **Namen auf Schildern** (`content/region-signs.ts`) stammen aus Natural Earth. Von Hand ergänzt sind die Landesnamen in lateinischer Schrift, von Hand berichtigt Bangkok und zwei weitere Provinzen in Thailand sowie die Region Altai. Diese Handarbeit ist noch nicht mit einer zweiten Quelle verglichen, weil Wikipedia am 27.12.2026 alle Anfragen drosselte. Südkoreas Provinzen Gangwon und Jeollabuk heissen offiziell inzwischen anders, die App zeigt die älteren Namen.
- **Moskau:** In Natural Earth sind die Codes von Stadt und Umland vertauscht. Seit 0.11.0 ist das in `content/regions/RU.json` und in `scripts/region-shapes.py` berichtigt.

- **Regionen:** Vorwahlen und Schriften haben Sicherheit `high`. Landschaft, Masten und Kennzeichen stützen sich auf Wikipedia und Community-Seiten (`medium`), Übergänge stehen in `alsoIn`. Ohne Bild sind nur noch die Telefonvorwahlen, drei Merkmale zu US-Kennzeichen (nur mit Foto erlaubt, keines gefunden) und Mari, wo weder ein Foto noch eine gesicherte Tafel vorliegt.
- **Mastplaketten in Japan:** Beschreibungen aus dem japanischen GeoGuessr-Wiki, geopinning.space und Geometas. Fotos gibt es für Hokkaidō, Tōhoku, Tepco, Chūbu, Kansai, die Schrift ist darauf oft klein. Für Hokuriku, Chūgoku, Shikoku, Kyūshū und Okinawa fehlt ein eindeutiges Foto. Für Shizuoka und Fukui gelten je zwei Stromfirmen.
- **Russland:** Masten und Poller nach Region fehlen, weil keine gelesene Quelle sie mit Regionen belegt. Landschaften haben Sicherheit `medium`, nur Dagestan hat Fotos.
- Wo eine Pflanze auch noch wächst (`alsoIn`), ist grosszügig geschätzt, damit keine Antwort zu Unrecht als falsch gilt.
- Die Zeichnungen zum Car Meta sind nach den Beschreibungen der Quellen gemacht, nicht nach Bildern abgezeichnet. Landschaft, genaue Autoform, die Lage der Antennen und die Farben des Gepäcks sind frei gewählt. Nicht jede Aufnahme im Land zeigt das Merkmal.
- Die Texte zu den Strassenbildern stützen sich auf Community-Seiten. Für die Ukraine liefert Mapillary keine Bilder, darum fehlt dort das Strassenbild.

- **Fotos decken noch nicht alles ab.** Ohne Foto sind Schriften, viele Kennzeichen, Poller in Irland, Grossbritannien und in einem Teil der Länder ausserhalb Europas (zum Beispiel Südkorea, Israel, Südafrika, Uruguay, Malaysia), dazu Masten in Indonesien, Nigeria, Israel, Uruguay, Ecuador, Südafrika, Eswatini und Puerto Rico. Dort zeigt die App eine Zeichnung.
- **Poller und Masten ausserhalb Europas** stützen sich auf Community-Seiten (GeoMastr, Signlore, GeoCoach, Geometas, Metaspotter), Sicherheit `medium`. Weggelassen, weil nur eine Quelle sie nennt oder die Quellen sich widersprechen: Poller in Argentinien, Bolivien, Katar und Bhutan, bemalte Masten in Guatemala, Masten in Malaysia und in der Mongolei. Kommt eine Form auch anderswo vor, steht das Land in `alsoIn` und wird nie als falsche Antwort gezählt.
- In Ecuador zeigen die Fotos ein breites rotes Feld statt zwei Ringe, in Kasachstan ein schräges schwarzes Feld statt eines schwarzen Kopfs. Beide Texte sind angepasst.
- Das Aufnahmeland der neuen Fotos ist über die Koordinaten geprüft. Vier ältere Fotos lagen knapp jenseits der Grenze (Narwa, Ostjerusalem) und sind entfernt.
- Der Fotovergleich hat zwei Fehler gezeigt: Warnschilder in Nordmazedonien sind auf den Fotos weiss statt gelb, Stoppschilder im Irak zeigen nur «STOP». Beide Länder werden dafür nicht mehr abgefragt, gelten aber auch nicht als falsche Antwort.
- **Car Meta stützt sich nur auf Community-Quellen** (Geometas, GeoCoach, GeoSolver, GeoHints, Plonk It). Google fährt laufend neu, ein Land kann also mehrere Autos haben. Mehrdeutige Merkmale haben darum lange `alsoIn`-Listen. Weggelassen, weil nur eine Quelle sie nennt oder die Quellen sich widersprechen: Türkei und Paraguay (Pick-up-Farbe), Ruanda, Panama (Antenne), Kasachstan (Schraubenantenne), Serbien und Nordmazedonien (fehlende Antenne).
- Strassenmerkmale stützen sich meist auf eine Community-Quelle (Plonk It) und haben Sicherheit `medium`. Grunddaten und Schriften haben `high`.
- Vale (29.12.2026): Plonk It ist der Massstab dafür, welche Merkmale die App lehrt. Vale hat eine Zusammenfassung der Guides zu Südkorea, Neuseeland, Mexiko, Indonesien und der Türkei geschickt, laut eigener Angabe unvollständig. Daraus sind 51 Merkmale entstanden (`content/regions-guides.ts`), jedes auch bei geopinning.space, Geomastr, MetaGuessr oder Wikipedia nachgelesen. MetaGuessr ist teilweise wohl selbst von Plonk It abgeleitet, darum Sicherheit `medium`.
- **Weggelassen aus der Liste:** Flachs in Southland und Hausnummern in Hampyeong (ein einzelner Kreis), Kopfsteinpflaster und Ziegelhäuser in Mexiko (zu viele Bundesstaaten), körniger Asphalt (kaum zu zeichnen), eichelförmige Isolatoren (Quellen nennen nur «Küstenstaaten»), einzelne Strassen und Autos (nur ein Ort), «Taxi bei Jagasatru auf Bali» (Lage zweifelhaft).
- Offen: Für alle übrigen Länder fehlt der Abgleich mit Plonk It.
- Plonk It verbietet automatisches Auslesen in `robots.txt`. Künftig nur noch einzelne Seiten von Hand prüfen, keine Massenabfragen und keine Bilder.
- Seiten zu Rumänien, Mongolei, Belgien, Vietnam, Georgien, Kosovo, Bosnien, Ruanda, Paraguay und Libanon fehlten in der Community-Quelle. Diese Länder haben darum weniger Strassenmerkmale.
- 19 Gebiete haben nur Grunddaten. Liste am Ende der Ausgabe von `npm run content`.

- **Zeichnungen für Regionen** (0.10.0) sind nach den Beschreibungen der Quellen gemacht, nicht nach einem Foto. Nummern und Namen auf gezeichneten Mastschildern sind Beispiele, die genaue Form kann abweichen.
- **Fotosuche für 0.12.0:** rund 1140 Bilder aus 47 Gegenden angesehen, 33 für Regionen (davon 14 Schilder von US-Autobahnen) und 5 für Länder aufgenommen. Ohne brauchbares Foto blieben unter anderem Lavendel, Termitenhügel, Baumwolle, Kühltürme, Hórreos, Haselsträucher und Toraja-Häuser.

## Regionen in allen Ländern (0.17.0)

Vale (29.12.2026): In jedem Land sollen die Regionen so gelernt werden können wie bei den Profis. Bis 0.16.2 hatten 58 von 78 Ländern nur Lage und Städte. Jetzt hat jedes Land Merkmale.

- **Vorwahlen** (`content/regions-phone.ts`, 361 Stück): aus Wikipedia, mit den Ortsdaten von libphonenumber verglichen (`scripts/check-phones.py`, 1976 Orte). Die 5 übrigen Abweichungen sind gleichnamige Orte. Für kleine Länder ohne regionale Nummern gibt es keine.
- **Schilder, Sprachen, Masten, Strassennummern und Landschaften** (`content/regions-world.ts`): Quellen sind Wikipedia und geopinning.space (CC BY 4.0). Alle 306 Links zu Wikipedia sind aufgerufen, vier tote sind ersetzt. Die Windräder in Lettland sind gestrichen, weil keine Quelle sie Kurzeme zuordnet. Landschaften haben Sicherheit `medium`: Die Gegend ist belegt, die Grenze zu den Nachbarn (`alsoIn`) ist grosszügig geschätzt.
- **Taiwan:** Die Buchstaben an den Strommasten sind nach dem Raster von Taipower den Kreisen zugerechnet. **Panama:** Die Plaketten an den Masten nennt nur eine Quelle.
- **Bangladesch:** Neuere Festnetznummern sind anders aufgebaut, das steht beim Merkmal.
- **Fotos:** 86 neue von Mapillary aus rund 1500 angesehenen Bildern, jedes einzeln geprüft und über die Koordinaten der Region zugeordnet. Eingeblendete Koordinaten und Ortsnamen sind abgeschnitten. Für die Ukraine und die Mongolei liefert Mapillary nichts, dort bleiben Zeichnungen.
- 125 neue Zeichnungen (`content/draw-world.ts`) nach den Beschreibungen, nicht nach einem Foto.

## Prüfliste Richtigkeit

Vale (29.12.2026): Die App laufend auf Richtigkeit prüfen und immer wieder Fotos ergänzen. Es läuft dafür ein täglicher Durchgang.

**29.12.2026, erster Durchgang:** alle Länder-Merkmale (449) und die Regionen-Merkmale (Vorwahlen, Autobahnen, Strassennummern, Schriften, Landschaften, Masten, Objekte) einmal durchgelesen. Das war eine Durchsicht mit eigenem Wissen, kein Abgleich jedes Eintrags mit einer zweiten Quelle.

- Berichtigt: Strassenschilder im Umriss des Staates (North Carolina, Washington und Nebraska gehören nicht dazu), Street View in Paraguay (seit 23.11.2025 im ganzen Land, nicht nur an wenigen Orten), die Vulkane Popocatépetl und Iztaccíhuatl (beide können Schnee tragen), zu strenge Aussagen «nur in …» bei Pollern, Kurvenpfeilen, «PARE», den Kanaren und der Mojave-Wüste.
- Mit zweiter Quelle geprüft: Städte und Umrisse (Natural Earth gegen GeoNames), Schilder der US-Bundesstaaten im Umriss und im Kreis (brilliantmaps.com), Paraguay (La Nación).

**Noch mit zweiter Quelle zu prüfen, in dieser Reihenfolge:**

1. Masten, Poller und Kennzeichen der Regionen (Sicherheit `medium`)
2. Landschaften der Regionen: Asien, Amerika, Europa, Ozeanien und Afrika
3. Poller, Masten, Pfeile und Linien der Länder
4. Car Meta
5. Namen auf Schildern (`content/region-signs.ts`)

## Phasen

Wie in Kapitel 12. Phase 1 wird in dieser Reihenfolge gebaut: Gerüst und Prüfskript, Karte, 10 Länder, Fragetypen 1 bis 3, Beherrschung und Highscore, Speicherung, signiertes APK.

## Geprüfte Vorgaben

- **Entwickler-Verifizierung:** Seit 30.09.2026 in Brasilien, Indonesien, Singapur und Thailand, 2027 weltweit. Nicht registrierte Apps bleiben über ADB oder den «Advanced Flow» installierbar. Für Hobby-Entwickler gibt es ein kostenloses Konto mit begrenzter Verteilung. ([Android Developers](https://developer.android.com/blog/posts/android-developer-verification-rolling-out-to-all-developers-on-play-console-and-android-developer-console))
- Laut [BitCritiq](https://bitcritiq.com/android-sideloading-developer-verification/) (Zweitquelle) startet die weltweite Einführung im Januar 2027. Der Advanced Flow verlangt einmalig 24 Stunden Wartezeit. Ein Termin für die Schweiz ist nicht bekannt.
- **Capacitor 9:** Node 24 oder neuer, compileSdk und targetSdk 37 ([Doku](https://capacitorjs.com/docs/updating/9-0))
- **Bauumgebung:** Kein lokaler Android-Emulator möglich. Das APK entsteht in der GitHub Action, dort soll auch der Emulator-Test laufen.

## Nächste Schritte

1. Vale testet Version 0.18.0.
2. Fotos statt Zeichnungen für die restlichen Regionen, vor allem Mastköpfe in Japan, Indien und Brasilien und US-Kennzeichen. Bei Wikimedia nur über Kategorien und mit etwa einer Anfrage pro Minute.
3. Mehr Merkmale für Länder mit wenigen: Lesotho (2), Guatemala, Dominikanische Republik, Dänemark, Nigeria und Ruanda (je 4).
4. Rest von Phase 2 und Phase 3 nach dem Master-Prompt.
