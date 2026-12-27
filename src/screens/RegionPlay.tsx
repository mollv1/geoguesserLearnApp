import { useEffect, useMemo, useRef, useState } from "react";
import { country, regionClue, regionClues, regionCountry } from "../data";
import { applyRegionAnswer, isRegionCorrect, planRegions, regionMastery, regionQuestionFor, regionScoreKey, type RegionMode, type RegionQuestion, type RegionStep } from "../engine/regions";
import { points, SPEED_WINDOW_MS } from "../engine/score";
import { t } from "../i18n";
import { WorldMap, type Paint } from "../map/WorldMap";
import { Examples, PhotoCredit } from "../ui/ClueMedia";
import { feedback } from "../ui/feedback";
import { useApp } from "../ui/state";
import { bandColor, cluePaint, regionImage, RegionMedia, regionName, RegionText, useRegionLayer, Where } from "./Regions";

type Layer = ReturnType<typeof useRegionLayer>;
const MAX_STEPS = 24;

export function RegionPlay({ code, mode }: { code: string; mode: RegionMode }) {
  const { progress, update, back, go } = useApp();
  const clues = useMemo(() => regionClues(code), [code]), regions = regionCountry(code).regions, layer = useRegionLayer(code);
  const start = useRef(progress);
  const [steps, setSteps] = useState<RegionStep[]>(() => planRegions(mode, clues, regions, progress, new Date(), Math.random));
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [asked, setAsked] = useState(0);
  const key = regionScoreKey(code), best = start.current.highscores[key]?.score ?? 0;
  const total = steps.filter((s) => s.kind === "question").length;

  if (at >= steps.length) {
    const now = new Date(), from = regionMastery(clues, start.current, now), to = regionMastery(clues, progress, now), record = mode === "quiz" && score > best && score > 0;
    return (
      <main className="play result">
        <section className="result-body region-result">
          <h1>{record ? t.result.record : t.result.title}</h1>
          {mode === "quiz" && <p className={`big${record ? " is-record" : ""}`}><b>{score}</b> {t.result.points}</p>}
          <p>{t.result.correct(right, asked)}</p>
          <ul className="changes"><li><i style={{ background: bandColor(to.percent, to.learned) }} /><span>{t.regions.title}: {country(code).name}</span><b>{from.percent}% → {to.percent}%</b></li></ul>
          <div className="dock-main">
            <button type="button" className="btn btn-main" onClick={() => go({ name: "region-play", code, mode, run: Date.now() }, true)}>{t.result.again}</button>
            <button type="button" className="btn btn-alt" onClick={back}>{t.regions.back}</button>
          </div>
        </section>
      </main>
    );
  }

  const step = steps[at];
  const answer = (q: RegionQuestion, given: string, ms: number): boolean => {
    const ok = isRegionCorrect(q, given, clues), now = new Date();
    const next = applyRegionAnswer(progress, q, code, ok, ms < 3500, regions.length, now);
    const s = score + points(ok, q.level, mode === "quiz" ? ms : SPEED_WINDOW_MS);
    if (mode === "quiz" && s > best) next.highscores = { ...next.highscores, [key]: { score: s, date: now.toISOString() } };
    feedback(ok, progress.settings);
    update(() => next);
    setScore(s); setAsked(asked + 1);
    if (ok) setRight(right + 1);
    else if (mode === "learn" && steps.length < MAX_STEPS) {
      const again = regionQuestionFor(regionClue(q.clueId), clues, regions, next, now, Math.random, mode), pos = Math.min(steps.length, at + 3);
      setSteps([...steps.slice(0, pos), { kind: "question", question: again }, ...steps.slice(pos)]);
    }
    return ok;
  };
  return (
    <main className="play">
      <header className="play-head">
        <button type="button" className="icon-btn" aria-label={t.play.stop} onClick={back}>×</button>
        <div className="play-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at} aria-label={t.play.progress(Math.min(asked + 1, total), total)}><i style={{ transform: `scaleX(${at / steps.length})` }} /></div>
        {mode === "quiz" && <output className="score">{score}</output>}
      </header>
      {step.kind === "intro"
        ? <Intro key={at} code={code} clueId={step.clueId} layer={layer} next={() => setAt(at + 1)} />
        : <Ask key={at} code={code} q={step.question} layer={layer} answer={answer} next={() => setAt(at + 1)} />}
    </main>
  );
}

