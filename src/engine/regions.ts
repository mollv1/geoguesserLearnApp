import type { RegionClue } from "../../content/region-clue";
import { autoLevel, cardKey, cardMastery, fullAt, goalOf, SOLID } from "./mastery";
import { byRest, isLoose, isRepeat, type CardState, type Progress } from "./progress";
import { shuffle, type Level, type Random } from "./questions";
import { newCard, NEW_LEAST, NEW_MOST, review } from "./srs";

export type Region = { code: string; name: string; center: [number, number]; /** Name auf Schildern, falls er vom deutschen abweicht. */ sign?: string; /** Kürzel oder Nummer. */ short?: string; near: string[] };
/** clues: Merkmale. places: Lage der Regionen auf der Karte. cities: In welcher Region liegt die Stadt? */
export type RegionTopic = "clues" | "places" | "cities";
export const TOPICS: RegionTopic[] = ["clues", "places", "cities"];
/** Unterkategorien der Merkmale in der Reihenfolge der Auswahl. */
export type RegionKind = Exclude<RegionClue["category"], "place" | "city">;
export const KINDS: RegionKind[] = ["phone", "script", "pole", "landscape", "object", "road"];
export const ofKind = (clues: RegionClue[], kind?: RegionKind) => (kind ? clues.filter((c) => c.category === kind) : clues);
/** Aus content/cities.json. de: deutscher Name, sign: Landesschrift, also: Regionen mit gleichnamigen Orten. */
export type City = { id: number; name: string; de?: string; sign?: string; region: string; also?: string[]; at: [number, number] };
/** Die Lage einer Region wird wie ein Merkmal gelernt, das nur in dieser Region gilt. */
export const placeClue = (country: string, r: Region): RegionClue => ({ id: `region:${country}:place:${r.code.slice(3)}`, country, category: "place", title: r.name, text: r.sign ?? r.name, regions: [r.code], alsoIn: [], explanation: "", sources: [], confidence: "high" });
/** Eine Stadt wird wie ein Merkmal gelernt. Gibt es den Namen auch in einer anderen Region, zählt diese ebenfalls als richtig. */
export const cityClue = (country: string, c: City): RegionClue => ({ id: `region:${country}:city:${c.id}`, country, category: "city", title: c.de ?? c.name, text: c.sign ?? c.name, regions: [c.region], alsoIn: c.also ?? [], explanation: "", sources: [], confidence: "high", at: c.at });
/** Die Antwort ist immer ein Gebiet auf der Karte, nie ein Name aus einer Liste. */
export type RegionQuestion = { clueId: string; region: string; /** Regionen zur Wahl. Leer, wenn die ganze Karte zur Wahl steht. */ options: string[]; level: Level; /** Lage und Städte: was auf dem Schild steht. */ show?: { text: string; name?: string }; /** Bild zur Frage. region ist dann der Ort der Aufnahme. */ photo?: string };
export type RegionStep = { kind: "intro"; clueId: string } | { kind: "question"; question: RegionQuestion };
export type RegionMode = "learn" | "quiz";

export const REGION_ROUND = 10;
const HISTORY = 8;

/** Gilt das Merkmal in dieser Region, auch wenn es dort nur manchmal vorkommt? */
export const holdsIn = (c: RegionClue, region: string) => c.regions.includes(region) || c.alsoIn.includes(region);
export const isRegionCorrect = (q: RegionQuestion, given: string, clues: RegionClue[]) => holdsIn(clues.find((c) => c.id === q.clueId)!, given);

/** Reihenfolge der Profis: Schrift und Masten entscheiden am meisten, Vorwahlen sieht man selten. */
const RANK: Record<RegionClue["category"], number> = { script: 0, pole: 0, landscape: 1, object: 1, road: 1, phone: 2, place: 0, city: 0 };
export const isNumber = (c: RegionClue) => c.category === "phone";
/** In Brasilien und Russland grenzen Vorwahlen die Region am besten ein. Zuerst kommt die grobe erste Ziffer wie (4x), dann die einzelnen Vorwahlen. */
const PHONE_COUNTRIES = ["BR", "RU"];
const rank = (c: RegionClue) => (c.category === "phone" && PHONE_COUNTRIES.includes(c.country) && c.text?.includes("x") ? 1 : RANK[c.category] - (c.category === "phone" && c.text?.includes("x") ? 0.5 : 0));
const numbersInQuiz = (clues: RegionClue[]) => (PHONE_COUNTRIES.includes(clues[0]?.country) ? 4 : 2);

