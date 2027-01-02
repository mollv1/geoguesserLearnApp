import { useEffect, useMemo, useRef, useState } from "react";
import { clueRef, COUNTRIES, country, DATA, lookalikesOf } from "../data";
import { cardKey } from "../engine/mastery";
import { planPro, PRO_ROUND, proKey, proPoints, stillPossible, unsureLeft, type ProCase } from "../engine/pro";
import { practice } from "../engine/session";
import { t } from "../i18n";
import { OFF, PICKED, PIN, showing, WorldMap, type Paint } from "../map/WorldMap";
import { ClueMedia, PhotoCredit, pickPhoto } from "../ui/ClueMedia";
import { Gear } from "../ui/Gear";
import { LevelPicker } from "../ui/LevelPicker";
import { NameButtons } from "../ui/NameButtons";
import { feedback, tick } from "../ui/feedback";
import { useApp } from "../ui/state";

type Done = { item: ProCase; shown: number; given: string; ok: boolean; points: number };
/** Titel wie «Alles weiss in Asien» verraten zu viel, solange das Land noch gesucht ist. */
const PLACES = new RegExp(["Europa", "Asien", "Afrika", "[Aa]merika", "Ozeanien", "Festland", ...COUNTRIES.map((c) => c.name)].join("|"));
const openTitle = (id: string) => { const c = clueRef(id); return PLACES.test(c.title) ? t.categories[c.category] : c.title; };

/** Profi-Runde: ein unbekanntes Land, ein Hinweis nach dem anderen. Wer früh richtig tippt, bekommt mehr Punkte. */
export function Pro({ pool, area }: { pool: string[]; area: string }) {
  const { progress, update, back } = useApp(), level = progress.settings.level, key = proKey(area, level);
  const [best] = useState(progress.highscores[key]?.score ?? 0);
  const [cases, setCases] = useState<ProCase[] | null>(null);
  const [done, setDone] = useState<Done[]>([]);
  const [at, setAt] = useState(0);
  const start = () => { setCases(planPro(pool, level, DATA, Math.random)); setDone([]); setAt(0); };
  const score = done.reduce((n, d) => n + d.points, 0);

  if (!cases) return <Start best={best} start={start} back={back} />;
  if (!cases.length) return <main className="play play-empty"><Gear /><p>{t.result.empty}</p><button type="button" className="btn btn-main" onClick={back}>{t.result.toMap}</button></main>;
  if (at >= cases.length) return <End done={done} score={score} best={best} again={start} />;

  const answer = (item: ProCase, shown: number, given: string) => {
    const ok = given === item.country, points = proPoints(ok, shown), sum = score + points, last = at === cases.length - 1;
    feedback(ok, progress.settings);
    setDone([...done, { item, shown, given, ok, points }]);
    // Der Lernstand der Merkmale bleibt gleich. Verwechslungen merkt sich die App, dann stellt sie die beiden Länder öfter nebeneinander.
    const pair = `${item.country}>${given}`;
    if (!ok || (last && sum > (progress.highscores[key]?.score ?? 0))) update((p) => ({
      ...p,
      confusions: ok ? p.confusions : { ...p.confusions, [pair]: (p.confusions[pair] ?? 0) + 1 },
      highscores: last && sum > (p.highscores[key]?.score ?? 0) ? { ...p.highscores, [key]: { score: sum, date: new Date().toISOString() } } : p.highscores,
    }));
  };
  return (
    <main className="play">
      <header className="play-head">
        <button type="button" className="icon-btn" aria-label={t.play.stop} onClick={back}>×</button>
        <div className="play-bar" role="progressbar" aria-valuemin={0} aria-valuemax={cases.length} aria-valuenow={at} aria-label={t.pro.caseOf(at + 1, cases.length)}><i style={{ transform: `scaleX(${at / cases.length})` }} /></div>
        <output className="score">{score}</output>
        <Gear />
      </header>
      <Case key={at} item={cases[at]} done={done[at]} answer={answer} next={() => setAt(at + 1)} last={at === cases.length - 1} />
    </main>
  );
}

