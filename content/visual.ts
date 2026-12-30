import { type LineSpec, C, drawBollard, drawChevron, drawCrossing, drawPlate, drawPole, drawPost, drawRoad, drawStop, drawTaxi, drawWarning } from "./draw";
import { drawEuroPole, drawEyeSign, drawStone } from "./draw-pole";
import { drawStoneKind } from "./draw-stone";
import { drawCar, type CarSpec } from "./draw-car";
import type { Category, Clue } from "./types";

const { INK, SIGN_RED: RED, SIGN_BLUE: BLUE, SIGN_YELLOW: YELLOW, WHITE } = C;
const EU = "#1746a2", ORANGE = "#f07f13", SOFT = "#d7dcdd";

/** Quellen: Community-Guide Plonk It (nur zum Nachprüfen, Texte und Bilder sind eigene) und Wikipedia. */
const pk = (...slugs: string[]) => slugs.map((s) => `https://www.plonkit.net/${s}`);
const wp = (...pages: string[]) => pages.map((p) => `https://en.wikipedia.org/wiki/${p}`);

export type VisualClue = Omit<Pick<Clue, "id" | "countries" | "alsoIn" | "category" | "title" | "explanation" | "mnemonic" | "difficulty" | "usefulness" | "text" | "sources" | "confidence">, "mnemonic"> & { mnemonic?: string; svg?: string; marked?: string };

const list = (s: string) => (s.trim() ? s.trim().split(/\s+/) : []);
type Opt = { svg?: string; marked?: string; text?: string; also?: string; memo?: string; d?: Clue["difficulty"]; u?: Clue["usefulness"]; src: string[]; conf?: Clue["confidence"] };
const c = (category: Category, id: string, countries: string, title: string, explanation: string, o: Opt): VisualClue => ({
  id: `${category}:${id}`, category, countries: list(countries), alsoIn: list(o.also ?? "").filter((x) => !list(countries).includes(x)), title, explanation, mnemonic: o.memo,
  difficulty: o.d ?? 2, usefulness: o.u ?? 2, svg: o.svg, marked: o.marked, text: o.text, sources: o.src, confidence: o.conf ?? "medium",
});

/* ================= Poller ================= */
const band = (y: number, h: number, fill: string, skew = 0) => ({ y, h, fill, skew });
const rect = (y: number, h: number, fill: string, w = 0.36, x = 0) => ({ kind: "rect" as const, y, h, fill, w, x });
const circ = (y: number, h: number, fill: string, x = 0) => ({ kind: "circle" as const, y, h, fill, x });

