import { de, type Texts } from "./de";
export const t: Texts = de;
export const listNames = (names: string[]) => new Intl.ListFormat("de-CH", { type: "conjunction" }).format(names);
