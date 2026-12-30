import { App as Native } from "@capacitor/app";
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Progress } from "./engine/progress";
import type { SessionConfig } from "./engine/session";
import { t } from "./i18n";
import { Home } from "./screens/Home";
import { List } from "./screens/List";
import { Play } from "./screens/Play";
import { RegionPlay } from "./screens/RegionPlay";
import { RegionScreen, Regions } from "./screens/Regions";
import { Credits, Formula, Settings } from "./screens/Settings";
import { load, save } from "./storage/storage";
import { AppContext, type Screen } from "./ui/state";
import { isApple, isInstalled } from "./ui/webapp";
import { newerVersion, RELEASES } from "./ui/update";

const HOME: Screen = { name: "home" };
const native = Capacitor.isNativePlatform();
const HINT = "metamap-install-hint";

export function App() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [screen, setScreen] = useState<Screen>(HOME);
  const [failed, setFailed] = useState(false);
  const [update, setUpdate] = useState<string | null>(null);
  const [hint, setHint] = useState(() => !native && isApple && !isInstalled() && !localStorage.getItem(HINT));
  const closeHint = () => { localStorage.setItem(HINT, "1"); setHint(false); };
  const current = useRef<Progress | null>(null);

  useEffect(() => { void load().then((p) => { current.current = p; setProgress(p); if (native && p.settings.updateCheck) void newerVersion().then(setUpdate); }); }, []);

  // Jede Ansicht ist ein Eintrag im Verlauf. So funktionieren Zurück-Taste und Zurück-Geste überall gleich.
  useEffect(() => {
    history.replaceState(HOME, "");
    const pop = (e: PopStateEvent) => setScreen((e.state as Screen | null) ?? HOME);
    addEventListener("popstate", pop);
    const sub = native ? Native.addListener("backButton", ({ canGoBack }) => { if (canGoBack && (history.state as Screen).name !== "home") history.back(); else void Native.exitApp(); }) : null;
    return () => { removeEventListener("popstate", pop); void sub?.then((s) => s.remove()); };
  }, []);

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

  const change = useCallback((fn: (p: Progress) => Progress) => {
    if (!current.current) return;
    current.current = fn(current.current);
    setProgress(current.current);
    save(current.current).then(() => setFailed(false), () => setFailed(true));
  }, []);
  const go = useCallback((s: Screen, replace?: boolean) => { if (replace) history.replaceState(s, ""); else history.pushState(s, ""); setScreen(s); }, []);
  const back = useCallback(() => history.back(), []);
  const play = useCallback((config: SessionConfig, replace?: boolean) => go({ name: "play", config, run: Date.now() }, replace), [go]);

  if (!progress) return null;
  return (
    <AppContext value={{ progress, update: change, go, back, play }}>
      {(screen.name === "home" || screen.name === "country") && <Home selected={screen.name === "country" ? screen.code : undefined} />}
      {screen.name === "play" && <Play key={screen.run} config={screen.config} />}
      {screen.name === "regions" && <Regions />}
      {screen.name === "region" && <RegionScreen key={screen.code} code={screen.code} />}
      {screen.name === "region-play" && <RegionPlay key={screen.run} code={screen.code} mode={screen.mode} topic={screen.topic} kind={screen.kind} />}
      {screen.name === "list" && <List />}
      {screen.name === "settings" && <Settings />}
      {screen.name === "formula" && <Formula />}
      {screen.name === "credits" && <Credits />}
      {failed && <p className="toast" role="alert">{t.settings.saveFail}</p>}
      {update && screen.name === "home" && <div className="toast" role="status"><span>{t.update.available(update)}</span><a href={RELEASES} target="_blank" rel="noreferrer">{t.update.open}</a><button type="button" className="link" onClick={() => setUpdate(null)}>{t.update.later}</button></div>}
      {hint && screen.name === "home" && <div className="toast" role="status"><span>{t.webapp.install}</span><button type="button" className="link" onClick={() => { closeHint(); go({ name: "settings" }); }}>{t.webapp.how}</button><button type="button" className="link" onClick={closeHint}>{t.webapp.later}</button></div>}
    </AppContext>
  );
}
