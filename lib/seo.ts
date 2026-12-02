import { brand } from "./brand";
import { HTML_LANG, type Locale } from "./i18n/config";

/** Adds inLanguage to a JSON-LD node on non-English pages. English output is unchanged. */
export function withInLanguage<T extends object>(schema: T, locale: Locale): T {
  if (locale === "en") return schema;
  return { ...schema, inLanguage: HTML_LANG[locale] };
}

const SITE_URL = brand.siteUrl;

/** One business entity for the whole site. Other JSON-LD nodes reference it by this @id. */
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const businessRef = { "@id": BUSINESS_ID };

/** Our Google Business Profile. */
export const GOOGLE_BUSINESS_PROFILE_URL = "https://share.google/wBpVLrncOCcj32BUk";

/** The one business entity for the whole site, identical in every locale. */
export function buildBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: "Cape Town Concierge",
    legalName: "WHY CAPE TOWN (Pty) Ltd",
    url: SITE_URL,
    telephone: "+27636746131",
    areaServed: { "@type": "City", name: "Cape Town" },
    hasMap: GOOGLE_BUSINESS_PROFILE_URL,
    sameAs: [
      GOOGLE_BUSINESS_PROFILE_URL,
      "https://www.instagram.com/capetown_concierge_official",
      "https://www.tiktok.com/@capetown_concierge",
    ],
  };
}

/**
 * Real live vehicle slugs, lowercase. Used when the API is unreachable at build time
 * (sitemap and vehicle page static params). Keep in sync when vehicles change.
 */
export const FALLBACK_VEHICLE_SLUGS: string[] = [
  "audi-a4",
  "bmw-5-series-for-hire-with-driver",
  "bmw-x5-for-hire-with-driver",
  "8-seater-staria-van-with-driver",
  "mercedes-benz-e-class",
  "mercedes-s-class-for-hire-with-driver",
  "mercedes-v-class-private-chauffeur-service",
  "range-rover-sport-chauffeur-service",
];

/** Internal link to a vehicle page. Always lowercase so links match the canonical URL. */
export function vehicleHref(slug?: string | null): string {
  const clean = (slug || "").trim().toLowerCase();
  return clean ? `/chauffeur-hire/${clean}` : "/chauffeur-hire";
}
