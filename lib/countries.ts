import list from "@/data/countries.json";

const names = new Map(list.map((c) => [c.code, c.name]));

const key = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const lookup = new Map<string, string>();
for (const c of list) for (const n of [c.code, c.name, ...c.aliases]) lookup.set(key(n), c.code);

export const countryName = (code: string) => names.get(code) ?? code;

/** Country code for a name or ISO3 code as printed in a source table. */
export const findCountry = (text: string): string | null => lookup.get(key(text)) ?? null;