const distance = (a: Region, b: Region) => Math.hypot((a.center[0] - b.center[0]) * Math.cos((a.center[1] * Math.PI) / 180), a.center[1] - b.center[1]);

/** Beschriftung zur Frage nach der Lage. Ab Stufe 3 ohne deutschen Namen, manchmal nur das Kürzel. */
function signText(r: Region, level: Level, random: Random): { text: string; name?: string } {
  if (level >= 3) return { text: r.short && random() < 0.5 ? r.short : r.sign ?? r.name };
  return r.sign ? { text: r.sign, name: r.name } : { text: r.name };
}

/** Stadt: Name wie auf dem Schild, bis Stufe 2 mit dem deutschen Namen. Andere Schriften bleiben ab Stufe 3 ohne Hilfe. */
const cityText = (c: RegionClue, level: Level) => (level >= 3 || c.text === c.title ? { text: c.text! } : { text: c.text!, name: c.title });

/** So viele Regionen stehen auf der Karte zur Wahl: leicht 4, mittel bis 8, schwer bis 16, Profi alle. */
export const mapChoices = (level: Level, total: number) => Math.min(total, Math.max(4, [0, 4, Math.min(8, Math.ceil(total / 2)), Math.min(16, Math.ceil(total * 0.75)), total][level]));

/** Genau eine richtige Antwort und lauter sichere falsche. Gibt es davon zu wenige, steht die ganze Karte zur Wahl. */
export function regionQuestion(clue: RegionClue, regions: Region[], level: Level, random: Random): RegionQuestion {
  const shot = clue.photos?.[Math.floor(random() * clue.photos.length)];
  const region = shot?.region ?? clue.regions[Math.floor(random() * clue.regions.length)];
  const home = regions.find((r) => r.code === region)!;
  const base = { clueId: clue.id, region, level, ...(shot && { photo: shot.src }), ...(clue.category === "place" && { show: signText(home, level, random) }), ...(clue.category === "city" && { show: cityText(clue, level) }) };
  if (level === 4) return { ...base, options: [] };
  const safe = shuffle(regions.filter((r) => !holdsIn(clue, r.code)), random);
  // Ab Stufe 3 stehen Regionen aus der Nähe zur Wahl, bei Lage und Städten ab Stufe 2.
  const count = mapChoices(level, regions.length) - 1;
  const close = level >= (clue.category === "place" || clue.category === "city" ? 2 : 3);
  const wrong = close ? shuffle(safe.sort((a, b) => distance(home, a) - distance(home, b)).slice(0, Math.max(6, Math.ceil(count * 1.3))), random) : safe;
  if (wrong.length < 3) return { ...base, options: [] };
  return { ...base, options: shuffle([region, ...wrong.slice(0, count).map((r) => r.code)], random) };
}

export function regionQuestionFor(clue: RegionClue, regions: Region[], p: Progress, now: Date, random: Random, mode: RegionMode): RegionQuestion {
  const level = p.settings.level || Math.max(autoLevel(p.cards[cardKey(clue.country, clue.id)], now), mode === "quiz" ? 2 : 1) as Level;
  return regionQuestion(clue, regions, level, random);
}

