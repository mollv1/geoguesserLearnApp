import { type Category, type Country } from "../../content/types";
import { autoLevel, cardKey, goalOf } from "./mastery";
import { byRest, isLoose, isRepeat, type CardState, type Progress } from "./progress";
import { closeness, studyGroup } from "./similar";
import { buildQuestion, categoryIndex, inLessons, isSafeDistractor, shuffle, tellsApart, type ClueRef, type Level, type Question, type Random } from "./questions";
import { NEW_LEAST, NEW_MOST } from "./srs";

export type Mode = "learn" | "quiz";
export type SessionConfig = { mode: Mode; countries: string[]; category?: Category; /** Gewählter Kontinent: Nur Länder daraus stehen zur Wahl. Fehlt bei der ganzen Welt. */ area?: string[]; /** Nur diese Karten üben, zum Beispiel die Fehler der letzten Runde. */ cards?: string[]; /** Lernen: Aus diesen Ländern wählt jede Runde die nächste Gruppe. */ pool?: string[]; /** Es gibt nichts Neues mehr: Freie Plätze füllt, was am längsten nicht dran war. */ extra?: boolean };
export type Step = { kind: "intro"; country: string; clueId: string } | { kind: "question"; question: Question };

export const ROUND = 10;
/** Bis zu so vielen Ländern mischt eine Runde Vergleichsländer dazu. Sonst wäre die Antwort immer dieselbe. */
const MIX_UP_TO = 3;
const MIXED_IN = 5;

type Data = { countries: Country[]; clues: ClueRef[] };
type Card = { country: string; clue: ClueRef; card?: CardState; /** Gewähltes Land, mit dem verglichen wird. */ versus?: string; versusUsed?: boolean; /** Wiederholung mit einem anderen Foto. */ shot?: number };

/** Merkmale ähnlicher Länder zum Vergleich: gleiche Kategorie, anderes Land, nie auch im gewählten Land gültig. */
function comparisons(own: Card[], chosen: string[], data: Data, p: Progress, random: Random): Card[] {
  const known = categoryIndex(data.clues), out: Card[] = [], used = new Set<string>();
  for (const { country, clue } of own) {
    const home = data.countries.find((c) => c.code === country)!;
    const options: { x: Card; w: number }[] = [];
    for (const k of data.clues) {
      if (k.category !== clue.category || k.confidence === "unverified" || used.has(k.id) || !isSafeDistractor(k, country, known)) continue;
      for (const code of k.countries) {
        const c = data.countries.find((y) => y.code === code);
        if (!c || chosen.includes(code)) continue;
        const card = p.cards[cardKey(code, k.id)];
        const confused = p.confusions[`${country}>${code}`] || p.confusions[`${code}>${country}`];
        const w = (confused ? 5 : 0) + closeness(home, c, data.clues) + (card ? 1.5 : 0) + (c.coverage === "full" ? 1 : 0) + random();
        options.push({ x: { country: code, clue: k, card, versus: country }, w });
      }
    }
    const best = options.sort((a, b) => b.w - a.w)[0]?.x;
    if (best) { used.add(best.clue.id); out.push(best); }
  }
  return out;
}

/** Füllt eine kurze Runde auf: Merkmale mit mehreren Fotos kommen mit einem anderen Bild nochmals dran. */
function repeatPhotos(cards: Card[], size: number, random: Random): Card[] {
  const photos = (x: Card) => x.clue.media.filter((m) => m.kind === "photo" && m.country === x.country).length;
  const rich = cards.filter((x) => photos(x) > 1), out = [...cards];
  if (!rich.length) return out;
  const start = new Map(rich.map((x) => [x, random()]));
  for (let i = 0; out.length < size && i < size * 2; i++) {
    const x = rich[i % rich.length], round = Math.floor(i / rich.length) + 1;
    if (round >= photos(x)) continue;
    out.push({ ...x, shot: (start.get(x)! + round / photos(x)) % 1 });
  }
  rich.forEach((x) => { out[out.indexOf(x)] = { ...x, shot: start.get(x)! }; });
  return out;
}

