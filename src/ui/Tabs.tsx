import { t } from "../i18n";
import { useApp } from "./state";

export function Tabs({ active }: { active: "home" | "regions" }) {
  const { go } = useApp();
  return (
    <nav className="tabs" aria-label={t.tabs.label}>
      {(["home", "regions"] as const).map((name) => <button key={name} type="button" aria-current={active === name ? "page" : undefined} onClick={() => active !== name && go({ name }, true)}>{t.tabs[name]}</button>)}
    </nav>
  );
}
