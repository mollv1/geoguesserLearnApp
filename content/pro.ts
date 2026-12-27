import type { VisualClue } from "./visual";

/**
 * Strassenbild je Land: woran geübte Spieler das Land auf einen Blick erkennen.
 * Dazu gehören mehrere echte Fotos (content/photos.json). Jede Frage zeigt ein anderes.
 * Quellen sind Community-Guides, die Texte sind eigene.
 */
const GT = (area: string) => `https://geotips.net/${area}/`;
const GUIDE = "https://www.geometas.com/metas/countries/";
type Scene = [code: string, title: string, text: string, memo?: string, extra?: string];

const asia: Scene[] = [
  ["IN", "Viele Schriften, viel Englisch, schwarz-weisse Schildpfosten", "Auf Schildern steht oft Hindi oder eine regionale Schrift neben Englisch. Schildpfosten sind schwarz-weiss gestreift, Randsteine in Städten schwarz-gelb oder schwarz-weiss. Masten sind meist aus Beton oder Metall, fast nie aus Holz. Private Kennzeichen sind weiss, gewerbliche gelb.", "Indien schreibt fast alles zweimal: einmal regional, einmal englisch.", "https://www.plonkit.net/india"],
  ["NP", "Bunte, schmale Häuser, Hügel und rote Kennzeichen", "Schmale Häuser mit mehreren Stockwerken und kräftigen Farben, dazu Hügel oder Berge. Die Schrift ist wie in Nordindien Devanagari, aber Zahlen stehen oft in nepalesischen Ziffern. Private Kennzeichen sind rot. Der Süden ist flach und sieht aus wie Indien.", "Rote Schilder und Devanagari: Nepal.", "https://www.plonkit.net/nepal"],
  ["BD", "Nur Bengalisch, flach, nass und sehr grün", "Alle Schilder sind bengalisch, andere indische Schriften fehlen. Das Land ist flach, neben der Strasse stehen Wasser und Reisfelder. Typisch sind Blechdächer, bunte Rikschas und grüne Autorikschas mit Gitter.", "Bangladesch: ein Land, eine Schrift, viel Wasser.", "https://www.plonkit.net/bangladesh"],
  ["LK", "Runde Schrift neben eckiger, gepflegte Strassen", "Auf Schildern stehen Singhalesisch, Tamil und Englisch untereinander. Singhalesisch besteht aus lauter Kringeln. Tropisch grün, die Strassen sind sauberer als in Indien, die Tuk-Tuks einfarbig rot, blau oder grün. Hintere Kennzeichen sind gelb."],
  ["PK", "Urdu statt Hindi, trocken und staubig", "Schrift ist Urdu, also arabische Buchstaben, dazu oft Englisch. Die Landschaft ist trockener als in Nordindien, Lastwagen sind reich verziert. Man fährt links, anders als im arabischen Raum.", "Arabische Buchstaben und Linksverkehr: zuerst an Pakistan denken."],
  ["BT", "Traditionelle Häuser mit bemaltem Holz, Berge", "Auch neue Häuser haben geschnitzte und bemalte Fensterrahmen aus Holz und flache Dächer mit Überstand. Enge Strassen in steilen, bewaldeten Bergen, Gebetsfahnen, rote Kennzeichen. Die Schrift gleicht dem Tibetischen."],
  ["TH", "Breite Strassen, Kabelgewirr, Betonmasten", "Sehr gut ausgebaute Strassen mit gelber Mittellinie, dicke Kabelbündel, viele Pick-ups. Die Schrift hat kleine Kringel und keine Lücken zwischen den Wörtern. Man fährt links, in Laos, Kambodscha und Vietnam rechts.", "Links fahren, Kringel lesen: Thailand."],
  ["LA", "Wie Thailand, aber Rechtsverkehr und ruhiger", "Die Schrift ist runder als die thailändische. Viel weniger Verkehr, staubige Strassenränder, bewaldete Hügel. Private Kennzeichen sind gelb. Man fährt rechts."],
  ["KH", "Flach, rötlicher Staub, Häuser auf Stelzen", "Sehr flach, mit Reisfeldern und einzelnen Zuckerpalmen. Viele Holzhäuser stehen auf Stelzen. Die Khmer-Schrift trägt kleine Häkchen wie Haare auf den Buchstaben. Rechtsverkehr."],
  ["VN", "Lateinische Buchstaben mit vielen Akzenten, Motorräder", "Vietnamesisch erkennst du sofort an den doppelten Akzenten. Schmale, hohe Häuser direkt an der Strasse, sehr viele Motorräder. Schildpfosten sind rot-weiss gestreift.", "Lateinisch mit Hut und Punkt: Vietnam."],
  ["ID", "Rote Ziegeldächer, Motorräder, Linksverkehr", "Dichte Dörfer mit roten Ziegeldächern, kleine Läden, Werbung für Zigaretten und unzählige Motorräder. Schwarze oder neuere weisse Kennzeichen mit drei Blöcken. Wörter wie «Jalan» und «Dijual» helfen. Mittellinien sind meist weiss."],
  ["MY", "Gepflegt, Palmöl und viele kleine Autos", "Breite, gute Strassen, Palmölplantagen und mehr Autos als Motorräder. Kennzeichen sind schwarz. Auf kleinen Landstrassen ist die Mittellinie oft doppelt. Die Sprache ist dem Indonesischen fast gleich, das Land wirkt aber wohlhabender."],
  ["PH", "Betonstrassen, Dreiräder und englische Schilder", "Viele Strassen bestehen aus hellem Beton. Dazu Motorräder mit Beiwagen, Jeepneys, Basketballkörbe und Schilder auf Englisch und Tagalog. Rechtsverkehr, anders als in Indonesien und Malaysia."],
  ["SG", "Tropisch, makellos sauber, Hochhäuser", "Eine einzige Stadt mit perfekten Strassen, viel Grün, hohen Wohnblöcken und doppelten gelben oder Zickzack-Linien am Rand. Schilder sind englisch, Strassennamen auf Grün. Linksverkehr."],
  ["JP", "Enge Strassen, viele Kabel, kleine Kastenautos", "Links fahren, schmale Strassen ohne Trottoir, dichte Kabel an runden Betonmasten, kleine kantige Autos und Getränkeautomaten. Hausdächer oft mit glänzenden Ziegeln. Das Schriftbild mischt einfache Kana und komplizierte Zeichen."],
  ["KR", "Kreise in der Schrift, Wohntürme, gelbe Mittellinie", "Die koreanische Schrift hat Kreise und Ovale. Gleichförmige Wohntürme mit grossen Nummern, grüne Wegweiser, bewaldete Hügel im Hintergrund. Rechtsverkehr und gelbe Mittellinie.", "Kreise in der Schrift: Korea."],
  ["TW", "Dichte chinesische Schriftzeichen, Roller, rote Randlinien", "Komplizierte Langzeichen, senkrechte Ladenschilder und sehr viele Roller. Am Rand oft rote oder gelbe Linien. Die Masten haben schwarz-gelbe Streifen bis zum Boden. Rechtsverkehr, anders als in Hongkong."],
  ["HK", "Chinesisch und Englisch, Linksverkehr, Doppeldecker", "Extrem hohe, schmale Häuser an grünen Hügeln. Alle Schilder sind chinesisch und englisch, rote Taxis, Doppeldeckerbusse und doppelte gelbe Linien. Linksverkehr."],
  ["MO", "Chinesisch und Portugiesisch zusammen", "Strassenschilder sind blau-weisse Kacheln mit Chinesisch und Portugiesisch. Enge Gassen, viele Roller, schwarze Kennzeichen. Linksverkehr wie in Hongkong.", "Wenn unter dem Chinesischen «Rua» steht, bist du in Macau."],
  ["CN", "Einfachere Schriftzeichen, blaue Kennzeichen", "Auf dem Festland stehen vereinfachte Zeichen mit weniger Strichen als in Taiwan und Hongkong. Breite Strassen, blaue Kennzeichen, hellgrüne bei Elektroautos. Street View gibt es nur an wenigen Orten. Rechtsverkehr."],
  ["MN", "Leere Steppe ohne Bäume, Kyrillisch", "Endloses, offenes Grasland mit Hügeln und fast ohne Zäune. Weisse Jurten, bunte Blechdächer und kyrillische Schrift mit den Buchstaben ө und ү. In der Hauptstadt viel Verkehr und Baustellen."],
  ["KZ", "Flache, trockene Steppe und breite Strassen", "Sehr flach und trocken, lange gerade Strassen, oft mit Baumreihen als Windschutz. Kyrillisch mit Sonderbuchstaben wie қ, ң und ұ. Im Süden stehen hohe Berge am Horizont."],
  ["KG", "Hohe Berge, Pappeln und ältere Autos", "Fast immer sind hohe Berge zu sehen. Dörfer mit Pappelreihen, weiss getünchten Baumstämmen und Häusern mit blauen Fensterrahmen. Kyrillisch mit ң, ө und ү. Viele ältere japanische und deutsche Autos."],
  ["JO", "Helle Steinhäuser, Hügel, arabische Schrift", "Fast alle Häuser haben Fassaden aus hellem Kalkstein. Kahle Hügel, oft mit Olivenbäumen, Schilder auf Arabisch und Englisch. Trockener als Libanon, bergiger als die Golfstaaten."],
  ["PS", "Helle Steinhäuser mit schwarzen Wassertanks", "Kalksteinhäuser an Hügeln, auf den Dächern schwarze Wassertanks. In den Städten steht Arabisch, auf grossen Strassen auch Hebräisch und Englisch. Kennzeichen sind weiss-grün oder gelb-israelisch."],
  ["IL", "Hebräisch, moderne Strassen, gelbe Kennzeichen", "Eckige hebräische Buchstaben, dazu Arabisch und Englisch auf Wegweisern. Moderne Strassen, Palmen und Pinien, gelbe Kennzeichen. Auf Dächern oft weisse Wassertanks und Solaranlagen.", "Weisse Wassertanks eher Israel, schwarze eher Palästina."],
  ["LB", "Berge direkt am Meer, Arabisch und Französisch", "Dicht bebaute, grüne Berghänge über dem Mittelmeer. Ladenschilder mischen Arabisch, Französisch und Englisch. Viele Kabel und Generatoren, oft beschädigte Strassen."],
  ["IQ", "Flach und staubig, Taxis in Orange-Weiss oder Gelb", "Meist flach und trocken, im kurdischen Norden hügelig und grüner. Schrift ist Arabisch oder Kurdisch mit kleinen Haken über den Buchstaben. Viele Generatorenkabel und weisse Autos."],
  ["AE", "Neue, breite Strassen in der Wüste", "Sand, Palmen in Reihen, Hochhäuser und makellose Autobahnen mit blauen oder grünen Schildern auf Arabisch und Englisch. Gelbe Randlinien. Teure, meist weisse Autos."],
  ["QA", "Flache Wüste, sandfarbene Mauern", "Völlig flach und hellbeige. Villen hinter hohen Mauern, neue Strassen mit vielen Kreiseln und Baustellen. Blaue Wegweiser auf Arabisch und Englisch. Berge gibt es nicht, im Gegensatz zu Oman.", "Katar ist flach wie ein Brett."],
  ["OM", "Kahle, braune Berge hinter weissen Häusern", "Zerklüftete, völlig kahle Felsberge direkt neben guten Strassen. Weisse oder beige, niedrige Häuser, gelbe Kennzeichen, Taxis weiss mit Orange.", "Wüste mit Bergen: Oman."],
  ["TR", "Türkische Sonderzeichen, trockene Hügel, Wohnblocks", "Lateinische Schrift mit ı, ğ und ş. Viele mehrstöckige Wohnblocks in Pastellfarben, Solarboiler auf den Dächern, trockene Hügel und breite, neue Überlandstrassen. Blaue Wegweiser."],
  ["GE", "Eigene runde Schrift, grüne Berge, Gasleitungen", "Georgisch hat runde Buchstaben mit Haken und ohne Grossbuchstaben. Entlang der Strassen laufen gelbe oder graue Gasrohre über der Erde. Ältere Häuser mit Balkonen, Metalltore, Berge.", "Haken und Rundungen, die nichts anderem gleichen: Georgien."],
];

