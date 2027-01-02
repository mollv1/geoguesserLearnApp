import { describe, expect, it } from "vitest";
import { FOUND_IN } from "../content/known";
import { CLUES, COUNTRIES, DATA } from "../src/data";
import { buildCase, isUnsure, isFound, LEAST_OPTIONS, planPro, PRO_CHOICES, PRO_ROUND, proPoints, stillPossible } from "../src/engine/pro";
import { categoryIndex, isSafeDistractor } from "../src/engine/questions";

import { imageOf, pickPhoto } from "../src/ui/ClueMedia";

const seeded = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const full = COUNTRIES.filter((c) => c.coverage === "full");
const inArea = (area?: string) => full.filter((c) => !area || c.continent === area).map((c) => c.code);
const clue = (id: string) => CLUES.find((c) => c.id === id)!;

describe("Profi-Runde", () => {
  it("hat am Ende jedes Falls genau eine Lösung und schliesst nie ein Land aus, auf das das Merkmal zutrifft", () => {
    const known = categoryIndex(DATA.clues), random = seeded(5), all = inArea();
    for (const code of all) for (const level of [0, 1, 2, 3, 4] as const) {
      const item = buildCase(code, all, level, DATA, random);
      if (!item) continue;
      expect(item.options).toContain(code);
      expect(item.options.length).toBeGreaterThanOrEqual(LEAST_OPTIONS);
      expect(item.options.length).toBeLessThanOrEqual(PRO_CHOICES[level]);
      expect(new Set(item.clues.map((c) => clue(c.id).category)).size, "je Kategorie ein Merkmal").toBe(item.clues.length);
      for (const c of item.clues) {
        // Ein Landschaftsfoto schliesst kein Land sicher aus.
        expect(clue(c.id).category).not.toBe("scene");
        expect(clue(c.id).countries).toContain(code);
        expect(c.out.length).toBeGreaterThan(0);
        expect(c.out.filter((x) => isFound(clue(c.id), x)), `${code} ${c.id}`).toEqual([]);
      }
      for (const c of item.clues) expect(item.options.filter((x) => isUnsure(clue(c.id), x, known)), `${code} ${c.id} unsicher`).toEqual([]);
      expect(stillPossible(item, 0).length).toBe(item.options.length);
      expect(stillPossible(item, item.clues.length)).toEqual([code]);
    }
  });
  it("findet für fast jedes Land einen Fall und stellt volle Runden zusammen", () => {
    const random = seeded(9), all = inArea();
    const none = all.filter((code) => !Array.from({ length: 12 }, () => buildCase(code, all, 0, DATA, random)).some(Boolean));
    // Hier gibt es ausser dem Strassenbild zu wenig zu sehen, was sie unterscheidet.
    expect(none.filter((c) => !["MC", "LI", "MG", "PK", "XK"].includes(c))).toEqual([]);
    for (const area of [undefined, "europe", "asia", "africa", "north-america", "south-america"]) {
      const pool = inArea(area), round = planPro(pool, 0, DATA, random);
      expect(round.length, area).toBe(PRO_ROUND);
      expect(new Set(round.map((c) => c.country)).size).toBe(PRO_ROUND);
      for (const c of round) expect(c.options.every((o) => pool.includes(o))).toBe(true);
    }
  });
  it("gibt für frühe Antworten mehr Punkte, für falsche keine", () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => proPoints(true, n))).toEqual([100, 80, 60, 40, 20, 20]);
    expect(proPoints(false, 1)).toBe(0);
  });
  it("schliesst bei einer Schrift jedes Land aus, das sie nicht benutzt, auch Länder ohne eigene Sonderzeichen", () => {
    const known = categoryIndex(DATA.clues), left = (id: string) => COUNTRIES.filter((c) => !isSafeDistractor(DATA.clues.find((x) => x.id === id)!, c.code, known)).map((c) => c.code).sort();
    for (const [id, codes] of Object.entries({ is: ["IS"], vn: ["VN"], cz: ["CZ"], sk: ["SK"], lt: ["LT"], ee: ["EE"], georgian: ["GE"], sinhala: ["LK"], hebrew: ["IL", "PS"], devanagari: ["IN", "NP"], thai: ["TH"], hangul: ["KR"], kana: ["JP"], greek: ["CY", "GR"], pl: ["PL"], dk: ["DK", "NO"], bengali: ["BD", "IN"] })) expect(left(`script:${id}`), id).toEqual(codes);
  });
  it("zeigt nie ein Foto aus einem anderen Land", () => {
    for (const c of DATA.clues) for (const code of c.countries) {
      const image = imageOf(c, pickPhoto(c, code, 0.5));
      if (image?.kind === "photo") expect(image.country, `${c.id} ${code}`).toBe(code);
      expect(!!image || !!c.text, `${c.id} ${code}: weder Foto, Zeichnung noch Text`).toBe(true);
    }
  });
  it("kennt nur Merkmale und Länder der App als «kommt auch vor», und lässt bei einem Poller nur wenige Länder übrig", () => {
    const codes = new Set(COUNTRIES.map((c) => c.code));
    for (const [category, list] of Object.entries(FOUND_IN)) for (const [id, where] of Object.entries(list)) {
      expect(clue(`${category}:${id}`), `${category}:${id}`).toBeTruthy();
      for (const c of where.split(" ")) expect(codes.has(c), `${category}:${id} ${c}`).toBe(true);
    }
    for (const c of DATA.clues.filter((x) => x.category === "bollard")) expect(COUNTRIES.filter((x) => isFound(c, x.code)).length, c.id).toBeLessThanOrEqual(9);
  });
});
