import { useEffect, useMemo, useRef, useState } from "react";
import type { Clue, Media } from "../../content/types";
import { clueRef, CLUES, COUNTRIES, country, DATA, loadClue, lookalikesOf } from "../data";
import { applyAnswer } from "../engine/progress";
import { isCorrect, type ClueRef, type Question } from "../engine/questions";
import { points, SPEED_WINDOW_MS } from "../engine/score";
import { planSession, requeue, scoreKey, type SessionConfig, type Step } from "../engine/session";
import { listNames, t } from "../i18n";
import { CHOICE, OFF, PICKED, PIN, showing, WorldMap, type Paint } from "../map/WorldMap";
import { ClueMedia, Examples, Explanation, Letters, moreExamples, PhotoCredit, pickPhoto } from "../ui/ClueMedia";
import { Gear } from "../ui/Gear";
import { NameButtons } from "../ui/NameButtons";
import { feedback, tick } from "../ui/feedback";
import { useApp } from "../ui/state";
import { Result, type Missed } from "./Result";

export function Play({ config }: { config: SessionConfig }) {
  const { progress, update, back } = useApp();
  const start = useRef(progress);
  const [steps, setSteps] = useState<Step[]>(() => planSession(config, DATA, progress, new Date(), Math.random));
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const [missed, setMissed] = useState<Missed[]>([]);
  const key = scoreKey(config), best = start.current.highscores[key]?.score ?? 0;
  const total = steps.filter((s) => s.kind === "question").length;

  if (!steps.length) return <main className="play play-empty"><Gear /><p>{t.result.empty}</p><button type="button" className="btn btn-main" onClick={back}>{t.result.toMap}</button></main>;
  if (at >= steps.length) return <Result config={config} before={start.current} score={score} best={best} right={right} asked={asked} missed={missed} />;

  const step = steps[at];
  const answer = (q: Question, given: string, ms: number): boolean => {
    const clue = clueRef(q.clueId), ok = isCorrect(given, clue), now = new Date();
    const next = applyAnswer(progress, q, given, ok, ms < 3500, CLUES, now);
    const s = score + points(ok, q.level, config.mode === "quiz" ? ms : SPEED_WINDOW_MS);
    if (config.mode === "quiz" && s > best) next.highscores = { ...next.highscores, [key]: { score: s, date: now.toISOString() } };
    feedback(ok, progress.settings);
    update(() => next);
    setScore(s); setAsked(asked + 1);
    if (ok) setRight(right + 1);
    else setMissed((m) => (m.some((x) => x.country === q.country && x.clueId === q.clueId) ? m : [...m, { country: q.country, clueId: q.clueId, given }]));
    if (!ok && config.mode === "learn" && steps.length < 30) setSteps(requeue(steps, at, q, DATA, next, now, Math.random, config.area));
    return ok;
  };
  const left = best - score;
  return (
    <main className="play">
      <header className="play-head">
        <button type="button" className="icon-btn" aria-label={t.play.stop} onClick={back}>×</button>
        <div className="play-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at} aria-label={t.play.progress(Math.min(asked + 1, total), total)}><i style={{ transform: `scaleX(${at / steps.length})` }} /></div>
        {config.mode === "quiz" && <output className="score">{score}</output>}
        <Gear />
      </header>
      {config.mode === "quiz" && best > 0 && <p className="record">{left > 0 ? t.play.toRecord(left) : t.play.overRecord}</p>}
      {step.kind === "intro"
        ? <Intro key={at} clueId={step.clueId} code={step.country} next={() => setAt(at + 1)} />
        : <Ask key={at} q={step.question} answer={answer} next={() => setAt(at + 1)} />}
    </main>
  );
}

const useClue = (id: string | undefined) => {
  const [clue, setClue] = useState<Clue | null>(null);
  useEffect(() => { let on = true; setClue(null); if (id) void loadClue(id).then((c) => on && setClue(c)); return () => { on = false; }; }, [id]);
  return clue;
};
const others = (codes: string[], not: string) => { const n = codes.filter((c) => c !== not).map((c) => country(c).name); return n.length > 8 ? [...n.slice(0, 7), `${n.length - 7} weiteren`] : n; };

function MoreExamples({ clue, code, shown }: { clue: ClueRef; code: string; shown?: Media }) {
  return <Examples title={t.play.examples} alt={clue.title} items={moreExamples(clue, code, shown)} place={(m) => (m.country && m.country !== code ? country(m.country).name : undefined)} />;
}