/**
 * In dieser Folge lesen Profis ein Bild: zuerst Schrift und Fahrseite, dann Poller, Masten und Linien, dann das Strassenbild.
 * Neues wird in vier Stufen eingeführt, Internet-Endung zuletzt.
 */
const PRO_STEPS: Category[][] = [["script", "side", "sun"], ["bollard", "pole", "road-line", "car", "chevron", "milestone"], ["scene", "plate", "sign", "crossing-sign", "warning-sign", "stop-sign", "taxi", "street-word"]];
/** Rechtsverkehr gilt fast überall und hilft kaum. Er kommt darum erst am Schluss. */
export const proStep = (c: Pick<ClueRef, "category" | "usefulness">) => { const i = PRO_STEPS.findIndex((s) => s.includes(c.category)); return i < 0 || (c.category === "side" && c.usefulness === 1) ? PRO_STEPS.length : i; };

/** Auf «Leicht» kommen eindeutige Merkmale häufiger dran, auf «Schwer» und «Profi» die kniffligen. Reihenfolge: Schwierigkeit 1 bis 3 des Merkmals. */
const FITS: Record<0 | Level, [number, number, number]> = { 0: [1, 1, 1], 1: [2.5, 1.2, 0.5], 2: [1, 1, 1], 3: [0.5, 1, 1.5], 4: [0.25, 1, 2] };

/** Stellt eine Runde zusammen. Lernen: Fälliges zuerst, dann Neues mit kurzer Einführung. Quiz: gemischt aus allem. */
export function planSession(cfg: SessionConfig, data: Data, p: Progress, now: Date, random: Random): Step[] {
  const only = cfg.cards && new Set(cfg.cards);
  const pool: Card[] = cfg.countries.flatMap((country) => data.clues
    .filter((c) => c.countries.includes(country) && (!only || only.has(cardKey(country, c.id))) && (only || (cfg.category ? c.category === cfg.category : inLessons(c, country, data.clues))) && c.confidence !== "unverified" && (!cfg.area || tellsApart(c, cfg.area)))
    .map((clue) => ({ country, clue, card: p.cards[cardKey(country, clue.id)] })));
  const mixed = shuffle(pool, random);
  const fits = (x: Card) => FITS[p.settings.level][x.clue.difficulty - 1];
  const useful = (a: Card, b: Card) => proStep(a.clue) - proStep(b.clue) || fits(b) - fits(a) || b.clue.usefulness - a.clue.usefulness || a.clue.difficulty - b.clue.difficulty;
  const mix = !cfg.area && !only && cfg.countries.length <= MIX_UP_TO;
  const size = mix ? ROUND - MIXED_IN : ROUND, most = mix ? size : NEW_MOST;
  let picked: Card[];
  if (cfg.mode === "learn") {
    const due = mixed.filter((x) => isRepeat(x.card, now)).sort((a, b) => a.card!.srs.dueAt.localeCompare(b.card!.srs.dueAt));
    const fresh = mixed.filter((x) => !x.card).sort(useful);
    const old = due.slice(0, size - Math.min(NEW_LEAST, fresh.length));
    picked = [...old, ...fresh.slice(0, Math.min(most, size - old.length))];
    // Die übrigen Plätze festigen, was erst wenige Male dran war.
    picked.push(...mixed.filter((x) => isLoose(x.card, now, goalOf(p))).sort((a, b) => a.card!.history.length - b.card!.history.length).slice(0, size - picked.length));
    // Was sitzt, kommt vor seinem Termin nur, wenn es nichts Neues mehr gibt.
    if (cfg.extra || only) picked.push(...mixed.filter((x) => !picked.includes(x)).sort((a, b) => byRest(a.card, b.card)).slice(0, size - picked.length));
  } else {
    // Nützliche Merkmale kommen häufiger dran.
    picked = mixed.map((x) => ({ x, w: random() ** (1 / (x.clue.usefulness * fits(x))) })).sort((a, b) => b.w - a.w).map(({ x }) => x);
    // Jedes Merkmal zuerst einmal. Gibt es davon zu wenige, kommt es für weitere Länder nochmals, zum Beispiel die Fahrseite.
    const once = new Set<string>(), first = picked.filter((x) => !once.has(x.clue.id) && !!once.add(x.clue.id));
    if (!mix && first.length < ROUND) picked = [...first, ...picked.filter((x) => !first.includes(x))].slice(0, ROUND);
  }

  if (mix) {
    const own: Card[] = [], seen = new Set<string>();
    for (const x of picked) if (own.length < size && !seen.has(x.clue.id)) { seen.add(x.clue.id); own.push(x); }
    own.splice(0, own.length, ...repeatPhotos(own, size, random));
    const other = comparisons(own, cfg.countries, data, p, random);
    // Paarweise, damit das Vergleichsland gleich neben dem gewählten eingeführt wird.
    picked = own.flatMap((x) => {
      const y = other.find((o) => o.clue.category === x.clue.category && o.versus === x.country && !o.versusUsed);
      if (y) y.versusUsed = true;
      return y ? [{ ...x, versus: y.country }, y] : [x];
    });
  }

  if (!mix && !only) picked = repeatPhotos(picked, ROUND, random);

  const steps: Step[] = [];
  const intros: Step[] = [];
  const usedClues = new Set<string>();
  let count = 0;
  for (const x of picked) {
    if (count >= ROUND) break;
    const again = usedClues.has(x.clue.id);
    if (again && picked.length > ROUND && x.shot === undefined) continue;
    const q = questionFor(x.country, x.clue, cfg.mode, data, p, now, random, x.versus, cfg.area, x.shot);
    if (!q) continue;
    usedClues.add(x.clue.id); count++;
    if (cfg.mode === "learn" && !x.card && !again) intros.push({ kind: "intro", country: x.country, clueId: x.clue.id }, { kind: "question", question: q });
    else steps.push({ kind: "question", question: q });
  }
  if (mix) steps.splice(0, steps.length, ...shuffle(steps, random));
  if (!intros.length) return steps;
  // Erst zeigen, dann nach etwas Abstand abfragen: je zwei Einführungen, dann deren Fragen, dazwischen Bekanntes.
  const out: Step[] = [];
  for (let i = 0; i < intros.length; i += 4) {
    const [i1, q1, i2, q2] = intros.slice(i, i + 4);
    out.push(i1, ...(i2 ? [i2] : []), ...steps.splice(0, 1), ...shuffle(q2 ? [q1, q2] : [q1], random));
  }
  return [...out, ...steps];
}

