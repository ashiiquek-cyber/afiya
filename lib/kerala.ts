/**
 * Content for the Kochi-to-Kochi Kerala journeys (Escape 8 days, Discovery 9, Immersion 10).
 * Every fact and line here is copied from the Figma frames 564:186, 564:503 and 564:822
 * (components/trip/frames/Kerala*.tsx). Photos are the frames' own, converted to webp in
 * public/kerala/; the hero depth layers were split from them (foreground cut out, background
 * painted in behind it).
 */
import { JOURNEY_NAMES } from "@/lib/enquire";
import { TRIPS, type Experience } from "@/lib/trips";

export type KPlace = "kochi" | "munnar" | "thekkady" | "alleppey" | "kumarakom";

export type KDay = { n: number; title: string; line: string; night?: string };

export type KStop = {
  place: KPlace;
  name: string;
  when: string; // "Days 1 and 7–8"
  nights: string; // "1 night + 1 night at the end"
  line: string; // the "Four places" panel line
  days: KDay[];
};

export type KeralaJourney = {
  days: number;
  nights: number;
  name: string;
  hero: { title: [string, string]; img: string };
  intro: string[];
  placesTitle: [string, string];
  dayIntro: string;
  stops: KStop[];
  included: string[];
  experiences: Experience[];
  cta: string; // closing photo
};

export const PLACE_IMG: Record<KPlace, { panel: string; card: string; alt: string }> = {
  kochi: { panel: "/kerala/kochi-nets", card: "/kerala/kochi-net-fisher", alt: "Chinese fishing nets at Fort Kochi." },
  munnar: { panel: "/kerala/munnar-gold", card: "/kerala/munnar-tea", alt: "Tea gardens on the hills around Munnar." },
  thekkady: { panel: "/kerala/thekkady-lake", card: "/kerala/thekkady-forest", alt: "Periyar lake and its forest at Thekkady." },
  alleppey: { panel: "/kerala/alleppey-houseboat", card: "/kerala/alleppey-canoe", alt: "A houseboat on the Alleppey backwaters." },
  kumarakom: { panel: "/kerala/kumarakom-houseboat", card: "/kerala/kumarakom-lake", alt: "Houseboat and lakeside palms at Kumarakom." },
};

const LINE: Record<KPlace, string> = {
  kochi: "A harbour city of layered heritage. Fort Kochi sets the tone for the journey.",
  munnar: "Mountain landscapes, waterfalls on the road up and tea plantations in every direction.",
  thekkady: "Wilderness at the edge of Periyar, where the hills turn to spice country.",
  alleppey: "The backwaters at their stillest, seen from the water.",
  kumarakom: "A lakeside stay on the quiet side of the backwaters.",
};

const stop = (place: KPlace, when: string, nights: string, days: KDay[]): KStop => ({
  place, name: place[0].toUpperCase() + place.slice(1), when, nights, line: LINE[place], days,
});
const exp = (days: number) => TRIPS.find((t) => t.pkg === "kerala" && t.days === days)?.experiences ?? [];

const INCLUDED = [
  "Hotel accommodation", "Daily breakfast", "Private AC vehicle", "Airport transfers",
  "Sightseeing as per itinerary", "Applicable hotel taxes",
];

