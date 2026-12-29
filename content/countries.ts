import type { Continent, Coverage } from "./types";

/**
 * Stand der Street-View-Abdeckung. Quelle: Tabelle «Current coverage» in Wikipedia.
 * full = öffentliche Strassenabdeckung, partial = nur einzelne Orte oder Trekker.
 */
export const COVERAGE_SOURCE = "https://en.wikipedia.org/wiki/Google_Street_View_coverage";
export const CHECKED_AT = "2026-12-27";

type Row = [code: string, name: string, continent: Continent, coverage: Coverage, tld: string, side: "L" | "R"];

const e = "europe", a = "asia", f = "africa", n = "north-america", s = "south-america", o = "oceania";
const F = "full", P = "partial";

const ALL: Row[] = [
  ["AL", "Albanien", e, F, ".al", "R"],
  ["AD", "Andorra", e, F, ".ad", "R"],
  ["AT", "Österreich", e, F, ".at", "R"],
  ["AX", "Åland", e, F, ".ax", "R"],
  ["BY", "Belarus", e, P, ".by", "R"],
  ["BE", "Belgien", e, F, ".be", "R"],
  ["BA", "Bosnien und Herzegowina", e, F, ".ba", "R"],
  ["BG", "Bulgarien", e, F, ".bg", "R"],
  ["HR", "Kroatien", e, F, ".hr", "R"],
  ["CY", "Zypern", e, F, ".cy", "L"],
  ["CZ", "Tschechien", e, F, ".cz", "R"],
  ["DK", "Dänemark", e, F, ".dk", "R"],
  ["EE", "Estland", e, F, ".ee", "R"],
  ["FO", "Färöer", e, F, ".fo", "R"],
  ["FI", "Finnland", e, F, ".fi", "R"],
  ["FR", "Frankreich", e, F, ".fr", "R"],
  ["DE", "Deutschland", e, F, ".de", "R"],
  ["GI", "Gibraltar", e, F, ".gi", "R"],
  ["GR", "Griechenland", e, F, ".gr", "R"],
  ["HU", "Ungarn", e, F, ".hu", "R"],
  ["IS", "Island", e, F, ".is", "R"],
  ["IE", "Irland", e, F, ".ie", "L"],
  ["IM", "Insel Man", e, F, ".im", "L"],
  ["IT", "Italien", e, F, ".it", "R"],
  ["JE", "Jersey", e, F, ".je", "L"],
  ["XK", "Kosovo", e, F, "", "R"],
  ["LV", "Lettland", e, F, ".lv", "R"],
  ["LI", "Liechtenstein", e, F, ".li", "R"],
  ["LT", "Litauen", e, F, ".lt", "R"],
  ["LU", "Luxemburg", e, F, ".lu", "R"],
  ["MT", "Malta", e, F, ".mt", "L"],
  ["MC", "Monaco", e, F, ".mc", "R"],
  ["ME", "Montenegro", e, F, ".me", "R"],
  ["NL", "Niederlande", e, F, ".nl", "R"],
  ["MK", "Nordmazedonien", e, F, ".mk", "R"],
  ["NO", "Norwegen", e, F, ".no", "R"],
  ["PL", "Polen", e, F, ".pl", "R"],
  ["PT", "Portugal", e, F, ".pt", "R"],
  ["RO", "Rumänien", e, F, ".ro", "R"],
  ["RU", "Russland", e, F, ".ru", "R"],
  ["SM", "San Marino", e, F, ".sm", "R"],
  ["RS", "Serbien", e, F, ".rs", "R"],
  ["SK", "Slowakei", e, F, ".sk", "R"],
  ["SI", "Slowenien", e, F, ".si", "R"],
  ["ES", "Spanien", e, F, ".es", "R"],
  ["SJ", "Spitzbergen", e, F, "", "R"],
  ["SE", "Schweden", e, F, ".se", "R"],
  ["CH", "Schweiz", e, F, ".ch", "R"],
  ["UA", "Ukraine", e, F, ".ua", "R"],
  ["GB", "Grossbritannien", e, F, ".uk", "L"],

  ["AF", "Afghanistan", a, P, ".af", "R"],
  ["BD", "Bangladesch", a, F, ".bd", "L"],
  ["BT", "Bhutan", a, F, ".bt", "L"],
  ["KH", "Kambodscha", a, F, ".kh", "R"],
  ["CN", "China", a, P, ".cn", "R"],
  ["GE", "Georgien", a, F, ".ge", "R"],
  ["HK", "Hongkong", a, F, ".hk", "L"],
  ["IN", "Indien", a, F, ".in", "L"],
  ["ID", "Indonesien", a, F, ".id", "L"],
  ["IQ", "Irak", a, P, ".iq", "R"],
  ["IL", "Israel", a, F, ".il", "R"],
  ["JP", "Japan", a, F, ".jp", "L"],
  ["JO", "Jordanien", a, F, ".jo", "R"],
  ["KZ", "Kasachstan", a, F, ".kz", "R"],
  ["KG", "Kirgisistan", a, F, ".kg", "R"],
  ["LA", "Laos", a, F, ".la", "R"],
  ["LB", "Libanon", a, F, ".lb", "R"],
  ["MO", "Macau", a, F, ".mo", "L"],
  ["MY", "Malaysia", a, F, ".my", "L"],
  ["MN", "Mongolei", a, F, ".mn", "R"],
  ["NP", "Nepal", a, F, ".np", "L"],
  ["OM", "Oman", a, F, ".om", "R"],
  ["PK", "Pakistan", a, P, ".pk", "L"],
  ["PS", "Palästina", a, F, ".ps", "R"],
  ["PH", "Philippinen", a, F, ".ph", "R"],
  ["QA", "Katar", a, F, ".qa", "R"],
  ["SG", "Singapur", a, F, ".sg", "L"],
  ["KR", "Südkorea", a, F, ".kr", "R"],
  ["LK", "Sri Lanka", a, F, ".lk", "L"],
  ["TW", "Taiwan", a, F, ".tw", "R"],
  ["TH", "Thailand", a, F, ".th", "L"],
  ["TR", "Türkei", a, F, ".tr", "R"],
  ["AE", "Vereinigte Arabische Emirate", a, F, ".ae", "R"],
  ["VN", "Vietnam", a, F, ".vn", "R"],

  ["BW", "Botswana", f, F, ".bw", "L"],
  ["EG", "Ägypten", f, P, ".eg", "R"],
  ["SZ", "Eswatini", f, F, ".sz", "L"],
  ["GH", "Ghana", f, F, ".gh", "R"],
  ["KE", "Kenia", f, F, ".ke", "L"],
  ["LS", "Lesotho", f, F, ".ls", "L"],
  ["MG", "Madagaskar", f, P, ".mg", "R"],
  ["ML", "Mali", f, P, ".ml", "R"],
  ["NA", "Namibia", f, F, ".na", "L"],
  ["NG", "Nigeria", f, F, ".ng", "R"],
  ["RE", "Réunion", f, F, ".re", "R"],
  ["RW", "Ruanda", f, F, ".rw", "R"],
  ["ST", "São Tomé und Príncipe", f, F, ".st", "R"],
  ["SN", "Senegal", f, F, ".sn", "R"],
  ["ZA", "Südafrika", f, F, ".za", "L"],
  ["TZ", "Tansania", f, P, ".tz", "L"],
  ["TN", "Tunesien", f, F, ".tn", "R"],
  ["UG", "Uganda", f, F, ".ug", "L"],

  ["BM", "Bermuda", n, F, ".bm", "L"],
  ["CA", "Kanada", n, F, ".ca", "R"],
  ["CR", "Costa Rica", n, F, ".cr", "R"],
  ["CW", "Curaçao", n, F, ".cw", "R"],
  ["DO", "Dominikanische Republik", n, F, ".do", "R"],
  ["GL", "Grönland", n, F, ".gl", "R"],
  ["GT", "Guatemala", n, F, ".gt", "R"],
  ["MQ", "Martinique", n, P, ".mq", "R"],
  ["MX", "Mexiko", n, F, ".mx", "R"],
  ["PA", "Panama", n, F, ".pa", "R"],
  ["PR", "Puerto Rico", n, F, ".pr", "R"],
  ["PM", "Saint-Pierre und Miquelon", n, P, ".pm", "R"],
  ["US", "USA", n, F, ".us", "R"],
  ["VI", "Amerikanische Jungferninseln", n, F, ".vi", "L"],

  ["AR", "Argentinien", s, F, ".ar", "R"],
  ["BO", "Bolivien", s, F, ".bo", "R"],
  ["BR", "Brasilien", s, F, ".br", "R"],
  ["CL", "Chile", s, F, ".cl", "R"],
  ["CO", "Kolumbien", s, F, ".co", "R"],
  ["EC", "Ecuador", s, F, ".ec", "R"],
  ["FK", "Falklandinseln", s, P, ".fk", "L"],
  ["PY", "Paraguay", s, F, ".py", "R"],
  ["PE", "Peru", s, F, ".pe", "R"],
  ["UY", "Uruguay", s, F, ".uy", "R"],

  ["AS", "Amerikanisch-Samoa", o, F, ".as", "R"],
  ["AU", "Australien", o, F, ".au", "L"],
  ["CX", "Weihnachtsinsel", o, F, ".cx", "L"],
  ["CC", "Kokosinseln", o, F, ".cc", "L"],
  ["GU", "Guam", o, F, ".gu", "R"],
  ["MP", "Nördliche Marianen", o, F, ".mp", "R"],
  ["NZ", "Neuseeland", o, F, ".nz", "L"],
  ["PN", "Pitcairninseln", o, F, ".pn", "L"],
  ["VU", "Vanuatu", o, P, ".vu", "R"],
];

