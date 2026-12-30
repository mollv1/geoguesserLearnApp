/** Alle Texte der Oberfläche. Für Englisch: Datei kopieren, übersetzen, in index.ts eintragen. */
export const de = {
  appName: "MetaMap",
  continents: { all: "Welt", europe: "Europa", asia: "Asien", africa: "Afrika", "north-america": "Nordamerika", "south-america": "Südamerika", oceania: "Ozeanien" },
  categories: {
    scene: "Strassenbild", sign: "Wegweiser und Schilder",
    bollard: "Poller", plate: "Kennzeichen", chevron: "Kurvenpfeile", "crossing-sign": "Fussgängerschild", "warning-sign": "Warnschild", "stop-sign": "Stoppschild",
    "road-line": "Strassenlinien", pole: "Strommasten", car: "Car Meta", taxi: "Taxis", script: "Schrift", "street-word": "Wort für Strasse",
    tld: "Internet-Endung", side: "Fahrseite", sun: "Sonnenstand",
  },
  home: {
    continue: "Weiter lernen", quiz: "Quiz", mistakes: (n: number) => (n === 1 ? "1 Fehler üben" : `${n} Fehler üben`), list: "Länderliste", settings: "Einstellungen", allCategories: "Alle Merkmale", categoryLabel: "Merkmal wählen",
    mapLabel: "Weltkarte. Tippe auf ein Land. Alle Länder findest du auch in der Länderliste.", summary: (a: number, b: number) => `${a} von ${b} Ländern begonnen`,
    legend: ["neu", "ab 0 %", "ab 20 %", "ab 40 %", "ab 60 %", "ab 80 %", "gemeistert"], zoomIn: "Vergrössern", zoomOut: "Verkleinern",
  },
  country: {
    learn: "Lernen", quiz: "Quiz", weakest: "Schwächstes Merkmal", confusion: "Oft verwechselt mit", none: "noch nichts", record: "Rekord", learned: (a: number, b: number) => `${a} von ${b} Merkmalen gelernt`,
    partial: "Street View gibt es hier nur an einzelnen Orten.", clues: "Merkmale", close: "Schliessen", points: "Punkte", where: "Lernen und Quiz startest du auf der Karte für die ganze Welt oder einen Kontinent.", tell: "So unterscheidest du sie", fading: "Schon länger nicht geübt. Eine kurze Runde frischt es auf.",
  },
  play: {
    carVaries: "Zeichnung mit erfundener Landschaft. Nicht jede Aufnahme im Land zeigt das Merkmal.",
    map: "Tippe das Land auf der Karte an", intro: "Neu", introNext: "Verstanden", next: "Weiter",
    right: "Richtig", wrong: "Falsch", itWas: (c: string) => `Falsch, richtig ist ${c}`, choices: (n: number) => `Zur Wahl: ${n} blaue Gebiete`, pickFirst: "Zuerst ein Land antippen", alsoIn: "Gilt auch für", memo: "Eselsbrücke", tell: "Unterschied",
    stop: "Runde beenden", progress: (a: number, b: number) => `Frage ${a} von ${b}`, toRecord: (n: number) => `Noch ${n} Punkte bis zum Rekord`, overRecord: "Neuer Rekord",
    image: "Bild zur Frage", photo: "Foto", examples: "Weitere Beispiele", shows: "Auf diesem Foto", typical: "Typisch im Land", zoom: "Bild vergrössern", zoomTitle: "Grosses Bild", zoomIn: "Näher heran", zoomOut: "Weiter weg", zoomClose: "Grosses Bild schliessen",
  },
  levels: {
    names: ["Auto", "Leicht", "Mittel", "Schwer", "Profi"],
    hint: ["Wird schwieriger, je besser du ein Merkmal kennst.", "Auf der Karte stehen nur 4 Gebiete zur Wahl. Bei Ländern sind es ähnliche, und eindeutige Merkmale kommen häufiger.", "Auf der Karte stehen bis zu 8 Gebiete zur Wahl. Bei Ländern kommen ähnliche zuerst.", "Auf der Karte stehen bis zu 16 Gebiete zur Wahl. Bei Ländern kommen schwierige Merkmale häufiger.", "Die ganze Karte steht zur Wahl. Bei Ländern kommen vor allem schwierige Merkmale."],
  },
  tabs: { home: "Länder", regions: "Regionen", label: "Bereich wählen" },
  regions: {
    title: "Regionen", intros: { clues: "Du kennst das Land schon? An diesen Merkmalen erkennst du, in welchem Teil du stehst.", places: "Du liest den Namen eines Bundesstaats, Kantons oder einer Provinz und tippst das Gebiet auf der Karte an.", cities: "Du liest den Namen einer Stadt und tippst an, in welcher Region sie liegt." },
    clueCount: { clues: (n: number, r: number) => `${n} Merkmale, ${r} Regionen`, places: (n: number) => `${n} Regionen`, cities: (n: number, r: number) => `${n} Städte, ${r} Regionen` }, search: "Land suchen", noCountry: "Kein Land mit diesem Namen.",
    pro: { title: "So gehen Profis vor", steps: [
      ["Schrift und Fahrseite:", "Sie schliessen in einer Sekunde die meisten Länder aus."], ["Poller, Masten und Linien:", "Sie stehen an fast jeder Strasse und verraten das Land am sichersten."], ["Pflanzen, Erde und Häuser:", "Damit findest du den Teil des Landes."],
      ["Plaketten und Mastköpfe:", "In Japan, Indien und Brasilien zeigen sie das Gebiet der Stromfirma."], ["Strassenschilder:", "Nummern und Schilderformen grenzen die Region ein."], ["Vorwahl:", "Fast eindeutig. In Brasilien und Russland lohnt es sich, sie auswendig zu lernen."]] },
    categories: { script: "Schrift und Sprache", pole: "Masten und Plaketten", landscape: "Landschaft und Pflanzen", object: "Häuser, Strasse und Fahrzeuge", road: "Strassennummer", phone: "Vorwahl", place: "Lage", city: "Stadt" },
    topics: { clues: "Merkmale", places: "Regionen", cities: "Städte" }, topicLabel: "Was lernen?", kindLabel: "Unterkategorie wählen", allKinds: "Alle", kinds: { phone: "Vorwahl", script: "Schrift", pole: "Masten", landscape: "Landschaft", object: "Häuser und Strasse", road: "Strassennummer" }, placesHint: "Du liest einen Namen auf einem Schild. Wo liegt diese Region?", placesLearned: (a: number, b: number) => `${a} von ${b} Regionen gelernt`,
    where: "Wo liegt diese Region?", placesList: "Alle Regionen",
    cityWhere: "In welcher Region liegt diese Stadt?", citiesHint: "Du liest eine Stadt auf einem Schild. In welcher Region liegt sie?", citiesLearned: (a: number, b: number) => `${a} von ${b} Städten gelernt`, citiesList: "Alle Städte, die grössten zuerst", noCity: "In dieser Region gibt es keine Stadt zum Lernen.",
    lies: (c: string, r: string) => `${c} liegt in der Region ${r}.`, sameName: "Gleichnamige Orte gibt es auch in",
    sign: "Auf Schildern", short: { code: "Kürzel", number: "Nummer", plate: "Kennzeichen beginnt mit" }, near: "Nachbarn",
    mapLabel: (c: string) => `Karte der Regionen von ${c}. Alle Merkmale stehen auch in der Liste darunter.`, tapHint: "Tippe auf eine Region oder auf ein Merkmal in der Liste.", inRegion: (r: string) => `In ${r}`, all: "Alle zeigen", none: "Zu dieser Region gibt es noch kein Merkmal.", sometimes: "kommt vor",
    tap: "Tippe eine Region an, zu der das passt", several: "Mehrere Regionen sind richtig. Eine genügt.", confirmPlace: "Dieses Gebiet bestätigen", pickFirst: "Zuerst eine Region antippen", confirm: (r: string) => `${r} bestätigen`,
    also: "Kommt auch vor in", holds: "Gilt für", more: (n: number) => `${n} weitere`, alsoRight: "Stimmt auch, typisch ist es aber für die dunkelgrünen Regionen.", back: "Zu den Regionen",
  },
  result: {
    title: "Runde fertig", correct: (a: number, b: number) => `${a} von ${b} richtig`, record: "Neuer Rekord!", again: "Nochmals", toMap: "Zur Karte", missed: "Das war falsch", tapped: (c: string) => `Du hast ${c} getippt.`, practice: (n: number) => (n === 1 ? "Diesen Fehler üben" : `Diese ${n} Fehler üben`), points: "Punkte",
    goal: (n: number, c: string, b: string) => `Noch etwa ${n} richtige Antworten, dann ist ${c} ${b}.`, bands: { orange: "orange", yellow: "gelb", lime: "hellgrün", green: "grün", gold: "gemeistert" },
    empty: "Zu dieser Auswahl gibt es keine Fragen.",
  },
  settings: {
    title: "Einstellungen", theme: "Darstellung", themes: { system: "Wie Handy", light: "Hell", dark: "Dunkel" }, level: "Schwierigkeit", sound: "Ton", vibration: "Vibration",
    percentages: "Prozentzahlen auf der Karte", percentagesHint: "Hilft, wenn Farben schwer zu unterscheiden sind.",
    partial: "Länder mit Teilabdeckung mischen", partialHint: "Betrifft «Weiter lernen» und Quiz über mehrere Länder.", updateCheck: "Nach neuer Version suchen", updateCheckHint: "Fragt beim Start GitHub. Installiert wird nichts automatisch.",
    data: "Spielstand", export: "Exportieren", import: "Importieren", imported: "Spielstand importiert.", reset: "Zurücksetzen", resetConfirm: "Wirklich alles löschen?", cancel: "Abbrechen",
    importFail: { "not-json": "Die Datei ist kein Spielstand. Wähle eine JSON-Datei, die du aus MetaMap exportiert hast.", "not-metamap": "Die Datei enthält keinen MetaMap-Spielstand.", "too-new": "Der Spielstand stammt aus einer neueren Version. Aktualisiere zuerst die App.", other: "Die Datei liess sich nicht lesen." },
    importReplace: "Der Import ersetzt deinen jetzigen Spielstand.", about: "Über die App", formula: "So wird Beherrschung berechnet", credits: "Bildnachweise und Quellen", version: "Version", back: "Zurück",
    saveFail: "Der Spielstand konnte nicht gespeichert werden. Exportiere ihn zur Sicherheit.",
  },
  webapp: {
    title: "Web-App", apple: "Auf den Home-Bildschirm: Tippe in Safari auf «Teilen» (Viereck mit Pfeil nach oben, in neueren Versionen im Menü mit den drei Punkten) und dann auf «Zum Home-Bildschirm». Mach das, bevor du lernst: Die App auf dem Home-Bildschirm hat einen eigenen Spielstand.",
    other: "Du kannst MetaMap im Menü des Browsers mit «Installieren» oder «Zum Startbildschirm» wie eine App ablegen.",
    hint: (mb: number) => `Ohne Netz spielen: Lade alle Bilder auf dein Gerät, etwa ${mb} MB. Am besten im WLAN.`, load: "Alle Bilder laden", progress: (a: number, b: number) => `${a} von ${b} Bildern geladen`,
    ready: "Alle Bilder sind auf dem Gerät. MetaMap läuft auch ohne Netz.", failed: "Das Laden wurde unterbrochen. Prüfe die Verbindung und tippe nochmals auf «Alle Bilder laden», es geht dort weiter.",
    install: "MetaMap als App: Leg es auf den Home-Bildschirm, bevor du lernst.", how: "So geht es", later: "Später",
  },
  update: { available: (v: string) => `Version ${v} ist da.`, open: "Ansehen", later: "Später" },
  formula: {
    intro: "Jedes Merkmal eines Landes hat einen Wert von 0 bis 100 %. Er besteht aus drei Teilen:",
    parts: ["50 % Trefferquote deiner letzten 8 Antworten. Neuere zählen mehr. Fehler ziehen etwas ab, damit Raten nichts bringt.", "25 % Erinnerung: Wie wahrscheinlich weisst du es jetzt noch? Das berechnet das Lernverfahren FSRS.", "25 % höchste Stufe, auf der du es richtig hattest."],
    evidence: "Der volle Wert ist erst nach 4 Antworten möglich. Eine einzelne richtige Antwort bringt also wenig.",
    country: "Der Wert eines Landes ist der Durchschnitt aller Merkmale. Merkmale, die du im Spiel oft siehst, zählen bis zu dreimal so viel. Ab 95 % zeigt die App 100 %, sofern jede Kategorie mindestens 85 % hat. Bei den Regionen und Städten muss dafür jede einzelne Frage mindestens 85 % haben.",
    confusion: "Verwechselst du zwei Länder, zählt der Fehler bei beiden.", fade: "Übst du ein Land lange nicht, sinkt die Erinnerung und das Land verblasst auf der Karte.",
  },
  credits: { drawings: "Alle Zeichnungen von Pollern, Schildern, Linien und Masten sind eigene Arbeiten für MetaMap.", map: "Karte: Natural Earth, gemeinfrei.", cities: "Städte: GeoNames (geonames.org), CC BY 4.0, über das Paket all-the-cities. Namen teilweise aus Natural Earth.", data: "Länderdaten: mledoze/countries, Open Database License.", fonts: "Schrift: Overpass, SIL Open Font License.", photos: "Fotos", photosNote: "Fotos sind verkleinert und teilweise zugeschnitten. Es gilt jeweils die genannte Lizenz. Viele Merkmale der Regionen stützen sich auf geopinning.space von nanja (CC BY 4.0), in eigenen Worten.", sources: "Quellen der Merkmale", disclaimer: "MetaMap ist ein privates Lernprojekt und steht in keiner Verbindung zu GeoGuessr oder Google." },
};
export type Texts = typeof de;
