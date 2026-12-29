/**
 * Merkmale, die ein Land in Regionen aufteilen. Codes wie in content/regions/XX.json (ohne Länderkürzel).
 * IDs nie ändern, sie stehen im Spielstand. alsoIn: Regionen, in denen es auch vorkommt. Sie gelten nie als falsch.
 */
import { PRO_REGION_CLUES } from "./regions-pro";
import { CODE_REGION_CLUES } from "./regions-codes";
import { r, wp, type RegionClue } from "./region-clue";

const GT = (a: string) => `https://geotips.net/${a}/`;
const PK = (a: string) => `https://www.plonkit.net/${a}`;
const DOC = "https://docs.google.com/presentation/d/1A1C7qhiNqyjyTctR0AtNLOVVJQUUd18f/htmlpresent";
const GEO = "https://geo-guide.vercel.app/countries/IND";
/** Vorwahlen: erste Ziffern → Regionen. */
const phones = (country: string, src: string, rows: [digits: string, regions: string, where: string, also?: string][]) =>
  rows.map(([d, regions, where, also]) => r(country, "phone", d.replace(/\D/g, ""), `Vorwahl ${d}`, regions, `Festnetznummern mit ${d} am Anfang gehören zu ${where}. Du findest sie auf Ladenschildern und Lieferwagen.`, { text: d, also, src: [src], conf: "high" }));
const postal = (country: string, name: string, src: string, rows: [code: string, regions: string, where: string, also?: string][]) =>
  rows.map(([d, regions, where, also]) => r(country, "postal", d.replace(/[^0-9A-Z]/gi, ""), `${name} ${d}`, regions, `${name} mit ${d.replace(/[….\s]+$/, "")} am Anfang: ${where}.`, { text: d, also, src: [src], conf: "high" }));

