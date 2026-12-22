import { localizedVehicleName } from "../../../lib/i18n/vehicleNames";
import type { Metadata } from "next";
import RelatedLinks from "../../../components/common/RelatedLinks";
import ChauffeurServicesPage from "../../../components/sections/chauffeur-services/ChauffeurServicesPage";
import { brand } from "../../../lib/brand";
import { businessRef, vehicleHref } from "../../../lib/seo";
import { localizeMetadata } from "../../../lib/i18n/metadata";
import { localeFromParam, type Locale } from "../../../lib/i18n/config";
import { getContent, overlayContent } from "../../../lib/i18n/slugs";
import { withInLanguage } from "../../../lib/seo";

import { serverT, setRequestLocale } from "../../../lib/i18n/server";
import type { TFunction } from "../../../lib/i18n/messages";
type CarPhoto = {
  cover_photos?: string;
  is_featured?: boolean;
};

type CarItem = {
  title?: string;
  slug?: string;
  short_description?: string;
  highlight?: string;
  body?: string;
  cover_photos?: CarPhoto[];
  images?: CarPhoto[];
  number_of_seats?: number;
  price?: string | number;
  is_active?: boolean;
};

type CarsApiItem = {
  car?: CarItem;
} & Partial<CarItem>;

export type FeaturedVehicleItem = {
  title: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  seats?: number;
  priceUsd?: number;
};

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function truncateText(text: string, maxLength: number) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
}

const CHAUFFEUR_VEHICLE_DESC = (tt: TFunction): Record<string, string> => ({
    "BMW X5": tt("chauffeur-hire.a-luxury-suv-with-elevated"),
});

// Varied alt text so the cards do not repeat one sentence. Each names the vehicle.
const CARD_ALT_PATTERNS = (tt: TFunction): Array<(title: string) => string> => ([
  (t) => tt("chauffeur-hire.chauffeur-cape-town-private-vehicle", { t }),
  (t) => tt("chauffeur-hire.for-chauffeur-hire-in-cape", { t }),
  (t) => tt("chauffeur-hire.chauffeur-driven-in-cape-town", { t }),
  (t) => tt("chauffeur-hire.with-a-private-chauffeur-cape", { t }),
]);

async function getVehicles(tt: TFunction, locale: Locale): Promise<FeaturedVehicleItem[]> {
  try {
    const response = await fetch(
      "https://web-production-1ab9.up.railway.app/api/cars-for-hire/all/",
      { next: { revalidate: 300 } }
    );
    if (!response.ok) return [];
    const data = await response.json();
    const sourceArray: CarsApiItem[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.results)
      ? data.results
      : [];
    return (
      sourceArray.map((item: CarsApiItem, index: number) => {
        const rawCar = item?.car || item;
        if (!rawCar?.title) return null;
        const car = overlayContent(rawCar, getContent(locale, "vehicles", String(rawCar.slug ?? "")));
        const imageArray = car.cover_photos || car.images || [];
        const featuredPhoto =
          imageArray.find((photo: CarPhoto) => photo?.is_featured)?.cover_photos ||
          imageArray[0]?.cover_photos ||
          "";
        return {
          title: localizedVehicleName(locale, car.title ?? rawCar.title),
          description:
            (locale !== "en" ? getContent(locale, "vehicles", String(rawCar.slug ?? ""))?.short_description?.trim() : undefined) ||
            (rawCar.title === "Hyundai Staria" && car.number_of_seats
              ? tt("chauffeur-hire.a-premium-seat-people-carrier", { number_of_seats: car.number_of_seats })
              : undefined) ||
            CHAUFFEUR_VEHICLE_DESC(tt)[rawCar.title] ||
            car.short_description ||
            car.highlight ||
            truncateText(stripHtml(car.body || ""), 140) ||
            tt("chauffeur-hire.luxury-chauffeur-vehicle-available-for"),
          href:
            typeof car.slug === "string" && car.slug.trim()
              ? vehicleHref(car.slug)
              : "/chauffeur-hire",
          image: featuredPhoto,
          alt: CARD_ALT_PATTERNS(tt)[index % CARD_ALT_PATTERNS(tt).length](localizedVehicleName(locale, car.title ?? rawCar.title)),
          seats: car.number_of_seats,
          priceUsd: car.price ? Number(String(car.price).replace(/[^0-9.]/g, "")) || undefined : undefined,
        };
      }) as Array<FeaturedVehicleItem | null>
    ).filter((item): item is FeaturedVehicleItem => item !== null);
  } catch {
    return [];
  }
}

const SITE_URL = brand.siteUrl;
const OG_IMAGE = `${SITE_URL}/images/og-cape-town-concierge.jpg`;

