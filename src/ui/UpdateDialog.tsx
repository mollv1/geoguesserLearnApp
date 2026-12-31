import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { postpone, Updater, type Release } from "./update";

/** Fragt, ob die neue Version geladen werden soll. Nach «Ja» lädt sie und öffnet den Installer von Android. */
export function UpdateDialog({ release, onClose }: { release: Release; onClose: () => void }) {
  const u = t.update;
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"ask" | "loading" | "ready" | "failed">("ask");
  const [percent, setPercent] = useState(0);
  const open = useRef(true), loading = useRef(false), close = useRef(onClose);
  close.current = onClose;

  // Eigener Eintrag im Verlauf: Die Zurück-Taste schliesst zuerst dieses Fenster.
  useEffect(() => {
    dialog.current?.showModal();
    history.pushState({ ...history.state, dialog: true }, "");
    const pop = () => { postpone(release); close.current(); };
    addEventListener("popstate", pop);
    const sub = Updater.addListener("progress", (e) => setPercent(e.percent));
    return () => {
      open.current = false;
      removeEventListener("popstate", pop);
      void sub.then((s) => s.remove());
      if (loading.current) void Updater.cancel();
    };
  }, [release]);

  const install = () => Updater.install().catch(() => setState("failed"));
  const start = async () => {
    setState("loading"); setPercent(0); loading.current = true;
    try {
      await Updater.download({ url: release.url, sha256: release.sha256 });
      loading.current = false;
      if (!open.current) return;
      setState("ready");
      await install();
    } catch { loading.current = false; if (open.current) setState("failed"); }
  };
  const leave = () => history.back();

  return (
    <dialog ref={dialog} className="ask" aria-labelledby="update-title" onCancel={(e) => { e.preventDefault(); leave(); }}>
      <h2 id="update-title">{u.title(release.version)}</h2>
      {state === "ask" && <p>{u.question(release.megabytes)}</p>}
      {state === "loading" && <><span className="bar bar-wide"><i style={{ width: `${percent}%`, background: "var(--blue)" }} /></span><p role="status">{u.loading(percent)}</p></>}
      {state === "ready" && <p role="status">{u.ready}</p>}
      {state === "failed" && <p role="alert">{u.failed}</p>}
      <div className="row-btns">
        {state === "ask" && <button type="button" className="btn btn-main" onClick={() => void start()}>{u.yes}</button>}
        {state === "ready" && <button type="button" className="btn btn-main" onClick={() => void install()}>{u.install}</button>}
        {state === "failed" && <button type="button" className="btn btn-main" onClick={() => void start()}>{u.retry}</button>}
        <button type="button" className="btn btn-alt" onClick={leave}>{state === "loading" ? u.cancel : u.later}</button>
      </div>
    </dialog>
  );
}