// Quellen für Poller und Masten ausserhalb Europas, wo Plonk It nichts Eigenes beschreibt
const BO = ["https://geomastr.com/bollards/", "https://signlore.org/en/bollards/"];
const BG = "https://www.geocoach.me/maps/027b9391-6ab0-406a-9271-ecf49022e0ae/geocoach-world-bollards-0c9b8d10";
const PO = ["https://geomastr.com/utility-poles/", "https://geometas.com/metas/categories/poles/", "https://metaspotter.com/en/utility-poles/"];
const bollards: VisualClue[] = [
  c("bollard", "ch", "CH LI", "Rund, schwarzes Band, heller Reflektor", "Weisser Pfosten mit schwarzem Band und weissem oder grauem Reflektor. Oben oft abgerundet.",
    { svg: drawBollard({ shape: "round", marks: [band(0.13, 0.2, INK), rect(0.16, 0.14, SOFT, 0.34)] }), also: "DE LU AT SE FI NO LT LV EE RU KZ BE BR IL", memo: "Rund wie ein Fünfliber.", u: 3, src: pk("switzerland", "liechtenstein") }),
  c("bollard", "de", "DE LU", "Keilförmig, schräges schwarzes Band", "Weisser, keilförmiger Leitpfosten mit schrägem schwarzem Band und hohem hellgrauem Reflektor. In Deutschland stehen sie sehr dicht.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.12, 0.23, INK, 0.12), rect(0.15, 0.17, SOFT, 0.3)] }), also: "CH LI RU SE FI NO AT LT LV EE KZ BE UA BY IL KR", memo: "Alle 50 Meter einer: Deutschland mag Ordnung.", u: 3, src: pk("germany", "luxembourg") }),
  c("bollard", "at", "AT SI ME BA", "Schwarze Kappe, roter Reflektor vorne", "Weisser Pfosten mit schwarzem Kopf. Darunter sitzt vorne ein roter Reflektor. In Österreich ist er eher dunkelrot, in Slowenien leuchtend rot.",
    { svg: drawBollard({ shape: "wedge", marks: [band(-0.05, 0.19, INK), rect(0.18, 0.13, "#b3121b", 0.4)] }), also: "IT AL SM MC HR HU MK BA RS XK KZ RU GE", memo: "Schwarze Mütze für die Alpen.", u: 3, src: [...pk("austria", "slovenia", "montenegro"), "https://geomastr.com/country/bosnia-and-herzegovina/"] }),
  c("bollard", "it", "IT AL SM", "Dreieckig, schräger schwarzer Kopf", "Im Querschnitt dreieckig, weiss mit schwarzem, schrägem Kopf. Vorne roter, hinten heller Reflektor.",
    { svg: drawBollard({ shape: "slant", marks: [band(-0.05, 0.3, INK), rect(0.15, 0.1, "#d0161f", 0.4)] }), also: "AT SI ME MC XK MK HR KZ RU GE", u: 3, src: pk("italy", "albania", "san-marino") }),
  c("bollard", "fr", "FR SN RE", "Rund mit Spitze und Reflektorring", "Runder weisser Pfosten mit spitzem Kopf. Der graue oder rote Reflektor läuft als Ring ganz herum.",
    { svg: drawBollard({ shape: "point", marks: [band(0.16, 0.1, "#a9b0b4")] }), also: "NL MC LU MQ PM BE AD CH TN", memo: "Spitz wie ein Bleistift.", u: 3, src: pk("france", "senegal", "reunion") }),
  c("bollard", "pl", "PL", "Rotes Band rundherum", "Weisser Pfosten, dessen roter Streifen ganz um den Pfosten läuft. Darin sitzt der Reflektor.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.12, 0.17, "#cf1b24", 0.08), rect(0.15, 0.1, "#f0646a", 0.3)] }), also: "NZ TN", memo: "Weiss und Rot wie die Flagge.", u: 3, src: pk("poland") }),
  c("bollard", "dk", "DK", "Gelber Reflektor, dunkeloranger Streifen", "Weisser Pfosten mit gelbem Reflektor und dunkelorangem Streifen. Diese Kombination ist typisch für Dänemark.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.1, 0.05, "#c9560c"), rect(0.18, 0.13, "#ffd21c", 0.42)] }), also: "BE", u: 3, src: pk("denmark") }),
  c("bollard", "cz", "CZ SK", "Zwei orange Reflektoren vorne", "Vorne zwei orange Reflektoren übereinander im schwarzen Band, hinten nur ein weisser.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.1, 0.27, INK, 0.1), rect(0.13, 0.08, ORANGE, 0.36), rect(0.24, 0.08, ORANGE, 0.36)], back: [band(0.1, 0.27, INK, -0.1), rect(0.17, 0.12, "#f6f7f7", 0.36)] }), memo: "Tschechien und Slowakei: zwei Länder, zwei Reflektoren.", u: 3, src: pk("czechia", "slovakia") }),
  c("bollard", "hu", "HU HR", "Schwarzes Feld mit rotem Reflektor", "Weisser, keilförmiger Pfosten mit schwarzem Feld. Vorne roter, hinten weisser Reflektor. Beim kroatischen sind die Kanten schärfer, beim ungarischen runder.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.12, 0.24, INK), rect(0.16, 0.15, "#d0161f", 0.4)] }), also: "MK SK LT RS BA AT SI ME RU UA KZ GE BR", d: 3, src: pk("hungary", "croatia") }),
  c("bollard", "is", "IS", "Gelb mit weissem Reflektor", "Kräftig gelber Pfosten mit weissem Reflektor. Steht an fast jeder Landstrasse.",
    { svg: drawBollard({ shape: "wedge", body: "#f7c80e", marks: [rect(0.13, 0.12, "#ffffff", 0.44)] }), also: "FO TR FR BT", memo: "Gelb sieht man auch im Schneesturm.", d: 1, u: 3, src: pk("iceland") }),
  c("bollard", "es", "ES AD CL", "Gelb-oranger Reflektor vorne", "Weisser, meist hohler Pfosten mit gelb-orangem Reflektor. In Spanien hinten oft zwei weisse Punkte.",
    { svg: drawBollard({ shape: "round", marks: [band(0.13, 0.19, INK), rect(0.16, 0.13, "#ffa414", 0.4)] }), also: "PT BE DK DE LU FR IT LT LV EE AR CO BR", u: 3, src: pk("spain", "andorra", "chile") }),
  c("bollard", "gb", "GB", "Schwarz oben und unten, weiss in der Mitte", "Abgerundeter Pfosten: Kopf und Fuss schwarz, in der Mitte weiss mit rotem Reflektor.",
    { svg: drawBollard({ shape: "round", marks: [band(-0.05, 0.22, INK), rect(0.22, 0.12, "#d0161f", 0.4), band(0.6, 0.5, INK)] }), also: "ID CY IE IM JE GI MT MY CA", u: 3, src: pk("united-kingdom") }),
  c("bollard", "red-front", "AU NL TR CY CX", "Schlicht weiss, roter Reflektor vorne", "Einfacher weisser Pfosten mit rotem Reflektor auf der Vorderseite, ohne schwarzes Band.",
    { svg: drawBollard({ shape: "block", marks: [rect(0.1, 0.12, "#d0161f", 0.42)] }), also: "NZ CY RO BE CC AT SI ME DK GR MY ZA", memo: "Drei Kontinente, ein Pfosten: hier entscheidet die Landschaft.", u: 3, src: [...pk("australia", "netherlands", "turkey", "christmas-island"), "https://metaguessr.io/en/country/CY"] }),
  c("bollard", "nz", "NZ", "Roter Streifen um den Kopf", "Der rote Streifen läuft oben um den Pfosten. Vorne oder hinten sitzt ein schmaler gelber oder weisser Reflektor.",
    { svg: drawBollard({ shape: "round", marks: [band(0.09, 0.13, "#cf1b24"), rect(0.26, 0.12, "#ffe27a", 0.16)] }), also: "PL AU TN", u: 3, src: pk("new-zealand") }),
  c("bollard", "mx", "MX", "Kleiner weisser Zylinder, schwarzer Fuss", "Kurzer, weisser, zylindrischer Pfosten mit schwarzem unterem Teil. Typisch für Mexiko.",
    { svg: drawBollard({ shape: "block", marks: [band(0.66, 0.4, INK), rect(0.12, 0.08, "#ffd21c", 0.4)] }), also: "LK GT CA", src: pk("mexico") }),
  c("bollard", "th", "TH KH LA ID", "Eckig, schwarz-weiss gestreift", "Quadratischer Betonpfosten mit schwarzen und weissen Streifen. In Thailand oben zugespitzt.",
    { svg: drawBollard({ shape: "square-point", marks: [band(0.2, 0.15, INK), band(0.5, 0.15, INK), band(0.8, 0.2, INK)] }), also: "NP MY VN PH IN BD LK GT CA BT", u: 3, src: pk("thailand", "cambodia", "laos", "indonesia") }),
  c("bollard", "bd", "BD KH LA", "Beton, rot-weiss gestreift", "Klobiger Betonpfosten in Rot und Weiss, rund oder eckig.",
    { svg: drawBollard({ shape: "block", marks: [band(-0.02, 0.2, "#cf1b24"), band(0.38, 0.2, "#cf1b24"), band(0.78, 0.25, "#cf1b24")] }), also: "EC PE NP TH IN VN MY ID LK PK RW UG KE BT", d: 3, src: pk("bangladesh", "cambodia", "laos") }),
  c("bollard", "lk", "LK", "Kurz und breit, schwarzer Fuss", "Niedriger, breiter Stein, der sich nach oben verjüngt. Fuss schwarz, Kopf weiss. Typisch für Sri Lanka.",
    { svg: drawBollard({ shape: "low", marks: [band(0.52, 0.5, INK)] }), also: "MX IN BT", src: pk("sri-lanka") }),
  c("bollard", "np", "NP", "Schwarz-weiss mit rotem Kopf", "Betonpfosten mit drei bis fünf schwarz-weissen Streifen und oft roter Spitze.",
    { svg: drawBollard({ shape: "block", marks: [band(-0.02, 0.16, "#cf1b24"), band(0.3, 0.15, INK), band(0.58, 0.15, INK), band(0.86, 0.2, INK)] }), also: "TH KH LA ID MY IN BD BT", src: pk("nepal") }),
  c("bollard", "ec", "EC", "Rund, unter dem Kopf rot", "Runder weisser Pfosten. Unter dem Kopf sitzt ein breites rotes Feld, manchmal sind es zwei rote Ringe. Ecuador ist eines der wenigen lateinamerikanischen Länder mit vielen Pollern.",
    { svg: drawBollard({ shape: "round", marks: [band(0.12, 0.09, "#cf1b24"), band(0.3, 0.09, "#cf1b24")] }), also: "TN MN BD KH LA PL NZ CO", d: 3, src: pk("ecuador") }),
  c("bollard", "pe", "PE", "Betonkeil in Rot oder Gelb", "Dreieckiger, bemalter Betonklotz am Strassenrand, rot oder gelb.",
    { svg: drawBollard({ shape: "cone", body: "#d8332b", marks: [band(0.0, 0.18, "#f2c51b")] }), also: "BO CO EC BD KH BT", d: 3, src: pk("peru") }),
  c("bollard", "tw", "TW", "Mehrere runde Reflektoren auf Schwarz", "Zwei oder drei runde Reflektoren übereinander auf schwarzem Feld.",
    { svg: drawBollard({ shape: "round", marks: [band(0.07, 0.36, INK), circ(0.15, 0.045, ORANGE), circ(0.26, 0.045, ORANGE), circ(0.37, 0.045, ORANGE)] }), also: "JP KR", src: pk("taiwan") }),
  c("bollard", "jp", "JP", "Schlanker Pfosten mit rundem Reflektor", "Einfacher, schlanker weisser Pfosten mit rundem Reflektor ganz oben.",
    { svg: drawBollard({ shape: "baton", marks: [circ(0.1, 0.055, ORANGE)] }), also: "TW KR EE", u: 3, src: pk("japan") }),
  c("bollard", "fo", "FO", "Gelber Holzstock, oben rot", "Dünner Holzstock, meist gelb gestrichen, die Spitze manchmal rot.",
    { svg: drawBollard({ shape: "stick", body: "#f3c51d", marks: [band(-0.02, 0.14, "#cf1b24")] }), also: "IS NO SE", src: pk("faroe-islands") }),
  c("bollard", "ph", "PH", "Hoher, eckiger gelber Stein", "Hohe, eckige gelbe Strassensteine. Diese Form ist typisch für die Philippinen.",
    { svg: drawBollard({ shape: "block", body: "#f3c51d", marks: [band(0.86, 0.2, INK)] }), also: "ID IS FO BT", u: 3, src: pk("philippines") }),
  c("bollard", "ie", "IE", "Grün und weiss", "Grün-weisser Pfosten. Nicht nur in Irland zu finden, aber hilfreich, um es von Grossbritannien zu trennen.",
    { svg: drawBollard({ shape: "round", marks: [band(-0.05, 0.36, "#1f7a43"), rect(0.13, 0.11, SOFT, 0.4), band(0.7, 0.4, "#1f7a43")] }), also: "DK GB FR JE IM", memo: "Grüne Insel, grüner Pfosten.", src: pk("ireland") }),
  c("bollard", "vn", "VN", "Kurzer weisser Stein mit roter Kappe", "Niedriger, eckiger Betonpfosten: weiss mit rotem Kopf. Steht in Vietnam oft in dichten Reihen in Kurven.",
    { svg: drawBollard({ shape: "block", marks: [band(-0.02, 0.24, "#cf1b24")] }), also: "KH LA TH BD NP PE CO QA MY ID IN BT", memo: "Rote Mütze, wie die Farbe der Flagge.", u: 3, src: [...BO, BG] }),
  c("bollard", "pe-top", "PE", "Weisser Pfosten mit gelbem Kopf", "Schlanker weisser Pfosten, dessen Kopf gelb, seltener rot ist.",
    { svg: drawBollard({ shape: "block", marks: [band(-0.02, 0.14, "#f2b21b")] }), also: "CO BO QA BT VN EC MY PH", d: 3, src: [...BO, BG] }),
  c("bollard", "mn", "MN", "Kegelform mit zwei roten Bändern", "Weisser Pfosten, geformt wie ein Kegel beim Bowling, mit zwei roten Bändern. Fast nur in der Mongolei.",
    { svg: drawBollard({ shape: "skittle", marks: [band(0.13, 0.12, "#cf1b24"), band(0.34, 0.12, "#cf1b24")] }), also: "EC BD", memo: "Ein Bowlingkegel in der Steppe.", u: 3, src: [...BO, BG] }),
  c("bollard", "kr", "KR", "Schräges schwarzes Feld, grosser runder Reflektor", "Weisser Pfosten mit schrägem schwarzem Feld. Der runde Reflektor ist vorne weiss, hinten gelb.",
    { svg: drawBollard({ shape: "round", marks: [band(0.08, 0.26, INK, 0.12), circ(0.21, 0.07, "#f6f7f7")], back: [band(0.08, 0.26, INK, -0.12), circ(0.21, 0.07, "#ffc21c")] }), also: "PT JP TW", u: 3, src: [...BO, BG] }),
  c("bollard", "il", "IL", "Schräges schwarzes Band, hinten zwei weisse Punkte", "Sieht dem deutschen Pfosten sehr ähnlich: vorne ein weisser Streifen, hinten zwei weisse Punkte. Die trockene Landschaft und die hebräische Schrift entscheiden.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.1, 0.25, INK, 0.12), rect(0.14, 0.17, SOFT, 0.26)], back: [band(0.1, 0.25, INK, -0.12), circ(0.16, 0.035, "#f6f7f7"), circ(0.28, 0.035, "#f6f7f7")] }), also: "DE LU CH AT SE FI NO RU LT LV EE KZ ES JO PS UA BY BE", d: 3, src: [...BO, BG] }),
  c("bollard", "kz", "KZ", "Schräges schwarzes Feld, roter Reflektor", "Weisser, kantiger Pfosten. Oben sitzt ein schräges schwarzes Feld mit rotem Reflektor, die Rückseite ist weiss. Denselben Typ gibt es auch in Russland und Georgien.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.14, 0.24, INK, 0.14), rect(0.18, 0.15, "#cf1b24", 0.36)] }), also: "RU GE KG UA BY AT SI ME IT AL SM HU HR MK XK RS BA", d: 3, src: [...BO, BG] }),
  c("bollard", "kg", "KG", "Klobig mit schmalem, schrägem Streifen", "Gedrungener weisser Betonpfosten mit einem schmalen, schrägen schwarzen Streifen und ohne Reflektor.",
    { svg: drawBollard({ shape: "low", marks: [band(0.2, 0.13, INK, 0.12)] }), also: "KZ RU MN GE UA BY", d: 3, src: [...BO, BG] }),
  c("bollard", "my", "MY", "Schlank, roter Reflektor, unten schwarz", "Schmaler weisser Pfosten mit rotem Reflektor oben. Auf der unteren Hälfte sitzen schwarze Felder.",
    { svg: drawBollard({ shape: "block", marks: [rect(0.07, 0.11, "#cf1b24", 0.4), band(0.5, 0.13, INK), band(0.76, 0.13, INK)] }), also: "GB ID TH KH LA SG NP LK", d: 3, src: [...BO, BG] }),
  c("bollard", "uy", "UY", "Hoher weisser Betonpfosten mit Reflektor", "Eckiger Betonpfosten, ungefähr 1,2 Meter hoch. Der Reflektor ist vorne weiss oder silbern, hinten gelb.",
    { svg: drawBollard({ shape: "block", marks: [rect(0.08, 0.12, "#bfc7ca", 0.42)], back: [rect(0.08, 0.12, "#ffd21c", 0.42)] }), also: "AR BR ZA AU NZ CL PY CY", d: 3, src: [...BO, BG] }),
  c("bollard", "gt", "GT", "Rund mit zwei schwarzen Ringen", "Runder weisser Pfosten, um den oben zwei schwarze Ringe laufen.",
    { svg: drawBollard({ shape: "round", marks: [band(0.1, 0.08, INK), band(0.27, 0.08, INK)] }), also: "CA MX TH KH LA ID", d: 3, src: [...BO, BG] }),
  c("bollard", "ca", "CA", "Schwarzer Kopf und zweites schwarzes Band", "Runder weisser Pfosten mit schwarzem Kopf und einem weiteren schwarzen Band. Kommt vor allem in Alberta vor.",
    { svg: drawBollard({ shape: "round", marks: [band(-0.05, 0.16, INK), band(0.22, 0.1, INK)] }), also: "GT MX TH KH LA ID US GB", d: 3, src: [...BO, BG] }),
  c("bollard", "us", "US", "Dünner Metallpfosten mit kleinem Reflektor", "Schmaler Metallpfosten mit einem kleinen Reflektor. Farbe und Form wechseln je nach Bundesstaat.",
    { svg: drawBollard({ shape: "stick", body: "#9aa4a8", marks: [band(0.03, 0.1, "#f6f7f7")] }), also: "CA MX PR GU MP AS VI AU ZA BW NA KE LS", d: 3, src: [...BO, BG] }),
  c("bollard", "br", "BR", "Rund, Reflektor im schwarzen Rahmen", "Runder weisser Pfosten, dessen Reflektor in einem schwarzen Feld sitzt. In Brasilien stehen Poller selten.",
    { svg: drawBollard({ shape: "round", marks: [rect(0.09, 0.22, INK, 0.62), rect(0.13, 0.14, "#e9ecec", 0.36)] }), also: "CH LI ES AD CL AR CO PT DE LU LT LV EE BE AT SE NO FI HU HR UY PY", d: 3, src: [...BO, BG] }),
  c("bollard", "tn", "TN", "Rund mit rotem Band oben", "Runder weisser Pfosten mit einem roten, manchmal blauen Band kurz unter dem Kopf.",
    { svg: drawBollard({ shape: "round", marks: [band(0.09, 0.14, "#cf1b24")] }), also: "PL NZ EC FR SN RE CO PE QA BO", d: 3, src: [...BO, BG] }),
  c("bollard", "rw", "RW", "Dick und rund, rot-weiss gestreift", "Dicker, runder Pfosten mit breiten roten und weissen Bändern.",
    { svg: drawBollard({ shape: "low", marks: [band(-0.02, 0.24, "#cf1b24"), band(0.44, 0.24, "#cf1b24"), band(0.88, 0.2, "#cf1b24")] }), also: "BD KH LA NP TH PE EC UG KE ID IN VN MY LK PK TZ", d: 3, src: [...BO, BG] }),
  c("bollard", "za", "ZA", "Breiter weisser Beton, eckiger Reflektor", "Breiter weisser Betonpfosten mit viereckigem Reflektor, vorne rot und hinten gelb.",
    { svg: drawBollard({ shape: "low", marks: [rect(0.14, 0.18, "#cf1b24", 0.34)], back: [rect(0.14, 0.18, "#ffd21c", 0.34)] }), also: "BW LS SZ NA UY AU NL TR CX NZ", d: 3, src: [...BO, BG] }),
  c("bollard", "bt", "BT", "Kilometerstein in Weiss und Gelb", "Kleiner Stein am Strassenrand, weiss und gelb. Darauf steht, wie weit es bis zum nächsten Ort ist, auf der Rückseite die Angabe für die Gegenrichtung. Die genaue Form auf der Zeichnung ist ein Beispiel.",
    { svg: drawBollard({ shape: "low", marks: [band(-0.02, 0.34, "#f2c51b")] }), also: "IN NP BD PK LK TH VN LA KH PH PE CO BO QA MY ID EC", d: 3, src: ["https://geometas.com/metas/categories/bollards", "https://geotips.net/asia/"] }),
];

/* ================= Kennzeichen ================= */
const W = "#f6f7f5", YP = "#f5c518";
const plates: VisualClue[] = [
  c("plate", "eu", "AT DE PL ES IE HU BG EE LV LT SE RS GR DK NO FI TR SK CZ RO HR SI", "Lang und weiss, links ein blauer Streifen", "Das europäische Standardmuster: weiss mit blauem Streifen links. Hilft vor allem beim Ausschliessen.",
    { svg: drawPlate({ bg: W, left: EU }), also: "PT CY MT ME MK SN FR IT AL MC BA XK GE GB UA KZ AD BE LU NL VN PM RE MQ SM BY", d: 3, u: 1, src: pk("austria", "poland", "ireland", "sweden", "turkey") }),
  c("plate", "two-blue", "FR IT AL", "Blaue Streifen links und rechts", "Weiss mit blauem Streifen auf beiden Seiten. In Italien ist das vordere Schild deutlich kürzer.",
    { svg: drawPlate({ bg: W, left: EU, right: EU }), also: "RE MQ PM MC SM", memo: "Zwei Streifen wie zwei Riviera-Küsten: Frankreich und Italien.", u: 3, src: pk("france", "italy", "albania") }),
  c("plate", "red-left", "AL KG", "Roter Streifen links", "Weiss mit rotem Streifen links. In Europa gibt es das nur in Albanien.",
    { svg: drawPlate({ bg: W, left: "#c8202a" }), also: "AE QA ME MK IM JE", d: 3, src: pk("albania", "kyrgyzstan") }),
  c("plate", "yellow-blue", "NL LU IL", "Gelb mit blauem Streifen links", "Vorne und hinten gelb, links ein blauer Streifen. In Europa typisch für die Niederlande und Luxemburg.",
    { svg: drawPlate({ bg: YP, left: EU }), also: "PS DK GB FR CY PM SE GR GI JE IM BE RE MQ MC", u: 3, src: pk("netherlands", "luxembourg", "israel-west-bank") }),
  c("plate", "uk", "GB GI HK KE UG LK", "Vorne weiss, hinten gelb", "Britisches Muster: Das vordere Schild ist weiss, das hintere gelb.",
    { svg: drawPlate({ bg: W }, { bg: YP }), also: "JE IM CY SG BW MT ZA LS SZ NA FR IE MY RW TZ BM FK", memo: "Hinten Senf, vorne Mayo: sehr britisch.", u: 3, src: pk("united-kingdom", "hong-kong", "kenya", "uganda", "sri-lanka", "gibraltar") }),
  c("plate", "ch", "CH", "Kurz und weiss mit zwei Wappen", "Weiss ohne blauen Streifen. Hinten links das Schweizer Wappen, rechts das Kantonswappen. Das vordere Schild ist auffallend kurz.",
    { svg: drawPlate({ bg: W, short: true, emblem: ["#d5202a", "#2d6bb5"], blocks: 5 }), also: "LI", d: 1, u: 3, src: pk("switzerland") }),
  c("plate", "black", "LI MY ID TN MO SG", "Schwarz mit weisser Schrift", "Schwarzes Schild, helle Zeichen. Verpixelt zeigt Malaysia meist zwei helle Blöcke, Indonesien drei.",
    { svg: drawPlate({ bg: "#1b1f22", fg: "#eef0ef", border: "#6b7478" }), also: "AR BD NP QA HK IN PK LB AU TH VN PS IL", u: 3, src: pk("liechtenstein", "malaysia", "indonesia", "tunisia", "macau", "singapore") }),
  c("plate", "pt", "PT", "Gelber Streifen rechts", "Links blau, rechts ein gelber Streifen. Neuere Schilder haben nur noch den blauen.",
    { svg: drawPlate({ bg: W, left: EU, right: YP }), memo: "Portugal liegt am Rand, der gelbe Streifen auch.", u: 3, src: pk("portugal") }),
  c("plate", "ad", "AD", "Oranger Punkt links", "Weisses Schild mit einem orangen Fleck auf der linken Seite. In Europa einzigartig.",
    { svg: drawPlate({ bg: W, dot: ORANGE }), src: pk("andorra") }),
  c("plate", "be", "BE", "Rote Schrift auf Weiss", "Weisser Grund mit roten Zeichen. Verpixelt wirkt das Schild rötlich.",
    { svg: drawPlate({ bg: W, fg: "#b01522", left: EU, border: "#b01522" }), u: 3, conf: "high", src: wp("Vehicle_registration_plates_of_Belgium") }),
  c("plate", "blue-text", "IS BO CR KH SM LS", "Weiss mit blauer Schrift, ohne Streifen", "Ganz weiss, die Zeichen sind blau. Durch die Verpixelung bleibt nur ein bläulicher Schimmer.",
    { svg: drawPlate({ bg: W, fg: "#2a5caa" }), also: "AX CL UY NA CW BE RU GR PA JP VN GT DO PH QA", d: 3, src: pk("iceland", "bolivia", "costa-rica", "cambodia", "san-marino", "lesotho") }),
  c("plate", "ua", "UA", "Blau-gelber Streifen links", "Weiss, links ein Streifen in den Farben der ukrainischen Flagge.",
    { svg: drawPlate({ bg: W, left: ["#1f63c4", "#ffd500"] }), memo: "Die Flagge steht auf dem Schild.", u: 3, src: pk("ukraine") }),
  c("plate", "ru", "RU BM UY NZ", "Ganz weiss mit schwarzer Schrift", "Kein Streifen, keine Farbe. In Europa spricht das stark für Russland.",
    { svg: drawPlate({ bg: W }), also: "BY MC GR MK HR JO KZ CH AE GB MT CW BW KR NG GH PE CL PH IN BD KG LB EG IQ MN TH LA VN TW HK QA US CA MX CO EC BO CR GT DO PR AU ZA SZ LS NA KE UG IS SM KH AX BA XK GE RS AR BR PY PA TZ RW CX", d: 4, u: 1, src: pk("russia", "bermuda", "uruguay", "new-zealand") }),
  c("plate", "red", "BT NP", "Rotes Schild", "Vollständig rotes Schild mit heller Schrift. In Bhutan fast überall, in Nepal bei Privatfahrzeugen.",
    { svg: drawPlate({ bg: "#c01d26", fg: "#f7f2ec" }), also: "OM BR CY SG BE TR", memo: "Rot im Himalaja.", d: 1, u: 3, src: pk("bhutan", "nepal") }),
  c("plate", "yellow", "CO LA OM CX NA", "Ganz gelb, ohne Streifen", "Gelbes Schild ohne blauen Streifen. In Südamerika fast nur in Kolumbien.",
    { svg: drawPlate({ bg: YP }), also: "PE GH TH IN KR BT GR SE HU BW GB HK KE UG LK JP FR DK GI IM JE ZA CY MC PM RE NL LU IL PS ID MY CC BD VN QA MT", u: 3, src: pk("colombia", "laos", "oman", "christmas-island", "namibia") }),
  c("plate", "sn", "SN", "Blaues Schild", "Ganz blau mit heller Schrift. In Afrika nur im Senegal; neuere Schilder sind weiss mit blauem Streifen.",
    { svg: drawPlate({ bg: "#1d57b0", fg: "#f4f6f8" }), also: "NL LA QA VN CN", u: 3, src: pk("senegal") }),
  c("plate", "blue-top", "AR BR", "Blauer Balken oben", "Weiss mit blauem Balken über die ganze Oberkante. Das neuere südamerikanische Muster.",
    { svg: drawPlate({ bg: W, top: "#1b49a5" }), also: "UY PY PA CO EC", u: 3, src: pk("argentina", "brazil") }),
  c("plate", "pa", "PA", "Kurz, türkiser Balken oben", "Kurzes weisses Schild mit türkisem Streifen oben. Vorne fehlt es oft.",
    { svg: drawPlate({ bg: W, short: true, top: "#1fa7a6", blocks: 5 }), also: "AR BR PY", src: pk("panama") }),
  c("plate", "do", "DO", "Kurz, oben blassgelb", "Oben blassgelb, unten weiss. Vorne ist kein Schild vorgeschrieben.",
    { svg: drawPlate({ bg: W, short: true, top: "#f1df86", blocks: 6 }), also: "US PE", d: 3, src: pk("dominican-republic") }),
  c("plate", "jp", "JP", "Kurz, weiss mit grüner Schrift", "Kurzes weisses Schild mit grünen Zeichen. Kleinwagen haben gelbe Schilder mit schwarzer Schrift.",
    { svg: drawPlate({ bg: W, short: true, fg: "#1c7244", blocks: 4 }), also: "PH KR NG", u: 3, src: pk("japan") }),
  c("plate", "ng", "NG", "Kurz mit grünem Schimmer", "Kurzes helles Schild, das verpixelt leicht grünlich wirkt.",
    { svg: drawPlate({ bg: "#e6f0e4", short: true, fg: "#3d8a56", blocks: 5 }), also: "PH JP PK KR", d: 3, src: pk("nigeria") }),
  c("plate", "qa", "QA", "Weinroter Streifen links", "Lang und weiss, links ein weinroter Streifen in der Farbe der Flagge.",
    { svg: drawPlate({ bg: W, left: "#7d1638" }), also: "AL KG AE", src: pk("qatar") }),
  c("plate", "green-left", "JO PK", "Grüner Streifen links", "Weiss mit grünem Streifen links. In Jordanien bei Taxis und Lieferwagen, in Pakistan beim Schild der Provinz Punjab.",
    { svg: drawPlate({ bg: W, left: "#1d7d45" }), also: "GB NO", d: 3, src: pk("jordan", "pakistan") }),
  c("plate", "sz", "SZ", "Untere Hälfte grün", "Langes Schild, dessen unterer Teil grün ist.",
    { svg: drawPlate({ bg: W, bottom: "#57a35f" }), also: "ZA LS", d: 3, src: pk("eswatini") }),
  c("plate", "uk-red", "IM JE", "Vorne weiss, hinten gelb, links ein rotes Feld", "Britisches Muster mit rotem Feld links: auf der Insel Man ein roter Streifen, in Jersey das rote Wappen.",
    { svg: drawPlate({ bg: W, left: "#c8202a" }, { bg: YP, left: "#c8202a" }), also: "GB AL KG", d: 3, u: 3, src: pk("isle-of-man", "jersey") }),
  c("plate", "red-emblem", "ME MK", "Rotes Feld links neben den Zeichen", "Weiss, neben dem linken Rand ein roter Fleck. In Montenegro ist es das Wappen auf rotem Kreis.",
    { svg: drawPlate({ bg: W, left: EU, emblem: ["#cc2530"] }), also: "RS SM LI CH XK AL SK CZ", d: 3, src: pk("montenegro", "north-macedonia") }),
];

/* ================= Kurvenpfeile ================= */
const redWhiteMix = "BG RO TR MK DE HR ZA PH KZ AT HU QA NG BW SZ LS NA ME DK NL BE ID MY IN KE UG TN SN GH RU UA EE BA XK GE SE NO OM AE CL";
const chevrons: VisualClue[] = [
  c("chevron", "white-black", "CH GB AL IT GR ES IL", "Weisse Pfeile auf Schwarz", "Weisse Pfeile auf schwarzem Grund. Trennt Grossbritannien von Irland und Italien von Slowenien.",
    { svg: drawChevron(WHITE, INK), also: "AU NZ HU LI IM JE GI SM AD MT CY RS SI IE FR HK SG LK BA XK PT TN", u: 2, src: pk("switzerland", "united-kingdom", "albania", "israel-west-bank") }),
  c("chevron", "black-white", "RS ME", "Schwarze Pfeile auf Weiss", "Schwarze Pfeile auf weissem Grund. In Europa nur auf dem Balkan üblich.",
    { svg: drawChevron(INK, WHITE), also: "SI MK CH HU GR LI BA XK GB IT AL ES", d: 3, src: pk("serbia", "montenegro") }),
  c("chevron", "red-white", "PL LV LT CZ SK SI BG BE AR JO PH RO TR", "Rote Pfeile auf Weiss", "Rote Pfeile auf weissem Grund. In Amerika fast nur in Argentinien. In Rumänien ist der Rand oft gelb.",
    { svg: drawChevron(RED, WHITE), also: redWhiteMix, u: 3, src: [...pk("poland", "latvia", "lithuania", "czechia", "argentina", "jordan"), "https://metaguessr.io/en/country/BG", "https://metaguessr.io/en/country/BE", "https://metaguessr.io/en/country/PH", "https://metaguessr.io/en/country/RO", "https://metaguessr.io/en/country/TR"] }),
  c("chevron", "white-red", "EE RU UA HU AT", "Weisse Pfeile auf Rot", "Weisse Pfeile auf rotem Grund. Damit lässt sich Estland von Lettland und Litauen trennen.",
    { svg: drawChevron(WHITE, RED), also: redWhiteMix + " PL LV LT CZ SK SI AR JO BY MN KG", u: 3, memo: "Estland macht es umgekehrt wie die baltischen Nachbarn.", src: pk("estonia", "ukraine", "hungary", "austria") }),
  c("chevron", "yellow-black", "IE PT FI LU BR KH IS NO", "Gelbe Pfeile auf Schwarz", "Gelbe Pfeile auf schwarzem Grund. In Südamerika nur in Brasilien, am Mittelmeer nur in Portugal.",
    { svg: drawChevron(YELLOW, INK), also: "OM KZ AX FO SJ GL PY TR ST MO", memo: "Gelb auf Schwarz verbindet Portugal und Brasilien, wie die Sprache.", u: 3, src: pk("ireland", "portugal", "finland", "luxembourg", "brazil", "cambodia") }),
  c("chevron", "black-yellow", "CL UY TW NZ AU", "Schwarze Pfeile auf Gelb", "Schwarze Pfeile auf gelbem Grund. In Amerika der Normalfall.",
    { svg: drawChevron(INK, YELLOW), also: "CO PE EC BO PY US CA MX GT CR PA DO PR VI GU MP AS KZ OM TH MY ID LA VN PH KR JP CX CC LK CW BM TR MN KG IL BR KH AR", u: 2, src: pk("chile", "uruguay", "taiwan", "new-zealand", "australia") }),
  c("chevron", "red-yellow", "HR ME SM", "Rote Pfeile auf Gelb", "Rote Pfeile auf gelbem Grund. San Marino verwendet ein dunkles Weinrot.",
    { svg: drawChevron("#a9151f", YELLOW), also: "AT DE CZ SK SI IT BA RS XK MK PL SE", d: 3, src: pk("croatia", "montenegro", "san-marino") }),
  c("chevron", "white-blue", "FR", "Weisse Pfeile auf Blau", "Weisse Pfeile auf blauem Grund.",
    { svg: drawChevron(WHITE, BLUE), also: "QA RE MQ PM MC SN LU TN", u: 3, src: pk("united-kingdom") }),
  c("chevron", "yellow-blue", "SE", "Gelbe Pfeile auf Blau", "Gelbe Pfeile auf blauem Grund, genau wie die schwedische Flagge.",
    { svg: drawChevron(YELLOW, BLUE), also: "LU AX", memo: "Farben der Flagge.", d: 1, u: 3, src: pk("finland", "luxembourg") }),
];

/* ================= Fussgängerstreifen-Schild ================= */
const crossing: VisualClue[] = [
  c("crossing-sign", "7", "CH LI", "Hohes Schild mit 7 Streifen", "Sieben Streifen auf einem auffallend hohen blauen Rechteck. In Europa praktisch einzigartig.",
    { svg: drawCrossing({ vertical: 7, tall: true }), memo: "Sieben Bundesräte, sieben Streifen.", u: 3, src: pk("switzerland", "liechtenstein") }),
  c("crossing-sign", "8", "ES AD", "8 Streifen", "Acht schmale Streifen, die höchste Zahl in Europa.", { svg: drawCrossing({ vertical: 8 }), also: "GI", u: 3, src: pk("spain", "andorra") }),
  c("crossing-sign", "5", "FI LV LU PT HU SI", "5 Streifen", "Fünf Streifen. Im Baltikum hat nur Lettland fünf, die Nachbarn haben drei.", { svg: drawCrossing({ vertical: 5 }), also: "NO DE FR IT CZ SK HR BG RO TR RS BA MK ME XK NL GB AL UA RU DK AX ST MC SM GE CY MT", u: 2, src: pk("finland", "latvia", "luxembourg", "portugal", "hungary", "slovenia") }),
  c("crossing-sign", "4", "SE NO", "4 Streifen", "Vier Streifen. Damit unterscheidest du Schweden von Finnland, das fünf hat.", { svg: drawCrossing({ vertical: 4 }), also: "IS HU DE FR IT CZ SK HR BG RO TR RS BA MK ME XK NL GB AL UA RU DK SJ FO MC SM GE CY MT", u: 3, src: pk("sweden", "norway", "finland") }),
  c("crossing-sign", "4y", "IS", "4 Streifen, gelblicher Grund", "Vier Streifen, das Dreieck ist leicht gelb statt weiss. In Europa nur in Island.", { svg: drawCrossing({ vertical: 4, yellow: true }), src: pk("iceland") }),
  c("crossing-sign", "3", "EE LT", "3 Streifen", "Nur drei Streifen. Typisch für Estland und Litauen.", { svg: drawCrossing({ vertical: 3 }), also: "RU UA BY KZ DE FR IT DK BG RO KG MN GE", u: 3, src: pk("latvia") }),
  c("crossing-sign", "h1", "PL", "Eine waagrechte Linie", "Statt Zebrastreifen nur eine einzige waagrechte Linie. Nur in Polen.", { svg: drawCrossing({ horizontal: 1 }), memo: "Polen spart: ein Strich reicht.", d: 1, u: 3, src: pk("poland") }),
  c("crossing-sign", "h2", "BE AT", "Zwei waagrechte Linien", "Zwei waagrechte Linien statt Streifen.", { svg: drawCrossing({ horizontal: 2 }), also: "GR NL", u: 3, src: pk("luxembourg", "slovenia", "poland") }),
];

/* ================= Warnschilder ================= */
const warning: VisualClue[] = [
  c("warning-sign", "diamond", "US CA MX AU NZ JP IE", "Gelbe Raute", "Gelbe Raute mit schwarzem Rand. In Europa nur in Irland.", { svg: drawWarning("diamond"), memo: "Irland schaut über den Atlantik.", also: "AR TW LK BR CL CO PE UY EC BO PY GT CR PA DO PR GU MP AS VI TH MY ID KH LA VN PH CX CC CW BM NG PN KR", d: 1, u: 3, conf: "high", src: [...wp("Traffic_warning_sign"), ...pk("ireland", "new-zealand")] }),
  c("warning-sign", "yellow", "PL SE FI IS GR KR VN NG", "Rotes Dreieck, gelb gefüllt", "Dreieck mit rotem Rand und gelbem Grund statt weissem.", { svg: drawWarning("triangle-yellow"), also: "MK SI HR BA RS ME XK AX CY ID TH FR ES NO IT PT DE AT CH BE NL GB DK CZ SK HU RO BG LV LT EE LU KZ MN", u: 3, conf: "high", src: [...wp("Traffic_warning_sign"), ...pk("poland", "south-korea")] }),
  c("warning-sign", "white", "DE FR IT ES GB CH ZA", "Rotes Dreieck, weiss gefüllt", "Das übliche europäische Warnschild. Auch das südliche Afrika verwendet es.", { svg: drawWarning("triangle-white"), also: "AR TW LK AT PT BE NL LU DK NO CZ SK HU RO BG SI HR BA RS ME XK AL AD MC SM LI MT CY GI IM JE LV LT EE UA RU BY TR GE KZ KG MN IL PS JO LB AE QA OM EG IQ TN SN GH KE UG RW TZ BW NA SZ LS MG ML ST RE MQ PM IN BD NP BT PK SG HK MO MY PH KH LA GL FO SJ AF IS SE CN MK VU FK KR VN NG GR PL FI", u: 1, conf: "high", src: [...wp("Traffic_warning_sign"), ...pk("south-africa")] }),
];

/* ================= Stoppschilder ================= */
const ws = wp("Stop_sign");
const stops: VisualClue[] = [
  c("stop-sign", "pare", "AR BO BR CL CO DO EC PY PE PR UY", "PARE", "«PARE» steht in fast ganz Südamerika, dazu in der Dominikanischen Republik und in Puerto Rico.", { svg: drawStop(["PARE"]), u: 3, d: 1, conf: "high", src: [...ws, ...pk("puerto-rico")] }),
  c("stop-sign", "alto", "MX GT CR PA", "ALTO", "«ALTO» steht in Mexiko und Mittelamerika. Südamerika schreibt «PARE».", { svg: drawStop(["ALTO"]), u: 3, d: 1, memo: "Oben im Norden der spanischen Welt: alto heisst auch hoch.", conf: "high", src: [...ws, ...pk("panama")] }),
  c("stop-sign", "dur", "TR", "DUR", "Die Türkei schreibt «DUR» statt «STOP».", { svg: drawStop(["DUR"]), u: 3, d: 1, conf: "high", src: ws }),
  c("stop-sign", "berhenti", "MY", "BERHENTI", "«BERHENTI» heisst anhalten auf Malaiisch. Unter den Ländern dieser App nur in Malaysia.", { svg: drawStop(["BERHENTI"]), u: 3, d: 1, conf: "high", src: [...ws, ...pk("malaysia")] }),
  c("stop-sign", "th", "TH", "Thailändische Schrift", "Drei Zeichen in thailändischer Schrift. Laos hat nur zwei Grundzeichen.", { svg: drawStop(["หยุด"]), conf: "high", src: [...ws, ...pk("laos")] }),
  c("stop-sign", "la", "LA", "Laotische Schrift", "Laotische Schrift mit zwei Grundzeichen, manchmal steht darunter «STOP».", { svg: drawStop(["ຢຸດ"]), d: 3, conf: "high", src: [...ws, ...pk("laos")] }),
  c("stop-sign", "kh", "KH", "Khmer-Schrift", "Kambodscha schreibt das Stoppschild in Khmer.", { svg: drawStop(["ឈប់"]), d: 3, conf: "high", src: ws }),
  c("stop-sign", "tw", "TW", "Nur 停", "Ein einzelnes chinesisches Zeichen ohne «STOP». In Hongkong steht zusätzlich «STOP».", { svg: drawStop(["停"]), also: "CN HK MO", conf: "high", src: ws }),
  c("stop-sign", "hk", "HK", "停 und STOP", "Chinesisches Zeichen und englisches «STOP» zusammen.", { svg: drawStop(["停", "STOP"]), also: "MO TW CN", conf: "high", src: ws }),
  c("stop-sign", "jp", "JP", "Rotes Dreieck mit 止まれ", "Kein Achteck, sondern ein rotes Dreieck mit der Spitze nach unten.", { svg: drawStop(["止まれ", "STOP"], { shape: "triangle" }), d: 1, u: 3, conf: "high", src: ws }),
  c("stop-sign", "kr", "KR", "정지 und STOP", "Koreanische Schrift, dazu «STOP».", { svg: drawStop(["정지", "STOP"]), conf: "high", src: ws }),
  c("stop-sign", "mn", "MN", "ЗОГС", "Mongolisch in kyrillischer Schrift.", { svg: drawStop(["ЗОГС"]), conf: "high", src: ws }),
  c("stop-sign", "hand", "IL PS", "Weisse Hand ohne Text", "Statt eines Worts eine erhobene Hand.", { svg: drawStop([], { hand: true }), d: 1, u: 3, memo: "Eine Hand braucht keine Sprache.", conf: "high", src: [...ws, ...pk("israel-west-bank")] }),
  c("stop-sign", "ar", "AE QA OM JO EG TN", "قف", "Arabisch für «halt». Oft steht zusätzlich «STOP» auf dem Schild.", { svg: drawStop(["قف"]), also: "LB PS IL IQ", conf: "high", src: ws }),
  c("stop-sign", "stop", "US GB DE FR IT ES PT CH AT PL SE", "STOP", "In Europa steht praktisch überall «STOP», egal in welcher Sprache. Auch Spanien und Portugal schreiben nicht «PARE».", { svg: drawStop(["STOP"]), also: "CA AD AX BY BE BA BG HR CY CZ DK EE FO FI GI GR HU IS IE IM JE XK LV LI LT LU MT MC ME NL MK NO RO RU SM RS SK SI SJ UA AU NZ ZA KE UG GH SN RE MQ PM IN ID PH SG LK LB BW NA LS SZ RW TZ KZ KG GE BM GU MP AS VI CW CX CC GL NG LA HK KR JP AE QA OM JO EG TN IQ MO PN FK VU MG ML ST PK VN BT KH BD NP", u: 1, d: 3, conf: "high", src: ws }),
];

/* ================= Strassenlinien ================= */
const y = "#f3b71b", w = "#f4f5f2";
const edges = (color: string, dash?: LineSpec["dash"]) => [{ x: -0.86, color, dash }, { x: 0.86, color, dash }];
const lines: VisualClue[] = [
  c("road-line", "yellow-edge", "ZA BW LS SZ NA IL PS JO OM AE", "Gelb am Rand, weiss in der Mitte", "Gelbe Randlinien und eine weisse Mittellinie. Im südlichen Afrika fährt man dazu links, im Nahen Osten rechts.",
    { svg: drawRoad([...edges(y), { x: 0, color: w, dash: "long" }]), also: "QA HK NP PS LB EG IN IE GB SG LK BD PK KE", u: 3, src: pk("south-africa", "namibia", "jordan", "oman", "united-arab-emirates") }),
  c("road-line", "double-yellow", "US CA MX BR TW", "Doppelte gelbe Mittellinie", "Zwei gelbe Linien in der Mitte, weisse Randlinien. In Amerika verbreitet, in Europa sehr selten.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: y }, { x: 0.05, color: y }]), also: "AR CA MX PE CO CL EC BO PY UY GT CR PA DO PR GU MP AS VI NZ FI KR JP PH TH CW ID GL NO GR HK AU ZA LS SZ KE IS VN LA KH QA AE RW SG", u: 2, src: [...pk("united-states", "brazil", "taiwan"), "https://geotips.net/north-america/"] }),
  c("road-line", "dk-squares", "DK", "Rand aus kleinen weissen Quadraten", "Die Randlinie besteht aus kleinen, dicht gesetzten Quadraten.",
    { svg: drawRoad([...edges(w, "square"), { x: 0, color: w, dash: "long" }]), also: "SE NO EE LT NL IS AX FI", d: 3, u: 3, src: pk("denmark") }),
  c("road-line", "no-yellow", "NO", "Gelbe Mitte, weiss gestrichelter Rand", "Gelbe Mittellinie mit leichtem Orangeton. An kleineren Strassen sind die Randlinien lang gestrichelt.",
    { svg: drawRoad([...edges(w, "long"), { x: 0, color: "#f0a01c", dash: "long" }]), also: "FI SJ CA US SE IS CL JP KR TH TW RW KE PH HK SG", u: 3, memo: "Gelb in der Mitte heisst im Norden zuerst an Norwegen denken.", src: pk("norway", "sweden") }),
  c("road-line", "double-yellow-edge", "GB IE MT HK SG", "Zwei gelbe Linien am Rand", "Doppelte gelbe Linie am Strassenrand, die Mitte ist weiss: Parkverbot nach britischem Muster. In Asien spricht das für Hongkong oder Singapur.",
    { svg: drawRoad([{ x: -0.88, color: y }, { x: -0.78, color: y }, { x: 0.78, color: y }, { x: 0.88, color: y }, { x: 0, color: w, dash: "long" }]), also: "JE IM GI CY MY LK ZA KE BM FK MO", u: 3, src: [...pk("united-kingdom", "ireland", "malta"), "https://geotips.net/asia/"] }),
  c("road-line", "rw", "RW", "Gelbe Mitte, weisse Ränder", "Eine einzelne gelbe Mittellinie, gestrichelt oder durchgezogen, dazu weisse Randlinien. In Afrika hilft das: Uganda, Ghana und Nigeria haben meist nur weisse Linien. Kenia hat auch eine gelbe Mitte, dort fährt man aber links.",
    { svg: drawRoad([...edges(w), { x: 0, color: y, dash: "long" }]), also: "KE TZ US CA MX AR BR PE CO CL EC BO PY UY GT CR PA DO PR GU MP AS VI NO SJ FI AX SE IS GL JP KR TW TH CN PH ID MY KH LA VN HK IN NP BD PK LK BT IL AE QA OM AU NZ ZA LS SZ CW TR AL", memo: "Gelbe Mitte und Rechtsverkehr in Afrika: Ruanda.", d: 3, u: 3, src: ["https://geotips.net/africa/"] }),
  c("road-line", "uy-triple", "UY", "Zwei gelbe Linien, dazwischen weiss gestrichelt", "Dreifache Mittellinie: aussen zwei gelbe, dazwischen weisse Striche. In Amerika nur in Uruguay.",
    { svg: drawRoad([...edges(w), { x: -0.1, color: y }, { x: 0, color: w, dash: "long" }, { x: 0.1, color: y }]), also: "AR", d: 3, u: 2, src: pk("uruguay") }),
  c("road-line", "za-triple", "ZA LS SZ", "Dreifache weisse Mittellinie", "Zwei durchgezogene weisse Linien mit gestrichelter Linie dazwischen, aussen gelb. Nur im südlichen Afrika.",
    { svg: drawRoad([...edges(y), { x: -0.1, color: w }, { x: 0, color: w, dash: "long" }, { x: 0.1, color: w }]), also: "BW NA", d: 3, u: 2, src: pk("south-africa", "lesotho", "eswatini") }),
  c("road-line", "tw-red", "TW", "Rote Randlinie", "Rote Linie am Strassenrand: Halteverbot in Taiwan.",
    { svg: drawRoad([...edges("#cf2a2a"), { x: -0.05, color: y }, { x: 0.05, color: y }]), also: "GB KR", u: 3, src: pk("taiwan") }),
  c("road-line", "ch-yellow", "CH LI", "Lange gelbe Striche", "Lang gestrichelte gelbe Linien neben weissen Linien, dazu gelbe Fussgängerstreifen. Typisch für die Schweiz und Liechtenstein.",
    { svg: drawRoad([{ x: 0, color: w, dash: "long" }, { x: -0.62, color: y, dash: "long" }, { x: 0.62, color: y, dash: "long" }]), also: "FI BE", u: 3, src: pk("switzerland", "liechtenstein") }),
  c("road-line", "edge-only", "IT", "Nur Randlinien, keine Mittellinie", "Durchgezogene weisse Randlinien ohne Mittellinie. In Italien sehr häufig.",
    { svg: drawRoad(edges(w)), also: "PA PE TW LK NL DK BE GB IE FR ES PT DE AT SM BR UY CR SE NO CH LI IS", d: 4, u: 1, src: pk("italy", "taiwan", "panama") }),
];

/**
 * Länder, in denen die jeweilige Linie auch vorkommen kann. Sie stehen nie als falsche Antwort zur Wahl.
 * Lieber ein Land zu viel als eine Frage, bei der mehrere Antworten stimmen.
 */
const YELLOW_MID = "RW KE TZ US CA MX AR UY BR PE CO CL EC BO PY GT CR PA DO NO FI IS JP KR TW TH PH ID MY KH LA VN IN NP BD PK LK BT IL AE QA OM AU NZ ZA LS SZ TR AL KZ RU MK MN RO IT";
const ALL_WHITE = "SE DK FI IS EE LV LT PL DE NL BE LU FR MC GB IE ES PT AD IT SM MT CH LI AT CZ SK HU SI HR BA RS ME XK MK AL BG RO GR CY UA RU TR GE AU NZ CL AR UY MY IN BD LK LA SG NP PK PH ID JP KZ KG MN GH NG UG SN TN MG LB TH VN";
const TIPS = (r: string) => `https://geotips.net/${r}/`, META = (...x: string[]) => x.map((c) => `https://metaguessr.io/en/country/${c}`), GEOM = (...x: string[]) => x.map((c) => `https://www.geometas.com/metas/countries/${c}/`);
const MARK = wp("Road_surface_marking");
const mid = (dash?: "none" | "long" | "short" | "gap") => ({ x: 0, color: w, dash });
const moreLines: VisualClue[] = [
  c("road-line", "se-dash", "SE", "Kurze weisse Striche am Rand, weisse Mitte", "Beide Ränder sind kurz gestrichelt, die Lücken sind länger als die Striche. Die Mitte ist weiss. In Norwegen sind die Randstriche länger und die Mitte ist gelb.",
    { svg: drawRoad([...edges(w, "gap"), mid("long")]), also: "DK FI IS EE LV LT NL BE FR ES PT AD SN TN GE", memo: "Kurze Striche, weisse Mitte: Schweden. Gelbe Mitte: Norwegen.", d: 2, u: 3, conf: "high", src: [TIPS("europe"), ...GEOM("sweden"), ...META("SE")] }),
  c("road-line", "se-bars", "SE", "Randlinie aus schmalen Querbalken", "An grossen Strassen sieht die Randlinie von weitem durchgezogen aus. Von nahem besteht sie aus vielen kurzen Balken. In Dänemark sind es deutliche Quadrate.",
    { svg: drawRoad([{ x: -0.84, color: w, dash: "square", w: 0.06 }, { x: 0.84, color: w, dash: "square", w: 0.06 }, mid("long")]), also: "DK NO FI EE LV LT IS NL DE", d: 4, u: 2, src: META("SE") }),
  c("road-line", "is-dash", "IS", "Gestrichelte Ränder, Gras bis an den Asphalt", "Dunkler Asphalt ohne Seitenstreifen, weisse gestrichelte Ränder und weisse Mitte. Das Gras oder Geröll beginnt direkt neben der Linie.",
    { svg: drawRoad([...edges(w, "short"), mid("long")]), also: "SE DK FI NO EE LV LT NL BE FR ES PT AD", d: 3, u: 2, src: GEOM("iceland") }),
  c("road-line", "narrow-dash", "NO NL", "Gestrichelte Ränder, gar keine Mittellinie", "Schmale Landstrasse: Nur die Ränder sind weiss gestrichelt, die Mitte bleibt leer. In Norwegen gilt das für Strassen unter 6 Metern Breite, in den Niederlanden für viele kleine Strassen ausserorts.",
    { svg: drawRoad(edges(w, "short")), also: "SE DK FI IS EE LV LT BE FR DE GB IE ES PT LU", memo: "Berge und Fjord: Norwegen. Platt wie ein Brett: Niederlande.", d: 3, u: 3, src: [...MARK, ...META("NO")] }),
  c("road-line", "fi-mixed", "FI", "Gelbe Sperrlinie neben weissen Strichen", "Durchgezogene weisse Ränder. In der Mitte weisse Striche und daneben eine gelbe Linie, wo man nicht überholen darf. Finnland ersetzt das Gelb seit 2020 nach und nach durch Weiss.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: y }, { x: 0.05, color: w, dash: "long" }]), also: "NO AR UY NZ CL JP KR IS KZ RU", memo: "In Norwegen ist die Mitte immer gelb, in Finnland nur beim Überholverbot.", d: 2, u: 3, conf: "high", src: [...MARK, TIPS("europe"), ...META("FI")] }),
  c("road-line", "ar-mixed", "AR UY", "Gelb für das Überholverbot, Weiss zum Überholen", "In der Mitte eine gelbe Linie und daneben weisse Striche: Nur eine Seite darf überholen. Wo beide dürfen, ist die Mitte weiss gestrichelt. Im übrigen Südamerika ist die Mitte gelb oder, in Chile, meist weiss.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: y }, { x: 0.05, color: w, dash: "long" }]), also: "FI NO NZ CL JP KR KZ RU", memo: "Weiss und Gelb gemischt: am Río de la Plata.", d: 2, u: 3, conf: "high", src: [...MARK, TIPS("south-america")] }),
  c("road-line", "nz-mixed", "NZ", "Gelbe Linie neben weissen Strichen, Linksverkehr", "Gelb heisst Überholverbot, weisse Striche heissen Überholen erlaubt. Die Ränder sind weiss. In Australien sind praktisch alle Linien weiss.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: w, dash: "long" }, { x: 0.05, color: y }]), also: "FI NO AR UY CL JP KR KZ RU TH", memo: "Gelb in der Mitte: Neuseeland. Alles weiss: Australien.", d: 1, u: 3, conf: "high", src: [...MARK, TIPS("oceania")] }),
  c("road-line", "au-white", "AU", "Alles weiss, Linksverkehr", "Ränder und Mitte sind weiss. Gelbe Mittellinien gibt es nur in den Schneegebieten von New South Wales und Victoria. In Neuseeland ist die Sperrlinie gelb.",
    { svg: drawRoad([...edges(w), mid("long")]), also: ALL_WHITE + " ZA KE NO BR CO PA PE CA US TW KR", memo: "Australien weiss, Neuseeland gelb.", d: 2, u: 3, conf: "high", src: [...MARK, TIPS("oceania")] }),
  c("road-line", "cl-white", "CL", "Alles weiss in Südamerika", "Auch die Mitte ist weiss. In fast allen Nachbarländern ist sie bei Gegenverkehr gelb. Ausnahmen gibt es im tiefen Süden Chiles und in den Bergen, dort sind die Linien gelb.",
    { svg: drawRoad([...edges(w), mid("long")]), also: ALL_WHITE + " NO CO PA PE BR EC MX", memo: "Weiss wie der Schnee der Anden.", d: 2, u: 3, conf: "high", src: [...MARK, TIPS("south-america"), ...META("CL")] }),
  c("road-line", "latam-yellow", "CO PE EC BO PY PA CR GT DO", "Eine gelbe Mitte, weisse Ränder in Lateinamerika", "Fast ganz Lateinamerika malt die Mitte gelb und die Ränder weiss. Die Linie allein nennt das Land nicht, sie schliesst aber Chile praktisch aus. Danach helfen Masten, Schilder und Landschaft.",
    { svg: drawRoad([...edges(w), { x: 0, color: y, dash: "long" }]), also: YELLOW_MID + " KG", d: 4, u: 2, conf: "high", src: [TIPS("south-america"), TIPS("north-america")] }),
  c("road-line", "fr-wide", "FR", "Sehr lange Striche am Rand", "Die Randlinie besteht aus langen, weit auseinander liegenden Strichen. So lange Randstriche gibt es sonst nirgends in Europa. Auf Korsika sind sie kürzer.",
    { svg: drawRoad([...edges(w, "wide"), mid("short")]), also: "ES AD MC LU BE TN SN SE CH", memo: "Lang wie eine Baguette.", d: 2, u: 3, conf: "high", src: [...GEOM("france"), TIPS("europe"), ...META("FR")] }),
  c("road-line", "fr-offset", "FR", "Mittelstriche aus zwei versetzten Blöcken", "Jeder Strich besteht aus zwei Teilen, die leicht gegeneinander verschoben sind. Das gibt es nur in Frankreich, man sieht es aber nur ab und zu.",
    { svg: drawRoad([...edges(w, "wide"), { x: 0, color: w, dash: "offset", w: 0.034 }]), also: "MC", d: 3, u: 2, src: [...META("FR"), TIPS("europe")] }),
  c("road-line", "ie-yellow", "IE", "Gelb gestrichelter Rand, weisse Mitte", "Kurze gelbe Striche am Strassenrand und eine weisse Mitte. Dazu Linksverkehr. Im Vereinigten Königreich ist die Randlinie weiss.",
    { svg: drawRoad([...edges(y, "short"), mid("long")]), also: "ZA BW NA LS SZ SG", memo: "Gelbe Striche und grüne Hecken: Irland.", d: 1, u: 3, conf: "high", src: [...MARK, TIPS("europe"), "https://knowt.com/flashcards/b63192bc-0163-4bc8-bab4-d23edb538c53"] }),
  c("road-line", "gb-studs", "GB", "Reflektoren zwischen den Mittelstrichen", "In den Lücken der weissen Mittellinie sitzen kleine Reflektoren, die «Katzenaugen». Vor Gefahren werden die Striche länger und die Lücken kürzer.",
    { svg: drawRoad([...edges(w), mid("long")], { studs: true }), also: "IE AU NZ ZA IL SG MY MT CY LK US MX JP BR KR TW", memo: "Katzenaugen sind eine britische Erfindung.", d: 2, u: 3, conf: "high", src: [TIPS("europe"), ...MARK, ...wp("Cat's_eye_(road)")] }),
  c("road-line", "gr-double", "GR", "Doppelte weisse Mittellinie", "Zwei weisse Linien in der Mitte sind in Griechenland sehr häufig, auch auf kleineren Strassen. In Mitteleuropa steht dort meist nur eine Linie.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: w }, { x: 0.05, color: w }]), also: "BG CY GB IE MT ES PT IT PL RO HU TR AU ZA NA BW LS SZ IN LK SG MY KG KZ RU UA BD GH NG UG TN SN AL MK RS HR ME GE TH LA MN", d: 3, u: 2, src: [TIPS("europe")] }),
  c("road-line", "my-double", "MY", "Doppelt weiss in der Mitte, Palmen am Rand", "Auf zweispurigen Strassen in Malaysia liegt oft eine doppelte weisse Mittellinie. Die Ränder sind weiss. In Thailand und Kambodscha ist die Mitte meist gelb.",
    { svg: drawRoad([...edges(w), { x: -0.05, color: w }, { x: 0.05, color: w }]), also: "ID SG IN LK BD NP PK LA TH AU NZ GB IE MT CY GR BG ES PT IT PL RO HU TR ZA NA BW LS SZ KG KZ RU UA GH NG UG TN SN AL MK RS HR ME GE MN", d: 3, u: 2, src: META("MY") }),
  c("road-line", "my-bars", "MY", "Dicke gelbe Querbalken auf der Strasse", "Breite gelbe Balken quer zur Fahrt sollen bremsen, zum Beispiel vor Schulen und Kreuzungen. Diese dicken Balken sieht man fast nur in Malaysia.",
    { svg: drawRoad([...edges(w), mid("long")], { bars: y }), also: "SG ID TH IN LK PH GB IE AU", d: 2, u: 3, src: META("MY") }),
  c("road-line", "asia-white", "IN BD LK LA MY JP ID", "Alles weiss in Asien", "Mitte und Ränder sind weiss, in Indien fehlen die Ränder oft ganz. In Thailand, Kambodscha, Vietnam, Südkorea und Taiwan ist die Mitte bei Gegenverkehr gelb. In Japan ist nur die Sperrlinie gelb, in Indonesien sind es grosse Strassen.",
    { svg: drawRoad([...edges(w), mid("long")]), also: ALL_WHITE + " NO KE ZA CO PA PE BR KR TW KH", d: 3, u: 3, conf: "high", src: [TIPS("asia"), ...GEOM("indonesia"), ...MARK] }),
  c("road-line", "asia-yellow", "TH KH KR", "Gelbe Mitte, weisse Ränder in Asien", "Die Mitte ist gelb, die Ränder sind weiss. In Südkorea ist die Mitte bei Gegenverkehr immer gelb. Laos, Malaysia, Indien und Bangladesch malen dagegen weiss.",
    { svg: drawRoad([...edges(w), { x: 0, color: y }]), also: YELLOW_MID, d: 3, u: 3, conf: "high", src: [TIPS("asia"), ...MARK] }),
  c("road-line", "jp-yellow", "JP", "Durchgezogen gelb heisst Überholverbot", "Die Mitte ist gelb und durchgezogen, die Ränder sind weiss, man fährt links. Wo man überholen darf, sind die Striche in Japan weiss.",
    { svg: drawRoad([...edges(w), { x: 0, color: "#f0a01c" }]), also: YELLOW_MID, d: 3, u: 2, conf: "high", src: MARK }),
  c("road-line", "vn-bare", "VN", "Gelbe Mitte, keine Randlinien", "In der Mitte gelbe Striche, am Rand gar nichts. In Thailand und Südkorea sind die Ränder weiss bemalt.",
    { svg: drawRoad([{ x: 0, color: y, dash: "long" }]), also: YELLOW_MID + " KG", d: 2, u: 3, src: [TIPS("asia")] }),
  c("road-line", "af-white", "GH NG UG ST", "Alles weiss in Afrika", "Mitte und Ränder sind weiss. Das schliesst Kenia und Ruanda aus, dort ist die Mitte gelb, und auch das südliche Afrika mit gelben Rändern. In Ghana und Nigeria fährt man rechts, in Uganda links. In São Tomé und Príncipe hat nur die Hauptinsel Linien.",
    { svg: drawRoad([...edges(w), mid("long")]), also: ALL_WHITE + " NO CO PA PE BR KR TW KH", d: 2, u: 3, conf: "high", src: [TIPS("africa"), ...META("GH")] }),
  c("road-line", "sn-dash", "SN TN", "Auch die Ränder sind gestrichelt", "Weisse Striche in der Mitte und an beiden Rändern, wie in Frankreich. In Ghana, Nigeria und Kenia sind die Ränder durchgezogen.",
    { svg: drawRoad([...edges(w, "short"), mid("long")]), also: "FR SE DK FI IS NO EE LV LT NL BE ES PT AD MC LU MG", d: 2, u: 3, conf: "high", src: [TIPS("africa")] }),
  c("road-line", "ke-yellow", "KE", "Gelbe Mitte und Linksverkehr in Afrika", "Die Ränder sind durchgezogen weiss, die Mitte ist gelb, gestrichelt oder durchgezogen. Ruanda malt gleich, dort fährt man aber rechts. Uganda hat weisse Linien.",
    { svg: drawRoad([...edges(w), { x: 0, color: y }]), also: YELLOW_MID, memo: "Gelbe Mitte: links Kenia, rechts Ruanda.", d: 2, u: 3, conf: "high", src: [TIPS("africa"), ...META("KE")] }),
  c("road-line", "ua-bare", "UA PL", "Weisse Mitte, Randlinie fehlt oft", "Nur die Mitte ist gestrichelt. Randlinien gibt es auf kleineren Strassen oft nicht. In der Ukraine ist der Asphalt dazu häufig geflickt und uneben.",
    { svg: drawRoad([mid("long")]), also: ALL_WHITE + " NO", d: 4, u: 1, conf: "high", src: [TIPS("europe")] }),
  c("road-line", "zebra-yw", "KZ RU KG", "Fussgängerstreifen in Weiss und Gelb", "Zwischen den weissen Balken liegen gelbe. In Russland, Kasachstan und Kirgistan sieht man das oft. In der Schweiz sind die Streifen ganz gelb.",
    { svg: drawRoad([mid("none")], { zebra: [w, y] }), also: "UA GE MN BG RS TR LV LT EE KR IL AR BR", memo: "Gelb und Weiss im Wechsel: im Osten, wo man Kyrillisch schreibt.", d: 2, u: 3, src: META("KZ") }),
  c("road-line", "kerb-bw", "MY SG IN", "Randsteine schwarz und weiss bemalt", "Der Randstein ist abwechselnd schwarz und weiss. In Malaysia und Singapur ist das sehr häufig, in indischen Städten auch, dort manchmal gelb und schwarz.",
    { svg: drawRoad([mid("long")], { kerb: [INK, w] }), also: "ID LK TH BD PK NP AE JO OM QA PS IL LB KE GH NG UG RW ZA BW NA KZ KG RU UA GE MN PH KH VN LA BT BR MX TN SN TR GB MT KR CO PE", d: 3, u: 2, conf: "high", src: [TIPS("asia"), ...META("MY")] }),
];

/* ================= Strommasten in Europa ================= */
// Zwei unabhängige Übersichten nennen dasselbe Merkmal, sonst steht confidence auf medium.
const GMP = "https://geomastr.com/utility-poles/", GOC = "https://goconqr.com/flashcard/38927876/geoguessr-utility-poles";
const BRAIN = (x: "east" | "west") => x === "east" ? "https://www.brainscape.com/flashcards/utility-poles-east-europe-14561272/packs/21728022" : "https://www.brainscape.com/flashcards/utility-poles-west-europe-14561274/packs/21728022";
const LADDER = "https://ltdt-apex.github.io/myblog/2026/03/09/geoguessr_beginner_pole";
const euroPoles: VisualClue[] = [
  c("pole", "bg", "BG", "Betonmast, drei grosse Haken im Wechsel", "Der Mast ist meist rund, manchmal hat er Stufen. Oben stehen drei grosse Haken nach oben, abwechselnd links und rechts. Diesen Mast gibt es nur in Bulgarien. Daneben kommen Gittermasten vor, die an den Eiffelturm erinnern.",
    { svg: drawEuroPole("bulgaria"), memo: "Drei Haken, drei Silben: Bul-ga-rien.", d: 2, u: 3, conf: "high", src: [GMP, BRAIN("east"), ...META("BG")] }),
  c("pole", "pt", "PT", "Leitermast mit sehr hohen Stufen", "Betonmast mit langen, hohen Feldern. In jedem Feld sitzt ein kleines Loch. In Spanien und Frankreich sind die Stufen kurz und dicht.",
    { svg: drawEuroPole("portugal"), memo: "Portugal macht grosse Schritte.", d: 2, u: 3, conf: "high", src: [GMP, LADDER, BRAIN("west")] }),
  c("pole", "es", "ES", "Leitermast mit kurzen Stufen, Metall oben", "Betonmast mit dichten, kurzen Stufen und einem geschwungenen Aufsatz aus Metall. Frankreich hat fast gleiche Masten. Dort helfen die Sprache und an Holzmasten das blaue Plättchen.",
    { svg: drawEuroPole("spain"), also: "FR PT AD", d: 3, u: 3, conf: "high", src: [GMP, LADDER, BRAIN("west"), "https://metaspotter.com/en/utility-poles/"] }),
  c("pole", "it", "IT SM", "Runder Beton, oben ein Dreizack aus Beton", "Heller, runder Betonmast. Oben ragen drei Arme aus Beton nach oben. Einzelne solche Masten stehen auch in Albanien, Serbien und Nordmazedonien.",
    { svg: drawEuroPole("italy"), also: "AL RS MK XK ME MT", memo: "Neptuns Dreizack steht in Italien.", d: 2, u: 3, conf: "high", src: [GMP, BRAIN("west"), GOC] }),
  c("pole", "al", "AL", "Mastspitze wie ein Dreieck auf dem Kopf", "Der Querträger liegt auf zwei schrägen Stützen. Zusammen bilden sie ein Dreieck, dessen Spitze nach unten zeigt.",
    { svg: drawEuroPole("albania"), also: "CZ SK RS RO DE ME", d: 3, u: 3, conf: "high", src: [GMP, "https://metaspotter.com/en/utility-poles/", BRAIN("east")] }),
  c("pole", "cz", "CZ SK", "Zwei dicke runde Betonmasten nebeneinander", "Breite, runde Betonmasten stehen oft zu zweit und sind miteinander verbunden. In der Slowakei sieht man dazu häufiger Holzmasten auf weissen Betonfüssen.",
    { svg: drawEuroPole("double"), also: "RO", memo: "Früher ein Land, heute noch ein Paar.", d: 2, u: 3, conf: "high", src: [GMP, BRAIN("east")] }),
  c("pole", "lt", "LT EE", "Eckiger Beton mit schräger Stütze", "Viereckiger Betonmast, oft lehnt ein zweiter schräg dagegen. Der Querträger ist kurz. In Lettland überwiegt Holz mit Haken.",
    { svg: drawEuroPole("square"), also: "UA RU LV KZ KG GE", d: 3, u: 3, conf: "high", src: [GMP, BRAIN("east"), GOC] }),
  c("pole", "lv", "LV HR", "Haken links und rechts im Wechsel", "Die Isolatoren sitzen auf Haken, einer links, der nächste rechts. In Lettland ist der Mast aus Holz, oft lehnen auch zwei wie ein A aneinander. In Kroatien ist er rund und aus Holz oder Beton.",
    { svg: drawEuroPole("latvia"), also: "EE LT RU BG", d: 2, u: 3, conf: "high", src: [GMP, BRAIN("east"), GOC, ...META("HR")] }),
  c("pole", "de", "DE", "Holzmast mit weissem Plättchen", "Am Holzmast sitzt ein kleines, weisses Rechteck, meist mit einer Nummer. Manchmal ist sie ausgebleicht, manchmal steht dort ein QR-Code. In Frankreich ist das Plättchen blau. Die Mastspitzen sehen in Deutschland sehr verschieden aus.",
    { svg: drawEuroPole("sticker"), also: "AT CH LU", memo: "Weiss mit Nummer: Deutschland. Blau: Frankreich.", d: 3, u: 3, conf: "high", src: [GMP, ...META("DE"), "https://geopinning.space/en/rule/europe/germany/"] }),
  c("pole", "ru-foot", "RU", "Holzmast an einen Betonfuss gebunden", "Der Holzmast steht nicht selbst in der Erde. Er ist an einen kurzen Klotz aus Beton gebunden und schwebt ein Stück über dem Boden. In Russland sieht man das sehr oft, seltener auch in Nachbarländern.",
    { svg: drawEuroPole("footing"), also: "UA KZ KG MN LV LT EE PL RO BG SK CZ HU GE FI", d: 3, u: 3, conf: "high", src: [GMP, "https://metaguessr.io/en/meta/5283-you-can-often-see-concrete-support"] }),
  c("pole", "mt", "MT", "Dünner Holzmast, viele lose Kabel, Trockenmauer", "Dünne Holzmasten stehen neben Mauern aus hellem Kalkstein. Viele Kabel hängen lose herum. Strassenlampen sind oft beige gestrichen, wie die Mauern.",
    { svg: drawEuroPole("malta"), also: "IT CY GR ES", d: 3, u: 2, src: ["https://geomastr.com/country/malta/"] }),
  c("pole", "fi", "FI", "Lampe ganz oben am Holzmast", "Schlichter Holzmast, die Strassenlampe ist direkt an der Spitze befestigt. In Schweden sitzt sie etwas tiefer.",
    { svg: drawEuroPole("lampTop"), also: "EE LV", memo: "Finnland hängt die Lampe zuoberst auf.", d: 3, u: 3, conf: "high", src: [GMP, ...META("FI")] }),
  c("pole", "se", "SE NO", "Holzmast mit schwarzer Metallkappe", "Holzmast mit kleiner schwarzer Kappe. In Schweden hängt die Lampe etwas unterhalb der Spitze. Norwegen hat die gleichen Kappen.",
    { svg: drawEuroPole("lampLow"), also: "EE FI IS DK", d: 3, u: 3, conf: "high", src: [GMP, ...META("NO")] }),
  c("pole", "is", "IS", "Zwei Holzmasten in H-Form", "Zwei Holzmasten mit einem Querbalken stehen frei im offenen Land.",
    { svg: drawEuroPole("hframe"), also: "NO SE FI EE LV LT RU UA GB IE PL", d: 3, u: 2, src: [GMP] }),
  c("pole", "gb", "GB IE", "Holzmast mit gelbem Warnkleber und Steigeisen", "Brauner Holzmast mit dünnen Metallstiften zum Hochklettern und einem gelben Warnschild. In Irland sieht der Kleber anders aus. Dazu Linksverkehr.",
    { svg: drawEuroPole("britain"), also: "MT CY", memo: "Gelber Kleber, linke Strassenseite: britische Inseln.", d: 2, u: 3, conf: "high", src: [GMP, BRAIN("west"), GOC] }),
  c("pole", "ua", "UA", "Eckiger Beton, unten weiss gestrichen", "Viereckiger Betonmast aus der Sowjetzeit, oft mit schräger Stütze. Der Fuss ist sehr oft weiss gestrichen.",
    { svg: drawEuroPole("soviet"), also: "RU KZ KG GE RO BG MN LT EE", memo: "Weisse Socken: Ukraine.", d: 2, u: 3, conf: "high", src: [GMP, TIPS("europe"), "https://geometas.com/metas/categories/poles/"] }),
  c("pole", "lu", "LU", "Drei Isolatoren hängen nach unten", "Der Aufsatz sieht aus wie ein umgedrehter Dreizack: Drei Isolatoren und die Drähte hängen daran. Die Masten sind oft aus Metall.",
    { svg: drawEuroPole("hanging"), also: "FR ES PT BE AD", d: 3, u: 3, conf: "high", src: [GMP, TIPS("europe")] }),
  c("pole", "greek-lamp", "MK GR", "Runde Lampe mit breitem Schirm am Mast", "Am Holzmast hängt eine kleine Lampe mit rundem Schirm. Spieler nennen sie «griechische Lampe». In Nordmazedonien ist sie ebenfalls häufig, dort sind die Schilder kyrillisch.",
    { svg: drawEuroPole("greekLamp"), also: "AL BG CY XK", d: 3, u: 3, conf: "high", src: [GMP, ...META("MK"), "https://geometas.com/metas/categories/poles/"] }),
  c("pole", "tr", "TR", "Metallmast mit grossen Löchern", "Der Mast ist aus Metall und hat grosse, eckige Öffnungen, manchmal sieht er aus wie eine Leiter. In Rumänien, Ungarn und Polen sind die Lochmasten aus Beton.",
    { svg: drawEuroPole("metalHoles"), also: "ES TN IL PS ME RS BG", d: 2, u: 3, conf: "high", src: [GMP, ...GEOM("turkey")] }),
  c("pole", "ro", "RO", "Lochmast mit gelber Marke und weissem Fuss", "Betonmast mit breiten Löchern, dazu ein grosses gelbes Schild oder ein gelber Farbfleck. Der Fuss ist oft weiss gestrichen.",
    { svg: drawEuroPole("romania"), memo: "Gelbe Marke am Käsemast: Rumänien.", d: 1, u: 3, conf: "high", src: [GMP, TIPS("europe"), BRAIN("east"), "https://geometas.com/metas/categories/poles/"] }),
  c("pole", "pl", "PL", "Lochmast, die Löcher enden über dem Boden", "Dünner Betonmast mit Löchern zum Durchsehen. Das unterste Stück ist voll, etwa einen halben Meter über dem Boden hören die Löcher auf.",
    { svg: drawEuroPole("poland"), also: "UA", memo: "Polen lässt den Sockel ganz.", d: 2, u: 3, conf: "high", src: [GMP, LADDER, BRAIN("east"), "https://geometas.com/metas/categories/poles/"] }),
  c("pole", "hu", "HU", "Lochmast, schmale Löcher bis ins Gras", "Betonmast, dessen schmale Löcher bis zum Boden reichen. In Rumänien sind die Löcher breiter und der Mast trägt oft eine gelbe Marke.",
    { svg: drawEuroPole("hungary"), also: "RO", memo: "In Ungarn reicht der Käse bis ins Gras.", d: 2, u: 3, conf: "high", src: [GMP, LADDER, "https://geometas.com/metas/categories/poles/", ...GEOM("hungary")] }),
  c("pole", "ad", "AD", "Eckiger Beton, fünf Löcher nahe der Spitze", "Viereckiger Betonmast, nur oben sitzen etwa fünf kleine Löcher. Solche Masten sind in Andorra nicht häufig.",
    { svg: drawEuroPole("andorra"), also: "ES FR BE PT", d: 4, u: 2, src: [GMP] }),
];

/* ================= Schilderpfosten ================= */
const posts: VisualClue[] = [
  c("sign", "post-bw", "MY IN LK BT JO AE GH PE", "Schilderpfosten schwarz-weiss gestreift", "Der Pfosten unter dem Verkehrsschild ist abwechselnd schwarz und weiss. In Malaysia fast überall, häufig auch in Indien, Sri Lanka, Bhutan, Jordanien, den Emiraten und den Städten Ghanas. In Südamerika hat sie nur Peru.",
    { svg: drawPost([INK, WHITE]), also: "JO AE OM QA PS IL LB SG BD NP PK BT KE UG RW NG ZA BW NA LS SZ NZ TH KH LA ID VN PH MN BR", d: 2, u: 3, conf: "high", src: [...META("MY", "IN", "GH", "BT", "PE"), TIPS("asia")] }),
  c("sign", "post-blue", "FI SE EE", "Schilderpfosten blau-weiss gestreift", "Blaue und weisse Ringe am Pfosten, oft auf Verkehrsinseln unter dem blauen Pfeil. In Finnland, Schweden und Estland.",
    { svg: drawPost([BLUE, WHITE], { low: true }), also: "LV LT NO DK IS", memo: "Blau und Weiss: rund um die Ostsee.", d: 2, u: 3, conf: "high", src: [...META("FI"), ...GEOM("estonia")] }),
  c("sign", "post-ph", "PH", "Schilderpfosten rot, orange oder gelb", "Die Pfosten der Verkehrsschilder sind kräftig gestrichen, oft ganz in Rot, Orange oder Gelb.",
    { svg: drawPost(["#e08a1e"]), also: "ID TH VN KH MX PE CO GT DO AU BE", d: 3, u: 2, src: META("PH") }),
  c("sign", "post-be", "BE", "Orange Schilderpfosten", "Die Pfosten der Verkehrsschilder sind in Belgien oft orange gestrichen.",
    { svg: drawPost(["#e8842a"]), also: "PH", memo: "Orange Pfosten vor rotem Backstein: Belgien.", d: 2, u: 3, src: META("BE") }),
  c("sign", "post-yb", "BW", "Schilderpfosten schwarz-gelb gestreift", "Die Pfosten sind abwechselnd schwarz und gelb. Auch Randsteine und Leitplanken sind in Botswana oft gestreift.",
    { svg: drawPost([INK, YELLOW]), also: "ZA NA LS SZ KE UG NG", memo: "Gestreift wie eine Wespe: Botswana.", d: 2, u: 3, src: META("BW") }),
  c("sign", "post-foot", "KZ TH", "Weisser Schilderpfosten mit schwarzem Fuss", "Der Pfosten ist weiss, nur das unterste Stück ist schwarz. In Thailand fährt man links, in Kasachstan rechts.",
    { svg: drawPost([WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, INK, INK]), also: "RU UA KG GE MN LA KH VN MY ID BT", d: 3, u: 2, src: [TIPS("asia")] }),
  c("sign", "post-rw", "VN", "Schilderpfosten rot-weiss gestreift", "Der Pfosten unter dem Schild ist abwechselnd rot und weiss. In Malaysia und Indien ist er schwarz-weiss.",
    { svg: drawPost([RED, WHITE]), also: "GH KH LA TH ID NP BD PK CN BR AR PE CO BO EC PH KE UG", d: 2, u: 3, src: [TIPS("asia")] }),
  c("sign", "post-bo", "BO", "Schilder auf Holzpfosten", "In Bolivien stehen die Verkehrsschilder auf Pfosten aus Holz. Die Farben der Schilder sind uneinheitlich.",
    { svg: drawPost(["#8a6440"]), also: "PY UY AR BR PE CL EC CO US CA NZ AU SE FI NO MG RU", d: 4, u: 2, src: [TIPS("south-america")] }),
  c("sign", "frame-dk", "DK", "Rohr läuft um die Tafel herum", "Ein gebogenes Rohr bildet einen Rahmen rund um das Schild. Diese Halterung gibt es nur in Dänemark.",
    { svg: drawPost([], { frame: true }), also: "", d: 2, u: 3, src: META("DK") }),
  c("sign", "mk", "MK", "Gelbe Wegweiser in zwei Schriften", "Schwarze Schrift auf Gelb, oben kyrillisch und unten lateinisch. Serbien hat ähnliche Tafeln, Bulgarien und Griechenland haben andere Farben.",
    { svg: drawPost([], { text: ["Центар", "Centar"] }), also: "RS BA ME XK", d: 3, u: 3, src: META("MK") }),
];

/* ================= Weitere Poller ================= */
const morePosts: VisualClue[] = [
  c("bollard", "se", "SE", "Schwarzes Feld, grauer Reflektor", "Weisser Pfosten mit schwarzem Feld und grauem Reflektor. Das Feld ist ein Rechteck oder hat schräge Kanten. Bei Kreuzungen ist der Reflektor manchmal orange.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.13, 0.22, INK), rect(0.17, 0.14, SOFT, 0.34)] }), also: "FI NO DE LU CH LI AT EE LV LT RU KZ BE BR IL KR UA", d: 3, u: 2, conf: "high", src: [TIPS("europe"), ...GEOM("sweden")] }),
  c("bollard", "no", "NO", "Dünn und gebogen, schräges schwarzes Feld", "Schmaler, leicht gebogener Pfosten. Der Reflektor sitzt in einem schwarzen Feld mit schrägen Kanten.",
    { svg: drawBollard({ shape: "baton", marks: [band(0.12, 0.22, INK, 0.22), rect(0.17, 0.12, SOFT, 0.4)] }), also: "SE FI DE LU CH EE LV LT RU KZ BE IL KR UA", d: 3, u: 2, src: META("NO") }),
  c("bollard", "ee", "EE LV", "Vorne ein Rechteck, hinten zwei Punkte", "Schlanker weisser Pfosten. Auf der Vorderseite ein rechteckiger Reflektor, auf der Rückseite zwei runde. In Estland ist er rund, in Lettland eher dünn und flach.",
    { svg: drawBollard({ shape: "baton", marks: [band(0.12, 0.2, INK), rect(0.16, 0.12, "#f6f7f7", 0.4)], back: [band(0.12, 0.2, INK), circ(0.18, 0.026, "#f6f7f7"), circ(0.27, 0.026, "#f6f7f7")] }), also: "ES AD IL SE FI NO DE LU CH LT PT JP", memo: "Zwei Punkte im Rücken: Baltikum.", d: 3, u: 3, conf: "high", src: GEOM("estonia", "latvia") }),
  c("bollard", "lt", "LT", "Vorne orange, hinten weiss", "Keilförmiger Pfosten mit orangem Reflektor vorne und weissem hinten.",
    { svg: drawBollard({ shape: "wedge", marks: [band(0.12, 0.22, INK, 0.1), rect(0.16, 0.14, ORANGE, 0.36)], back: [band(0.12, 0.22, INK, -0.1), rect(0.16, 0.14, "#f6f7f7", 0.36)] }), also: "ES AD CL CZ SK LV EE SE PT DK HU HR RU UA PL", d: 3, u: 3, src: GEOM("lithuania") }),
  c("bollard", "be", "BE", "Vorne gelber, hinten weisser Reflektor", "Weisser Pfosten ohne schwarzes Band. Vorne sitzt ein gelber Reflektor, hinten ein weisser. In den Niederlanden ist der vordere rot.",
    { svg: drawBollard({ shape: "wedge", marks: [rect(0.13, 0.13, "#ffc81c", 0.42)], back: [rect(0.13, 0.13, SOFT, 0.42)] }), also: "DK ES AD CL MX NZ LU", d: 2, u: 3, src: META("BE") }),
  c("bollard", "kg-stripe", "KG", "Schräger schwarzer Streifen oben", "Weisser Pfosten, nahe der Spitze ein schräger schwarzer Streifen.",
    { svg: drawBollard({ shape: "block", marks: [band(0.12, 0.12, INK, 0.2)] }), also: "KZ RU GE UA IT AL SM DE LU IL KR MN", d: 4, u: 2, src: META("KG") }),
];

/* ================= Strommasten ================= */
const poles: VisualClue[] = [
  c("pole", "holes", "PL HU RO", "Betonmast mit durchgehenden Löchern", "Schmaler Betonmast, durch dessen Löcher man hindurchsieht. In Ungarn reichen sie bis zum Boden, in Polen oft nicht.",
    { svg: drawPole("holes"), also: "LK KH LA TH FR ES PT BA RS UA BG MK BE", memo: "Löcher wie im Käse, aber in Osteuropa.", u: 3, src: pk("poland", "hungary", "sri-lanka") }),
  c("pole", "ladder-br", "BR PY", "Unten Leiter, oben kleine Löcher", "Rechteckiger Betonmast, unten mit Vertiefungen wie eine Leiter, oben mit kleinen Löchern.",
    { svg: drawPole("ladder"), also: "CL NG PT FR ES EC KH BG AR CO ST BO UY BE", u: 3, src: pk("brazil") }),
  c("pole", "ladder-fr", "FR", "Leitermast mit blauem Plättchen", "Betonmast mit durchgehenden Stufen. Die kleinen blauen Plättchen an Masten gibt es nur in Frankreich, vor allem an Holz- und Metallmasten.",
    { svg: drawPole("ladder-plate"), also: "ES PT RE MQ PM SN MC BR BG NG BE", u: 3, src: pk("france") }),
  c("pole", "octagon", "MX CO", "Achteckiger Betonmast", "Betonmast mit acht Kanten, in Mexiko oft mit eingravierter Schrift.",
    { svg: drawPole("octagon"), also: "EC DO PH BD MY GT FR CR GU", u: 3, src: pk("mexico", "colombia") }),
  c("pole", "harp", "GR CY", "Metallrahmen wie eine Harfe", "Dunkler Holzmast mit seitlichem Metallrahmen, an dem Isolatoren übereinander sitzen.",
    { svg: drawPole("harp"), memo: "Eine Harfe wie bei Orpheus: griechisch.", u: 3, src: pk("greece", "cyprus") }),
  c("pole", "stripes-tw", "TW", "Gelb-schwarze Streifen bis zum Boden", "Schräge gelb-schwarze Markierung, die bis ganz unten reicht.",
    { svg: drawPole("stripes-full"), also: "JP", u: 3, src: pk("taiwan", "south-korea") }),
  c("pole", "stripes-kr", "KR", "Gelb-schwarze Streifen, nicht bis zum Boden", "Wie in Taiwan, aber die Markierung endet deutlich über dem Boden.",
    { svg: drawPole("stripes-band"), also: "JP", u: 3, d: 3, src: pk("south-korea", "taiwan") }),
  c("pole", "us", "US CA", "Holzmast mit Transformator-Tonne", "Holzmast mit einem grossen, zylindrischen Transformator aus Metall. Typisch für Nordamerika.",
    { svg: drawPole("can-transformer"), also: "MX PR GU MP AS VI BM GT CR PA DO CO EC PE PH JP TW KR AU NZ BR BO LB TH CW KE", u: 3, src: pk("canada") }),
  c("pole", "nz", "NZ", "Metallband gegen Possums", "Rund um den Mast ist in der Mitte ein glattes Blech gewickelt. Es hindert Possums am Klettern.",
    { svg: drawPole("possum"), also: "AU", memo: "Kein Possum kommt am Blech vorbei.", d: 1, u: 3, src: [...pk("new-zealand"), ...PO] }),
  c("pole", "id", "ID", "Schwarzer Stahlmast mit rot-weissem Band", "Dünner schwarzer Mast aus Stahl, oft mit einem Band in Rot und Weiss, den Farben der Flagge.",
    { svg: drawPole("red-band"), also: "MY SG", memo: "Der Mast trägt die Flagge am Bauch.", u: 3, src: PO }),
  c("pole", "th", "TH LA", "Eckiger Beton mit Reihe winziger Löcher", "Viereckiger Betonmast, in dessen Mitte eine lange Reihe sehr kleiner Löcher verläuft.",
    { svg: drawPole("tiny-holes"), also: "KH CL VN MY BR BE", u: 3, src: PO }),
  c("pole", "be", "BE", "Eckiger Beton mit kleinen Löchern bis oben", "Viereckiger Betonmast mit einer Reihe kleiner Löcher. Fast gleiche Masten stehen in Thailand, aber Backsteinhäuser und Wetter trennen die beiden sofort.",
    { svg: drawPole("tiny-holes"), also: "TH LA KH CL VN MY BR FR LU NL ES PT", memo: "Thailändischer Mast vor dem Backsteinhaus: Belgien.", u: 3, src: ["https://www.geometas.com/metas/countries/belgium/"] }),
  c("pole", "lk", "LK", "Grosse Löcher in der unteren Hälfte", "Betonmast mit grossen, durchgehenden Löchern, die nur in der unteren Hälfte sitzen.",
    { svg: drawPole("low-holes"), also: "PL HU RO BG RS UA KH BD IN PT BA MK TR BE", u: 3, src: [...pk("sri-lanka"), ...PO] }),
  c("pole", "cl", "CL", "Viereckig mit langer Rille", "Viereckiger Betonmast mit einer langen, schmalen Rille. Ganz oben sitzen ein paar kleine Löcher.",
    { svg: drawPole("groove"), also: "BR PY NG BO PE AR EC TH BE", u: 3, src: PO }),
  c("pole", "ng", "NG", "Leitermast ohne Löcher", "Betonmast mit Vertiefungen wie eine Leiter. Man kann nirgends hindurchsehen.",
    { svg: drawPole("steps"), also: "BR PY FR SN RE MQ PM ES PT EC KH BG CL GH MC", u: 3, src: PO }),
  c("pole", "au-stobie", "AU", "Stobie-Mast aus Stahl und Beton", "Zwei Stahlträger, dazwischen Beton. Diese Masten stehen fast nur in South Australia, vor allem um Adelaide.",
    { svg: drawPole("stobie"), memo: "Stobie steht für South Australia.", u: 3, src: ["https://en.wikipedia.org/wiki/Stobie_pole", ...PO] }),
  c("pole", "il", "IL", "Schwarz-weiss gestreifter Fuss", "Der untere Teil des Masts ist schwarz und weiss gestreift.",
    { svg: drawPole("striped-base"), also: "PS JO TH KH ID LB IN BD VN MY PH", d: 3, src: PO }),
  c("pole", "jp", "JP", "Gelb-schwarze Matte um den Mast", "Runder Betonmast mit einer gelb-schwarzen, geriffelten Matte im unteren Teil. Sie ist kürzer als die Markierung in Taiwan und Südkorea.",
    { svg: drawPole("pad"), also: "TW KR", d: 3, u: 3, src: PO }),
  c("pole", "rw", "RW", "Lampenmast mit blauem Fuss", "An grossen Strassen in Ruanda ist der untere Teil der Strassenlampen oft blau gestrichen.",
    { svg: drawPole("blue-base"), also: "KE UG ST", d: 3, u: 2, src: ["https://geotips.net/africa/"] }),
  c("pole", "qa", "QA", "T-förmiger Mast mit kleinem Querträger darunter", "Oben ein breiter Querträger, etwas tiefer ein zweiter, kürzerer. Diese Form ist in Katar häufig.",
    { svg: drawPole("double-t"), also: "AE OM JO IL PS LB US CA AU NZ ZA PH TR KE UG GH NG MX", d: 4, u: 2, src: ["https://geotips.net/asia/"] }),
  c("pole", "in", "IN", "Eckiger Beton mit Dreizack oben", "Viereckiger, schlanker Betonmast. Oben trägt ein Dreizack aus Metall drei Isolatoren. Das ist der häufigste Mast in Indien, je nach Bundesstaat gibt es aber andere.",
    { svg: drawPole("trident-concrete"), also: "UY AR BR PY BD NP PK LK BT AU NZ ZA TH", d: 3, u: 3, src: ["https://metaguessr.io/en/country/IN"] }),
  c("pole", "uy", "UY", "Dreizack mit drei Isolatoren", "Holzmast, dessen Spitze wie ein Dreizack aussieht: drei Isolatoren zeigen nach oben.",
    { svg: drawPole("trident"), also: "AR BR PY AU NZ ZA", memo: "Neptuns Dreizack am Río de la Plata.", u: 3, src: PO }),
  c("pole", "ar", "AR", "Runder Beton, drei versetzte Arme", "Runder Betonmast mit drei kurzen Armen, die abwechselnd nach links und rechts zeigen. Oft stehen zwei Masten nebeneinander.",
    { svg: drawPole("three-arms"), also: "UY BR PY CL BO ES IT AL TR IL", d: 3, src: PO }),
  c("pole", "ec", "EC", "Rund mit vielen kleinen Stufen", "Runder Betonmast mit vielen kleinen, eng gesetzten Vertiefungen.",
    { svg: drawPole("small-steps"), also: "BR PY KH CO PE NG BO", d: 3, src: PO }),
  c("pole", "za", "ZA NA", "Spitze in A-Form", "Holzmast, dessen Kopf wie ein A oder ein Dreieck geformt ist. Aussen und oben sitzt je ein Isolator.",
    { svg: drawPole("a-top"), also: "BW LS SZ KE UG AU NZ GH TZ", d: 3, src: PO }),
  c("pole", "sz", "SZ", "Drei Isolatoren an einer Seite", "Holzmast mit drei Isolatoren übereinander, alle auf derselben Seite.",
    { svg: drawPole("side-three"), also: "ZA LS BW NA GR CY KE UG RW AU", d: 3, src: PO }),
  c("pole", "tn", "TN", "Gittermast aus Metall", "Schmaler Mast aus Metallgitter, auch entlang gewöhnlicher Strassen.",
    { svg: drawPole("lattice"), also: "LB IT TR IL JO GR AL XK RO ES PT IN BD PK EG", d: 3, src: PO }),
  c("pole", "cw", "CW", "Holzmast mit weissem Fuss", "Bei den Holzmasten sind ungefähr die untersten zwei Meter weiss gestrichen.",
    { svg: drawPole("white-base"), also: "UY UA KZ KG PY RU BO", d: 3, src: PO }),
  c("pole", "pr", "PR", "Bänder in Orange, Weiss und Blau", "Um den Mast laufen farbige Bänder in Orange, Weiss und Blau.",
    { svg: drawPole("tricolour"), src: PO }),
];

/* ================= Taxis ================= */
const taxis: VisualClue[] = [
  c("taxi", "pa", "PA", "Gelb mit Schachbrettstreifen", "Gelbes Taxi mit waagrechtem Schachbrettmuster.", { svg: drawTaxi({ body: "#f6c619", check: true }), also: "US", src: pk("panama") }),
  c("taxi", "cr", "CR", "Rotes Taxi", "In Costa Rica sind Taxis rot, in Panama gelb.", { svg: drawTaxi({ body: "#d12a2a" }), also: "HK NP TN UA", memo: "Rot in Costa Rica: beides mit R.", src: pk("costa-rica") }),
  c("taxi", "sn", "SN", "Gelb mit schwarzen Kotflügeln", "Gelb-oranges Taxi mit schwarzen Kotflügeln.", { svg: drawTaxi({ body: "#f5b51b", fender: "#23292c" }), src: pk("senegal") }),
  c("taxi", "om", "OM", "Weiss mit orangen Seiten", "Weisses Taxi mit orangen Flächen an den Seiten.", { svg: drawTaxi({ body: "#f3f4f2", fender: ORANGE }), also: "GH", src: pk("oman") }),
  c("taxi", "bt", "BT", "Gelbes Dach", "Taxis in Bhutan haben ein gelbes Dach und ein gelbes Schild.", { svg: drawTaxi({ body: "#f3f4f2", roof: "#f6c619" }), also: "IN BD", src: pk("bhutan") }),
];

/* ================= Aufnahmefahrzeug und Kamera (Car Meta) ================= */
/** Weitere Community-Quellen zum Aufnahmefahrzeug. Texte und Zeichnungen sind eigene. */
const GM = "https://geometas.com/metas/categories/google_car/";
const GC = "https://www.geocoach.me/maps/fb60b46c-8ffe-4b61-af80-8f3938f5553b/geocoach-world-google-cars-c0f60637";
const GS = "https://geosolver.app/learn/geo-game-car-meta";
const GEN = ["https://geomastr.com/camera-generations/", "https://geohints.com/meta/cameraGens"];
const WT = "https://dingyiyi0226.github.io/geoguessr-note/docs/car-meta/white-truck/";
const SILVER = "#b4babd", BLACK = "#23282b", PICKUP = "#f2f3f1";
/** Länder mit sichtbarem Dachträger: Ohne eindeutiges Detail sind sie nicht zu unterscheiden. */
const RACK = "GH RE SN NG UG CW DO MN KG GT LA BD FO TN VI KE AE";
/** Länder mit weissem Pick-up als Aufnahmefahrzeug. */
const TRUCK = "QA AE OM SN PA CR KE NA KZ RW EC IS NG MN VI";
/** Länder mit Kamerageneration 4, in denen ein blauer Schimmer möglich ist. */
const GEN4 = "AR AU AT BD BE BA BR BG CA CL CO HR CY CZ EE FO FI GE GR HK HU IS ID IE IL JP KZ LV LI LT LU MY MT MX MC NL NZ PE PH PL PT RO RU SM RS SG SK ZA ES SE CH TW TH TR US VN AL XK ME MK UY AD GI IM JE PR";
const GEN2 = "AD AU BE BR CA CZ DK FI FR GR HK HU IE IT JP LU MX MC NL NZ NO PL PT RO RU SM SG SI ZA KR ES SE CH TW GB US AX";
const BAD = "AT BD BG KH HR CY CZ DK EC EE FI FR GR IN IT LV LT NG PL PT RO ES LK SE GB US VN BT ID PK";

/** Sagt, wohin man im Spiel schauen muss. */
const lookAt = (s: CarSpec) => s.follow || s.part === "trunk" || s.part === "tray" ? "So findest du es: nach hinten drehen und nach unten schauen."
  : s.extra === "low" || s.extra === "gen2" || s.extra === "blurry" || s.extra === "rift" ? ""
  : s.body && !s.antenna ? "So findest du es: in Fahrtrichtung nach unten schauen."
  : "So findest du es: nach unten schauen und dich einmal drehen, bis die Antenne auftaucht.";
const car = (id: string, countries: string, title: string, expl: string, spec: CarSpec, o: Omit<Opt, "svg" | "marked">) => c("car", id, countries, title, `${expl} ${lookAt(spec)}`.trim(), { ...o, ...drawCar(spec) });
const cars: VisualClue[] = [
  // Eindeutige oder fast eindeutige Fahrzeuge
  car("snorkel", "KE", "Schnorchel vorne rechts", "Ein schwarzer Schnorchel ragt vorne rechts am Pick-up hoch. In Kenia ist er fast überall zu sehen, in der Mongolei nur bei einem Teil der Aufnahmen.",
    { body: PICKUP, snorkel: {} }, { also: "MN CC", u: 3, d: 1, memo: "Kenia taucht auf: mit Schnorchel.", src: [...pk("kenya"), GM, GC, GS] }),
  car("tent", "MN", "Zelt und Campinggepäck auf dem Dach", "Vor dir liegen Zelt und Gepäck auf dem Dachträger. Das gibt es nur in der Mongolei. Ostmongolei und Hauptstadt haben andere Fahrzeuge.",
    { body: PICKUP, extra: "tent" }, { u: 3, d: 1, memo: "Nomaden reisen mit Zelt.", src: [GM, GC, GS] }),
  car("tape", "GH", "Schwarzes Klebeband vorne rechts am Dachträger", "Dachträger gut sichtbar. Am rechten Ende der vorderen Stange klebt schwarzes Band.",
    { body: BLACK, bars: { tape: "front-right" } }, { also: "RE", u: 3, d: 1, memo: "Ghana klebt vorne.", src: [...pk("ghana"), GM, GC, GS] }),
  car("tape-back", "RE", "Schwarzes Klebeband hinten rechts am Dachträger", "Wie in Ghana, aber das Band klebt an der hinteren Stange. Dazu sind Seitenspiegel zu sehen.",
    { body: SILVER, bars: { tape: "back-right" }, mirrors: { fill: "#4a5256" } }, { also: "GH", u: 2, d: 3, src: [...pk("reunion"), GM, GC, GS] }),
  car("police", "NG", "Polizeiauto fährt hinterher", "Fast überall folgt dem Aufnahmefahrzeug ein Begleitfahrzeug der Polizei.",
    { body: PICKUP, part: "trunk", bars: {}, follow: "police" }, { also: "TN KE EG", u: 3, d: 1, src: [...pk("nigeria"), GS] }),
  car("follow", "TN", "Begleitauto in Sichtweite", "Ein zweites Auto begleitet das Aufnahmefahrzeug. Im Norden Tunesiens ist es ein hellgrüner Toyota, im Süden ein dunkelgrüner Mazda.",
    { body: BLACK, part: "trunk", follow: "car", antenna: { x: 67, len: 90, w: 4 } }, { also: "NG KE EG", u: 3, src: [...pk("tunisia"), GM, "https://geometas.com/metas/regions/middle_east/"] }),
  car("red", "UA", "Rotes Auto", "Der grösste Teil der Ukraine wurde mit einem roten Auto aufgenommen, oft mit langer Antenne. In anderen Ländern ist ein rotes Auto selten.",
    { body: "#b5232a", part: "trunk", antenna: { x: 58, len: 116, w: 5 } }, { also: "RU SK BG LV LT SE BE IT AU VI NG IS CR", u: 3, d: 1, src: [...pk("ukraine", "bulgaria"), GM, GC] }),
  car("tricolore", "LK", "Blau, weiss und rot vorne am Auto", "Durch die Verpixelung schimmert die Front blau, weiss und rot, fast wie die französische Flagge.",
    { body: SILVER, extra: "tricolore" }, { also: "IS", u: 3, src: [...pk("sri-lanka"), GM, GC, GS] }),

  // Dachträger
  car("bars", "KG", "Vier Stangen und eckige Spiegel", "Silbernes Auto mit vier sichtbaren Stangen des Dachträgers und eckigen Seitenspiegeln.",
    { body: SILVER, bars: { four: true }, mirrors: { fill: "#e6e9ea" } }, { also: "MN LA GT BD", u: 3, src: [...pk("kyrgyzstan"), GM, GC] }),
  car("red-mirrors", "MN BD", "Dachträger und rote Seitenspiegel", "Stangen des Dachträgers und dazu rote Spiegel. Beide Länder sind an der Landschaft sofort zu trennen: Steppe oder dichtes, flaches Grün.",
    { body: PICKUP, bars: { fill: "#5a6367" }, mirrors: { fill: "#b5232a" } }, { also: "KG LA GT", u: 2, src: [GM, GC, GS] }),
  car("gt-rack", "GT", "Graues Auto, Dachträger, schwarze runde Spiegel", "Graues Auto mit Dachträger. Die Spiegel sind schwarz und haben runde Ecken. In Laos sind sie silbern.",
    { body: "#8c9396", bars: {}, mirrors: { fill: "#1f2427", round: true } }, { also: RACK, u: 3, d: 3, src: [GM, GC, GS] }),
  car("la-rack", "LA", "Silbernes Auto, Dachträger, silberne runde Spiegel", "Silbernes Auto mit Dachträger und silbernen, runden Spiegeln. In Vientiane fuhr ein anderes Auto.",
    { body: SILVER, bars: {}, mirrors: { fill: "#c3c9cb", round: true } }, { also: RACK, u: 3, d: 3, src: [GM, GC, GS] }),
  car("sn-rack", "SN", "Dachträger ohne Klebeband und ohne Spiegel", "Zwei Metallstangen, aber kein schwarzes Band wie in Ghana. In und um Dakar fuhr auch ein Pick-up.",
    { body: SILVER, bars: {} }, { also: RACK, u: 2, d: 3, src: [GM, GC, GS] }),
  car("do-stripes", "DO", "Zwei Stangen mit dicken schwarzen Streifen", "Zwei Metallstangen mit schwarzen Streifen, vorne ist die weisse Motorhaube zu sehen.",
    { body: PICKUP, bars: { stripes: true } }, { also: "MN", u: 3, src: [...pk("dominican-republic"), GC] }),
  car("black-rack", "CW", "Schwarze Motorhaube, zwei weisse Kleber", "Schwarzes Auto mit Dachträger. Vorne links und hinten rechts klebt etwas Weisses an den Stangen.",
    { body: BLACK, bars: { stickers: true } }, { also: "FO AE GH KE SN", u: 3, src: [...pk("curacao"), GM, GC] }),
  car("fo-rack", "FO", "Dunkles Auto mit grauem Dachträger", "Graue Stangen und Seitenspiegel, dazu Wiesen ohne Bäume und viel Nebel. Neuere Aufnahmen stammen von einem Pick-up.",
    { body: BLACK, bars: { fill: "#8f979b" }, mirrors: { fill: "#5b666b" } }, { also: RACK, u: 2, d: 3, src: [...pk("faroe-islands"), GM] }),
  car("ug-mirrors", "UG", "Weisser Kasten mit eckigen Spiegeln", "Weisser, kantiger Geländewagen. Man sieht zwei eckige Spiegel und keinen Dachträger. Häufig rund um Kampala.",
    { body: PICKUP, mirrors: { fill: "#f2f3f1" } }, { also: "RW KG MN KE", u: 3, src: [GM, GC, GS] }),

  // Pick-ups
  car("white-truck", "QA AE", "Weisser Pick-up unter dir", "Unter der Kamera ist ein weisser Pick-up zu sehen. In den Emiraten gibt es ihn nur bei neueren Aufnahmen aus Dubai und Schardscha.",
    { body: PICKUP, part: "tray" }, { also: TRUCK, u: 3, src: [GM, GC, WT] }),
  car("wrong-antenna", "NA", "Pick-up, kurze Antenne kippt nach links", "Die kurze Antenne neigt sich leicht nach links. In Oman kippt sie nach rechts.",
    { body: PICKUP, antenna: { x: 30, len: 62, lean: -24 } }, { also: "QA AE GH CR PA KE SN KZ", d: 3, u: 3, src: [...pk("namibia"), WT] }),
  car("om-antenna", "OM", "Pick-up, kurze Antenne kippt nach rechts", "Die kurze Antenne neigt sich leicht nach rechts. In Namibia kippt sie nach links.",
    { body: PICKUP, antenna: { x: 30, len: 62, lean: 24 } }, { also: "QA AE GH CR PA KE SN KZ", d: 3, u: 3, src: [WT] }),
  car("costa-truck", "CR", "Weisse Ladefläche mit schwarzem Band", "Der weisse Pick-up ist oft gut sichtbar, hinten klebt schwarzes Band. In Panama ist er meist vollständig verpixelt.",
    { body: PICKUP, part: "tray", extra: "tray-tape" }, { also: "PA EC OM QA AE NA SN KE", d: 3, src: [...pk("costa-rica", "panama"), GC] }),
  car("pickup-silver", "CX", "Silberne Ladefläche", "Hinter der Kamera siehst du die silberne Ladefläche eines Pick-ups.",
    { body: SILVER, part: "tray" }, { also: "NG SN CC TR PY", u: 3, src: [...pk("christmas-island"), GM, GC] }),
  car("cc-snorkel", "CC", "Graue Ladefläche und Schnorchel mit Kappe", "Fast wie auf der Weihnachtsinsel, aber vorne rechts steht ein Schnorchel mit runder Kappe.",
    { body: SILVER, snorkel: { cap: true } }, { also: "CX KE MN", d: 3, src: [GC] }),
  car("as-truck", "AS", "Dunkle Ladefläche", "Schwarzer oder dunkelblauer Pick-up, die Ladefläche ist gut zu sehen.",
    { body: "#222a35", part: "tray" }, { also: "NA EC SN FO TR PY CX BM VI", u: 2, src: [GM, GC] }),

  // Heck und Front
  car("white-trunk", "BO PE CL BW ZA LS SZ", "Weisses Heck mit rotem Bremslicht", "Beim Blick nach hinten siehst du ein weisses Heck mit schmalem rotem Bremslicht. Häufig in Südamerika und im südlichen Afrika.",
    { body: PICKUP, part: "trunk", extra: "brakelight" }, { also: `${TRUCK} ID PH KR TH MX HU FR SE GB FI AR UY CO BR TR JP TW MY IN KH MG US CA AU NZ IT ES PT PL RO BG`, u: 2, src: [GC] }),
  car("black-trunk", "AR UY JO", "Schwarzes Auto", "Ein schwarzes Auto, oft wie ein dunkler Schatten sichtbar. In den Emiraten ist das Auto weiss, in Jordanien schwarz.",
    { body: BLACK, part: "trunk", extra: "brakelight" }, { also: "PE KR ID MY PH TN BM CW FO SN PY CO RU UA NA EC RW TR JP CL BR AS GH TW TH", u: 3, src: [GM, GC] }),
  car("bm-front", "BM", "Schwarze Front mit etwas Gelb in den Spiegeln", "Schwarze Front, in den Spiegeln sind gelbe Teile zu erkennen. Dazu pastellfarbene Häuser mit weissen Dächern.",
    { body: BLACK, mirrors: { fill: "#23282b", accent: "#e3b52a" } }, { also: "CW AR UY FO JO", d: 3, src: [GC, GM] }),
  car("blue", "DE GB NO DK FR IT SI HR", "Blauer Schimmer unter dir", "Neuere Aufnahmen in Europa stammen oft von einem blauen Auto. Am Rand des verpixelten Flecks schimmert es blau.",
    { body: "#2f74c4", part: "trunk", extra: "shimmer" }, { also: GEN4, u: 2, d: 1, src: [GM, GS, "https://geotips.net/europe/"] }),

  // Antennen
  car("stubby", "CO EC BR MX", "Kurze, dicke Antenne", "Eine kurze, dicke Stummelantenne am Heck. Typisch für Lateinamerika.",
    { part: "trunk", antenna: { x: 50, len: 46, w: 13 } }, { also: "US NZ KH ID CA AU PR PE BO AR UY CL CR PA GT DO TH PH MY VN ZA", u: 3, src: [GM, GC, GS] }),
  car("tape-antenna", "CZ SK HU RO BG", "Antenne mit Klebeband", "Um die dünne Antenne ist Klebeband gewickelt. Häufig in Ostmitteleuropa, oft bei Winteraufnahmen.",
    { antenna: { x: 57, len: 112, w: 5, tape: true } }, { also: "RU UA LT LV EE PL HR SI AL ME MK RS FI SE TR GR AT DE FR", u: 2, src: [GS, "https://geotips.net/europe/"] }),
  car("gi-antenna", "GI", "Lange Antenne mit silberner Spitze", "Diese Antenne gibt es sonst nur in Teilen Spaniens.",
    { antenna: { x: 58, len: 128, w: 5, tip: "#e9edef" } }, { also: "ES", d: 3, src: pk("gibraltar") }),
  car("gu-antenna", "GU", "Antenne rechts, kleine Stange links", "Antenne auf der rechten Seite, dazu ragt hinten links eine kleine Stange heraus. Diese Stange fehlt auf den Nördlichen Marianen.",
    { antenna: { x: 64, len: 78 }, extra: "side-bar" }, { also: "MP", d: 3, src: [GM, GC] }),
  car("mp-antenna", "MP", "Lange Antenne vorne rechts", "Lange Antenne rechts und ein breiter verpixelter Fleck. Auf Guam ist die Antenne kürzer und links steht eine kleine Stange.",
    { antenna: { x: 64, len: 132 } }, { also: "GU UA RU AL RO HU BG CZ SK SE FI DK FR EE LV LT PL ES GI TR GR TN VI QA SN TH KH", d: 3, src: [GM, GC] }),

  // Kamera
  car("lowcam", "CH LI JP LK", "Kamera auffallend tief", "Die Kamera ist tiefer montiert als sonst. Die Strasse wirkt breiter, der verpixelte Fleck des Autos ist grösser.",
    { extra: "low" }, { also: "CY RS TW", d: 2, u: 3, memo: "Schweiz und Japan fahren tiefergelegt.", src: [...pk("switzerland", "liechtenstein"), ...GEN, GM] }),
  car("rift", "AL ME", "Risse im Himmel", "Schau nach oben: Im Himmel passen die Bildteile nicht zusammen, es sieht aus wie Risse. Häufig in Albanien und Montenegro.",
    { extra: "rift" }, { also: "SN XK MK RS BA TW TR", u: 3, src: ["https://geometas.com/metas/regions/eastern_europe/", "https://geotips.net/europe/"] }),
  car("badcam", "NP LB ST", "Unscharfe, blasse Kamera", "Das Bild ist verwaschen und unscharf. Diese einfache Kamera gibt es in mehreren Ländern, in Nepal, im Libanon und auf São Tomé aber fast nur sie.",
    { extra: "blurry" }, { also: BAD, u: 2, d: 3, src: GEN }),
  car("gen2", "IM JE MO", "Alte Kamera: heller Schein und runder Fleck", "Generation 2: Ein heller Schein um die Sonne und unten ein runder, unscharfer Fleck. Auf der Isle of Man, Jersey und in Macau gibt es vom Auto aus nur diese Generation.",
    { extra: "gen2" }, { also: GEN2, u: 2, d: 3, src: GEN }),
];

/* ================= Schrift und Sonderzeichen ================= */
const sc = (id: string, countries: string, text: string, title: string, expl: string, page: string, o: Partial<Opt> = {}) => c("script", id, countries, title, expl, { text, conf: "high", src: wp(page), ...o });
const scripts: VisualClue[] = [
  sc("sharp-s", "DE AT", "ß", "Das Eszett", "Das ß gibt es nur im Deutschen. Die Schweiz und Liechtenstein schreiben immer ss.", "%C3%9F", { also: "BE LU IT", u: 3, memo: "Kein ß heisst: vielleicht Schweiz." }),
  sc("pl", "PL", "ł ą ę ż", "Polnische Zeichen", "Das durchgestrichene ł und die Häkchen ą und ę zeigen Polnisch an.", "Polish_alphabet", { also: "LT", u: 3 }),
  sc("hu", "HU", "ő ű", "Doppelter Akut", "Die langen Doppelstriche auf ő und ű gibt es nur im Ungarischen.", "Hungarian_alphabet", { also: "RO SK RS SI UA HR AT", u: 3, d: 1 }),
  sc("cz", "CZ", "ř ě ů", "Tschechische Zeichen", "ř, ě und ů kommen im Slowakischen nicht vor.", "Czech_orthography", { u: 3 }),
  sc("sk", "SK", "ľ ĺ ŕ ô", "Slowakische Zeichen", "ľ, ĺ, ŕ und ô kommen im Tschechischen nicht vor.", "Slovak_orthography", { u: 3, d: 3 }),
  sc("ro", "RO", "ș ț ă", "Rumänische Zeichen", "s und t mit Komma darunter, dazu ă.", "Romanian_alphabet", { u: 3, also: "VN" }),
  sc("tr", "TR", "ğ ı ş", "Türkische Zeichen", "Das i ohne Punkt und das ğ zeigen Türkisch an.", "Turkish_alphabet", { also: "CY KZ", u: 3 }),
  sc("is", "IS", "þ ð æ", "Isländische Zeichen", "þ gibt es heute nur noch im Isländischen. ð hat auch das Färöische.", "Icelandic_orthography", { u: 3, d: 1 }),
  sc("fo", "FO", "ð ø á", "Färöische Zeichen", "ð zusammen mit ø. Island hat kein ø, Dänemark kein ð.", "Faroese_orthography", { u: 3, d: 3 }),
  sc("se", "SE FI AX", "å ä ö", "Schwedische Zeichen", "å zusammen mit ä und ö. Finnland ist teilweise zweisprachig und zeigt sie auch.", "Swedish_alphabet", { also: "EE NO DK", u: 3 }),
  sc("dk", "DK NO", "æ ø å", "Dänische und norwegische Zeichen", "æ und ø statt ä und ö.", "Danish_and_Norwegian_alphabet", { also: "FO GL SJ IS", u: 3 }),
  sc("al", "AL XK", "ë ç", "Albanische Zeichen", "Sehr viele ë, dazu ç.", "Albanian_alphabet", { also: "MK ME LU FR BE NL TR PT BR AD RE MQ PM MC CH CA", d: 3 }),
  sc("pt", "PT BR ST", "ã õ ç", "Portugiesische Zeichen", "Die Tilde sitzt auf a und o. Im Spanischen sitzt sie auf dem n.", "Portuguese_orthography", { also: "MO VN EE PY", u: 3, d: 1 }),
  sc("es", "ES AR CL CO MX PE UY BO EC GT CR PA DO PR PY", "ñ ¿ ¡", "Spanische Zeichen", "ñ und umgekehrte Satzzeichen am Anfang gibt es im Portugiesischen nicht.", "Spanish_orthography", { also: "AD PH GU GI US SN", u: 2, d: 1 }),
  sc("mt", "MT", "ċ ġ ħ ż", "Maltesische Zeichen", "ħ und Punkte auf c, g und z.", "Maltese_alphabet", { also: "PL" }),
  sc("lv", "LV", "ā ī ū ģ ķ ļ", "Lettische Zeichen", "Querstriche auf Vokalen und Häkchen unter Konsonanten.", "Latvian_orthography", { u: 3 }),
  sc("lt", "LT", "ė ų į", "Litauische Zeichen", "Der Punkt auf dem ė gehört zum Litauischen. Viele Wörter enden auf -as oder -is.", "Lithuanian_orthography", { u: 3, d: 3 }),
  sc("ee", "EE", "õ ä ö ü", "Estnische Zeichen", "Wie Finnisch, aber mit õ und ü.", "Estonian_orthography", { u: 3, d: 3 }),
  sc("ua", "UA", "ї є ґ", "Ukrainische Buchstaben", "ї und є gibt es im Russischen nicht.", "Ukrainian_alphabet", { u: 3, memo: "ї mit zwei Punkten, wie zwei Farben der Flagge." }),
  sc("by", "BY", "ў і", "Belarussische Buchstaben", "Das ў (kurzes u) hat unter den slawischen Sprachen nur Belarussisch.", "Belarusian_alphabet", { d: 3 }),
  sc("ru", "RU", "ы э ё", "Russische Buchstaben", "ы, э und ё fehlen im Ukrainischen und im Bulgarischen.", "Russian_alphabet", { also: "BY KZ KG MN UA EE LV GE BG", u: 3 }),
  sc("bg", "BG", "ъ mitten im Wort", "Bulgarisches ъ", "Im Bulgarischen ist ъ ein häufiger Vokal, im Russischen ist es selten.", "Bulgarian_alphabet", { also: "RU KG KZ MN MK BY", u: 3, d: 3 }),
  sc("mk", "MK", "ѓ ќ ѕ", "Mazedonische Buchstaben", "ѓ und ќ gibt es nur im Mazedonischen.", "Macedonian_alphabet", { d: 3, also: "RS" }),
  sc("rs", "RS", "ђ ћ", "Serbische Buchstaben", "ђ und ћ zeigen Serbisch in kyrillischer Schrift an.", "Serbian_Cyrillic_alphabet", { also: "BA ME XK MK", u: 3, d: 3 }),
  sc("hr", "HR BA ME RS", "ć đ č š ž", "ć und đ in lateinischer Schrift", "ć und đ fehlen im Slowenischen. Damit lässt sich Slowenien abgrenzen.", "Gaj%27s_Latin_alphabet", { also: "SI XK MK PL AL", u: 2, d: 3 }),
  sc("kz", "KZ", "қ ғ ұ ә", "Kasachische Buchstaben", "Zusätzliche kyrillische Buchstaben wie қ, ғ, ұ und ә.", "Kazakh_alphabets", { u: 3, d: 3, also: "MN KG RU" }),
  sc("mn", "MN KG", "ө ү", "ө und ү", "Kyrillisch mit ө und ү. In Kirgisistan kommt noch ң dazu.", "Mongolian_Cyrillic_alphabet", { also: "KZ RU", u: 3, d: 3 }),
  sc("vn", "VN", "ơ ư đ ạ ế", "Vietnamesische Zeichen", "Lateinische Buchstaben mit gestapelten Zeichen darüber und darunter.", "Vietnamese_alphabet", { u: 3, d: 1 }),
  sc("greek", "GR CY", "Σ Λ Ω δ π", "Griechische Schrift", "Nur in Griechenland und Zypern. In Zypern fährt man links.", "Greek_alphabet", { u: 3, d: 1 }),
  sc("hebrew", "IL", "שלום", "Hebräische Schrift", "Eckige Buchstaben, von rechts nach links geschrieben.", "Hebrew_alphabet", { also: "PS", u: 3, d: 1 }),
  sc("arabic", "AE QA OM JO TN EG IQ LB PS", "شارع", "Arabische Schrift", "Verbundene Buchstaben mit Punkten, von rechts nach links.", "Arabic_alphabet", { also: "IL PK AF MY SN KE", u: 2, d: 1 }),
  sc("hangul", "KR", "도로", "Koreanische Schrift", "Achte auf Kreise und klare Blöcke. Chinesische und japanische Zeichen haben keine Kreise.", "Hangul", { also: "GU MP US", u: 3, d: 1, memo: "Kreise heissen Korea." }),
  sc("kana", "JP", "の は ア", "Japanische Silbenschrift", "Geschwungene, einfache Zeichen zwischen den komplexen Kanji.", "Hiragana", { also: "GU MP TW", u: 3, d: 1 }),
  sc("hant", "TW HK MO", "國 臺 學", "Traditionelle chinesische Zeichen", "Viele Striche pro Zeichen und keine japanischen Silbenzeichen dazwischen.", "Traditional_Chinese_characters", { also: "CN JP SG MY KR US CA AU MP GU", u: 3, d: 3 }),
  sc("thai", "TH", "ถนน", "Thailändische Schrift", "Kleine Kreise an vielen Buchstaben.", "Thai_script", { u: 3, d: 2, also: "LA" }),
  sc("lao", "LA", "ຖະໜົນ", "Laotische Schrift", "Ähnlich wie Thailändisch, aber rundlicher und mit weniger geraden Strichen.", "Lao_script", { also: "TH", d: 3 }),
  sc("khmer", "KH", "ផ្លូវ", "Khmer-Schrift", "Verschnörkelt, mit Häkchen über und Zeichen unter der Zeile.", "Khmer_script", { u: 3, also: "VN TH" }),
  sc("bengali", "BD", "বাংলা", "Bengalische Schrift", "Durchgehende Linie oben, darunter viele dreieckige Formen.", "Bengali%E2%80%93Assamese_script", { also: "IN", u: 3 }),
  sc("devanagari", "IN NP", "सड़क", "Devanagari", "Durchgehende Linie oben und gerade senkrechte Striche. Hindi und Nepali.", "Devanagari", { also: "BT BD", u: 3 }),
  sc("sinhala", "LK", "ශ්‍රී ලංකා", "Singhalesische Schrift", "Sehr runde, geschwungene Buchstaben.", "Sinhala_script", { u: 3, d: 1 }),
  sc("tibetan", "BT", "འབྲུག", "Dzongkha in tibetischer Schrift", "Waagrechte Kopflinien mit spitz nach unten laufenden Strichen.", "Tibetan_script", { also: "NP IN CN", u: 3 }),
  sc("georgian", "GE", "საქართველო", "Georgische Schrift", "Runde, bogenförmige Buchstaben ohne Grossschreibung.", "Georgian_scripts", { u: 3, d: 1 }),
];

/* ================= Wörter für Strasse ================= */
const sw = (id: string, countries: string, word: string, expl: string, src: string[], o: Partial<Opt> = {}) => c("street-word", id, countries, `«${word}»`, expl, { text: word, src, ...o });
const words: VisualClue[] = [
  sw("utca", "HU", "utca", "Ungarisch für Strasse. Grössere Strassen heissen «út».", pk("hungary"), { u: 3, d: 1, also: "RO SK RS" }),
  sw("via", "IT SM", "via", "Italienisch für Strasse. Steht auch im Tessin auf den Schildern.", pk("italy"), { also: "CH", u: 3, d: 1 }),
  sw("triq", "MT", "triq", "Maltesisch für Strasse. Steht auf fast jedem Strassenschild, auch wenn sonst vieles auf Englisch ist.", ["https://metaguessr.io/en/country/MT"], { u: 3, d: 1 }),
  sw("ul-ru", "RU BG", "улица (ул.)", "Russisch und Bulgarisch für Strasse. Die Ukraine schreibt вулиця.", pk("russia"), { also: "MK RS KZ KG BY UA MN BA EE LV", u: 3 }),
  sw("vul", "UA", "вулиця (вул.)", "Ukrainisch für Strasse. Das в am Anfang unterscheidet es vom Russischen.", pk("russia", "ukraine"), { also: "BY", u: 3, memo: "Ein в mehr als in Russland." }),
  sw("barangay", "PH", "Barangay (Brgy.)", "So heisst auf den Philippinen die kleinste Gemeinde-Einheit. Das Wort steht auf Ortsschildern, Gemeindehallen und in Adressen, oft kurz als «Brgy.».", wp("Barangay"), { u: 3, d: 1, conf: "high", memo: "Brgy. auf dem Schild: Philippinen." }),
  sw("kigali", "RW", "KN 7 Ave", "Strassen in Kigali heissen nach Buchstaben und Nummer. K steht für Kigali, der zweite Buchstabe für den Bezirk: KN für Nyarugenge, KG für Gasabo, KK für Kicukiro. Dahinter steht St, Ave oder Rd.", ["https://www.newtimes.co.rw/article/74805/National/kigali-streets-get-new-names/amp", "https://www.newtimes.co.rw/article/99186/visitors-still-find-kigali-streets-difficult-to-navigate/amp"], { u: 3, conf: "high", memo: "K wie Kigali." }),
  sw("safaricom", "KE", "Safaricom", "Kenianische Mobilfunkfirma. Fast jeder grössere Ort hat einen Laden mit diesem Namen, unter den Ländern dieser App nur in Kenia.", ["https://issuu.com/brian7359/docs/geoguessrgazette_final"], { u: 3, d: 1 }),
];


/* ================= Länder mit wenigen Merkmalen ================= */
const geoCountry = (...names: string[]) => names.map((x) => `https://geomastr.com/country/${x}/`);
const thin: VisualClue[] = [
  c("pole", "lb", "LB", "Gittermast, leuchtend gelb gestrichen", "Mast aus Metallgitter. Viele sind kräftig gelb gestrichen, andere grau. Gelb gibt es das sonst kaum.",
    { svg: drawEuroPole("lebanon"), also: "PH TN IL TR", memo: "Gelbes Gitter: Libanon.", d: 2, u: 3, conf: "high", src: [...META("LB"), ...geoCountry("lebanon"), GMP] }),
  c("pole", "mg", "MG", "Mastspitze aus Metall wie ein V", "Eckiger Mast aus Beton, manchmal aus Holz. Oben sitzt ein V aus Metall, oft hängt eine Strassenlampe am Mast.",
    { svg: drawEuroPole("madagascar"), also: "SN TN IN CO", d: 3, u: 3, src: [...geoCountry("madagascar"), GMP] }),
  c("pole", "ke", "KE", "Querarm nur auf einer Seite, wie ein L", "Mast aus Holz oder Beton. Der Querarm steht nur auf eine Seite ab. Am Mast hängt oft ein kleines Schild mit Totenkopf.",
    { svg: drawEuroPole("kenya"), also: "GH DO PR UY EC UG CR", memo: "L wie Linksverkehr: Kenia.", d: 2, u: 3, conf: "high", src: [...META("KE"), ...geoCountry("kenya")] }),
  c("pole", "np", "NP", "Dreizack mit Dreieck darunter", "Eckiger Betonmast. Oben ein Dreizack, gleich darunter ein Dreieck aus Metall. In Indien fehlt das Dreieck. In den Bergen Nepals sind die Masten dünn und aus Metall.",
    { svg: drawEuroPole("nepal"), also: "IN BD BT", d: 3, u: 3, src: [...geoCountry("nepal"), GMP] }),
  c("pole", "st", "ST", "Holzmast mit blauem Fuss", "Einige Holzmasten sind unten blau gestrichen, zum Teil mit den Buchstaben CST. Daneben stehen Leitermasten aus Beton wie in Portugal.",
    { svg: drawEuroPole("saotome"), also: "RW", d: 2, u: 3, conf: "high", src: [...META("ST"), ...geoCountry("sao-tome-and-principe")] }),
  c("pole", "bt", "BT", "Sehr dünner, silberner Mast mit schwarzem Fuss", "Dünner Metallmast an steilen Hängen, unten schwarz gestrichen. In Dörfern stehen auch Holzmasten.",
    { svg: drawEuroPole("bhutan"), also: "NP IN MY", d: 3, u: 2, src: [...META("BT"), ...geoCountry("bhutan")] }),
  c("pole", "om", "OM", "Dreieck aus Metall über dem Holzmast", "Holzmast mit drei Isolatoren. Die Halterung aus Metall ragt über das Ende des Holzes hinaus, oft als Dreieck.",
    { svg: drawEuroPole("oman"), also: "AE ZA NA BW", d: 3, u: 3, src: [...META("OM"), GMP] }),
  c("pole", "do", "DO", "Eckiger Beton, Spitze wie ein umgedrehtes L", "Die meisten Masten sind viereckig und aus Beton. Oben steht der Querarm nur auf eine Seite ab.",
    { svg: drawEuroPole("dominican"), also: "PR UY KE EC CO CR GT PA", d: 2, u: 3, conf: "high", src: [...META("DO"), GMP] }),
  c("pole", "gt", "GT", "Mast unten rosa oder grün gestrichen", "Der untere Teil des Masts ist rosa, grün oder beides. Ganz grüne Masten stehen vor allem im Südosten.",
    { svg: drawEuroPole("guatemala"), also: "MX CR PH", memo: "Rosa und Grün am Mast: Guatemala.", d: 2, u: 3, src: [GMP] }),
  c("pole", "bo", "BO", "Sehr krummer Holzmast", "Der Mast ist ein krummer Baumstamm. Solche stehen vor allem im Osten Boliviens. Sonst sind die Masten rund und aus Beton oder Holz.",
    { svg: drawEuroPole("bolivia"), also: "PY BR NG GH UG KH LA SN MG AR", d: 3, u: 2, src: [GMP] }),
  c("pole", "cr", "CR", "Lange, silberne Isolatoren, zwei rechts, einer links", "Runder Betonmast. Der Querarm sitzt etwas unter der Spitze. Meist steht auf einer Seite ein Isolator, auf der anderen stehen zwei.",
    { svg: drawEuroPole("costarica"), also: "PA GT CO EC MX", d: 3, u: 3, src: [GMP] }),
  c("pole", "jo", "JO", "Runder Beton mit drei Armen wie ein Y", "Oben am runden Betonmast stehen drei Arme, die sich am Ende teilen. Es gibt auch schmale Rahmen aus Metall, die wie eine Leiter aussehen.",
    { svg: drawEuroPole("jordan"), also: "AR IL PS", d: 3, u: 3, src: [GMP] }),
  c("pole", "bd", "BD", "Isolatoren hoch gestapelt auf beiden Seiten", "Schlanker Betonmast. Links und rechts sitzen viele Isolatoren übereinander. Daneben gibt es auch Masten aus Holz und Metall.",
    { svg: drawEuroPole("bangladesh"), also: "IN NP LT PK TR", d: 3, u: 2, src: [GMP] }),
  c("bollard", "sg", "SG", "Dicker Betonpfosten, gelb-schwarz gestreift", "Die dicken Pfosten schützen in Singapur jede Bushaltestelle.",
    { svg: drawBollard({ shape: "block", body: YELLOW, marks: [band(0.12, 0.16, INK), band(0.44, 0.16, INK), band(0.76, 0.16, INK)] }), also: "MY TH ID PH GH KH HK LK IN", memo: "Gelb-Schwarz an der Haltestelle: Singapur.", d: 2, u: 3, conf: "high", src: [...META("SG"), ...geoCountry("singapore")] }),
  c("bollard", "ug", "UG", "Weisser Stein mit den Buchstaben UNRA", "UNRA hiess die Strassenbehörde Ugandas. Die kleinen weissen Steine stehen selten am Strassenrand, sind aber eindeutig.",
    { svg: drawStone("UNRA"), d: 1, u: 2, src: [...geoCountry("uganda"), ...wp("Uganda_National_Roads_Authority")] }),
  c("bollard", "ge", "GE", "Niedrige Blöcke, schwarz-weiss bemalt", "Entlang der Strasse stehen niedrige Betonblöcke in Schwarz und Weiss. Es gibt auch weisse Pfosten mit rotem Reflektor.",
    { svg: drawBollard({ shape: "low", marks: [{ kind: "rect", y: 0, h: 1, fill: INK, w: 0.22, x: -0.26 }, { kind: "rect", y: 0, h: 1, fill: INK, w: 0.22, x: 0.2 }] }), also: "BT IN NP TR RU KG KZ MN LK LB AL BD", d: 4, u: 2, src: geoCountry("georgia") }),
  c("bollard", "qa", "QA", "Schmal und weiss mit rotem Kopf", "Nur an wenigen Strassen. Manchmal sitzt stattdessen ein roter Reflektor in einem schwarzen Rahmen.",
    { svg: drawBollard({ shape: "stick", marks: [band(0, 0.16, RED)] }), also: "VN AE KE PE IE TH", d: 3, u: 1, src: geoCountry("qatar") }),
  c("road-line", "kerb-yb", "OM", "Randsteine schwarz und gelb bemalt", "Der Randstein ist abwechselnd schwarz und gelb. In Oman ist das sehr häufig.",
    { svg: drawRoad([...edges(y), mid("long")], { kerb: [INK, YELLOW] }), also: "IN AE QA JO IL PS LB BD PK NP LK ID MY TH PH MX GT PA CO EC PE BO KE GH NG UG RW ZA BW KZ KG TW SG CR DO", memo: "Schwarz und Gelb am Rand: Oman.", d: 3, u: 3, conf: "high", src: [...META("OM"), ...geoCountry("oman")] }),
  c("sign", "pa-eye", "PA", "Rotes Achteck mit einem Auge", "Das Schild gehört zu «Vecinos Vigilantes», der Nachbarschaftswache in Panama. Es sieht aus wie ein Stoppschild mit einem Auge.",
    { svg: drawEyeSign(), memo: "Panama passt auf: ein Auge im Stoppschild.", d: 1, u: 3, src: [...geoCountry("panama"), "https://www.panamaamerica.com.pa/sociedad/hay-1532-grupos-de-los-vecinos-vigilantes-en-todo-el-pais-1163734"] }),
  sw("rruga", "AL XK", "Rruga (Rr.)", "Albanisch für Strasse. In Kosovo steht oft das serbische «ulica» daneben.", [...geoCountry("kosovo"), ...wp("Albanian_language")], { also: "MK ME", u: 3, d: 1 }),
  sw("lalana", "MG", "Lalana", "Madagassisch für Strasse. Daneben sieht man das französische «Rue».", geoCountry("madagascar"), { u: 3, d: 1 }),
  sw("carrer", "AD ES", "Carrer", "Katalanisch für Strasse. In Andorra gilt nur Katalanisch, in Spanien steht das Wort in Katalonien, Valencia und auf den Balearen.", [...geoCountry("andorra"), ...wp("Catalan_language")], { also: "FR IT", u: 3 }),
  sw("lam", "BT", "Lam", "Dzongkha für Strasse, zum Beispiel «Norzin Lam» in Thimphu. Meist steht darüber die tibetische Schrift.", [...geoCountry("bhutan"), ...wp("Thimphu")], { u: 2 }),
  sw("woqod", "QA", "WOQOD", "So heissen die Tankstellen in Katar. In den Emiraten steht dort ADNOC oder ENOC.", [...geoCountry("qatar"), ...wp("Woqod")], { u: 3, d: 1 }),
  sw("adnoc", "AE", "ADNOC", "Tankstellen der staatlichen Ölfirma von Abu Dhabi, in allen Emiraten zu sehen. In Katar heissen sie WOQOD.", [...geoCountry("qatar"), ...wp("ADNOC_Distribution")], { u: 3, d: 1 }),
  sw("goil", "GH", "GOIL", "Ghanas eigene Tankstellen. Sie trennen das Land von Nigeria.", [...geoCountry("ghana"), "https://goil.com.gh/?p=50"], { u: 3, d: 1, memo: "G wie Ghana." }),
  sw("makpetrol", "MK", "Макпетрол", "Tankstellen in Nordmazedonien, oft auch lateinisch als «Makpetrol» angeschrieben.", [...geoCountry("north-macedonia"), "https://www.makpetrol.com.mk/?p=244644"], { u: 2, d: 1, memo: "Mak steht für Makedonija." }),
  sw("jovena", "MG", "Jovena", "Tankstellen in Madagaskar. Häufig ist auch «Galana».", geoCountry("madagascar"), { u: 2 }),
];

/* ================= Kilometersteine und weitere Schilder ================= */
const MILES = "https://www.geometas.com/metas/categories/milestones/", PAINT = "https://www.orissapost.com/why-do-roads-in-india-have-colored-milestones";
const stones: VisualClue[] = [
  c("milestone", "ro", "RO", "Runder Kopf und Fuss in Rot", "Grosser weisser Stein, oben und unten rot bemalt. Oben steht die Strassennummer. Manche sind blau statt rot. In Rumänien stehen sie sehr häufig.",
    { svg: drawStoneKind("red-foot"), also: "KH VN LA MG FR BG", memo: "Rot oben und unten: Rumänien.", d: 1, u: 3, conf: "high", src: [MILES, ...META("RO")] }),
  c("milestone", "red-top", "KH VN MG", "Weisser Stein mit rotem, rundem Kopf", "Nur der Kopf ist farbig, der Rest ist weiss. In Vietnam ist er rot oder blau. In Madagaskar steht oben die Nummer der Nationalstrasse, zum Beispiel N7. In Rumänien ist auch der Fuss farbig.",
    { svg: drawStoneKind("red"), also: "RO LA FR TN SN GH NG", d: 2, u: 3, src: [MILES, ...META("KH", "VN")] }),
  c("milestone", "in", "IN BT", "Weisser Stein mit gelbem oder grünem Kopf", "In Indien zeigt die Farbe des Kopfs die Art der Strasse: Gelb steht für die Nationalstrasse, Grün für die Strasse eines Bundesstaates. In Bhutan ist der Kopf ebenfalls gelb.",
    { svg: drawStoneKind("yellow"), also: "FR NP BD LK PK LU TN SN MG", memo: "Gelb fährt durchs ganze Land, Grün bleibt im Bundesstaat.", d: 2, u: 3, src: [PAINT, "https://commons.wikimedia.org/wiki/File:Chuzom_milestone,_Bhutan.jpg"] }),
  c("milestone", "fr", "FR", "Niedriger weisser Stein mit gelbem oder rotem Kopf", "Gelb mit dem Buchstaben D ist eine Strasse des Departements, Rot mit N eine Nationalstrasse. Der Stein ist niedrig und oben rund.",
    { svg: drawStoneKind("french"), also: "IN BT LU BE AD TN SN MG KH VN LA RO", d: 2, u: 3, src: [...META("FR"), "https://fr.wikipedia.org/wiki/Borne_kilom%C3%A9trique"] }),
  c("milestone", "th", "TH", "Weisser, eckiger Stein mit Schrift auf mehreren Seiten", "Die Zahlen stehen vorne und auf den beiden Seiten. Vorne sitzt oft der Garuda, ein Vogelwesen, über der Strassennummer. In Kambodscha ist der Stein flach und hat einen roten Kopf.",
    { svg: drawStoneKind("thai"), also: "LA KH ID", d: 2, u: 3, src: [MILES, "https://commons.wikimedia.org/wiki/File:%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%81%E0%B8%B4%E0%B9%82%E0%B8%A5%E0%B9%80%E0%B8%A1%E0%B8%95%E0%B8%A3.jpg"] }),
  c("milestone", "my", "MY", "Weisser Stein mit blauen Feldern", "Der Kopf ist schräg. Auf blauen Feldern stehen Orte und Kilometer, darüber die Strassennummer in einem gelben Sechseck.",
    { svg: drawStoneKind("malay"), also: "SG", memo: "Blaue Felder, gelbes Sechseck: Malaysia.", d: 1, u: 3, conf: "high", src: [...META("MY"), "https://commons.wikimedia.org/wiki/File:Jalan_Broga_B34_kilometric_point.jpg"] }),
  c("milestone", "pt", "PT", "Weisser Stein mit schwarzen Linien", "Runder Kopf, schwarze Schrift und oft schwarze Linien zwischen Strassennummer und Kilometer. Einen farbigen Kopf wie in Frankreich gibt es nicht.",
    { svg: drawStoneKind("portugal"), also: "CO ES AD FR MX PE", d: 2, u: 3, src: [...META("PT"), "https://commons.wikimedia.org/wiki/File:Marco_EN114.jpg"] }),
  c("milestone", "id", "ID", "Kantiger Stein, meist gelb, mit der Kante zur Strasse", "Der Stein steht schräg zur Strasse, so sieht man zwei Seiten zugleich. Nahe der Spitze ist eine Ecke für den Kilometer ausgeschnitten.",
    { svg: drawStoneKind("indonesia"), also: "MY", memo: "Er dreht dir die Ecke zu: Indonesien.", d: 2, u: 3, src: [...META("ID"), "https://commons.wikimedia.org/wiki/File:Kilometer_stone_of_Bali_200507.jpg"] }),
  c("milestone", "pe", "PE", "Betonpfosten in Schwarz und Weiss", "Die Kilometerpfosten sind aus Beton und schwarz-weiss gestrichen. In Kolumbien gibt es hohe grüne.",
    { svg: drawStoneKind("peru"), also: "BO EC CL PT CO AR", d: 2, u: 3, src: META("PE") }),
  c("milestone", "co", "CO", "Hoch und grün, oben steht «PR»", "Die grüne Tafel ist hoch und schmal, zuoberst steht «PR» für Punto de Referencia. Daneben gibt es in Kolumbien noch eine zweite, herkömmliche Art.",
    { svg: drawStoneKind("colombia"), also: "EC PA", memo: "PR auf Grün: Kolumbien.", d: 1, u: 3, conf: "high", src: [MILES, ...META("CO"), ...geoCountry("colombia")] }),
  c("milestone", "hu", "HU", "Grüne Kilometerzeichen", "An den meisten Strassen in Ungarn sind die Kilometerzeichen grün. Die Zeichnung ist vereinfacht, wichtig ist die Farbe.",
    { svg: drawStoneKind("hungary"), also: "AT SK SI HR RS RO CZ PL IT", d: 2, u: 3, src: [MILES, ...META("HU")] }),
  c("milestone", "baltic", "LT LV EE", "Blaue Kilometerzeichen im Baltikum", "Alle drei baltischen Länder haben das gleiche blaue Kilometerzeichen mit weisser Zahl. Die Zeichnung ist vereinfacht, wichtig ist die Farbe.",
    { svg: drawStoneKind("baltic"), also: "FI SE NO RU BY UA PL KZ GE TR BG RS GR DE", d: 3, u: 2, src: META("LT") }),
  c("milestone", "mx", "MX", "Weisse Tafel mit schwarzer Schrift und schwarzem Rand", "Kilometertafeln in Mexiko sind weiss, Schrift und Rand sind schwarz. In den USA sind sie grün.",
    { svg: drawStoneKind("mexico"), also: "GT PE EC BO CL AR PT ES DO", d: 2, u: 3, src: META("MX") }),
  c("milestone", "lk", "LK", "Hoher weisser Stein, Strassennummer gelb in einem vertieften Feld", "Der Betonstein ist hoch und weiss, der Fuss oft dunkel. Oben steht der Kilometer, darunter liegt ein vertieftes dunkles Feld mit der Strassennummer in Gelb. In Indien ist dagegen der Kopf farbig.",
    { svg: drawStoneKind("ceylon"), also: "IN BT BD", d: 2, u: 3, src: [...META("LK"), "https://commons.wikimedia.org/wiki/File:Marker_on_Highway_B147_in_Sri_Lanka.JPG"] }),
  c("milestone", "co-white", "CO", "Weisser, eckiger Stein mit schwarzen Linien", "Die zweite Art in Kolumbien neben den hohen grünen Tafeln: ein weisser Stein mit Kilometer und Strassennummer in Schwarz, dazwischen eine schwarze Linie. In Portugal ist der Kopf rund.",
    { svg: drawStoneKind("colombia-stone"), also: "PT ES PE MX BO EC GT PA", d: 3, u: 2, src: [MILES, ...META("CO"), "https://commons.wikimedia.org/wiki/File:FOTO_55_CN_02.JPG"] }),
  c("sign", "ca-check", "CA", "Schwarz-gelbes Schachbrett am Ende der Strasse", "Wo eine Strasse in eine andere mündet, steht gegenüber eine schwarz-gelb karierte Tafel. In Québec fehlt sie.",
    { svg: drawStoneKind("check"), memo: "Schachbrett am Strassenende: Kanada.", d: 2, u: 3, src: [...GEOM("canada"), ...META("CA")] }),
  c("sign", "pe-block", "PE", "Schilderpfosten in einem Betonklotz", "Der Metallpfosten steckt unten in einem sichtbaren Klotz aus Beton.",
    { svg: drawStoneKind("block"), also: "BO EC CL CO AR MX TN", d: 3, u: 2, src: [...GEOM("peru"), ...META("PE")] }),
  c("sign", "ro-town", "RO", "Gelbes Ortsschild mit Häusern und Tempolimit", "Am Ortseingang steht eine gelbe Tafel. Sie zeigt eine Reihe von Häusern und oft gleich das Tempolimit, unten steht der Ort.",
    { svg: drawStoneKind("town"), memo: "Ort, Häuser und Tempo auf einer Tafel: Rumänien.", d: 2, u: 3, src: [...GEOM("romania"), ...META("RO")] }),
  c("pole", "my-sticker", "MY", "Schwarz-weisse Kleber am Strommast", "Um den Mast läuft in Augenhöhe ein Band aus schwarzen und weissen Streifen.",
    { svg: drawStoneKind("sticker"), also: "SG ID TH PH LK IN", d: 2, u: 3, src: [...GEOM("malaysia"), ...META("MY"), GMP] }),
  c("pole", "th-lamp", "TH", "Strassenlampe mit gestreiftem Fuss", "Der untere Teil der Lampe ist rot-schwarz oder schwarz-weiss gestreift.",
    { svg: drawStoneKind("lamp"), also: "LA KH VN MY ID PH IN LK BD", d: 3, u: 2, src: [...GEOM("thailand"), ...META("TH")] }),
];
export const VISUAL: VisualClue[] = [...bollards, ...plates, ...chevrons, ...crossing, ...warning, ...stops, ...lines, ...moreLines, ...posts, ...morePosts, ...poles, ...euroPoles, ...taxis, ...cars, ...scripts, ...words, ...thin, ...stones];
