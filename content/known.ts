import type { Category } from "./types";

/**
 * Länder ohne eigenes Merkmal in einer Kategorie, deren Aussehen trotzdem nachgeschlagen ist (2.1.2027).
 * Was dort vorkommt, steht im alsoIn der einzelnen Merkmale. Alle anderen Merkmale der Kategorie gelten dort als ausgeschlossen.
 * Fehlt ein Land hier, ist es unbekannt: Dann steht es bei einem solchen Merkmal nie zur Wahl.
 * Quellen: geomastr.com/bollards/, geomastr.com/utility-poles/, geomastr.com/road-lines/ und die Länderseiten dort.
 */
const list = (s: string) => s.split(" ");
export const LOOKED_UP: Partial<Record<Category, string[]>> = {
  // Keine Poller zum Lernen: XK JO LB OM MG NA NG ST DO PA PY. Die übrigen haben seltene oder uneinheitliche.
  bollard: list("XK JO LB OM MG NA NG ST DO PA PY MT MC RU UA IN MY AE BW SZ GH KE LS RW TN CR GT US AR BO BR CO"),
  pole: list("AT BA DK XK LI MC ME NL RS SI CH KH GE KZ KG MN PH SG AE BW GH LS SN UG PA PE"),
  // Selbst nachgesehen: 380 Kästchen pro Land bei Mapillary, mindestens zwei Tafeln gefunden und die Farben auf den Fotos gelesen.
  chevron: list("BA CY XK LI MT MC NL BD ID JP LA LB OM PK LK AE DO ZA PA PY GH"),
  "road-line": list("AL AD AT BE BA BG HR CY CZ EE DE HU IT XK LV LT LU MC ME MK PT RO SM RS SK SI ES BT MN NP PH QA TR MG"),
};

/** Feinheiten, zu denen die Übersichten nichts sagen: Hier zählt nur, was bei den Ländern selbst erfasst ist. */
export const DETAILS = ["se-dash", "is-dash", "narrow-dash", "sn-dash", "fr-wide", "fr-offset", "dk-squares", "se-bars", "gb-studs", "ua-bare", "vn-bare", "nl-red", "ch-yellow", "zebra-yw", "kerb-bw", "kerb-yb"].map((x) => `road-line:${x}`);

/** Einzelne Merkmale, die es in diesen Ländern sicher nicht gibt, obwohl über die ganze Kategorie dort wenig bekannt ist. Die Schilder tragen dort spanische Wörter, die Fussgängerstreifen sind dort weiss. */
export const ABSENT: Record<string, string[]> = {
  "sign:speed-us": list("GT DO CR"), "sign:interstate": list("GT DO CR"), "sign:speed-ca": list("GT DO CR"), "road-line:ch-yellow": list("DE AT FR IT LU BE NL SI HR"),
};

/**
 * Wo ein Merkmal ausser in seinen eigenen Ländern auch noch vorkommt, häufig oder selten. Nur für die Profi-Runde.
 * Vale, 2.1.2027: Bei einem Poller blieben 20 Länder. «ähnlichen sollte wegfallen, selten ist ok».
 * alsoIn ist absichtlich breit und enthält auch Länder mit bloss ähnlichen Stücken, damit im Quiz nie eine Antwort zu Unrecht falsch ist.
 * In diesen Kategorien heisst ein fehlender Eintrag: kommt sonst nirgends vor. In allen anderen gilt alsoIn.
 */
export const FOUND_IN: Partial<Record<Category, Record<string, string>>> = {
  bollard: {
    de: "RU UA BA AR", at: "RS RU", it: "MT", fr: "MC", pl: "UA TN BO MC", hu: "GR", "red-front": "BG MK UA MT", nz: "TN", th: "IN MY", bd: "IN GH RW KG AE", np: "IN", vn: "LA", ec: "TN KE", lk: "AR",
    il: "PS", kz: "RU", ca: "GT", za: "KE", bt: "IN", "kg-stripe": "RU KZ", sg: "GH BR PH MY IN",
  },
  pole: {
    octagon: "GT EC", "stripes-tw": "JP", "stripes-kr": "JP", us: "MX GT CR PA DO CO EC PH JP TW KR", ng: "KH SN", jp: "TW KR", qa: "AE OM", in: "NP BD PK LK", uy: "AR BR PY", ar: "UY",
    za: "BW LS SZ", sz: "ZA LS", es: "AD", al: "RS ME", lt: "LV UA RU", lv: "EE GE", de: "AT", "ru-foot": "UA KZ MN", se: "FI", is: "NO SE FI", ua: "KG KZ GE", ke: "UG", np: "IN", om: "AE", bo: "PY LS", tn: "LB RS TR", cr: "PA",
  },
  milestone: { "red-top": "LA", in: "NP", th: "LA", pe: "BO" },
  plate: { "two-blue": "AL", uk: "CY", black: "ID", red: "BT", "blue-top": "UY PY" },
  chevron: {
    // Schwarz-weisse Tafeln mit mehreren Pfeilen lassen sich auf beide Arten lesen.
    "white-black": "LI SM AU RS ME CY", "black-white": "SI MK LI CH GB AL IT GR", "red-white": "BW SZ LS NA AE XK BA MC GE", "white-red": "KZ KG MN GE", "yellow-black": "OM",
    "black-yellow": "ZA GH PE BO LA VN PH JP LK OM AE BD NP BT", "red-yellow": "BA MK", "white-blue": "SN AD",
  },
};
