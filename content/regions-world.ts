/**
 * Merkmale für die Länder, die bis 0.16 nur «Lage» und «Städte» hatten: Sprachen, Strassennummern, Masten, Landschaften.
 * Grundlage: geopinning.space (CC BY 4.0) und Wikipedia, in eigenen Worten. alsoIn ist absichtlich grosszügig.
 * motif: Zeichnung aus content/draw-region.ts, die auch ein anderes Merkmal verwendet. IDs nie ändern, sie stehen im Spielstand.
 */
import { r, wp, type RegionCategory, type RegionClue } from "./region-clue";

const GP = (path: string) => `https://geopinning.space/en/rule/${path}/`;
type Row = [category: RegionCategory, id: string, title: string, text: string, regions: string, also: string, explanation: string, motif: string, src: string[], memo?: string];
/** Merkmal ohne «region:» → Zeichnung. */
export const WORLD_MOTIFS: Record<string, string> = {};
const rows = (code: string, list: Row[]): RegionClue[] => list.map(([c, id, title, text, regions, also, explanation, motif, src, memo]) => {
  if (motif) WORLD_MOTIFS[`${code}:${c}:${id}`] = motif;
  return r(code, c, id, title, regions, explanation, { text, also, memo, src });
});

/* ---------- Südamerika ---------- */
const PE = [GP("cs_america/peru")], CO = [GP("cs_america/colombia")], EC = [GP("cs_america/ecuador")], PY = [GP("cs_america/paraguay")], UY = [GP("cs_america/uruguay")];
const southAmerica = [
  ...rows("PE", [
    ["landscape", "desert", "Sandwüste ohne jede Pflanze", "Sandwüste", "ICA ARE", "LIM LMA ANC LAL LAM PIU MOQ TAC CAL", "Die ganze Küste ist trocken. Ganz kahl und sandig ist es vor allem südlich von Lima bei Ica und in Arequipa.", "m:dunes", PE],
    ["landscape", "puna", "Baumloses Hochland mit gelbem Gras und Lamas", "Baumloses Hochland", "PUN", "ARE MOQ TAC CUS AYA HUV JUN PAS APU ANC LIM HUC", "Über 3800 Metern wachsen keine Bäume mehr. Am grössten ist die Ebene rund um den Titicacasee in Puno.", "m:puna", PE],
    ["landscape", "amazon", "Flacher, dichter Regenwald", "Flacher Regenwald", "LOR UCA MDD", "SAM AMA HUC JUN PAS CUS PUN", "Östlich der Anden beginnt das Amazonasbecken. Ganz flach ist es in Loreto, Ucayali und Madre de Dios.", "m:jungle", PE],
    ["landscape", "cane", "Zuckerrohr in einer trockenen Ebene", "Zuckerrohr", "LAL LAM", "ANC LIM ARE PIU", "Zuckerrohr wächst in den bewässerten Tälern an der Nordküste rund um Trujillo und Chiclayo.", "BR:landscape:cane", PE],
    ["landscape", "dryforest", "Lichter Wald aus knorrigen Bäumen auf Sand", "Trockenwald auf Sand", "PIU TUM", "LAM CAJ LAL", "Ganz im Norden der Küste ist es feucht genug für Bäume. Zwischen ihnen liegt Sand.", "m:savanna", PE],
    ["landscape", "snow", "Hohe Berge mit viel Eis", "Eisberge", "ANC", "CUS LIM JUN PUN ARE HUC PAS AYA APU MOQ TAC HUV", "Die Cordillera Blanca in Ancash ist die höchste Kette in den Tropen.", "m:snowpeaks", [wp("Cordillera_Blanca"), ...PE]],
  ]),
  ...rows("CO", [
    ["landscape", "waxpalm", "Sehr hohe, dünne Palmen auf grünen Weiden", "Hohe Wachspalmen", "QUI", "TOL RIS CAL CAU VAC HUI", "Die Wachspalme wird bis 60 Meter hoch. Berühmt ist das Tal von Cocora im Quindío.", "m:waxpalm", [wp("Ceroxylon_quindiuense"), ...CO]],
    ["landscape", "coffee", "Kaffeesträucher an steilen, grünen Hängen", "Kaffee", "CAL RIS QUI", "ANT TOL HUI CAU VAC NAR CUN SAN NSA MAG CES BOY", "Caldas, Risaralda und Quindío bilden die Kaffeezone.", "MX:landscape:coffee", CO],
    ["landscape", "cane", "Zuckerrohr in einem breiten, flachen Tal", "Zuckerrohr", "VAC", "CAU RIS CAL", "Das Tal des Río Cauca bei Cali ist voller Zuckerrohr, links und rechts stehen Bergketten.", "MX:landscape:sugarcane", CO],
    ["landscape", "llanos", "Flaches, endloses Grasland", "Endloses Grasland", "CAS ARA VID MET", "GUA GUV", "Östlich der Anden liegen die Llanos. Bis zum Horizont ist kein Berg zu sehen.", "m:plain", CO],
    ["landscape", "banana", "Bananenstauden in Reihen", "Bananen", "ANT MAG", "LAG CHO COR CES QUI VAC TOL CAL RIS", "Die grossen Plantagen liegen bei Urabá im Norden von Antioquia und bei Santa Marta.", "TR:landscape:banana", CO],
    ["landscape", "guajira", "Trockenes Buschland mit Kakteen", "Trocken mit Kakteen", "LAG", "MAG CES ATL HUI SAN TOL BOL CUN BOY", "Die Halbinsel Guajira ganz im Norden ist der trockenste Teil des Landes.", "CL:landscape:quisco", CO],
    ["landscape", "oilpalm", "Ölpalmen in Reihen", "Ölpalmen", "MET SAN", "CES MAG CAS NAR BOL NSA ANT COR CUN VID ATL CAQ", "Kurze, dicke Stämme mit dichten Wedeln. Die grössten Flächen liegen in Meta und Santander.", "MX:landscape:oilpalm", CO],
  ]),
  ...rows("EC", [
    ["landscape", "banana", "Bananenstauden in Reihen", "Bananen", "R G O", "E M SD F X A P B", "Bananen wachsen in der heissen Küstenebene: Los Ríos, Guayas und El Oro.", "TR:landscape:banana", EC],
    ["landscape", "rice", "Überflutete Reisfelder", "Reisfelder", "G R", "M O L E", "Rund um Guayaquil ist das Land flach und nass.", "MY:landscape:paddy", EC],
    ["landscape", "oilpalm", "Ölpalmen in Reihen", "Ölpalmen", "E U", "R SD D P M G N X", "Ölpalmen stehen im Nordwesten in Esmeraldas und im Amazonasgebiet in Sucumbíos.", "MX:landscape:oilpalm", EC],
    ["landscape", "volcano", "Einzelner Schneevulkan über grünen Weiden", "Schneevulkan", "X H", "P N T B I C F", "Cotopaxi und Chimborazo stehen im mittleren Hochland zwischen Quito und Riobamba.", "NZ:landscape:taranaki", [wp("Cotopaxi"), wp("Chimborazo"), ...EC]],
    ["landscape", "dry", "Trockene Küste mit Dornbüschen und Kakteen", "Trockene Küste", "SE", "M G O L", "Auf der Halbinsel Santa Elena westlich von Guayaquil regnet es kaum.", "CL:landscape:quisco", [wp("Santa_Elena_Province"), ...EC]],
    ["landscape", "amazon", "Flacher Regenwald mit Ölleitungen an der Strasse", "Regenwald mit Leitungen", "U D", "N Y S Z", "Im nördlichen Amazonasgebiet wird Erdöl gefördert. Die Rohre laufen direkt neben der Strasse.", "m:pipeline", [wp("Petroleum_industry_in_Ecuador")]],
  ]),
  ...rows("BO", [
    ["landscape", "salt", "Weisse Salzebene", "Weisse Salzebene", "P", "O", "Der Salar de Uyuni in Potosí ist die grösste Salzpfanne der Welt.", "TR:landscape:salt", [wp("Salar_de_Uyuni")]],
    ["landscape", "altiplano", "Kahle Hochebene mit gelbem Gras", "Kahle Hochebene", "O L P", "C T H", "Der Altiplano liegt im Westen auf fast 4000 Metern.", "m:puna", [wp("Altiplano")]],
    ["landscape", "savanna", "Flaches, nasses Grasland mit Palmen", "Nasses Grasland", "B", "S N L", "Die Llanos de Moxos in Beni stehen in der Regenzeit unter Wasser.", "AR:landscape:chaco", [wp("Llanos_de_Moxos")]],
    ["landscape", "soy", "Riesige, flache Felder", "Riesige flache Felder", "S", "T B H", "Rund um Santa Cruz wachsen Soja und Zuckerrohr auf grossen Feldern.", "AR:landscape:pampa", [wp("Santa_Cruz_Department_(Bolivia)")]],
    ["landscape", "vines", "Weinreben in einem trockenen Tal", "Weinreben", "T", "H P S C", "Fast der ganze Wein Boliviens kommt aus dem Tal von Tarija.", "AR:landscape:mendoza", [wp("Bolivian_wine")]],
  ]),
  ...rows("PY", [
    ["landscape", "chaco", "Flaches Land mit vielen Fächerpalmen", "Fächerpalmen", "15", "16 12 19 1 11", "Westlich des Flusses Paraguay beginnt der Chaco. Im feuchten Teil stehen Tausende Karandaypalmen im Gras.", "AR:landscape:chaco", PY],
    ["landscape", "soy", "Rote Erde und riesige Sojafelder", "Rote Erde und Soja", "10 14 7", "5 6 2 13", "Im Osten an der Grenze zu Brasilien ist die Erde rot, die Felder reichen bis zum Horizont.", "MX:landscape:red-fields", PY],
    ["landscape", "drychaco", "Staubiger, dichter Dornbusch", "Staubiger Dornbusch", "19 16", "15", "Im trockenen Chaco im Nordwesten wächst nur niedriger, stacheliger Wald.", "m:savanna", [wp("Gran_Chaco"), ...PY]],
  ]),
  ...rows("UY", [
    ["landscape", "rice", "Flache Reisfelder mit kleinen Dämmen", "Reisfelder", "TT", "RO CL AR SA TA RV", "Über 70 Prozent des Reises wachsen im Osten, am meisten in Treinta y Tres.", "MY:landscape:paddy", UY],
    ["landscape", "crops", "Lange Felder mit Getreide und Soja", "Lange Felder", "SO CO", "RN PA SJ FS FD", "Der Südwesten mit Soriano und Colonia hat den besten Boden. Sonst sieht man vor allem Weiden.", "AR:landscape:pampa", UY],
    ["landscape", "forest", "Plantagen aus Eukalyptus und Kiefern", "Eukalyptus und Kiefern", "RV TA", "PA RN DU FD LA CL RO MA TT SO", "Im Nordosten stehen die meisten Holzplantagen, die Bäume in geraden Reihen.", "m:eucalyptus", UY],
    ["landscape", "palms", "Weide mit vielen einzelnen Palmen", "Palmen auf der Weide", "RO", "TT MA PA RN CL", "Die Palmenhaine von Rocha im Südosten sind einmalig im Land.", "m:palmgrass", [wp("Rocha_Department"), wp("Butia_odorata")]],
  ]),
];

