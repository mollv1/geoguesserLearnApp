import { useEffect, useRef, useState } from "react";
import { COVERAGE_SOURCE, PHOTOS, VERSION } from "../data";
import { ImportError, parseProgress, resetProgress, type Settings as S } from "../engine/progress";
import { t } from "../i18n";
import { exportProgress } from "../storage/storage";
import { PhotoCredit } from "../ui/ClueMedia";
import { Page } from "../ui/Page";
import { LevelPicker } from "../ui/LevelPicker";
import { useApp } from "../ui/state";
import { canStoreOffline, canVibrate, isApple, isInstalled, isWeb, offlineState, storeOffline } from "../ui/webapp";
import { findUpdate, type Release } from "../ui/update";
import { UpdateDialog } from "../ui/UpdateDialog";
import srcs from "../generated/sources.json";

function Toggle({ label, hint, value, set }: { label: string; hint?: string; value: boolean; set: (v: boolean) => void }) {
  return <label className="setting"><span>{label}{hint && <small>{hint}</small>}</span><input type="checkbox" role="switch" checked={value} onChange={(e) => set(e.target.checked)} /></label>;
}

/** Nur im Browser: Anleitung für den Home-Bildschirm und alle Bilder für unterwegs laden. */
function WebApp() {
  const w = t.webapp;
  const [state, setState] = useState<{ total: number; missing: number; megabytes: number } | null>(null);
  const [running, setRunning] = useState(false), [failed, setFailed] = useState(false);
  useEffect(() => { void offlineState().then(setState, () => undefined); }, []);
  const start = async () => {
    setRunning(true); setFailed(false);
    try { await storeOffline((done, total) => setState((s) => ({ megabytes: s?.megabytes ?? 0, total, missing: total - done }))); }
    catch { setFailed(true); }
    setRunning(false);
  };
  return (
    <section>
      <h2>{w.title}</h2>
      {!isInstalled() && <p className="note">{isApple ? w.apple : w.other}</p>}
      {state && (state.missing === 0 ? <p>{w.ready}</p> : <>
        <p className="muted">{w.hint(state.megabytes)}</p>
        {running ? <><span className="bar bar-wide"><i style={{ width: `${(1 - state.missing / state.total) * 100}%`, background: "var(--blue)" }} /></span><p role="status">{w.progress(state.total - state.missing, state.total)}</p></>
          : <div className="row-btns"><button type="button" className="btn btn-alt" onClick={() => void start()}>{w.load}</button></div>}
      </>)}
      {failed && <p role="alert">{w.failed}</p>}
    </section>
  );
}

/** Nur in der Android-App: von Hand nach einer neuen Version suchen. */
function UpdateCheck() {
  const u = t.update;
  const [state, setState] = useState<"" | "checking" | "current" | "offline">("");
  const [release, setRelease] = useState<Release | null>(null);
  const check = async () => {
    setState("checking");
    try { const r = await findUpdate(); setRelease(r); setState(r ? "" : "current"); } catch { setState("offline"); }
  };
  return <>
    <div className="row-btns"><button type="button" className="btn btn-alt" disabled={state === "checking"} onClick={() => void check()}>{u.check}</button></div>
    <p role="status">{state && u[state]}</p>
    {release && <UpdateDialog release={release} onClose={() => setRelease(null)} />}
  </>;
}