function Intro({ clueId, code, next }: { clueId: string; code: string; next: () => void }) {
  const clue = useClue(clueId), ref = clueRef(clueId), also = others(ref.countries, code);
  const [seed] = useState(Math.random), photo = pickPhoto(ref, code, seed), drawing = photo && ref.media.some((m) => m.kind === "svg");
  return (
    <>
      <div className={drawing ? "stage stage-pair" : "stage"}><ClueMedia clue={ref} alt={ref.title} photo={photo} marked />{drawing && <ClueMedia clue={ref} alt="" small />}</div>
      <section className="panel intro">
        <p className="tag">{t.play.intro}: {t.categories[ref.category]}</p>
        <h1 className="town">{country(code).name}</h1>
        {<h2>{ref.title}</h2>}
        <Letters clue={ref} photo={photo} />
        <Explanation text={clue?.explanation} photo={photo} />
        {clue?.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
        {also.length > 0 && <p className="muted">{t.play.alsoIn} {listNames(also)}.</p>}
        {ref.category === "car" && <p className="muted">{t.play.carVaries}</p>}
        {photo && <PhotoCredit photo={photo} />}
        <MoreExamples clue={ref} code={code} shown={photo} />
        <button type="button" className="btn btn-main" onClick={next}>{t.play.introNext}</button>
      </section>
    </>
  );
}

function Ask({ q, answer, next }: { q: Question; answer: (q: Question, given: string, ms: number) => boolean; next: () => void }) {
  const { progress } = useApp();
  const [given, setGiven] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [mark, setMark] = useState<string | null>(null);
  const shown = useRef(performance.now());
  const ref = clueRef(q.clueId);
  const photo = pickPhoto(ref, q.country, q.shot);
  const give = (code: string) => { if (given) return; setOk(answer(q, code, performance.now() - shown.current)); setGiven(code); };

  const paint = useMemo(() => new Map<string, Paint>(COUNTRIES.map((c) => {
    if (given) {
      if (ref.countries.includes(c.code)) return [c.code, { fill: "#2f9a50", ring: c.code === q.country ? "#14532a" : undefined }];
      if (c.code === given) return [c.code, { fill: ok ? "#2f9a50" : "#d5493a", ring: ok ? "#14532a" : "#7c1f16" }];
    }
    return [c.code, c.code === mark ? PICKED : given ? { fill: "#a9b2b3" } : !q.options.length ? CHOICE : q.options.includes(c.code) ? PIN : OFF];
  })), [given, mark, ok, q, ref]);

  // Alles, was zur Wahl steht, muss im Bild sein.
  const focus = given ? (ok ? q.country : showing([q.country, given])) : showing(q.options);
  return (
    <>
      {!given && <>
        <div className="stage stage-small"><ClueMedia clue={ref} alt={t.play.image} photo={photo} /></div>
        <h1 className="question">{t.play.map}</h1>
        {q.options.length > 0 && <p className="choices"><i style={{ background: CHOICE.fill }} />{t.play.choices(q.options.length)}</p>}
      </>}
      <div className="answer-map">
        <WorldMap paint={paint} focus={focus} onPick={given ? undefined : (c) => { if (!q.options.length || q.options.includes(c)) { setMark(c); tick(progress.settings); } }} label={t.play.map} />
        {!given && <NameButtons items={COUNTRIES.filter((c) => !q.options.length || q.options.includes(c.code))} pick={setMark} />}
        {!given && <button type="button" className="btn btn-main" disabled={!mark} onClick={() => mark && give(mark)}>{mark ? t.regions.confirm(country(mark).name) : t.play.pickFirst}</button>}
      </div>
      {given && <Feedback q={q} given={given} ok={ok} photo={photo} next={next} />}
    </>
  );
}

/** Bild für den Vergleich: Zeichnung, falls vorhanden, sonst ein Foto aus dem richtigen Land. */
const compared = (clue: ClueRef, code: string, shown?: Media) => (clue.media.some((m) => m.kind === "svg") ? undefined : shown ?? pickPhoto(clue, code, 0));

function Feedback({ q, given, ok, photo, next }: { q: Question; given: string; ok: boolean; photo?: Media; next: () => void }) {
  const clue = useClue(q.clueId), ref = clueRef(q.clueId);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  // Bei Fehlern: das eigene Merkmal des getippten Landes daneben zeigen.
  const wrongCountry = ok ? null : given;
  const wrongId = ok ? undefined : CLUES.find((c) => c.category === ref.category && c.countries.includes(given))?.id;
  const wrongClue = useClue(wrongId);
  const also = others(ref.countries, q.country);
  const group = wrongCountry ? lookalikesOf(q.country, wrongCountry) : undefined;
  return (
    <section className={`panel feedback ${ok ? "is-ok" : "is-bad"} is-docked`} aria-live="assertive">
      <h2>{ok ? `✓ ${t.play.right}` : `✗ ${t.play.itWas(country(q.country).name)}`}</h2>
      {<p><b>{ref.title}</b></p>}
      {(ok || !wrongId) && <ClueMedia clue={ref} alt={ref.title} photo={photo} marked />}
      <Letters clue={ref} photo={photo} />
      <Explanation text={clue?.explanation} photo={photo} />
      {!ok && wrongId && wrongCountry && (
        <div className="compare">
          <figure><ClueMedia clue={ref} alt={ref.title} small marked photo={compared(ref, q.country, photo)} /><figcaption>{country(q.country).name}</figcaption></figure>
          <figure><ClueMedia clue={clueRef(wrongId)} alt={clueRef(wrongId).title} small marked photo={compared(clueRef(wrongId), wrongCountry)} /><figcaption>{country(wrongCountry).name}{wrongClue ? `: ${wrongClue.title}` : ""}</figcaption></figure>
        </div>
      )}
      {group && wrongCountry && <ul className="tell">{[q.country, wrongCountry].map((c) => <li key={c}><b>{country(c).name}:</b> {group.tell[c]}</li>)}</ul>}
      {clue?.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
      {also.length > 0 && <p className="muted">{t.play.alsoIn} {listNames(also)}.</p>}
      {ref.category === "car" && <p className="muted">{t.play.carVaries}</p>}
      {photo && <PhotoCredit photo={photo} />}
      <MoreExamples clue={ref} code={q.country} shown={photo} />
      <button ref={button} type="button" className="btn btn-main" onClick={next}>{t.play.next}</button>
    </section>
  );
}