const africa: Scene[] = [
  ["ZA", "Gelbe Randlinien, Mauern und Zäune, Linksverkehr", "Sehr gute Strassen mit gelben Randlinien. In Städten hohe Mauern mit Elektrozäunen, daneben einfache Blechsiedlungen. Offenes Grasland im Inneren, grün im Osten, trocken im Westen."],
  ["BW", "Flach, trocken, Dornbüsche und Kühe", "Sehr flach und sandig mit niedrigen Büschen. Kaum Hügel, anders als in Eswatini und Lesotho. Kühe, Ziegen und Esel laufen frei neben der Strasse. Hintere Kennzeichen sind gelb."],
  ["NA", "Wüste, Schotterpisten und weiter Himmel", "Das trockenste Land im südlichen Afrika. Breite Schotterstrassen, kaum Verkehr, helle Erde. Kennzeichen sind vorne und hinten gelb. Ortsnamen oft deutsch oder afrikaans."],
  ["LS", "Hochland ohne Bäume, Steinhütten", "Durchgehend bergig und fast baumlos. Runde Steinhütten mit Strohdach, Hirten mit Decken. Es gibt keine Autobahnen."],
  ["SZ", "Grüne Hügel, dicht besiedelt", "Hügelig und grün, mit Zuckerrohr im Osten und Kiefernwäldern im Westen. Sieht aus wie Südafrikas Osten, aber mit mehr einzelnen Häusern über die Hänge verteilt."],
  ["KE", "Rote Erde, bunte Ladenfronten, Schnorchel am Auto", "Rötliche Erde, Läden in den Farben von Telefonfirmen, viel Englisch und Swahili. Hintere Kennzeichen sind gelb. Die Aufnahmen zeigen fast immer einen schwarzen Schnorchel vorne rechts."],
  ["UG", "Sehr rote Erde und kräftiges Grün, Bananen", "Leuchtend rot-orange Erde, Bananenstauden und viele Motorradtaxis. Weisse Kleinbusse tragen ein Band aus blau-weissen Karos. Schilder sind englisch, Linksverkehr."],
  ["TZ", "Swahili, trockener als Uganda, Dreiräder", "Schilder und Werbung oft nur auf Swahili, zum Beispiel «Duka». Trockene Savanne im Inneren, Palmen an der Küste. Dreirädrige Bajajis in Städten. Street View gibt es nur an einzelnen Orten."],
  ["RW", "Steile grüne Hügel, sehr sauber, Rechtsverkehr", "Endlose Hügel, jede Fläche ist bepflanzt. Auffallend saubere Strassen, gepflegte Ränder und Entwässerungsgräben. Rechtsverkehr, anders als Uganda, Kenia und Tansania.", "Ruanda fährt rechts, die Nachbarn im Norden und Osten links."],
  ["GH", "Rote Erde, religiöse Ladennamen, Rechtsverkehr", "Läden heissen oft «God is Good» oder ähnlich. Rötliche Erde, Taxis mit orangen Kotflügeln, viele offene Holzbuden. Bei den Aufnahmen klebt schwarzes Band am Dachträger."],
  ["NG", "Dichter Verkehr, gelbe Dreiräder und Minibusse", "Sehr dicht besiedelt. Gelbe Dreiräder und Minibusse, in Lagos gelb mit schwarzen Streifen. Englische Schilder mit vollständigen Adressen. Hinter der Kamera fährt oft die Polizei mit."],
  ["SN", "Sand, Baobabs und französische Schilder", "Flach und sandig, mit einzelnen dicken Baobab-Bäumen. Schilder auf Französisch, gelb-schwarze Taxis, viele Pferdekarren. Unverputzte graue Häuser."],
  ["TN", "Weisse Häuser mit blauen Türen, Olivenhaine", "Weisse, kantige Häuser, oft mit blauen Türen und Fenstern. Endlose Olivenhaine, Schilder auf Arabisch und Französisch, gelbe Taxis."],
  ["EG", "Ziegelhäuser ohne Verputz, Wüste und Nil", "Hohe Häuser aus rotem Backstein, die unfertig aussehen. Nur Arabisch, sehr dichter Verkehr. Street View gibt es fast nur an Sehenswürdigkeiten."],
  ["MG", "Rote Erde, Ziegelhäuser mit steilen Dächern", "Leuchtend rote Erde und schmale, zweistöckige Lehmziegelhäuser mit steilem Dach. Reisterrassen im Hochland. Sehr lange Ortsnamen, dazu Französisch. Alte Citroën und Renault als Taxi."],
  ["RE", "Französische Strassen auf einer tropischen Vulkaninsel", "Alles wirkt französisch, vom Kennzeichen bis zum Wegweiser, aber mit Palmen, Zuckerrohr und steilen Vulkanhängen. Das Meer ist fast immer nah."],
  ["ST", "Tropische Insel mit Holzhäusern auf Stelzen", "Dichter Regenwald bis an die Strasse, Holzhäuser auf Stelzen, Portugiesisch, gelbe Taxis. Sehr wenig Verkehr. Rechtsverkehr."],
];

