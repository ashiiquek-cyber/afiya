/**
 * Content for the Calicut-to-Calicut journeys (Wayanad & Mysuru 7 / 9 days, Wayanad, Mysuru & Ooty 11 days).
 * Facts (days, nights, drive times, itinerary) come from the Figma frames 665:186, 665:586 and 666:186.
 * Copy is plain on purpose: places, distances and what happens each day.
 */

export type Place = "calicut" | "wayanad" | "mysuru" | "ooty";

export type Stop = {
  place: Place;
  name: string;
  days: string; // "Days 2–3"
  nights: string; // "2 nights"
  line: string;
  img: string;
};

export type Leg = { from: string; to: string; hours: number; km: number; via: string };

export type CalicutJourney = {
  days: number;
  nights: number;
  name: string;
  title: string; // giant hero word
  route: string; // "Calicut · Wayanad · Mysuru"
  statement: string;
  stops: Stop[];
  legs: Leg[];
  card: { img: string; alt: string; line: string };
};

/** Map coordinates (lat, lon) for the route scene. */
export const PLACES: Record<Place, { lat: number; lon: number; label: string }> = {
  calicut: { lat: 11.2588, lon: 75.7804, label: "Calicut" },
  wayanad: { lat: 11.6085, lon: 76.0830, label: "Wayanad" },
  mysuru: { lat: 12.2958, lon: 76.6394, label: "Mysuru" },
  ooty: { lat: 11.4102, lon: 76.6950, label: "Ooty" },
};
export const VIAS = [
  { lat: 11.5178, lon: 76.0237, label: "Lakkidi" },
  { lat: 11.6643, lon: 76.2585, label: "Sulthan Bathery" },
  { lat: 11.6697, lon: 76.6338, label: "Bandipur" },
  { lat: 11.5761, lon: 76.5426, label: "Mudumalai" },
  { lat: 11.5020, lon: 76.4920, label: "Gudalur" },
  { lat: 11.2800, lon: 76.2290, label: "Nilambur" },
];

/** Degrees and minutes, as printed on the stay cards. */
export function coordOf(p: Place) {
  const dm = (v: number) => `${Math.floor(v)}° ${String(Math.round((v % 1) * 60)).padStart(2, "0")}′`;
  const { lat, lon } = PLACES[p];
  return `${dm(lat)} N, ${dm(lon)} E`;
}

const calicut = (days: string): Stop => ({
  place: "calicut", name: "Calicut", days, nights: "1 night, and 1 at the end",
  line: "Airport pickup, then the evening on Kozhikode beach. You come back here for the last night before your flight.",
  img: "/calicut/stay-calicut.webp",
});
const wayanad = (days: string, nights: string, line: string): Stop => ({
  place: "wayanad", name: "Wayanad", days, nights, line, img: "/calicut/stay-wayanad.webp",
});
const mysuru = (days: string, nights: string, line: string): Stop => ({
  place: "mysuru", name: "Mysuru", days, nights, line, img: "/calicut/stay-mysuru.webp",
});

const UP = { from: "Calicut", to: "Wayanad", hours: 3, km: 85, via: "Thamarassery ghat road, Lakkidi Viewpoint" };
const ACROSS = { from: "Wayanad", to: "Mysuru", hours: 3.5, km: 140, via: "Through the Bandipur forest" };