function Intro({ code, clueId, layer, next }: { code: string; clueId: string; layer: Layer; next: () => void }) {
  const clue = regionClue(clueId), paint = useMemo(() => cluePaint(code, clue), [code, clue]);
  return (
    <>
      <div className="region-stage">{layer && <WorldMap layer={layer} paint={paint} label={clue.title} />}</div>
      <section className="panel intro">
        <p className="tag">{t.play.intro}: {t.regions.categories[clue.category]}</p>
        <h2>{clue.title}</h2>
        {(regionImage(clue) || clue.category === "script") && <RegionMedia clue={clue} alt={clue.title} small />}
        {clue.photos?.[0].shows && <p className="shows"><b>{t.play.shows}:</b> {clue.photos[0].shows}.</p>}
        <p>{clue.explanation}</p>
        <Where clue={clue} />
        {clue.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
        {clue.photos && <PhotoCredit photo={clue.photos[0]} />}
        <Examples title={t.play.examples} alt={clue.title} items={clue.photos?.slice(1) ?? []} place={(p) => regionName(code, p.region)} />
        <button type="button" className="btn btn-main" onClick={next}>{t.play.introNext}</button>
      </section>
    </>
  );
}

function Ask({ code, q, layer, answer, next }: { code: string; q: RegionQuestion; layer: Layer; answer: (q: RegionQuestion, given: string, ms: number) => boolean; next: () => void }) {
  const [given, setGiven] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [mark, setMark] = useState<string | null>(null);
  const shown = useRef(performance.now()), button = useRef<HTMLButtonElement>(null);
  const clue = regionClue(q.clueId), regions = regionCountry(code).regions;
  const name = (r: string) => regions.find((x) => x.code === r)!.name;
  const give = (x: string) => { if (given) return; setOk(answer(q, x, performance.now() - shown.current)); setGiven(x); };
  useEffect(() => { if (given) button.current?.focus({ preventScroll: true }); }, [given]);
  const paint = useMemo(() => {
    if (given) return cluePaint(code, clue, q.type === "clue" ? { [q.region]: "#0a4fa3" } : { [given]: ok ? "#14532a" : "#7c1f16" });
    return new Map<string, Paint>(regions.map((r) => [r.code, r.code === mark ? { fill: "#ffc81f", ring: "#0a4fa3" } : { fill: "#a9b2b3" }]));
  }, [given, mark, ok, code, clue, q, regions]);
  const photo = clue.photos?.find((p) => p.src === q.photo) ?? (given ? clue.photos?.[0] : undefined);
  const correct = q.type === "clue" ? q.clueId : q.region;
  const state = (o: string) => (!given ? "" : o === correct ? " is-right" : o === given ? " is-wrong" : " is-off");
  const map = layer && <WorldMap layer={layer} paint={paint} focus="all" onPick={given || q.type !== "tap" ? undefined : setMark} label={q.type === "tap" ? t.regions.tap : t.regions.mapLabel(country(code).name)} />;
  const typical = q.type !== "tap" || !given || clue.regions.includes(given);

  if (given) return (
    <>
      <div className="region-stage">{map}</div>
      <section className={`panel feedback is-docked ${ok ? "is-ok" : "is-bad"}`} aria-live="assertive">
        <h2>{ok ? `✓ ${t.play.right}` : `✗ ${t.play.wrong}`}{!ok && q.type !== "clue" ? `, ${name(given)}` : ""}</h2>
        {!typical && ok && <p>{t.regions.alsoRight}</p>}
        <p><b>{clue.title}</b></p>
        {photo || clue.drawing ? <RegionMedia clue={clue} src={photo?.src} alt={clue.title} /> : clue.category === "script" && <RegionText clue={clue} small />}
        {photo?.shows && <p className="shows"><b>{t.play.shows}:</b> {photo.shows}.</p>}
        <p>{clue.explanation}</p>
        <Where clue={clue} />
        {!ok && q.type === "clue" && <><p><b>{regionClue(given).title}</b></p><Where clue={regionClue(given)} /></>}
        {clue.mnemonic && <p className="memo"><b>{t.play.memo}:</b> {clue.mnemonic}</p>}
        {photo && <PhotoCredit photo={photo} />}
        <Examples title={t.play.examples} alt={clue.title} items={clue.photos?.filter((p) => p !== photo) ?? []} place={(p) => regionName(code, p.region)} />
        <button ref={button} type="button" className="btn btn-main" onClick={next}>{t.play.next}</button>
      </section>
    </>
  );
  // Bilder nur, wenn jede Antwort eines hat, sonst verriete die Bildart die Lösung.
  const pictures = q.type === "clue" && q.options.every((o) => regionImage(regionClue(o)));
  if (q.type === "clue") return (
    <div className="stage stage-grid">
      <h1 className="question">{t.regions.clue(name(q.region))}</h1>
      <div className="tiles">{q.options.map((o) => <button key={o} type="button" className={`tile${state(o)}`} onClick={() => give(o)}>{pictures ? <span className="tile-picture"><img src={regionImage(regionClue(o))} alt="" draggable={false} /><b>{regionClue(o).text}</b></span> : <RegionText clue={regionClue(o)} small />}</button>)}</div>
    </div>
  );
  return (
    <>
      <div className={q.type === "tap" ? "stage stage-small" : "stage"}><RegionMedia clue={clue} src={q.photo} alt={t.play.image} /></div>
      <p className="tag region-tag">{t.regions.categories[clue.category]}{clue.category === "phone" || clue.category === "postal" || clue.category === "script" ? "" : `: ${clue.title}`}</p>
      <h1 className="question">{q.type === "tap" ? t.regions.tap : t.regions.which}</h1>
      {q.type === "tap" ? (
        <div className="answer-map">
          {map}
          <button type="button" className="btn btn-main" disabled={!mark} onClick={() => mark && give(mark)}>{mark ? t.regions.confirm(name(mark)) : t.regions.pickFirst}</button>
        </div>
      ) : <div className="answers">{q.options.map((o) => <button key={o} type="button" className="answer" onClick={() => give(o)}>{name(o)}</button>)}</div>}
    </>
  );
}