/* ---------- Mittelamerika ---------- */
const PAN = [GP("n_america/panama")];
const centralAmerica = [
  ...rows("PA", [
    ["pole", "plate-west", "Mastplakette quer, breiter als hoch", "Plakette quer", "2 4 6 7 9", "8 1 NB 3", "Westlich von Panama-Stadt sind die Schilder an den Masten quer befestigt.", "m:plate-wide", PAN, "Quer: weiter westlich."],
    ["pole", "plate-east", "Mastplakette hochkant, höher als breit", "Plakette hochkant", "8 5", "3 EM KY", "In Panama-Stadt und östlich davon sind die Schilder an den Masten hochkant befestigt, wohl auch rund um Colón.", "m:plate-tall", PAN, "Hochkant: Hauptstadt und Osten."],
    ["landscape", "highlands", "Grüne Hänge an einem Vulkan mit schwarzen Felsbrocken", "Schwarze Felsbrocken", "4", "1 NB", "Um den Vulkan Barú ganz im Westen liegen grosse, runde, schwarze Steine.", "m:lava", [wp("Volc%C3%A1n_Bar%C3%BA"), ...PAN]],
    ["landscape", "dry", "Trockenes, gelbes Weideland", "Trockenes Weideland", "7 6", "2 9 4", "Die Halbinsel Azuero im Süden ist der trockenste Teil von Panama.", "m:savanna", [wp("Azuero_Peninsula")]],
  ]),
  ...rows("CR", [
    ["landscape", "dry", "Trockenes, gelbes Weideland mit einzelnen Bäumen", "Trockenes Weideland", "G", "P A", "Guanacaste im Nordwesten hat eine lange Trockenzeit. Sonst ist das Land fast immer grün.", "m:savanna", [wp("Guanacaste_Province")]],
    ["landscape", "banana", "Bananenstauden in Reihen, oft mit blauen Säcken", "Bananen", "L", "H P A C", "In der flachen, nassen Karibikebene von Limón werden Bananen angebaut. Blaue Säcke schützen die Früchte.", "TR:landscape:banana", [wp("Lim%C3%B3n_Province")]],
    ["landscape", "oilpalm", "Ölpalmen in Reihen", "Ölpalmen", "P", "L A H G SJ", "Die grossen Palmölplantagen liegen an der südlichen Pazifikküste in Puntarenas.", "MX:landscape:oilpalm", [wp("Puntarenas_Province")]],
    ["landscape", "coffee", "Kaffeesträucher an Hügeln", "Kaffee", "SJ C A H", "P G", "Kaffee wächst im kühlen Hochland rund um San José.", "MX:landscape:coffee", [wp("Coffee_production_in_Costa_Rica")]],
    ["landscape", "pineapple", "Ananas auf flachen Feldern", "Ananas", "A", "H L P G SJ", "Der Norden von Alajuela ist das wichtigste Ananasgebiet.", "m:pineapple", [wp("Alajuela_Province")]],
  ]),
  ...rows("GT", [
    ["landscape", "cane", "Zuckerrohr in einer heissen Ebene, dahinter Vulkane", "Zuckerrohr", "ES", "SU RE SR SM JU", "In der Küstenebene von Escuintla im Süden wächst der meiste Zucker.", "MX:landscape:sugarcane", [GP("n_america/guatemala")]],
    ["landscape", "peten", "Flacher Urwald und gerodete Weiden, weisse Erde", "Flacher Urwald", "PE", "IZ AV QC", "Petén ist der flache, dünn besiedelte Norden. Der Boden besteht aus hellem Kalk.", "m:jungle", [wp("Pet%C3%A9n_Department"), GP("n_america/guatemala")]],
    ["landscape", "dry", "Trockenes Tal mit Kakteen", "Trocken mit Kakteen", "ZA PR", "CQ JA BV JU QC HU", "Das Tal des Río Motagua im Osten ist sehr trocken.", "CL:landscape:quisco", [wp("Motagua_River"), wp("Zacapa_Department")]],
    ["landscape", "atitlan", "Grosser See zwischen Vulkanen", "See zwischen Vulkanen", "SO", "GU", "Der Atitlán-See liegt in Sololá, umgeben von drei Vulkanen.", "m:volcanolake", [wp("Lake_Atitl%C3%A1n")]],
  ]),
  ...rows("DO", [
    ["landscape", "cane", "Zuckerrohr in einer flachen Ebene", "Zuckerrohr", "23 12", "08 11 29 32 30 03 04 21 10", "Der Südosten rund um San Pedro de Macorís ist das Zuckergebiet.", "BR:landscape:cane", [wp("San_Pedro_de_Macor%C3%ADs_Province"), wp("La_Romana_Province")]],
    ["landscape", "dry", "Trockene Ebene mit hohen Kakteen", "Trocken mit Kakteen", "15 16 10", "03 04 02 27 05 26 17 22", "Der Nordwesten bei Monte Cristi und der Südwesten sind sehr trocken.", "CL:landscape:quisco", [wp("Monte_Cristi_Province"), wp("Pedernales_Province")]],
    ["landscape", "rice", "Überflutete Reisfelder", "Reisfelder", "06 24 14", "27 15 13 19 28 22 25 02 29 26", "Reis wächst im breiten, grünen Tal des Cibao im Norden.", "MY:landscape:paddy", [wp("Cibao")]],
    ["landscape", "coconut", "Hügel voller Kokospalmen", "Kokospalmen", "20", "14 11 30 08 09 18", "Die Halbinsel Samaná im Nordosten ist dicht mit Kokospalmen bewachsen.", "MX:landscape:coconut", [wp("Saman%C3%A1_Province")]],
  ]),
];

