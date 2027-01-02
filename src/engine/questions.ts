import { closeness } from "./similar";
import { COMPLETE_CATEGORIES, EXTRA_CATEGORIES, type Category, type Clue, type Country } from "../../content/types";
import { ABSENT, DETAILS, LOOKED_UP } from "../../content/known";

export type Level = 1 | 2 | 3 | 4;
/** Was die Fragenauswahl über ein Merkmal wissen muss (ohne Erklärtexte). */
export type ClueRef = Omit<Clue, "explanation" | "mnemonic" | "sources">;
export type Random = () => number;

/** Die Antwort ist immer ein Land auf der Karte, nie ein Name aus einer Liste. */
export type Question = {
  clueId: string;
  country: string;
  level: Level;
  /** Ländercodes. Leer, wenn die ganze Karte zur Wahl steht. */
  options: string[];
  answer: string;
  /** 0 bis 1: welches Foto gezeigt wird. Bei Wiederholungen kommt so ein anderes Bild. */
  shot: number;
};

/** So viele Länder stehen auf der Karte zur Wahl. Auf Stufe 4 sind es alle im gewählten Gebiet. */
export const MAP_CHOICES: Record<Level, number> = { 1: 4, 2: 8, 3: 16, 4: 999 };

export const shuffle = <T,>(items: T[], random: Random): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const appliesTo = (clue: Pick<Clue, "countries" | "alsoIn">, country: string) => clue.countries.includes(country) || clue.alsoIn.includes(country);

/**
 * Ein Land darf nur dann falsche Antwort sein, wenn sicher ist, dass das Merkmal dort nicht zutrifft:
 * Es steht weder in countries noch in alsoIn, und wir kennen das Aussehen dieser Kategorie in diesem Land.
 */
export function isSafeDistractor(clue: ClueRef, country: string, knownIn: Map<string, Set<string>>): boolean {
  if (appliesTo(clue, country)) return false;
  return COMPLETE_CATEGORIES.includes(clue.category) || !!ABSENT[clue.id]?.includes(country) || !!knownIn.get(DETAILS.includes(clue.id) ? `own:${clue.category}` : clue.category)?.has(country);
}

/** Lohnt sich das Merkmal in diesem Kontinent? Kommt es fast überall dort vor, gibt es nichts zu unterscheiden. In Ozeanien sind es nur zwei Länder, da genügt eines ohne das Merkmal. */
export const tellsApart = (clue: ClueRef, area: string[]): boolean => area.filter((c) => !appliesTo(clue, c)).length >= Math.min(2, area.length - 1);

export const photosFrom = (clue: Pick<Clue, "media">, country?: string) => clue.media.filter((m) => m.kind === "photo" && (!country || m.country === country));

const cache = new WeakMap<ClueRef[], Map<string, Set<string>>>();
/** Kategorie → Länder, deren Aussehen wir dort kennen: mit eigenem Merkmal oder nachgeschlagen (content/known.ts). Unter «own:Kategorie» nur die mit eigenem Merkmal. */
export function categoryIndex(clues: ClueRef[]): Map<string, Set<string>> {
  let m = cache.get(clues);
  if (!m) {
    m = new Map();
    for (const c of clues) { const s = m.get(c.category) ?? new Set<string>(); c.countries.forEach((x) => s.add(x)); m.set(c.category, s); }
    for (const [category, own] of [...m]) { m.set(`own:${category}`, own); m.set(category, new Set([...own, ...(LOOKED_UP[category as Category] ?? [])])); }
    cache.set(clues, m);
  }
  return m;
}

/** Die Internet-Endung fragt eine normale Runde nur ab, wenn es zum Land sonst fast nichts gibt. Einzeln wählen kann man sie immer. */
export function inLessons(clue: ClueRef, country: string, clues: ClueRef[]): boolean {
  if (!EXTRA_CATEGORIES.includes(clue.category)) return true;
  let n = 0;
  for (const c of clues) if (!EXTRA_CATEGORIES.includes(c.category) && c.countries.includes(country)) n++;
  return n < 3;
}

type BuildInput = { clue: ClueRef; country: string; level: Level; countries: Country[]; clues: ClueRef[]; confusedWith?: string[]; /** Land, das als Antwort zur Wahl stehen soll, sofern es sicher falsch ist. */ include?: string; /** Gewählter Kontinent: Nur diese Länder stehen zur Wahl. */ only?: string[]; shot?: number; random: Random };

export function buildQuestion(q: BuildInput): Question | null {
  const base = { clueId: q.clue.id, country: q.country, level: q.level, shot: q.shot ?? q.random() };
  if (q.level === 4 && !q.only) return { ...base, options: [], answer: q.country };
  const wanted = MAP_CHOICES[q.level] - 1;
  const home = q.countries.find((c) => c.code === q.country);
  if (!home) return null;

  const known = categoryIndex(q.clues);
  const safe = shuffle(q.countries.filter((c) => isSafeDistractor(q.clue, c.code, known)), q.random);
  // Auf jeder Stufe stehen die ähnlichsten Länder zur Wahl. Die Stufe bestimmt, wie viele Länder es sind.
  const near = new Map(safe.map((c) => [c.code, closeness(home, c, q.clues) + (q.confusedWith?.includes(c.code) ? 7 : 0) + (c.coverage === "full" ? 1 : 0)]));
  const ranked = safe.sort((a, b) => near.get(b.code)! - near.get(a.code)!);
  // Ist ein Kontinent gewählt, stehen nur Länder von dort zur Wahl, nie eines von anderswo.
  const from = q.only ? ranked.filter((c) => q.only!.includes(c.code)) : ranked;
  const wrong = [...from.filter((c) => c.code === q.include), ...from.filter((c) => c.code !== q.include)].slice(0, wanted).map((c) => c.code);
  // Zu wenige sicher falsche Länder im Kontinent: Dann steht der ganze Kontinent zur Wahl, wie sonst die ganze Karte. Jedes Land mit dem Merkmal zählt.
  if (q.only && wrong.length < 2) return tellsApart(q.clue, q.only) ? { ...base, options: shuffle([...q.only], q.random), answer: q.country } : null;
  if (wrong.length < 2) return null;
  // Auf «Schwer» wäre eine Handvoll Länder zu leicht: Dann steht die ganze Karte zur Wahl. In einem kleinen Kontinent sind es alle dort.
  if (q.level === 3 && !q.only && wrong.length < MAP_CHOICES[2]) return null;
  return { ...base, options: shuffle([q.country, ...wrong], q.random), answer: q.country };
}

/** Es zählt jedes Land, in dem das Merkmal vorkommt. */
export function isCorrect(given: string, clue: ClueRef): boolean {
  return appliesTo(clue, given);
}
