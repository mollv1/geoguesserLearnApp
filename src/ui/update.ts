import { CapacitorHttp, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { VERSION } from "../data";

/** Liegt bei jedem Release ab 0.26.0. Die API erlaubt pro Adresse nur 60 Anfragen in der Stunde, im Mobilfunk teilen sich viele eine Adresse. */
const FILE = "https://github.com/mollv1/geoguesserLearnApp/releases/latest/download/update.json";
const API = "https://api.github.com/repos/mollv1/geoguesserlearnapp/releases/latest";
const ASKED = "metamap-update-later";

export type Release = { version: string; url: string; sha256: string; megabytes: number };

/** Eigenes Android-Plugin: android/app/src/main/java/io/github/mollv1/metamap/UpdaterPlugin.java */
export const Updater = registerPlugin<{
  download(o: { url: string; sha256: string }): Promise<void>;
  cancel(): Promise<void>;
  install(): Promise<void>;
  addListener(event: "progress", fn: (e: { percent: number }) => void): Promise<PluginListenerHandle>;
}>("Updater");

export function isNewer(a: string, b: string): boolean {
  const [x, y] = [a, b].map((v) => v.replace(/^v/, "").split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

type Answer = { tag_name?: string; assets?: { name: string; size: number; digest?: string | null; browser_download_url: string }[] };
/** Das APK aus der Antwort von GitHub (update.json hat dieselben Felder), oder null, wenn es nichts Neueres gibt. */
export function pickRelease(answer: Answer, current: string): Release | null {
  const version = answer.tag_name?.replace(/^v/, "");
  const apk = answer.assets?.find((a) => a.name.endsWith(".apk"));
  if (!version || !apk?.digest?.startsWith("sha256:") || !isNewer(version, current)) return null;
  return { version, url: apk.browser_download_url, sha256: apk.digest.slice(7), megabytes: Math.round(apk.size / 1e6) };
}

/** Wirft einen Fehler, wenn GitHub nicht erreichbar ist. */
export async function findUpdate(): Promise<Release | null> {
  try {
    const f = await CapacitorHttp.get({ url: FILE, responseType: "json", connectTimeout: 8000, readTimeout: 8000 });
    if (f.status === 200) return pickRelease((typeof f.data === "string" ? JSON.parse(f.data) : f.data) as Answer, VERSION);
  } catch { /* dann die API fragen */ }
  const r = await fetch(API, { signal: AbortSignal.timeout(8000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return pickRelease(await r.json() as Answer, VERSION);
}

/** Nach «Später» fragt die App für diese Version erst am nächsten Tag wieder. */
const mark = (r: Release) => `${r.version} ${new Date().toDateString()}`;
export const postpone = (r: Release) => localStorage.setItem(ASKED, mark(r));
export const isPostponed = (r: Release) => localStorage.getItem(ASKED) === mark(r);
