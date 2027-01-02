import { RETIRED } from "../content/selection";
import { TERRITORIES } from "../content/countries";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Clue, Country } from "../content/types";
import { studyGroup } from "../src/engine/similar";
import { accuracy, autoLevel, band, cardKey, cardMastery, countryMastery } from "../src/engine/mastery";
import { applyAnswer, emptyProgress, ImportError, parseProgress, resetProgress, switchLevel, topConfusion, type CardState } from "../src/engine/progress";
import { appliesTo, buildQuestion, categoryIndex, isCorrect, isSafeDistractor, photosFrom, tellsApart, type ClueRef, type Level, type Question } from "../src/engine/questions";
import { points } from "../src/engine/score";
import { mistakes, nextLesson, planSession, practice, requeue, ROUND, scoreKey } from "../src/engine/session";
import { newCard, NEW_MOST, retrievability, review } from "../src/engine/srs";
import type { RegionClue } from "../content/region-clue";
import { applyRegionAnswer, cityClue, holdsIn, isRegionCorrect, KINDS, mapChoices, ofKind, placeClue, planRegions, regionMastery, regionMistakes, regionQuestion, regionQuestionFor, regionScoreKey, REGION_ROUND, type City, type Region } from "../src/engine/regions";
import { isNewer, pickRelease } from "../src/ui/update";
import { validateContent } from "../scripts/validate";

const index = JSON.parse(readFileSync("src/generated/index.json", "utf8")) as { countries: Country[]; clues: ClueRef[] };
const { countries, clues } = index;
const data = { countries, clues };
const clue = (id: string) => clues.find((c) => c.id === id)!;
const NOW = new Date("2027-01-10T12:00:00Z");
const later = (days: number) => new Date(NOW.getTime() + days * 86_400_000);
const seeded = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const card = (answers: [boolean, Level, number][]): CardState => {
  let srs = newCard(NOW);
  for (const [ok] of answers) srs = review(srs, ok, false, NOW);
  return { srs, history: answers.map(([ok, level, options]) => ({ ok, level, options })) };
};

