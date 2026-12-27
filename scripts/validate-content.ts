/** Prüft die erzeugten Inhalte und bricht den Build bei Fehlern ab. */
import { readFileSync, readdirSync } from "node:fs";
import { validateContent } from "./validate";

const index = JSON.parse(readFileSync("src/generated/index.json", "utf8"));
const clues = new Map();
for (const f of readdirSync("src/generated/countries")) for (const c of JSON.parse(readFileSync(`src/generated/countries/${f}`, "utf8"))) clues.set(c.id, c);
const ids = index.clues.map((c: { id: string }) => c.id);
const errors = validateContent(index.countries, [...clues.values()], ids);
if (errors.length) { console.error(`${errors.length} Fehler in den Inhalten:\n- ${errors.slice(0, 60).join("\n- ")}`); process.exit(1); }
console.log(`Inhalte geprüft: ${clues.size} Merkmale, ${index.countries.length} Länder, keine Fehler.`);