/* ---------- West- und Mitteleuropa ---------- */
const UKR = [wp("Great_Britain_road_numbering_scheme"), wp("Road_signs_in_the_United_Kingdom")];
const uk = (d: string, regions: string, also: string, where: string): Row => ["road", `a${d}`, `Strassennummer beginnt mit ${d}`, `A${d}23`, regions, `${also} Nordirland`, `In England, Wales und Schottland beginnen die Nummern ${where} mit einer ${d}. Kurze Nummern sind Hauptstrassen und reichen oft weiter. In Nordirland gilt die Regel nicht.`, `m:uk-${d}`, UKR];
const westEurope = [
  ...rows("GB", [
    uk("1", "Ostengland Nordostengland", "Yorkshire_und_Humber East_Midlands London Schottland Südostengland", "östlich der Strasse A1 von London nach Edinburgh"),
    uk("2", "Südostengland", "London", "südöstlich von London zwischen den Strassen A2 und A3"),
    uk("3", "Südwestengland", "Südostengland London", "zwischen den Strassen A3 und A4 im Süden und Südwesten"),
    uk("4", "Wales West_Midlands Südwestengland", "Südostengland London East_Midlands Ostengland Nordwestengland", "zwischen den Strassen A4 und A5 in Wales und in den West Midlands"),
    uk("5", "Nordwestengland", "West_Midlands East_Midlands Wales Ostengland Südostengland London Yorkshire_und_Humber", "zwischen den Strassen A5 und A6 in Nordwales und im Nordwesten"),
    uk("6", "Yorkshire_und_Humber", "East_Midlands Nordwestengland Nordostengland Schottland Ostengland West_Midlands London", "zwischen den Strassen A6 und A1 in der Mitte Nordenglands"),
    uk("7", "Schottland", "Nordwestengland Nordostengland", "im Süden Schottlands bis Glasgow und Edinburgh"),
    uk("8", "Schottland", "", "im Westen Schottlands und auf den Inseln"),
    uk("9", "Schottland", "", "im Osten und Norden Schottlands"),
    ["script", "welsh", "ARAF neben SLOW auf der Strasse", "ARAF", "Wales", "", "In Wales ist alles zweisprachig. ARAF heisst langsam.", "m:araf", [wp("Bilingual_signage"), wp("Welsh_language")], "ARAF: Wales."],
    ["object", "passing", "Schmale Strasse mit Schild «Passing place»", "Passing place", "Schottland", "Wales Südwestengland Nordwestengland Yorkshire_und_Humber Nordostengland", "Im Norden und Westen Schottlands gibt es viele Strassen mit nur einer Spur und Ausweichstellen.", "m:passing", [wp("Single-track_road")]],
    ["landscape", "walls", "Grüne Weiden mit langen Mauern aus losen Steinen", "Mauern aus losen Steinen", "Yorkshire_und_Humber Nordwestengland", "East_Midlands Nordostengland Südwestengland Wales Schottland Nordirland West_Midlands", "In den Yorkshire Dales und im Lake District trennen Steinmauern die Weiden statt Hecken.", "m:stonewall", [wp("Dry_stone"), wp("Yorkshire_Dales")]],
    ["landscape", "fens", "Völlig flache, dunkle Äcker mit Gräben", "Flach mit Gräben", "Ostengland", "East_Midlands Yorkshire_und_Humber Südwestengland", "Die Fens sind trockengelegtes Sumpfland und liegen teils unter dem Meeresspiegel.", "m:fens", [wp("The_Fens")]],
    ["landscape", "highlands", "Braune, baumlose Berge mit Heidekraut", "Braune Berge mit Heide", "Schottland", "Nordwestengland Wales Nordostengland Yorkshire_und_Humber Nordirland Südwestengland", "Die Highlands sind kahl, nass und fast leer.", "m:heather", [wp("Scottish_Highlands")]],
  ]),
  ...rows("IE", [
    ["script", "gaeltacht", "Ortsschild nur auf Irisch", "An Spidéal", "G DL KY", "CO MO MH WD", "Sonst stehen Orte auf Irisch und Englisch. Nur in den Gaeltacht-Gebieten, meist weit im Westen, fehlt das Englische.", "m:irish", [wp("Gaeltacht")]],
    ["landscape", "walls", "Kleine, steinige Weiden mit grauen Mauern", "Graue Steinmauern", "G CE", "MO DL SO KY RN LM", "In Connemara, auf den Aran-Inseln und im Burren liegen überall Steine.", "m:stonewall", [GP("europe/ireland"), wp("The_Burren")]],
    ["landscape", "bog", "Flaches, braunes Torfmoor", "Braunes Torfmoor", "OY", "LD WH KE RN G LS MO DL TA MH KY LM SO WW", "In der Mitte Irlands wurde Torf im grossen Stil abgebaut, vor allem in Offaly.", "m:bog", [wp("Bog_of_Allen"), wp("County_Offaly")]],
  ]),
  ...rows("CH", [
    ["script", "french", "Schilder auf Französisch", "Rue de la Gare", "VD GE NE JU FR VS", "BE", "Die Westschweiz spricht Französisch. In Freiburg, im Wallis und in Bern gibt es beide Sprachen.", "m:ch-fr", [wp("Languages_of_Switzerland")]],
    ["script", "italian", "Schilder auf Italienisch", "Via alla Chiesa", "TI", "GR", "Italienisch spricht man im Tessin und in den Südtälern Graubündens.", "m:ch-it", [wp("Languages_of_Switzerland")]],
    ["script", "romansh", "Schilder auf Rätoromanisch", "Vischnanca", "GR", "", "Vischnanca heisst Gemeinde. Rätoromanisch gibt es nur in Graubünden.", "m:ch-rm", [wp("Romansh_language")]],
    ["landscape", "palms", "Palmen und graue Häuser aus Stein", "Palmen und Steinhäuser", "TI", "GR VD VS", "Südlich der Alpen ist es mild. Die alten Häuser haben Dächer aus Steinplatten.", "m:ticino", [wp("Ticino"), wp("Trachycarpus_fortunei")]],
    ["landscape", "jura", "Weide mit einzelnen Fichten und Steinmauern", "Weide mit Fichten", "JU NE", "VD BE SO BL AG", "Auf den runden Höhen des Juras stehen grosse Fichten frei auf der Weide.", "m:jura", [wp("Franches-Montagnes_District"), wp("Jura_Mountains")]],
    ["landscape", "vineterraces", "Steile Rebhänge mit vielen kleinen Mauern", "Rebhänge mit Mauern", "VS VD", "NE GE TI BE GR ZH SH AG SG TG BL SZ LU FR", "Die grössten Rebhänge liegen im trockenen Wallis und im Lavaux über dem Genfersee.", "m:vineterrace", [wp("Swiss_wine"), wp("Lavaux")]],
  ]),
  ...rows("AT", [
    ["script", "wien", "Strassenschild mit einer Nummer vor dem Namen", "7., Lindengasse", "9", "", "In Wien steht die Nummer des Bezirks vor dem Strassennamen.", "m:wien", [wp("Districts_of_Vienna"), GP("europe/austria")]],
    ["landscape", "plain", "Flache Felder mit vielen Windrädern", "Flach mit Windrädern", "1 3", "9 6 4", "Der Osten ist flach und windig. Fast alle Windräder stehen im Burgenland und in Niederösterreich.", "m:turbines", [wp("Wind_power_in_Austria")]],
    ["landscape", "alps", "Hohe Berge und Holzhäuser mit Balkonen", "Hohe Berge", "7 5 8", "2 6 4 3", "Je weiter westlich, desto höher und enger wird es.", "m:chalet", [wp("Austrian_Alps")]],
    ["landscape", "pumpkin", "Felder mit gelben und grünen Kürbissen", "Kürbisfelder", "6", "1 3 2", "Aus den Kernen macht man das dunkle Kürbiskernöl der Steiermark.", "m:pumpkin", [wp("Pumpkin_seed_oil")]],
  ]),
  ...rows("BE", [
    ["script", "dutch", "Schilder nur auf Niederländisch", "Kerkstraat", "VWV VOV VAN VLI VBR", "BRU", "Flandern im Norden spricht Niederländisch.", "m:be-nl", [wp("Languages_of_Belgium")]],
    ["script", "french", "Schilder nur auf Französisch", "Rue de l’Église", "WHT WNA WLX WLG WBR", "BRU", "Wallonien im Süden spricht Französisch.", "m:be-fr", [wp("Languages_of_Belgium")]],
    ["script", "both", "Jedes Schild auf Französisch und Niederländisch", "Rue Haute · Hoogstraat", "BRU", "VBR VWV WHT WLG VLI VOV", "In Brüssel ist alles zweisprachig. Sonst gibt es das nur in wenigen Gemeinden an der Sprachgrenze.", "m:be-both", [wp("Municipalities_with_language_facilities")]],
    ["script", "german", "Schilder auf Deutsch", "Kirchstrasse", "WLG", "", "Im Osten der Provinz Lüttich, rund um Eupen und Sankt Vith, spricht man Deutsch.", "m:be-de", [wp("German-speaking_Community_of_Belgium")]],
    ["landscape", "ardennes", "Waldige Hügel und Häuser aus grauem Stein", "Waldige Hügel", "WLX WNA", "WLG WHT", "Die Ardennen liegen im Südosten. Flandern ist dagegen flach und aus Backstein gebaut.", "m:ardennes", [wp("Ardennes")]],
    ["landscape", "polder", "Ganz flache Weiden mit geraden Gräben", "Flach mit Gräben", "VWV", "VOV VAN", "Hinter der Küste liegen die Polder, trockengelegtes Land.", "m:fens", [wp("Polder"), wp("West_Flanders")]],
  ]),
  ...rows("NL", [
    ["script", "frisian", "Ortsschild auf Niederländisch und Friesisch", "Ljouwert", "FR", "GR", "Friesisch ist in Friesland zweite Amtssprache. In einigen Gemeinden steht es sogar zuerst.", "m:frisian", [wp("West_Frisian_language")]],
    ["landscape", "tulips", "Bunte Streifen aus Tulpen", "Tulpenfelder", "NH ZH FL", "NB GR DR ZE OV FR GE", "Die bekannten Felder liegen hinter den Dünen zwischen Den Haag und Den Helder und in Flevoland.", "m:tulips", [wp("Duin-_en_Bollenstreek"), wp("Flevoland")]],
    ["landscape", "hills", "Richtige Hügel", "Hügelland", "LI", "GE UT OV", "Nur ganz im Süden von Limburg gibt es Hügel und Strassen mit Steigung.", "m:rolling", [wp("South_Limburg_(Netherlands)")]],
    ["landscape", "greenhouses", "Gewächshäuser so weit man sieht", "Viele Gewächshäuser", "ZH", "NB LI NH FL GE ZE DR", "Das Westland zwischen Den Haag und Rotterdam ist fast ganz mit Glas überbaut.", "m:greenhouses", [wp("Westland_(region),_Netherlands")]],
    ["landscape", "heath", "Heide mit Sand und Kiefern", "Heide und Kiefern", "GE DR", "NB UT OV LI NH FR FL GR", "Sandige Heide gibt es auf der Veluwe in Gelderland und in Drenthe. Im Westen fehlt sie fast ganz.", "m:heath", [wp("Veluwe"), wp("Drenthe")]],
  ]),
];