export const CALICUT_JOURNEYS: CalicutJourney[] = [
  {
    days: 7, nights: 6, name: "Wayanad & Mysuru Essentials", title: "Wayanad",
    route: "Calicut · Wayanad · Mysuru",
    statement: "Land in Calicut. Drive up the ghat road to Wayanad, cross the Bandipur forest to Mysuru, then come back down to the coast.",
    stops: [
      calicut("Day 1 and days 6–7"),
      wayanad("Days 2–3", "2 nights", "Lakkidi Viewpoint and Pookode Lake on the way up. Next day the Edakkal Caves, Banasura Sagar Dam and a plantation walk."),
      mysuru("Days 4–5", "2 nights", "Mysuru Palace on the first afternoon. Chamundi Hills, Devaraja Market and Brindavan Gardens the next day."),
    ],
    legs: [UP, ACROSS, { from: "Mysuru", to: "Calicut", hours: 6, km: 215, via: "Back through Wayanad, with a lunch stop" }],
    card: { img: "/calicut/journey-7.webp", alt: "Mysore Palace and its gardens.", line: "Two nights in Wayanad, two in Mysuru." },
  },
  {
    days: 9, nights: 8, name: "Wayanad & Mysuru at Leisure", title: "Wayanad",
    route: "Calicut · Wayanad · Mysuru",
    statement: "The same loop with three nights in Wayanad and three in Mysuru, so there is a free day in each.",
    stops: [
      calicut("Day 1 and days 8–9"),
      wayanad("Days 2–4", "3 nights", "Edakkal Caves and Pookode Lake, then Soochipara Falls, Banasura Sagar Dam and a tea and spice plantation walk."),
      mysuru("Days 5–7", "3 nights", "An early jeep safari at Muthanga on the way. Then the palace, Chamundi Hills and the river island of Srirangapatna."),
    ],
    legs: [UP, { ...ACROSS, via: "Muthanga in the morning, then Bandipur" }, { from: "Mysuru", to: "Calicut", hours: 6, km: 215, via: "Back through Wayanad" }],
    card: { img: "/calicut/journey-9.webp", alt: "Soochipara Falls in Wayanad.", line: "Three nights in Wayanad, three in Mysuru." },
  },
  {
    days: 11, nights: 10, name: "Wayanad, Mysuru & Ooty", title: "Nilgiris",
    route: "Calicut · Wayanad · Mysuru · Ooty",
    statement: "Wayanad and Mysuru, then up into the Nilgiris to Ooty, and back to Calicut by a different road. Three states in eleven days.",
    stops: [
      calicut("Day 1 and days 10–11"),
      wayanad("Days 2–4", "3 nights", "Lakkidi Viewpoint and Pookode Lake, then the Edakkal Caves, Soochipara Falls and a plantation walk."),
      mysuru("Days 5–6", "2 nights", "Muthanga in the morning, then Mysuru Palace. Chamundi Hills and Brindavan Gardens the next day."),
      {
        place: "ooty", name: "Ooty", days: "Days 7–9", nights: "3 nights",
        line: "The Nilgiri Mountain Railway down to Coonoor, a working tea estate and an evening by Ooty Lake.",
        img: "/calicut/stay-ooty.webp",
      },
    ],
    legs: [
      UP, { ...ACROSS, via: "Muthanga in the morning, then Bandipur" },
      { from: "Mysuru", to: "Ooty", hours: 4, km: 125, via: "Bandipur, Mudumalai and the Nilgiri hairpins" },
      { from: "Ooty", to: "Calicut", hours: 6, km: 190, via: "Gudalur, Nilambur and the Nadukani ghat" },
    ],
    card: { img: "/calicut/journey-11.webp", alt: "A Nilgiri Mountain Railway train near Coonoor.", line: "Adds three nights in Ooty and the mountain railway." },
  },
];

export const findCalicut = (days: number) => CALICUT_JOURNEYS.find((j) => j.days === days);

/** Typical temperatures from September to March (approximate). */
export const CLIMATE: Record<number, string> = { 7: "18–29°C", 9: "18–29°C", 11: "10–29°C" };

/** Photo credits. Commons files are CC licensed and need attribution; Pexels photos are free to use. */
export const PHOTO_CREDITS = [
  { what: "Hills above morning cloud", who: "Jomon Kollannoor", licence: "Pexels licence", href: "https://www.pexels.com/photo/39926431/" },
  { what: "Ridge in cloud", who: "Kavin Narain", licence: "Pexels licence", href: "https://www.pexels.com/photo/9411180/" },
  { what: "Mysore Palace", who: "Sachin Shettigar", licence: "Pexels licence", href: "https://www.pexels.com/photo/34962788/" },
  { what: "Soochipara Waterfalls", who: "M.arunprasad", licence: "CC BY 2.5", href: "https://commons.wikimedia.org/wiki/File:Soochipara_Waterfalls.jpg" },
  { what: "Nilgiri Mountain Railway near Coonoor", who: "foundin_a_attic", licence: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File:Train_(32917905920).jpg" },
  { what: "Valley in mist", who: "Nandhu Kumar", licence: "Pexels licence", href: "https://www.pexels.com/photo/14844302/" },
  { what: "Tea estate from above", who: "Nicol Fernandez", licence: "Pexels licence", href: "https://www.pexels.com/photo/32807880/" },
  { what: "An Evening at Kozhikode Beach", who: "Ekuttan", licence: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:An_Evening_At_Kozhikode_Beach.jpg" },
  { what: "Wayanad, Pookode Lake", who: "Ingo Mehling", licence: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Wayanad_-_Pookode_Lake_-_1.jpg" },
  { what: "Mysore Palace at night", who: "Pinakpani", licence: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Mysore_palace_at_night_10.jpg" },
  { what: "Ooty", who: "Ambareesh Sridhar", licence: "Pexels licence", href: "https://www.pexels.com/photo/21363801/" },
  { what: "Wayanad Churam, Thamarassery", who: "Sreeraj PS", licence: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Wayanad_Churam_thamarasseri.jpg" },
  { what: "Misty ridge", who: "Sayan Samanta", licence: "Pexels licence", href: "https://www.pexels.com/photo/33836271/" },
];
