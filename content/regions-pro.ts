/**
 * Merkmale, mit denen Profis Regionen unterscheiden: Masten und ihre Plaketten, Pflanzen, Erde, Dächer, Strassenschilder.
 * Zusammengetragen aus geopinning.space (nanja, CC BY 4.0), Geometas und dem japanischen GeoGuessr-Wiki, in eigenen Worten.
 * IDs nie ändern, sie stehen im Spielstand.
 */
import { r, wp, type RegionCategory, type RegionClue } from "./region-clue";

const GP = (path: string) => `https://geopinning.space/en/rule/${path}/`;
type Row = [category: RegionCategory, id: string, title: string, text: string, regions: string, also: string, explanation: string, memo?: string];
const rows = (country: string, src: string[], list: Row[]): RegionClue[] => list.map(([c, id, title, text, regions, also, explanation, memo]) => r(country, c, id, title, regions, explanation, { text, also, memo, src }));

const TOHOKU = "02 03 04 05 06 07 15", TEPCO = "08 09 10 11 12 13 14 19 22", CHUBU = "20 21 22 23 24", HOKURIKU = "16 17 18", KANSAI = "25 26 27 28 29 30", CHUGOKU = "31 32 33 34 35", SHIKOKU = "36 37 38 39", KYUSHU = "40 41 42 43 44 45 46";
const JP_PLATE = ["https://wikiwiki.jp/geoguessr/%E9%9B%BB%E6%9F%B1/%E6%97%A5%E6%9C%AC", "https://geometas.com/metas/countries/japan/"];
const japan: RegionClue[] = [
  ...rows("JP", JP_PLATE, [
    ["pole", "plate-hokkaido", "Plakette: schmal, hochkant, viele Zahlen übereinander", "Hochkant, Zahlen gestapelt", "01", "", "Hokuden in Hokkaidō stapelt mehrere Zahlen auf einem schmalen, hochkanten Schild. Oben stehen kleine, darunter grössere Ziffern.", "Hokkaidō stapelt Zahlen wie Schnee."],
    ["pole", "plate-tohoku", "Plakette: breit, quer, silbergrau mit Schriftzeichen", "Quer, breit, silbergrau", TOHOKU, "16 17 18", "Tohoku-Strom gilt in den sechs Präfekturen im Norden von Honshū und in Niigata. Das Schild ist quer und höher als jenes in Hokuriku. Darauf stehen Schriftzeichen und Zahlen."],
    ["pole", "plate-hokuriku", "Plakette: schmal, quer, Katakana und vier Ziffern", "Quer, schmal, 4 Ziffern", HOKURIKU, TOHOKU, "Hokuriku-Strom gilt in Toyama, Ishikawa und im Norden von Fukui. Die erste Ziffer hilft weiter: 0 bis 3 Toyama, 4 bis 7 Ishikawa, 8 und 9 Fukui."],
    ["pole", "plate-tepco", "Plakette: graues Blech, wirkt wie von Hand geschrieben", "Grau, wie Handschrift", TEPCO, "", "Tepco versorgt Tokio, die ganze Kantō-Ebene, Yamanashi und den Osten von Shizuoka. Neben den grauen Schildern gibt es auch weisse, hochkante."],
    ["pole", "plate-chubu", "Plakette: hochkant, abgerundete Ecken, oft gelblich", "Runde Ecken, gelblich", CHUBU, "", "Chubu-Strom gilt in Aichi, Gifu, Mie, Nagano und im Westen von Shizuoka. Die runden Ecken sind das beste Zeichen, oben sitzt das Firmenzeichen.", "Chubu ist rund wie eine Kaugummipackung."],
    ["pole", "plate-kansai", "Plakette: hochkant, weiss, Ortsname von oben nach unten", "Hochkant, weiss, Ortsname", KANSAI, "18 24 08 09 10 11 12 13 14 19 22", "Kansai-Strom gilt rund um Osaka und Kyōto. Auf dem weissen Schild steht der Ortsname senkrecht. Tepco hat auch weisse, hochkante Schilder, prüfe darum zusätzlich den Mastkopf."],
    ["pole", "plate-chugoku", "Plakette: quer, grosse Katakana, darüber «Energia»", "Quer, «Energia» darüber", CHUGOKU, "", "Im Westen von Honshū heisst der Stromversorger Energia. Die Zeichen stehen rechtsbündig, oft klebt ein gelber Pfeil am Mast."],
    ["pole", "plate-shikoku", "Plakette: quer, Katakana linksbündig, Firmenzeichen oben", "Quer, linksbündig", SHIKOKU, CHUGOKU, "Shikoku sieht ähnlich aus wie Chūgoku, aber die Zeichen beginnen links und das Firmenzeichen sitzt oben."],
    ["pole", "plate-kyushu", "Plakette: hochkant, ein Katakana und eine Zahl", "カ 113", KYUSHU, "", "Kyushu-Strom schreibt nur ein einzelnes Katakana und darunter eine kurze Zahl.", "Kyūshū fasst sich kurz: ein Zeichen, eine Zahl."],
    ["pole", "plate-okinawa", "Plakette mit Linien wie auf Schreibpapier", "Mit Linien wie Schreibpapier", "47", "", "In Okinawa sind die Zeilen auf den Schildern unterstrichen. Oft hängen drei Schilder untereinander."],
  ]),
  ...rows("JP", [GP("asia/japan"), JP_PLATE[0]], [
    ["pole", "band-tohoku", "Warnband am Mast: grau mit weissen Streifen, kein Gelb", "Band grau-weiss, kein Gelb", TOHOKU, CHUGOKU + " " + KYUSHU + " 47", "Das Band unten am Mast ist in Tōhoku und Niigata grau mit senkrechten weissen Streifen. Anderswo ist es meist gelb-schwarz.", "Tōhoku trägt Schneeweiss statt Gelb."],
    ["pole", "arm-kansai", "Mastkopf: Arm mit stumpfem Knick", "Arm im 120°-Winkel", KANSAI, "18", "Ganz oben am Mast knickt der Arm für das Erdseil in einem stumpfen Winkel ab. Das macht nur Kansai-Strom."],
    ["pole", "arm-shikoku", "Mastkopf: Arm im rechten Winkel", "Arm im rechten Winkel", SHIKOKU, "", "Der Arm am Mastkopf steht im rechten Winkel. In Kansai ist der Winkel stumpfer."],
    ["pole", "arm-chubu", "Mastkopf: schmales A aus Metall", "Mastkopf wie ein A", CHUBU, "16 18 33", "Auf der Mastspitze sitzt ein Halter aus zwei Streben in der Form eines A. Ähnliche, dünnere Halter stehen auch in Hokuriku und Chūgoku.", "A wie Aichi."],
    ["pole", "arm-chugoku", "Mastkopf: vier dünne Stützen", "Vier dünne Stützen", CHUGOKU, "16 18", "Oben am Mast halten vier dünne Stäbe das Erdseil. Das ist typisch für Chūgoku-Strom, Ähnliches sieht man vereinzelt in Toyama und Fukui."],
    ["pole", "arm-hokuriku", "Mastkopf: Arm mit zwei Löchern", "Arm mit zwei Löchern", HOKURIKU, "", "Der Arm am Mastkopf hat zwei Öffnungen."],
    ["pole", "wires-hokkaido", "Kleine Klötzchen in gleichen Abständen an den Leitungen", "Klötzchen an der Leitung", "01", "02 05", "Die Teile verhindern, dass Leitungen im Schneesturm schwingen. Man sieht sie in Hokkaidō sehr oft."],
    ["pole", "guy-spiral", "Abspannseil mit dünner gelb-schwarzer Spirale", "Seil: dünne Spirale", "01 " + TOHOKU, HOKURIKU + " " + SHIKOKU + " 08 09 10 11 12 13 14 19 20 " + KANSAI, "Der Schutz am schrägen Halteseil ist gelb-schwarz gewickelt, wie eine gerade Stange. Er gehört vor allem zum Norden, steht aber auch auf Shikoku. In Kansai und Hokuriku gibt es eine ähnliche Form, die unten dicker ist."],
    ["pole", "guy-block", "Abspannseil mit gelb-schwarzen Blöcken", "Seil: gelbe und schwarze Blöcke", "20 21 22 23 24", "", "Breite Blöcke in Gelb und Schwarz am Halteseil gehören zum Gebiet von Chubu-Strom, also Aichi, Gifu, Mie, Nagano und Shizuoka."],
  ]),
  ...rows("JP", ["https://wikiwiki.jp/geoguessr/%E9%9B%BB%E6%9F%B1/%E6%97%A5%E6%9C%AC", GP("asia/japan")], [
    ["object", "roof-red", "Rotbraune, glänzende Dachziegel", "Rotbraune Ziegel", "32", "31 34 35 47", "Die Sekishū-Ziegel aus Shimane sind rotbraun und glänzen. Ganze Dörfer sind damit gedeckt.", "Shimane trägt rote Dächer."],
    ["object", "roof-black", "Glänzend schwarze Dachziegel", "Glänzend schwarze Ziegel", "16 17", "15 18 31 21", "In Toyama und Ishikawa glänzen die Ziegel tiefschwarz."],
    ["object", "roof-metal", "Bunte Blechdächer statt Ziegel", "Blechdächer", "01 02 03 05", "04 06 07 15 20", "Schwerer Schnee und Frost sind schlecht für Ziegel. Im Norden sind die Dächer aus Blech."],
    ["object", "oil-tank", "Öltank auf Beinen neben dem Haus", "Öltank neben dem Haus", "01 02 03 05", "04 06 07 15 20", "Zum Heizen im langen Winter steht ein kleiner Kerosintank vor der Hauswand."],
    ["object", "rail-yamaguchi", "Leitplanken in kräftigem Gelb", "Gelbe Leitplanken", "35", "", "Yamaguchi hat gelbe Leitplanken entlang der Präfekturstrassen. Die Farbe steht für die Zitrusfrucht Natsumikan.", "Yamaguchi leuchtet gelb wie eine Mandarine."],
    ["landscape", "tea", "Teebüsche in runden, geraden Reihen", "Teefelder", "22 46", "24 26 29 40 11 45 43", "Shizuoka und Kagoshima ernten den meisten Tee. Über den Feldern stehen kleine Ventilatoren gegen Frost."],
    ["landscape", "apple", "Apfelplantagen", "Apfelbäume", "02 20", "03 05 06 07 01 10", "Fast alle japanischen Äpfel kommen aus Aomori und Nagano."],
    ["landscape", "citrus", "Mandarinenbäume an steilen Hängen", "Mandarinen am Hang", "30 38 22 43", "42 41 44 35 34 24 46 37 36", "Wakayama, Ehime, Shizuoka und Kumamoto bauen die Früchte an Hängen über dem Meer an."],
    ["landscape", "cane", "Zuckerrohr", "Zuckerrohr", "47", "46", "Zuckerrohr wächst in Japan nur auf den Inseln im Süden."],
  ]),
];