describe("Falschantworten", () => {
  it("bietet nie ein Land an, auf das das Merkmal auch zutrifft", () => {
    const random = seeded(1);
    for (const c of clues) for (const country of c.countries) for (const level of [1, 2, 3, 4] as const) {
      const q = buildQuestion({ clue: c, country, level, countries, clues, random });
      if (!q?.options.length) continue;
      expect(q.options.filter((o) => appliesTo(c, o)), `${c.id} ${country}`).toEqual([country]);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
  it("schliesst Länder aus, deren Merkmal in der Kategorie unbekannt ist", () => {
    const known = categoryIndex(clues);
    expect(known.get("bollard")!.has("PK")).toBe(false);
    expect(isSafeDistractor(clue("bollard:is"), "PK", known)).toBe(false);
    // Nachgeschlagen (content/known.ts): Jordanien hat keine solchen Poller, bei feinen Linien wissen wir es für Tschechien nicht.
    expect(isSafeDistractor(clue("bollard:is"), "JO", known)).toBe(true);
    expect(isSafeDistractor(clue("road-line:dk-squares"), "CZ", known)).toBe(false);
    expect(isSafeDistractor(clue("bollard:is"), "PL", known)).toBe(true);
    expect(isSafeDistractor(clue("bollard:it"), "AT", known)).toBe(false);
  });
  it("bietet auf jeder Stufe ähnliche Länder an", () => {
    const get = (id: string, country: string, level: Level) => buildQuestion({ clue: clue(id), country, level, countries, clues, random: seeded(3) })!.options.filter((o) => o !== country);
    expect(get("tld:.pl", "PL", 1).sort()).toEqual(["CZ", "HU", "SK"]);
    for (const c of countries) {
      const kin = new Set([...c.similar, ...c.related]), t = clues.find((x) => x.category === "tld" && x.countries.includes(c.code));
      if (!t) continue;
      expect(kin.size, c.code).toBeGreaterThanOrEqual(3);
      for (const x of kin) expect(countries.some((y) => y.code === x), x).toBe(true);
      const easy = get(t.id, c.code, 1);
      expect(easy, c.code).toHaveLength(3);
      expect(easy.filter((o) => kin.has(o)).length, `${c.code}: ${easy.join()}`).toBeGreaterThanOrEqual(2);
    }
  });
  it("nimmt auf Stufe 3 Nachbarn und frühere Verwechslungen", () => {
    const q = buildQuestion({ clue: clue("tld:.pl"), country: "PL", level: 3, countries, clues, confusedWith: ["JP"], random: seeded(4) })!;
    expect(q.options).toContain("JP");
    expect(q.options.some((o) => ["DE", "CZ", "SK", "UA", "LT", "BY", "RU"].includes(o))).toBe(true);
  });
  it("bietet in ganzen Runden auf jeder Stufe deutlich mehr Länder an als auf der tieferen", () => {
    const sizes = (level: 0 | Level) => countries.flatMap((c) => { const p = emptyProgress(); p.settings.level = level; return planSession({ mode: "quiz", countries: [c.code] }, data, p, NOW, seeded(5)).flatMap((s) => (s.kind === "question" ? [s.question.options.length] : [])); });
    const share = (level: Level, n: number) => { const all = sizes(level); return all.filter((x) => x === n).length / all.length; };
    expect(share(1, 4)).toBeGreaterThan(0.95);
    expect(share(2, 8)).toBeGreaterThan(0.95);
    expect(share(3, 16)).toBeGreaterThan(0.85);
    expect(sizes(3).every((n) => n === 0 || n >= 9)).toBe(true);
    expect(share(4, 0)).toBe(1);
  });
  it("beginnt auf Auto beim Lernen mit vier Ländern", () => {
    const qs = planSession({ mode: "learn", countries: ["PL"] }, data, emptyProgress(), NOW, seeded(5)).flatMap((s) => (s.kind === "question" ? [s.question] : []));
    expect(qs.every((q) => q.options.length <= 4)).toBe(true);
  });
  it("lässt bei Kartenfragen jedes zutreffende Land gelten", () => {
    expect(isCorrect("GT", clue("stop-sign:alto"))).toBe(true);
    expect(isCorrect("BR", clue("stop-sign:alto"))).toBe(false);
  });
});

describe("Punkte", () => {
  it("zählt Stufe und Tempo", () => {
    expect(points(false, 4, 100)).toBe(0);
    expect(points(true, 1, 99_999)).toBe(100);
    expect(points(true, 3, 0)).toBe(350);
    expect(points(true, 2, 4000)).toBe(225);
  });
  it("trennt Rekorde nach Auswahl, unabhängig von der Reihenfolge", () => {
    expect(scoreKey({ mode: "quiz", countries: ["CH", "AT"] })).toBe(scoreKey({ mode: "quiz", countries: ["AT", "CH"] }));
    expect(scoreKey({ mode: "quiz", countries: ["CH"], category: "bollard" })).not.toBe(scoreKey({ mode: "quiz", countries: ["CH"] }));
  });
});

describe("Beherrschung", () => {
  it("gibt für eine einzelne richtige Antwort wenig", () => expect(cardMastery(card([[true, 1, 3]]), NOW)).toBeLessThan(0.25));
  it("belohnt Raten nicht: ein Drittel Treffer bei drei Antworten ergibt fast nichts", () => {
    expect(accuracy([true, false, false, true, false, false].map((ok) => ({ ok, level: 1, options: 3 })))).toBeLessThan(0.05);
  });
  it("steigt mit Treffern und Stufe und erreicht 100 %", () => {
    const low = cardMastery(card(Array(4).fill([true, 1, 3])), NOW), high = cardMastery(card(Array(4).fill([true, 4, 20])), NOW);
    expect(high).toBeGreaterThan(low);
    expect(high).toBeGreaterThan(0.99);
  });
  it("sinkt, wenn lange nicht geübt wird", () => {
    const c = card(Array(4).fill([true, 3, 5]));
    expect(cardMastery(c, later(400))).toBeLessThan(cardMastery(c, NOW));
    expect(retrievability(c.srs, later(400))).toBeLessThan(0.9);
  });
  it("gibt 100 % nur, wenn jede Kategorie sitzt", () => {
    const p = emptyProgress(), perfect = card(Array(8).fill([true, 4, 20]));
    const mine = clues.filter((c) => c.countries.includes("CH"));
    for (const c of mine) p.cards[cardKey("CH", c.id)] = perfect;
    expect(countryMastery("CH", clues, p, NOW).percent).toBe(100);
    delete p.cards[mine.map((c) => cardKey("CH", c.id)).find((k) => k.includes("bollard"))!];
    const m = countryMastery("CH", clues, p, NOW);
    expect(m.percent).toBeLessThan(100);
    expect(band(m.percent, m.learned)).not.toBe("gold");
  });
  it("hebt und senkt die Stufe automatisch", () => {
    expect(autoLevel(undefined, NOW)).toBe(1);
    expect(autoLevel(card(Array(4).fill([true, 3, 5])), NOW)).toBe(4);
    expect(autoLevel(card([[true, 3, 5], [true, 3, 5], [false, 4, 20], [false, 4, 20]]), NOW)).toBeLessThan(4);
  });
});

describe("Antwort verbuchen", () => {
  const q: Question = { clueId: "tld:.pl", country: "PL", level: 2, options: ["PL", "CZ", "SK", "DE"], answer: "PL", shot: 0 };
  it("zählt eine Verwechslung bei beiden Ländern", () => {
    let p = emptyProgress();
    p.cards[cardKey("CZ", "tld:.cz")] = card(Array(4).fill([true, 2, 4]));
    const before = cardMastery(p.cards[cardKey("CZ", "tld:.cz")], NOW);
    p = applyAnswer(p, q, "CZ", false, false, clues, NOW);
    expect(p.confusions).toEqual({ "PL>CZ": 1 });
    expect(cardMastery(p.cards[cardKey("CZ", "tld:.cz")], NOW)).toBeLessThan(before);
    expect(topConfusion(p, "CZ")?.country).toBe("PL");
    expect(topConfusion(p, "PL")?.country).toBe("CZ");
  });
  it("verändert den alten Stand nicht und behält höchstens 8 Antworten", () => {
    const start = emptyProgress();
    let p = start;
    for (let i = 0; i < 12; i++) p = applyAnswer(p, q, "PL", true, false, clues, NOW);
    expect(start.cards).toEqual({});
    expect(p.cards[cardKey("PL", "tld:.pl")].history).toHaveLength(8);
  });
});

describe("Fotos", () => {
  const photo = (country: string) => ({ src: "x", kind: "photo" as const, author: "A", license: "CC0", source: "https://c", country });
  it("zeigt nur Fotos aus dem gefragten Land", () => {
    const c = { media: [photo("CH"), photo("LI")] };
    expect(photosFrom(c, "CH")).toHaveLength(1);
    expect(photosFrom(c, "DE")).toHaveLength(0);
  });
});

describe("Runde", () => {
  it("fragt immer nach einem Land", () => {
    for (let n = 1; n < 20; n++) for (const mode of ["learn", "quiz"] as const)
      for (const s of planSession({ mode, countries: ["BR"] }, { countries, clues }, emptyProgress(), NOW, seeded(n))) if (s.kind === "question") {
        expect(s.question.answer).toBe(s.question.country);
        expect(s.question.options.every((o) => countries.some((c) => c.code === o))).toBe(true);
      }
  });
  it("stellt jedes neue Merkmal zuerst vor", () => {
    const steps = planSession({ mode: "learn", countries: ["CH", "DE"] }, data, emptyProgress(), NOW, seeded(5));
    const shown = new Set<string>();
    for (const s of steps) if (s.kind === "intro") shown.add(cardKey(s.country, s.clueId)); else expect(shown.has(cardKey(s.question.country, s.question.clueId))).toBe(true);
    expect(steps.filter((s) => s.kind === "question").length).toBeLessThanOrEqual(ROUND);
  });
  it("nimmt fällige Karten zuerst", () => {
    let p = emptyProgress();
    p = applyAnswer(p, { clueId: "script:pl", country: "PL", level: 1, options: ["PL", "BR", "JP"], answer: "PL", shot: 0 }, "PL", true, false, clues, NOW);
    const steps = planSession({ mode: "learn", countries: ["PL"] }, data, p, later(60), seeded(6));
    expect(steps.some((s) => s.kind === "question" && s.question.clueId === "script:pl")).toBe(true);
  });
  it("liefert für jedes Land eine spielbare Runde", () => {
    for (const c of countries) for (const mode of ["learn", "quiz"] as const)
      expect(planSession({ mode, countries: [c.code] }, data, emptyProgress(), NOW, seeded(7)).filter((s) => s.kind === "question").length, `${c.code} ${mode}`).toBeGreaterThanOrEqual(3);
  });
  it("mischt bei einem einzelnen Land andere Länder als richtige Antwort dazu", () => {
    for (const mode of ["learn", "quiz"] as const) for (let seed = 1; seed <= 20; seed++) {
      const qs = planSession({ mode, countries: ["BR"] }, data, emptyProgress(), NOW, seeded(seed)).flatMap((s) => (s.kind === "question" ? [s.question] : []));
      const foreign = qs.filter((q) => q.answer !== "BR");
      expect(foreign.length, `${mode} ${seed}`).toBeGreaterThanOrEqual(4);
      expect(qs.some((q) => q.country === "BR")).toBe(true);
      expect(foreign.every((q) => q.options.includes("BR"))).toBe(true);
    }
  });
  it("enthält nur Staaten, keine Gebiete, die zu einem anderen Staat gehören", () => {
    const codes = countries.map((c) => c.code), all = JSON.stringify([countries, clues]);
    for (const x of TERRITORIES) { expect(codes).not.toContain(x); expect(all.includes(`"${x}"`), x).toBe(false); }
    expect(countries.filter((c) => c.continent === "oceania").map((c) => c.code).sort()).toEqual(["AU", "NZ"]);
  });
  it("enthält weder Landesvorwahlen noch Postleitzahlen", () => {
    const regions = JSON.parse(readFileSync("src/generated/regions.json", "utf8")).clues as { category: string }[];
    expect([...clues, ...regions].filter((c) => ["phone-code", "postal"].includes(c.category))).toEqual([]);
  });
  it("fragt die Internet-Endung nur auf Wunsch oder wenn es sonst fast nichts gibt", () => {
    const kinds = (code: string, category?: "tld") => new Set(planSession({ mode: "quiz", countries: [code], category }, data, emptyProgress(), NOW, seeded(4)).flatMap((s) => (s.kind === "question" ? [clues.find((c) => c.id === s.question.clueId)!.category] : [])));
    for (const code of ["BR", "CH", "JP"]) { expect(kinds(code).has("tld")).toBe(false); }
    expect(kinds("CH", "tld").has("tld")).toBe(true);
    for (const c of countries) expect(planSession({ mode: "learn", countries: [c.code] }, data, emptyProgress(), NOW, seeded(5)).length, c.code).toBeGreaterThan(3);
  });
  it("fragt weder Fahrseite noch Sonnenstand ab", () => {
    expect(clues.filter((c) => /^(side|sun):/.test(c.id))).toEqual([]);
    for (const id of ["side:left", "side:right", "sun:north"]) expect(RETIRED.has(id)).toBe(true);
  });
  it("mischt bei grosser Auswahl nichts dazu", () => {
    const some = countries.slice(0, 12).map((c) => c.code);
    const steps = planSession({ mode: "quiz", countries: some }, data, emptyProgress(), NOW, seeded(3));
    expect(steps.every((s) => s.kind === "question" && some.includes(s.question.country))).toBe(true);
  });
  it("stellt Fehler in derselben Runde nochmals", () => {
    const p = emptyProgress(), steps = planSession({ mode: "quiz", countries: ["FR"] }, data, p, NOW, seeded(8)), first = steps[0];
    if (first.kind !== "question") throw new Error("Frage erwartet");
    const more = requeue(steps, 0, first.question, data, p, NOW, seeded(9));
    expect(more).toHaveLength(steps.length + 1);
    expect(more.slice(1).some((s) => s.kind === "question" && s.question.clueId === first.question.clueId)).toBe(true);
  });
});

describe("Fortschritt pro Stufe", () => {
  const answer = (p: ReturnType<typeof emptyProgress>, level: Level) => applyAnswer(p, { clueId: "tld:.jp", country: "JP", level, options: ["JP", "KR", "CN", "TH"], answer: "JP", shot: 0 }, "JP", true, false, clues, NOW);
  it("trennt Karten und Rekorde und verliert beim Wechseln nichts", () => {
    const easy = answer(switchLevel(emptyProgress(), 1), 1); easy.highscores = { x: { score: 5, date: "" } };
    const pro = switchLevel(easy, 4);
    expect([pro.cards, pro.highscores, pro.settings.level]).toEqual([{}, {}, 4]);
    const both = answer(pro, 4), back = switchLevel(both, 1);
    expect([back.cards, back.highscores]).toEqual([easy.cards, easy.highscores]);
    expect(switchLevel(back, 4).cards).toEqual(both.cards);
    expect(parseProgress(JSON.stringify(back))).toEqual(back);
  });
  it("ordnet einen alten Spielstand der gewählten Stufe zu", () => {
    const { others: _, ...old } = answer(emptyProgress(), 2);
    for (const level of [0, 3] as const) {
      const p = parseProgress(JSON.stringify({ ...old, version: 1, settings: { ...old.settings, level } }));
      expect([p.cards, p.moved, p.others]).toEqual([old.cards, level, {}]);
      expect(switchLevel(p, 1).others[level]?.cards).toEqual(old.cards);
    }
  });
  it("erreicht auf jeder Stufe 100 %", () => {
    for (const level of [0, 1, 2, 3, 4] as const) {
      const p = switchLevel(emptyProgress(), level);
      for (const c of clues.filter((x) => x.countries.includes("CH"))) p.cards[cardKey("CH", c.id)] = card(Array(8).fill([true, level || 4, 20]));
      expect(countryMastery("CH", clues, p, NOW).percent, String(level)).toBe(100);
    }
  });
  it("löscht nur die gewählte oder alle Stufen", () => {
    const p = switchLevel(answer(switchLevel(emptyProgress(), 1), 1), 2), q = answer(p, 2);
    expect(resetProgress(q, false)).toMatchObject({ cards: {}, others: { 1: { cards: p.others[1]!.cards } } });
    expect(resetProgress(q, true)).toMatchObject({ cards: {}, others: {} });
  });
});

describe("Auswahl beim Lernen", () => {
  const pool = countries.filter((c) => c.coverage === "full").map((c) => c.code);
  const answered = (p: ReturnType<typeof emptyProgress>, steps: ReturnType<typeof planSession>, now: Date) => steps.reduce((q, s) => (s.kind === "question" ? applyAnswer(q, s.question, s.question.country, true, true, clues, now) : q), p);
  it("bringt, was sitzt, nicht vor seinem Termin und geht von selbst zu neuen Ländern weiter", () => {
    let p = emptyProgress(); const seen = new Set<string>();
    for (let n = 0; n < 40; n++) {
      const config = nextLesson(pool, data, p, NOW, seeded(n + 1)), steps = planSession(config, data, p, NOW, seeded(n + 1));
      const asked = steps.flatMap((s) => (s.kind === "question" ? [cardKey(s.question.country, s.question.clueId)] : []));
      expect(asked.length, String(n)).toBeGreaterThan(0);
      for (const k of asked) expect(p.cards[k]?.history.length ?? 0, k).toBeLessThan(6);
      expect(asked.filter((k) => !p.cards[k]).length, String(n)).toBeGreaterThan(0);
      config.countries.forEach((c) => seen.add(c)); p = answered(p, steps, NOW);
    }
    expect(seen.size).toBeGreaterThan(20);
  });
  it("bringt Fehler und Fälliges wieder, und lässt Platz für Neues", () => {
    const first = planSession({ mode: "learn", countries: ["PL", "CZ", "DE", "SK"], area: pool }, data, emptyProgress(), NOW, seeded(3));
    let p = answered(emptyProgress(), first, NOW);
    const q = first.flatMap((s) => (s.kind === "question" ? [s.question] : []))[0]!, key = cardKey(q.country, q.clueId);
    p = applyAnswer(p, q, "BR", false, false, clues, NOW);
    const keys = (now: Date) => planSession({ mode: "learn", countries: ["PL", "CZ", "DE", "SK"], area: pool }, data, p, now, seeded(4)).flatMap((s) => (s.kind === "question" ? [cardKey(s.question.country, s.question.clueId)] : []));
    expect(keys(NOW)).toContain(key);
    const late = keys(later(3000));
    expect(late.some((k) => p.cards[k])).toBe(true);
    expect(late.some((k) => !p.cards[k])).toBe(true);
  });
  it("geht immer weiter, auch wenn alles gelernt und nichts fällig ist, und wiederholt sich dabei nicht", () => {
    const few = ["CH", "AT", "DE", "LI", "IT", "FR", "BE", "NL"], round = (q: ReturnType<typeof emptyProgress>, n: number, now: Date) => planSession(nextLesson(few, data, q, now, seeded(n)), data, q, now, seeded(n));
    let p = emptyProgress(), n = 0; const at = () => new Date(NOW.getTime() + n * 60_000);
    while (!nextLesson(few, data, p, at(), seeded(1)).extra && n < 150) { p = answered(p, round(p, n, at()), at()); n++; }
    for (let k = 0; k < 30; k++) { p = answered(p, round(p, n, at()), at()); n++; }
    let last: string[] = []; const all = new Set<string>(), groups = new Set<string>();
    for (let k = 0; k < 12; k++) {
      const steps = round(p, n, at()), asked = steps.flatMap((s) => (s.kind === "question" ? [cardKey(s.question.country, s.question.clueId)] : []));
      expect(asked.length, String(k)).toBeGreaterThanOrEqual(8);
      expect(asked.filter((x) => last.includes(x)), String(k)).toEqual([]);
      last = asked; asked.forEach((x) => { all.add(x); groups.add(x.split("|")[0]); }); p = answered(p, steps, at()); n++;
    }
    expect(all.size).toBe(Object.keys(p.cards).length);
    expect(groups.size).toBeGreaterThan(4);
  });
});

describe("Spielstand", () => {
  it("übersteht Speichern und Laden", () => {
    const p = applyAnswer(emptyProgress(), { clueId: "tld:.jp", country: "JP", level: 4, options: [], answer: "JP", shot: 0 }, "JP", true, true, clues, NOW);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });
  it("ergänzt fehlende Felder älterer Stände", () => {
    const p = parseProgress(JSON.stringify({ version: 1, cards: {}, settings: { sound: false } }));
    expect(p.settings).toMatchObject({ sound: false, vibration: true, level: 0 });
    expect(p.highscores).toEqual({});
  });
  it("lehnt fremde und zu neue Dateien ab", () => {
    for (const bad of ["kein json", "{}", "null", JSON.stringify({ version: 3, cards: {} })]) expect(() => parseProgress(bad)).toThrow(ImportError);
  });
});

describe("Prüfskript", () => {
  const good: Clue = { ...clue("tld:.ch"), explanation: "Text", sources: ["https://example.org"], media: [] };
  it("findet Fehler", () => {
    const check = (part: Partial<Clue>) => validateContent(countries, [{ ...good, ...part }]).join();
    expect(check({ sources: [] })).toContain("Quelle fehlt");
    expect(check({ countries: ["ZZ"] })).toContain("unbekannter Ländercode");
    expect(check({ media: [{ src: "media/fehlt.svg", kind: "svg", author: "A", license: "B", source: "https://c" }] })).toContain("Bild fehlt");
    expect(check({ media: [{ src: "icon.svg", kind: "svg", author: "A", license: "", source: "https://c" }] })).toContain("ohne Lizenz");
    const photo = { src: "icon.svg", kind: "photo" as const, author: "A", license: "CC BY-SA 4.0", source: "https://c", country: "CH" };
    expect(check({ media: [photo] })).toBe("");
    expect(check({ media: [{ ...photo, country: "FR" }] })).toContain("falschem Land");
    expect(check({ media: [{ ...photo, license: "All rights reserved" }] })).toContain("Lizenz nicht erlaubt");
    expect(validateContent(countries, [good], ["a", "a"]).join()).toContain("ID doppelt");
  });
});

it("vergleicht Versionen", () => {
  expect(isNewer("v0.10.0", "0.9.3")).toBe(true);
  expect(isNewer("0.1.0", "0.1.0")).toBe(false);
  expect(isNewer("0.1.0", "0.2.0")).toBe(false);
});

it("findet das APK der neuen Version nur mit Prüfsumme", () => {
  const apk = { name: "MetaMap-0.2.0.apk", size: 84_400_000, digest: `sha256:${"a".repeat(64)}`, browser_download_url: "https://github.com/mollv1/x.apk" };
  expect(pickRelease({ tag_name: "v0.2.0", assets: [apk] }, "0.1.0")).toEqual({ version: "0.2.0", url: apk.browser_download_url, sha256: "a".repeat(64), megabytes: 84 });
  expect(pickRelease({ tag_name: "v0.2.0", assets: [apk] }, "0.2.0")).toBeNull();
  expect(pickRelease({ tag_name: "v0.2.0", assets: [{ ...apk, digest: null }] }, "0.1.0")).toBeNull();
  expect(pickRelease({}, "0.1.0")).toBeNull();
});

describe("Auswahl nach dem Vorbild der Profis", () => {
  const rounds = (cfg: Parameters<typeof planSession>[0], seeds = 20) => Array.from({ length: seeds }, (_, i) => planSession(cfg, { countries, clues }, emptyProgress(), NOW, seeded(i + 1)).flatMap((s) => (s.kind === "question" ? [s.question] : [])));
  it("fragt nichts ab, was die Schrift schon verrät", () => {
    for (const id of ["stop-sign:jp", "stop-sign:th", "stop-sign:stop", "plate:eu"]) expect(clue(id)).toBeUndefined();
    expect(clues.some((c) => (c.category as string) === "flag")).toBe(false);
  });
  it("zeigt Taxis und Kennzeichen nie als Zeichnung", () => {
    for (const c of clues.filter((x) => ["plate", "taxi"].includes(x.category))) expect(c.media.every((m) => m.kind === "photo"), c.id).toBe(true);
  });
  it("sagt bei jedem Strassenbild, was darauf zu sehen ist", () => {
    const scenes = clues.filter((x) => x.category === "scene");
    for (const c of scenes) { expect(c.media.length, c.id).toBeGreaterThanOrEqual(4); for (const m of c.media) expect(m.shows, `${c.id} ${m.source}`).toBeTruthy(); }
  });
  it("zeigt jedes Car Meta als Zeichnung, dazu eine Fassung mit markiertem Merkmal", () => {
    const cars = clues.filter((x) => x.category === "car"), pictures = cars.map((c) => c.media.find((m) => m.kind === "svg"));
    expect(cars.length).toBeGreaterThan(20);
    for (const [i, m] of pictures.entries()) { expect(m?.src, cars[i].id).toBeTruthy(); expect(m?.marked, cars[i].id).toBeTruthy(); expect(m?.marked).not.toBe(m?.src); }
  });
  it("stellt Indien, Nepal und Bangladesch einander gegenüber", () => {
    const qs = rounds({ mode: "quiz", countries: ["IN"], category: "scene" }).flat();
    expect(qs.length).toBeGreaterThan(40);
    for (const q of qs) expect(q.options.filter((o) => ["IN", "NP", "BD", "LK", "PK", "BT"].includes(o)).length, q.options.join()).toBeGreaterThanOrEqual(3);
  });
  it("lässt in einem Kontinent nur Länder von dort zur Wahl, auf jeder Stufe", () => {
    for (const continent of ["europe", "asia", "africa", "north-america", "south-america", "oceania"]) {
      const area = countries.filter((c) => c.continent === continent).map((c) => c.code);
      for (const level of [1, 2, 3, 4] as const) {
        const p = emptyProgress(); p.settings.level = level;
        const qs = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => planSession({ mode: "quiz", countries: area, area }, { countries, clues }, p, NOW, seeded(n)).flatMap((s) => (s.kind === "question" ? [s.question] : [])));
        expect(qs.length, `${continent} ${level}`).toBe(80);
        for (const q of qs) {
          expect(q.options.length, q.clueId).toBeGreaterThanOrEqual(Math.min(3, area.length));
          expect(q.options.every((o) => area.includes(o)), `${continent} ${level} ${q.options.join()}`).toBe(true);
        }
        for (const q of qs) if (q.options.length < area.length) expect(q.options.filter((o) => appliesTo(clue(q.clueId), o))).toEqual([q.country]);
      }
    }
  });
  it("bleibt auch beim Lernen und nach Fehlern im gewählten Kontinent", () => {
    const area = countries.filter((c) => c.continent === "north-america").map((c) => c.code);
    for (const first of area) {
      const group = studyGroup(countries.filter((c) => area.includes(c.code)), (c) => (c === first ? 1 : 0), clues);
      const steps = planSession({ mode: "learn", countries: group, area }, { countries, clues }, emptyProgress(), NOW, seeded(6));
      const qs = steps.flatMap((s) => (s.kind === "question" ? [s.question] : []));
      expect(qs.length, first).toBeGreaterThanOrEqual(5);
      const again = requeue(steps, 0, qs[0], { countries, clues }, emptyProgress(), NOW, seeded(7), area).flatMap((s) => (s.kind === "question" ? [s.question] : []));
      for (const q of again) expect(q.options.length && q.options.every((o) => area.includes(o)), `${first} ${q.options.join()}`).toBe(true);
    }
  });
  it("stellt eine Lernrunde aus Ländern zusammen, die sich ähnlich sehen", () => {
    const group = (code: string) => studyGroup(countries, (c) => (c === code ? 1 : 0), clues).sort();
    expect(group("NO")).toEqual(expect.arrayContaining(["NO", "SE", "FI"]));
    expect(group("PL")).toEqual(expect.arrayContaining(["PL", "CZ", "SK", "HU"]));
    expect(group("TH")).toEqual(expect.arrayContaining(["TH", "LA", "KH", "VN"]));
    expect(group("BR")).toEqual(expect.arrayContaining(["BR", "PY", "AR"]));
    for (const c of countries) expect(group(c.code)).toHaveLength(5);
  });
  it("wiederholt ein Strassenbild in einer Runde nur mit einem anderen Foto", () => {
    for (const qs of rounds({ mode: "quiz", countries: ["IN"], category: "scene" })) {
      const shown = qs.filter((q) => q.clueId === "scene:in").map((q) => { const all = photosFrom(clue(q.clueId), q.country); return all[Math.floor(q.shot * all.length)].src; });
      expect(new Set(shown).size).toBe(shown.length);
    }
  });
});

describe("Reihenfolge der Profis", () => {
  it("führt Vorwahl und Internet-Endung erst nach dem ein, was man auf der Strasse sieht", () => {
    for (const code of ["FR", "JP", "BR"]) {
      const steps = planSession({ mode: "learn", countries: [code] }, index, emptyProgress(), NOW, seeded(3));
      const intros = steps.flatMap((s) => (s.kind === "intro" && s.country === code ? [s.clueId] : []));
      expect(intros.length).toBeGreaterThan(0);
      expect(intros.filter((id) => /^tld:/.test(id))).toEqual([]);
    }
  });
});

describe("Regionen", () => {
  const data = JSON.parse(readFileSync("src/generated/regions.json", "utf8")) as { countries: { code: string; regions: Region[] }[]; clues: RegionClue[] };
  const of = (code: string) => ({ clues: data.clues.filter((c) => c.country === code), regions: data.countries.find((c) => c.code === code)!.regions });

  it("hat in jeder Auswahl genau eine richtige Antwort", () => {
    const random = seeded(7);
    for (const c of data.clues) for (const level of [1, 3] as const) for (let i = 0; i < 5; i++) {
      const { clues: own, regions } = of(c.country), q = regionQuestion(c, regions, level, random);
      if (!q.options.length) continue;
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      expect(q.options.filter((o) => isRegionCorrect(q, o, own))).toEqual([q.region]);
    }
  });

  it("zeigt ein Foto nur mit der Region, aus der es stammt", () => {
    const random = seeded(21);
    for (const c of data.clues.filter((x) => x.photos)) for (let i = 0; i < 6; i++) {
      const { regions } = of(c.country), q = regionQuestion(c, regions, 2, random);
      expect(c.photos!.find((p) => p.src === q.photo)!.region).toBe(q.region);
    }
  });

  it("lehrt in Japan zuerst die Masten und fragt im Quiz höchstens zwei Zahlen", () => {
    const { clues: own, regions } = of("JP"), category = (id: string) => own.find((c) => c.id === id)!.category;
    const learn = planRegions("learn", own, regions, emptyProgress(), NOW, seeded(8));
    expect(learn.flatMap((s) => (s.kind === "intro" ? [category(s.clueId)] : []))).toEqual(Array(NEW_MOST).fill("pole"));
    for (let n = 1; n < 20; n++) {
      const quiz = planRegions("quiz", own, regions, emptyProgress(), NOW, seeded(n));
      expect(quiz).toHaveLength(REGION_ROUND);
      expect(quiz.filter((s) => s.kind === "question" && category(s.question.clueId) === "phone").length).toBeLessThanOrEqual(2);
    }
  });

  it("fragt in Brasilien und Russland mehr Vorwahlen, zuerst die grobe erste Ziffer", () => {
    for (const code of ["BR", "RU"]) {
      const { clues: own, regions } = of(code), phones = own.filter((c) => c.category === "phone");
      const quiz = planRegions("quiz", own, regions, emptyProgress(), NOW, seeded(6));
      expect(quiz.filter((s) => s.kind === "question" && own.find((c) => c.id === s.question.clueId)!.category === "phone")).toHaveLength(4);
      const intros = planRegions("learn", phones, regions, emptyProgress(), NOW, seeded(6)).flatMap((s) => (s.kind === "intro" ? [phones.find((c) => c.id === s.clueId)!.text] : []));
      expect(intros.filter((x) => x!.includes("x")).length).toBeGreaterThanOrEqual(3);
    }
    expect(of("BR").clues.filter((c) => /^\(\d\d\)$/.test(c.text ?? ""))).toHaveLength(67);
  });

  it("hat zu jeder Landschaft ein Foto oder eine Zeichnung", () => {
    expect(data.clues.filter((c) => c.category === "landscape" && !c.photos && !c.drawing).map((c) => c.id)).toEqual([]);
  });

  it("grenzt die Auswahl auf der Karte je nach Stufe ein", () => {
    const random = seeded(4), sizes = (code: string) => { const { clues: own, regions } = of(code); return ([1, 2, 3, 4] as const).map((l) => { const q = regionQuestion(own[0], regions, l, random)!; expect(q.options.length === 0 || q.options.includes(q.region)).toBe(true); return q.options.length; }); };
    expect([1, 2, 3, 4].map((l) => mapChoices(l as Level, 47))).toEqual([4, 8, 16, 47]);
    expect([1, 2, 3, 4].map((l) => mapChoices(l as Level, 9))).toEqual([4, 5, 7, 9]);
    expect(sizes("JP")).toEqual([4, 8, 16, 0]);
    for (const c of data.clues) for (const l of [1, 2, 3] as const) { const { clues: own, regions } = of(c.country), q = regionQuestion(c, regions, l, random)!; if (q.options.length) expect(q.options.filter((o) => isRegionCorrect(q, o, own))).toEqual([q.region]); }
  });

  it("lehrt die Lage aller Regionen und fragt immer nach einer Region", () => {
    for (const { code, regions } of data.countries) {
      const places = regions.map((r) => placeClue(code, r));
      expect(new Set([...places, ...data.clues].map((c) => c.id)).size).toBe(places.length + data.clues.length);
      for (const level of [0, 1, 2, 3, 4] as const) for (const mode of ["learn", "quiz"] as const) {
        const p = { ...emptyProgress(), settings: { ...emptyProgress().settings, level } }, steps = planRegions(mode, places, regions, p, NOW, seeded(6));
        const asked = steps.flatMap((s) => (s.kind === "question" ? [s.question] : []));
        expect(asked.length).toBeGreaterThanOrEqual(Math.min(8, regions.length));
        for (const q of asked) {
          const home = regions.find((r) => r.code === q.region)!;
          expect(q.options.length ? q.options.filter((o) => isRegionCorrect(q, o, places)) : [q.region]).toEqual([q.region]);
          expect([home.name, home.sign, home.short]).toContain(q.show?.text);
        }
      }
    }
  });

  it("kennt die Nachbarn in beide Richtungen", () => {
    const { regions } = of("DE"), near = (c: string) => regions.find((r) => r.code === c)!.near;
    expect(near("DE-BY").sort()).toEqual(["DE-BW", "DE-HE", "DE-SN", "DE-TH"]);
    for (const { regions: all } of data.countries) for (const r of all) for (const x of r.near) expect(all.find((y) => y.code === x)!.near).toContain(r.code);
  });

  it("fragt zu jeder Stadt nach ihrer Region", () => {
    const cities = JSON.parse(readFileSync("src/generated/cities.json", "utf8")) as Record<string, City[]>, random = seeded(12);
    expect(Object.keys(cities).length).toBeGreaterThan(60);
    // Die grössten Schweizer Städte nach amtlicher Zahl, danach die Hauptorte kleiner Kantone.
    expect(cities.CH.slice(0, 8).map((c) => c.name)).toEqual(["Zürich", "Genève", "Basel", "Lausanne", "Bern", "Winterthur", "Luzern", "St. Gallen"]);
    expect(cities.CH.length).toBeGreaterThan(100);
    expect(new Set(cities.CH.map((c) => c.region)).size).toBe(26);
    const sf = cities.US.find((c) => c.name === "San Francisco")!;
    expect(sf.region).toBe("US-CA");
    expect(cities.US.find((c) => c.name === "New York")!.region).toBe("US-NY");
    for (const [code, list] of Object.entries(cities)) {
      const { regions } = of(code), all = list.map((c) => cityClue(code, c));
      expect(list.length).toBeGreaterThanOrEqual(5);
      for (const c of all) for (const level of [1, 2, 3, 4] as const) {
        const q = regionQuestion(c, regions, level, random);
        expect(q.region).toBe(c.regions[0]);
        expect(q.options.length ? q.options.filter((o) => isRegionCorrect(q, o, all)) : [q.region]).toEqual([q.region]);
      }
      const learn = planRegions("learn", all, regions, emptyProgress(), NOW, seeded(3)), intros = learn.flatMap((s) => (s.kind === "intro" ? [s.clueId] : []));
      expect(intros).toEqual(all.slice(0, NEW_MOST).map((c) => c.id));
    }
  });

  it("nimmt auf der Karte jede Region an, in der das Merkmal vorkommt", () => {
    const { clues: own, regions } = of("IN"), c = own.find((x) => x.id === "region:IN:script:bn")!;
    const q = regionQuestion(c, regions, 1, seeded(2))!;
    for (const r of regions) expect(isRegionCorrect(q, r.code, own)).toBe(holdsIn(c, r.code));
    expect(isRegionCorrect(q, "IN-TN", own)).toBe(false);
  });

  it("plant für jedes Land Runden mit Einführung vor der ersten Frage", () => {
    for (const { code } of data.countries) {
      const { clues: own, regions } = of(code), seen = new Set<string>(), p = emptyProgress();
      if (!own.length) continue; // nur Lage und Städte
      const learn = planRegions("learn", own, regions, p, NOW, seeded(3)), quiz = planRegions("quiz", own, regions, p, NOW, seeded(4));
      for (const s of learn) if (s.kind === "intro") seen.add(s.clueId); else expect(seen.has(s.question.clueId)).toBe(true);
      expect(learn.filter((s) => s.kind === "question").length).toBeGreaterThanOrEqual(Math.min(5, own.length * 2)); // Lesotho hat nur zwei Merkmale
      expect(quiz.length).toBe(Math.min(REGION_ROUND, own.length));
    }
  });

  it("erreicht 100 %, auch einen Tag nach lauter richtigen Antworten, aber nicht mit einer Lücke", () => {
    const { regions } = of("DE"), own = regions.map((r) => placeClue("DE", r)), p = emptyProgress();
    for (const c of own) p.cards[cardKey("DE", c.id)] = card(Array(8).fill([true, 4, 16]));
    expect(regionMastery(own, p, later(1)).percent).toBe(100);
    p.cards[cardKey("DE", own[0]!.id)] = card([[true, 4, 16]]);
    expect(regionMastery(own, p, NOW).percent).toBeLessThan(100);
  });

  it("lernt Regionen, Städte, Merkmale und Unterkategorien bis 100 % und ruht dann bis zum Termin", () => {
    const de = of("DE"), br = of("BR"), ch = of("CH"), cities = JSON.parse(readFileSync("src/generated/cities.json", "utf8")) as Record<string, City[]>;
    const sets: [string, RegionClue[], Region[]][] = [["Regionen", de.regions.map((r) => placeClue("DE", r)), de.regions], ["Städte", cities.CH.map((c) => cityClue("CH", c)), ch.regions], ["Merkmale", de.clues, de.regions], ["Vorwahl", ofKind(br.clues, "phone"), br.regions]];
    for (const [name, own, regions] of sets) for (const level of [0, 2] as const) {
      const at = `${name} Stufe ${level}`, country = own[0]!.country; let p = emptyProgress(), rounds = 0;
      p = { ...p, settings: { ...p.settings, level } };
      const now = () => new Date(NOW.getTime() + rounds * 60_000), plan = () => planRegions("learn", own, regions, p, now(), seeded(rounds + 1)).flatMap((s) => (s.kind === "question" ? [s.question] : []));
      while (regionMastery(own, p, now()).percent < 100) {
        const asked = plan();
        expect(asked.length, at).toBeGreaterThan(0);
        for (const q of asked) p = applyRegionAnswer(p, q, country, true, true, regions.length, now());
        expect(++rounds, at).toBeLessThan(own.length + 5);
      }
      // Alles gelernt: Es geht reihum weiter, nie zweimal hintereinander dasselbe.
      let last: string[] = []; const all = new Set<string>();
      for (let k = 0; k < Math.ceil(own.length / REGION_ROUND) + 1; k++) {
        const asked = plan(), ids = asked.map((q) => q.clueId);
        expect(ids.length, at).toBe(Math.min(REGION_ROUND, own.length));
        if (own.length >= 2 * REGION_ROUND) expect(ids.filter((x) => last.includes(x)), at).toEqual([]);
        last = ids; ids.forEach((x) => all.add(x));
        for (const q of asked) p = applyRegionAnswer(p, q, country, true, true, regions.length, now());
        rounds++;
      }
      expect(all.size, at).toBe(own.length);
      const q = regionQuestion(own[0]!, regions, 2, seeded(1)); p = applyRegionAnswer(p, q, country, false, false, regions.length, now());
      expect(plan().map((x) => x.clueId), at).toContain(q.clueId);
    }
  });
  it("zeigt den Lernstand auf jeder Stufe in der richtigen Farbe: rot nach Fehlern, dann mit jeder richtigen Antwort grüner", () => {
    const { regions } = of("CH"), c = placeClue("CH", regions[0]!), order = ["red", "orange", "yellow", "lime", "green", "gold"];
    for (const level of [0, 1, 2, 3, 4] as const) {
      let p = switchLevel(emptyProgress(), level); const look = () => { const m = regionMastery([c], p, NOW); return band(m.percent, m.learned); };
      expect(look()).toBe("new");
      const tap = (ok: boolean) => { const q = regionQuestionFor(c, regions, p, NOW, seeded(1), "learn"); p = applyRegionAnswer(p, q, "CH", ok, ok, regions.length, NOW); return look(); };
      expect(tap(false), String(level)).toBe("red");
      const seen = Array.from({ length: 6 }, () => order.indexOf(tap(true)));
      expect(seen, String(level)).toEqual([...seen].sort((a, b) => a - b));
      expect(seen.at(-1), String(level)).toBe(5);
      p = switchLevel(p, level === 4 ? 1 : 4);
      expect(look(), "andere Stufe").toBe("new");
    }
  });
  it("fragt mit einer Unterkategorie nur diese ab, im Quiz bis zur vollen Runde", () => {
    const { clues: own, regions } = of("BR"), phones = ofKind(own, "phone");
    expect(ofKind(own)).toEqual(own);
    expect(KINDS.flatMap((k) => ofKind(own, k)).length).toBe(own.length);
    for (const mode of ["learn", "quiz"] as const) {
      const steps = planRegions(mode, phones, regions, emptyProgress(), NOW, seeded(6)), ids = steps.map((s) => (s.kind === "intro" ? s.clueId : s.question.clueId));
      expect(ids.every((id) => phones.some((c) => c.id === id))).toBe(true);
      if (mode === "quiz") expect(steps.length).toBe(REGION_ROUND);
    }
    expect(new Set([undefined, ...KINDS].map((k) => regionScoreKey("BR", "clues", k))).size).toBe(KINDS.length + 1);
  });

  it("verbucht Antworten, ohne die Beherrschung des Landes zu verändern", () => {
    const { clues: own, regions } = of("BR"), q = regionQuestion(own[0], regions, 2, seeded(5))!;
    const p = applyRegionAnswer(emptyProgress(), q, "BR", true, false, regions.length, NOW);
    expect(regionMastery(own, p, NOW).learned).toBe(1);
    expect(countryMastery("BR", clues, p, NOW)).toEqual(countryMastery("BR", clues, emptyProgress(), NOW));
  });
});

describe("Fehler üben", () => {
  const codes = countries.map((c) => c.code);
  const start = planSession({ mode: "learn", countries: ["PL", "CZ", "DE"] }, data, emptyProgress(), NOW, seeded(5)).flatMap((s) => (s.kind === "question" ? [s.question] : [])).slice(0, 3);
  const wrong = start.reduce((p, q) => applyAnswer(p, q, "BR", false, false, clues, NOW), emptyProgress());
  const keys = start.map((q) => cardKey(q.country, q.clueId));
  it("sammelt falsche Antworten und fragt genau diese ab", () => {
    expect([...mistakes(wrong, codes, clues)].sort()).toEqual([...new Set(keys)].sort());
    const asked = planSession(practice(keys), data, wrong, later(1), seeded(9)).flatMap((s) => (s.kind === "question" ? [cardKey(s.question.country, s.question.clueId)] : []));
    expect([...new Set(asked)].sort()).toEqual([...new Set(keys)].sort());
  });
  it("vergisst einen Fehler nach der richtigen Antwort und achtet auf den Kontinent", () => {
    const right = applyAnswer(wrong, start[0], start[0].country, true, false, clues, later(1));
    expect(mistakes(right, codes, clues)).not.toContain(keys[0]);
    expect(mistakes(wrong, ["BR"], clues)).toEqual([]);
  });
});

describe("Fortschritt und Runden im Kontinent", () => {
  const areas = ["europe", "asia", "africa", "north-america", "south-america", "oceania"].map((a) => countries.filter((c) => c.continent === a && c.coverage === "full").map((c) => c.code));

  it("erreicht 100 %, wenn alles richtig ist, was im Kontinent gefragt wird", () => {
    for (const area of areas) for (const code of area) {
      const p = emptyProgress();
      for (const c of clues) if (c.countries.includes(code) && tellsApart(c, area)) p.cards[cardKey(code, c.id)] = card([[true, 4, 9], [true, 4, 9], [true, 4, 9], [true, 4, 9]]);
      expect(countryMastery(code, clues, p, NOW, undefined, area).percent, code).toBe(100);
    }
  });

  it("stellt in jeder Kategorie Fragen, die es im Kontinent gibt", () => {
    for (const area of areas) for (const category of new Set(clues.map((c) => c.category))) {
      if (!clues.some((c) => c.category === category && c.countries.some((x) => area.includes(x)) && tellsApart(c, area))) continue;
      expect(planSession({ mode: "quiz", countries: area, category, area }, data, emptyProgress(), NOW, seeded(3)).length, `${category} ${area[0]}`).toBeGreaterThan(0);
    }
  });

  it("übt Fehler auch bei der Internet-Endung und lässt weg, was im Kontinent nie gefragt wird", () => {
    const quiz = planSession({ mode: "quiz", countries: ["CH", "DE"], category: "tld" }, data, emptyProgress(), NOW, seeded(2)).flatMap((s) => (s.kind === "question" ? [s.question] : []));
    expect(planSession(practice(quiz.map((q) => cardKey(q.country, q.clueId))), data, emptyProgress(), NOW, seeded(2)).length).toBeGreaterThan(0);
    const south = areas[4], common = clues.find((c) => c.countries.includes("PY") && !tellsApart(c, south))!, p = emptyProgress();
    p.cards[cardKey("PY", common.id)] = card([[false, 1, 4]]);
    expect(mistakes(p, ["PY"], clues, common.category)).toHaveLength(1);
    expect(mistakes(p, ["PY"], clues, common.category, south)).toHaveLength(0);
  });

  it("füllt ein Quiz auch, wenn eine Kategorie nur wenige Merkmale hat", () => {
    expect(planSession({ mode: "quiz", countries: countries.map((c) => c.code), category: "taxi" }, data, emptyProgress(), NOW, seeded(5))).toHaveLength(ROUND);
  });

  it("findet die Fehler in den Regionen, das Älteste zuerst", () => {
    const region = JSON.parse(readFileSync("src/generated/regions.json", "utf8")).clues.filter((c: RegionClue) => c.country === "BR").slice(0, 3) as RegionClue[], p = emptyProgress();
    p.cards[cardKey("BR", region[0].id)] = card([[true, 1, 4]]);
    p.cards[cardKey("BR", region[1].id)] = card([[true, 1, 4], [false, 1, 4]]);
    expect(regionMistakes(region, p)).toEqual([region[1].id]);
  });
});
