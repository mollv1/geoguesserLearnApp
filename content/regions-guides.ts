/**
 * Merkmale aus dem Abgleich mit Plonk It für Südkorea, Neuseeland, Mexiko, Indonesien und die Türkei.
 * Vale hat eine Zusammenfassung der Guides geschickt. Aufgenommen ist nur, was eine andere Quelle auch nennt, in eigenen Worten.
 * IDs nie ändern, sie stehen im Spielstand.
 */
import { r, wp, type RegionCategory, type RegionClue } from "./region-clue";

const GP = (path: string) => `https://geopinning.space/en/rule/${path}/`, MG = (code: string) => `https://metaguessr.io/en/country/${code}`;
type Row = [category: RegionCategory, id: string, title: string, text: string, regions: string, also: string, explanation: string, src?: string[], memo?: string];
const rows = (code: string, base: string[], list: Row[]): RegionClue[] => list.map(([c, id, title, text, regions, also, explanation, src, memo]) => r(code, c, id, title, regions, explanation, { text, also, memo, src: src ?? base }));

const korea = rows("KR", [MG("KR"), wp("Gimje")], [
  ["landscape", "plain", "Ganz flache Reisfelder bis zum Horizont", "Flach bis zum Horizont", "45", "44 46 41 28 29 43 26", "Korea ist fast überall bergig. Nur um Gimje in Nord-Jeolla reichen die Reisfelder ohne Hügel bis zum Horizont.", undefined, "Kein Berg in Korea? Gimje."],
]);

const newZealand = rows("NZ", [GP("oceania/new-zealand"), MG("NZ")], [
  ["landscape", "vines", "Weinreben in langen Reihen", "Weinreben", "MBH HKB", "GIS TAS NSN CAN OTA WGN AUK WKO NTL", "Drei Viertel des Weins kommen aus Marlborough im Nordosten der Südinsel, danach folgt Hawke’s Bay auf der Nordinsel.", [wp("Marlborough_wine_region"), wp("Hawke%27s_Bay_wine_region"), MG("NZ")]],
  ["landscape", "maize", "Maisfelder", "Maisfelder", "WKO BOP GIS HKB", "NTL AUK MWT TKI WGN CAN MBH TAS NSN", "Mais braucht Wärme und steht fast nur auf der Nordinsel.", [MG("NZ")]],
  ["landscape", "papa", "Helle, sandige Steilwände an der Strasse", "Helle, sandige Steilwände", "MWT", "TKI WKO HKB GIS WGN BOP", "Im Hinterland von Whanganui schneiden Strassen und Flüsse durch weiches, helles Gestein.", [MG("NZ")]],
  ["landscape", "glacial", "Türkisblauer See vor Schneebergen", "Türkisblauer Bergsee", "CAN OTA", "STL WTC TAS", "Gletscher zerreiben Gestein zu feinem Mehl, das die Seen der Südalpen türkis färbt, zum Beispiel Pukaki und Tekapo.", [wp("Lake_Pukaki"), MG("NZ")]],
  ["landscape", "taranaki", "Einzelner, spitzer Vulkan über flachem Weideland", "Einzelner spitzer Vulkan", "TKI", "MWT WKO", "Mount Taranaki steht allein und fast gleichmässig wie ein Kegel im Westen der Nordinsel.", [wp("Mount_Taranaki"), GP("oceania/new-zealand"), MG("NZ")], "Ein Kegel ganz allein: Taranaki."],
  ["landscape", "steam", "Dampf steigt aus dem Boden", "Dampf aus dem Boden", "WKO BOP", "", "Zwischen Taupō und Rotorua ist die Erde heiss. Dampf kommt aus Spalten, Bächen und Kraftwerken.", [wp("Taup%C5%8D_Volcanic_Zone"), GP("oceania/new-zealand")]],
  ["pole", "holes", "Betonmast mit vielen Löchern", "Mast mit Löchern", "STL AUK", "OTA NTL WKO", "Löcher in der ganzen Länge des Masts sieht man vor allem ganz im Süden und rund um Auckland. Schau, ob es Schneeberge oder viele Häuser hat."],
]);

