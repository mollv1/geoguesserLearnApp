import type { RegionClue } from "../../content/region-clue";
import { autoLevel, cardKey, cardMastery } from "./mastery";
import type { CardState, Progress } from "./progress";
import { shuffle, type Level, type Random } from "./questions";
import { isDue, newCard, review } from "./srs";

export type Region = { code: string; name: string; center: [number, number] };
export type RegionQuestionType = "tap" | "region" | "clue";
/** tap: Region auf der Karte. region: Name der Region. clue: Was passt zur Region? */
export type RegionQuestion = { type: RegionQuestionType; clueId: string; region: string; options: string[]; level: Level; /** Bild zur Frage. region ist dann der Ort der Aufnahme. */ photo?: string };
export type RegionStep = { kind: "intro"; clueId: string } | { kind: "question"; question: RegionQuestion };
export type RegionMode = "learn" | "quiz";

export const REGION_ROUND = 10;
const NEW_PER_ROUND = 4;
const HISTORY = 8;

/** Gilt das Merkmal in dieser Region, auch wenn es dort nur manchmal vorkommt? */
export const holdsIn = (c: RegionClue, region: string) => c.regions.includes(region) || c.alsoIn.includes(region);
export const isRegionCorrect = (q: RegionQuestion, given: string, clues: RegionClue[]) => holdsIn(clues.find((c) => c.id === (q.type === "clue" ? given : q.clueId))!, q.type === "clue" ? q.region : given);

/** Reihenfolge der Profis: Schrift und Masten entscheiden am meisten, Vorwahl und Postleitzahl sieht man selten. */
const RANK: Record<RegionClue["category"], number> = { script: 0, pole: 0, landscape: 1, object: 1, road: 1, phone: 2, postal: 2 };
export const isNumber = (c: RegionClue) => c.category === "phone" || c.category === "postal";
/** In Brasilien und Russland grenzen Vorwahlen die Region am besten ein. Zuerst kommt die grobe erste Ziffer wie (4x), dann die einzelnen Vorwahlen. */
const PHONE_COUNTRIES = ["BR", "RU"];
const rank = (c: RegionClue) => (c.category === "phone" && PHONE_COUNTRIES.includes(c.country) && c.text?.includes("x") ? 1 : RANK[c.category]);
const numbersInQuiz = (clues: RegionClue[]) => (PHONE_COUNTRIES.includes(clues[0]?.country) ? 4 : 2);

const distance = (a: Region, b: Region) => Math.hypot((a.center[0] - b.center[0]) * Math.cos((a.center[1] * Math.PI) / 180), a.center[1] - b.center[1]);

/** Vier Auswahlen mit genau einer richtigen, oder null, wenn es zu wenige sichere falsche gibt. */
export function regionQuestion(type: RegionQuestionType, clue: RegionClue, clues: RegionClue[], regions: Region[], level: Level, random: Random): RegionQuestion | null {
  const shot = type === "clue" ? undefined : clue.photos?.[Math.floor(random() * clue.photos.length)];
  const region = shot?.region ?? clue.regions[Math.floor(random() * clue.regions.length)];
  const base = { type, clueId: clue.id, region, level, ...(shot && { photo: shot.src }) };
  if (type === "tap") return { ...base, options: [] };
  if (type === "region") {
    const home = regions.find((r) => r.code === region)!;
    const safe = shuffle(regions.filter((r) => !holdsIn(clue, r.code)), random);
    // Ab Stufe 3 stehen Regionen aus der Nähe zur Wahl.
    const wrong = (level >= 3 ? safe.sort((a, b) => distance(home, a) - distance(home, b)).slice(0, 6) : safe).slice(0, 6);
    return wrong.length < 3 ? null : { ...base, options: shuffle([region, ...shuffle(wrong, random).slice(0, 3).map((r) => r.code)], random) };
  }
  // Zuerst Merkmale der gleichen Art, dann anderes, was man auf der Strasse sieht.
  const others = shuffle(clues.filter((c) => !holdsIn(c, region)), random), alike = others.filter((c) => c.category === clue.category);
  const wrong = [...alike, ...(isNumber(clue) ? [] : others.filter((c) => c.category !== clue.category && !isNumber(c)))].slice(0, 3);
  return wrong.length < 3 ? null : { ...base, options: shuffle([clue.id, ...wrong.map((c) => c.id)], random) };
}

export function regionQuestionFor(clue: RegionClue, clues: RegionClue[], regions: Region[], p: Progress, now: Date, random: Random, mode: RegionMode): RegionQuestion {
  const level = Math.max(p.settings.level || autoLevel(p.cards[cardKey(clue.country, clue.id)], now), mode === "quiz" ? 2 : 1) as Level;
  const x = random(), tapAt = [0, 0.35, 0.55, 0.75, 0.85][level];
  const first: RegionQuestionType = p.settings.mapQuestions && x < tapAt ? "tap" : x < tapAt + (1 - tapAt) / 2 ? "region" : "clue";
  for (const type of [first, "region", "clue"] as const) { const q = regionQuestion(type, clue, clues, regions, level, random); if (q) return q; }
  return regionQuestion("tap", clue, clues, regions, level, random)!;
}

/** Lernen: Fälliges, dann bis zu vier neue Merkmale mit Einführung. Quiz: gemischt aus allem. */
export function planRegions(mode: RegionMode, clues: RegionClue[], regions: Region[], p: Progress, now: Date, random: Random): RegionStep[] {
  const ask = (c: RegionClue): RegionStep => ({ kind: "question", question: regionQuestionFor(c, clues, regions, p, now, random, mode) });
  const mixed = shuffle(clues, random), cardOf = (c: RegionClue) => p.cards[cardKey(c.country, c.id)];
  if (mode === "quiz") {
    const numbers = mixed.filter(isNumber), sights = mixed.filter((c) => !isNumber(c)).slice(0, REGION_ROUND - Math.min(numbersInQuiz(clues), numbers.length));
    return shuffle([...sights, ...numbers.slice(0, REGION_ROUND - sights.length)], random).map(ask);
  }
  const byDue = (a: RegionClue, b: RegionClue) => cardOf(a).srs.dueAt.localeCompare(cardOf(b).srs.dueAt);
  const fresh = mixed.filter((c) => !cardOf(c)).sort((a, b) => rank(a) - rank(b)).slice(0, NEW_PER_ROUND);
  const old = [...mixed.filter((c) => cardOf(c) && isDue(cardOf(c).srs, now)).sort(byDue), ...mixed.filter((c) => cardOf(c) && !isDue(cardOf(c).srs, now)).sort(byDue)].slice(0, REGION_ROUND - fresh.length);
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
  const entry = { ok, level: q.level, options: q.type === "tap" ? regionCount : q.options.length };
  return { ...p, cards: { ...p.cards, [key]: { srs: review(old.srs, ok, fast, now), history: [...old.history, entry].slice(-HISTORY) } } };
}

export type RegionMastery = { percent: number; learned: number; total: number };
export function regionMastery(clues: RegionClue[], p: Progress, now: Date): RegionMastery {
  const cards = clues.map((c) => p.cards[cardKey(c.country, c.id)]);
  return { percent: clues.length ? Math.floor((cards.reduce((n, c) => n + cardMastery(c, now), 0) / clues.length) * 100) : 0, learned: cards.filter((c) => c?.history.length).length, total: clues.length };
}
export const regionScoreKey = (country: string) => `region:${country}`;