const india = [
  ...rows("IN", ["https://geotips.net/asia/"], [
    ["pole", "trapeze-ct", "Zusätzliche Stange oben bildet ein Trapez", "Trapez an der Mastspitze", "CT", "MP OR JH MH ML TR GJ AP", "In Chhattisgarh bildet eine zusätzliche Stange nahe der Spitze ein Trapez. In Madhya Pradesh ist es ein Dreieck."],
    ["pole", "mesh-sk", "Mast aus Metallgitter", "Mast aus Metallgitter", "SK", "WB AS AR HP UT ML NL MN MZ TR JK LA", "In Sikkim sind Masten in Gitterbauweise häufig."],
  ]),
  ...rows("IN", [GP("asia/india"), "https://geo-guide.vercel.app/countries/IND"], [
    ["pole", "square-hole", "Betonmast mit einem eckigen Loch weit oben", "Eckiges Loch oben im Mast", "PB", "HR CH HP", "In Punjab haben viele Masten kurz unter der Spitze ein einzelnes viereckiges Loch."],
    ["pole", "yellow-sticker", "Gelbes, rechteckiges Schild am Mast", "Gelbes Rechteck am Mast", "UP", "UT BR DL KL", "In Uttar Pradesh kleben an vielen Masten gelbe Rechtecke."],
    ["pole", "peak-mp", "Mastspitze wie ein Berg mit kleinem Dreieck", "Mastspitze wie ein Berg", "MP", "CT", "In Madhya Pradesh laufen die Arme oben schräg zusammen, darunter hängt ein Dreieck."],
    ["pole", "goa", "Mast mit zwei Querarmen übereinander", "Zwei Querarme übereinander", "GA", "KA MH KL", "In Goa sieht der Mast von vorne aus wie ein Antennenmast mit zwei waagrechten Balken. Er gilt als verlässliches Zeichen."],
    ["landscape", "tea", "Teeplantagen", "Teeplantagen", "AS KL TN WB", "TR HP KA AR ML NL SK UT", "Tee wächst in Assam, bei Darjeeling in Westbengalen, in Kerala und in den Nilgiri-Bergen in Tamil Nadu."],
    ["landscape", "bamboo-houses", "Häuser auf Stelzen und Bambuszäune", "Bambus und Stelzen", "AS", "AR NL MN MZ TR ML", "Im feuchten Nordosten schützen Stelzen vor Hochwasser. Zäune sind oft aus Bambus geflochten."],
    ["landscape", "palmyra", "Palmyrapalmen: kahler Stamm, runder Kopf", "Palmen mit rundem Kopf", "TN AP TG", "KA KL OR WB BR PY GJ MH JH", "Die Palmyrapalme steht einzeln in trockenen Feldern. Tamil Nadu hat sie zum Staatsbaum gemacht.", "Runder Kopf auf langem Hals: Süden."],
    ["landscape", "coconut-coast", "Kokospalmen und rote Erde", "Kokospalmen, rote Erde", "KL GA", "KA MH TN PY LD AN AP OR", "Die Westküste ist feucht und grün, die Erde rot vom Laterit."],
    ["object", "auto-green", "Rikschas in Grün mit gelbem Dach", "Rikscha grün-gelb", "DL GJ", "HR UP UT PB CH KA RJ MP TG AP WB", "In Delhi und Gujarat fahren viele Rikschas mit Erdgas und sind grün mit gelbem Dach."],
    ["object", "auto-black", "Rikschas in Schwarz mit gelbem Dach", "Rikscha schwarz-gelb", "MH", "KL GA KA TN TG", "Um Mumbai sind Rikschas und Taxis schwarz mit gelbem Dach."],
  ]),
];

