/**
 * Länder, die sich zum Verwechseln ähnlich sehen, und woran geübte Spieler sie trennen.
 * Die App stellt sie bevorzugt gegeneinander und zeigt nach einem Fehler beide Zeilen.
 * Quellen: geotips.net und Plonk It (siehe content/pro.ts), Texte eigene.
 */
export type Lookalikes = { name: string; tell: Record<string, string> };

export const LOOKALIKES: Lookalikes[] = [
  { name: "Südasien", tell: {
    IN: "viele Schriften neben Englisch, weisse oder gelbe Kennzeichen, eckige Betonmasten",
    NP: "Devanagari mit nepalesischen Ziffern, rote Kennzeichen, Hügel und bunte schmale Häuser",
    BD: "nur Bengalisch, völlig flach, Wasser und Reisfelder am Strassenrand",
    LK: "Singhalesisch mit Kringeln, dazu Tamil und Englisch, sehr gepflegt",
    PK: "Urdu in arabischen Buchstaben, trocken, verzierte Lastwagen",
    BT: "bemalte Holzfenster, steile Waldberge, tibetisch wirkende Schrift" } },
  { name: "Festland-Südostasien", tell: {
    TH: "Linksverkehr, Schrift mit kleinen Kringeln, dicke Kabelbündel",
    LA: "Rechtsverkehr, rundere Schrift, gelbe Kennzeichen, wenig Verkehr",
    KH: "Rechtsverkehr, Schrift mit Häkchen obendrauf, flach, Häuser auf Stelzen",
    VN: "lateinische Buchstaben mit doppelten Akzenten, rot-weisse Schildpfosten" } },
  { name: "Inseln Südostasiens", tell: {
    ID: "Motorräder überall, rote Ziegeldächer, Mittellinie meist weiss",
    MY: "schwarze Kennzeichen mit zwei Blöcken, Palmöl, mehr Autos als Motorräder",
    PH: "Rechtsverkehr, Betonstrassen, Englisch, Motorräder mit Beiwagen",
    SG: "eine saubere Grossstadt, Englisch, Hochhäuser" } },
  { name: "Ostasien", tell: {
    JP: "Linksverkehr, einfache Kana zwischen den Zeichen, enge Strassen",
    KR: "Kreise in der Schrift, Wohntürme, gelbe Mittellinie",
    TW: "nur dichte Langzeichen, Roller, rote Randlinien, Rechtsverkehr" } },
  { name: "Chinesische Schrift", tell: {
    HK: "Chinesisch und Englisch, Linksverkehr, hohe schmale Häuser",
    MO: "Chinesisch und Portugiesisch, Linksverkehr, schwarze Kennzeichen",
    TW: "nur Chinesisch, Rechtsverkehr, Masten mit schwarz-gelben Streifen",
    CN: "vereinfachte Zeichen, blaue Kennzeichen, Rechtsverkehr" } },
  { name: "Südliches Afrika", tell: {
    ZA: "Mauern und Elektrozäune, dreifache weisse Mittellinie, abwechslungsreich",
    BW: "flach, sandig, Dornbüsche, Tiere neben der Strasse",
    LS: "baumloses Hochgebirge, runde Steinhütten",
    SZ: "grüne Hügel mit verstreuten Häusern",
    NA: "Wüste und Schotter, gelbe Kennzeichen vorne und hinten" } },
  { name: "Ostafrika", tell: {
    KE: "Schnorchel am Kameraauto, bunte Ladenfronten, gelbe Mittellinie",
    UG: "sehr rote Erde, Bananen, Kleinbusse mit blauen Karos",
    TZ: "Schilder auf Swahili, Dreiräder, trockener",
    RW: "Rechtsverkehr, steile Hügel, auffallend sauber" } },
  { name: "Westafrika", tell: {
    GH: "schwarzes Klebeband am Dachträger, Taxis mit orangen Kotflügeln",
    NG: "gelbe Dreiräder, Polizeiauto hinter der Kamera",
    SN: "Sand und Baobabs, Französisch, Pferdekarren" } },
  { name: "Baltikum", tell: {
    EE: "weisse Pfeile auf Rot, Doppelvokale, «tee» und «tänav»",
    LV: "Striche über Vokalen, «iela», Fussgängerschild mit fünf Streifen",
    LT: "ė und «gatvė», offene Felder, Fussgängerschild mit drei Streifen" } },
  { name: "Mitteleuropa", tell: {
    PL: "ł und ą, Poller mit rotem Band, grüne Wegweiser",
    CZ: "ř und ů, zwei orange Reflektoren, Alleen",
    SK: "ľ und ô, sonst wie Tschechien, bergiger",
    HU: "ő und ű, sehr flach, würfelförmige Häuser" } },
  { name: "Ehemaliges Jugoslawien", tell: {
    SI: "alpin und sehr gepflegt, kein ć, schwarze Pfostenköpfe",
    HR: "ć und đ, nur lateinisch, rote Pfeile auf Gelb",
    BA: "beide Schriften, Minarette, Gebirgstäler",
    RS: "beide Schriften, schwarze Pfeile auf Weiss, Norden flach",
    ME: "Karst und steile Berge, meist lateinisch" } },
  { name: "Südlicher Balkan", tell: {
    MK: "nur Kyrillisch mit ѓ und ќ, kein EU-Streifen",
    BG: "Kyrillisch mit vielen ъ und EU-Streifen am Kennzeichen",
    XK: "Albanisch, viele neue Backsteinhäuser, Hochebene",
    AL: "viel ë, bunte Neubauten, Berge und Küste",
    RS: "beide Schriften gemischt" } },
  { name: "Nordeuropa", tell: {
    SE: "weisse Linien, gelbe Warnschilder, dunkelrote Holzhäuser",
    NO: "gelbe Mittellinie, Berge und Tunnel",
    FI: "Doppelbuchstaben, gelbe Linie nur bei Überholverbot, flach",
    DK: "Backstein, Ackerland, Randlinie aus Quadraten",
    AX: "rötlicher Asphalt, schwedische Schilder" } },
  { name: "Baumloser Norden", tell: {
    IS: "gelbe Leitpfosten, Lava und Moos",
    FO: "steile Grashänge direkt am Meer, Schafe",
    GL: "bunte Häuser auf nacktem Fels, keine Landstrassen",
    SJ: "ein einziger Ort, Rohre über dem Boden, Tafelberge" } },
  { name: "Britische Inseln", tell: {
    GB: "weisse Randlinien, vorne weisses, hinten gelbes Kennzeichen",
    IE: "gelbe Randlinien, gelbe Rauten, Irisch auf Schildern",
    IM: "roter Streifen am Kennzeichen, Rennstrecke",
    JE: "Granithäuser, französische Strassennamen",
    MT: "honigfarbener Stein, trocken" } },
  { name: "Australien und Neuseeland", tell: {
    AU: "Eukalyptus, trocken, Tempo-Kreis auf weisser Tafel",
    NZ: "sattgrün, gelbe Linien bei Überholverbot, Tempo-Kreis ohne Tafel" } },
  { name: "Nordamerika", tell: {
    US: "«SPEED LIMIT» in Meilen",
    CA: "«MAXIMUM» in km/h, in Québec Französisch",
    PR: "Spanisch, «PARE» auf Schildern wie in den USA" } },
  { name: "Río de la Plata und Chile", tell: {
    AR: "schwarze ältere Kennzeichen, rote Pfeile auf Weiss, endlose Pampa",
    UY: "ganz weisse Kennzeichen, schwarze Pfeile auf Gelb",
    CL: "weisse Mittellinien, Berge im Osten",
    PY: "rote Erde, Guaraní neben Spanisch" } },
  { name: "Andenländer", tell: {
    BO: "rote Backsteinhäuser, Schildpfosten aus Holz, blaue Schrift am Kennzeichen",
    PE: "Wüstenküste, gemalte Wahlwerbung, Mototaxis",
    EC: "grün und vulkanisch, runde Poller mit Rot",
    CO: "gelbe Kennzeichen, Kreuz auf der Schildrückseite" } },
  { name: "Mittelamerika", tell: {
    GT: "bemalte Mastfüsse, Dachträger im Bild, Vulkane",
    MX: "achteckige Betonmasten, schwarze Wassertanks, trocken",
    CR: "rote Taxis, sehr grün",
    PA: "gelbe Taxis, vorne kein Kennzeichen" } },
  { name: "Karibik", tell: {
    DO: "bunte Holzhäuser, Motorräder, vorne kein Kennzeichen",
    PR: "amerikanische Schilder auf Spanisch",
    CW: "Kakteen, Niederländisch, weisse Mastfüsse",
    BM: "weisse Stufendächer, Linksverkehr" } },
  { name: "Kyrillisch im Norden und Osten", tell: {
    RU: "ы und э, ganz weisse Kennzeichen, Birken",
    UA: "і und ї, meist rotes Kameraauto, weiss gestrichene Baumstämme",
    BY: "ў, sehr sauber und leer" } },
  { name: "Zentralasien", tell: {
    KZ: "flache Steppe, қ und ұ",
    KG: "Berge, Pappeln, vier Stangen auf dem Autodach",
    MN: "keine Bäume, keine Zäune, Jurten",
    RU: "Birkenwälder, keine Sonderbuchstaben" } },
  { name: "Östliches Mittelmeer", tell: {
    TR: "ı, ğ und ş, Wohnblocks in Pastell, blaue Wegweiser",
    GR: "griechische Schrift, Rechtsverkehr, Schreine am Strassenrand",
    CY: "griechische Schrift, Linksverkehr" } },
  { name: "Levante", tell: {
    JO: "nur Arabisch und Englisch, Kalksteinhäuser, kahle Hügel",
    PS: "schwarze Wassertanks, Arabisch, dichte Hügelstädte",
    IL: "Hebräisch, gelbe Kennzeichen, moderne Strassen",
    LB: "grüne Berghänge am Meer, Französisch" } },
  { name: "Golfstaaten", tell: {
    AE: "Hochhäuser, Palmenreihen, breite Autobahnen",
    OM: "kahle Felsberge, gelbe Kennzeichen",
    QA: "völlig flach, weinroter Streifen am Kennzeichen" } },
  { name: "Südwesteuropa", tell: {
    ES: "Rollläden, trocken, acht Streifen am Fussgängerschild",
    PT: "ã und ç, Kacheln, Kopfsteinpflaster",
    AD: "enges Tal, grauer Stein, Katalanisch",
    IT: "«Via», Pinien, Leitpfosten mit schrägem Kopf",
    FR: "Fensterläden, D-Strassen auf Gelb, spitze Leitpfosten" } },
  { name: "Italien und Nachbarn", tell: {
    IT: "Kennzeichen mit zwei blauen Streifen",
    SM: "Kennzeichen mit blauer Schrift, ein einziger Berg",
    MC: "Hochhäuser am Hang, Französisch" } },
  { name: "Deutscher Sprachraum", tell: {
    DE: "gelbe Ortstafeln, Poller mit schrägem schwarzem Band",
    AT: "weisse Ortstafeln mit blauem Rand, schwarze Pfostenköpfe",
    CH: "gelbe Fussgängerstreifen, kurze Kennzeichen",
    LI: "schwarze Kennzeichen, sonst wie die Schweiz" } },
  { name: "Benelux", tell: {
    NL: "rote Radwege, gelbe Kennzeichen, alles flach",
    BE: "rote Schrift am Kennzeichen, Betonplatten, Kabel am Haus",
    LU: "gelbe Kennzeichen, aber hügelig und Französisch" } },
];