/* ---------- Nordeuropa ---------- */
const EE_ROADS: [code: string, region: string, sign: string][] = [["11", "37", "Harju"], ["12", "39", "Hiiu"], ["13", "44", "Ida-Viru"], ["14", "49", "Jõgeva"], ["15", "51", "Järva"], ["16", "57", "Lääne"], ["17", "59", "Lääne-Viru"], ["18", "65", "Põlva"], ["19", "67", "Pärnu"], ["20", "70", "Rapla"], ["21", "74", "Saare"], ["22", "78", "Tartu"], ["23", "82", "Valga"], ["24", "84", "Viljandi"], ["25", "86", "Võru"]];
/** Seit der Reform von 2017 liegen einzelne Strassen in einem Nachbarkreis. Darum gelten die Nachbarn nie als falsch. */
const EE_NEAR: Record<string, string> = { "11": "44 59 51 70 57", "12": "57", "13": "59 49", "14": "59 44 51 84 78", "15": "37 59 49 84 67 70", "16": "37 70 67", "17": "37 44 49 51", "18": "78 86 82", "19": "57 70 51 84", "20": "37 57 67 51", "21": "57", "22": "49 84 82 65", "23": "84 78 65 86", "24": "67 51 49 78 82", "25": "82 65" };
const northEurope = [
  ...rows("EE", [
    ...EE_ROADS.map(([d, region, name]): Row => ["road", `n${d}`, `Fünfstellige Strassennummer beginnt mit ${d}`, `${d}123`, region, EE_NEAR[d], `Die ersten zwei Ziffern der kleinen Strassen stehen für den Kreis: ${d} ist ${name}. Die Nummer steht auf den Wegweisern und Kilometertafeln.`, `m:ee-${d}`, [wp("Highways_in_Estonia")]]),
    ["script", "russian", "Viele Schilder und Plakate auf Russisch", "Русский язык", "44", "37", "In Ida-Viru rund um Narwa und Kohtla-Järve sprechen die meisten Leute Russisch.", "m:russian", [wp("Ida-Viru_County")]],
    ["landscape", "alvar", "Karges Land mit Wacholderbüschen und Steinmauern", "Wacholder und Kalk", "74", "39 57 37 67", "Auf Saaremaa und Muhu liegt der Kalkstein fast an der Oberfläche.", "m:alvar", [wp("Saaremaa"), wp("Alvar")]],
  ]),
  ...rows("LV", [
    ["landscape", "lakes", "Hügel mit vielen kleinen Seen", "Viele kleine Seen", "Latgale", "Vidzeme", "Latgale im Südosten heisst auch Land der blauen Seen.", "RU:landscape:karelia", [wp("Latgale")]],
    ["landscape", "plain", "Flache, riesige Getreidefelder", "Flache Getreidefelder", "Zemgale", "Kurzeme Region_Riga", "Die Ebene von Zemgale südlich von Riga ist die Kornkammer des Landes.", "m:wheat", [wp("Semigallia")]],
    ["object", "turbines", "Windräder nahe am Meer", "Windräder am Meer", "Kurzeme", "Region_Riga", "Die Küste von Kurzeme im Westen ist am windigsten.", "m:turbines", [wp("Wind_power_in_Latvia")]],
  ]),
  ...rows("LT", [
    ["landscape", "spit", "Hohe Sanddünen und Kiefern zwischen zwei Gewässern", "Dünen und Kiefern", "KL", "", "Die Kurische Nehrung ist ein schmaler Streifen Sand im Kreis Klaipėda.", "m:dunepines", [wp("Curonian_Spit")]],
    ["landscape", "lakes", "Hügel, Wald und viele Seen", "Wald und Seen", "UT", "VL AL TE PN", "Der Nordosten um Utena hat am meisten Seen.", "RU:landscape:karelia", [wp("Auk%C5%A1taitija_National_Park"), wp("Utena_County")]],
    ["landscape", "pines", "Sandiger Boden und lange Kiefernwälder", "Kiefern auf Sand", "AL", "VL UT KL KU TA", "Ganz im Süden liegt Dzūkija, das waldreichste Gebiet.", "RU:landscape:sandroad", [wp("Dz%C5%ABkija_National_Park")]],
  ]),
  ...rows("FI", [
    ["script", "swedish", "Schwedischer Name steht oben oder allein", "Närpes", "12", "18 19 07", "Oben steht die Sprache der Mehrheit. An der Westküste in Österbotten ist das oft Schwedisch.", "m:swedish", [wp("List_of_Swedish-speaking_and_bilingual_municipalities_of_Finland")]],
    ["script", "sami", "Schilder zusätzlich auf Samisch", "Anár", "10", "", "Samisch steht nur ganz im Norden von Lappland auf Schildern, bis zu vier Sprachen übereinander.", "m:sami", [wp("S%C3%A1mi_languages"), wp("Inari,_Finland")]],
    ["landscape", "flat", "Flache Felder mit vielen kleinen Holzscheunen", "Flach mit Scheunen", "03 12", "14 07 17 10", "Ostbottnien im Westen ist flach. Auf den Wiesen stehen alte Heuscheunen.", "m:barns", [GP("europe/finland"), wp("Ostrobothnia_(historical_province)")]],
    ["landscape", "lakes", "Wald und immer wieder grosse Seen", "Viele grosse Seen", "04 08 15", "02 13 11 16 06 09 05", "Die Seenplatte liegt im Südosten und in der Mitte. An der Westküste gibt es kaum Seen.", "RU:landscape:karelia", [wp("Finnish_Lakeland")]],
    ["object", "reindeer", "Warnschild mit Rentier", "Achtung Rentiere", "10", "05 14", "Rentiere laufen in Lappland und im Norden von Nordösterbotten und Kainuu frei herum.", "m:reindeer", [wp("Reindeer_in_Finland"), GP("europe/finland")]],
  ]),
  ...rows("SE", [
    ["landscape", "skane", "Offene Felder ohne Wald", "Offene Felder", "M", "N H I E O K U C", "Skåne ganz im Süden sieht fast wie Dänemark aus. Sonst ist Schweden meist Wald.", "m:wheat", [GP("europe/sweden")]],
    ["landscape", "alvar", "Karge Steppe auf Kalkstein mit Mauern", "Karge Kalksteppe", "H I", "O", "Die Insel Öland gehört zu Kalmar. Ihr Süden heisst Stora Alvaret. Auch Gotland ist aus Kalk.", "m:alvar", [wp("Stora_Alvaret"), GP("europe/sweden")]],
    ["object", "windmill", "Viele kleine Windmühlen aus Holz", "Kleine Holzwindmühlen", "H", "I M", "Auf Öland stehen Hunderte kleine Bockwindmühlen, oft in Reihen.", "m:windmill", [wp("%C3%96land")]],
    ["object", "reindeer", "Rentiere und Warnungen vor Rentieren", "Rentiere", "BD AC Z", "W Y", "Rentiere gibt es nur im Norden und im Gebirge.", "m:reindeer", [wp("Reindeer_herding"), GP("europe/sweden")]],
    ["landscape", "stonewalls", "Wald mit Steinmauern und roten Häusern", "Wald mit Steinmauern", "G F", "H K O N M", "In Småland haben die Bauern Steine aus den Feldern zu langen Mauern geschichtet.", "m:redhouse", [wp("Sm%C3%A5land")]],
    ["script", "finnish", "Ortsschild auf Schwedisch, Finnisch und Samisch", "Kiruna · Giron · Kiiruna", "BD", "AC Z", "Ganz im Norden stehen bis zu drei Sprachen auf dem Schild. In Norrbotten kommt Finnisch dazu.", "m:kiruna", [wp("Kiruna"), wp("Me%C3%A4nkieli")]],
  ]),
  ...rows("NO", [
    ["script", "sami", "Ortsschild auch auf Samisch", "Kárášjohka", "20 19", "18 50", "Samische Namen haben Buchstaben wie á, č, š und đ. Am häufigsten sind sie in der Finnmark.", "m:sami-no", [wp("Northern_S%C3%A1mi")]],
    ["landscape", "tundra", "Kahles, flaches Land ohne Bäume", "Kahles Hochland", "20", "19 18 46 34 06 11 08", "In der Finnmark liegt die Baumgrenze fast auf Meereshöhe.", "m:tundra", [wp("Finnmark")]],
    ["object", "stockfish", "Holzgestelle voller getrockneter Fische", "Gestelle mit Stockfisch", "18", "19 20", "Auf den Lofoten in Nordland trocknet im Frühling der Kabeljau.", "m:stockfish", [wp("Stockfish"), wp("Lofoten")]],
    ["landscape", "jaeren", "Flache Weiden mit Steinmauern am Meer", "Flach mit Steinmauern", "11", "42 07 01", "Jæren südlich von Stavanger ist eine der wenigen Ebenen des Landes.", "m:stonewall", [wp("J%C3%A6ren")]],
    ["landscape", "fruit", "Obstbäume an einem steilen Fjord", "Obstbäume am Fjord", "46", "08 11 06", "Am Hardangerfjord und am Sognefjord wachsen Äpfel und Kirschen.", "m:fjordfruit", [wp("Hardanger")]],
    ["landscape", "grain", "Breite Getreidefelder auf sanften Hügeln", "Breite Getreidefelder", "34 02 01", "07 50 06 08", "Der Südosten hat den besten Ackerboden. An der Westküste ist es dafür zu steil.", "m:wheat", [wp("Hedmarken"), wp("Akershus")]],
  ]),
  ...rows("DK", [
    ["object", "smokehouse", "Hohe, weisse Schornsteine einer Räucherei", "Weisse Schornsteine", "84", "", "Auf der Insel Bornholm räuchert man Heringe. Die Insel gehört zur Hauptstadtregion.", "m:smokehouse", [wp("Bornholm")]],
    ["landscape", "dunes", "Grosse Sanddünen mit hartem Gras", "Grosse Dünen", "81", "82 83", "Die Dünen an der Nordseeküste Jütlands sind im Norden am höchsten.", "m:dunes-sea", [wp("R%C3%A5bjerg_Mile")]],
    ["landscape", "heath", "Heide und Nadelwald auf Sand", "Heide auf Sand", "82", "81 83", "Der Westen Jütlands hat sandigen Boden. Die Inseln im Osten sind fruchtbarer.", "m:heath", [wp("Jutland")]],
    ["landscape", "chalk", "Weisse Felsen am Meer", "Weisse Felsen", "85", "81", "Die Kreideklippen von Møn und Stevns liegen in der Region Seeland.", "m:chalk", [wp("M%C3%B8ns_Klint"), wp("Stevns_Klint")]],
  ]),
  ...rows("IS", [
    ["landscape", "blacksand", "Schwarze Sandebene mit Gletscher dahinter", "Schwarze Sandebene", "8", "7", "Flüsse aus dem Vatnajökull haben im Süden riesige Ebenen aus schwarzem Sand gebildet.", "m:blacksand", [wp("Skei%C3%B0ar%C3%A1rsandur"), wp("Vatnaj%C3%B6kull")]],
    ["landscape", "lava", "Flaches Lavafeld mit grauem Moos", "Lavafeld mit Moos", "2 8", "1 3 6", "Die Halbinsel Reykjanes beim Flughafen besteht fast nur aus Lava.", "m:lava", [wp("Southern_Peninsula_(Iceland)")]],
    ["landscape", "fjords", "Lange Fjorde mit oben flachen Bergen", "Berge oben flach", "4", "7 6 5 3", "Die Westfjorde sind alt und vom Eis geschliffen. Die Berge sehen wie abgeschnitten aus.", "m:tablefjord", [wp("Westfjords")]],
    ["landscape", "greenhouses", "Leuchtende Gewächshäuser und Dampf", "Gewächshäuser und Dampf", "8", "3 1", "In Hveragerði und Reykholt im Süden heizt heisses Wasser die Gewächshäuser.", "m:greenhouses", [wp("Hverager%C3%B0i")]],
    ["landscape", "birch", "Grösserer Wald", "Richtiger Wald", "7", "6 3 8 1", "Hallormsstaður im Osten ist der grösste Wald im sonst fast baumlosen Land.", "m:birch", [wp("Hallormssta%C3%B0ask%C3%B3gur")]],
  ]),
];