const brazil = rows("BR", [GP("cs_america/brazil"), "https://docs.google.com/presentation/d/1EJntQ9r_2PI45N5EgLVqM9FchFJuy74mR6S6TZbijT0/htmlpresent"], [
  ["pole", "plate-ma", "Kleine gelbliche Plakette, eingelassen im Betonmast", "Gelbe Plakette im Beton", "MA", "PA PI", "In Maranhão ist das gelbe Schild direkt in den Beton gesetzt."],
  ["pole", "plate-rn", "Gelbe Plakette, mit Kabelbinder befestigt", "Gelbe Plakette mit Kabelbinder", "RN", "PE", "In Rio Grande do Norte hängt das gelbe Schild an einem dünnen Band um den Mast. In Pernambuco gibt es das auch, dort hängt es meist viel höher."],
  ["pole", "top-ce", "Mastkopf nur auf einer Seite", "Schiefer Mastkopf", "CE", "RO", "In Ceará sitzen die Isolatoren am Mastkopf nicht symmetrisch. Selten gibt es das auch in Rondônia, dort aus Metall."],
  ["pole", "paint-go", "Gelb gemalter Fleck mit schwarzer Nummer", "Gelb gemalt, schwarze Nummer", "GO BA", "DF TO PE", "In Goiás und Bahia ist die Nummer auf gelbe Farbe gemalt, ähnlich in Pernambuco. In Bahia steht zuerst ein Buchstabe, in Goiás zuerst eine Zahl."],
  ["pole", "wrap-ms", "Schild, das um den Mast gewickelt ist", "Schild um den Mast gewickelt", "MS", "", "In Mato Grosso do Sul biegt sich das Schild um den runden Mast."],
  ["landscape", "terraroxa", "Kräftig rote Erde, auch auf der Strasse", "Kräftig rote Erde", "PR SP", "SC RS MS GO MG MT DF TO RO PA BA ES", "Die Terra Roxa aus vulkanischem Gestein färbt im Westen von Paraná und in São Paulo sogar den Asphalt."],
  ["landscape", "babassu", "Wälder aus Babassu-Palmen", "Babassu-Palmen", "MA PI TO", "PA CE MT GO", "Grosse Palmen mit steil aufragenden Wedeln, sehr häufig in Maranhão."],
  ["landscape", "soy", "Riesige, flache Sojafelder", "Soja bis zum Horizont", "MT", "GO MS PR RS BA TO MA PI DF MG RO SP SC", "Mato Grosso ist der grösste Sojaproduzent. Die Felder reichen bis zum Horizont."],
  ["landscape", "cane", "Zuckerrohr, so weit man sieht", "Zuckerrohr", "SP AL", "GO MG PE PB PR MS RN SE BA MT ES RJ", "São Paulo erntet am meisten. Im Nordosten ist vor allem Alagoas dafür bekannt."],
  ["landscape", "coffee", "Kaffeesträucher an Hügeln", "Kaffeesträucher", "MG ES", "SP BA RO PR GO RJ", "Dunkelgrüne Sträucher in Reihen auf runden Hügeln: Minas Gerais oder Espírito Santo."],
]);

