import type { Country } from "../../content/types";
import type { ClueRef } from "./questions";

/** Merkmale, die ein Land mit mindestens einem anderen teilt. Seltene zählen mehr als solche, die fast überall gelten. */
type Traits = Map<string, number>;
const cache = new WeakMap<ClueRef[], Map<string, Traits>>();
function traitsOf(clues: ClueRef[]): Map<string, Traits> {
  let all = cache.get(clues);
  if (!all) {
    all = new Map();
    const total = new Set(clues.flatMap((c) => c.countries)).size;
    for (const c of clues) {
      const where = new Set([...c.countries, ...c.alsoIn]);
      if (c.category === "tld" || where.size < 2) continue;
      for (const code of where) { const t = all.get(code) ?? new Map<string, number>(); t.set(c.id, Math.log(total / where.size) ** 2); all.set(code, t); }
    }
    cache.set(clues, all);
  }
  return all;
}

const sum = (t: Traits) => { let n = 0; for (const w of t.values()) n += w; return n; };
/** 0 bis 1: Anteil gemeinsamer Merkmale wie Poller, Masten, Linien, Schrift und Schilder. */
export function sharedTraits(a: string, b: string, clues: ClueRef[]): number {
  const all = traitsOf(clues), x = all.get(a), y = all.get(b);
  if (!x || !y) return 0;
  let both = 0;
  for (const [id, w] of x) if (y.has(id)) both += w;
  return both ? both / Math.sqrt(sum(x) * sum(y)) : 0;
}

const RAD = Math.PI / 180;
const km = (a: Country, b: Country) => { const [x1, y1] = a.center, [x2, y2] = b.center; return 12742 * Math.asin(Math.sqrt(Math.sin(((y2 - y1) * RAD) / 2) ** 2 + Math.cos(y1 * RAD) * Math.cos(y2 * RAD) * Math.sin(((x2 - x1) * RAD) / 2) ** 2)); };

/** Wie leicht man zwei Länder verwechselt. Zuerst die bekannten Doppelgänger, dann gemeinsame Merkmale und Nähe. */
export const closeness = (home: Country, c: Country, clues: ClueRef[]): number =>
  (home.similar.includes(c.code) ? 8 : 0) + (home.related.includes(c.code) ? 4 : 0) + (home.neighbours.includes(c.code) ? 2 : 0) + (c.continent === home.continent ? 1 : 0)
  + 5 * sharedTraits(home.code, c.code, clues) + 3 * Math.exp(-km(home, c) / 2000);

/** Länder für eine Lernrunde: das wichtigste zuerst, dazu die ähnlichsten. So lernt man, Doppelgänger zu trennen. */
export function studyGroup(area: Country[], rank: (code: string) => number, clues: ClueRef[], size = 5): string[] {
  const first = [...area].sort((a, b) => rank(b.code) - rank(a.code))[0];
  if (!first) return [];
  const score = new Map(area.map((c) => [c.code, closeness(first, c, clues) + (c.coverage === "full" ? 3 : 0)]));
  return [first.code, ...area.filter((c) => c !== first).sort((a, b) => score.get(b.code)! - score.get(a.code)!).slice(0, size - 1).map((c) => c.code)];
}
