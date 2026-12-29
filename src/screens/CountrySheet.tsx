import { useEffect, useState } from "react";
import type { Category, Clue, Country } from "../../content/types";
import { clueRef, country as byCode, loadClues, lookalikesOf } from "../data";
import { band, cardKey, cardMastery, type CountryMastery } from "../engine/mastery";
import { photosFrom } from "../engine/questions";
import { topConfusion } from "../engine/progress";
import { scoreKey } from "../engine/session";
import { t } from "../i18n";
import { ClueMedia, Examples, Explanation, pickPhoto } from "../ui/ClueMedia";
import { BAND_COLOR } from "../ui/colors";
import { LevelPicker } from "../ui/LevelPicker";
import { useApp } from "../ui/state";

export function CountrySheet({ country, category, mastery }: { country: Country; category?: Category; mastery: CountryMastery }) {
  const { progress, play, back } = useApp();
  const [clues, setClues] = useState<Clue[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { let on = true; void loadClues(country.code).then((c) => on && setClues(c)); return () => { on = false; }; }, [country.code]);
  const now = new Date();
  const mine = clues.filter((c) => !category || c.category === category);
  const learned = mine.map((c) => ({ c, m: cardMastery(progress.cards[cardKey(country.code, c.id)], now), seen: !!progress.cards[cardKey(country.code, c.id)] })).filter((x) => x.seen);
  const weakest = learned.sort((a, b) => a.m - b.m)[0]?.c;
  const confusion = topConfusion(progress, country.code);
  const quiz = { mode: "quiz" as const, countries: [country.code], category };
  const record = progress.highscores[scoreKey(quiz)]?.score;
  const group = lookalikesOf(country.code);
  const color = (p: number, l: number) => BAND_COLOR[band(p, l) as keyof typeof BAND_COLOR];

  return (
    <section className={`sheet${open ? " is-open" : ""}`} aria-label={country.name}>
      <div className="sheet-head">
        <h1 className="town">{country.name}</h1>
        <span className="percent" style={{ ["--c" as string]: color(mastery.percent, mastery.learned) }}>{mastery.percent}%</span>
        <button type="button" className="icon-btn" aria-label={t.country.close} onClick={back}>×</button>
      </div>
      <p className="muted">{t.country.learned(mastery.learned, mastery.total)}{record ? ` · ${t.country.record}: ${record} ${t.country.points}` : ""}</p>
      {country.coverage === "partial" && <p className="note">{t.country.partial}</p>}
      {mastery.learned > 0 && mastery.memory < 0.8 && <p className="note">{t.country.fading}</p>}
      <div className="dock-main">
        <button type="button" className="btn btn-main" onClick={() => play({ mode: "learn", countries: [country.code], category })}>{t.country.learn}</button>
        <button type="button" className="btn btn-alt" onClick={() => play(quiz)}>{t.country.quiz}</button>
      </div>
      <LevelPicker />
      {group && <button type="button" className="btn btn-alt btn-duel" onClick={() => play({ mode: "learn", duel: true, countries: Object.keys(group.tell), category })}>{t.country.duel}</button>}
      <dl className="facts">
        <div><dt>{t.country.weakest}</dt><dd>{weakest ? t.categories[weakest.category] : t.country.none}</dd></div>
        <div><dt>{t.country.confusion}</dt><dd>{confusion && byCode(confusion.country) ? byCode(confusion.country).name : t.country.none}</dd></div>
      </dl>
      <ul className="bars">
        {[...mastery.byCategory].map(([c, p]) => {
          const l = mine.filter((k) => k.category === c && progress.cards[cardKey(country.code, k.id)]).length;
          return <li key={c}><span>{t.categories[c]}</span><span className="bar"><i style={{ width: `${p}%`, background: color(p, l) }} /></span><b>{Math.floor(p)}%</b></li>;
        })}
      </ul>
      {group && <section className="tells"><h2>{t.country.tell}</h2><ul className="tell">{Object.entries(group.tell).map(([c, text]) => <li key={c}><b>{byCode(c).name}:</b> {text}</li>)}</ul></section>}
      <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{t.country.clues} ({mine.length})</button>
      {open && <ul className="clues">{mine.map((c) => (
        <li key={c.id}><ClueMedia clue={clueRef(c.id)} alt={c.title} small marked photo={pickPhoto(clueRef(c.id), country.code, 0)} /><div><h2>{c.title}</h2><p className="muted">{t.categories[c.category]}</p><Explanation text={c.explanation} photo={pickPhoto(clueRef(c.id), country.code, 0)} /></div><Examples alt={c.title} items={photosFrom(clueRef(c.id), country.code).slice(1, 9)} /></li>
      ))}</ul>}
    </section>
  );
}