const US = [GP("n_america/usa"), wp("Vehicle_registration_plates_of_the_United_States")];
const usa = [
  ...rows("US", [GP("n_america/usa"), wp("State_highway")], [
    ["road", "shield-circle", "Strassennummer im weissen Kreis", "Nummer im Kreis", "DE IA KY MS NJ", "VA RI", "Die meisten Staaten haben ein eigenes Schild für ihre Strassen. Ein schlichter Kreis bleibt nur in wenigen."],
    ["road", "shield-ca", "Grünes Schild wie ein Spaten", "Grüner Spaten", "CA", "", "Kalifornien zeigt weisse Nummern auf einem grünen Spaten. Er erinnert an die Goldgräber."],
    ["road", "shield-ks", "Nummer in einer Sonnenblume", "Sonnenblume", "KS", "", "Kansas ist der Sunflower State.", "Kansas blüht."],
    ["road", "shield-ut", "Nummer in einem Bienenkorb", "Bienenkorb", "UT", "", "Der Bienenkorb ist das Wappenzeichen von Utah."],
    ["road", "shield-pa", "Nummer in einem Schlussstein", "Schlussstein", "PA", "", "Pennsylvania nennt sich Keystone State, das Schild zeigt einen Schlussstein."],
    ["road", "shield-outline", "Nummer im Umriss des Staates", "Umriss des Staates", "TX GA FL AL AR AZ LA MO OK OH ID", "SD NV TN ND MN", "Viele Staaten setzen die Nummer in ihren eigenen Umriss. Erkennst du die Form, hast du den Staat. In Texas gilt das für die kleinen Landstrassen (FM und RM)."],
    ["road", "letters-mo", "Strassen mit Buchstaben statt Nummern", "Strasse «BB»", "MO", "WI", "Kleine Strassen heissen in Missouri A, K oder BB. In Wisconsin tragen Landkreisstrassen auch Buchstaben."],
  ]),
  ...rows("US", US, [
    ["object", "plate-yellow", "Gelbe Kennzeichen", "Kennzeichen gelb", "NM AK NY", "NJ PA", "New Mexico und Alaska haben gelbe Schilder, New York oft gelbe oder weisse. Die Farbe ist auch unscharf gut zu sehen."],
    ["object", "plate-green", "Dunkelgrüne Kennzeichen", "Kennzeichen dunkelgrün", "VT", "CO", "Vermont hat ganz grüne Schilder. In Colorado sind es weisse Berge auf Grün.", "Vermont heisst grüner Berg."],
  ]),
  ...rows("US", [GP("n_america/usa"), "https://geotips.net/north-america/"], [
    ["landscape", "joshua", "Joshua-Bäume in der Wüste", "Joshua-Bäume", "CA NV", "AZ UT", "Stachelige Bäume mit krummen Armen. Sie wachsen fast nur in der Mojave-Wüste."],
    ["landscape", "redrock", "Rote Felswände und Tafelberge", "Rote Felsen", "UT AZ", "CO NM NV WY TX OK", "Das Colorado-Plateau hat rote Felsen, die waagrecht geschichtet sind."],
    ["landscape", "plains", "Völlig flach, trocken, fast kein Baum", "Flach und baumlos", "KS NE ND SD", "OK TX CO MT WY MN IA NM", "Die Great Plains: Weizen, Getreidesilos und gerade Schotterstrassen."],
    ["landscape", "sagebrush", "Graugrüne, kniehohe Büsche", "Graugrüner Beifuss", "NV WY ID", "UT OR CO MT WA CA NM AZ", "Der Wüstenbeifuss bedeckt die trockenen Hochebenen zwischen den Rocky Mountains und den Kaskaden."],
    ["landscape", "kudzu", "Ranken, die ganze Bäume überwachsen", "Überwucherte Bäume", "GA AL MS TN SC NC", "KY VA FL AR LA WV TX MD MO IL OH PA IN", "Die eingeschleppte Kudzu-Ranke legt sich im Südosten wie ein Tuch über Bäume und Masten."],
    ["landscape", "cotton", "Baumwollfelder", "Baumwolle", "TX MS GA", "AR AL LA TN NC SC MO OK AZ CA FL VA KS NM", "Weisse Flocken auf niedrigen Sträuchern: der Süden, am meisten in Texas."],
  ]),
];