export function Settings() {
  const { progress, update, go, inRound } = useApp();
  const s = progress.settings, x = t.settings;
  const set = (part: Partial<S>) => update((p) => ({ ...p, settings: { ...p.settings, ...part } }));
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [ask, setAsk] = useState(false);
  const read = async (f: File | undefined) => {
    if (!f) return;
    try { const p = parseProgress(await f.text()); update(() => p, true); setMsg(x.imported); }
    catch (e) { setMsg(e instanceof ImportError ? x.importFail[e.message as keyof typeof x.importFail] : x.importFail.other); }
  };
  return (
    <Page title={x.title}>
      <section>
        <div className="setting"><span>{x.theme}</span><div className="seg">{(["system", "light", "dark"] as const).map((v) => <button key={v} type="button" aria-pressed={s.theme === v} onClick={() => set({ theme: v })}>{x.themes[v]}</button>)}</div></div>
        <div className="setting setting-wide"><span>{x.level}</span><LevelPicker /><p className="muted">{t.levels.own}{inRound && ` ${t.levels.restarts}`}</p>{progress.moved !== undefined && <p className="muted">{t.levels.moved(progress.moved)}</p>}</div>
        <Toggle label={x.sound} value={s.sound} set={(sound) => set({ sound })} />
        {canVibrate && <Toggle label={x.vibration} value={s.vibration} set={(vibration) => set({ vibration })} />}
        <Toggle label={x.percentages} hint={x.percentagesHint} value={s.percentages} set={(percentages) => set({ percentages })} />
        <Toggle label={x.partial} hint={x.partialHint} value={s.partial} set={(partial) => set({ partial })} />
        {!isWeb && <Toggle label={x.updateCheck} hint={x.updateCheckHint} value={s.updateCheck} set={(updateCheck) => set({ updateCheck })} />}
      </section>
      {canStoreOffline && <WebApp />}
      <section>
        <h2>{x.data}</h2>
        <p className="muted">{x.importReplace}</p>
        <div className="row-btns">
          <button type="button" className="btn btn-alt" onClick={() => void exportProgress(progress).catch(() => undefined)}>{x.export}</button>
          <button type="button" className="btn btn-alt" onClick={() => file.current?.click()}>{x.import}</button>
          <button type="button" className="btn btn-alt" onClick={() => setAsk(true)}>{x.reset}</button>
        </div>
        {ask && <div className="note"><p>{x.resetConfirm}</p><div className="row-btns">{([false, true] as const).map((all) => <button key={String(all)} type="button" className="btn btn-danger" onClick={() => { update((p) => resetProgress(p, all), true); setAsk(false); }}>{all ? x.resetAll : x.resetLevel(t.levels.names[s.level])}</button>)}<button type="button" className="btn btn-alt" onClick={() => setAsk(false)}>{x.cancel}</button></div></div>}
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} />
        <p role="status">{msg}</p>
      </section>
      <section>
        <h2>{x.about}</h2>
        <ul className="rows"><li><button type="button" onClick={() => go({ name: "formula" })}><span>{x.formula}</span></button></li><li><button type="button" onClick={() => go({ name: "credits" })}><span>{x.credits}</span></button></li></ul>
        <p className="muted">{x.version} {VERSION}</p>
        {!isWeb && <UpdateCheck />}
      </section>
    </Page>
  );
}

export function Formula() {
  const f = t.formula;
  return <Page title={t.settings.formula}><section className="prose"><p>{f.intro}</p><ul>{f.parts.map((p) => <li key={p}>{p}</li>)}</ul><p>{f.evidence}</p><p>{f.country}</p><p>{f.confusion}</p><p>{f.fade}</p></section></Page>;
}

export function Credits() {
  const c = t.credits;
  return (
    <Page title={t.settings.credits}>
      <section className="prose"><p>{c.drawings}</p>
        <ul><li><a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">{c.map}</a></li><li><a href="https://github.com/mledoze/countries" target="_blank" rel="noreferrer">{c.data}</a></li><li><a href="https://www.geonames.org/" target="_blank" rel="noreferrer">{c.cities}</a></li><li>{c.fonts}</li></ul>
        <p>{c.disclaimer}</p><h2>{c.photos}</h2><p>{c.photosNote}</p>{PHOTOS.map((m) => <PhotoCredit key={m.src} photo={m} />)}<h2>{c.sources}</h2>
        <ul className="sources">{[COVERAGE_SOURCE, ...srcs].map((s) => <li key={s}><a href={s} target="_blank" rel="noreferrer">{decodeURIComponent(s.replace("https://", ""))}</a></li>)}</ul>
      </section>
    </Page>
  );
}
