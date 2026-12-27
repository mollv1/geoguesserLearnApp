import { VERSION } from "../data";

const API = "https://api.github.com/repos/mollv1/geoguesserlearnapp/releases/latest";
export const RELEASES = "https://github.com/mollv1/geoguesserlearnapp/releases/latest";

export function isNewer(a: string, b: string): boolean {
  const [x, y] = [a, b].map((v) => v.replace(/^v/, "").split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
export async function newerVersion(): Promise<string | null> {
  if (!navigator.onLine) return null;
  try {
    const r = await fetch(API, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const tag: unknown = (await r.json()).tag_name;
    return typeof tag === "string" && isNewer(tag, VERSION) ? tag.replace(/^v/, "") : null;
  } catch { return null; }
}
