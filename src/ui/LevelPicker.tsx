import type { Level } from "../engine/questions";
import { t } from "../i18n";
import { useApp } from "./state";

/** Schwierigkeit wählen. Gilt überall, bei Auto steigt sie mit dem Können. */
export function LevelPicker({ short }: { short?: boolean }) {
  const { progress, update } = useApp(), now = progress.settings.level;
  return (
    <div className="levels" role="group" aria-label={t.settings.level}>
      <div className="seg">{t.levels.names.map((name, v) => <button key={name} type="button" aria-pressed={now === v} onClick={() => update((p) => ({ ...p, settings: { ...p.settings, level: v as 0 | Level } }))}>{name}</button>)}</div>
      {!short && <p className="muted">{t.levels.hint[now]}</p>}
    </div>
  );
}
