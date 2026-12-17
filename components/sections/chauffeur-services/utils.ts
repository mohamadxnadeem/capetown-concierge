import { Car, FaqItem } from "./types";
export { buildWhatsAppLink } from "../../../lib/whatsapp";
import { brand } from "../../../lib/brand";
import { FULL_DAY_HOURS } from "../../../lib/serviceHours";

import { enT } from "../../../lib/i18n/messages";
import type { TFunction } from "../../../lib/i18n/messages";
export function stripHtml(html?: string) {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export function getPrimaryImage(car: Car) {
  const imageArray = car.cover_photos || car.images || [];
  const sorted = [...imageArray].sort((a, b) => (a.order || 0) - (b.order || 0));
  return (
    sorted.find((photo) => photo.is_featured)?.cover_photos ||
    sorted[0]?.cover_photos ||
    ""
  );
}

export function formatCurrency(amount: number) {
  if (!amount || Number.isNaN(amount)) return "";
  return `R${Math.round(amount).toLocaleString()}`;
}

export function formatPrice(price?: string | number, tt: TFunction = enT) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(String(price).replace(/[^0-9.]/g, ""));
  return isNaN(num) || num === 0 ? "" : tt("utils.from-r-per-day", { toLocaleString: Math.round(num).toLocaleString() });
}

