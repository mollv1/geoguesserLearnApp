/** Vite-Erweiterung: erzeugt sw.js und media.json, damit die Web-App ohne Netz läuft. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Läuft im Service Worker, nicht im Bau. SHELL und VERSION werden davor gesetzt. */
const WORKER = `
const APP = "metamap-app-" + VERSION, MEDIA = "metamap-media";
self.addEventListener("install", (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))));
// Eine neue Version wartet, bis MetaMap neu startet. So passen Seite und Dateien immer zusammen.
self.addEventListener("message", (e) => { if (e.data === "start") self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("metamap-app-") && k !== APP) await caches.delete(k);
  // Fotos ändern sich nie. Eine Zeichnung behält beim Überarbeiten ihren Namen, darum neu laden.
  const media = await caches.open(MEDIA);
  for (const r of await media.keys()) if (r.url.endsWith(".svg")) { const ok = await fetch(r, { cache: "reload" }).catch(() => null); if (ok && ok.ok) await media.put(r, ok); else if (ok) await media.delete(r); }
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("/media.json")) return;
  if (e.request.mode === "navigate") {
    e.respondWith(caches.match("./index.html").then((hit) => hit || fetch(e.request)));
    return;
  }
  const media = url.pathname.includes("/media/");
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (media && r.ok) { const copy = r.clone(); void caches.open(MEDIA).then((c) => c.put(e.request, copy)); }
    return r;
  })));
});
`;

export function webApp(): Plugin {
  let out = "dist";
  return {
    name: "metamap-web-app", apply: "build",
    configResolved(c) { out = c.build.outDir; },
    closeBundle() {
      const all = (readdirSync(out, { recursive: true }) as string[]).map((f) => f.replaceAll("\\", "/")).filter((f) => statSync(`${out}/${f}`).isFile());
      const media = all.filter((f) => f.startsWith("media/")).sort();
      const shell = all.filter((f) => !f.startsWith("media/") && !["sw.js", "media.json"].includes(f)).sort();
      const hash = createHash("sha256").update(WORKER);
      for (const f of [...shell, ...media.filter((m) => m.endsWith(".svg"))]) hash.update(f).update(readFileSync(`${out}/${f}`));
      const megabytes = Math.round(media.reduce((n, f) => n + statSync(`${out}/${f}`).size, 0) / 1e6);
      writeFileSync(`${out}/media.json`, JSON.stringify({ files: media, megabytes }));
      writeFileSync(`${out}/sw.js`, `const VERSION = ${JSON.stringify(hash.digest("hex").slice(0, 12))}, SHELL = ${JSON.stringify(shell.map((f) => `./${f}`))};${WORKER}`);
    },
  };
}
