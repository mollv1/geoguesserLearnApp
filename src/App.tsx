import { App as Native } from "@capacitor/app";
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Progress } from "./engine/progress";
import type { SessionConfig } from "./engine/session";
import { t } from "./i18n";
import { Home } from "./screens/Home";
import { List } from "./screens/List";
import { Play } from "./screens/Play";
import { Pro } from "./screens/Pro";
import { RegionPlay } from "./screens/RegionPlay";
import { RegionScreen, Regions } from "./screens/Regions";
import { Credits, Formula, Settings } from "./screens/Settings";
import { load, save } from "./storage/storage";
import { AppContext, isOverlay, type Screen } from "./ui/state";
import { isApple, isInstalled } from "./ui/webapp";
import { findUpdate, isPostponed, type Release } from "./ui/update";
import { UpdateDialog } from "./ui/UpdateDialog";

const HOME: Screen = { name: "home" };
const native = Capacitor.isNativePlatform();
const HINT = "metamap-install-hint";

export function App() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [screen, setScreen] = useState<Screen>(HOME);
  const [base, setBase] = useState<Screen>(HOME);
  const [epoch, setEpoch] = useState(0);
  const [failed, setFailed] = useState(false);
  const [update, setUpdate] = useState<Release | null>(null);
  const [asking, setAsking] = useState(false);
  const [hint, setHint] = useState(() => !native && isApple && !isInstalled() && !localStorage.getItem(HINT));
  const closeHint = () => { localStorage.setItem(HINT, "1"); setHint(false); };
  const current = useRef<Progress | null>(null);

  useEffect(() => { void load().then((p) => { current.current = p; setProgress(p); if (native && p.settings.updateCheck) void findUpdate().then((r) => { if (r && !isPostponed(r)) setUpdate(r); }, () => undefined); }); }, []);

  const show = useCallback((s: Screen) => { setScreen(s); if (!isOverlay(s)) setBase(s); }, []);

  // Jede Ansicht ist ein Eintrag im Verlauf. So funktionieren Zurück-Taste und Zurück-Geste überall gleich.
  useEffect(() => {
    history.replaceState(HOME, "");
    const pop = (e: PopStateEvent) => show((e.state as Screen | null) ?? HOME);
    addEventListener("popstate", pop);
    const sub = native ? Native.addListener("backButton", ({ canGoBack }) => { if (canGoBack && ((history.state as Screen).name !== "home" || (history.state as { dialog?: boolean }).dialog)) history.back(); else void Native.exitApp(); }) : null;
    return () => { removeEventListener("popstate", pop); void sub?.then((s) => s.remove()); };
  }, [show]);

  // Eine laufende Runde nie unterbrechen: Die Frage nach dem Update kommt nur auf der Startseite.
  useEffect(() => { if (update && screen.name === "home") setAsking(true); }, [update, screen]);

  const theme = progress?.settings.theme ?? "system";
  useEffect(() => {
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const isDark = theme === "dark" || (theme === "system" && dark.matches);
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      if (native) void SystemBars.setStyle({ style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
    };
    apply(); dark.addEventListener("change", apply);
    return () => dark.removeEventListener("change", apply);
  }, [theme]);

  const change = useCallback((fn: (p: Progress) => Progress, restart?: boolean) => {
    if (!current.current) return;
    current.current = fn(current.current);
    setProgress(current.current);
    if (restart) setEpoch((n) => n + 1);
    save(current.current).then(() => setFailed(false), () => setFailed(true));
  }, []);
  const go = useCallback((s: Screen, replace?: boolean) => { if (replace) history.replaceState(s, ""); else history.pushState(s, ""); show(s); }, [show]);
  const back = useCallback(() => history.back(), []);
  const play = useCallback((config: SessionConfig, replace?: boolean) => go({ name: "play", config, run: Date.now() }, replace), [go]);

  if (!progress) return null;
  return (
    <AppContext value={{ progress, screen, update: change, go, back, play, inRound: base.name === "play" || base.name === "pro" || base.name === "region-play" }}>
      <div className="under" inert={isOverlay(screen)}>
        {(base.name === "home" || base.name === "country") && <Home selected={base.name === "country" ? base.code : undefined} />}
        {base.name === "play" && <Play key={`${base.run}-${epoch}`} config={base.config} />}
        {base.name === "pro" && <Pro key={`${base.run}-${epoch}`} pool={base.pool} area={base.area} />}
        {base.name === "regions" && <Regions />}
        {base.name === "region" && <RegionScreen key={base.code} code={base.code} />}
        {base.name === "region-play" && <RegionPlay key={`${base.run}-${epoch}`} code={base.code} mode={base.mode} topic={base.topic} kind={base.kind} cards={base.cards} />}
        {base.name === "list" && <List />}
      </div>
      {screen.name === "settings" && <div className="over"><Settings /></div>}
      {screen.name === "formula" && <div className="over"><Formula /></div>}
      {screen.name === "credits" && <div className="over"><Credits /></div>}
      {failed && <p className="toast" role="alert">{t.settings.saveFail}</p>}
      {update && asking && <UpdateDialog release={update} onClose={() => { setAsking(false); setUpdate(null); }} />}
      {hint && screen.name === "home" && <div className="toast" role="status"><span>{t.webapp.install}</span><button type="button" className="link" onClick={() => { closeHint(); go({ name: "settings" }); }}>{t.webapp.how}</button><button type="button" className="link" onClick={closeHint}>{t.webapp.later}</button></div>}
    </AppContext>
  );
}
