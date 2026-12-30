import { t } from "../i18n";
import { isOverlay, useApp } from "./state";

/** Zahnrad zu den Einstellungen. Steht auf jeder Seite, eine laufende Runde wartet darunter. */
export function Gear() {
  const { go, screen } = useApp();
  if (isOverlay(screen)) return null;
  return (
    <button type="button" className="icon-btn gear" aria-label={t.home.settings} onClick={() => go({ name: "settings" })}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9" strokeWidth="3.4" strokeDasharray="3.534" strokeDashoffset="1.767" /><circle cx="12" cy="12" r="5.6" strokeWidth="3.2" /></svg>
    </button>
  );
}