const southAmerica: Scene[] = [
  ["BR", "Portugiesisch, rote Erde, schwarze Schildrückseiten", "Portugiesisch mit ã und ç. Oft rötliche Erde, Häuser mit Mauern und Metalltoren, Betonmasten mit Leitermuster. Die Rückseite der Schilder ist schwarz.", "Schwarze Rückseite und ã: Brasilien."],
  ["AR", "Endlos flach oder patagonisch leer, alte Autos", "Die Pampa ist völlig flach mit Weiden und Zäunen. Städte haben Schachbrettstrassen mit niedrigen Häusern und breiten Trottoirs. Ältere Kennzeichen sind schwarz mit weisser Schrift, neue weiss mit blauem Balken."],
  ["UY", "Flache grüne Weiden, ruhige Strassen", "Sanfte, grüne Weiden wie in Argentinien, aber kleiner und ordentlicher. Kennzeichen ganz weiss. Schildpfosten oft aus weiss gestrichenem Holz, Mittellinien gelb."],
  ["CL", "Weisse Mittellinien, Anden im Osten", "Als einziges Land in Südamerika malt Chile die Mittellinie meist weiss. Wüste im Norden, mediterran in der Mitte, Wald im Süden. Die Berge stehen fast immer im Osten. Autobahnschilder sind grün oder blau.", "Weiss in der Mitte: Chile."],
  ["PE", "Wüste an der Küste, unfertige Backsteinhäuser", "Die Küste ist reine Wüste. Häuser aus Backstein mit herausragenden Eisenstangen, Hauswände mit gemalter Wahlwerbung, viele Dreirad-Mototaxis. In den Anden Lehmhäuser."],
  ["BO", "Rote Backsteinhäuser im Hochland", "Unverputzte Häuser aus rotem Backstein, karges Hochland oder tropisches Tiefland. Viele Minibusse und Frauen mit Hut und langem Rock. Schildpfosten oft aus Holz, die Kennzeichen haben blaue Schrift."],
  ["EC", "Sehr grün, Vulkane, gelbe Mittellinien", "Gute Strassen in steilen grünen Anden oder zwischen Bananenplantagen an der Küste. Häuser aus Beton mit Eisenstangen auf dem Dach, gelbe Taxis, grüne Wegweiser."],
  ["CO", "Gelbe Kennzeichen, Kreuz auf der Schildrückseite", "Gelbe Kennzeichen, die es sonst in Südamerika kaum gibt. Grüne Berge, bunte Häuser, viele Motorräder. Auf der Rückseite der Schilder ist ein Kreuz zu sehen.", "Gelb hinten, Kreuz dahinter: Kolumbien."],
  ["PY", "Rote Erde und kleine Wahltafeln", "Rötliche Erde, flach und grün im Osten. Niedrige Häuser mit Vordächern und schattigen Bäumen. Wörter in Guaraní neben Spanisch. Street View gibt es erst an wenigen Orten."],
];