/* ---------- Osteuropa ---------- */
const eastEurope = [
  ...rows("PL", [
    ["script", "kashubian", "Ortsschild auf Polnisch und Kaschubisch", "Kartuzy · Kartuzë", "PM", "", "Kaschubisch spricht man westlich von Danzig. Typisch sind Buchstaben wie ë, ô und ã.", "m:kashubian", [wp("Bilingual_communes_in_Poland")]],
    ["script", "german", "Ortsschild auf Polnisch und Deutsch", "Opole · Oppeln", "OP", "SL", "Im Gebiet Opole lebt eine deutsche Minderheit.", "m:pl-german", [wp("Bilingual_communes_in_Poland")]],
    ["landscape", "lakes", "Hügel mit vielen grossen Seen", "Viele Seen", "WN", "PM ZP PD WP LB KP", "Masuren im Nordosten ist die bekannteste Seenplatte.", "RU:landscape:karelia", [wp("Masurian_Lake_District"), GP("europe/poland")]],
    ["landscape", "hops", "Hohe Stangen mit Drähten für Hopfen", "Hopfen", "LU", "WP DS OP KP MZ SL", "Der meiste Hopfen wächst westlich von Lublin.", "m:hops", [GP("europe/poland"), wp("Lublin_Voivodeship")]],
    ["landscape", "tatra", "Holzhäuser mit steilen Dächern vor Bergen", "Holzhäuser vor Bergen", "MA", "PK SL", "Rund um Zakopane bauen die Leute aus dicken Balken mit sehr steilem Dach.", "m:zakopane", [wp("Zakopane_Style_architecture"), GP("europe/poland")]],
    ["landscape", "coal", "Fördertürme und Halden zwischen Häusern", "Fördertürme", "SL", "MA LU DS", "Oberschlesien um Kattowitz ist das grosse Kohlerevier.", "m:mine", [wp("Upper_Silesian_Coal_Basin"), GP("europe/poland")]],
    ["landscape", "apples", "Lange Reihen von Apfelbäumen", "Apfelbäume", "MZ", "SK LU LD PK WP MA", "Rund um Grójec südlich von Warschau liegt das grösste Obstgebiet.", "JP:landscape:apple", [wp("Gr%C3%B3jec"), GP("europe/poland")]],
  ]),
  ...rows("CZ", [
    ["landscape", "vines", "Weinreben und kleine Kellerhäuser", "Weinreben", "JM", "ZL US ST PR", "Über 90 Prozent der Reben stehen in Südmähren.", "m:vines", [wp("Moravia_wine_region")]],
    ["landscape", "hops", "Hohe Stangen mit Drähten für Hopfen", "Hopfen", "US", "ST OL PL LI ZL KA", "Der berühmte Hopfen kommt aus Žatec im Nordwesten.", "m:hops", [wp("Saaz_hops")]],
    ["landscape", "ponds", "Flaches Land mit vielen Fischteichen", "Viele Fischteiche", "JC", "VY PA ST PL JM", "Rund um Třeboň in Südböhmen wurden im Mittelalter Hunderte Teiche angelegt.", "RU:landscape:karelia", [wp("T%C5%99ebo%C5%88_Basin")]],
    ["landscape", "coal", "Offene Kohlegruben und Kraftwerke vor steilen Bergen", "Grosse Kohlegrube", "US", "KA", "Am Fuss des Erzgebirges wird Braunkohle im Tagebau abgebaut.", "m:mine", [wp("Most_(Most_District)")]],
  ]),
  ...rows("SK", [
    ["script", "hungarian", "Ortsschild auf Slowakisch und Ungarisch", "Komárno · Komárom", "NI TA", "BC KI BL", "Im Süden an der Donau lebt eine grosse ungarische Minderheit.", "m:sk-hungarian", [wp("Hungarians_in_Slovakia")]],
    ["landscape", "tatra", "Hohe, spitze Berge hinter einer Ebene", "Spitze Berge", "PV", "ZI", "Die Hohe Tatra steht ohne Vorberge über der Ebene von Poprad.", "m:snowpeaks", [wp("High_Tatras")]],
    ["landscape", "plain", "Ganz flache, grosse Felder", "Flache Felder", "TA NI", "BL KI", "Die Donauebene im Südwesten ist die Kornkammer. Der Rest ist meist bergig.", "m:wheat", [wp("Danubian_Lowland")]],
  ]),
  ...rows("SI", [
    ["script", "italian", "Schilder auf Slowenisch und Italienisch", "Koper · Capodistria", "Obalno-kraška", "", "An der kurzen Küste ist Italienisch zweite Amtssprache.", "m:si-italian", [wp("Slovene_Istria")]],
    ["script", "hungarian", "Schilder auf Slowenisch und Ungarisch", "Lendava · Lendva", "Pomurska", "", "Ganz im Osten an der Grenze zu Ungarn stehen beide Sprachen.", "m:si-hungarian", [wp("Lendava")]],
    ["landscape", "alps", "Hohe Alpen und Holzgestelle für Heu", "Hohe Alpen", "Gorenjska", "Goriška Savinjska Koroška Osrednjeslovenska", "Rund um Bled und den Triglav im Nordwesten liegen die höchsten Berge.", "m:chalet", [wp("Upper_Carniola"), wp("Julian_Alps")]],
    ["landscape", "karst", "Helle Steinhäuser und karger Kalkboden", "Helle Steinhäuser", "Obalno-kraška", "Goriška Notranjsko-kraška", "Das Wort Karst kommt von der Gegend hinter Triest. Häuser und Mauern sind aus Kalkstein.", "m:karst", [wp("Karst_Plateau_(Italy-Slovenia)")]],
    ["landscape", "flat", "Flache Felder und lange Dörfer", "Flache Felder", "Pomurska", "Podravska Posavska", "Nur der Osten an der Mur ist richtig flach.", "m:wheat", [wp("Prekmurje")]],
    ["landscape", "hops", "Hohe Stangen mit Drähten für Hopfen", "Hopfen", "Savinjska", "Podravska Koroška Pomurska Posavska", "Das Tal der Savinja bei Žalec ist das Hopfengebiet.", "m:hops", [wp("%C5%BDalec")]],
  ]),
  ...rows("HU", [
    ["landscape", "tanya", "Einzelne weisse Bauernhöfe auf flachem Sand", "Einzelhöfe auf Sand", "Südliche_Grosse_Tiefebene", "Nördliche_Grosse_Tiefebene Mittelungarn", "Zwischen Donau und Theiss stehen Tausende Höfe allein auf dem flachen, sandigen Land. Man nennt sie Tanya.", "m:tanya", [wp("Kiskuns%C3%A1g"), wp("Great_Hungarian_Plain")]],
    ["landscape", "hills", "Bewaldete Berge", "Bewaldete Berge", "Nordungarn", "Mitteltransdanubien Südtransdanubien Mittelungarn Westtransdanubien", "Im Norden liegen mit Mátra und Bükk die höchsten Berge.", "m:rolling", [wp("North_Hungarian_Mountains")]],
    ["landscape", "balaton", "Sehr grosser See mit Badeorten", "Sehr grosser See", "Mitteltransdanubien Südtransdanubien", "Westtransdanubien", "Der Plattensee trennt die beiden Regionen. Im Norden stehen Hügel mit Reben, das Südufer ist flach.", "m:lakeshore", [wp("Lake_Balaton")]],
    ["landscape", "greenhouses", "Viele Folientunnel für Paprika und Gemüse", "Viele Folientunnel", "Südliche_Grosse_Tiefebene", "Nördliche_Grosse_Tiefebene Mittelungarn", "Rund um Szeged und Szentes wachsen Paprika und Gemüse unter Folie.", "m:tunnels", [wp("Szentes")]],
  ]),
  ...rows("HR", [
    ["script", "italian", "Schilder auf Kroatisch und Italienisch", "Pula · Pola", "18", "08", "Istrien ist zweisprachig.", "m:hr-italian", [wp("Istria_County")]],
    ["landscape", "karst", "Kahle, weisse Kalkberge am blauen Meer", "Weisse Berge am Meer", "13 15 17 19", "08 09 18", "Dalmatien ist trocken und steinig. Hinter der Küste stehen kahle Berge.", "m:adriatic", [wp("Dalmatia"), wp("Dinaric_Alps")]],
    ["landscape", "plain", "Flache, grosse Felder mit Mais und Weizen", "Flache Felder", "14 16", "12 10 11 07 06 20 05 03", "Slawonien im Osten gehört zur ungarischen Tiefebene.", "NZ:landscape:maize", [wp("Slavonia")]],
    ["landscape", "lika", "Weite Hochebene zwischen Bergen, kaum Häuser", "Weite Hochebene", "09", "04 08 13 15 17", "Die Lika ist die am dünnsten besiedelte Gegend des Landes.", "RU:landscape:altai", [wp("Lika")]],
  ]),
  ...rows("RO", [
    ["script", "hungarian", "Ortsschild auf Rumänisch und Ungarisch", "Miercurea Ciuc · Csíkszereda", "HR CV", "MS CJ BH SM SJ BV BN AR MM AB HD TM SB BC CS", "Im Szeklerland in der Mitte spricht die Mehrheit Ungarisch.", "m:ro-hungarian", [wp("Sz%C3%A9kely_Land")]],
    ["object", "woodchurch", "Holzkirche mit sehr spitzem, hohem Turm", "Spitze Holzkirche", "MM", "SJ SM BN CJ SV BH", "Die Holzkirchen der Maramureș ganz im Norden gehören zum Welterbe.", "m:woodchurch", [wp("Wooden_churches_of_Maramure%C8%99")]],
    ["object", "saxon", "Alte Kirche hinter einer dicken Wehrmauer", "Kirche mit Wehrmauer", "SB BV", "MS AB HD CV HR BN VL", "Siebenbürger Sachsen haben ihre Dorfkirchen im Mittelalter befestigt.", "m:fortchurch", [wp("Villages_with_fortified_churches_in_Transylvania")]],
    ["object", "turbines", "Viele Windräder auf trockenen Hügeln", "Viele Windräder", "CT TL", "GL BR BZ IS VS CS VN", "Die Dobrudscha am Schwarzen Meer ist das windigste Gebiet.", "m:turbines", [wp("F%C3%A2nt%C3%A2nele-Cogealac_Wind_Farm"), GP("europe/romania")]],
    ["landscape", "plain", "Flaches Land mit riesigen Sonnenblumenfeldern", "Flache Sonnenblumenfelder", "TR CL IL", "BR GR OT DJ CT GL BZ IF TM AR AG DB PH VS BT IS MH TL VN CS BH SM", "Der Bărăgan und die übrige Walachei im Süden sind ganz flach.", "TR:landscape:sunflower", [wp("B%C4%83r%C4%83gan_Plain"), GP("europe/romania")]],
  ]),
  ...rows("BG", [
    ["landscape", "rose", "Lange Reihen von Rosenbüschen", "Rosenfelder", "24 16", "26 13 20", "Das Rosental liegt in der Mitte des Landes zwischen Balkan und Sredna Gora.", "m:roses", [wp("Rose_Valley,_Bulgaria")]],
    ["landscape", "dobruja", "Riesige, baumlose Felder mit Windrädern", "Riesige Felder", "08", "19 03 18 17 27 25 15 02 05 06 12 04", "Die Dobrudscha im Nordosten ist die Kornkammer Bulgariens.", "m:turbines", [wp("Dobrudzha")]],
    ["object", "minaret", "Dörfer mit Minaretten an grünen Hängen", "Minarette", "09 21", "17 25 27 26 01 13 16 18 19 08 03 02 20", "In den Rhodopen im Süden und im Nordosten leben viele Muslime.", "m:minaret", [wp("Islam_in_Bulgaria"), wp("Kardzhali_Province")]],
  ]),
  ...rows("UA", [
    ["landscape", "carpathians", "Grüne Berge und Holzkirchen", "Grüne Berge", "21 26", "46 77", "Die Karpaten liegen ganz im Südwesten. Sonst ist das Land fast flach.", "m:rolling", [wp("Ukrainian_Carpathians"), GP("europe/ukraine")]],
    ["landscape", "sunflower", "Riesige Sonnenblumenfelder auf flachem, trockenem Land", "Riesige Sonnenblumenfelder", "23 35 48", "65 51 12 63 14 09 53 71 59 05 43 74 32", "Die Steppe im Süden und Osten ist Sonnenblumenland, mit Baumreihen zwischen den Feldern.", "TR:landscape:sunflower", [GP("europe/ukraine"), wp("Agriculture_in_Ukraine")]],
    ["landscape", "polesia", "Kiefernwald auf Sand", "Kiefern auf Sand", "18 07 56", "74 32 30 59 46", "Polesien im Nordwesten ist sandig, sumpfig und voller Wald.", "RU:landscape:sandroad", [wp("Polesia"), GP("europe/ukraine")]],
    ["landscape", "terrikon", "Spitze Halden aus dunklem Gestein", "Spitze Halden", "14 09", "12 46 07", "Die Kegel stammen aus den Kohlegruben im Donbass.", "m:spoiltip", [wp("Donbas"), GP("europe/ukraine")]],
    ["script", "hungarian", "Schilder auf Ukrainisch und Ungarisch", "Берегове · Beregszász", "21", "", "In Transkarpatien an der ungarischen Grenze stehen beide Sprachen.", "m:ua-hungarian", [wp("Berehove")]],
  ]),
];