const IN_SCRIPT = [wp("Languages_with_official_status_in_India"), DOC, GEO];
const india: RegionClue[] = [
  r("IN", "script", "ta", "Tamil", "TN PY", "Viele rechte Winkel, einzelne Punkte über den Buchstaben und keine durchgehende Linie oben.", { text: "தமிழ்நாடு", memo: "Tamil: eckig mit Pünktchen.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "ml", "Malayalam", "KL LD", "Runde Buchstaben, viele sehen aus wie U, m oder doppelte Bögen.", { text: "കേരളം", also: "PY", memo: "Malayalam rollt wie Wellen vor Kerala.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "te", "Telugu", "AP TG", "Runde Buchstaben mit kleinen Häkchen obendrauf, wie ein Kontrollzeichen.", { text: "తెలుగు", also: "PY", memo: "Telugu hakt ab.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "kn", "Kannada", "KA", "Ähnlich wie Telugu, aber oben sitzen eher flache Striche mit einem Bogen nach rechts statt Häkchen.", { text: "ಕರ್ನಾಟಕ", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "or", "Odia", "OR", "Fast jeder Buchstabe trägt oben einen grossen Halbkreis wie ein Regenschirm.", { text: "ଓଡ଼ିଶା", memo: "Odisha spannt Schirme auf.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "gu", "Gujarati", "GJ DH", "Sieht aus wie Hindi, aber die durchgehende Linie oben fehlt.", { text: "ગુજરાત", memo: "Gujarat hat die Linie weggelassen.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "pa", "Punjabi (Gurmukhi)", "PB", "Linie oben wie bei Hindi, aber mehr offene Schlaufen. Einige Buchstaben sind oben offen.", { text: "ਪੰਜਾਬ", also: "HR CH DL HP", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "bn", "Bengalisch", "WB TR", "Linie oben und darunter spitze Dreiecke. Das indische Westbengalen schreibt wie Bangladesch.", { text: "পশ্চিমবঙ্গ", also: "AS JH", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "as", "Assamesisch", "AS", "Wie Bengalisch, aber mit den eigenen Buchstaben ৰ und ৱ.", { text: "অসম ৰ ৱ", also: "AR NL", memo: "Ein ৰ mit Querstrich im Bauch: Assam.", src: IN_SCRIPT, conf: "high" }),
  r("IN", "script", "mr", "Marathi mit ळ", "MH", "Marathi benutzt dieselbe Schrift wie Hindi. Der Buchstabe ळ, eine liegende Acht, kommt in Hindi nicht vor.", { text: "ळ", also: "GA RJ HR HP", memo: "Die liegende Acht rollt durch Mumbai.", src: IN_SCRIPT }),
  r("IN", "script", "latin", "Nur Englisch und lateinische Buchstaben", "ML MZ NL", "In diesen Bundesstaaten im Nordosten sieht man kaum indische Schrift. Mizo, Khasi und Garo werden lateinisch geschrieben.", { text: "Only English", also: "AR GA SK MN", src: IN_SCRIPT }),
  r("IN", "script", "hi", "Nur Hindi, keine zweite Regionalschrift", "UP BR MP RJ HR UT CT JH HP DL", "Der sogenannte Hindi-Gürtel im Norden: Neben Englisch steht nur Hindi.", { text: "हिन्दी", also: "MH GA JK LA CH PB GJ DH SK AR AN", src: IN_SCRIPT }),
  r("IN", "object", "holes", "Betonmasten mit Löchern", "GJ", "Schmale Betonmasten mit durchgehenden Löchern sind in Gujarat häufig.", { text: "Mast mit Löchern", also: "DH RJ MH", src: [PK("india"), GEO] }),
  r("IN", "object", "ladder", "Masten aus zwei Teilen wie eine Leiter", "AP TG", "Masten aus zwei Betonteilen mit Quersprossen dazwischen.", { text: "Mast wie eine Leiter", also: "KA TN OR", src: [PK("india"), GEO] }),
  r("IN", "object", "tree-tn", "Baumstämme mit Schwarz und zweimal Weiss", "TN", "An Hauptstrassen tragen die Bäume breite Bänder in Schwarz und Weiss.", { text: "Bäume schwarz-weiss", also: "PY KL KA AP", src: [GEO, DOC] }),
  r("IN", "object", "kerala-yellow", "Gelbe Markierung an den Masten", "KL", "Viele Strommasten tragen ein gelbes Feld mit schwarzer Nummer.", { text: "Mast mit gelbem Feld", also: "TN KA", src: [GEO, DOC] }),
  r("IN", "landscape", "desert", "Trocken, sandig, kaum Bäume", "RJ", "Der Westen von Rajasthan ist Wüste mit Sand, Büschen und Kamelen.", { text: "Sand und Kamele", also: "GJ HR", src: [GT("asia"), GEO] }),
  r("IN", "landscape", "darksoil", "Sehr dunkle, fast schwarze Erde", "MH", "Der vulkanische Boden des Dekkan ist auffallend dunkel, am stärksten in Maharashtra.", { text: "Schwarze Erde", also: "MP GJ TG KA AP CT", src: [GEO, wp("Vertisol")] }),
  ...postal("IN", "Postleitzahl", wp("Postal_Index_Number"), [
    ["1xx xxx", "DL HR PB HP JK LA CH", "Nordwesten mit Delhi, Haryana, Punjab, Himachal Pradesh und Kaschmir"], ["2xx xxx", "UP UT", "Uttar Pradesh und Uttarakhand"], ["3xx xxx", "RJ GJ DH", "Rajasthan und Gujarat"],
    ["4xx xxx", "MH MP CT GA", "Maharashtra, Madhya Pradesh, Chhattisgarh und Goa"], ["5xx xxx", "AP TG KA", "Andhra Pradesh, Telangana und Karnataka"], ["6xx xxx", "TN KL PY LD", "Tamil Nadu und Kerala"],
    ["7xx xxx", "WB OR AS AR NL MN MZ TR ML SK AN", "Westbengalen, Odisha und der Nordosten"], ["8xx xxx", "BR JH", "Bihar und Jharkhand"]]),
];

const usRoads: [string, string, string][] = [
  ["I-5", "CA OR WA", "Westküste von Mexiko bis Kanada"], ["I-10", "CA AZ NM TX LA MS AL FL", "ganz im Süden, von Los Angeles bis Florida"], ["I-15", "CA NV AZ UT ID MT", "von Südkalifornien über Las Vegas und Salt Lake City nach Montana"],
  ["I-25", "NM CO WY", "am Ostrand der Rocky Mountains"], ["I-35", "TX OK KS MO IA MN", "in der Mitte, von Texas bis Minnesota"], ["I-40", "CA AZ NM TX OK AR TN NC", "von Kalifornien bis North Carolina"],
  ["I-70", "UT CO KS MO IL IN OH WV PA MD", "in der Mitte, von Utah bis Maryland"], ["I-75", "FL GA TN KY OH MI", "von Florida bis Michigan"], ["I-80", "CA NV UT WY NE IA IL IN OH PA NJ", "von San Francisco bis New Jersey"],
  ["I-90", "WA ID MT WY SD MN WI IL IN OH PA NY MA", "ganz im Norden, von Seattle bis Boston"], ["I-95", "FL GA SC NC VA MD DE PA NJ NY CT RI MA NH ME", "Ostküste von Florida bis Maine"]];
const usa: RegionClue[] = [
  ...usRoads.map(([n, s, where]) => r("US", "road", n, `Autobahn ${n}`, s, `Die ${n} verläuft ${where}. Gerade Nummern führen von West nach Ost, ungerade von Süd nach Nord. Kleine Nummern liegen im Westen und Süden.`, { text: n, src: [wp("List_of_Interstate_Highways")], conf: "high" })),
  r("US", "object", "no-front", "Autos ohne Kennzeichen vorne", "AL AK AR AZ DE FL GA IN KS KY LA MI MS NC NM OH OK PA SC TN WV", "In diesen Staaten braucht es vorne kein Kennzeichen. Das ist einer der schnellsten Hinweise: Der ganze Südosten gehört dazu, Texas und Kalifornien nicht.", { text: "Vorne kein Kennzeichen", also: "UT NV NE CT IA MT WY MA CA TX", memo: "Der Südosten zeigt vorne nichts.", src: [wp("Vehicle_registration_plates_of_the_United_States"), "https://jalopnik.com/1957728/states-no-front-license-plate-requirement/"] }),
  r("US", "landscape", "saguaro", "Hohe Säulenkakteen mit Armen", "AZ", "Der Saguaro wächst fast nur in der Sonora-Wüste im Süden von Arizona.", { text: "Saguaro-Kaktus", also: "CA", src: [wp("Saguaro")], conf: "high" }),
  r("US", "landscape", "moss", "Graue Bärte an den Bäumen", "LA GA SC FL MS AL", "Spanisches Moos hängt in feuchten, warmen Gebieten von Eichen und Zypressen.", { text: "Spanisches Moos", also: "TX NC VA AR", src: [wp("Spanish_moss")], conf: "high" }),
  r("US", "landscape", "corn", "Mais bis zum Horizont, Strassen im Raster", "IA IL IN NE", "Der Maisgürtel: flach, schwarze Erde, Farmen mit Silos und Strassen genau nach Himmelsrichtung.", { text: "Mais und Silos", also: "OH MN WI SD MO KS MI ND KY PA", src: [wp("Corn_Belt")] }),
  r("US", "landscape", "redsoil", "Rote Erde und Kiefernwald", "GA AL SC NC MS", "Der Südosten hat rötliche Lehmböden unter dichten Kiefern.", { text: "Rote Erde, Kiefern", also: "VA TN AR LA TX OK FL MD KY", src: [wp("Ultisol"), GT("north-america")] }),
  r("US", "landscape", "conifer", "Riesige, dunkle Nadelbäume und Farne", "WA OR", "Westlich der Kaskaden ist es feucht und dicht bewaldet, oft mit Moos an den Stämmen.", { text: "Nasser Nadelwald", also: "CA AK ID MT", src: [wp("Pacific_temperate_rainforests"), GT("north-america")] }),
  // Drei Ziffern in Klammern auf fast jedem Firmenschild. Zuerst Staaten mit einer einzigen Vorwahl, dann je Staat die grösste Stadt.
  ...phones("US", wp("List_of_North_American_Numbering_Plan_area_codes"), [
    ["(207)", "ME", "Maine"], ["(603)", "NH", "New Hampshire"], ["(802)", "VT", "Vermont"], ["(401)", "RI", "Rhode Island"], ["(302)", "DE", "Delaware"],
    ["(304)", "WV", "West Virginia"], ["(406)", "MT", "Montana"], ["(701)", "ND", "North Dakota"], ["(605)", "SD", "South Dakota"], ["(307)", "WY", "Wyoming"],
    ["(907)", "AK", "Alaska"], ["(808)", "HI", "Hawaii"], ["(208)", "ID", "Idaho"], ["(505)", "NM", "New Mexico (Albuquerque)"], ["(501)", "AR", "Arkansas (Little Rock)"],
    ["(212)", "NY", "New York (Manhattan)"], ["(617)", "MA", "Massachusetts (Boston)"], ["(215)", "PA", "Pennsylvania (Philadelphia)"], ["(305)", "FL", "Florida (Miami)"], ["(404)", "GA", "Georgia (Atlanta)"],
    ["(713)", "TX", "Texas (Houston)"], ["(214)", "TX", "Texas (Dallas)"], ["(312)", "IL", "Illinois (Chicago)"], ["(313)", "MI", "Michigan (Detroit)"], ["(216)", "OH", "Ohio (Cleveland)"],
    ["(612)", "MN", "Minnesota (Minneapolis)"], ["(303)", "CO", "Colorado (Denver)"], ["(801)", "UT", "Utah (Salt Lake City)"], ["(702)", "NV", "Nevada (Las Vegas)"], ["(602)", "AZ", "Arizona (Phoenix)"],
    ["(213)", "CA", "Kalifornien (Los Angeles)"], ["(415)", "CA", "Kalifornien (San Francisco)"], ["(503)", "OR", "Oregon (Portland)"], ["(206)", "WA", "Washington (Seattle)"], ["(504)", "LA", "Louisiana (New Orleans)"],
    ["(205)", "AL", "Alabama (Birmingham)"], ["(601)", "MS", "Mississippi (Jackson)"], ["(901)", "TN", "Tennessee (Memphis)"], ["(704)", "NC", "North Carolina (Charlotte)"], ["(803)", "SC", "South Carolina (Columbia)"],
    ["(804)", "VA", "Virginia (Richmond)"], ["(301)", "MD", "Maryland (nördlich von Washington)"], ["(203)", "CT", "Connecticut (New Haven)"], ["(201)", "NJ", "New Jersey (Jersey City)"], ["(317)", "IN", "Indiana (Indianapolis)"],
    ["(414)", "WI", "Wisconsin (Milwaukee)"], ["(515)", "IA", "Iowa (Des Moines)"], ["(314)", "MO", "Missouri (St. Louis)"], ["(913)", "KS", "Kansas (Kansas City)"], ["(402)", "NE", "Nebraska (Omaha)"],
    ["(405)", "OK", "Oklahoma (Oklahoma City)"], ["(502)", "KY", "Kentucky (Louisville)"]]),
  ...postal("US", "ZIP-Code", wp("ZIP_Code"), [
    ["0xxxx", "CT MA ME NH NJ RI VT", "Neuengland und New Jersey", "NY"], ["1xxxx", "DE NY PA", "New York, Pennsylvania und Delaware"], ["2xxxx", "MD NC SC VA WV", "von Maryland bis South Carolina"], ["3xxxx", "AL FL GA MS TN", "Südosten mit Florida und Georgia"],
    ["4xxxx", "IN KY MI OH", "Ohio, Michigan, Indiana und Kentucky"], ["5xxxx", "IA MN MT ND SD WI", "oberer Mittlerer Westen bis Montana"], ["6xxxx", "IL KS MO NE", "Illinois, Missouri, Kansas und Nebraska"], ["7xxxx", "AR LA OK TX", "Texas, Oklahoma, Arkansas und Louisiana"],
    ["8xxxx", "AZ CO ID NM NV UT WY", "Rocky Mountains und Südwesten", "TX"], ["9xxxx", "AK CA HI OR WA", "Westküste, Alaska und Hawaii"]]),
];

const canada: RegionClue[] = [
  r("CA", "script", "arret", "«ARRÊT» auf dem Stoppschild", "QC", "Nur Québec schreibt fast überall «ARRÊT». In New Brunswick steht oft «ARRÊT STOP».", { text: "ARRÊT", also: "NB NU ON", src: [wp("Stop_sign"), GT("north-america")], conf: "high" }),
  r("CA", "script", "bilingual", "Alle Schilder zweisprachig", "NB", "New Brunswick ist die einzige offiziell zweisprachige Provinz. Englisch und Französisch stehen überall nebeneinander.", { text: "ARRÊT STOP", also: "ON QC MB NS PE", src: [wp("New_Brunswick")], conf: "high" }),
  r("CA", "object", "front", "Kennzeichen auch vorne", "BC ON MB", "Vorne ist ein Kennzeichen nur in wenigen Provinzen Pflicht. In Québec, Alberta und Saskatchewan fehlt es.", { text: "Kennzeichen vorne", also: "NB", src: [wp("Vehicle_registration_plates_of_Canada")] }),
  r("CA", "landscape", "prairie", "Flache Prärie ohne Bäume", "SK MB AB", "Endlose Getreidefelder, gerade Strassen und Getreidesilos.", { text: "Prärie", src: [GT("north-america"), wp("Canadian_Prairies")], also: "" }),
  r("CA", "landscape", "bc", "Hohe Berge und dichter Nadelwald", "BC", "British Columbia ist fast überall gebirgig und bewaldet.", { text: "Gebirge am Pazifik", also: "AB YT NT", src: [wp("Geography_of_British_Columbia")] }),
  ...phones("CA", wp("Telephone_numbers_in_Canada"), [["604", "BC", "British Columbia (Vancouver)"], ["250", "BC", "British Columbia"], ["403", "AB", "Alberta (Calgary)"], ["780", "AB", "Alberta (Edmonton)"], ["306", "SK", "Saskatchewan"], ["204", "MB", "Manitoba"], ["416", "ON", "Ontario (Toronto)"], ["613", "ON", "Ontario (Ottawa)"], ["705", "ON", "Ontario (Norden)"], ["514", "QC", "Québec (Montréal)"], ["418", "QC", "Québec (Osten)"], ["506", "NB", "New Brunswick"], ["902", "NS PE", "Nova Scotia und Prince Edward Island"], ["709", "NL", "Neufundland und Labrador"], ["867", "YT NT NU", "den drei Territorien im Norden"]]),
  ...postal("CA", "Postleitzahl", wp("Postal_codes_in_Canada"), [["A1A", "NL", "Neufundland und Labrador"], ["B1B", "NS", "Nova Scotia"], ["C1C", "PE", "Prince Edward Island"], ["E1E", "NB", "New Brunswick"], ["G H J", "QC", "Québec"], ["K L M N P", "ON", "Ontario"], ["R1R", "MB", "Manitoba"], ["S1S", "SK", "Saskatchewan"], ["T1T", "AB", "Alberta"], ["V1V", "BC", "British Columbia"]]),
];

const australia: RegionClue[] = [
  ...phones("AU", wp("Telephone_numbers_in_Australia"), [["(02)", "NSW ACT", "New South Wales und Canberra", "VIC"], ["(03)", "VIC TAS", "Victoria und Tasmanien", "NSW"], ["(07)", "QLD", "Queensland", "NSW"], ["(08)", "SA WA NT", "South Australia, Western Australia und dem Northern Territory", "NSW"]]),
  ...postal("AU", "Postleitzahl", wp("Postcodes_in_Australia"), [["2xxx", "NSW ACT", "New South Wales und Canberra"], ["3xxx", "VIC", "Victoria"], ["4xxx", "QLD", "Queensland"], ["5xxx", "SA", "South Australia"], ["6xxx", "WA", "Western Australia"], ["7xxx", "TAS", "Tasmanien"], ["08xx", "NT", "Northern Territory"]]),
  r("AU", "object", "stobie", "Stobie-Mast aus Stahl und Beton", "SA", "Zwei Stahlträger mit Beton dazwischen. Steht fast nur in South Australia.", { text: "Stobie-Mast", also: "NT NSW", memo: "S wie Stobie, S wie South Australia.", src: [wp("Stobie_pole"), GT("oceania")], conf: "high" }),
  r("AU", "object", "metal", "Metallmasten mit Löchern", "NT", "Im Northern Territory und im Norden von Western Australia fressen Termiten Holz, darum stehen dort Metallmasten.", { text: "Mast aus Metall", also: "WA QLD", src: [GT("oceania")] }),
  r("AU", "object", "yellow-signposts", "Schilder an gelben Pfosten", "WA", "In Western Australia stehen Strassenschilder manchmal an gelben Pfosten.", { text: "Gelbe Schildpfosten", also: "NT", src: [GT("oceania")] }),
  r("AU", "object", "yellow-plates", "Gelbe Kennzeichen", "NSW", "New South Wales ist der einzige Staat mit vielen gelben Kennzeichen. Alle anderen haben meist weisse.", { text: "Gelbe Kennzeichen", also: "WA ACT QLD", src: [GT("oceania"), wp("Vehicle_registration_plates_of_New_South_Wales")] }),
  r("AU", "landscape", "red", "Leuchtend rote Erde", "NT WA", "Das heisse Landesinnere und der Nordwesten haben knallroten Sand.", { text: "Rote Erde", also: "SA QLD NSW", src: [wp("Red_Centre")] }),
  r("AU", "landscape", "cane", "Zuckerrohr und Häuser auf Stelzen", "QLD", "An der feuchten Küste von Queensland wächst Zuckerrohr. Viele ältere Holzhäuser, die «Queenslander», stehen auf Pfählen.", { text: "Queenslander-Haus", also: "NSW", src: [wp("Queenslander_(architecture)")] }),
];

const japan: RegionClue[] = [
  ...phones("JP", wp("Telephone_numbers_in_Japan"), [
    ["01x", "01 02 03 05", "Hokkaidō und dem Norden von Honshū"], ["02x", "04 06 07 08 09 10 15 20", "dem südlichen Tōhoku, Nord-Kantō, Niigata und Nagano"], ["03", "13", "Tokio"], ["04x", "11 12 14", "dem Umland von Tokio mit Yokohama, Saitama und Chiba", "13 08"],
    ["05x", "19 21 22 23 24", "der Mitte mit Nagoya, Shizuoka und dem Fuji", "20 30"], ["06", "27", "Osaka", "28"], ["07x", "16 17 18 25 26 28 29 30", "Kansai rund um Kyōto und Kōbe sowie der Küste bis Toyama", "27 24"], ["08x", "31 32 33 34 35 36 37 38 39", "Chūgoku und Shikoku"], ["09x", "40 41 42 43 44 45 46 47", "Kyūshū und Okinawa"]]),
  r("JP", "object", "snowarrows", "Rot-weisse Pfeile über dem Strassenrand", "01", "Die nach unten zeigenden Pfeile markieren im tiefen Schnee den Strassenrand. Auf Hokkaidō stehen sie an fast jeder Überlandstrasse.", { text: "Pfeile nach unten", also: "02 03 05 06 15 04 07 20 16 17 18", memo: "Wo viel Schnee fällt, zeigen Pfeile den Rand.", src: [GT("asia"), wp("Hokkaido")] }),
  r("JP", "landscape", "hokkaido", "Weite Felder und breite, gerade Strassen", "01", "Hokkaidō wirkt fast europäisch: grosse Äcker, Birken, Häuser ohne Ziegel und mit steilen Blechdächern.", { text: "Weite Felder", src: [wp("Hokkaido"), GT("asia")], also: "" }),
  r("JP", "landscape", "okinawa", "Flache Betonhäuser und Palmen", "47", "Okinawa ist subtropisch. Häuser sind wegen der Taifune aus Beton mit Flachdach, auf Mauern stehen kleine Löwenfiguren.", { text: "Shisa und Flachdach", also: "46", src: [wp("Okinawa_Prefecture"), wp("Shisa")] }),
];

const mexico: RegionClue[] = phones("MX", wp("Telephone_numbers_in_Mexico"), [
  ["2xx", "PUE TLA VER OAX", "dem Osten mit Puebla und Veracruz", "HID"], ["3xx", "JAL COL NAY", "dem Westen mit Guadalajara", "MIC ZAC GUA"], ["4xx", "GUA QUE SLP AGU ZAC", "der nördlichen Mitte mit León und Querétaro", "MIC JAL HID TAM"], ["55", "DIF", "Mexiko-Stadt", "MEX HID"],
  ["6xx", "BCN BCS SON SIN CHH", "dem Nordwesten mit Tijuana und Chihuahua", "DUR NAY COA"], ["7xx", "MEX MOR GRO HID", "dem Umland und Süden der Hauptstadt mit Acapulco", "MIC PUE VER GUA OAX"], ["8xx", "NLE COA TAM", "dem Nordosten mit Monterrey", "DUR ZAC SLP CHH"], ["9xx", "CHP TAB CAM YUC ROO", "dem Südosten mit Cancún und Mérida", "OAX VER"]]).concat([
  r("MX", "landscape", "yucatan", "Völlig flach mit niedrigem, dichtem Wald", "YUC ROO CAM", "Die Halbinsel Yucatán ist ganz flach. Heller Kalkboden, dichter Buschwald, keine Berge am Horizont.", { text: "Flach und Busch", also: "TAB CHP", src: [GT("north-america"), wp("Yucatán_Peninsula")] }),
  r("MX", "landscape", "cardon", "Wüste mit riesigen Säulenkakteen am Meer", "BCN BCS SON", "Der Cardón-Kaktus wächst rund um den Golf von Kalifornien.", { text: "Cardón-Kaktus", also: "SIN", src: [wp("Pachycereus_pringlei")], conf: "high" }),
]);

const argentina: RegionClue[] = [
  ...phones("AR", wp("Telephone_numbers_in_Argentina"), [["011", "C B", "Buenos Aires und Umgebung"], ["0341", "S", "Santa Fe (Rosario)"], ["0351", "X", "Córdoba"], ["0261", "M", "Mendoza"], ["0264", "J", "San Juan"], ["0299", "Q R", "Neuquén und dem Tal des Río Negro"], ["0387", "A", "Salta"], ["0388", "Y", "Jujuy"], ["0381", "T", "Tucumán"], ["0376", "N", "Misiones (Posadas)"], ["0379", "W", "Corrientes"], ["0343", "E", "Entre Ríos (Paraná)"], ["0297", "U Z", "der Küste Patagoniens bei Comodoro Rivadavia"], ["0223", "B", "der Provinz Buenos Aires (Mar del Plata)"]]),
  r("AR", "landscape", "misiones", "Dunkelrote Erde und dichter Wald", "N", "Misiones im äussersten Nordosten: tiefrote Erde, Hügel, Teeplantagen und Araukarien.", { text: "Tiefrote Erde", also: "W", memo: "Misiones ist rot wie Tee.", src: [GT("south-america")], conf: "high" }),
  r("AR", "landscape", "patagonia", "Karge Steppe, Wind und endlose Leere", "U Z R", "Patagonien östlich der Anden: nur niedrige Büsche, kaum Häuser, sehr gerade Strassen.", { text: "Leere Steppe", also: "Q V B L", src: [GT("south-america")] }),
  r("AR", "landscape", "pampa", "Flache Weiden und Felder", "B S L X", "Die Pampa: völlig flach, grün, mit Rindern, Soja und Baumgruppen um einzelne Höfe.", { text: "Pampa", also: "E C D", src: [GT("south-america")] }),
  r("AR", "landscape", "northwest", "Trockene, bunte Berge und Lehmhäuser", "Y A K", "Der Nordwesten: kahle Berge in Rot und Ocker, Säulenkakteen, Häuser aus Adobe.", { text: "Bunte Berge", also: "F J T", src: [GT("south-america")] }),
  r("AR", "landscape", "mendoza", "Weinberge und Pappelreihen vor den Anden", "M", "Rund um Mendoza säumen Pappeln und Bewässerungskanäle die Strassen, dahinter stehen schneebedeckte Berge.", { text: "Reben und Pappeln", also: "J R Q F", src: [GT("south-america")] }),
  r("AR", "landscape", "chaco", "Flacher Busch mit Palmen", "H P G", "Der Gran Chaco: heiss, flach, Dornbüsche und Fächerpalmen, viel Wasser neben der Strasse.", { text: "Chaco-Busch", also: "A S W", src: [GT("south-america")] }),
];

const brStates: [string, string][] = [["SP", "São Paulo"], ["MG", "Minas Gerais"], ["PR", "Paraná"], ["SC", "Santa Catarina"], ["RS", "Rio Grande do Sul"], ["BA", "Bahia"], ["GO", "Goiás"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["PE", "Pernambuco"], ["CE", "Ceará"], ["PI", "Piauí"], ["MA", "Maranhão"], ["PA", "Pará"], ["TO", "Tocantins"], ["RO", "Rondônia"], ["PB", "Paraíba"], ["RN", "Rio Grande do Norte"], ["ES", "Espírito Santo"], ["AL", "Alagoas"], ["SE", "Sergipe"]];
const brazil: RegionClue[] = [
  ...phones("BR", wp("Telephone_numbers_in_Brazil"), [["(1x)", "SP", "São Paulo"], ["(2x)", "RJ ES", "Rio de Janeiro und Espírito Santo"], ["(3x)", "MG", "Minas Gerais"], ["(4x)", "PR SC", "Paraná und Santa Catarina"], ["(5x)", "RS", "Rio Grande do Sul"], ["(6x)", "DF GO TO MT MS AC RO", "der Mitte und dem Westen mit Brasília"], ["(7x)", "BA SE", "Bahia und Sergipe"], ["(8x)", "PE AL PB RN CE PI", "dem Nordosten mit Recife und Fortaleza"], ["(9x)", "PA AM RR AP MA", "dem Norden mit dem Amazonas"]]),
  ...brStates.map(([code, name]) => r("BR", "road", code, `Strasse ${code}-…`, code, `Staatsstrassen beginnen mit dem Kürzel des Bundesstaats: ${code} steht für ${name}. Bundesstrassen beginnen mit BR und verraten nichts.`, { text: `${code}-123`, src: [wp("Brazilian_Highway_System"), GT("south-america")], conf: "high" })),
  r("BR", "landscape", "araucaria", "Araukarien wie Kerzenständer", "PR SC", "Die Paraná-Kiefer hat eine flache, schirmförmige Krone auf hohem Stamm. Sie wächst im kühlen Süden.", { text: "Araukarie", also: "RS SP MG RJ", memo: "Baum wie ein Kerzenständer: Süden.", src: [GT("south-america"), wp("Araucaria_angustifolia")], conf: "high" }),
  r("BR", "landscape", "caatinga", "Trockener Dornbusch mit Kakteen", "CE RN PB PE PI BA", "Die Caatinga im Landesinneren des Nordostens: helle Erde, graue Büsche, Kakteen, weisse Häuser mit roten Ziegeln.", { text: "Caatinga", also: "AL SE MG", src: [GT("south-america"), wp("Caatinga")], conf: "high" }),
  r("BR", "landscape", "carnauba", "Fächerpalmen mit rundem Kopf", "CE PI RN", "Die Carnaúba-Palme wächst vor allem in Ceará, Piauí und Rio Grande do Norte.", { text: "Carnaúba-Palme", also: "MA BA PB PE TO", src: [GT("south-america")] }),
  r("BR", "landscape", "pampa", "Offene grüne Weiden ohne Wald", "RS", "Ganz im Süden sieht Brasilien aus wie Uruguay: sanfte Weiden mit Rindern.", { text: "Grüne Weiden", also: "SC PR MS", src: [wp("Pampas"), GT("south-america")] }),
];

const russia: RegionClue[] = [
  ...phones("RU", wp("Telephone_numbers_in_Russia"), [
    ["(3xx)", "BU ZAB UD PER SVE TYU KHM BA YAN CHE KGN ORE OMS TOM NVS KEM ALT AL KK KYA TY IRK", "dem Ural und Sibirien"],
    ["(4xx)", "KRS BEL VOR LIP TAM SMO TVE BRY KLU YAR ORL TUL RYA VLA IVA KOS MOW MOS KGD SA MAG KAM AMU KHA PRI SAK YEV CHU", "Zentralrussland rund um Moskau oder dem Fernen Osten"],
    ["(8xx)", "PSK SPE LEN KR MUR NGR VLG ARK KO NIZ KIR MO CU ME PNZ ULY TA VGG SAR SAM KL AST KDA ROS STA KB SE CE DA IN AD KC NEN", "dem Nordwesten, der Wolga oder dem Süden"],
    ["(495)", "MOW", "Moskau", "MOS"], ["(812)", "SPE", "Sankt Petersburg", "LEN"], ["(383)", "NVS", "Nowosibirsk"], ["(343)", "SVE", "Jekaterinburg und Umgebung"], ["(423)", "PRI", "Wladiwostok und Umgebung"], ["(391)", "KYA", "Krasnojarsk"], ["(863)", "ROS", "Rostow am Don"], ["(843)", "TA", "Kasan in Tatarstan"], ["(861)", "KDA", "Krasnodar"], ["(815)", "MUR", "Murmansk"], ["(424)", "SAK", "der Insel Sachalin"], ["(401)", "KGD", "Kaliningrad"]]),
  r("RU", "landscape", "butterbur", "Riesige runde Blätter am Strassenrand", "SAK", "Die mannshohe Pestwurz wächst in Russland fast nur auf Sachalin.", { text: "Riesen-Pestwurz", also: "KAM KHA PRI", src: [GT("asia")] }),
];

const indonesia: RegionClue[] = [
  ...phones("ID", wp("Telephone_numbers_in_Indonesia"), [["021", "JK", "Jakarta", "JB BT"], ["022", "JB", "Bandung in Westjava"], ["024", "JT", "Semarang in Zentraljava"], ["0274", "YO", "Yogyakarta", "JT"], ["031", "JI", "Surabaya in Ostjava"], ["0361", "BA", "Bali"], ["037x", "NB", "Lombok und Sumbawa"], ["038x", "NT", "Flores, Sumba und Timor"], ["04xx", "SN SG ST SA GO SR", "Sulawesi", "MU"], ["05xx", "KB KT KS KI", "Kalimantan (Borneo)"], ["06xx", "AC SU", "dem Norden von Sumatra"], ["07xx", "SB RI KR JA SS BE LA BB", "der Mitte und dem Süden von Sumatra", "SU"], ["09xx", "MA MU PA PB", "den Molukken und Papua"]]),
  r("ID", "landscape", "bali", "Verzierte Tempeltore und Opfergaben", "BA", "Auf Bali ist die Mehrheit hinduistisch. Fast jedes Grundstück hat ein gespaltenes Steintor und kleine Schreine.", { text: "Gespaltenes Tor", also: "NB JI", memo: "Tempel an jeder Ecke: Bali.", src: [wp("Balinese_architecture"), wp("Candi_bentar")], conf: "high" }),
  r("ID", "landscape", "minang", "Dächer mit spitzen Hörnern", "SB", "Die geschwungenen Dächer der Minangkabau laufen an beiden Enden spitz nach oben, auch bei Ämtern und Moscheen.", { text: "Rumah Gadang", also: "RI JA", memo: "Hörner wie ein Büffel: Westsumatra.", src: [wp("Rumah_Gadang")], conf: "high" }),
];

const southAfrica: RegionClue[] = [
  ...phones("ZA", wp("Telephone_numbers_in_South_Africa"), [["010 011 012", "GT", "Johannesburg und Pretoria", "MP NW LP"], ["013", "MP", "Mpumalanga", "LP GT"], ["015", "LP", "Limpopo"], ["018", "NW", "der Provinz Nordwest"], ["021", "WC", "Kapstadt"], ["031", "NL", "Durban"], ["03x", "NL", "KwaZulu-Natal", "EC"], ["041 043", "EC", "der Provinz Ostkap"], ["051", "FS", "Bloemfontein", "EC NC"], ["053 054", "NC", "der Provinz Nordkap", "NW FS"]]),
  r("ZA", "landscape", "cape", "Weinberge vor schroffen Bergen", "WC", "Rund um Kapstadt: Reben, weisse Häuser im kapholländischen Stil, graue Felsberge und Fynbos-Sträucher.", { text: "Kap-Weinberge", also: "NC EC", src: [wp("Cape_Dutch_architecture"), wp("Fynbos")] }),
  r("ZA", "landscape", "kzn", "Grüne Hügel, Zuckerrohr, verstreute Rundhäuser", "NL", "KwaZulu-Natal ist feucht und grün, an der Küste wächst Zuckerrohr.", { text: "Zuckerrohr", also: "EC MP", src: [wp("KwaZulu-Natal")] }),
  r("ZA", "landscape", "karoo", "Trockene Halbwüste mit Tafelbergen", "NC", "Die Karoo ist weit, steinig und fast leer, mit Zäunen und einzelnen Windrädern zum Wasserpumpen.", { text: "Karoo", also: "WC EC FS", src: [wp("Karoo")] }),
];

const turkey = phones("TR", wp("Telephone_numbers_in_Turkey"), [
  ["0212 0216", "34", "Istanbul"], ["0312", "06", "Ankara"], ["0232", "35", "İzmir"], ["0242", "07", "Antalya"], ["0462", "61", "Trabzon"], ["0442", "25", "Erzurum"], ["0322", "01", "Adana"], ["0412", "21", "Diyarbakır"],
  ["02xx", "34 26 16 77 11 35 45 07 32 15 48 09 20 41 54 10 03 43 64 59 22 17 39", "dem Westen mit Istanbul, İzmir und Antalya"],
  ["04xx", "21 63 02 44 23 12 62 65 13 49 30 25 24 52 28 29 69 61 53 08 04 36 76 75 47 56 73 72", "dem Osten und der östlichen Schwarzmeerküste"]]);

const france: RegionClue[] = [
  ...phones("FR", wp("Telephone_numbers_in_France"), [
    ["01", "75 77 78 91 92 93 94 95", "Paris und Umgebung"], ["02", "14 18 22 27 28 29 35 36 37 41 44 45 49 50 53 56 61 72 76 85", "dem Nordwesten mit Bretagne und Normandie"],
    ["03", "02 08 10 21 25 39 51 52 54 55 57 58 59 60 62 67 68 70 71 80 88 89 90", "dem Nordosten mit Lille und Strassburg"], ["04", "01 03 04 05 06 07 11 13 15 26 30 34 38 42 43 48 63 66 69 73 74 83 84 2A 2B", "dem Südosten mit Lyon, Marseille und Korsika"],
    ["05", "09 12 16 17 19 23 24 31 32 33 40 46 47 64 65 79 81 82 86 87", "dem Südwesten mit Bordeaux und Toulouse"]]),
  r("FR", "script", "breton", "Ortstafeln auch auf Bretonisch", "29 22 56", "In der Bretagne stehen viele Namen doppelt. Typisch sind Anfänge wie «Plou», «Ker» und «Lan».", { text: "Ker… Plou… Lan…", also: "35 44", memo: "Ker und Plou: Bretagne.", src: [wp("Breton_language"), wp("Place_names_in_Brittany")], conf: "high" }),
  r("FR", "script", "alsace", "Ortsnamen auf -heim und -willer, Fachwerk", "67 68", "Das Elsass hat deutsch klingende Ortsnamen und bunte Fachwerkhäuser.", { text: "…heim …willer", also: "57 88 90", src: [wp("Alsace")], conf: "high" }),
  r("FR", "script", "basque", "Baskische Namen, weisse Häuser mit roten Balken", "64", "Baskisch hat viele x, z und k. Die Häuser sind weiss mit rotem oder grünem Holz.", { text: "etxe", also: "40", src: [wp("French_Basque_Country")], conf: "high" }),
  r("FR", "landscape", "corsica", "Durchgestrichene französische Ortsnamen, Berge am Meer", "2A 2B", "Auf Korsika stehen Namen auf Französisch und Korsisch. Die französische Zeile ist oft übersprüht.", { text: "Korsisch …acciu", src: [wp("Corsican_language")], also: "" }),
];

const germany: RegionClue[] = [
  ...phones("DE", wp("Telephone_numbers_in_Germany"), [["030", "BE", "Berlin", "BB"], ["040", "HH", "Hamburg", "SH NI"], ["089", "BY", "München"], ["02…", "NW", "dem Westen mit Köln und dem Ruhrgebiet", "RP HE NI"], ["03…", "BE BB SN ST TH MV", "Ostdeutschland und Berlin", "NI BY"], ["04…", "HH HB SH NI", "dem Norden an Nord- und Ostsee"], ["05…", "NI", "Niedersachsen und Umgebung", "NW HE ST TH"], ["06…", "HE RP SL", "Hessen, Rheinland-Pfalz und Saarland", "BW BY"], ["07…", "BW", "Baden-Württemberg", "BY RP"], ["09…", "BY", "Nord- und Ostbayern", "BW HE TH"]]),
  ...postal("DE", "Postleitzahl", wp("Postal_codes_in_Germany"), [["0xxxx", "SN ST TH", "Sachsen, Sachsen-Anhalt und Thüringen", "BB"], ["1xxxx", "BE BB MV", "Berlin, Brandenburg und Mecklenburg-Vorpommern", "ST"], ["2xxxx", "HH SH NI HB", "der Norden", "MV"], ["3xxxx", "NI HE", "Hannover, Kassel und Umgebung", "ST NW TH"], ["4xxxx", "NW", "Ruhrgebiet, Düsseldorf und Münsterland", "NI"], ["5xxxx", "NW RP", "Köln, Bonn, Eifel und Mainz", "HE"], ["6xxxx", "HE RP SL BW", "Frankfurt, Saarland und Mannheim", "BY"], ["7xxxx", "BW", "Stuttgart, Karlsruhe und Freiburg", "RP BY"], ["8xxxx", "BY", "München und Südbayern", "BW"], ["9xxxx", "BY", "Nordbayern und Teile von Thüringen", "TH BW HE"]]),
  r("DE", "landscape", "brick", "Rote Backsteinhäuser, alles flach", "SH NI HB HH", "Im Norden sind Häuser oft aus rotem Backstein, manche mit Reetdach. Das Land ist flach und windig.", { text: "Backstein im Norden", also: "MV NW", src: [wp("Brick_Gothic")] }),
  r("DE", "landscape", "bavaria", "Holzbalkone mit Blumen, Zwiebeltürme", "BY", "Im Süden Bayerns: breite Häuser mit Holzbalkon, Kirchen mit Zwiebelturm, am Horizont die Alpen.", { text: "Zwiebelturm", also: "BW", src: [wp("Onion_dome")] }),
];

const italy: RegionClue[] = [
  ...phones("IT", wp("Telephone_numbers_in_Italy"), [["01…", "Piemont Ligurien Aostatal", "dem Nordwesten mit Turin und Genua", "Lombardei"], ["02", "Lombardei", "Mailand"], ["03…", "Lombardei", "der übrigen Lombardei", "Piemont Venetien"], ["04…", "Venetien Friaul-Julisch_Venetien Trentino-Südtirol", "dem Nordosten mit Venedig"], ["05…", "Toskana Emilia-Romagna", "der Toskana und Emilia-Romagna", "Ligurien Marken"], ["06", "Latium", "Rom"], ["07…", "Umbrien Marken Sardinien", "Umbrien, den Marken und Sardinien", "Latium Toskana"], ["08…", "Kampanien Apulien Abruzzen Molise Basilicata", "Neapel, Apulien und den Abruzzen"], ["09…", "Kalabrien Sizilien", "Kalabrien und Sizilien", "Basilicata"]]),
  r("IT", "script", "german", "Schilder auf Deutsch und Italienisch", "Trentino-Südtirol", "In Südtirol stehen Ortsnamen zweisprachig, oft Deutsch zuerst.", { text: "Bozen Bolzano", src: [wp("South_Tyrol")], conf: "high", also: "" }),
  r("IT", "landscape", "puglia", "Olivenbäume auf roter Erde, flach", "Apulien", "Apulien ist flach mit uralten Olivenbäumen, Trockenmauern und weissen Orten. Rund um Alberobello stehen Trulli mit Kegeldach.", { text: "Trulli und Oliven", also: "Sizilien Kalabrien Basilicata Sardinien", src: [wp("Trullo"), wp("Apulia")] }),
  r("IT", "landscape", "tuscany", "Sanfte Hügel mit Zypressenreihen", "Toskana", "Einzelne Höfe auf Hügeln, dazu Reihen von schmalen Zypressen.", { text: "Zypressenhügel", also: "Umbrien Marken Latium", src: [wp("Tuscany")] }),
];

const spain: RegionClue[] = [
  r("ES", "script", "catalan", "Katalanisch", "Katalonien Balearen Valencia", "Achte auf ny, l·l und ç. «Carrer» statt «Calle».", { text: "Carrer · l·l", also: "Aragonien", src: [wp("Catalan_language")], conf: "high" }),
  r("ES", "script", "galician", "Galicisch", "Galicien", "Sieht fast aus wie Portugiesisch, zum Beispiel «Rúa» statt «Calle» und viele x.", { text: "Rúa · Praza · Xunta", also: "Asturias Kastilien-León", src: [wp("Galician_language")], conf: "high" }),
  r("ES", "script", "basque", "Baskisch", "Baskenland Navarra", "Viele tx, tz und k. Strasse heisst «kalea».", { text: "kalea · etxe", src: [wp("Basque_language")], conf: "high", also: "" }),
  ...([["CV-", "Valencia", "Valencia"], ["EX-", "Extremadura", "Extremadura"], ["CL-", "Kastilien-León", "Kastilien-León"], ["CM-", "Kastilien-La_Mancha", "Kastilien-La Mancha"], ["M-", "Madrid", "Madrid"], ["AS-", "Asturias", "Asturien"], ["TF- GC-", "Kanaren", "Teneriffa und Gran Canaria"], ["LR-", "La_Rioja", "La Rioja"], ["C-", "Katalonien", "Katalonien"]] as const).map(([code, region, name]) => r("ES", "road", code.replace(/\W/g, ""), `Strasse ${code.split(" ")[0]}…`, region, `Regionale Strassen tragen das Kürzel ihrer Region: ${code} steht für ${name}.`, { text: `${code.split(" ")[0]}123`, src: [wp("Highways_in_Spain")] })),
  r("ES", "landscape", "olives", "Olivenbäume in endlosen Reihen", "Andalusien", "Rund um Jaén und Córdoba bedecken Olivenbäume ganze Hügel, die Dörfer sind weiss gestrichen.", { text: "Olivenmeer", also: "Extremadura Kastilien-La_Mancha Katalonien Valencia Murcia Aragonien", src: [wp("Andalusia")] }),
  r("ES", "landscape", "north", "Sattgrün, steile Hügel, viel Regen", "Galicien Asturias Cantabria Baskenland", "Die Nordküste sieht eher nach Irland aus als nach Spanien.", { text: "Grünes Spanien", also: "Navarra Kastilien-León", src: [wp("Green_Spain")], conf: "high" }),
];

const thailand: RegionClue[] = [
  ...([["1", "50 51 52 53 54 55 56 57 58 60 61 62 63 64 65 66", "Norden", "10 12 13 14 15 16 17 18 19 67"], ["2", "30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49", "Nordosten, den Isan", "19 67 16"], ["3", "20 21 22 23 24 25 26 27 70 71 72 73 74 75 76 77", "Zentrum, Osten und Westen", "10 11 12 13 14 15 17 18 60 61 19 16 30"], ["4", "80 81 82 83 84 85 86 90 91 92 93 94 95 96", "Süden", "77 76 70 73"]] as const).map(([d, regions, where, also]) =>
    r("TH", "road", `n${d}`, `Strassennummer beginnt mit ${d}`, regions, `Die erste Ziffer der Strassennummer zeigt die Himmelsrichtung. ${d} steht für ${where}.`, { text: `${d}xxx`, also, memo: d === "2" ? "1 Norden, 2 Nordosten, 3 Mitte, 4 Süden." : undefined, src: [wp("Thai_highway_network"), GT("asia")], conf: "high" })),
  ...phones("TH", wp("Telephone_numbers_in_Thailand"), [["02", "10 12", "Bangkok und den Vororten", "11 13 73"], ["04x", "30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49", "dem Nordosten"], ["05x", "50 51 52 53 54 55 56 57 58 60 61 62 63 64 65 66 67", "dem Norden"], ["07x", "80 81 82 83 84 85 86 90 91 92 93 94 95 96", "dem Süden"]]),
];

const chile: RegionClue[] = [
  ...phones("CL", wp("Telephone_numbers_in_Chile"), [["2", "RM", "Santiago"], ["32", "VS", "Valparaíso"], ["41", "BI", "Concepción", "NB"], ["45", "AR", "Temuco in La Araucanía"], ["51", "CO", "La Serena"], ["55", "AN", "Antofagasta"], ["58", "AP", "Arica"], ["61", "MA", "Punta Arenas"], ["65", "LL", "Puerto Montt", "AI"], ["71", "ML", "Talca"], ["72", "LI", "Rancagua"]]),
  r("CL", "landscape", "atacama", "Wüste ganz ohne Pflanzen", "AN TA AP AT", "Der Norden ist die trockenste Wüste der Welt.", { text: "Atacama", also: "CO", src: [GT("south-america")], conf: "high" }),
  r("CL", "landscape", "vines", "Reben, Obst und trockene Hügel", "RM LI ML VS", "Mittelchile hat ein Klima wie am Mittelmeer.", { text: "Reben und Obst", also: "CO NB BI", src: [GT("south-america")] }),
  r("CL", "landscape", "south", "Grüne Weiden, Regen und Vulkane mit Schnee", "LL LR AR", "Der kleine Süden erinnert an die Voralpen, mit Holzhäusern aus Schindeln.", { text: "Seen und Vulkane", also: "AI BI", src: [GT("south-america")] }),
  r("CL", "road", "yellow", "Gelbe Mittellinie", "MA AI", "In Chile ist die Mittellinie meist weiss. Gelb ist sie vor allem ganz im Süden.", { text: "Gelbe Mittellinie", also: "LL LR AR", src: [GT("south-america")] }),
];

const newZealand = phones("NZ", wp("Telephone_numbers_in_New_Zealand"), [["03", "STL MBH NSN TAS WTC OTA CAN", "der ganzen Südinsel"], ["04", "WGN", "Wellington"], ["06", "MWT TKI HKB GIS", "dem Süden und Osten der Nordinsel", "WGN"], ["07", "WKO BOP", "Waikato und der Bay of Plenty", "MWT"], ["09", "AUK NTL", "Auckland und Northland", "WKO"]]);

const malaysia: RegionClue[] = [
  ...phones("MY", wp("Telephone_numbers_in_Malaysia"), [["03", "10 14 16", "Kuala Lumpur und Selangor", "06"], ["04", "02 07 09", "Penang, Kedah und Perlis"], ["05", "08", "Perak", "06"], ["06", "04 05", "Malakka und Negeri Sembilan", "01"], ["07", "01", "Johor"], ["08x", "12 13 15", "Borneo"], ["09", "03 06 11", "der Ostküste mit Pahang, Terengganu und Kelantan"]]),
  r("MY", "script", "jawi", "Arabische Schrift neben Malaiisch", "03 11", "Im konservativen Nordosten stehen Strassennamen oft zusätzlich in Jawi, also in arabischen Buchstaben.", { text: "جالن Jalan", also: "02 06 09 01", src: [wp("Jawi_script")] }),
];

const korea = phones("KR", wp("Telephone_numbers_in_South_Korea"), [["02", "11", "Seoul", "41"], ["031", "41", "Gyeonggi rund um Seoul"], ["032", "28", "Incheon", "41"], ["033", "42", "Gangwon im Nordosten"], ["041", "44", "Süd-Chungcheong"], ["043", "43", "Nord-Chungcheong"], ["051", "26", "Busan"], ["053", "27", "Daegu", "47"], ["054", "47", "Nord-Gyeongsang"], ["055", "48", "Süd-Gyeongsang"], ["061", "46", "Süd-Jeolla"], ["063", "45", "Nord-Jeolla"], ["064", "49", "der Insel Jeju"]]);

/** Diese älteren Merkmale zeigen Masten. Die ID behält den alten Namen, weil sie im Spielstand steht. */
const POLES = new Set(["region:IN:object:holes", "region:IN:object:ladder", "region:IN:object:kerala-yellow", "region:AU:object:stobie", "region:AU:object:metal"]);
export const REGION_CLUES: RegionClue[] = [...india, ...usa, ...canada, ...australia, ...japan, ...mexico, ...argentina, ...brazil, ...russia, ...indonesia, ...southAfrica, ...turkey, ...france, ...germany, ...italy, ...spain, ...thailand, ...chile, ...newZealand, ...malaysia, ...korea, ...PRO_REGION_CLUES, ...CODE_REGION_CLUES].map((c) => (POLES.has(c.id) ? { ...c, category: "pole" } : c));

/** Ausschnitt beim Öffnen [West, Nord, Ost, Süd], wo das ganze Land zu klein erscheinen würde. */
export const REGION_VIEW: Record<string, [number, number, number, number]> = { US: [-126, 50, -66, 24], RU: [18, 72, 180, 42], CA: [-141, 62, -52, 41], ES: [-10, 44, 5, 35] };
/** Anzeigenamen, wo die Kartendaten unhandlich oder falsch sind. */
export const REGION_NAMES: Record<string, string> = { "AR-C": "Stadt Buenos Aires", "FR-57": "Moselle", "FR-64": "Pyrénées-Atlantiques", "RU-YEV": "Jüdische Autonome Oblast", "RU-TY": "Tuwa", "RU-ALT": "Region Altai", "RU-MOW": "Stadt Moskau", "RU-MOS": "Moskau (Umland)", "DE-HB": "Bremen", "IN-DH": "Dadra, Daman und Diu", "CL-LI": "O’Higgins", "CL-MA": "Magallanes", "CL-AR": "La Araucanía", "CL-LL": "Los Lagos", "CL-RM": "Santiago", "MX-MEX": "Estado de México", "ID-JB": "Westjava", "ID-JT": "Zentraljava", "ID-JI": "Ostjava", "ID-KB": "Westkalimantan", "ID-KS": "Südkalimantan", "ID-KT": "Zentralkalimantan", "ID-SU": "Nordsumatra", "ID-SB": "Westsumatra", "ID-SS": "Südsumatra", "ID-SA": "Nordsulawesi", "ID-SN": "Südsulawesi", "ID-ST": "Zentralsulawesi", "ID-SG": "Südostsulawesi", "ID-PB": "Westpapua", "ID-NB": "West-Nusa-Tenggara", "ID-NT": "Ost-Nusa-Tenggara", "ES-Asturias": "Asturien", "ES-Cantabria": "Kantabrien" };