export function questionFor(country: string, clue: ClueRef, mode: Mode, data: Data, p: Progress, now: Date, random: Random, include?: string, only?: string[], shot?: number): Question | null {
  const level: Level = p.settings.level || Math.max(autoLevel(p.cards[cardKey(country, clue.id)], now), mode === "quiz" ? 2 : 1) as Level;
  const confusedWith = Object.entries(p.confusions).filter(([k]) => k.startsWith(`${country}>`) || k.endsWith(`>${country}`)).map(([k]) => k.replace(country, "").replace(">", ""));
  const ask = { clue, country, ...data, confusedWith, include, only, shot, random };
  // Gibt es weltweit zu wenige sichere falsche Länder, steht die ganze Karte zur Wahl. In einem Kontinent entfällt die Frage.
  return buildQuestion({ ...ask, level }) ?? (only ? null : buildQuestion({ ...ask, level: 4 }));
}

/** So viele Länder kommen in einer Lernrunde zusammen. */
const GROUP = 5;
/** Zum Einstieg häufige, gut unterscheidbare Länder. */
const START = ["CH", "DE", "FR", "IT", "ES", "PL", "JP", "BR", "US", "AU"];
/** Stellt die nächste Lernrunde zusammen: das Land mit dem meisten zu Wiederholenden, dann Angefangenes, dann Neues, dazu die ähnlichsten Länder. Fertige Länder machen den nächsten Platz. Ist alles gelernt, kommen die Länder dran, die am längsten geruht haben. */
export function nextLesson(pool: string[], data: Data, p: Progress, now: Date, random: Random, category?: Category, area?: string[]): SessionConfig {
  const inside = new Set(pool), stats = new Map(pool.map((c) => [c, { due: 0, fresh: 0, loose: 0, known: 0, last: "" }]));
  for (const clue of data.clues) {
    if (clue.confidence === "unverified" || (category && clue.category !== category) || (area && !tellsApart(clue, area))) continue;
    for (const code of clue.countries) {
      if (!inside.has(code) || (!category && !inLessons(clue, code, data.clues))) continue;
      const card = p.cards[cardKey(code, clue.id)], s = stats.get(code)!;
      if (!card) s.fresh++; else { s.known++; const last = card.srs.lastReviewAt ?? ""; if (!s.last || last < s.last) s.last = last; if (isRepeat(card, now)) s.due++; else if (isLoose(card, now, goalOf(p))) s.loose++; }
    }
  }
  const dueOrNew = pool.filter((c) => stats.get(c)!.due + stats.get(c)!.fresh > 0), open = dueOrNew.length ? dueOrNew : pool.filter((c) => stats.get(c)!.loose > 0);
  const luck = new Map(pool.map((c) => [c, random()]));
  const rank = (code: string) => {
    const s = stats.get(code)!;
    return s.due * 20 + (s.known && s.fresh ? 60 : 0) + (START.includes(code) ? 25 : 0) + Math.min(12, s.fresh + s.known);
  };
  const rest = (code: string) => { const s = stats.get(code)!; return s.known ? luck.get(code)! - Date.parse(s.last) : -Infinity; };
  const group = (codes: string[], by: (code: string) => number) => { const from = new Set(codes); return studyGroup(data.countries.filter((c) => from.has(c.code)), by, data.clues, GROUP); };
  const first = group(open, rank);
  // Sind nur noch wenige Länder offen, füllen die am längsten nicht geübten die Gruppe auf.
  const countries = first.length < GROUP ? [...new Set([...first, ...group(pool.filter((c) => !first.includes(c)), rest)])].slice(0, GROUP) : first;
  return { mode: "learn", countries, category, area, pool, ...(pool.every((c) => !stats.get(c)!.fresh) && { extra: true }) };
}

