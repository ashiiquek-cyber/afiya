/**
 * Content for the "Plan your trip" landing page (/plan-your-trip), the parent of the six journey pages.
 *
 * Nothing here is new information. Kochi facts are copied from the Kerala journey frames
 * (components/trip/frames/Kerala*.tsx: "Four places" stops, day-by-day lines, summary paragraph);
 * Calicut facts come from lib/calicut.ts. Map positions are real coordinates.
 */
import { CALICUT_JOURNEYS, CLIMATE } from "@/lib/calicut";
import { JOURNEY_NAMES } from "@/lib/enquire";

export type PlanStop = { name: string; when: string; nights: string };

export type PlanJourney = {
  pkg: "kerala" | "wayanad-mysuru";
  days: number;
  nights: number;
  name: string;
  href: string;
  /** Summary sentence from the journey page. */
  summary: string;
  stops: PlanStop[];
  /** Highlights, from the day-by-day itinerary. */
  highlights: string[];
  /** Route through these places, in order (keys of GEO). */
  route: GeoKey[];
  img: string;
  imgSmall: string;
  alt: string;
  /** Optional facts line (Calicut journeys publish drive distance and climate). */
  facts?: string[];
};

/* ---------- Geography ---------- */

export const GEO = {
  kochi: { lat: 9.9312, lon: 76.2673, label: "Kochi" },
  munnar: { lat: 10.0889, lon: 77.0595, label: "Munnar" },
  thekkady: { lat: 9.6031, lon: 77.1615, label: "Thekkady" },
  alleppey: { lat: 9.4981, lon: 76.3388, label: "Alleppey" },
  kumarakom: { lat: 9.6175, lon: 76.4301, label: "Kumarakom" },
  calicut: { lat: 11.2588, lon: 75.7804, label: "Calicut" },
  wayanad: { lat: 11.6085, lon: 76.083, label: "Wayanad" },
  mysuru: { lat: 12.2958, lon: 76.6394, label: "Mysuru" },
  ooty: { lat: 11.4102, lon: 76.695, label: "Ooty" },
} as const;
export type GeoKey = keyof typeof GEO;

/**
 * public/trip/kerala-upright.svg (Natural Earth admin-1, equirectangular at 10.5° N) spans
 * 557.7 × 1000 for lat 12.79–8.29 N, lon 74.86–77.41 E (checked against the coast at Kochi,
 * Calicut, Alleppey and Kannur).
 */
export const KERALA_SVG = { w: 557.7, h: 1000, n: 12.79, s: 8.29, west: 74.86, east: 77.41 };
export const keralaXY = (lat: number, lon: number): [number, number] => [
  ((lon - KERALA_SVG.west) / (KERALA_SVG.east - KERALA_SVG.west)) * KERALA_SVG.w,
  ((KERALA_SVG.n - lat) / (KERALA_SVG.n - KERALA_SVG.s)) * KERALA_SVG.h,
];
/**
 * The line north: Kochi, Kodungallur, Chavakkad, Ponnani, Tirur, Calicut. The middle points sit a
 * few kilometres inland of those coastal towns so the line reads apart from the coastline.
 */
export const COAST_NORTH: [number, number][] = [
  [9.9312, 76.2673], [10.227, 76.27], [10.58, 76.1], [10.77, 76.01], [10.95, 75.99], [11.2588, 75.7804],
];

/* ---------- Journeys ---------- */

const KOCHI: PlanJourney[] = [
  {
    pkg: "kerala", days: 8, nights: 7, name: JOURNEY_NAMES["kerala/8"], href: "/plan-your-trip/kerala/8-days",
    summary: "Eight days, four destinations: a compact journey built around the essential highlights of Kerala.",
    stops: [
      { name: "Kochi", when: "Days 1 and 7–8", nights: "1 night + 1 night at the end" },
      { name: "Munnar", when: "Days 2–3", nights: "2 nights" },
      { name: "Thekkady", when: "Day 4", nights: "1 night" },
      { name: "Alleppey", when: "Days 5–6", nights: "2 nights" },
    ],
    highlights: ["Fort Kochi sightseeing", "Mattupetty Dam and Echo Point", "Spice plantation and Periyar", "Overnight houseboat cruise"],
    route: ["kochi", "munnar", "thekkady", "alleppey", "kochi"],
    img: "/plan/k8.webp", imgSmall: "/plan/k8-960.webp", alt: "Tea-covered hills under morning light.",
  },
  {
    pkg: "kerala", days: 9, nights: 8, name: JOURNEY_NAMES["kerala/9"], href: "/plan-your-trip/kerala/9-days",
    summary: "Nine days give Munnar three nights among the tea gardens and Kumarakom two beside the water, so the mountains and the backwaters each get room to breathe.",
    stops: [
      { name: "Kochi", when: "Days 1 and 9", nights: "1 night" },
      { name: "Munnar", when: "Days 2–4", nights: "3 nights" },
      { name: "Thekkady", when: "Days 5–6", nights: "2 nights" },
      { name: "Kumarakom", when: "Days 7–8", nights: "2 nights" },
    ],
    highlights: ["Fort Kochi exploration", "A leisure day in the tea gardens", "Periyar boating", "Kumarakom backwater cruise"],
    route: ["kochi", "munnar", "thekkady", "kumarakom", "kochi"],
    img: "/plan/k9.webp", imgSmall: "/plan/k9-960.webp", alt: "A houseboat on a palm-lined lake.",
  },
  {
    pkg: "kerala", days: 10, nights: 9, name: JOURNEY_NAMES["kerala/10"], href: "/plan-your-trip/kerala/10-days",
    summary: "Fewer transfers, longer stays and more time on the ground: Kerala at the pace it was meant to be seen.",
    stops: [
      { name: "Kochi", when: "Days 1–2 and 10", nights: "2 nights" },
      { name: "Munnar", when: "Days 3–5", nights: "3 nights" },
      { name: "Thekkady", when: "Days 6–7", nights: "2 nights" },
      { name: "Alleppey", when: "Day 8", nights: "1 night" },
      { name: "Kumarakom", when: "Day 9", nights: "1 night" },
    ],
    highlights: ["Kochi heritage sightseeing", "Top Station and Kundala Lake", "Periyar boating", "A night on an Alleppey houseboat", "Lakeside stay at Kumarakom"],
    route: ["kochi", "munnar", "thekkady", "alleppey", "kumarakom", "kochi"],
    img: "/plan/k10.webp", imgSmall: "/plan/k10-960.webp", alt: "A traditional houseboat moored below coconut palms.",
  },
];

