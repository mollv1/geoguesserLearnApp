import { useMemo, useState } from "react";
import type { Category, Continent } from "../../content/types";
import { CATEGORIES, CLUES, COUNTRIES, countriesIn, country, DATA, hasLessons } from "../data";
import { LEAST_OPTIONS } from "../engine/pro";
import { mistakes, nextLesson, practice } from "../engine/session";
import { t } from "../i18n";
import { WorldMap } from "../map/WorldMap";
import { allMastery, masteryPaint } from "../ui/colors";
import { Gear } from "../ui/Gear";
import { Legend } from "../ui/Legend";
import { LevelPicker } from "../ui/LevelPicker";
import { useApp } from "../ui/state";
import { Tabs } from "../ui/Tabs";
import { CountrySheet } from "./CountrySheet";

const CONTINENTS = ["all", "europe", "asia", "africa", "north-america", "south-america", "oceania"] as const;
/** Bleibt gewählt, solange die App offen ist. */
export const saved: { area: Continent | "all"; category: Category | "" } = { area: "all", category: "" };

export function Home({ selected }: { selected?: string }) {
  const { progress, go, play } = useApp();
  const [area, setArea] = useState(saved.area);
  const [chosen, setCategory] = useState(saved.category);
  const partial = progress.settings.partial;
  const scope = useMemo(() => (area === "all" ? undefined : countriesIn(area, partial)), [area, partial]);
  const categories = useMemo(() => CATEGORIES.filter((c) => hasLessons(c, scope)), [scope]);
  // Hat die gewählte Kategorie in diesem Kontinent nichts zu unterscheiden, gelten alle Merkmale.
  const category = chosen && categories.includes(chosen) ? chosen : "";
  saved.area = area; saved.category = chosen;
  const mastery = useMemo(() => allMastery(progress, new Date(), category || undefined, scope), [progress, category, scope]);
  const paint = useMemo(() => {
    const m = masteryPaint(mastery, progress.settings.percentages);
    if (selected && m.has(selected)) m.set(selected, { ...m.get(selected)!, alpha: 1, ring: "#0a4fa3" });
    return m;
  }, [mastery, progress.settings.percentages, selected]);

  const inArea = COUNTRIES.filter((c) => (area === "all" || c.continent === area) && mastery.has(c.code) && (progress.settings.partial || c.coverage === "full"));
  const started = inArea.filter((c) => mastery.get(c.code)!.learned > 0).length;

  const wrong = useMemo(() => mistakes(progress, inArea.map((c) => c.code), CLUES, category || undefined, scope), [progress, scope, category, mastery]);
  const cat = category || undefined;
  // In Ozeanien gibt es nur zwei Länder, da lässt sich nichts eingrenzen.
  const canPro = inArea.length >= LEAST_OPTIONS;
  const lesson = () => nextLesson(inArea.map((c) => c.code), DATA, progress, new Date(), Math.random, cat, scope);

  return (
    <main className="home">
      <WorldMap paint={paint} focus={selected ?? area} onPick={(code) => go({ name: "country", code }, !!selected)} label={t.home.mapLabel} redraw={progress.settings.theme} />
      <header className="home-top">
        <div className="chips" role="group">
          {CONTINENTS.map((c) => <button key={c} type="button" className="chip" aria-pressed={area === c} onClick={() => setArea(c)}>{t.continents[c]}</button>)}
        </div>
        <div className="home-row"><select className="select" aria-label={t.home.categoryLabel} value={category} onChange={(e) => setCategory(e.target.value as Category | "")}>
          <option value="">{t.home.allCategories}</option>
          {categories.map((c) => <option key={c} value={c}>{t.categories[c]}</option>)}
        </select>{!selected && <Gear />}</div>
      </header>
      {selected && mastery.has(selected) ? <CountrySheet key={selected} country={country(selected)} category={cat} mastery={mastery.get(selected)!} /> : (
        <section className="dock">
          <Legend />
          <div className="dock-main">
            <button type="button" className="btn btn-main" disabled={!inArea.length} onClick={() => play(lesson())}>{t.home.continue}</button>
            <button type="button" className="btn btn-alt" disabled={!inArea.length} onClick={() => play({ mode: "quiz", countries: inArea.map((c) => c.code), category: cat, area: scope })}>{t.home.quiz}</button>
          </div>
          {(wrong.length > 0 || canPro) && <div className="dock-more">
            {canPro && <button type="button" className="btn btn-alt" onClick={() => go({ name: "pro", pool: inArea.map((c) => c.code), area, run: Date.now() })}>{t.pro.title}</button>}
            {wrong.length > 0 && <button type="button" className="btn btn-alt" onClick={() => play({ ...practice(wrong, scope), category: cat })}>{t.home.mistakes(wrong.length)}</button>}
          </div>}
          <LevelPicker short />
          <div className="dock-foot">
            <span>{t.home.summary(started, inArea.length)}</span>
            <button type="button" className="link" onClick={() => go({ name: "list" })}>{t.home.list}</button>
          </div>
          <Tabs active="home" />
        </section>
      )}
    </main>
  );
}