const META_TITLE = "Chauffeur Hire Cape Town | Private Driver & Luxury Car Hire";
const META_DESCRIPTION =
  "Chauffeur hire in Cape Town: PDP-licensed private drivers and luxury cars for airport transfers, executive travel and full days. Enquire on WhatsApp.";

const baseMetadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  keywords: [
    "chauffeur hire Cape Town",
    "chauffeur hire in Cape Town",
    "private chauffeur Cape Town",
    "luxury car hire with driver Cape Town",
    "executive chauffeur Cape Town",
    "chauffeur service Cape Town",
  ],
  alternates: {
    canonical: `${SITE_URL}/chauffeur-hire`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    url: `${SITE_URL}/chauffeur-hire`,
    siteName: brand.name,
    type: "website",
    locale: "en_ZA",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Chauffeur hire in Cape Town, private driver and luxury vehicle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default async function ChauffeurServicesLandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = localeFromParam(localeParam);
  setRequestLocale(locale);
  const tt = serverT();
  const vehicles = await getVehicles(tt, locale);

  const areaServed = [
    { "@type": "City", name: tt("chauffeur-hire.cape-town") },
    { "@type": "AdministrativeArea", name: tt("chauffeur-hire.cape-winelands") },
    { "@type": "AdministrativeArea", name: tt("chauffeur-hire.garden-route") },
    { "@type": "AdministrativeArea", name: tt("chauffeur-hire.western-cape") },
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "Chauffeur Hire in Cape Town",
        url: `${SITE_URL}/chauffeur-hire`,
        description:
          "Chauffeur hire in Cape Town: private drivers and luxury vehicles for executive travel, airport transfers, and full-day chauffeur hire across the Western Cape.",
        image: [`${SITE_URL}/images/hero-car.jpg`],
      },
      {
        "@type": "Service",
        name: "Chauffeur Hire in Cape Town",
        serviceType: "Chauffeur Hire",
        provider: businessRef,
        areaServed,
        image: [`${SITE_URL}/images/hero-car.jpg`],
        description:
          "Private chauffeur hire in Cape Town: luxury vehicles with PDP-licensed drivers for executive travel, airport transfers, multi-day corporate schedules, and full-day private hire across the Western Cape.",
        url: `${SITE_URL}/chauffeur-hire`,
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "What is included when I hire a chauffeur in Cape Town?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Every chauffeur hire booking includes the vehicle, a professional PDP-licensed chauffeur, fuel, and toll fees. For airport transfers your driver tracks your flight and meets you at arrivals with a name board. For full-day chauffeur hire we plan the route around your schedule.",
            },
          },
          {
            "@type": "Question",
            name: "Do you offer chauffeur-driven airport transfers in Cape Town?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. We provide 24/7 chauffeured airport transfers to and from Cape Town International. Meet-and-greet at arrivals, real-time flight tracking, and luggage assistance are included in every transfer.",
            },
          },
          {
            "@type": "Question",
            name: "Can I hire a chauffeur for a full day?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Full-day chauffeur hire is available for city travel, wine routes, meetings, restaurant runs, scenic drives, and bespoke itineraries. The day runs entirely on your schedule with the same driver and vehicle throughout.",
            },
          },
          {
            "@type": "Question",
            name: "Which vehicles are available for chauffeur hire?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Our fleet includes the BMW 5-Series, BMW X5, Hyundai Staria (8 seats), Mercedes V-Class (6 seats), and Range Rover Sport. All vehicles are premium, climate-controlled, and privately driven, no ride-sharing.",
            },
          },
          {
            "@type": "Question",
            name: "Is a private chauffeur better than self-driving in Cape Town?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "For most visitors, yes, especially for airport transfers, wine routes, and long scenic drives. You arrive relaxed, your group travels together, and there's no parking, no navigation, and no designated driver required.",
            },
          },
          {
            "@type": "Question",
            name: "How do we book a chauffeur for a visiting executive?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Message us on WhatsApp with the flight details, arrival time, hotel, and any onward schedule. We confirm the driver, the vehicle, and the flat fare in writing, usually within 30 minutes.",
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Chauffeur Hire",
            item: `${SITE_URL}/chauffeur-hire`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(withInLanguage(structuredData, locale)),
        }}
      />
      <ChauffeurServicesPage vehicles={vehicles} />
      <RelatedLinks
        title={tt("chauffeur-hire.private-tours-with-a-chauffeur")}
        text="Prefer a planned day out? Our private tours include your own chauffeur and vehicle."
        links={[
          { href: "/tours", label: "Compare the best private tours in Cape Town" },
          { href: "/tours/cape-peninsula-tour", label: "Cape Point private tour from Cape Town" },
          { href: "/tours/winelands-chauffeur-drive", label: "Private Winelands tour from Cape Town" },
        ]}
      />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return localizeMetadata(baseMetadata, locale, { path: "/chauffeur-hire" });
}