const canada = rows("CA", [GP("n_america/canada")], [
  ["landscape", "pei", "Rostrote Erde neben grünen Feldern", "Rostrote Erde", "PE", "NS NB", "Prince Edward Island ist bekannt für rote Erde, Kartoffeln und Küste.", "Die rote Kartoffelinsel."],
  ["landscape", "canola", "Leuchtend gelbe Rapsfelder", "Gelber Raps", "SK AB MB", "ON BC QC PE", "Im Juli blühen die Prärieprovinzen gelb."],
  ["object", "pumpjack", "Nickende Ölpumpen auf den Feldern", "Ölpumpen", "AB SK", "BC MB ON", "Ölpumpen mitten im Feld sprechen für Alberta oder Saskatchewan."],
  ["pole", "bollard-qc", "Dünner weisser Pfosten, oben dunkelrot", "Pfosten oben dunkelrot", "QC", "", "In Québec stehen schmale Leitpfosten mit dunkelrotem Kopf, meist an Leitplanken."],
]);

const australia = rows("AU", [GP("oceania/australia")], [
  ["pole", "wrap-tas", "Glatter Streifen um den Holzmast, olivgrün oder silbern", "Glattes Band am Mast", "TAS", "", "In Tasmanien ist um viele Holzmasten ein glatter Streifen gewickelt, olivgrün oder silbern. Er hält Possums vom Klettern ab."],
  ["pole", "paint-qld", "Schwarz gemalte Nummer oder runde blaue Marke am Holzmast", "Schwarze Nummer, blauer Punkt", "QLD", "", "In Queensland sind die Nummern auf den Mast gemalt, dazu kommen kleine runde blaue Marken."],
  ["landscape", "boab", "Bäume mit dickem Flaschenbauch", "Flaschenbäume", "WA NT", "QLD", "Der Boab wächst nur in der Kimberley-Region und gleich daneben im Northern Territory."],
  ["landscape", "termite", "Hohe Termitenhügel am Strassenrand", "Termitenhügel", "NT", "WA QLD", "Im tropischen Norden stehen Termitenhügel wie kleine Türme."],
  ["landscape", "nullarbor", "Schnurgerade Strasse, niedrige Büsche, kein einziger Baum", "Endlos gerade, kein Baum", "SA WA", "NSW", "Die Nullarbor-Ebene liegt an der Grenze von South Australia und Western Australia.", "Nullarbor: null Bäume."],
]);

const nz = rows("NZ", [GP("oceania/new-zealand")], [
  ["landscape", "hedges", "Hohe, gerade geschnittene Hecken als Windschutz", "Hohe Windschutzhecken", "CAN", "STL OTA WKO BOP TKI", "In der flachen Ebene von Canterbury schützen lange Hecken die Felder vor dem Wind."],
  ["landscape", "tussock", "Trockene, goldbraune Hügel fast ohne Bäume", "Goldbraune Hügel", "OTA", "CAN MBH STL HKB WGN GIS", "Zentral-Otago ist die trockenste Gegend des Landes. Goldgelbe Hügel gibt es auch in Hawke’s Bay auf der Nordinsel."],
  ["landscape", "kiwi", "Kiwi-Plantagen hinter hohen Hecken", "Kiwi-Plantagen", "BOP", "NTL AUK WKO GIS TAS NSN HKB", "Rund um Te Puke in der Bay of Plenty wachsen die meisten Kiwis."],
]);

