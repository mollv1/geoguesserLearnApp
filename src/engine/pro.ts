import type { Category, Country } from "../../content/types";
import { closeness } from "./similar";
import { appliesTo, categoryIndex, isSafeDistractor, photosFrom, shuffle, type ClueRef, type Level, type Random } from "./questions";
import { proStep } from "./session";

/** Ein Fall: ein unbekanntes Land, dessen Merkmale nacheinander aufgedeckt werden. */
export type ProCase = {
  country: string;
  /** In dieser Folge werden sie gezeigt. shot: welches Foto. out: Länder, die dieses Merkmal neu ausschliesst. */
  clues: { id: string; shot: number; out: string[] }[];
  /** Alle Länder, die am Anfang möglich sind, samt dem gesuchten. */
  options: string[];
};

export const PRO_ROUND = 5;
/** So viele Länder kommen am Anfang in Frage. Auf «Profi» alle im gewählten Gebiet. */
export const PRO_CHOICES: Record<0 | Level, number> = { 0: 12, 1: 8, 2: 12, 3: 24, 4: 999 };
/** Fälle mit weniger als 3 Merkmalen kommen nur, wenn ein Land nichts Besseres hergibt. */
const GOOD_CLUES = 3, LEAST_CLUES = 2, MOST_CLUES = 6;
/** Mit weniger Ländern gibt es nichts einzugrenzen. */
export const LEAST_OPTIONS = 4;
/** Wissen wir bei mehr Ländern nicht, ob das Merkmal dort vorkommt, sagt die Zahl der übrigen Länder nichts aus. Dann kommt der Hinweis nicht. */
export const MOST_UNKNOWN = 1 / 3;

type Data = { countries: Country[]; clues: ClueRef[] };

/** Weder sicher vorhanden noch sicher ausgeschlossen: Das Land bleibt vorsichtshalber übrig. */
const isUnsure = (clue: ClueRef, country: string, known: Map<string, Set<string>>) => !appliesTo(clue, country) && !isSafeDistractor(clue, country, known);

/** Länder, die nach so vielen Merkmalen nur übrig sind, weil wir zu einem der Merkmale dort nichts Sicheres wissen. */
export function unsureLeft(c: ProCase, shown: number, clues: ClueRef[]): Set<string> {
  const known = categoryIndex(clues), seen = c.clues.slice(0, shown).map((x) => clues.find((k) => k.id === x.id)!);
  return new Set(stillPossible(c, shown).filter((x) => seen.some((clue) => isUnsure(clue, x, known))));
}

/** Ein Merkmal je Kategorie. Mit Foto aus diesem Land und nützlich zuerst. */
function onePerCategory(own: ClueRef[], country: string, random: Random): ClueRef[] {
  const best = new Map<Category, { c: ClueRef; w: number }>();
  for (const c of own) {
    const w = (photosFrom(c, country).length ? 2 : 0) + c.usefulness + random();
    if (w > (best.get(c.category)?.w ?? -1)) best.set(c.category, { c, w });
  }
  return [...best.values()].map((x) => x.c);
}

/**
 * Stellt einen Fall zusammen. Reihenfolge wie bei den Profis: Schrift, dann Poller, Masten und Linien, dann das Strassenbild.
 * Was das Land auf einen Schlag verrät, kommt erst am Schluss. Sonst gäbe es nichts einzugrenzen.
 * Zur Wahl stehen nur Länder, die mindestens eines der Merkmale sicher ausschliesst. So gibt es am Ende genau eine Lösung.
 */
export function buildCase(code: string, area: string[], level: 0 | Level, data: Data, random: Random): ProCase | null {
  const home = data.countries.find((c) => c.code === code), inside = new Set(area), known = categoryIndex(data.clues);
  if (!home) return null;
  const others = data.countries.filter((c) => c.code !== code && inside.has(c.code));
  const rules = (clue: ClueRef, list: Country[]) => list.filter((c) => isSafeDistractor(clue, c.code, known)).map((c) => c.code);
  const own = data.clues.filter((c) => c.countries.includes(code) && c.category !== "tld" && c.confidence !== "unverified" && rules(c, others).length > 0);
  const chosen = onePerCategory(own, code, random);
  const unsure = (clue: ClueRef, c: string) => isUnsure(clue, c, known);
  // Länder, zu denen wir bei diesen Merkmalen wenig wissen, kommen seltener: Sie blieben immer übrig, obwohl sie vielleicht gar nicht passen.
  const near = new Map(others.map((c) => [c.code, closeness(home, c, data.clues) + (c.coverage === "full" ? 1 : 0) + random() - 2 * chosen.filter((clue) => unsure(clue, c.code)).length / chosen.length]));
  const options = others.filter((c) => chosen.some((clue) => isSafeDistractor(clue, c.code, known)))
    .sort((a, b) => near.get(b.code)! - near.get(a.code)!).slice(0, PRO_CHOICES[level] - 1);
  if (options.length + 1 < LEAST_OPTIONS) return null;

  const solves = (c: ClueRef) => rules(c, options).length === options.length;
  const order = shuffle(chosen.filter((c) => rules(c, options).length && options.filter((o) => unsure(c, o.code)).length <= MOST_UNKNOWN * options.length), random).sort((a, b) => Number(solves(a)) - Number(solves(b)) || proStep(a) - proStep(b));
  let left = options.map((c) => c.code);
  const clues: ProCase["clues"] = [];
  for (const c of order) {
    const gone = new Set(rules(c, options)), out = left.filter((x) => gone.has(x));
    // Was nichts Neues ausschliesst, hilft beim Eingrenzen nicht.
    if (!out.length) continue;
    clues.push({ id: c.id, shot: random(), out });
    left = left.filter((x) => !gone.has(x));
  }
  if (left.length || clues.length < LEAST_CLUES || clues.length > MOST_CLUES) return null;
  return { country: code, clues, options: shuffle([code, ...options.map((c) => c.code)], random) };
}

/** Eine Runde mit verschiedenen Ländern. Leer, wenn es im Gebiet zu wenig zu unterscheiden gibt. */
export function planPro(area: string[], level: 0 | Level, data: Data, random: Random, size = PRO_ROUND): ProCase[] {
  const out: ProCase[] = [];
  for (const code of shuffle(area, random)) {
    if (out.length >= size) break;
    let best: ProCase | null = null;
    for (let i = 0; i < 8 && (best?.clues.length ?? 0) < GOOD_CLUES; i++) { const c = buildCase(code, area, level, data, random); if (c && c.clues.length > (best?.clues.length ?? 0)) best = c; }
    if (best) out.push(best);
  }
  return out;
}

/** Was nach so vielen aufgedeckten Merkmalen noch möglich ist. */
export const stillPossible = (c: ProCase, shown: number): string[] => { const gone = new Set(c.clues.slice(0, shown).flatMap((x) => x.out)); return c.options.filter((x) => !gone.has(x)); };

/** Je weniger Merkmale du brauchst, desto mehr Punkte: 100 nach dem ersten, dann 20 weniger, mindestens 20. */
export const proPoints = (ok: boolean, shown: number): number => (ok ? Math.max(20, 120 - 20 * shown) : 0);

export const proKey = (area: string, level: 0 | Level) => `pro:${area}:${level}`;
