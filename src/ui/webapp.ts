import { Capacitor } from "@capacitor/core";

/** Web-App: im Browser und auf dem iPhone. Die Android-App bringt alle Dateien schon mit. */
export const isWeb = !Capacitor.isNativePlatform();
/** iPads geben sich als Mac aus, haben aber einen Touchscreen. */
export const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const canVibrate = !isWeb || "vibrate" in navigator;
export const canStoreOffline = isWeb && "serviceWorker" in navigator && "caches" in window;

/** Gleicher Name wie in scripts/web-app.ts. */
const MEDIA = "metamap-media";
type Pack = { files: string[]; megabytes: number };

export function registerWebApp(): void {
  if (!canStoreOffline || !import.meta.env.PROD) return;
  const running = !!navigator.serviceWorker.controller;
  void navigator.serviceWorker.register("./sw.js").then((reg) => {
    // Beim letzten Mal wurde eine neue Version geladen: jetzt, beim Start, darauf wechseln.
    if (!running || !reg.waiting) return;
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
    reg.waiting.postMessage("start");
  }).catch(() => undefined);
}

const pack = async (): Promise<Pack> => {
  const r = await fetch("./media.json");
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
const missing = async (files: string[]) => {
  const cache = await caches.open(MEDIA), have = new Set((await cache.keys()).map((r) => r.url));
  return files.filter((f) => !have.has(new URL(f, location.href).href));
};
export async function offlineState(): Promise<{ total: number; missing: number; megabytes: number }> {
  const { files, megabytes } = await pack();
  return { total: files.length, missing: (await missing(files)).length, megabytes };
}
/** Lädt alle Bilder. Nach einem Abbruch geht es beim nächsten Mal dort weiter. */
export async function storeOffline(progress: (done: number, total: number) => void): Promise<void> {
  void navigator.storage?.persist?.().catch(() => undefined);
  const { files } = await pack(), todo = await missing(files), cache = await caches.open(MEDIA);
  let done = files.length - todo.length;
  progress(done, files.length);
  const worker = async () => {
    for (let f = todo.pop(); f; f = todo.pop()) { await cache.add(f); progress(++done, files.length); }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}