const indonesia = rows("ID", [GP("asia/indonesia")], [
  ["pole", "strut", "Mast mit langen, schrägen Stützen unter dem Querarm", "Lange schräge Stützen", "NB NT", "", "Auf den Kleinen Sundainseln stützen ein oder zwei lange Streben den Querarm."],
  ["landscape", "oilpalm", "Ölpalmen in endlosen Reihen", "Ölpalmen", "RI JA SU KT", "AC SB SS BE LA KB KI KS BB BT SR SN KR PB PA SG ST", "Die grossen Plantagen liegen auf Sumatra und in Kalimantan."],
  ["landscape", "toraja", "Häuser mit Dächern wie ein Schiff", "Dach wie ein Schiff", "SN", "SR", "Die Toraja in Südsulawesi bauen Häuser, deren Dach vorne und hinten hochsteigt."],
  ["landscape", "savanna", "Trockene, gelbe Grashügel", "Trockene Grashügel", "NT", "NB JI SN BA", "Im Südosten regnet es wenig. Auf Sumba und Flores sind die Hügel in der Trockenzeit gelb."],
]);

const malaysia = rows("MY", [GP("asia/malaysia")], [
  ["landscape", "paddy", "Weite, flache Reisfelder", "Flache Reisfelder", "02 09 07", "03 08 10 11 12 13", "Der Nordwesten mit Kedah, Perlis und Penang gilt als Reisschüssel."],
  ["landscape", "tea", "Teeplantagen im kühlen Bergland", "Tee in den Bergen", "06", "12", "Die Cameron Highlands liegen in Pahang."],
  ["landscape", "oilpalm", "Ölpalmen links und rechts", "Ölpalmen", "01 12 13", "02 03 04 05 06 08 10 11 07", "Am häufigsten sind sie in Johor, Sabah und Sarawak."],
]);

const thailand = rows("TH", [GP("asia/thai")], [
  ["landscape", "karst", "Steile, bewachsene Kalkfelsen", "Kalkfelsen", "81 82", "84 92 93 91 80 77 71 70 90 76 86 85 95 83 50 57 58 42 67 18 60", "Die bekanntesten Felsen stehen bei Krabi und Phangnga im Süden."],
  ["landscape", "oilpalm", "Ölpalmen und Gummibäume", "Ölpalmen, Gummibäume", "81 84 86", "80 82 83 85 90 91 92 93 94 95 96 77 20 21 22 23 24 27 38 43 13", "Beides wächst vor allem auf der feuchten Halbinsel im Süden."],
  ["landscape", "cassava", "Maniok auf hellem, sandigem Boden", "Maniokfelder", "30", "36 27 46 20 21 24 25 40 41 42 31 33 34 45 47 49 62 60 61 71 70 72 16 67 39 37 35 48 43 38 63 65 32 44 19", "Nakhon Ratchasima auf der Isan-Hochebene pflanzt am meisten Maniok."],
]);

const turkey = rows("TR", [GP("middle_east/turkey")], [
  ["landscape", "tea", "Teebüsche an steilen, grünen Hängen", "Tee am Steilhang", "53", "61 08 28", "Fast der ganze türkische Tee wächst um Rize an der östlichen Schwarzmeerküste."],
  ["landscape", "hazelnut", "Haselsträucher an grünen Hängen", "Haselnüsse", "52 28", "61 55 54 81 67 53 08 41 37 57 74", "Ordu und Giresun sind das Zentrum der Haselnüsse."],
  ["landscape", "greenhouse", "Gewächshäuser zwischen Bergen und Meer", "Gewächshäuser am Meer", "07 33", "01 48 31 09 35", "An der Mittelmeerküste stehen Folien- und Glashäuser dicht an dicht, vor allem um Antalya und Mersin."],
  ["landscape", "olive", "Olivenhaine auf Hügeln", "Olivenhaine", "09 35 45", "10 48 16 17 31 27 79 07 33 20 77 59 01 46 63 80 41", "Die Ägäisküste ist Olivenland."],
  ["landscape", "cappadocia", "Spitze Felstürme aus hellem Tuff", "Felskegel aus Tuff", "50", "38 68 51 03", "Die Feenkamine stehen in Kappadokien, rund um Nevşehir."],
  ["landscape", "east", "Weites, baumloses Hochland", "Baumloses Hochland", "36 25 75 04", "65 69 76 58 24 49 13 38 66 12 29 30 42 06 68", "Im Osten liegt das Land hoch, die Winter sind lang und Bäume selten."],
  ["landscape", "apricot", "Aprikosenbäume", "Aprikosenbäume", "44", "46 23 33 76 38 02 31", "Malatya ist die Stadt der getrockneten Aprikosen."],
]);

const russia = rows("RU", [GP("asia/russia")], [
  ["object", "rhd", "Viele Autos mit dem Lenkrad rechts", "Lenkrad rechts", "PRI SAK KAM", "KHA AMU YEV MAG SA ZAB IRK BU KYA CHU", "Im Fernen Osten fahren viele Gebrauchtwagen aus Japan.", "Je näher an Japan, desto mehr Lenkräder rechts."],
  ["landscape", "blacksoil", "Tiefschwarze Äcker", "Schwarze Äcker", "VOR KRS BEL TAM LIP KDA", "ORL ROS STA PNZ SAR SAM ULY AD TUL RYA BRY MO TA BA ORE CHE OMS NVS ALT KGN VGG KC KB", "Der Schwarzerdegürtel liegt südlich von Moskau bis zum Kaukasus."],
  ["landscape", "volcano", "Vulkane über Plattenbauten und Schnee", "Vulkane im Schnee", "KAM", "SAK", "Auf Kamtschatka sieht man fast überall einen Vulkan."],
]);