const northAmerica: Scene[] = [
  ["US", "Breite Strassen, gelbe Mittellinie, Meilen", "Breite Strassen mit gelber Mittellinie, Ampeln an Drähten oder langen Armen, Holzmasten mit Transformatoren und grosse Pick-ups. Tempo steht als «SPEED LIMIT» in Meilen. In vielen Staaten fehlt vorne das Kennzeichen."],
  ["CA", "Wie die USA, aber «MAXIMUM» und Kilometer", "Sieht aus wie die nördlichen USA. Tempo steht als «MAXIMUM» in km/h. In Québec ist alles französisch und auf dem Stoppschild steht «ARRÊT».", "SPEED LIMIT oder MAXIMUM: das trennt die beiden."],
  ["MX", "Farbige Mauern, Wassertanks, Betonmasten", "Häuser in kräftigen Farben, schwarze Wassertanks auf Flachdächern, von Hand gemalte Ladenschilder und achteckige Betonmasten. Auf dem Stoppschild steht «ALTO». Viel trockenes Hochland."],
  ["GT", "Bemalte Mastfüsse, Vulkane, bunte Busse", "Mastfüsse und Wände tragen Farben von Parteien oder Telefonfirmen. Grüne Berge und Vulkane, bunt bemalte alte Schulbusse und viele Mototaxis. Die Aufnahmen zeigen oft einen Dachträger."],
  ["CR", "Tropisch grün, gepflegt, rote Taxis", "Sehr grün und bergig. Häuser mit Blechdach und Gittern, offene Strassengräben. Taxis sind rot. Auf Strassen oft gelbe Mittellinien und Kilometerschilder."],
  ["PA", "Tropisch, viele amerikanische Autos, kein Kennzeichen vorne", "Viel Grün, Betonstrassen und Vorstadthäuser mit rotem oder blauem Blechdach. Vorne fehlt das Kennzeichen meistens. Taxis sind gelb mit Karomuster."],
  ["DO", "Bunte Holzhäuser, Palmen, Motorräder", "Kleine Häuser in kräftigen Farben mit Blechdach, Palmen und sehr viele Motorräder. In Santo Domingo sind Mastfüsse oft gelb. Vorne fehlt das Kennzeichen."],
  ["PR", "Spanisch mit amerikanischen Strassen", "Schilder sehen aus wie in den USA, sind aber spanisch und auf dem Stoppschild steht «PARE». Entfernungen in Kilometern, Tempo in Meilen. Betonhäuser mit Flachdach, dichtes Grün."],
  ["CW", "Trockene Karibikinsel mit Kakteen", "Trocken, mit Säulenkakteen und dornigen Büschen. Bunte Häuser im niederländischen Stil, Schilder auf Niederländisch und Papiamento. Die Holzmasten haben weisse Füsse."],
  ["BM", "Pastellfarbene Häuser mit weissen Stufendächern", "Häuser in Rosa, Gelb und Hellblau, alle mit strahlend weissen, gestuften Dächern. Schmale Strassen zwischen Hecken und Mauern, Linksverkehr, viele Roller.", "Weisse Dächer sammeln in Bermuda das Regenwasser."],
  ["GL", "Bunte Holzhäuser auf nacktem Fels", "Würfelförmige Häuser in Rot, Blau, Gelb und Grün auf Felsen, keine Bäume. Zwischen den Orten gibt es keine Strassen. Sehr lange Wörter mit vielen q und a."],
];