/* ---------- Südeuropa und Kaukasus ---------- */
const southEurope = [
  ...rows("GR", [
    ["landscape", "cotton", "Baumwolle auf flachen Feldern", "Baumwolle", "E", "A B C H G", "Die Ebene von Thessalien in der Mitte ist das grosse Ackerland.", "TR:landscape:cotton", [wp("Thessalian_plain"), GP("europe/greece")]],
    ["object", "whitehouses", "Weisse Häuser wie Würfel mit blauen Türen", "Weisse Würfelhäuser", "L", "K M A1 F J H", "So baut man auf den Kykladen in der südlichen Ägäis.", "TR:landscape:whitehouses", [wp("Cyclades")]],
    ["object", "greenhouses", "Folientunnel dicht an dicht am Meer", "Viele Folientunnel", "M", "J G B L D", "An der Südküste Kretas bei Ierapetra liegt alles unter Folie.", "m:tunnels", [wp("Ierapetra"), GP("europe/greece")]],
    ["object", "slate", "Graue Steinhäuser mit Dächern aus Steinplatten", "Graue Steinhäuser", "D", "C E J G H", "Die Zagoria-Dörfer in Epirus sind ganz aus grauem Stein.", "m:slatehouse", [wp("Zagori"), GP("europe/greece")]],
    ["object", "minaret", "Dörfer mit Minaretten", "Minarette", "A", "L C B D M K E", "In Thrakien ganz im Nordosten lebt eine muslimische Minderheit.", "m:minaret", [wp("Muslim_minority_of_Greece")]],
    ["landscape", "peaches", "Pfirsichbäume in geraden Reihen", "Pfirsichbäume", "B", "C E J", "Die Ebene um Veria und Naoussa in Zentralmakedonien ist das Pfirsichgebiet.", "TR:landscape:apricot", [wp("Imathia"), GP("europe/greece")]],
  ]),
  ...rows("AL", [
    ["script", "greek", "Schilder auf Albanisch und Griechisch", "Dervican · Δερβιτσάνη", "05", "12 06", "Ganz im Süden rund um Gjirokastra lebt eine griechische Minderheit.", "m:al-greek", [wp("Greeks_in_Albania")]],
    ["landscape", "alps", "Schroffe, graue Berge", "Schroffe Berge", "10 07", "09 08 06 03 11 05", "Die Albanischen Alpen liegen ganz im Norden.", "m:snowpeaks", [wp("Accursed_Mountains")]],
    ["landscape", "greenhouses", "Viele Folientunnel in einer flachen Ebene", "Viele Folientunnel", "04 01", "12 02 11", "Die Myzeqe-Ebene zwischen Fier und Berat ist das Gemüsegebiet.", "m:tunnels", [wp("Myzeqe")]],
    ["landscape", "riviera", "Steile Berge direkt am türkisblauen Meer", "Berge am Meer", "12", "", "Die Albanische Riviera liegt im Südwesten in Vlora. Weiter nördlich ist die Küste flach.", "m:adriatic", [wp("Albanian_Riviera")]],
  ]),
  ...rows("PT", [
    ["landscape", "cork", "Weite Weide mit Korkeichen, Stämme unten rot geschält", "Geschälte Korkeichen", "07 12", "02 14 15 05 08 06", "Der Alentejo im Süden liefert den meisten Kork.", "m:cork", [wp("Montado"), GP("europe/portugal")]],
    ["landscape", "eucalyptus", "Wald aus Eukalyptus", "Eukalyptuswald", "01 06", "13 10 14 16 03 11 15 18 05 08 02 12", "In der feuchten Mitte an der Küste wächst Eukalyptus für Papier.", "m:eucalyptus", [GP("europe/portugal")]],
    ["landscape", "douro", "Weinterrassen über einem tiefen Flusstal", "Weinterrassen", "17 18", "04 09 13", "Aus dem Tal des Douro kommt der Portwein.", "m:vineterrace", [wp("Douro_DOC"), GP("europe/portugal")]],
    ["object", "alentejo", "Niedrige weisse Häuser mit blauem oder gelbem Streifen", "Weiss mit blauem Streifen", "07 02 12", "15 14 08 11 10 05", "Im Alentejo malt man den Sockel und die Fenster farbig an.", "m:stripehouse", [wp("Alentejo")]],
    ["landscape", "granite", "Runde Granitblöcke und Häuser aus grauem Stein", "Granitblöcke", "09 05", "18 17 04 16 03 12 13", "Im Osten der Mitte, zum Beispiel in Monsanto, liegen riesige runde Felsen.", "m:granite", [wp("Monsanto_(Idanha-a-Nova)")]],
    ["landscape", "citrus", "Orangenbäume in Reihen", "Orangenbäume", "08", "15 02 14 11", "Die Algarve ganz im Süden ist das Orangengebiet.", "m:orange", [wp("Algarve"), GP("europe/portugal")]],
  ]),
  ...rows("GE", [
    ["script", "armenian", "Schilder auch auf Armenisch", "Ախալքալաք", "SJ", "KK TB", "In Dschawachetien rund um Achalkalaki leben vor allem Armenier.", "m:armenian", [wp("Armenians_in_Samtskhe%E2%80%93Javakheti")]],
    ["landscape", "tea", "Alte Teefelder an feuchten Hügeln", "Teefelder", "GU", "AJ SZ IM AB", "Der Westen am Schwarzen Meer ist warm und nass. Tee wächst vor allem in Gurien.", "TR:landscape:tea", [wp("Guria")]],
    ["landscape", "vines", "Weinreben vor einer langen Bergkette", "Weinreben", "KA", "KK SK IM RL MM", "Kachetien im Osten macht den meisten Wein. Dahinter steht der Kaukasus.", "m:vines", [wp("Kakheti")]],
    ["object", "towers", "Dörfer mit hohen, alten Wehrtürmen", "Alte Wehrtürme", "SZ", "MM RL KK", "Die Türme von Swanetien stehen hoch im Kaukasus.", "m:towers", [wp("Svaneti")]],
    ["landscape", "subtropic", "Palmen und dichter, feuchter Wald am Meer", "Palmen am Meer", "AJ", "GU SZ AB", "Batumi ist die regenreichste Stadt des Landes.", "RU:landscape:subtropic", [wp("Adjara")]],
  ]),
];

