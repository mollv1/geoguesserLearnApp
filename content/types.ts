/** Datenmodell der Inhalte. Ausgangspunkt: Kapitel 7 im Master-Prompt. */
export type Category =
  | "scene" | "sign" | "milestone" | "bollard" | "plate" | "chevron" | "crossing-sign" | "warning-sign" | "stop-sign"
  | "road-line" | "pole" | "car" | "taxi" | "script" | "street-word"
  | "tld";

export type Confidence = "high" | "medium" | "unverified";

export type Media = {
  src: string;
  /** Nur Zeichnungen: dasselbe Bild mit markiertem Merkmal. Erst nach der Antwort zeigen. */
  marked?: string;
  kind: "svg" | "photo";
  author: string;
  license: string;
  source: string;
  /** Nur Fotos: Aufnahmeland. Ein Foto wird nur für dieses Land gezeigt. */
  country?: string;
  licenseUrl?: string;
  /** Nur Strassenbilder: was auf genau diesem Foto zu sehen ist. Erst nach der Antwort zeigen. */
  shows?: string;
};

export type Clue = {
  id: string;
  scope: "country" | "region";
  /** Alle Länder, für die das Merkmal typisch ist. */
  countries: string[];
  /** Länder, in denen es auch oder sehr ähnlich vorkommt. Nie als falsche Antwort verwenden. */
  alsoIn: string[];
  category: Category;
  title: string;
  explanation: string;
  mnemonic?: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  usefulness: 1 | 2 | 3;
  /** Grosser Text statt Bild, z. B. «.ch» oder «ulica». */
  text?: string;
  media: Media[];
  sources: string[];
  confidence: Confidence;
  checkedAt: string;
};

export type Coverage = "full" | "partial";

export type Country = {
  code: string;
  name: string;
  continent: Continent;
  coverage: Coverage;
  /** Mittelpunkt [Länge, Breite] für Punkt-Marker und Kartenflug. */
  center: [number, number];
  neighbours: string[];
  /** Länder, die zum Verwechseln ähnlich aussehen (content/lookalikes.ts). */
  similar: string[];
  /** Etwas weiter gefasst: Länder, die auf den ersten Blick auch passen könnten. */
  related: string[];
};

export type Continent = "europe" | "asia" | "africa" | "north-america" | "south-america" | "oceania";

/**
 * Kategorien, bei denen für jedes Land bekannt ist, was gilt: Jedes Land ausserhalb von countries und alsoIn fällt weg.
 * Darum muss alsoIn hier vollständig sein, auch mit Ländern, zu denen es kein eigenes Merkmal der Kategorie gibt.
 * alsoIn nennt Länder, in denen die Schrift zum Strassenbild gehört (amtlich oder bei einer grossen Minderheit), nicht einzelne Läden oder Stadtviertel.
 */
export const COMPLETE_CATEGORIES: Category[] = ["tld", "script", "street-word", "stop-sign"];

/** Sieht man nur beim Herumfahren und selten. Profis lernen lieber Strassenmerkmale, darum fehlt die Internet-Endung in normalen Runden. */
export const EXTRA_CATEGORIES: Category[] = ["tld"];
