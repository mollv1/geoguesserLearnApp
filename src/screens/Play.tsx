import { useEffect, useMemo, useRef, useState } from "react";
import type { Clue, Media } from "../../content/types";
import { clueRef, CLUES, COUNTRIES, country, DATA, loadClue, lookalikesOf, streetViewLink } from "../data";
import { applyAnswer } from "../engine/progress";
import { isCorrect, tilesAsPhotos, type ClueRef, type Question } from "../engine/questions";
import { points, SPEED_WINDOW_MS } from "../engine/score";
import { planSession, requeue, scoreKey, type SessionConfig, type Step } from "../engine/session";
import { listNames, t } from "../i18n";
import { WorldMap, type Paint } from "../map/WorldMap";
import { ClueMedia, imageOf, PhotoCredit, pickPhoto } from "../ui/ClueMedia";
import { Zoom } from "../ui/Zoom";
import { feedback } from "../ui/feedback";
import { useApp } from "../ui/state";
import { Result } from "./Result";

export function Play({ config }: { config: SessionConfig }) {
  const { progress, update, back } = useApp();
  const start = useRef(progress);
  const [steps, setSteps] = useState<Step[]>(() => planSession(config, DATA, progress, new Date(), Math.random));
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const key = scoreKey(config), best = start.current.highscores[key]?.score ?? 0;
  const total = steps.filter((s) => s.kind === "question").length;

  if (!steps.length) return <main className="play play-empty"><p>{t.result.empty}</p><button type="button" className="btn btn-main" onClick={back}>{t.result.toMap}</button></main>;
  if (at >= steps.length) return <Result config={config} before={start.current} score={score} best={best} right={right} asked={asked} />;

  const step = steps[at];
  const answer = (q: Question, given: string, ms: number): boolean => {
    const clue = clueRef(q.clueId), ok = isCorrect(q, given, clue), now = new Date();
    const next = applyAnswer(progress, q, given, ok, ms < 3500, CLUES, now);
    const s = score + points(ok, q.level, config.mode === "quiz" ? ms : SPEED_WINDOW_MS);
    if (config.mode === "quiz" && s > best) next.highscores = { ...next.highscores, [key]: { score: s, date: now.toISOString() } };
    feedback(ok, progress.settings);
    update(() => next);
    setScore(s); setAsked(asked + 1);
    if (ok) setRight(right + 1);
    else if (config.mode === "learn" && steps.length < 30) setSteps(requeue(steps, at, q, DATA, next, now, Math.random, config.duel ? config.countries : undefined));
    return ok;
  };
  const left = best - score;
  return (
    <main className="play">
      <header className="play-head">
        <button type="button" className="icon-btn" aria-label={t.play.stop} onClick={back}>×</button>
        <div className="play-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at} aria-label={t.play.progress(Math.min(asked + 1, total), total)}><i style={{ transform: `scaleX(${at / steps.length})` }} /></div>
        {config.mode === "quiz" && <output className="score">{score}</output>}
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
/** Freie Fotos vom Google-Auto gibt es nicht. Diese Seite zeigt zu jedem Land ein Bild. */
const CAR_IMAGES = "https://geometas.com/metas/categories/google_car/";
const others = (codes: string[], not: string) => { const n = codes.filter((c) => c !== not).map((c) => country(c).name); return n.length > 8 ? [...n.slice(0, 7), `${n.length - 7} weiteren`] : n; };

/** Öffnet das echte Google-Auto. Jedes Antippen nimmt einen anderen Ort. */
function CarLink({ code, clue, hint }: { code: string; clue: string; hint?: boolean }) {
  const [url, setUrl] = useState(() => streetViewLink(code, clue === "car:rift"));
  if (!url) return null;
  return <p className="car-link"><a className="btn btn-alt" href={url} target="_blank" rel="noreferrer" onClick={() => setTimeout(() => setUrl(streetViewLink(code, clue === "car:rift")))}>{t.play.carLook}</a>{hint && <small>{t.play.carHint}</small>}</p>;
}

function Intro({ clueId, code, next }: { clueId: string; code: string; next: () => void }) {
  const clue = useClue(clueId), ref = clueRef(clueId), also = others(ref.countries, code);
  const [seed] = useState(Math.random), photo = pickPhoto(ref, code, seed), drawing = photo && ref.media.some((m) => m.kind === "svg");
  return (
    <>
      <div className={drawing ? "stage stage-pair" : "stage"}><ClueMedia clue={ref} alt={ref.title} photo={photo} />{drawing && <ClueMedia clue={ref} alt="" small />}</div>
      <section className="panel intro">
        <p className="tag">{t.play.intro}: {t.categories[ref.category]}</p>
        <h1 className="town">{country(code).name}</h1>
        {<h2>{ref.title}</h2>}
        <p>{clue?.explanation}</p>
        {clue?.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
        {also.length > 0 && <p className="muted">{t.play.alsoIn} {listNames(also)}.</p>}
        {ref.category === "car" && <CarLink code={code} clue={clueId} />}
        {photo && <PhotoCredit photo={photo} />}
        <button type="button" className="btn btn-main" onClick={next}>{t.play.introNext}</button>
      </section>
    </>
  );
}

function Ask({ q, answer, next }: { q: Question; answer: (q: Question, given: string, ms: number) => boolean; next: () => void }) {
  const [given, setGiven] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [mark, setMark] = useState<string | null>(null);
  const shown = useRef(performance.now());
  const ref = clueRef(q.clueId);
  const seed = q.shot;
  const tiles = q.type === "country-to-image";
  const withPhotos = tiles && tilesAsPhotos(q.options.map(clueRef), ref, q.country);
  const photoOf = (o: string): Media | undefined => (withPhotos ? pickPhoto(clueRef(o), o === q.clueId ? q.country : undefined, seed) : undefined);
  const photo = tiles ? photoOf(q.clueId) : pickPhoto(ref, q.country, seed);
  const give = (code: string) => { if (given) return; setOk(answer(q, code, performance.now() - shown.current)); setGiven(code); };

  const paint = useMemo(() => new Map<string, Paint>(COUNTRIES.map((c) => {
    if (given) {
      if (ref.countries.includes(c.code)) return [c.code, { fill: "#2f9a50", ring: c.code === q.country ? "#14532a" : undefined }];
      if (c.code === given) return [c.code, { fill: ok ? "#2f9a50" : "#d5493a", ring: ok ? "#14532a" : "#7c1f16" }];
    }
    return [c.code, c.code === mark ? { fill: "#ffc81f", ring: "#0a4fa3" } : { fill: "#a9b2b3" }];
  })), [given, mark, ok, q.country, ref]);

  const title = q.type === "image-to-country" ? t.play.imageToCountry : q.type === "map" ? t.play.map : t.play.countryToImage(country(q.country).name);
  const state = (o: string) => (!given ? "" : o === q.answer ? " is-right" : o === given ? " is-wrong" : " is-off");
  return (
    <>
      {q.type === "country-to-image" ? (
        <div className="stage stage-grid">
          <h1 className="question">{title}</h1>
          <div className="tiles">{q.options.map((o, i) => (
            <div key={o} className="tile-box"><button type="button" className={`tile${state(o)}`} disabled={!!given} aria-label={clueRef(o).media.length ? t.play.option(i + 1) : undefined} onClick={() => give(o)}><ClueMedia clue={clueRef(o)} alt="" small plain photo={photoOf(o)} /></button>{imageOf(clueRef(o)) && <Zoom src={imageOf(clueRef(o), photoOf(o))!.src} alt={t.play.option(i + 1)} />}</div>
          ))}</div>
        </div>
      ) : (
        <>
          <div className={q.type === "map" ? `stage stage-small${given ? " is-gone" : ""}` : "stage"}><ClueMedia clue={ref} alt={t.play.image} photo={photo} /></div>
          <h1 className={`question${q.type === "map" && given ? " is-gone" : ""}`}>{title}</h1>
          {ref.category === "car" && !given && <CarLink code={q.country} clue={q.clueId} hint />}
          {q.type === "map" ? (
            <div className="answer-map">
              <WorldMap paint={paint} focus={given ? q.country : "all"} onPick={given ? undefined : setMark} label={t.play.map} />
              {!given && <button type="button" className="btn btn-main" disabled={!mark} onClick={() => mark && give(mark)}>{mark ? t.play.confirm : t.play.pickFirst}</button>}
            </div>
          ) : (
            <div className="answers">{q.options.map((o) => <button key={o} type="button" className={`answer${state(o)}`} disabled={!!given} onClick={() => give(o)}>{country(o).name}</button>)}</div>
          )}
        </>
      )}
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
  const wrongCountry = ok ? null : q.type === "country-to-image" ? clueRef(given).countries[0] : given;
  const wrongId = ok ? undefined : q.type === "country-to-image" ? given : CLUES.find((c) => c.category === ref.category && c.countries.includes(given))?.id;
  const wrongClue = useClue(wrongId);
  const also = others(ref.countries, q.country);
  const group = wrongCountry ? lookalikesOf(q.country, wrongCountry) : undefined;
  return (
    <section className={`panel feedback ${ok ? "is-ok" : "is-bad"}${q.type === "map" ? " is-docked" : ""}`} aria-live="assertive">
      <h2>{ok ? `✓ ${t.play.right}` : q.type === "country-to-image" ? `✗ ${t.play.wrong}` : `✗ ${t.play.itWas(country(q.country).name)}`}</h2>
      {<p><b>{ref.title}</b></p>}
      <p>{clue?.explanation}</p>
      {!ok && wrongId && wrongCountry && (
        <div className="compare">
          <figure><ClueMedia clue={ref} alt={ref.title} small photo={compared(ref, q.country, photo)} /><figcaption>{country(q.country).name}</figcaption></figure>
          <figure><ClueMedia clue={clueRef(wrongId)} alt={clueRef(wrongId).title} small photo={compared(clueRef(wrongId), wrongCountry)} /><figcaption>{country(wrongCountry).name}{wrongClue ? `: ${wrongClue.title}` : ""}</figcaption></figure>
        </div>
      )}
      {group && wrongCountry && <ul className="tell">{[q.country, wrongCountry].map((c) => <li key={c}><b>{country(c).name}:</b> {group.tell[c]}</li>)}</ul>}
      {clue?.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
      {also.length > 0 && <p className="muted">{t.play.alsoIn} {listNames(also)}.</p>}
      {ref.category === "car" && <><CarLink code={q.country} clue={q.clueId} /><p className="muted">{t.play.carVaries} <a href={CAR_IMAGES} target="_blank" rel="noreferrer">{t.play.carLink}</a></p></>}
      {photo && <PhotoCredit photo={photo} />}
      <button ref={button} type="button" className="btn btn-main" onClick={next}>{t.play.next}</button>
    </section>
  );
}