/**
 * Nur einzelne Trekker-Aufnahmen, keine Strassen. Auf Vales Wunsch seit 0.16.0 nicht mehr in der App.
 * Zwei Quellen stimmen überein: Tabelle in Wikipedia und https://geohints.com/meta/cameraGens (geprüft am 29.12.2026).
 * Die Merkmale bleiben in content/, damit ein Land mit neuer Abdeckung sofort wieder dabei sein kann.
 */
export const UNCOVERED = ["AF", "BY", "CN", "EG", "FK", "IQ", "ML", "MQ", "PN", "TZ", "VU"];
/**
 * Gebiete, die zu einem anderen Staat gehören. Auf Vales Wunsch seit 0.17.2 nicht mehr in der App.
 * Kosovo, Palästina und Taiwan bleiben: Sie sind nicht überall anerkannt, haben aber eine eigene Regierung und gelten in GeoGuessr als eigene Länder.
 * Soll ein Gebiet zurückkommen, genügt es, den Code hier zu streichen. Der Lernfortschritt dazu ist noch im Spielstand.
 */
export const TERRITORIES = "AX FO GI IM JE SJ HK MO RE BM CW GL MQ PR PM VI FK AS CX CC GU MP PN".split(" ");
const isOut = (code: string) => UNCOVERED.includes(code) || TERRITORIES.includes(code);
export const ROWS: Row[] = ALL.filter((r) => !isOut(r[0]));
/** Entfernt Länder aus einer Liste, die nicht in der App sind. */
export const covered = (codes: string[]) => codes.filter((c) => !isOut(c));