function Start({ best, start, back }: { best: number; start: () => void; back: () => void }) {
  return (
    <main className="play pro-start">
      <header className="play-head"><button type="button" className="icon-btn" aria-label={t.play.stop} onClick={back}>×</button><h1>{t.pro.title}</h1><Gear /></header>
      <section className="pro-body">
        <p>{t.pro.intro(PRO_ROUND)}</p>
        <h2>{t.pro.orderTitle}</h2>
        <ol className="pro-steps">{t.pro.order.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ol>
        <p className="memo">{t.pro.rule}</p>
        <LevelPicker short />
        {best > 0 && <p className="muted">{t.pro.best(best)}</p>}
        <button type="button" className="btn btn-main" onClick={start}>{t.pro.start}</button>
      </section>
    </main>
  );
}

function Case({ item, done, answer, next, last }: { item: ProCase; done?: Done; answer: (item: ProCase, shown: number, given: string) => void; next: () => void; last: boolean }) {
  const { progress } = useApp();
  const [shown, setShown] = useState(1);
  const [mark, setMark] = useState<string | null>(null);
  const [look, setLook] = useState(0);
  const helps = progress.settings.level < 3;
  const left = useMemo(() => stillPossible(item, shown), [item, shown]);
  // Auf «Schwer» und «Profi» musst du selbst ausschliessen: Die Karte zeigt es nicht, und du darfst dich irren.
  const open = helps ? left : item.options;
  const more = () => { const rest = stillPossible(item, shown + 1); setShown(shown + 1); setLook(shown); if (helps && mark && !rest.includes(mark)) setMark(null); };

  const paint = useMemo(() => new Map<string, Paint>(COUNTRIES.map((c) => {
    if (done) return [c.code, c.code === item.country ? { fill: "#2f9a50", ring: "#14532a", pin: true } : c.code === done.given ? (stillPossible(item, done.shown).includes(c.code) ? { fill: "#e08a1e", ring: "#7a4300", pin: true } : { fill: "#d5493a", ring: "#7c1f16", pin: true }) : { fill: "#a9b2b3" }];
    return [c.code, c.code === mark ? PICKED : open.includes(c.code) ? PIN : OFF];
  })), [done, mark, open, item]);

  if (done) return (
    <>
      <div className="answer-map"><WorldMap paint={paint} focus={done.ok ? item.country : showing([item.country, done.given])} label={t.play.map} /></div>
      <Solution done={done} next={next} last={last} />
    </>
  );
  const clue = clueRef(item.clues[look].id), before = shown > 1 ? item.clues[shown - 2] : undefined;
  return (
    <>
      <div className="stage stage-small"><ClueMedia key={clue.id} clue={clue} alt={t.play.image} photo={pickPhoto(clue, item.country, item.clues[look].shot)} /></div>
      <div className="hints" role="group" aria-label={t.pro.hints}>{item.clues.map((c, i) => <button key={c.id} type="button" className="hint" disabled={i >= shown} aria-pressed={i === look} onClick={() => setLook(i)}>{i < shown ? t.categories[clueRef(c.id).category] : "?"}</button>)}</div>
      <p className="pro-look"><b>{t.pro.look[clue.category]}</b>{before && look === shown - 1 && <> {helps ? t.pro.gone(openTitle(before.id), before.out.length) : t.pro.before(openTitle(before.id))}</>}</p>
      {helps && <Rest key={shown} item={item} shown={shown} mark={mark} pick={(c) => { setMark(c); tick(progress.settings); }} />}
      <div className="answer-map">
        <WorldMap paint={paint} focus={showing(item.options)} onPick={(c) => { if (open.includes(c)) { setMark(c); tick(progress.settings); } }} label={t.play.map} />
        <NameButtons items={COUNTRIES.filter((c) => open.includes(c.code))} pick={setMark} />
        <div className={shown < item.clues.length ? "pro-buttons" : "pro-buttons is-single"}>
          {shown < item.clues.length && <button type="button" className="btn btn-alt" onClick={more}>{t.pro.more}<small>{t.pro.worth(proPoints(true, shown + 1))}</small></button>}
          <button type="button" className="btn btn-main" disabled={!mark} onClick={() => mark && answer(item, shown, mark)}>{mark ? country(mark).name : t.pro.pick(open.length)}<small>{t.pro.worth(proPoints(true, shown))}</small></button>
        </div>
      </div>
    </>
  );
}

/** Die übrigen Länder mit Namen. Mit pick lassen sie sich antippen wie auf der Karte. */
function Rest({ item, shown, open = false, pick, mark }: { item: ProCase; shown: number; open?: boolean; pick?: (code: string) => void; mark?: string | null }) {
  const unsure = unsureLeft(item, shown, DATA.clues);
  const names = stillPossible(item, shown).map((code) => ({ code, name: country(code).name + (unsure.has(code) ? " ?" : "") })).sort((a, b) => a.name.localeCompare(b.name, "de"));
  return (
    <details className="pro-rest" open={open}>
      <summary>{t.pro.rest(names.length)}</summary>
      {pick ? <div>{names.map((x) => <button key={x.code} type="button" aria-pressed={x.code === mark} onClick={() => pick(x.code)}>{x.name}</button>)}</div> : <p>{names.map((x) => x.name).join(", ")}</p>}
      {unsure.size > 0 && <small>{t.pro.unsure}</small>}
    </details>
  );
}

/** Was jeder Hinweis ausgeschlossen hat, und wo der Fehler lag. */
function Solution({ done: { item, shown, given, ok, points }, next, last }: { done: Done; next: () => void; last: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  const name = country(given).name, key = item.clues.findIndex((c) => c.out.includes(given)), almost = !ok && key >= shown, group = ok ? undefined : lookalikesOf(item.country, given);
  return (
    <section className={`panel feedback ${ok ? "is-ok" : almost ? "is-near" : "is-bad"} is-docked pro-solution`} aria-live="assertive">
      <h2>{ok ? `✓ ${t.play.right}: ${country(item.country).name}, ${t.pro.worth(points)}` : almost ? `≈ ${t.pro.almost(name)}` : `✗ ${t.play.itWas(country(item.country).name)}`}</h2>
      {ok && <p>{t.pro.solved(shown, item.clues.length, stillPossible(item, shown).length)}</p>}
      {!ok && key >= 0 && <p>{almost ? <><b>{t.pro.was(country(item.country).name)}</b> {t.pro.later(name, shown, clueRef(item.clues[key].id).title, key === shown)}</> : t.pro.seen(name, clueRef(item.clues[key].id).title)}</p>}
      {group && <ul className="tell">{[item.country, given].map((c) => <li key={c}><b>{country(c).name}:</b> {group.tell[c]}</li>)}</ul>}
      <ol className="missed pro-list">{item.clues.map((c, i) => { const clue = clueRef(c.id), photo = pickPhoto(clue, item.country, c.shot); return (
        <li key={c.id}><ClueMedia clue={clue} alt="" small photo={photo} /><span><small>{t.categories[clue.category]}{i >= shown && `, ${t.pro.unseen}`}</small><b>{clue.title}</b><small>{t.pro.left(c.out.length, stillPossible(item, i + 1).length)}</small>{!ok && i === key && <b className="pro-out">{t.pro.outHere(name)}</b>}{photo && <PhotoCredit photo={photo} />}</span>{i < item.clues.length - 1 && <Rest item={item} shown={i + 1} open={stillPossible(item, i + 1).length <= 12} />}</li>); })}</ol>
      <button ref={button} type="button" className="btn btn-main" onClick={next}>{last ? t.pro.finish : t.pro.nextCase}</button>
    </section>
  );
}

function End({ done, score, best, again }: { done: Done[]; score: number; best: number; again: () => void }) {
  const { play, back } = useApp(), missed = done.filter((d) => !d.ok);
  const paint = useMemo(() => new Map<string, Paint>(COUNTRIES.map((c) => { const d = done.find((x) => x.item.country === c.code); return [c.code, d ? { fill: d.ok ? "#2f9a50" : "#d5493a", pin: true } : OFF]; })), [done]);
  return (
    <main className="play result">
      <div className="result-map"><WorldMap paint={paint} focus={showing(done.map((d) => d.item.country))} label={t.home.mapLabel} /></div>
      <section className="result-body">
        <div className="result-head"><h1>{score > best ? t.result.record : t.result.title}</h1><Gear /></div>
        <p className={`big${score > best ? " is-record" : ""}`}><b>{score}</b> {t.pro.of(done.length * 100)}</p>
        <ul className="changes">{done.map((d, i) => <li key={i}><i style={{ background: d.ok ? "#2f9a50" : "#d5493a" }} /><span>{country(d.item.country).name}<small>{d.ok ? t.pro.used(d.shown) : t.result.tapped(country(d.given).name)}</small></span><b>{d.points}</b></li>)}</ul>
        {missed.length > 0 && <button type="button" className="btn btn-main" onClick={() => play(practice([...new Set(missed.flatMap((d) => d.item.clues.map((c) => cardKey(d.item.country, c.id))))]), true)}>{t.pro.practice}</button>}
        <div className="dock-main">
          <button type="button" className={missed.length ? "btn btn-alt" : "btn btn-main"} onClick={again}>{t.pro.again}</button>
          <button type="button" className="btn btn-alt" onClick={back}>{t.result.toMap}</button>
        </div>
      </section>
    </main>
  );
}
