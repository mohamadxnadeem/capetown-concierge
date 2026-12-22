import type { Locale } from "./config";
import arReviews from "../../messages/ar/reviews.json";
import ptReviews from "../../messages/pt-BR/reviews.json";
import ruReviews from "../../messages/ru/reviews.json";
import arNames from "../../messages/ar/reviewer-names.json";
import ruNames from "../../messages/ru/reviewer-names.json";

type Dict = Record<string, string>;
const REVIEWS: Record<Locale, Dict> = {
  en: {},
  ar: arReviews as Dict,
  "pt-BR": ptReviews as Dict,
  ru: ruReviews as Dict,
};

/**
 * HOW TO ADD TRANSLATIONS FOR NEW REVIEWS
 * 1. Add the review to lib/googleReviews.json as usual (it gets an "id", for example "2026-12-jane-d").
 * 2. Add the same id with the translated text to messages/ar/reviews.json, messages/pt-BR/reviews.json
 *    and messages/ru/reviews.json. Keep the meaning, no em dashes.
 * 3. For Arabic and Russian, add the reviewer name (exactly as in the JSON) to
 *    messages/ar/reviewer-names.json and messages/ru/reviewer-names.json. Portuguese keeps names as written.
 * A review or name with no entry simply shows the original, so nothing breaks while translations are pending.
 */
const NAMES: Partial<Record<Locale, Dict>> = { ar: arNames as Dict, ru: ruNames as Dict };

/** Reviewer name in the page script (Arabic or Cyrillic). Falls back to the name as written. */
export function reviewerName(locale: Locale, name: string): string {
  return NAMES[locale]?.[name] || name;
}

/** Review text in the page language. Falls back to the original English text. */
export function reviewText(locale: Locale, id: string, text: string): string {
  if (locale === "en") return text;
  return REVIEWS[locale][id] || text;
}

/** "Nov 2026" in the page language. Keeps the English label when the date is missing. */
export function reviewDateLabel(locale: Locale, date: string | null, label: string | null): string | null {
  if (locale === "en" || !date) return label;
  const m = date.match(/^(\d{4})-(\d{2})/);
  if (!m) return label;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1));
  const tag = locale === "ar" ? "ar-AE" : locale;
  try {
    return new Intl.DateTimeFormat(tag, { month: "short", year: "numeric", timeZone: "UTC" }).format(d);
  } catch {
    return label;
  }
}

/** "Russian" becomes "русского" style names via Intl, falling back to the English name. */
export function languageName(locale: Locale, englishName: string): string {
  if (locale === "en") return englishName;
  const codes: Record<string, string> = { Russian: "ru", Arabic: "ar", Japanese: "ja", English: "en" };
  const code = codes[englishName];
  if (!code) return englishName;
  try {
    return new Intl.DisplayNames([locale], { type: "language" }).of(code) || englishName;
  } catch {
    return englishName;
  }
}
