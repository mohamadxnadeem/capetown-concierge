import type { Locale } from "./config";
import arNames from "../../messages/ar/vehicle-names.json";
import ptNames from "../../messages/pt-BR/vehicle-names.json";
import ruNames from "../../messages/ru/vehicle-names.json";

type Dict = Record<string, string>;

/**
 * Vehicle names per language, keyed by the English name from the backend (car.title, with any
 * "with driver" or "for hire" ending removed). Matching ignores case, spaces and dashes.
 * To add a new vehicle, add a line to messages/<locale>/vehicle-names.json in each language.
 * A vehicle with no line keeps its English name. English pages never use this file.
 */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const index = (d: Dict): Dict => Object.fromEntries(Object.entries(d).map(([k, v]) => [norm(k), v]));

const NAMES: Record<Locale, Dict> = {
  en: {},
  ar: index(arNames as Dict),
  "pt-BR": index(ptNames as Dict),
  ru: index(ruNames as Dict),
};

/** Name in the page language. Falls back to the English name given. Safe to call with an already translated name. */
export function localizedVehicleName(locale: Locale, englishName: string): string {
  if (locale === "en" || !englishName) return englishName;
  const cleaned = englishName.replace(/\s+(with|for hire).*$/i, "").trim();
  return NAMES[locale][norm(cleaned)] || englishName;
}