/** Länder, die ganz oder zum grössten Teil südlich des südlichen Wendekreises liegen oder dort fast alle Strassen haben. */
export const SUN_NORTH = "NZ UY LS SZ ZA AR CL AU PN FK".split(" ");
/** Länder, die ganz oder teilweise zwischen den Wendekreisen liegen. Dort steht die Sonne je nach Jahreszeit im Norden oder Süden. */
export const SUN_BOTH = "BD KH CN HK IN ID LA MO MY OM PH SG LK TW TH AE VN BW EG GH KE MG ML NA NG RE RW ST SN TZ UG CR CW DO GT MQ MX PA PR US VI BO BR CO EC PY PE AS CX CC GU MP VU".split(" ");

/** Gebiete mit einzelnen Aufnahmen, zu denen es keine lernbaren Strassenmerkmale gibt. */
export const EXCLUDED = [
  ["AQ", "Antarktis", "nur Trekker, keine Strassen"],
  ["IO", "Britisches Territorium im Indischen Ozean", "nur einzelne Inselaufnahmen"],
  ["GS", "Südgeorgien", "nur einzelne Aufnahmen"],
  ["UM", "US-Aussengebiete", "nur Midway und einzelne Atolle"],
  ["–", "Akrotiri und Dekelia", "nur kurze Abschnitte, zählt im Spiel zum Umfeld von Zypern"],
] as const;