/** Lernen: Fälliges und Fehler, dann bis zu sieben neue Merkmale mit Einführung. Freie Plätze festigen, was erst wenige Male dran war. Was sitzt, kommt vor seinem Termin nur, wenn es nichts Neues mehr gibt. Quiz: gemischt aus allem. */
export function planRegions(mode: RegionMode, clues: RegionClue[], regions: Region[], p: Progress, now: Date, random: Random): RegionStep[] {
  const ask = (c: RegionClue): RegionStep => ({ kind: "question", question: regionQuestionFor(c, regions, p, now, random, mode) });
  const mixed = shuffle(clues, random), cardOf = (c: RegionClue) => p.cards[cardKey(c.country, c.id)];
  if (mode === "quiz") {
    const numbers = mixed.filter(isNumber), sights = mixed.filter((c) => !isNumber(c)).slice(0, REGION_ROUND - Math.min(numbersInQuiz(clues), numbers.length));
    return shuffle([...sights, ...numbers.slice(0, REGION_ROUND - sights.length)], random).map(ask);
  }
  const byDue = (a: RegionClue, b: RegionClue) => cardOf(a).srs.dueAt.localeCompare(cardOf(b).srs.dueAt);
  const unseen = mixed.filter((c) => !cardOf(c)).sort((a, b) => rank(a) - rank(b));
  // Lage: vier Regionen, die nahe beieinander liegen, damit ein Stück Karte entsteht.
  const spot = (c: RegionClue) => regions.find((r) => r.code === c.regions[0])!;
  if (unseen[0]?.category === "place") { const first = spot(unseen[0]); unseen.sort((a, b) => distance(first, spot(a)) - distance(first, spot(b))); }
  // Städte: die grössten zuerst, so wie sie in der Liste stehen.
  if (unseen[0]?.category === "city") unseen.sort((a, b) => clues.indexOf(a) - clues.indexOf(b));
  const repeats = mixed.filter((c) => isRepeat(cardOf(c), now)).sort(byDue).slice(0, REGION_ROUND - Math.min(NEW_LEAST, unseen.length));
  const fresh = unseen.slice(0, Math.min(NEW_MOST, REGION_ROUND - repeats.length));
  const old = [...repeats, ...mixed.filter((c) => isLoose(cardOf(c), now, goalOf(p))).sort((a, b) => cardOf(a).history.length - cardOf(b).history.length).slice(0, REGION_ROUND - fresh.length - repeats.length)];
  if (fresh.length === unseen.length) old.push(...mixed.filter((c) => cardOf(c) && !old.includes(c)).sort((a, b) => byRest(cardOf(a), cardOf(b))).slice(0, REGION_ROUND - fresh.length - old.length));
  const out: RegionStep[] = [], known = old.map(ask);
  for (let i = 0; i < fresh.length; i += 2) {
    const pair = fresh.slice(i, i + 2);
    out.push(...pair.map((c): RegionStep => ({ kind: "intro", clueId: c.id })), ...known.splice(0, 1), ...shuffle(pair, random).map(ask));
  }
  out.push(...known);
  // Neues kommt am Schluss nochmals dran, damit es sitzt.
  for (const c of shuffle(fresh, random)) if (out.filter((s) => s.kind === "question").length < REGION_ROUND) out.push(ask(c));
  return out;
}

export function applyRegionAnswer(p: Progress, q: RegionQuestion, country: string, ok: boolean, fast: boolean, regionCount: number, now: Date): Progress {
  const key = cardKey(country, q.clueId), old: CardState = p.cards[key] ?? { srs: newCard(now), history: [] };
  const entry = { ok, level: q.level, options: q.options.length || regionCount };
  return { ...p, cards: { ...p.cards, [key]: { srs: review(old.srs, ok, fast, now), history: [...old.history, entry].slice(-HISTORY) } } };
}

/** Was zuletzt falsch war, das Älteste zuerst. */
export const regionMistakes = (clues: RegionClue[], p: Progress): string[] =>
  clues.map((c) => ({ id: c.id, card: p.cards[cardKey(c.country, c.id)] })).filter((x) => x.card?.history.at(-1)?.ok === false).sort((a, b) => a.card.srs.dueAt.localeCompare(b.card.srs.dueAt)).map((x) => x.id);

export type RegionMastery = { percent: number; learned: number; total: number };
export function regionMastery(clues: RegionClue[], p: Progress, now: Date): RegionMastery {
  const cards = clues.map((c) => p.cards[cardKey(c.country, c.id)]), values = cards.map((c) => cardMastery(c, now, goalOf(p)) * 100);
  const percent = clues.length ? values.reduce((n, v) => n + v, 0) / clues.length : 0;
  return { percent: fullAt(percent, values.every((v) => v >= SOLID)), learned: cards.filter((c) => c?.history.length).length, total: clues.length };
}
/** Jede Unterkategorie hat ihren eigenen Rekord. */
export const regionScoreKey = (country: string, topic: RegionTopic = "clues", kind?: RegionKind) => `region:${country}${topic !== "clues" ? `:${topic}` : kind ? `:${kind}` : ""}`;
