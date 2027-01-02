import { FOUND_IN } from "../../content/known";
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
/** So viele der ähnlichsten Länder müssen trotz eines Hinweises zur Wahl stehen können, sonst kommt der Hinweis nicht. */
export const KEEP = 2 / 3;

/**
 * Kommen in der Profi-Runde nicht vor. tld: steht kaum je auf der Strasse.
 * scene: Ein einzelnes Landschaftsfoto schliesst kein Land sicher aus. Vale, 2.1.2027: Bei Kanada hiess es «MAXIMUM», auf dem Foto war nur eine Waldstrasse, und die USA fielen trotzdem weg.
 */
const NOT_ASKED = new Set<Category>(["tld", "scene"]);

type Data = { countries: Country[]; clues: ClueRef[] };

/** Kommt das Merkmal dort vor, häufig oder selten? Bloss ähnliche Stücke zählen beim Eingrenzen nicht. */
export function isFound(clue: ClueRef, country: string): boolean {
  if (clue.countries.includes(country)) return true;
  const list = FOUND_IN[clue.category];
  return list ? (list[clue.id.split(":")[1]] ?? "").split(" ").includes(country) : clue.alsoIn.includes(country);
}

/** Fällt das Land mit diesem Merkmal weg? */
export const isOut = (clue: ClueRef, country: string, known: Map<string, Set<string>>) => !isFound(clue, country) && (appliesTo(clue, country) || isSafeDistractor(clue, country, known));

/** Weder sicher vorhanden noch sicher ausgeschlossen. */
export const isUnsure = (clue: ClueRef, country: string, known: Map<string, Set<string>>) => !isFound(clue, country) && !isOut(clue, country, known);

/** Ein Merkmal je Kategorie. Mit Foto aus diesem Land und nützlich zuerst. */
function onePerCategory(own: ClueRef[], country: string, random: Random): ClueRef[] {
  const best = new Map<Category, { c: ClueRef; w: number }>();
  for (const c of own) {
    const w = (photosFrom(c, country).length ? 4 : 0) + c.usefulness + random();
    if (w > (best.get(c.category)?.w ?? -1)) best.set(c.category, { c, w });
  }
  return [...best.values()].map((x) => x.c);
}

/**
 * Stellt einen Fall zusammen. Reihenfolge wie bei den Profis: Schrift, dann Poller, Masten und Linien, dann Kennzeichen und Schilder.
 * Was das Land auf einen Schlag verrät, kommt erst am Schluss. Sonst gäbe es nichts einzugrenzen.
 * Zur Wahl stehen nur Länder, die mindestens eines der Merkmale sicher ausschliesst. So gibt es am Ende genau eine Lösung.
 */
export function buildCase(code: string, area: string[], level: 0 | Level, data: Data, random: Random): ProCase | null {
  const home = data.countries.find((c) => c.code === code), inside = new Set(area), known = categoryIndex(data.clues);
  if (!home) return null;
  const others = data.countries.filter((c) => c.code !== code && inside.has(c.code));
  const rules = (clue: ClueRef, list: Country[]) => list.filter((c) => isOut(clue, c.code, known)).map((c) => c.code);
  const own = data.clues.filter((c) => c.countries.includes(code) && !NOT_ASKED.has(c.category) && c.confidence !== "unverified" && rules(c, others).length > 0);
  const near = new Map(others.map((c) => [c.code, closeness(home, c, data.clues) + (c.coverage === "full" ? 1 : 0) + random()]));
  const ranked = [...others].sort((a, b) => near.get(b.code)! - near.get(a.code)!), wanted = PRO_CHOICES[level] - 1, top = ranked.slice(0, wanted);
  // Ist bei einem Land nicht sicher, ob ein Merkmal dort vorkommt, steht es nicht zur Wahl. Kostet ein Hinweis zu viele ähnliche Länder, fällt der Hinweis weg.
  const unsure = (clue: ClueRef) => new Set(others.filter((c) => isUnsure(clue, c.code, known)).map((c) => c.code));
  const chosen: ClueRef[] = [], out = new Set<string>();
  for (const { clue, gone } of onePerCategory(own, code, random).map((clue) => ({ clue, gone: unsure(clue) })).sort((a, b) => a.gone.size - b.gone.size)) {
    if (top.filter((c) => !out.has(c.code) && !gone.has(c.code)).length < KEEP * top.length) continue;
    chosen.push(clue); gone.forEach((c) => out.add(c));
  }
  const options = ranked.filter((c) => !out.has(c.code) && chosen.some((clue) => isOut(clue, c.code, known))).slice(0, wanted);
  if (options.length + 1 < LEAST_OPTIONS) return null;

  const solves = (c: ClueRef) => rules(c, options).length === options.length;
  const order = shuffle(chosen.filter((c) => rules(c, options).length), random).sort((a, b) => Number(solves(a)) - Number(solves(b)) || proStep(a) - proStep(b));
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