export const KERALA_JOURNEYS: KeralaJourney[] = [
  {
    days: 8, nights: 7, name: JOURNEY_NAMES["kerala/8"],
    hero: { title: ["Discover the", "soul of Kerala"], img: "/kerala/hero-8" },
    intro: [
      "Begin in Fort Kochi, where the harbour and its old streets carry Kerala’s heritage. From there the road climbs into Munnar’s tea-covered mountains, moves on to Thekkady’s wilderness and settles on the peaceful backwaters of Alleppey.",
      "Eight days, four destinations: a compact journey built around the essential highlights of Kerala.",
    ],
    placesTitle: ["Four places,", "one journey"],
    dayIntro: "Kochi, Munnar, Thekkady, Alleppey. Private road journey, from Kochi.",
    stops: [
      stop("kochi", "Days 1 and 7–8", "1 night + 1 night at the end", [
        { n: 1, title: "Arrival in Kochi", line: "Airport pickup, hotel check-in and Fort Kochi sightseeing.", night: "Kochi" },
        { n: 7, title: "Alleppey to Kochi", line: "Return to Kochi, leisure and shopping.", night: "Kochi" },
        { n: 8, title: "Departure", line: "Airport transfer." },
      ]),
      stop("munnar", "Days 2–3", "2 nights", [
        { n: 2, title: "Kochi to Munnar", line: "Scenic drive, waterfalls and mountain landscapes.", night: "Munnar" },
        { n: 3, title: "Explore Munnar", line: "Tea plantations, Mattupetty Dam and Echo Point.", night: "Munnar" },
      ]),
      stop("thekkady", "Day 4", "1 night", [
        { n: 4, title: "Munnar to Thekkady", line: "Scenic transfer, spice plantation and Periyar experience.", night: "Thekkady" },
      ]),
      stop("alleppey", "Days 5–6", "2 nights", [
        { n: 5, title: "Thekkady to Alleppey", line: "Travel to Alleppey and enjoy the backwater experience.", night: "Alleppey" },
        { n: 6, title: "Alleppey", line: "Traditional houseboat cruise and overnight stay.", night: "Alleppey · houseboat" },
      ]),
    ],
    included: [...INCLUDED, "Houseboat stay where specified"],
    experiences: exp(8),
    cta: "/kerala/palms-dusk",
  },
  {
    days: 9, nights: 8, name: JOURNEY_NAMES["kerala/9"],
    hero: { title: ["Beyond the ordinary.", "Into Kerala."], img: "/kerala/hero-9" },
    intro: [
      "Begin in Fort Kochi, then climb into Munnar’s tea-covered mountains and on to Thekkady’s wilderness before the road comes down to the peaceful lakeside at Kumarakom.",
      "Nine days give Munnar three nights among the tea gardens and Kumarakom two beside the water, so the mountains and the backwaters each get room to breathe.",
    ],
    placesTitle: ["Four places,", "given room"],
    dayIntro: "Kochi, Munnar, Thekkady, Kumarakom. Private road journey, unhurried, from Kochi.",
    stops: [
      stop("kochi", "Days 1 and 9", "1 night", [
        { n: 1, title: "Arrival in Kochi", line: "Airport pickup and Fort Kochi exploration.", night: "Kochi" },
        { n: 9, title: "Departure", line: "Transfer to Kochi Airport." },
      ]),
      stop("munnar", "Days 2–4", "3 nights", [
        { n: 2, title: "Kochi to Munnar", line: "Waterfalls and scenic mountain drive.", night: "Munnar" },
        { n: 3, title: "Explore Munnar", line: "Tea gardens, viewpoints and sightseeing.", night: "Munnar" },
        { n: 4, title: "Munnar leisure", line: "Tea plantation experiences and relaxation.", night: "Munnar" },
      ]),
      stop("thekkady", "Days 5–6", "2 nights", [
        { n: 5, title: "Munnar to Thekkady", line: "Scenic transfer and spice plantation visit.", night: "Thekkady" },
        { n: 6, title: "Explore Thekkady", line: "Periyar boating and nature experiences.", night: "Thekkady" },
      ]),
      stop("kumarakom", "Days 7–8", "2 nights", [
        { n: 7, title: "Thekkady to Kumarakom", line: "Resort check-in and lakeside experience.", night: "Kumarakom" },
        { n: 8, title: "Explore Kumarakom", line: "Backwater cruise and relaxation.", night: "Kumarakom" },
      ]),
    ],
    included: INCLUDED,
    experiences: exp(9),
    cta: "/kerala/palms-sunset",
  },
  {
    days: 10, nights: 9, name: JOURNEY_NAMES["kerala/10"],
    hero: { title: ["Experience Kerala,", "unhurried."], img: "/kerala/hero-10" },
    intro: [
      "Ten days let the route slow down. Two nights in Kochi’s heritage quarter, three in Munnar’s mountains, two in Thekkady’s wilderness, then a night on the Alleppey backwaters and another beside the lake at Kumarakom.",
      "Fewer transfers, longer stays and more time on the ground: Kerala at the pace it was meant to be seen.",
    ],
    placesTitle: ["Five places,", "no rush"],
    dayIntro: "Kochi, Munnar, Thekkady, Alleppey, Kumarakom. Slow travel, private road journey, from Kochi.",
    stops: [
      stop("kochi", "Days 1–2 and 10", "2 nights", [
        { n: 1, title: "Arrival in Kochi", line: "Airport pickup and Fort Kochi.", night: "Kochi" },
        { n: 2, title: "Explore Kochi", line: "Heritage sightseeing and leisure.", night: "Kochi" },
        { n: 10, title: "Departure", line: "Transfer to Kochi Airport." },
      ]),
      stop("munnar", "Days 3–5", "3 nights", [
        { n: 3, title: "Kochi to Munnar", line: "Waterfalls and scenic drive.", night: "Munnar" },
        { n: 4, title: "Explore Munnar", line: "Tea plantations and sightseeing.", night: "Munnar" },
        { n: 5, title: "Munnar exploration", line: "Top Station, Kundala Lake and leisure.", night: "Munnar" },
      ]),
      stop("thekkady", "Days 6–7", "2 nights", [
        { n: 6, title: "Munnar to Thekkady", line: "Scenic transfer and spice plantation.", night: "Thekkady" },
        { n: 7, title: "Explore Thekkady", line: "Periyar boating and nature experiences.", night: "Thekkady" },
      ]),
      stop("alleppey", "Day 8", "1 night", [
        { n: 8, title: "Thekkady to Alleppey", line: "Houseboat check-in and backwater experience.", night: "Alleppey · houseboat" },
      ]),
      stop("kumarakom", "Day 9", "1 night", [
        { n: 9, title: "Alleppey to Kumarakom", line: "Resort stay and lakeside backwater experience.", night: "Kumarakom" },
      ]),
    ],
    included: [...INCLUDED, "Houseboat stay where specified"],
    experiences: exp(10),
    cta: "/kerala/palms-sunset",
  },
];

export const findKerala = (days: number) => KERALA_JOURNEYS.find((j) => j.days === days);

/** Stay types per place, from the frames' "Stays" section. */
export const STAYS: { title: string; line: string; places: KPlace[] }[] = [
  { title: "Mountain-view stays", line: "Rooms that look out over the hills of Munnar.", places: ["munnar"] },
  { title: "Resorts by the water", line: "Resort stays beside the water.", places: ["alleppey", "kumarakom"] },
  { title: "Boutique hotels", line: "Intimate stays where the journey begins and ends.", places: ["kochi"] },
];