function toPositive(raw?: string | number | null): number {
  if (raw === undefined || raw === null || raw === "") return 0;
  const num = Number(String(raw).replace(/[^0-9.]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

/** The one day rate used everywhere: car.price, falling back to car.price_from. 0 when neither is set. */
export function getBaseDailyRate(
  price?: string | number,
  priceFrom?: string | number
) {
  return toPositive(price) || toPositive(priceFrom);
}

export function getRateAmount(car: Car): number {
  return getBaseDailyRate(car.price, car.price_from);
}

/** Keeps acronyms such as SUV in capitals and lowercases ordinary words. */
const KNOWN_ACRONYMS = new Set(["suv", "mpv", "vip", "4x4", "rv"]);
export function formatVehicleType(type?: string): string {
  const raw = (type || "").trim();
  if (!raw) return "vehicle";
  return raw
    .split(/\s+/)
    .map((w) =>
      KNOWN_ACRONYMS.has(w.toLowerCase()) || (w.length > 1 && w.length <= 4 && w === w.toUpperCase() && /[A-Z]/.test(w))
        ? w.toUpperCase()
        : w.toLowerCase()
    )
    .join(" ");
}

// Letters pronounced with a leading vowel sound when spoken out (S-U-V = "an ess-you-vee").
const VOWEL_SOUND_LETTERS = new Set("AEFHILMNORSX".split(""));

/** "a" or "an" for the given phrase, by sound. Handles acronyms (an SUV, a VIP) and names (an Audi). */
export function articleFor(text: string): "a" | "an" {
  const first = text.trim().split(/\s+/)[0] || "";
  if (!first) return "a";
  if (/^[A-Z0-9]{2,}$/.test(first) && /[A-Z]/.test(first)) {
    return VOWEL_SOUND_LETTERS.has(first[0]) ? "an" : "a";
  }
  const w = first.toLowerCase();
  if (/^(uni|use|usu|eu|one|ubi)/.test(w)) return "a";
  if (/^(hour|honest|heir)/.test(w)) return "an";
  return /^[aeiou]/.test(w) ? "an" : "a";
}

export function withArticle(text: string): string {
  return `${articleFor(text)} ${text}`;
}

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function getDiscountPercent(days: number) {
  if (days >= 5) return 20;
  if (days === 4) return 15;
  if (days === 3) return 10;
  if (days === 2) return 5;
  return 0;
}

export function calculateDiscountedRate(baseRate: number, discountPercent: number) {
  if (!baseRate) return 0;
  return baseRate - baseRate * (discountPercent / 100);
}

// Shared copy helpers. Everything vehicle specific comes from the car record.
export const FULL_DAY_HOURS_LINE =
  (tt: TFunction) => (tt("utils.each-full-day-is-up", { hours: FULL_DAY_HOURS }));

// "Mercedes S Class with driver" -> "Mercedes S Class"
export function getVehicleName(car: Car): string {
  const raw = (car.title || "").replace(/\s+(with|for hire).*$/i, "").trim();
  return raw || "Luxury Vehicle";
}

export function getSeoKeyword(car: Car): string {
  if (car.seo_keyword) return car.seo_keyword;
  return `${getVehicleName(car)} Chauffeur Cape Town`;
}

// "R7,850" from the live record, or "" when there is no price
export function getDayRate(car: Car): string {
  const num = getRateAmount(car);
  if (!num) return "";
  return `R${Math.round(num).toLocaleString("en-US")}`;
}

function seatsText(car: Car, tt: TFunction) {
  return car.number_of_seats ? tt("utils.up-to-passengers", { number_of_seats: car.number_of_seats }) : "your party";
}

// One list, used by the visible FAQ and by the FAQPage JSON-LD.
export function buildFaqs(car: Car, tt: TFunction): FaqItem[] {
  const name = getVehicleName(car);
  const rate = getDayRate(car);
  const luggage = car.luggage_capacity
    ? tt("utils.and-space-for", { luggage_capacity: car.luggage_capacity, bags: car.luggage_capacity === 1 ? "bag" : "bags" })
    : "";

  return [
    {
      question: tt("utils.how-much-does-a-with", { aname: withArticle(name) }),
      answer: rate
        ? tt("utils.hiring-the-with-a-private", { name, rate, FULL_DAY_HOURS_LINE: FULL_DAY_HOURS_LINE(tt) })
        : tt("utils.pricing-for-the-with-a", { name }),
    },
    {
      question: tt("utils.how-long-is-a-full"),
      answer: tt("utils.up-to-8-hours-and", { hours: FULL_DAY_HOURS }),
    },
    {
      question: tt("utils.can-i-book-a-chauffeur", { aname: withArticle(name) }),
      answer: tt("utils.yes-your-chauffeur-tracks-your", { name }),
    },
    {
      question: tt("utils.can-i-hire-a-with", { aname: withArticle(name) }),
      answer: tt("utils.yes-the-cape-peninsula-is"),
    },
    {
      question: tt("utils.can-i-use-the-for", { name }),
      answer: tt("utils.yes-your-chauffeur-drives-you"),
    },
    {
      question: tt("utils.can-i-hire-the-with", { name }),
      answer: tt("utils.yes-full-day-private-hire", { FULL_DAY_HOURS_LINE: FULL_DAY_HOURS_LINE(tt) }),
    },
    {
      question: tt("utils.how-many-passengers-and-bags", { name }),
      answer: tt("utils.the-takes-if-your-party", { name, car: seatsText(car, tt), luggage }),
    },
    {
      question: tt("utils.is-the-chauffeur-service-private", { name }),
      answer: tt("utils.yes-every-booking-is-fully"),
    },
    {
      question: tt("utils.what-is-included-when-i", { name }),
      answer: tt("utils.your-booking-includes-a-professional", { name }),
    },
    {
      question: tt("utils.how-do-i-book-the", { name }),
      answer: tt("utils.message-us-on-whatsapp-with"),
    },
  ];
}

export function getVehicleMetaTitle(car: Car): string {
  if (car.meta_title) return car.meta_title;
  const name = getVehicleName(car);
  const rate = getDayRate(car);
  const withPrice = rate ? `${name} Chauffeur Cape Town | From ${rate}/day` : "";
  if (withPrice && withPrice.length <= 60) return withPrice;
  const plain = `${name} Chauffeur Cape Town | ${brand.name}`;
  return plain.length <= 60 ? plain : `${name} Chauffeur Cape Town`;
}

export function getVehicleMetaDescription(car: Car): string {
  if (car.meta_description) return car.meta_description;
  const name = getVehicleName(car);
  const rate = getDayRate(car);
  const raw = rate
    ? `${name} chauffeur in Cape Town from ${rate} per day. Airport transfers, Peninsula and Winelands tours, fuel included. Enquire on WhatsApp.`
    : `${name} chauffeur in Cape Town. Airport transfers, Peninsula and Winelands tours, fuel included. Enquire on WhatsApp.`;
  return raw.length <= 160 ? raw : raw.slice(0, 157).trimEnd() + "...";
}
