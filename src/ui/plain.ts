/** Für die Suche: ohne Akzente und in Kleinbuchstaben. */
export const plain = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
