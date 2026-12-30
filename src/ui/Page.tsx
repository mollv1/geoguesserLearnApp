import type { ReactNode } from "react";
import { t } from "../i18n";
import { Gear } from "./Gear";
import { useApp } from "./state";

export function Page({ title, children }: { title: string; children: ReactNode }) {
  const { back } = useApp();
  return (
    <main className="page">
      <header className="page-head"><button type="button" className="icon-btn" aria-label={t.settings.back} onClick={back}>‹</button><h1>{title}</h1><Gear /></header>
      <div className="page-body">{children}</div>
    </main>
  );
}