const oceania: Scene[] = [
  ["AU", "Eukalyptus, trockenes Gras, Linksverkehr", "Eukalyptusbäume mit heller, abblätternder Rinde, trockenes Gras und oft rötliche Erde. Weisse Mittellinien. Tempo steht im roten Kreis auf einer weissen, rechteckigen Tafel. Einstöckige Häuser mit Blechdach.", "Eukalyptus sieht immer etwas zerzaust aus."],
  ["NZ", "Sattgrüne Hügel, Schafe, gelbe Überholverbotslinien", "Grüner und hügeliger als Australien, mit dichten Hecken als Windschutz. Überholverbot ist mit gelben Linien markiert. Der Tempo-Kreis steht ohne weisse Tafel, Nummern von Hauptstrassen auf rotem Schild."],
];

const europe: Scene[] = [
  ["DE", "Rote Ziegeldächer, dichte Leitpfosten, gelbe Ortstafeln", "Sauber verputzte Häuser mit steilen roten Dächern. Gelbe Ortstafeln und gelbe Wegweiser, sehr viele Leitpfosten, kaum Freileitungen in Orten. Radwege oft mit rotem Pflaster."],
  ["AT", "Alpenhäuser mit Holzbalkon, schwarze Pfostenköpfe", "Sieht aus wie Bayern, aber Ortstafeln sind weiss mit blauem Rand und Leitpfosten haben einen schwarzen Kopf mit rotem Reflektor.."],
  ["CH", "Gelbe Zebrastreifen, Berge, kurze Kennzeichen", "Fussgängerstreifen und Velostreifen sind gelb. Ortstafeln weiss auf Blau, sehr gepflegte Strassen, Häuser mit Fensterläden. Keine blauen EU-Streifen an den Kennzeichen."],
  ["LI", "Wie die Schweiz, aber schwarze Kennzeichen", "Nur ein kurzes Stück Rheintal mit Bergen auf beiden Seiten. Strassen und Schilder wie in der Schweiz, die Kennzeichen sind aber schwarz mit weisser Schrift."],
  ["FR", "Platanen, graue Fensterläden, Betonmasten", "Steinhäuser mit Fensterläden aus Holz, in Dörfern kaum Vorgärten. Vier- oder fünfstellige D-Strassen auf gelben Schildern, weisse Ortstafeln mit rotem Rand, Betonmasten in Leiterform."],
  ["LU", "Hügelig und wohlhabend, gelbe Kennzeichen", "Sieht aus wie die Grenzregion zu Deutschland und Belgien, aber Kennzeichen sind gelb. Ortsnamen auf Französisch und Luxemburgisch, viele neue Häuser und sehr gute Strassen."],
  ["BE", "Backsteinhäuser, Betonplatten, Masten vor dem Haus", "Jedes Haus ist anders, oft Backstein ohne Vorgarten. Strassen aus Betonplatten, Kabel und Masten entlang der Häuser. Kennzeichen mit roter Schrift. Im Norden Niederländisch, im Süden Französisch.", "Gleicht den Niederlanden, nur weniger aufgeräumt."],
  ["NL", "Rote Radwege, Backstein, alles flach", "Flach und perfekt aufgeräumt. Backsteinhäuser mit grossen Fenstern, rote Radwege, gepflasterte Strassen, Kanäle. Gelbe Kennzeichen, keine Freileitungen in Orten."],
  ["GB", "Linksverkehr, Hecken, gelbe Kennzeichen hinten", "Schmale Strassen zwischen Hecken oder Steinmauern, Reihenhäuser aus Backstein mit Kaminen. Vorne weisse, hinten gelbe Kennzeichen. Entfernungen in Meilen."],
  ["IE", "Linksverkehr, gelbe Randlinien, zweisprachige Schilder", "Sehr grün, einzelne verputzte Häuser statt Backsteinreihen. Randlinien sind gelb gestrichelt, Warnschilder gelbe Rauten. Ortsnamen stehen kursiv auf Irisch und darunter auf Englisch.", "Gelb am Rand und gelbe Rauten: nicht Grossbritannien."],
  ["IM", "Wie Nordengland, dazu Schilder für das Motorradrennen", "Grüne Hügel, Steinmauern und kleine Orte am Meer. Kennzeichen mit rotem Streifen links. Randsteine an der Rennstrecke sind schwarz-weiss gestrichen."],
  ["JE", "Schmale Strassen zwischen Granitmauern", "Kleine Insel mit sehr engen Strassen, hohen Hecken und Häusern aus rosa Granit. Strassennamen oft französisch, der Rest englisch. Linksverkehr."],
  ["PT", "Pflaster, Kacheln und rote Dächer", "Weisse oder gekachelte Häuser mit roten Ziegeldächern, Trottoirs aus kleinen hellen Steinen, Eukalyptuswälder. Portugiesisch mit ã und ç. Kennzeichen teils mit gelbem Streifen rechts."],
  ["ES", "Trocken, Olivenhaine, Wohnblocks am Ortsrand", "Trockene Landschaft mit Oliven und Mandeln, dichte Orte mit mehrstöckigen Häusern und Markisen. Rollläden statt Fensterläden. Das Fussgängerschild hat acht Streifen."],
  ["AD", "Enges Pyrenäental, graue Steinhäuser", "Tiefes Tal mit Häusern aus grauem Naturstein und Schieferdächern, viele Hotels und Läden. Schilder sind katalanisch. Kennzeichen weiss mit Wappen."],
  ["IT", "Pinien, verblasste Farben, enge Orte", "Häuser in Ocker und Rosa mit Fensterläden, Schirmpinien und Zypressen. Randlinien ohne Mittellinie, viele Kleinwagen. Stadtstrassen heissen «Via». Das vordere Kennzeichen ist kürzer."],
  ["SM", "Italien an einem steilen Berg", "Alles wirkt italienisch, aber sehr steil und gepflegt. Kennzeichen weiss mit blauer Schrift, Kurvenpfeile dunkelrot auf Gelb. Der Monte Titano ist fast überall zu sehen."],
  ["MC", "Hochhäuser am Hang direkt am Meer", "Extrem dicht gebaut, enge Kurven, Tunnel und teure Autos. Rötliche Trottoirs. Schilder sind französisch, Kennzeichen kurz mit blauer Schrift."],
  ["MT", "Honigfarbener Stein, Linksverkehr", "Fast alle Häuser sind aus gelblichem Kalkstein mit bunten, geschlossenen Holzbalkonen. Trocken, enge Strassen, Mauern aus losen Steinen. Linksverkehr.", "Links fahren zwischen honiggelben Mauern: Malta."],
  ["GI", "Britisch, aber mit Felsen und Mittelmeer", "Winzig und dicht bebaut, immer mit dem hohen Kalkfelsen im Bild. Rote Telefonkabinen, britische Schilder, aber Rechtsverkehr."],
  ["DK", "Backsteinhäuser, flache Felder, weisse Quadrate am Rand", "Flaches Ackerland, einstöckige Häuser aus rotem oder gelbem Backstein. Randlinien aus kurzen, breiten Strichen. Radwege überall, Orte sehr aufgeräumt."],
  ["SE", "Rote Holzhäuser, Wald und gelbe Warnschilder", "Dunkelrote Holzhäuser mit weissen Ecken, viel Nadelwald. Warnschilder sind gelb mit rotem Rand. Randlinien oft gestrichelt, Mittellinien weiss.", "Falunrot heisst die Farbe der Häuser."],
  ["NO", "Fjorde, Berge und gelbe Mittellinie", "Steile Berge, Wasser und viele Tunnel. Die Mittellinie ist gelb, das gibt es in Skandinavien sonst kaum. Holzhäuser in Weiss, Rot und Ocker.", "Gelbe Mitte im Norden: Norwegen."],
  ["FI", "Endloser Wald, Birken, gelbe Linien bei Überholverbot", "Flach, mit sehr viel Wald und Seen. Die Sprache hat viele Doppelbuchstaben wie «katu» und «tie». Überholverbot wird gelb markiert, Warnschilder sind gelb. Briefkästen stehen in Reihen."],
  ["AX", "Rötlicher Asphalt und schwedische Schilder", "Die Strassen haben einen rötlichen Belag aus Granit. Schilder sind schwedisch, sehen aber finnisch aus. Kleine Inseln, Birken und rote Felsen.", "Roter Asphalt: Åland."],
  ["IS", "Baumlos, Lavafelder, gelbe Leitpfosten", "Kaum Bäume, Moos auf Lava, Berge mit Schneeflecken. Leitpfosten sind kräftig gelb. Häuser mit Wellblech in bunten Farben. Buchstaben þ und ð."],
  ["FO", "Steile grüne Inseln ohne Bäume", "Grasbewachsene Berge fallen direkt ins Meer, keine Bäume, viele Schafe und Nebel. Schwarze oder bunte Holzhäuser, manche mit Grasdach."],
  ["SJ", "Arktis: kahle Berge und bunte Häuserreihen", "Ein einziger Ort mit farbigen Reihenhäusern, Rohren über dem Boden und kahlen, schneebedeckten Tafelbergen. Es gibt keine Bäume."],
  ["EE", "Kiefernwald, Holzhäuser, weisse Pfeile auf Rot", "Flach und waldig, Holzhäuser mit senkrechten Brettern. Kurvenpfeile sind weiss auf Rot. Estnisch hat viele Doppelvokale wie «tee» und «maantee», dazu õ."],
  ["LV", "Flach, Birken, «iela» auf Strassenschildern", "Viele Schotterstrassen und Birken. Lettische Wörter tragen Striche über den Vokalen und enden oft auf s. Strasse heisst «iela». Masten aus Holz mit Betonfuss."],
  ["LT", "Offene Felder, gelbe Häuser, «gatvė»", "Offener und mehr Ackerland als in Lettland. Litauisch hat ė und viele Endungen auf as und is. Strasse heisst «gatvė». Oft Kreuze aus Holz am Weg."],
  ["PL", "Ziegel und Verputz, grüne Wegweiser, Werbetafeln", "Neue Häuser hinter Zäunen, viele Werbetafeln. Betonmasten mit Löchern, Leitpfosten mit rotem Band. Wegweiser sind grün. Buchstaben ł, ą und ę."],
  ["CZ", "Alleen mit Obstbäumen, gepflegte Dörfer", "Hügelig, Strassen mit Obstbäumen, Häuser in Pastellfarben. Leitpfosten mit zwei orangen Reflektoren. Der Buchstabe ř kommt nur im Tschechischen vor.", "ř gibt es nur in Tschechien, ľ und ô nur in der Slowakei."],
  ["SK", "Wie Tschechien, aber bergiger", "Dörfer entlang einer Strasse, dahinter oft bewaldete Berge. Leitpfosten wie in Tschechien. Die Buchstaben ľ und ô gibt es nur im Slowakischen."],
  ["HU", "Flach, quadratische Häuser mit Zeltdach", "Sehr flach, viele gleiche, quadratische Häuser mit vierseitigem Dach, sogenannte Kádár-Würfel. Lange Wörter mit ő und ű. Betonmasten mit Löchern bis zum Boden."],
  ["SI", "Alpenländisch, sehr grün, gelbe Ortstafeln", "Bewaldete Hügel, gepflegte Häuser, Kirchen auf Anhöhen, Heuharfen aus Holz. Leitpfosten wie in Österreich mit schwarzem Kopf. Buchstaben č, š und ž, aber kein ć."],
  ["HR", "Rote Dächer, unverputzte Ziegel, Küste mit Karst", "Im Landesinneren viele Häuser ohne Verputz, an der Küste heller Stein und Karst. Buchstaben č, ć und đ. Lateinische Schrift, anders als oft in Serbien. Gelbe Wegweiser."],
  ["BA", "Berge, neue Backsteinhäuser, zwei Schriften", "Bewaldete Berge und Täler, viele halbfertige Ziegelhäuser. Je nach Region steht Lateinisch und Kyrillisch nebeneinander, dazu Moscheen mit schlanken Minaretten."],
  ["RS", "Kyrillisch und Lateinisch, flacher Norden", "Beide Schriften werden gemischt. Der Norden ist flach mit Ackerbau, der Süden hügelig. Kurvenpfeile schwarz auf Weiss, Kennzeichen mit rotem Wappen."],
  ["ME", "Steile Berge und Karst bis ans Meer", "Fast nur Berge, graue Felsen und enge Strassen. Leitpfosten mit schwarzem Kopf, Kurvenpfeile oft rot auf Gelb. Überwiegend lateinische Schrift."],
  ["MK", "Trockene Hügel, nur Kyrillisch, ältere Autos", "Kyrillisch mit den Buchstaben ѓ, ќ und ѕ. Trockene Täler zwischen Bergen, viele Ziegelhäuser. Kennzeichen mit rotem Feld links."],
  ["XK", "Neue Backsteinhäuser, Albanisch, viele Tankstellen", "Sehr viele neue, oft unverputzte Häuser entlang der Strasse. Albanische Sprache mit ë und ç, manchmal darunter Serbisch. Flacher als Albanien."],
  ["AL", "Ë und Ç, Berge, bunte Neubauten", "Albanisch mit sehr viel ë. Gemischte Neubauten in kräftigen Farben, auf dem Land Esel und Folientunnel. Kennzeichen mit blauen Streifen auf beiden Seiten oder einem roten links."],
  ["GR", "Griechische Buchstaben, Olivenbäume, flache Dächer", "Griechische Schrift, auf Wegweisern gelb, darunter lateinisch weiss. Trocken mit Olivenbäumen, Betonhäuser mit Balkonen und Solarboilern. Kleine Schreine am Strassenrand."],
  ["CY", "Griechisch und Linksverkehr", "Griechische Schrift, aber Linksverkehr. Trocken und hell, Häuser mit Solarboilern und Wassertanks. Kennzeichen vorne weiss, hinten gelb oder weiss.", "Griechisch und links: Zypern."],
  ["BG", "Kyrillisch in der EU, Plattenbauten, Todesanzeigen", "Kyrillisch mit vielen ъ. An Türen, Masten und Bäumen hängen Zettel mit Todesanzeigen. Alte Häuser mit Ziegeldach, Plattenbauten in Städten, Kennzeichen mit blauem EU-Streifen.", "Kyrillisch mit EU-Streifen: nur Bulgarien."],
  ["RO", "Blechdächer, bemalte Tore, Betonmasten mit Löchern", "Lange Strassendörfer mit hohen, verzierten Zäunen und Blechdächern. Buchstaben ă, ș und ț. Betonmasten mit Löchern, weiss getünchte Baumstämme."],
  ["BY", "Sehr sauber, flach, Wald und breite Strassen", "Ordentlicher und leerer als Russland. Flach, Wald und grosse Felder, breite Strassen. Kyrillisch mit den Buchstaben ў und і. Kennzeichen mit rot-grünem Feld links."],
  ["RU", "Birken, bunte Holzhäuser, Plattenbauten", "Holzhäuser mit verzierten Fensterrahmen, Birkenwälder, breite Städte mit Plattenbauten. Kyrillisch mit ы und э. Kennzeichen ganz weiss mit kleinem Feld rechts. Randsteine oft schwarz-weiss oder weiss."],
];

const slug: Record<string, string> = { asia: "asia", africa: "africa", south: "south-america", north: "north-america", oceania: "oceania", europe: "europe" };
const build = (rows: Scene[], area: string): VisualClue[] => rows.map(([code, title, explanation, mnemonic, extra]) => ({
  id: `scene:${code.toLowerCase()}`, category: "scene", countries: [code], alsoIn: [], title, explanation, mnemonic, difficulty: 3, usefulness: 3, text: undefined,
  sources: [GT(slug[area]), extra ?? GUIDE], confidence: "medium",
}));

export const SCENES: VisualClue[] = [
  ...build(asia, "asia"), ...build(africa, "africa"), ...build(southAmerica, "south"), ...build(northAmerica, "north"), ...build(oceania, "oceania"), ...build(europe, "europe"),
];
