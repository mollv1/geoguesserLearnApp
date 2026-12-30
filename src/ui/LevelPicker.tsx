import type { Level } from "../engine/questions";
import { switchLevel } from "../engine/progress";
import { t } from "../i18n";
import { useApp } from "./state";

/** Schwierigkeit wählen. Gilt überall, bei Auto steigt sie mit dem Können. Jede Stufe hat ihren eigenen Fortschritt. */
export function LevelPicker({ short }: { short?: boolean }) {
  const { progress, update } = useApp(), now = progress.settings.level;
  return (
    <div className="levels" role="group" aria-label={t.settings.level}>
      <div className="seg">{t.levels.names.map((name, v) => <button key={name} type="button" aria-pressed={now === v} onClick={() => v !== now && update((p) => switchLevel(p, v as 0 | Level), true)}>{name}</button>)}</div>
      {!short && <p className="muted">{t.levels.hint[now]}</p>}
    </div>
  );
}