/* ---------- Asien ---------- */
const TWG = ["https://wiki.osgeo.org/wiki/Taiwan_Power_Company_grid"];
/** Feld des Netzes von Taipower, 80 mal 50 Kilometer: Anteile der Kreise aus den Karten der App berechnet. */
const TW_GRID: [letter: string, regions: string, also: string, where: string][] = [
  ["B", "TPQ TAO TPE", "KEE HSQ ILA", "im Nordwesten um Taipeh"], ["C", "TPQ ILA", "KEE TPE", "ganz im Nordosten"], ["D", "MIA HSZ", "HSQ TXG", "an der Westküste bei Hsinchu und Miaoli"], ["E", "ILA HSQ TAO MIA", "TPQ TXG HSZ HUA", "in den Bergen des Nordens"],
  ["G", "TXG CHA NAN MIA", "YUN", "rund um Taichung"], ["H", "HUA NAN TXG", "ILA MIA", "in den Bergen bis zur Küste von Hualien"], ["J", "YUN PEN", "CYQ TNN CHA", "an der Küste von Yunlin und auf Penghu"], ["K", "NAN YUN CYQ CHA", "CYI TNN KHH", "in der Mitte des Westens"],
  ["L", "HUA NAN", "TTT KHH", "an der mittleren Ostküste"], ["M", "TNN CYQ", "", "an der Küste nördlich von Tainan"], ["N", "TNN KHH CYQ", "TTT CYI NAN HUA", "im Hinterland von Tainan und Kaohsiung"], ["O", "HUA TTT", "KHH NAN", "an der Ostküste zwischen Hualien und Taitung"],
  ["P", "TNN KHH", "", "an der Küste bei Tainan"], ["Q", "KHH PIF TTT TNN", "", "rund um Kaohsiung"], ["R", "TTT", "", "um Taitung"], ["T", "PIF TTT", "KHH", "im Süden von Pingtung"], ["V", "PIF", "", "an der Südspitze"],
];
const asia = [
  ...rows("TW", [
    ...TW_GRID.map(([l, regions, also, where]): Row => ["pole", `grid-${l.toLowerCase()}`, `Nummer am Strommast beginnt mit ${l}`, `${l}1234 CD56`, regions, also, `Der erste Buchstabe nennt ein Feld von 80 mal 50 Kilometern. ${l} liegt ${where}. Vorne im Alphabet heisst Norden, hinten Süden.`, `m:tw-${l}`, TWG]),
    ["landscape", "eastcoast", "Steile, grüne Berge direkt am Meer", "Berge am Meer", "HUA TTT ILA", "PIF TPQ KEE", "An der Ostküste fallen die Berge direkt ins Meer. Der Westen ist flach und dicht bebaut.", "m:adriatic-green", [wp("Geography_of_Taiwan")]],
    ["landscape", "plain", "Flache Reisfelder", "Flache Reisfelder", "YUN CHA", "CYQ TNN PIF KHH TXG TAO ILA HSQ HUA MIA TTT CYI", "Die Chianan-Ebene und das Gebiet um Changhua im Westen sind die Reiskammer.", "MY:landscape:paddy", [wp("Chianan_Plain"), wp("Changhua_County")]],
  ]),
  ...rows("PH", [
    ["landscape", "riceterrace", "Reisterrassen an steilen Bergen", "Reisterrassen", "Cordillera_Administrative_Region", "Ilocos Cagayan_Valley Central_Visayas Western_Visayas Negros", "Die berühmten Terrassen von Banaue liegen in den Bergen im Norden von Luzon.", "m:riceterrace", [wp("Rice_Terraces_of_the_Philippine_Cordilleras")]],
    ["landscape", "banana", "Bananenstauden in Reihen, oft mit blauen Säcken", "Bananen", "Davao", "SOCCSKSARGEN Northern_Mindanao Caraga Bangsamoro Zamboanga_Peninsula", "Die Exportbananen kommen aus dem Süden von Mindanao.", "TR:landscape:banana", [wp("Davao_Region")]],
    ["landscape", "pineapple", "Ananas auf weiten Feldern", "Ananas", "Northern_Mindanao SOCCSKSARGEN", "CALABARZON Bicol Davao", "Grosse Plantagen gibt es in Bukidnon und in South Cotabato.", "m:pineapple", [wp("Bukidnon"), wp("South_Cotabato")]],
    ["landscape", "cane", "Zuckerrohr so weit man sieht", "Zuckerrohr", "Negros", "Western_Visayas Central_Luzon CALABARZON Northern_Mindanao Eastern_Visayas Central_Visayas Davao SOCCSKSARGEN Cagayan_Valley", "Über die Hälfte des Zuckers kommt von der Insel Negros.", "BR:landscape:cane", [wp("Negros_Occidental")]],
    ["landscape", "chocolate", "Viele gleich runde Hügel", "Runde, braune Hügel", "Central_Visayas", "", "Die Chocolate Hills auf Bohol werden in der Trockenzeit braun.", "m:chocolate", [wp("Chocolate_Hills")]],
    ["landscape", "plain", "Sehr breite, flache Reisebene", "Flache Reisebene", "Central_Luzon", "Cagayan_Valley Ilocos Western_Visayas SOCCSKSARGEN Bicol CALABARZON MIMAROPA Bangsamoro Eastern_Visayas", "Die grösste Ebene des Landes liegt nördlich von Manila.", "MY:landscape:paddy", [wp("Central_Luzon")]],
  ]),
  ...rows("BD", [
    ["landscape", "tea", "Teesträucher unter Schattenbäumen", "Tee unter Bäumen", "G", "B F", "Fast alle Teegärten liegen in den Hügeln von Sylhet im Nordosten.", "MY:landscape:tea", [wp("Tea_production_in_Bangladesh")]],
    ["landscape", "hills", "Steile, bewaldete Hügel", "Steile Hügel", "B", "G C", "Nur im Südosten bei Chittagong gibt es richtige Berge.", "m:rolling", [wp("Chittagong_Hill_Tracts")]],
    ["landscape", "mango", "Grosse Mangobäume in Reihen", "Mangobäume", "E", "F D", "Rajshahi im Westen ist für Mangos bekannt.", "m:mango", [wp("Rajshahi_Division")]],
    ["landscape", "shrimp", "Flache Becken mit Wasser neben Mangroven", "Flache Wasserbecken", "D", "B A", "Im Südwesten um Khulna züchtet man Garnelen, dahinter liegen die Sundarbans.", "m:ponds", [wp("Khulna_Division"), wp("Sundarbans")]],
  ]),
  ...rows("LK", [
    ["script", "tamil", "Tamil steht zuoberst", "யாழ்ப்பாணம்", "41 42 43 45", "44 51 53 52 23 81 62", "Im Norden und Osten ist Tamil die Hauptsprache und steht über dem Singhalesisch.", "m:tamil", [wp("Languages_of_Sri_Lanka"), wp("Northern_Province,_Sri_Lanka")]],
    ["landscape", "tea", "Teesträucher an steilen Hängen", "Teefelder", "23", "21 81 91 31 32 22 92 13", "Die höchsten Teegärten liegen in Nuwara Eliya im Hochland.", "ID:landscape:tea", [wp("Tea_production_in_Sri_Lanka")]],
    ["landscape", "coconut", "Kokospalmen in Reihen", "Kokospalmen", "61 62 12", "11 13 33 92 31 32 43 41 51 53 52 71", "Das Dreieck zwischen Kurunegala, Puttalam und Gampaha liefert die meisten Kokosnüsse.", "MX:landscape:coconut", [wp("Coconut_production_in_Sri_Lanka")]],
    ["landscape", "rice", "Weite, flache Reisfelder mit Stauseen", "Weite Reisfelder", "71 72", "52 33 61 53 51 44 42 22 82 43 45 62 81", "Die trockene Ebene in der Mitte des Nordens lebt von alten Stauseen.", "MY:landscape:paddy", [wp("North_Central_Province,_Sri_Lanka")]],
    ["landscape", "palmyra", "Fächerpalmen auf flachem, trockenem Land", "Fächerpalmen", "41", "42 43 45 44 51 53 62", "Die Palmyrapalme ist das Zeichen von Jaffna ganz im Norden.", "m:palmyra", [wp("Jaffna_District"), wp("Borassus_flabellifer")]],
  ]),
  ...rows("KH", [
    ["landscape", "rubber", "Kautschukbäume in Reihen, Rinde geritzt", "Kautschuk", "3 16", "10 11 6 19 18 2 13", "Auf der roten Erde im Osten bei Kampong Cham und in Ratanakiri stehen grosse Plantagen.", "m:rubber", [wp("Tboung_Khmum_province"), wp("Ratanakiri_province")]],
    ["landscape", "palms", "Reisfelder mit hohen Zuckerpalmen", "Reis und Zuckerpalmen", "21 14 20", "5 8 7 4 6 2 1 15 3 17 12 23 22", "Flache Reisfelder mit einzelnen Palmen sind im Süden rund um Takeo am dichtesten.", "m:paddypalm", [wp("Tak%C3%A9o_province"), GP("asia/cambodia")]],
    ["landscape", "hills", "Bewaldete Berge im Regenwald", "Bewaldete Berge", "9 11", "15 16 7 5 18 13 24", "Das Kardamomgebirge im Südwesten und Mondulkiri im Osten sind bergig. Die Mitte ist ganz flach.", "m:jungle-hills", [wp("Cardamom_Mountains"), wp("Mondulkiri_province")]],
  ]),
  ...rows("LA", [
    ["landscape", "karst", "Steile Felstürme aus Kalk", "Steile Kalkfelsen", "KH VI", "LP BL HO SV OU XA LM", "Bekannt sind Vang Vieng nördlich von Vientiane und Thakhek in der schmalen Mitte.", "m:karsttower", [wp("Vang_Vieng"), wp("Khammouane_province")]],
    ["landscape", "coffee", "Kaffee auf einer kühlen Hochebene", "Kaffee", "CH", "SL XE AT", "Das Bolaven-Plateau bei Pakse ist das Kaffeegebiet.", "BR:landscape:coffee", [wp("Bolaven_Plateau")]],
    ["landscape", "plain", "Flache Reisfelder", "Flache Reisfelder", "SV VT", "CH SL KH BL AT VI XA", "Flach ist es nur entlang des Mekong, am breitesten in Savannakhet.", "MY:landscape:paddy", [wp("Savannakhet_province"), GP("asia/laos")]],
    ["landscape", "mountains", "Enge Bergstrassen und bewaldete Rücken", "Bewaldete Berge", "PH OU LM", "LP HO XI BK XA VI XE", "Der Norden ist fast überall bergig.", "m:jungle-hills", [wp("Phongsaly_province")]],
  ]),
  ...rows("MN", [
    ["landscape", "gobi", "Steinige Wüste ohne Gras", "Steinige Wüste", "053 063", "059 065 069 055 064 043", "Die Gobi nimmt den ganzen Süden ein.", "m:gobi", [wp("Gobi_Desert")]],
    ["landscape", "altai", "Kahle, hohe Berge mit Schnee", "Kahle Schneeberge", "071 043", "046 065 057", "Der Altai steht ganz im Westen.", "m:snowpeaks", [wp("Altai_Mountains")]],
    ["landscape", "steppe", "Völlig flache Grassteppe", "Flache Grassteppe", "061 051", "039 059 047 064 063", "Die Ostmongolei ist fast ohne Hügel.", "m:plain", [wp("Dornod_Province")]],
    ["landscape", "larch", "Lärchenwald und Seen", "Lärchenwald", "041", "039 049 067 073 037 057 035 047 046", "Rund um den Chöwsgöl-See im Norden beginnt die Taiga.", "m:larch", [wp("Lake_Kh%C3%B6vsg%C3%B6l")]],
    ["landscape", "wheat", "Grosse Weizenfelder", "Grosse Weizenfelder", "049", "037 047 067 039 041 035 061 046", "Selenge im Norden ist die Kornkammer.", "m:wheat", [wp("Selenge_Province")]],
  ]),
  ...rows("BT", [
    ["landscape", "south", "Heisses, tiefes Land mit Betelnusspalmen", "Dünne, hohe Palmen", "14 31", "12 45 43 22 21 34", "Ganz im Süden an der Grenze zu Indien ist es subtropisch.", "m:betel", [wp("Samtse_District"), wp("Sarpang_District")]],
    ["landscape", "bumthang", "Breites, kühles Hochtal mit Kiefern", "Kühles Hochtal", "33", "13 11 24 15 GA", "Bumthang in der Mitte liegt auf fast 3000 Metern.", "RU:landscape:altai", [wp("Bumthang_District")]],
    ["landscape", "rice", "Reisterrassen in einem breiten Tal", "Reisfelder im Tal", "23 11", "24 15 41 43 44 42 14 31 21 22 TY 32 45 12", "Punakha und Paro im Westen haben die breitesten Reistäler.", "m:riceterrace", [wp("Punakha_District"), wp("Paro_District")]],
  ]),
  ...rows("KG", [
    ["landscape", "issykkul", "Riesiger, blauer See vor Schneebergen", "Riesiger See", "Y", "", "Der Yssykköl ist nach dem Titicacasee der zweitgrösste Bergsee der Welt.", "m:lakepeaks", [wp("Issyk-Kul")]],
    ["landscape", "cotton", "Baumwolle in einer heissen Ebene", "Baumwolle", "J O", "B", "Im Südwesten reicht das warme Ferghanatal ins Land.", "TR:landscape:cotton", [wp("Fergana_Valley")]],
    ["landscape", "naryn", "Baumlose Hochweide mit Jurten", "Baumlose Hochweide", "N", "Y O T C J B", "Naryn in der Mitte liegt fast überall über 2000 Metern.", "m:yurt", [wp("Naryn_Region")]],
  ]),
];

