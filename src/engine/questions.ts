import { COMPLETE_CATEGORIES, type Clue, type Country } from "../../content/types";

/** Die Antwort ist immer ein Land: aus einer Liste oder auf der Karte. */
export type QuestionType = "image-to-country" | "map";
export type Level = 1 | 2 | 3 | 4;
/** Was die Fragenauswahl über ein Merkmal wissen muss (ohne Erklärtexte). */
export type ClueRef = Omit<Clue, "explanation" | "mnemonic" | "sources">;
export type Random = () => number;

export type Question = {
  type: QuestionType;
  clueId: string;
  country: string;
  level: Level;
  /** Ländercodes. Leer, wenn die ganze Karte zur Wahl steht. */
  options: string[];
  answer: string;
  /** 0 bis 1: welches Foto gezeigt wird. Bei Wiederholungen kommt so ein anderes Bild. */
  shot: number;
};

/** So viele Länder stehen auf Stufe 3 auf der Karte zur Wahl. Auf Stufe 4 sind es alle. */
const MAP_CHOICES = 12;
const OPTION_COUNT: Record<Level, number> = { 1: 3, 2: 4, 3: 5, 4: 6 };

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
  return COMPLETE_CATEGORIES.includes(clue.category) || !!knownIn.get(clue.category)?.has(country);
}

export const photosFrom = (clue: Pick<Clue, "media">, country?: string) => clue.media.filter((m) => m.kind === "photo" && (!country || m.country === country));

const cache = new WeakMap<ClueRef[], Map<string, Set<string>>>();
/** Kategorie → Länder, für die mindestens ein Merkmal dieser Kategorie erfasst ist. */
export function categoryIndex(clues: ClueRef[]): Map<string, Set<string>> {
  let m = cache.get(clues);
  if (!m) {
    m = new Map();
    for (const c of clues) { const s = m.get(c.category) ?? new Set<string>(); c.countries.forEach((x) => s.add(x)); m.set(c.category, s); }
    cache.set(clues, m);
  }
  return m;
}

type BuildInput = { type: QuestionType; clue: ClueRef; country: string; level: Level; countries: Country[]; clues: ClueRef[]; confusedWith?: string[]; /** Land, das als Antwort zur Wahl stehen soll, sofern es sicher falsch ist. */ include?: string; /** Nur diese Länder als falsche Antworten, wenn genug davon sicher falsch sind. */ only?: string[]; shot?: number; random: Random };

export function buildQuestion(q: BuildInput): Question | null {
  const base = { type: q.type, clueId: q.clue.id, country: q.country, level: q.level, shot: q.shot ?? q.random() };
  if (q.type === "map" && q.level === 4) return { ...base, options: [], answer: q.country };
  const wanted = (q.type === "map" ? MAP_CHOICES : OPTION_COUNT[q.level]) - 1;
  const home = q.countries.find((c) => c.code === q.country);
  if (!home) return null;

  const known = categoryIndex(q.clues);
  const safe = shuffle(q.countries.filter((c) => isSafeDistractor(q.clue, c.code, known)), q.random);
  const closeness = (c: Country) => (home.similar.includes(c.code) ? 5 : 0) + (q.confusedWith?.includes(c.code) ? 4 : 0) + (home.neighbours.includes(c.code) ? 2 : 0) + (c.continent === home.continent ? 1 : 0);
  /** Stufe 2: ähnliche und verwechselte Länder zuerst, dann der gleiche Kontinent, sonst zufällig. */
  const step = (c: Country) => (closeness(c) >= 4 ? 2 : Math.min(1, closeness(c)));
  const main = (c: Country) => (c.coverage === "full" ? 0 : 1);
  const ranked = safe.sort((a, b) =>
    q.level === 1 ? main(a) - main(b) || Math.min(1, closeness(a)) - Math.min(1, closeness(b))
      : q.level === 2 ? step(b) - step(a) || main(a) - main(b)
        : closeness(b) - closeness(a) || main(a) - main(b));
  const rivals = ranked.filter((c) => q.only?.includes(c.code));
  const from = rivals.length >= 2 ? rivals : ranked;
  const wrong = [...from.filter((c) => c.code === q.include), ...from.filter((c) => c.code !== q.include)].slice(0, wanted).map((c) => c.code);
  if (wrong.length < 2) return null;
  return { ...base, options: shuffle([q.country, ...wrong], q.random), answer: q.country };
}

export function pickType(level: Level, allowMap: boolean, random: Random): QuestionType {
  return allowMap && (level === 4 || (level === 3 && random() < 0.35)) ? "map" : "image-to-country";
}

/** Bei Kartenfragen zählt jedes Land, in dem das Merkmal vorkommt. */
export function isCorrect(q: Question, given: string, clue: ClueRef): boolean {
  return q.type === "map" ? appliesTo(clue, given) : given === q.answer;
}
