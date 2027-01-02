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