const GEOMASTR = "https://geomastr.com/country/mexico/";
const mexico = rows("MX", [GP("n_america/mexico"), MG("MX")], [
  ["pole", "hanging", "Isolatoren hängen unter dem Querarm", "Isolatoren hängen", "YUC ROO CAM", "BCN BCS TAB", "Auf der Halbinsel Yucatán hängen die Isolatoren unter dem Querarm eines Betonmasts. In Niederkalifornien gibt es das auch, dort aus Holz.", [GEOMASTR, MG("MX")]],
  ["pole", "double", "Schiefer Querarm mit doppelten Isolatoren", "Doppelte Isolatoren", "DIF MEX HID MOR", "TLA PUE QUE", "Rund um die Hauptstadt steht der Querarm auf einer Seite weiter heraus, die Isolatoren sitzen paarweise übereinander.", [GEOMASTR, MG("MX")]],
  ["pole", "lowbar", "Holzmast mit tief sitzendem Querarm", "Querarm tief am Holzmast", "SIN SON", "BCN BCS NAY CHH", "In Sinaloa und Sonora sitzt der Querarm ein gutes Stück unter der Mastspitze.", [GEOMASTR, MG("MX")]],
  ["pole", "mesh", "Mast aus einem Gitter", "Mast aus Gitter", "SLP GUA QUE", "AGU ZAC HID JAL MIC", "Der ganze Mast ist ein schmales Gitter aus Metall. So stehen sie in San Luis Potosí, Guanajuato und Querétaro.", [MG("MX")]],
  ["object", "bollard-red", "Weisser Poller mit rotem Band oben", "Poller mit rotem Band", "NAY", "", "Ein rotes Band nahe der Spitze ist ein Zeichen für Nayarit.", [GEOMASTR, MG("MX")]],
  ["object", "bollard-crown", "Poller mit einer Krone", "Poller mit Krone", "JAL", "", "Auf den Pollern in Jalisco sind eine Krone und der Name des Bundesstaats aufgemalt. In der Zeichnung fehlt der Name.", [MG("MX"), "https://learnablemeta.com/maps/6748ebd3ed709aab5ee74207"]],
  ["object", "sign-cross", "Dickes Kreuz auf der Rückseite von Schildern", "Kreuz auf der Rückseite", "CHH", "", "Schau zurück: In Chihuahua ist hinten auf vielen Schildern ein dickes Kreuz.", [MG("MX"), "https://learnablemeta.com/maps/6748ebd3ed709aab5ee74207"]],
  ["object", "taxi-pink", "Taxi: oben pink, unten weiss", "Taxi pink und weiss", "DIF", "MEX", "So sind die Taxis in Mexiko-Stadt lackiert.", [MG("MX"), wp("Taxicabs_in_Mexico")]],
  ["object", "white-line", "Weisse statt gelbe Mittellinie", "Weisse Mittellinie", "TAB", "", "In Mexiko ist die Mittellinie gelb. In Tabasco ist sie oft weiss.", [MG("MX")]],
  ["object", "tar", "Schwarzer Teer auf beiden Seiten der gelben Mittellinie", "Teer neben der Mittellinie", "SIN DUR GRO", "NAY", "Ein schwarzer Streifen links und rechts der gelben Linie kommt in Sinaloa, Durango und Guerrero vor.", [MG("MX")]],
  ["object", "hex-paving", "Pflaster aus Sechsecken", "Sechseckiges Pflaster", "PUE TLA", "", "Dorfstrassen aus sechseckigen Steinen gibt es vor allem in Puebla und Tlaxcala.", [MG("MX")], "Wabenpflaster: Puebla und Tlaxcala."],
  ["object", "three-lines", "Betonstrasse mit drei Streifen aus Kopfsteinen", "Drei Streifen aus Steinen", "OAX", "", "In Dörfern von Oaxaca laufen drei Streifen aus Kopfsteinen durch die Betonstrasse.", [MG("MX"), "https://learnablemeta.com/maps/6748ebd3ed709aab5ee74207"]],
  ["object", "thatch", "Häuser mit Dächern aus Palmblättern", "Dächer aus Palmblättern", "YUC", "ROO CAM SLP VER CHP TAB HID", "Die Häuser der Maya haben runde Ecken und ein Dach aus Palmblättern. Am meisten sieht man sie in Yucatán.", [MG("MX")]],
  ["landscape", "red-fields", "Rostrote Äcker auf trockenem Hochland", "Rostrote Äcker", "ZAC", "DUR JAL AGU MIC CAM GUA SLP", "Zacatecas hat auffällig rote Felder, dazu den Süden von Durango. Bei Jalisco stehen meist blaue Agaven darauf.", [MG("MX")]],
  ["landscape", "dark-fields", "Sehr dunkle, flache Äcker", "Sehr dunkle Äcker", "GUA", "MIC QUE JAL", "Der Bajío in Guanajuato hat fast schwarze, fruchtbare Erde.", [MG("MX"), wp("Baj%C3%ADo")]],
  ["landscape", "white-soil", "Blendend weisser Boden neben dichtem Wald", "Blendend weisser Boden", "ROO", "YUC CAM", "Kalk macht den Boden auf der Halbinsel Yucatán hell, in Quintana Roo ist er am hellsten."],
  ["landscape", "pine-rocks", "Felsige Berge mit kleinen Kiefern", "Felsen und Kiefern", "CHH DUR", "SON SIN NAY ZAC JAL MIC OAX NLE COA HID BCN", "Die Sierra Madre Occidental zieht durch den Westen von Chihuahua und Durango.", [wp("Sierra_Madre_Occidental"), MG("MX")]],
  ["landscape", "monterrey", "Schroffe Kalkwände über einer Grossstadt", "Schroffe Wände über der Stadt", "NLE", "COA", "Rund um Monterrey ragen die Felsen der Sierra Madre Oriental direkt hinter den Häusern auf.", [GP("n_america/mexico"), wp("Sierra_Madre_Oriental"), MG("MX")]],
  ["landscape", "boojum", "Dünne, hohe Wüstenbäume wie umgedrehte Rüben", "Cirio-Baum", "BCN", "BCS SON", "Der Cirio wächst fast nur in der Mitte der Halbinsel Niederkalifornien.", [wp("Fouquieria_columnaris"), GP("n_america/mexico")]],
  ["landscape", "saguaro", "Saguaro-Kaktus mit Armen in Buschwüste", "Saguaro", "SON", "SIN", "Der Saguaro wächst in Mexiko fast nur in Sonora. Der ähnliche Cardón hat mehr Arme, die tiefer beginnen.", [wp("Saguaro"), GP("n_america/mexico")]],
  ["landscape", "boulders", "Hügel aus grossen, rotbraunen Felsbrocken", "Hügel aus Felsbrocken", "BCN", "SON", "Bei La Rumorosa im Norden von Baja California bestehen ganze Berge aus runden Felsbrocken.", [wp("La_Rumorosa"), MG("MX")]],
  ["landscape", "sugarcane", "Zuckerrohrfelder", "Zuckerrohr", "VER", "JAL SLP OAX CHP TAB PUE MOR NAY TAM ROO COL SIN MIC CAM", "Mehr als ein Drittel des Zuckerrohrs kommt aus Veracruz."],
  ["landscape", "coffee", "Kaffeesträucher in Bergwäldern", "Kaffee am Berg", "CHP", "VER PUE OAX GRO HID SLP NAY JAL COL TAB", "Chiapas pflanzt am meisten Kaffee, danach Veracruz und Puebla.", [wp("Coffee_production_in_Mexico"), GP("n_america/mexico")]],
  ["landscape", "oilpalm", "Ölpalmen in Reihen", "Ölpalmen", "CHP", "TAB CAM VER ROO", "In Mexiko stehen die meisten Ölpalmen in Chiapas."],
  ["landscape", "coconut", "Kokospalmen in grossen Hainen", "Haine aus Kokospalmen", "GRO COL", "OAX MIC JAL TAB NAY SIN CAM ROO YUC VER CHP", "An der Pazifikküste von Guerrero und Colima füllen Kokospalmen ganze Felder."],
  ["landscape", "popo", "Zwei hohe Vulkane nebeneinander", "Zwei Vulkane nebeneinander", "MEX PUE", "MOR TLA DIF", "Popocatépetl ist der Kegel, daneben liegt der breite Iztaccíhuatl. Ihre Grenze trennt den Bundesstaat México von Puebla.", [wp("Popocat%C3%A9petl"), wp("Iztacc%C3%ADhuatl"), MG("MX")]],
  ["landscape", "pink-lake", "Rosa Salzseen am Meer", "Rosa Salzsee", "YUC", "", "In Las Coloradas färben kleine Lebewesen die Salzbecken rosa.", [wp("Las_Coloradas,_Yucat%C3%A1n"), MG("MX")]],
]);

