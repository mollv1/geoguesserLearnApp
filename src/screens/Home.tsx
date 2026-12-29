import { useMemo, useState } from "react";
import type { Category, Continent } from "../../content/types";
import { CATEGORIES, clueRef, CLUES, COUNTRIES, country, isClue } from "../data";
import { inLessons } from "../engine/questions";
import { studyGroup } from "../engine/similar";
import { mistakes, practice } from "../engine/session";
import { isDue } from "../engine/srs";
import { t } from "../i18n";
import { WorldMap } from "../map/WorldMap";
import { allMastery, BAND_COLOR, masteryPaint } from "../ui/colors";
import { LevelPicker } from "../ui/LevelPicker";
import { useApp } from "../ui/state";
import { Tabs } from "../ui/Tabs";
import { CountrySheet } from "./CountrySheet";

const CONTINENTS = ["all", "europe", "asia", "africa", "north-america", "south-america", "oceania"] as const;
const saved: { area: Continent | "all"; category: Category | "" } = { area: "all", category: "" };

export function Home({ selected }: { selected?: string }) {
  const { progress, go, play } = useApp();
  const [area, setArea] = useState(saved.area);
  const [category, setCategory] = useState(saved.category);
  saved.area = area; saved.category = category;
  const mastery = useMemo(() => allMastery(progress, new Date(), category || undefined), [progress, category]);
  const paint = useMemo(() => {
    const m = masteryPaint(mastery, progress.settings.percentages);
    if (selected && m.has(selected)) m.set(selected, { ...m.get(selected)!, alpha: 1, ring: "#0a4fa3" });
    return m;
  }, [mastery, progress.settings.percentages, selected]);

  const inArea = COUNTRIES.filter((c) => (area === "all" || c.continent === area) && mastery.has(c.code) && (progress.settings.partial || c.coverage === "full"));
  const started = inArea.filter((c) => mastery.get(c.code)!.learned > 0).length;

  /** Das wichtigste Land (Fälliges, dann Angefangenes, dann Neues) und dazu die Länder, die ihm am ähnlichsten sehen. */
  const best = (): string[] => {
    const now = new Date();
    const due = new Map<string, number>();
    for (const [k, c] of Object.entries(progress.cards)) if (country(k.split("|")[0]) && isDue(c.srs, now) && isClue(k.split("|")[1]) && inLessons(clueRef(k.split("|")[1]), k.split("|")[0], CLUES)) { const code = k.split("|")[0]; due.set(code, (due.get(code) ?? 0) + 1); }
    const start = ["CH", "DE", "FR", "IT", "ES", "PL", "JP", "BR", "US", "AU"];
    const rank = (code: string) => { const m = mastery.get(code)!; return (due.get(code) ?? 0) * 20 + (m.learned && m.learned < m.total ? 60 - m.percent / 2 : 0) + (start.includes(code) ? 25 : 0) + Math.min(12, m.total); };
    return studyGroup(inArea, rank, CLUES);
  };
  const wrong = useMemo(() => mistakes(progress, inArea.map((c) => c.code), CLUES, category || undefined), [progress, area, category]);
  const cat = category || undefined, scope = area === "all" ? undefined : inArea.map((c) => c.code);

  return (
    <main className="home">
      <WorldMap paint={paint} focus={selected ?? area} onPick={(code) => go({ name: "country", code }, !!selected)} label={t.home.mapLabel} redraw={progress.settings.theme} />
      <header className="home-top">
        <div className="chips" role="group">
          {CONTINENTS.map((c) => <button key={c} type="button" className="chip" aria-pressed={area === c} onClick={() => setArea(c)}>{t.continents[c]}</button>)}
        </div>
        <select className="select" aria-label={t.home.categoryLabel} value={category} onChange={(e) => setCategory(e.target.value as Category | "")}>
          <option value="">{t.home.allCategories}</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{t.categories[c]}</option>)}
        </select>
      </header>
      {selected && mastery.has(selected) ? <CountrySheet key={selected} country={country(selected)} category={cat} mastery={mastery.get(selected)!} /> : (
        <section className="dock">
          <div className="legend">{Object.values(BAND_COLOR).map((c, i) => <span key={c}><i style={{ background: c }} />{t.home.legend[i]}</span>)}</div>
          <div className="dock-main">
            <button type="button" className="btn btn-main" disabled={!inArea.length} onClick={() => play({ mode: "learn", countries: best(), category: cat, area: scope })}>{t.home.continue}</button>
            <button type="button" className="btn btn-alt" disabled={!inArea.length} onClick={() => play({ mode: "quiz", countries: inArea.map((c) => c.code), category: cat, area: scope })}>{t.home.quiz}</button>
          </div>
          {wrong.length > 0 && <button type="button" className="btn btn-alt" onClick={() => play({ ...practice(wrong, scope), category: cat })}>{t.home.mistakes(wrong.length)}</button>}
          <LevelPicker short />
          <div className="dock-foot">
            <span>{t.home.summary(started, inArea.length)}</span>
            <button type="button" className="link" onClick={() => go({ name: "list" })}>{t.home.list}</button>
            <button type="button" className="link" onClick={() => go({ name: "settings" })}>{t.home.settings}</button>
          </div>
          <Tabs active="home" />
        </section>
      )}
    </main>
  );
}