const mexico = rows("MX", [GP("n_america/mexico")], [
  ["landscape", "agave", "Blaue Agaven in Reihen", "Blaue Agaven", "JAL", "GUA MIC NAY TAM OAX ZAC", "Aus der blauen Agave entsteht Tequila, der Ort liegt in Jalisco."],
  ["landscape", "avocado", "Avocadohaine an Hügeln", "Avocadohaine", "MIC", "JAL MEX NAY MOR GRO PUE", "Michoacán liefert den grössten Teil der Avocados."],
  ["landscape", "wetgreen", "Feucht, sattgrün, Bananen und Rinder", "Feucht und sattgrün", "TAB VER", "CHP CAM OAX NAY COL GRO JAL ROO PUE HID SLP TAM", "Die flache Golfküste ist heiss und nass."],
]);

const argentina = rows("AR", [GP("cs_america/argentina")], [
  ["landscape", "cane", "Zuckerrohr am Fuss grüner Berge", "Zuckerrohr", "T", "Y A N S", "Tucumán ist klein, aber das Zentrum für Zucker und Zitronen."],
  ["landscape", "araucaria", "Araukarien vor den Anden", "Araukarien", "Q", "N", "Die Anden-Araukarie wächst in Neuquén. In Misiones steht eine verwandte Art auf roter Erde."],
]);

const chile = rows("CL", [GP("cs_america/chile")], [
  ["landscape", "steppe", "Windige Grassteppe mit Zäunen", "Windige Grassteppe", "MA", "AI", "Ganz im Süden gibt es Schafe, Wind und kaum Bäume."],
  ["landscape", "pine", "Dichte Kiefern- und Eukalyptusplantagen", "Kiefernplantagen", "BI", "AR ML NB LR LI VS LL", "Um Concepción wächst Holz für Zellstoff in geraden Reihen."],
  ["landscape", "quisco", "Säulenkakteen an trockenen Hügeln", "Säulenkakteen", "CO", "VS RM LI ML AT AP TA AN", "Der Kaktus Quisco steht an sonnigen Hängen im Norden der Landesmitte."],
]);

const southAfrica = rows("ZA", [GP("africa/south-africa")], [
  ["landscape", "minedumps", "Helle, flache Abraumhügel neben der Stadt", "Abraumhügel der Minen", "GT", "FS NW MP", "Um Johannesburg liegen die gelblichen Halden der Goldminen."],
  ["landscape", "maize", "Flache Maisfelder und trockenes Gras", "Flache Maisfelder", "FS", "NW MP GT NL NC LP EC", "Der Freistaat ist die Kornkammer auf der Hochebene."],
  ["object", "cooling", "Kohlekraftwerke mit vielen Kühltürmen", "Kohlekraftwerke", "MP", "FS LP GT", "Die meisten Kohlekraftwerke stehen in Mpumalanga."],
]);

