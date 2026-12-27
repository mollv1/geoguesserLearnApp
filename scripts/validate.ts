import { existsSync } from "node:fs";
import type { Clue, Country } from "../content/types";
import { buildQuestion, type QuestionType } from "../src/engine/questions";

export function validateContent(countries: Country[], clues: Clue[], ids: string[] = clues.map((c) => c.id), mediaRoot = "public/"): string[] {
  const errors: string[] = [];
  const known = new Set(countries.map((c) => c.code));
  const seen = new Set<string>();
  for (const id of ids) { if (seen.has(id)) errors.push(`${id}: ID doppelt`); seen.add(id); }
  for (const c of clues) {
    const e = (m: string) => errors.push(`${c.id}: ${m}`);
    if (!c.countries.length) e("kein Land");
    for (const code of [...c.countries, ...c.alsoIn]) if (!known.has(code)) e(`unbekannter Ländercode ${code}`);
    for (const code of c.alsoIn) if (c.countries.includes(code)) e(`${code} steht in countries und alsoIn`);
    if (!c.sources.length || c.sources.some((s) => !/^https:\/\//.test(s))) e("Quelle fehlt");
    if (!/^\d{4}-\d\d-\d\d$/.test(c.checkedAt)) e("Prüfdatum fehlt");
    if (!c.title || !c.explanation) e("Titel oder Erklärung fehlt");
    if (/ß/.test(c.explanation.replace(/\b(Das|das|kein) ß/gi, ""))) e("ß im Text");
    if (!c.media.length && !c.text) e("weder Bild noch Text");
    for (const m of c.media) {
      if (!m.license || !m.author || !m.source) e("Bild ohne Lizenz, Urheber oder Quelle");
      if (m.kind === "photo") {
        if (!m.country || !c.countries.includes(m.country)) e(`Foto aus falschem Land: ${m.source}`);
        if (!/^(CC BY(-SA)? \d|CC0|Gemeinfrei)/i.test(m.license)) e(`Lizenz nicht erlaubt: ${m.license}`);
      }
      if (!existsSync(mediaRoot + m.src)) e(`Bild fehlt: ${m.src}`);
    }
  }
  if (errors.length) return errors;
  // Jede mögliche Frage muss genau eine richtige Auswahl haben.
  for (const country of countries) for (const clue of clues.filter((c) => c.countries.includes(country.code) && c.confidence !== "unverified"))
    for (const type of ["image-to-country", "country-to-image"] as QuestionType[]) for (const level of [1, 3] as const) {
      const q = buildQuestion({ type, clue, country: country.code, level, countries, clues, random: Math.random });
      if (!q) continue;
      const right = q.options.filter((o) => q.type === "image-to-country"
        ? clue.countries.includes(o) || clue.alsoIn.includes(o)
        : (() => { const x = clues.find((k) => k.id === o)!; return x.countries.includes(country.code) || x.alsoIn.includes(country.code); })());
      if (right.length !== 1 || !right.includes(q.answer)) errors.push(`${clue.id}/${country.code}/${type}: ${right.length} richtige Antworten`);
    }
  return errors;
}