const CALICUT_IMG: Record<number, { img: string; small: string; alt: string }> = {
  7: { img: "/calicut/journey-7.webp", small: "/calicut/journey-7-960.webp", alt: "Mysore Palace and its gardens." },
  9: { img: "/calicut/journey-9.webp", small: "/calicut/journey-9-960.webp", alt: "Soochipara Falls in Wayanad." },
  11: { img: "/calicut/journey-11.webp", small: "/calicut/journey-11-960.webp", alt: "A Nilgiri Mountain Railway train near Coonoor." },
};

/** Highlights pulled from each stop's line in lib/calicut.ts. */
const CALICUT_HIGHLIGHTS: Record<number, string[]> = {
  7: ["Lakkidi Viewpoint and Pookode Lake", "Edakkal Caves and Banasura Sagar Dam", "Mysuru Palace", "Chamundi Hills and Brindavan Gardens"],
  9: ["Soochipara Falls", "Early jeep safari at Muthanga", "Mysuru Palace and Chamundi Hills", "The river island of Srirangapatna"],
  11: ["Edakkal Caves and Soochipara Falls", "Mysuru Palace", "Nilgiri Mountain Railway to Coonoor", "A working tea estate and Ooty Lake"],
};

const CALICUT: PlanJourney[] = CALICUT_JOURNEYS.map((j) => {
  const km = j.legs.reduce((s, l) => s + l.km, 0);
  return {
    pkg: "wayanad-mysuru" as const, days: j.days, nights: j.nights, name: j.name,
    href: `/plan-your-trip/wayanad-mysuru/${j.days}-days`,
    summary: j.statement,
    stops: j.stops.map((s) => ({ name: s.name, when: s.days, nights: s.nights })),
    highlights: CALICUT_HIGHLIGHTS[j.days],
    route: j.stops.map((s) => s.place as GeoKey).concat("calicut"),
    img: CALICUT_IMG[j.days].img, imgSmall: CALICUT_IMG[j.days].small, alt: CALICUT_IMG[j.days].alt,
    facts: [`About ${km} km by road`, `${CLIMATE[j.days]}, September to March`, j.route],
  };
});

export const GATEWAYS = [
  { key: "kochi", no: "01", label: "Southern gateway", city: "Kochi", journeys: KOCHI },
  { key: "calicut", no: "02", label: "Northern gateway", city: "Calicut", journeys: CALICUT },
] as const;

/** Scene 06: places the six journeys actually visit. */
export const SOUL = [
  { img: "/calicut/tea-texture.webp", small: "/calicut/tea-texture-960.webp", alt: "Tea estate seen from above.", place: "Tea country", where: "Munnar · Ooty" },
  { img: "/plan/canoe.webp", small: "/plan/canoe-960.webp", alt: "A canoe gliding down a palm-shaded canal.", place: "Backwaters", where: "Alleppey · Kumarakom" },
  { img: "/plan/forest-mist.webp", small: "/plan/forest-mist-960.webp", alt: "Rain forest in drifting mist.", place: "Forest", where: "Wayanad · Periyar" },
  { img: "/plan/nets-gold.webp", small: "/plan/nets-gold-960.webp", alt: "Chinese fishing nets at Fort Kochi.", place: "The coast", where: "Fort Kochi · Kozhikode" },
  { img: "/plan/palace-hall.webp", small: "/plan/palace-hall-960.webp", alt: "A painted hall inside Mysore Palace.", place: "Heritage", where: "Mysuru" },
  { img: "/plan/tea-leaves.webp", small: "/plan/tea-leaves-960.webp", alt: "Tea bushes on a hillside estate.", place: "Plantations", where: "Munnar · Wayanad" },
  { img: "/plan/nilgiri-train.webp", small: "/plan/nilgiri-train-960.webp", alt: "The Nilgiri Mountain Railway in the hills.", place: "The mountain railway", where: "Ooty · Coonoor" },
];