/* ---------- Naher Osten ---------- */
const middleEast = [
  ...rows("AE", [
    ["landscape", "dunes", "Hohe, rote Sanddünen", "Hohe Dünen", "AZ", "DU SH RK UQ", "Der Süden von Abu Dhabi gehört schon zum Leeren Viertel.", "m:reddunes", [wp("Liwa_Oasis")]],
    ["landscape", "mountains", "Kahle, braune Felsberge", "Kahle Felsberge", "FU RK", "SH DU AJ AZ", "Das Hadschar-Gebirge steht im Nordosten.", "m:barerock", [wp("Hajar_Mountains")]],
  ]),
  ...rows("OM", [
    ["landscape", "hajar", "Kahle, schroffe Felsberge", "Schroffe Felsberge", "DA MU", "BA BJ MA ZA SS SH BU", "Das Hadschar-Gebirge zieht sich durch den Norden.", "m:barerock", [wp("Hajar_Mountains")]],
    ["landscape", "dhofar", "Grüne Hügel und Kokospalmen", "Grüne Hügel", "ZU", "", "Nur in Dhofar im Süden bringt der Monsun im Sommer Nebel und Gras.", "m:rolling", [wp("Dhofar_Governorate"), wp("Khareef")]],
    ["landscape", "flat", "Flache, leere Kieswüste", "Leere Kieswüste", "WU", "ZU ZA DA SH", "Al Wusta in der Mitte ist flach und fast unbewohnt.", "m:gobi", [wp("Al_Wusta_Governorate_(Oman)")]],
    ["landscape", "dunes", "Orange Sanddünen", "Orange Dünen", "SS SH", "ZU ZA WU BU", "Die Wahiba-Dünen liegen im Osten.", "m:reddunes", [wp("Sharqiya_Sands")]],
  ]),
  ...rows("JO", [
    ["landscape", "wadirum", "Roter Sand zwischen hohen Felsen", "Roter Sand und Felsen", "AQ", "MN", "Das Wadi Rum liegt ganz im Süden.", "m:rum", [wp("Wadi_Rum")]],
    ["landscape", "green", "Grüne Hügel mit Olivenbäumen und Eichen", "Grüne Hügel", "AJ JA", "IR BA AM MD KA AT", "Der Nordwesten bekommt den meisten Regen.", "TR:landscape:olive", [wp("Ajloun_Governorate")]],
    ["landscape", "basalt", "Schwarze Steine auf flacher Wüste", "Schwarze Steinwüste", "MA", "AZ IR", "Im Nordosten liegt die Basaltwüste Harrat asch-Schām.", "TR:landscape:basalt", [wp("Harrat_al-Sham")]],
  ]),
  ...rows("IL", [
    ["landscape", "negev", "Steinige, braune Wüste", "Steinige Wüste", "D", "JM", "Der Negev füllt den ganzen Süden.", "m:gobi", [wp("Negev")]],
    ["landscape", "galilee", "Grüne Hügel mit Olivenbäumen", "Grüne Hügel", "Z", "HA JM M", "Galiläa im Norden ist am grünsten.", "TR:landscape:olive", [wp("Galilee")]],
    ["landscape", "citrus", "Orangenbäume auf flachem Land", "Orangenbäume", "M", "D HA Z TA", "Die Scharon-Ebene nördlich von Tel Aviv ist das alte Orangengebiet.", "m:orange", [wp("Sharon_plain")]],
  ]),
];

/* ---------- Afrika ---------- */
const africa = [
  ...rows("TN", [
    ["landscape", "olives", "Olivenbäume in weiten, geraden Reihen auf heller Erde", "Olivenbäume in Reihen", "61 53", "51 52 43 41 42 82 34 22 21 81 71 23 13 14 31 33 83", "Rund um Sfax ist es trocken. Darum stehen die Bäume sehr weit auseinander.", "TR:landscape:olive", [wp("Sfax_Governorate"), GP("africa/tunisia")]],
    ["landscape", "dates", "Oase mit Tausenden Dattelpalmen", "Dattelpalmen", "72 73", "81 71 82 83", "Die Oasen von Tozeur und Kebili liegen im Südwesten am Salzsee.", "m:datepalm", [wp("Tozeur"), wp("Kebili_Governorate")]],
    ["landscape", "wheat", "Hügelige Weizenfelder", "Weizenfelder", "31 33 34", "32 23 22 14 41 42 13 21", "Der Nordwesten ist seit der Römerzeit die Kornkammer.", "m:wheat", [wp("B%C3%A9ja_Governorate"), GP("africa/tunisia")]],
    ["landscape", "cork", "Dichter, grüner Wald aus Korkeichen", "Korkeichenwald", "32", "31 23", "Die Kroumirie ganz im Nordwesten ist der feuchteste Ort des Landes.", "m:cork", [wp("Kroumirie")]],
    ["landscape", "sahara", "Sanddünen", "Sanddünen", "73", "83 72 81", "Südlich von Douz beginnt der grosse Sand der Sahara.", "m:dunes", [wp("Douz")]],
  ]),
  ...rows("SN", [
    ["landscape", "delta", "Grüne Reisfelder in einer trockenen Gegend", "Reis am Fluss", "SL", "MT", "Entlang des Flusses Senegal ganz im Norden wird bewässert.", "MY:landscape:paddy", [wp("Senegal_River"), GP("africa/senegal")]],
    ["landscape", "casamance", "Dichter, grüner Wald mit Palmen", "Grüner Wald", "ZG", "SE KD KE", "Die Casamance südlich von Gambia bekommt am meisten Regen.", "m:jungle", [wp("Casamance"), GP("africa/senegal")]],
    ["landscape", "groundnut", "Flache, sandige Felder mit einzelnen Bäumen", "Sandige Erdnussfelder", "KL KA DB", "FK TH LG TC KD", "Im Erdnussbecken in der Mitte bleiben nur grosse Bäume auf den Feldern stehen.", "m:savanna", [wp("Kaolack_Region"), GP("africa/senegal")]],
    ["landscape", "sahel", "Trockener Sand mit Dornbüschen", "Trockener Sahel", "LG MT", "SL DB TC TH", "Der Norden ist fast schon Wüste.", "m:sahel", [wp("Ferlo_Desert"), GP("africa/senegal")]],
    ["landscape", "hills", "Rote Erde und bewaldete Hügel", "Rote Hügel", "KE", "TC KD", "Kédougou ganz im Südosten ist der einzige hügelige Teil.", "m:redhills", [wp("K%C3%A9dougou_Region")]],
  ]),
  ...rows("NG", [
    ["landscape", "south", "Dichtes Grün mit Ölpalmen", "Grün mit Ölpalmen", "AK RI AB IM CR", "BY DE ED ON OG LA AN EN EB OS EK OY KO BE", "Je weiter südlich, desto nasser. Ölpalmen stehen vor allem im Südosten.", "MX:landscape:oilpalm", [wp("Niger_Delta"), GP("africa/nigeria")]],
    ["landscape", "north", "Trockene, sandige Felder mit einzelnen Bäumen", "Trocken und sandig", "KN KT JI SO", "YO BO ZA KE BA GO KD", "Im Norden beginnt der Sahel, dort wächst Hirse.", "m:sahel", [wp("Kano_State"), GP("africa/nigeria")]],
    ["landscape", "rocks", "Riesige, kahle Felskuppen", "Riesige Felskuppen", "FC PL", "OY NA NI BA KD ON OG EK KO KW AD TA OS GO", "Bekannt sind der Zuma Rock bei Abuja und das Hochland von Jos.", "m:inselberg", [wp("Zuma_Rock"), wp("Jos_Plateau"), GP("africa/nigeria")]],
    ["object", "mud", "Häuser aus Lehm mit flachem Dach", "Lehmhäuser", "KN KT SO", "JI ZA KE BA YO BO KD GO", "So baut man in den alten Städten der Hausa im Norden.", "m:mudhouse", [wp("Hausa_architecture")]],
  ]),
  ...rows("RW", [
    ["landscape", "volcanoes", "Hohe Vulkane hinter steilen Feldern", "Hohe Vulkane", "03", "04", "Die Virunga-Vulkane stehen im Nordwesten an der Grenze.", "m:volcanofields", [wp("Volcanoes_National_Park")]],
    ["landscape", "kivu", "Grosser See mit steilen Ufern", "Grosser See", "04", "", "Der Kivusee bildet die Westgrenze.", "m:lakeshore", [wp("Lake_Kivu")]],
    ["landscape", "savanna", "Flaches, trockenes Land mit Akazien", "Trockene Savanne", "02", "", "Der Osten mit dem Akagera-Park ist tiefer und trockener als der Rest.", "m:savanna", [wp("Akagera_National_Park")]],
    ["landscape", "city", "Grosse Stadt mit Bürohäusern auf Hügeln", "Grosse Stadt", "01", "", "Kigali ist die einzige Grossstadt.", "m:city", [wp("Kigali")]],
  ]),
  ...rows("LS", [
    ["landscape", "lowlands", "Hügel mit gelben Sandsteinfelsen und Maisfeldern", "Gelber Sandstein", "A D E C", "F B G", "Im schmalen Westen liegen das tiefere Land und die meisten Orte.", "m:sandstone", [wp("Geography_of_Lesotho")]],
    ["landscape", "highlands", "Hohe, kahle Grasberge ohne Bäume", "Kahle Grasberge", "J K", "H B C G A F D", "Der Osten liegt meist über 2500 Metern. Es gibt kaum Strassen.", "m:grassmountain", [wp("Mokhotlong_District"), wp("Thaba-Tseka_District")]],
  ]),
  ...rows("SZ", [
    ["landscape", "cane", "Zuckerrohr in einer heissen Ebene", "Zuckerrohr", "LU", "SH MA", "Lubombo im Osten liegt tief und wird bewässert.", "BR:landscape:cane", [wp("Lubombo_Region"), GP("africa/eswatini")]],
    ["landscape", "pine", "Berge mit Kiefernplantagen", "Kiefernplantagen", "HH", "MA SH", "Im kühlen Westen rund um Pigg’s Peak und Bhunya wächst Holz.", "CL:landscape:pine", [wp("Hhohho_Region"), GP("africa/eswatini")]],
  ]),
  ...rows("BW", [
    ["landscape", "kalahari", "Roter Sand mit trockenem Gras", "Roter Sand", "KG", "GH SO KW NW CE", "Ganz im Südwesten beginnen die roten Dünen der Kalahari.", "m:redsahel", [wp("Kgalagadi_District")]],
    ["landscape", "delta", "Wasser, Schilf und hohe Bäume", "Wasser und Schilf", "NW", "", "Das Okavangodelta liegt ganz im Norden.", "m:ponds", [wp("Okavango_Delta")]],
    ["landscape", "salt", "Weisse Salzebene", "Weisse Salzebene", "CE", "NW NE", "Die Makgadikgadi-Pfannen liegen im Norden des Central District.", "TR:landscape:salt", [wp("Makgadikgadi_Pan")]],
  ]),
];

export const WORLD_REGIONS: RegionClue[] = [...southAmerica, ...centralAmerica, ...westEurope, ...northEurope, ...eastEurope, ...southEurope, ...asia, ...middleEast, ...africa];
