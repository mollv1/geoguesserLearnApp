import { useMemo } from "react";
import { clueRef, CLUES, country, DATA } from "../data";
import { band, cardKey, countryMastery } from "../engine/mastery";
import type { Progress } from "../engine/progress";
import { nextLesson, practice, type SessionConfig } from "../engine/session";
import { t } from "../i18n";
import { WorldMap } from "../map/WorldMap";
import { allMastery, BAND_COLOR, masteryPaint } from "../ui/colors";
import { ClueMedia, pickPhoto } from "../ui/ClueMedia";
import { Gear } from "../ui/Gear";
import { useApp } from "../ui/state";

export type Missed = { country: string; clueId: string; given: string };
const STEPS = [[20, "orange"], [40, "yellow"], [60, "lime"], [80, "green"], [100, "gold"]] as const;

export function Result({ config, before, score, best, right, asked, missed }: { config: SessionConfig; before: Progress; score: number; best: number; right: number; asked: number; missed: Missed[] }) {
  const { progress, play, back } = useApp();
  const { changes, paint, focus } = useMemo(() => {
    const now = new Date();
    const changes = config.countries.map((c) => ({ code: c, from: countryMastery(c, CLUES, before, now), to: countryMastery(c, CLUES, progress, now) }))
      .filter((x) => x.to.percent !== x.from.percent).sort((a, b) => Math.abs(b.to.percent - b.from.percent) - Math.abs(a.to.percent - a.from.percent));
    const paint = masteryPaint(allMastery(progress, now), false);
    for (const c of changes) if (paint.has(c.code)) paint.set(c.code, { ...paint.get(c.code)!, alpha: 1, ring: c.to.percent > c.from.percent ? "#0a4fa3" : "#7c1f16" });
    const areas = new Set(config.countries.map((c) => country(c).continent));
    return { changes, paint, focus: config.countries.length === 1 ? config.countries[0] : areas.size === 1 ? [...areas][0] : "all" };
  }, [config, before, progress]);

  const goal = changes.filter((c) => c.to.percent < 100).map((c) => {
    const [limit, name] = STEPS.find(([l]) => l > c.to.percent)!;
    // Eine richtige Antwort hebt eine Karte grob um ein Viertel an.
    const perAnswer = 22 / Math.max(1, c.to.total);
    return { code: c.code, name, n: Math.max(1, Math.ceil((limit - c.to.percent) / perAnswer)) };
  }).sort((a, b) => a.n - b.n)[0];
  // Beim Lernen geht es mit dem weiter, was jetzt dran ist, nicht nochmals mit denselben Ländern.
  const lesson = useMemo(() => (config.pool ? nextLesson(config.pool, DATA, progress, new Date(), Math.random, config.category, config.area) : null), [config, progress]);
  const record = config.mode === "quiz" && score > best && score > 0;
  return (
    <main className="play result">
      <div className="result-map"><WorldMap paint={paint} focus={focus} label={t.home.mapLabel} /></div>
      <section className="result-body">
        <div className="result-head"><h1>{record ? t.result.record : t.result.title}</h1><Gear /></div>
        {config.mode === "quiz" && <p className={`big${record ? " is-record" : ""}`}><b>{score}</b> {t.result.points}</p>}
        <p>{t.result.correct(right, asked)}</p>
        <ul className="changes">{changes.slice(0, 4).map((c) => (
          <li key={c.code}><i style={{ background: BAND_COLOR[band(c.to.percent, c.to.learned) as keyof typeof BAND_COLOR] }} /><span>{country(c.code).name}</span><b>{c.from.percent}% → {c.to.percent}%</b></li>
        ))}</ul>
        {goal && <p className="goal">{t.result.goal(goal.n, country(goal.code).name, t.result.bands[goal.name])}</p>}
        {missed.length > 0 && <>
          <h2>{t.result.missed}</h2>
          <button type="button" className="btn btn-main" onClick={() => play(practice(missed.map((m) => cardKey(m.country, m.clueId)), config.area), true)}>{t.result.practice(missed.length)}</button>
          <ul className="missed">{missed.map((m) => { const clue = clueRef(m.clueId); return (
            <li key={cardKey(m.country, m.clueId)}><ClueMedia clue={clue} alt="" small photo={pickPhoto(clue, m.country, 0)} /><span><b>{country(m.country).name}</b>{clue.title}<small>{t.result.tapped(country(m.given).name)}</small></span></li>); })}</ul>
        </>}
        {lesson?.next && <p className="note">{t.learn.done(lesson.next)}</p>}
        <div className="dock-main">
          <button type="button" className={missed.length ? "btn btn-alt" : "btn btn-main"} onClick={() => play(lesson?.config ?? config, true)}>{lesson ? (lesson.next ? t.learn.extra : t.home.continue) : t.result.again}</button>
          <button type="button" className="btn btn-alt" onClick={back}>{t.result.toMap}</button>
        </div>
      </section>
    </main>
  );
}