const indonesia = rows("ID", [GP("asia/indonesia"), MG("ID")], [
  ["landscape", "tea", "Teefelder an kühlen Hängen", "Teefelder", "JB", "JT SU SB JA BE SS JI BT YO", "Zwei Drittel des indonesischen Tees wachsen im Hochland von Westjava."],
  ["landscape", "tiled", "Dörfer mit rotbraunen Ziegeldächern und Reisfeldern", "Ziegeldächer und Reis", "JT JI YO JB", "BT JK BA LA NB", "Auf Java haben fast alle Häuser Ziegeldächer. Auf den anderen Inseln überwiegt Blech."],
  ["landscape", "batak", "Hohe Häuser mit geschwungenem Dach am Toba-See", "Batak-Haus", "SU", "", "Die Häuser der Batak stehen in Nordsumatra. Das Dach ist ein einziger Bogen. In Westsumatra sitzen mehrere Hörner hintereinander."],
  ["landscape", "sumba", "Strohdach mit hohem Turm in der Mitte", "Strohdach mit Turm", "NT", "", "Auf der Insel Sumba wächst das Dach in der Mitte steil nach oben."],
  ["landscape", "tin", "Weisse Sandflächen und türkise Teiche alter Zinnminen", "Zinnminen", "BB", "KR RI", "Auf Bangka und Belitung hat der Zinnabbau helle Narben und Teiche hinterlassen."],
  ["pole", "trident", "Mastspitze wie ein Dreizack", "Spitze wie ein Dreizack", "JT YO", "JI JB SB", "Drei Zacken oben am Mast kommen vor allem in Zentraljava und Yogyakarta vor, dazu im Westen Sumatras.", [MG("ID")]],
]);

