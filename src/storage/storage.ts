import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { emptyProgress, parseProgress, type Progress } from "../engine/progress";

const FILE = "progress.json", TEMP = "progress.tmp.json", BACKUP = "progress.bak.json";
const native = Capacitor.isNativePlatform();

/** Kleiner IndexedDB-Speicher für den Browser. */
const db = () => new Promise<IDBDatabase>((ok, fail) => {
  const r = indexedDB.open("metamap", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fail(r.error);
});
const kv = async <T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) => {
  const d = await db();
  return new Promise<T>((ok, fail) => {
    const tx = d.transaction("kv", mode), r = run(tx.objectStore("kv"));
    tx.oncomplete = () => { d.close(); ok(r.result); };
    tx.onerror = () => { d.close(); fail(tx.error); };
  });
};
const read = async (path: string) => (await Filesystem.readFile({ path, directory: Directory.Data, encoding: Encoding.UTF8 })).data as string;

export async function load(): Promise<Progress> {
  if (!native) {
    const text = await kv<string | undefined>("readonly", (s) => s.get(FILE));
    return text ? parseProgress(text) : emptyProgress();
  }
  for (const path of [FILE, TEMP, BACKUP]) {
    try { return parseProgress(await read(path)); } catch { /* nächste Kopie versuchen */ }
  }
  return emptyProgress();
}

let queue: Promise<unknown> = Promise.resolve();
/** Speichert nacheinander. Auf Android zuerst in eine zweite Datei, damit ein Abbruch nie den Stand zerstört. */
export function save(p: Progress): Promise<void> {
  const data = JSON.stringify(p);
  const job = queue.then(async () => {
    if (!native) { await kv("readwrite", (s) => s.put(data, FILE)); return; }
    const opt = { directory: Directory.Data };
    await Filesystem.writeFile({ path: TEMP, data, encoding: Encoding.UTF8, ...opt });
    await Filesystem.deleteFile({ path: BACKUP, ...opt }).catch(() => undefined);
    await Filesystem.rename({ from: FILE, to: BACKUP, directory: Directory.Data, toDirectory: Directory.Data }).catch(() => undefined);
    await Filesystem.rename({ from: TEMP, to: FILE, directory: Directory.Data, toDirectory: Directory.Data });
  });
  queue = job.catch(() => undefined);
  return job;
}

export async function exportProgress(p: Progress): Promise<void> {
  const name = `metamap-spielstand-${new Date().toISOString().slice(0, 10)}.json`, data = JSON.stringify(p);
  if (native) {
    const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri] });
    return;
  }
  // Auf dem iPhone öffnet das den Teilen-Dialog, dort geht «In Dateien sichern».
  const file = new File([data], name, { type: "application/json" });
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