const EU = (c: string) => [GP(`europe/${c}`)];
const france = rows("FR", EU("france"), [
  ["landscape", "landes", "Gerade Kiefernwälder auf Sand", "Kiefernwald auf Sand", "40 33", "47 17", "Der grösste gepflanzte Wald Westeuropas liegt südlich von Bordeaux."],
  ["object", "brick", "Reihenhäuser aus rotem Backstein", "Rote Backsteinhäuser", "59 62 80", "02 08 60 76 27 31 81 82", "Im Norden sieht es aus wie in Belgien. Auch um Toulouse gibt es Backstein, dort aber mit flachen Ziegeldächern."],
  ["landscape", "lavender", "Lavendel in violetten Reihen", "Lavendelfelder", "04 26 84", "05 07 83 06 30 48 46 13 11", "Lavendel wächst auf den trockenen Hochebenen der Provence."],
  ["landscape", "beauce", "Riesige, flache Getreidefelder", "Riesige Getreidefelder", "28 45 77 51 10", "02 60 80 41 91 78 95 59 62 08 27 89 36 18 55 52 76", "Das Pariser Becken ist offen und fast ohne Hecken."],
]);
const spain = rows("ES", EU("spain"), [
  ["landscape", "dehesa", "Steineichen verstreut auf Weideland", "Einzelne Eichen auf Weiden", "Extremadura", "Andalusien Kastilien-La_Mancha Kastilien-León Madrid", "In der Dehesa weiden Schweine und Rinder unter den Eichen."],
  ["landscape", "canary", "Schwarze Lava und Vulkankegel", "Schwarze Lava", "Kanaren", "", "So viel schwarzes Vulkangestein sieht man in Spanien nur auf den Kanaren, dazu Kakteen und Palmen."],
  ["landscape", "mancha", "Rötliche Erde, Reben, völlig flach", "Rote Erde, flache Weinfelder", "Kastilien-La_Mancha", "Madrid Extremadura Valencia Murcia Aragonien Kastilien-León Katalonien La_Rioja Andalusien Navarra", "La Mancha ist das grösste Weinbaugebiet des Landes."],
  ["object", "horreo", "Kleiner Speicher auf Steinfüssen neben dem Haus", "Speicher auf Stelzen", "Galicien Asturias", "Cantabria Kastilien-León Navarra Baskenland", "Der Hórreo schützt Mais vor Mäusen und Feuchtigkeit. In Galicien ist er lang und schmal, in Asturien quadratisch."],
]);
const italy = rows("IT", EU("italy"), [
  ["landscape", "poplar", "Pappeln in geraden Reihen und Reisfelder", "Pappelreihen und Reis", "Lombardei Piemont", "Emilia-Romagna Venetien Friaul-Julisch_Venetien Sardinien", "Die Poebene ist flach, feucht und oft neblig."],
  ["landscape", "dolomites", "Bleiche, senkrechte Felszacken über Tannen", "Felszacken über Tannen", "Trentino-Südtirol Venetien", "Friaul-Julisch_Venetien Lombardei Aostatal Piemont", "Die Dolomiten liegen in Südtirol, im Trentino und in Venetien."],
  ["landscape", "citrus", "Orangen- und Zitronenhaine", "Orangen und Zitronen", "Sizilien", "Kalabrien Kampanien Apulien Basilicata Sardinien Ligurien Latium Lombardei", "Sizilien erntet am meisten, vor allem um den Ätna."],
]);
const POLES = (code: string, country: string) => [`https://metaguessr.io/en/country/${code}`, `https://geomastr.com/country/${country}/`];
const germanPoles = rows("DE", POLES("DE", "germany"), [
  ["pole", "round-east", "Runder Mast aus Beton", "Runder Betonmast", "MV BB ST SN TH", "BE", "Runde Betonmasten stehen fast nur dort, wo früher die DDR war.", "Rund und aus Beton: Osten."],
  ["pole", "thick-east", "Querarm, der in der Mitte dicker ist", "Querarm in der Mitte dicker", "MV BB ST SN TH", "BE", "Diese Mastspitze gibt es in der ganzen ehemaligen DDR."],
  ["pole", "triangle-west", "Mastspitze wie ein Dreieck", "Spitze wie ein Dreieck", "NW RP HE SL", "NI BW BY SH HH HB", "Im Westen ist die Spitze oft ein Dreieck, ähnlich wie in Tschechien und der Slowakei."],
]);
const germanTrident = rows("DE", ["https://metaguessr.io/en/country/DE"], [
  ["pole", "trident", "Mastspitze wie ein Dreizack", "Spitze wie ein Dreizack", "BY BW ST", "HE SN TH", "Drei Zacken oben am Mast kommen in Bayern, Baden-Württemberg und Sachsen-Anhalt vor."],
]);
const austrianPoles = rows("AT", POLES("AT", "austria"), [
  ["pole", "tape", "Rot-weisses Klebeband um den Mast", "Rot-weisses Band am Mast", "9 7", "", "Das Band sieht aus wie die Flagge Österreichs. Man sieht es in Wien und in Innsbruck."],
]);
const russianPoles = rows("RU", ["https://metaguessr.io/en/country/RU"], [
  ["pole", "long-bar", "Isolatoren auf einem verlängerten, geraden Träger", "Verlängerter Träger", "CHE ORE KEM", "ZAB", "Den langen Träger gibt es im Süden von Tscheljabinsk, im Osten von Orenburg und im Süden von Kemerowo."],
  ["pole", "angled-bar", "Verlängerter Träger mit Knick", "Träger mit Knick", "ZAB", "CHE ORE KEM", "Der schräg abgeknickte Träger steht in Tschita."],
  ["pole", "mesh", "Mast aus Metallgitter", "Mast aus Metallgitter", "KR", "SAM", "Masten in Gitterbauweise stehen meist in Petrosawodsk, viel seltener in Toljatti."],
]);
const germany = rows("DE", EU("germany"), [
  ["object", "slate", "Dunkle Schieferdächer und Schieferwände", "Dunkler Schiefer", "RP HE NW", "TH SL SN BY NI ST", "Schiefer deckt Dächer am Rhein, an der Mosel und im Bergischen Land."],
  ["landscape", "steep-vines", "Reben an steilen Hängen über dem Fluss", "Reben am Steilhang", "RP BW", "HE BY SN ST SL TH NW", "Mosel, Mittelrhein und Neckar haben steile Weinberge."],
  ["landscape", "eastfields", "Riesige Felder ohne Hecken, Alleen", "Riesige Felder, Alleen", "MV BB ST", "TH SN SH NI", "Die grossen Felder stammen aus der Zeit der DDR. Entlang der Strassen stehen Alleen."],
]);

const korea = rows("KR", [GP("asia/korea")], [
  ["landscape", "jeju", "Mauern aus schwarzem Lavastein, dunkle Erde", "Schwarze Lavamauern", "49", "", "Jeju ist eine Vulkaninsel. In der Mitte steht der Hallasan.", "Jeju: schwarz wie Lava."],
]);

export const PRO_REGION_CLUES: RegionClue[] = [...japan, ...india, ...brazil, ...usa, ...canada, ...australia, ...nz, ...indonesia, ...malaysia, ...thailand, ...turkey, ...russia, ...mexico, ...argentina, ...chile, ...southAfrica, ...france, ...spain, ...italy, ...germany, ...korea, ...germanPoles, ...germanTrident, ...austrianPoles, ...russianPoles];