const turkey = rows("TR", [GP("middle_east/turkey"), MG("TR")], [
  ["landscape", "pistachio", "Niedrige Pistazienbäume auf roter, trockener Erde", "Pistazien", "27", "63 02 56 79 47 46 21 72", "Gaziantep ist die Stadt der Pistazien, auch Şanlıurfa pflanzt sehr viele.", [GP("middle_east/turkey")]],
  ["landscape", "cotton", "Baumwollfelder", "Baumwolle", "63", "09 21 31 01 35 45 02 47 20 27 33 07 72 56 73 48 80 46", "Am meisten Baumwolle wächst im Südosten um Şanlıurfa, dazu viel um Aydın an der Ägäis."],
  ["landscape", "sunflower", "Sonnenblumenfelder auf sanften Hügeln", "Sonnenblumen", "59 22 39", "42 01 10 17 34 05 19 55 60 68 38 26 06 11 16 03 18 40 50 51 70 80 41 54 66 71", "Thrakien im Nordwesten ist im Juli gelb. Auch um Konya wachsen viele Sonnenblumen, dort ist es flacher und trockener."],
  ["landscape", "salt", "Weisse Salzfläche bis zum Horizont", "Weisser Salzsee", "68 42 06", "", "Der Tuz Gölü trocknet im Sommer aus und lässt eine Salzkruste zurück.", [wp("Lake_Tuz"), GP("middle_east/turkey")]],
  ["landscape", "banana", "Bananen unter steilen Küstenbergen", "Bananen am Meer", "07 33", "", "Bananen wachsen um Alanya und Anamur, oft unter Folie."],
  ["landscape", "whitehouses", "Weisse Würfelhäuser mit Flachdach am Meer", "Weisse Würfelhäuser", "48", "09 35", "In Bodrum sind die Häuser weiss gestrichen und haben flache Dächer, fast wie in Griechenland.", [MG("TR"), wp("Bodrum")]],
  ["landscape", "basalt", "Schwarze Steine auf trockenen Feldern", "Schwarze Basaltsteine", "63 21", "47 31 80 27 02", "Der Vulkan Karacadağ zwischen Şanlıurfa und Diyarbakır hat die Gegend mit dunklem Basalt bedeckt.", [wp("Karaca_Da%C4%9F"), MG("TR")]],
  ["landscape", "ararat", "Riesiger Schneevulkan mit kleinem Kegel daneben", "Grosser und kleiner Kegel", "04 76", "36", "Der Ararat, auf Türkisch Ağrı Dağı, ist der höchste Berg des Landes. Er steht ganz im Osten.", [wp("Mount_Ararat"), MG("TR")]],
  ["landscape", "van", "Grosser blauer See zwischen kahlen Bergen", "Blauer See, kahle Berge", "65 13", "42 32 15 75 23", "Der Vansee ist der grösste See der Türkei. Die Berge ringsum sind fast ohne Bäume.", [wp("Lake_Van"), MG("TR")]],
  ["landscape", "redpine", "Kiefernwald auf hellem Fels über dem Meer", "Kiefern am Mittelmeer", "07 48", "33 01 31 35 09 10 17 80 15 32 20 45 46", "Die Türkische Kiefer säumt die Küste am Mittelmeer.", [wp("Pinus_brutia"), MG("TR")]],
]);

export const GUIDE_REGIONS: RegionClue[] = [...korea, ...newZealand, ...mexico, ...indonesia, ...turkey];