/** Falsch beantwortete Fragen kommen in derselben Runde einmal neu gemischt zurück. */
export function requeue(steps: Step[], at: number, q: Question, data: Data, p: Progress, now: Date, random: Random, only?: string[]): Step[] {
  const clue = data.clues.find((c) => c.id === q.clueId);
  const again = clue && questionFor(q.country, clue, "learn", data, p, now, random, undefined, only);
  if (!again) return steps;
  const pos = Math.min(steps.length, at + 4);
  return [...steps.slice(0, pos), { kind: "question", question: again }, ...steps.slice(pos)];
}

/** Was zuletzt falsch war, das Älteste zuerst. Eine richtige Antwort nimmt die Karte wieder heraus. */
export function mistakes(p: Progress, countries: string[], clues: ClueRef[], category?: Category, area?: string[]): string[] {
  const inside = new Set(countries), byId = new Map(clues.map((c) => [c.id, c]));
  return Object.entries(p.cards).filter(([key, card]) => {
    const [country, id] = key.split("|"), clue = byId.get(id);
    return clue && inside.has(country) && clue.countries.includes(country) && clue.confidence !== "unverified" && (!area || tellsApart(clue, area)) && (category ? clue.category === category : inLessons(clue, country, clues)) && card.history.at(-1)?.ok === false;
  }).sort(([, a], [, b]) => a.srs.dueAt.localeCompare(b.srs.dueAt)).map(([key]) => key);
}

/** Runde nur aus diesen Karten. */
export const practice = (cards: string[], area?: string[]): SessionConfig => ({ mode: "learn", countries: [...new Set(cards.map((k) => k.split("|")[0]))], cards, area });

/** Schlüssel für den Highscore: gleiche Auswahl, gleicher Rekord. */
export const scoreKey = (cfg: SessionConfig) => `${cfg.mode}:${cfg.category ?? "all"}:${[...cfg.countries].sort().join("")}`;
