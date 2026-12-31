import type { Continent, Coverage } from "./types";

/**
 * Stand der Street-View-Abdeckung. Quelle: Tabelle «Current coverage» in Wikipedia.
 * full = öffentliche Strassenabdeckung, partial = nur einzelne Orte oder Trekker.
 */
export const COVERAGE_SOURCE = "https://en.wikipedia.org/wiki/Google_Street_View_coverage";
export const CHECKED_AT = "2026-12-27";

type Row = [code: string, name: string, continent: Continent, coverage: Coverage, tld: string];

const e = "europe", a = "asia", f = "africa", n = "north-america", s = "south-america", o = "oceania";
const F = "full", P = "partial";

const ALL: Row[] = [
  ["AL", "Albanien", e, F, ".al"],
  ["AD", "Andorra", e, F, ".ad"],
  ["AT", "Österreich", e, F, ".at"],
  ["AX", "Åland", e, F, ".ax"],
  ["BY", "Belarus", e, P, ".by"],
  ["BE", "Belgien", e, F, ".be"],
  ["BA", "Bosnien und Herzegowina", e, F, ".ba"],
  ["BG", "Bulgarien", e, F, ".bg"],
  ["HR", "Kroatien", e, F, ".hr"],
  ["CY", "Zypern", e, F, ".cy"],
  ["CZ", "Tschechien", e, F, ".cz"],
  ["DK", "Dänemark", e, F, ".dk"],
  ["EE", "Estland", e, F, ".ee"],
  ["FO", "Färöer", e, F, ".fo"],
  ["FI", "Finnland", e, F, ".fi"],
  ["FR", "Frankreich", e, F, ".fr"],
  ["DE", "Deutschland", e, F, ".de"],
  ["GI", "Gibraltar", e, F, ".gi"],
  ["GR", "Griechenland", e, F, ".gr"],
  ["HU", "Ungarn", e, F, ".hu"],
  ["IS", "Island", e, F, ".is"],
  ["IE", "Irland", e, F, ".ie"],
  ["IM", "Insel Man", e, F, ".im"],
  ["IT", "Italien", e, F, ".it"],
  ["JE", "Jersey", e, F, ".je"],
  ["XK", "Kosovo", e, F, ""],
  ["LV", "Lettland", e, F, ".lv"],
  ["LI", "Liechtenstein", e, F, ".li"],
  ["LT", "Litauen", e, F, ".lt"],
  ["LU", "Luxemburg", e, F, ".lu"],
  ["MT", "Malta", e, F, ".mt"],
  ["MC", "Monaco", e, F, ".mc"],
  ["ME", "Montenegro", e, F, ".me"],
  ["NL", "Niederlande", e, F, ".nl"],
  ["MK", "Nordmazedonien", e, F, ".mk"],
  ["NO", "Norwegen", e, F, ".no"],
  ["PL", "Polen", e, F, ".pl"],
  ["PT", "Portugal", e, F, ".pt"],
  ["RO", "Rumänien", e, F, ".ro"],
  ["RU", "Russland", e, F, ".ru"],
  ["SM", "San Marino", e, F, ".sm"],
  ["RS", "Serbien", e, F, ".rs"],
  ["SK", "Slowakei", e, F, ".sk"],
  ["SI", "Slowenien", e, F, ".si"],
  ["ES", "Spanien", e, F, ".es"],
  ["SJ", "Spitzbergen", e, F, ""],
  ["SE", "Schweden", e, F, ".se"],
  ["CH", "Schweiz", e, F, ".ch"],
  ["UA", "Ukraine", e, F, ".ua"],
  ["GB", "Grossbritannien", e, F, ".uk"],

  ["AF", "Afghanistan", a, P, ".af"],
  ["BD", "Bangladesch", a, F, ".bd"],
  ["BT", "Bhutan", a, F, ".bt"],
  ["KH", "Kambodscha", a, F, ".kh"],
  ["CN", "China", a, P, ".cn"],
  ["GE", "Georgien", a, F, ".ge"],
  ["HK", "Hongkong", a, F, ".hk"],
  ["IN", "Indien", a, F, ".in"],
  ["ID", "Indonesien", a, F, ".id"],
  ["IQ", "Irak", a, P, ".iq"],
  ["IL", "Israel", a, F, ".il"],
  ["JP", "Japan", a, F, ".jp"],
  ["JO", "Jordanien", a, F, ".jo"],
  ["KZ", "Kasachstan", a, F, ".kz"],
  ["KG", "Kirgisistan", a, F, ".kg"],
  ["LA", "Laos", a, F, ".la"],
  ["LB", "Libanon", a, F, ".lb"],
  ["MO", "Macau", a, F, ".mo"],
  ["MY", "Malaysia", a, F, ".my"],
  ["MN", "Mongolei", a, F, ".mn"],
  ["NP", "Nepal", a, F, ".np"],
  ["OM", "Oman", a, F, ".om"],
  ["PK", "Pakistan", a, P, ".pk"],
  ["PS", "Palästina", a, F, ".ps"],
  ["PH", "Philippinen", a, F, ".ph"],
  ["QA", "Katar", a, F, ".qa"],
  ["SG", "Singapur", a, F, ".sg"],
  ["KR", "Südkorea", a, F, ".kr"],
  ["LK", "Sri Lanka", a, F, ".lk"],
  ["TW", "Taiwan", a, F, ".tw"],
  ["TH", "Thailand", a, F, ".th"],
  ["TR", "Türkei", a, F, ".tr"],
  ["AE", "Vereinigte Arabische Emirate", a, F, ".ae"],
  ["VN", "Vietnam", a, F, ".vn"],

  ["BW", "Botswana", f, F, ".bw"],
  ["EG", "Ägypten", f, P, ".eg"],
  ["SZ", "Eswatini", f, F, ".sz"],
  ["GH", "Ghana", f, F, ".gh"],
  ["KE", "Kenia", f, F, ".ke"],
  ["LS", "Lesotho", f, F, ".ls"],
  ["MG", "Madagaskar", f, P, ".mg"],
  ["ML", "Mali", f, P, ".ml"],
  ["NA", "Namibia", f, F, ".na"],
  ["NG", "Nigeria", f, F, ".ng"],
  ["RE", "Réunion", f, F, ".re"],
  ["RW", "Ruanda", f, F, ".rw"],
  ["ST", "São Tomé und Príncipe", f, F, ".st"],
  ["SN", "Senegal", f, F, ".sn"],
  ["ZA", "Südafrika", f, F, ".za"],
  ["TZ", "Tansania", f, P, ".tz"],
  ["TN", "Tunesien", f, F, ".tn"],
  ["UG", "Uganda", f, F, ".ug"],

  ["BM", "Bermuda", n, F, ".bm"],
  ["CA", "Kanada", n, F, ".ca"],
  ["CR", "Costa Rica", n, F, ".cr"],
  ["CW", "Curaçao", n, F, ".cw"],
  ["DO", "Dominikanische Republik", n, F, ".do"],
  ["GL", "Grönland", n, F, ".gl"],
  ["GT", "Guatemala", n, F, ".gt"],
  ["MQ", "Martinique", n, P, ".mq"],
  ["MX", "Mexiko", n, F, ".mx"],
  ["PA", "Panama", n, F, ".pa"],
  ["PR", "Puerto Rico", n, F, ".pr"],
  ["PM", "Saint-Pierre und Miquelon", n, P, ".pm"],
  ["US", "USA", n, F, ".us"],
  ["VI", "Amerikanische Jungferninseln", n, F, ".vi"],

  ["AR", "Argentinien", s, F, ".ar"],
  ["BO", "Bolivien", s, F, ".bo"],
  ["BR", "Brasilien", s, F, ".br"],
  ["CL", "Chile", s, F, ".cl"],
  ["CO", "Kolumbien", s, F, ".co"],
  ["EC", "Ecuador", s, F, ".ec"],
  ["FK", "Falklandinseln", s, P, ".fk"],
  ["PY", "Paraguay", s, F, ".py"],
  ["PE", "Peru", s, F, ".pe"],
  ["UY", "Uruguay", s, F, ".uy"],

  ["AS", "Amerikanisch-Samoa", o, F, ".as"],
  ["AU", "Australien", o, F, ".au"],
  ["CX", "Weihnachtsinsel", o, F, ".cx"],
  ["CC", "Kokosinseln", o, F, ".cc"],
  ["GU", "Guam", o, F, ".gu"],
  ["MP", "Nördliche Marianen", o, F, ".mp"],
  ["NZ", "Neuseeland", o, F, ".nz"],
  ["PN", "Pitcairninseln", o, F, ".pn"],
  ["VU", "Vanuatu", o, P, ".vu"],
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

/** Gebiete mit einzelnen Aufnahmen, zu denen es keine lernbaren Strassenmerkmale gibt. */
export const EXCLUDED = [
  ["AQ", "Antarktis", "nur Trekker, keine Strassen"],
  ["IO", "Britisches Territorium im Indischen Ozean", "nur einzelne Inselaufnahmen"],
  ["GS", "Südgeorgien", "nur einzelne Aufnahmen"],
  ["UM", "US-Aussengebiete", "nur Midway und einzelne Atolle"],
  ["–", "Akrotiri und Dekelia", "nur kurze Abschnitte, zählt im Spiel zum Umfeld von Zypern"],
] as const;