/**
 * Weitere Länder, die auf den ersten Blick passen könnten: gleiche Landschaft, Schrift oder Bauweise.
 * Sie füllen die Auswahl, wenn es zu wenige echte Doppelgänger gibt. Eigene Einteilung, keine Aussage über einzelne Merkmale.
 */
export const RELATED: string[] = [
  "FR BE LU NL DE AT CH LI MC", // Westeuropa
  "DE AT CZ SK PL HU SI HR", // Mitteleuropa
  "RO BG RS HU SK UA HR MK", // Südosten
  "EE LV LT PL BY RU UA FI", // Osten
  "SE NO FI DK AX EE IS", // Norden
  "ES PT IT FR GR HR MT CY AL ME SM MC AD GI", // Mittelmeer
  "IS FO GL SJ NO PM FK", // kahler Norden und Inseln
  "GB IE IM JE MT GI NZ", // britisch geprägt, Linksverkehr oder englische Schilder
  "TR GE GR CY BG AL IQ", // Türkei und Nachbarn
  "JO PS IL LB IQ EG TN TR OM AE QA", // Naher Osten und Nordafrika
  "RU UA BY KZ KG MN GE", // Kyrillisch oder frühere Sowjetunion
  "PK AF IQ KG IN OM", // trockenes Asien
  "TH LA KH VN MY ID PH SG BD LK", // Südostasien
  "CN HK MO TW JP KR", // Ostasien
  "JP KR TW TH SG", // dichte Städte in Asien
  "ZA BW LS SZ NA KE", // südliches Afrika
  "KE UG TZ RW MG GH NG", // tropisches Afrika
  "SN ML GH NG TN", // Westafrika und Sahel
  "MG RE KE TZ ST", // Inseln um Afrika
  "ST GH NG BR", // Portugiesisch und Golf von Guinea
  "BR PY UY AR CO BO PE", // Südamerika
  "CL PE BO AR EC CO", // Anden
  "MX GT CR PA CO EC DO", // Spanisch in den Tropen
  "BM CW DO PR MQ VI", // Karibik
  "MQ RE FR", // Frankreich in Übersee
  "US CA AU NZ PR BM", // Englisch und breite Strassen
  "GU MP AS VI PR US", // US-Gebiete
  "GU MP AS CX CC PN VU", // Pazifik und Indischer Ozean
  "CX CC AU ID MY", // australische Inseln
  "PN FK NZ AS VU", // abgelegene Inseln
];
