import type { ComponentType } from "react";
import { JOURNEY_NAMES } from "@/lib/enquire";
import KeralaEscape8 from "@/components/trip/frames/KeralaEscape8";
import KeralaDiscovery9 from "@/components/trip/frames/KeralaDiscovery9";
import KeralaImmersion10 from "@/components/trip/frames/KeralaImmersion10";
import WayanadEssentials7 from "@/components/trip/frames/WayanadEssentials7";
import WayanadLeisure9 from "@/components/trip/frames/WayanadLeisure9";
import WayanadOoty11 from "@/components/trip/frames/WayanadOoty11";

export type Trip = {
  pkg: string;
  days: number;
  description: string;
  /** Figma frame the page is built from (file MKXbuIIv1k0lLMw421UVuj). */
  frame: string;
  Page: ComponentType;
  /** Experiences carousel. Slide 1 is the one in the design; the rest are written from the
   *  itinerary in the same frame (CONFIRM copy with Afiya). */
  experiences: Experience[];
};

export type Experience = { title: string; place: string; line: string; img: string };

const KOCHI = "/trip/607a4.jpg", MUNNAR = "/trip/531ae.jpg", THEKKADY = "/trip/be990.jpg", ALLEPPEY = "/trip/3cc7e.jpg", KUMARAKOM = "/trip/49f38.jpg";
const fortKochi = { title: "Fort Kochi", place: "Kochi", line: "Old streets, spice warehouses and Chinese fishing nets.", img: KOCHI };
const spice = { title: "Spice plantation walk", place: "Thekkady", line: "Cardamom and pepper gardens in the hills.", img: THEKKADY };
const periyar = { title: "Periyar boating", place: "Thekkady", line: "A boat ride on the lake inside Periyar reserve.", img: THEKKADY };
const houseboat = { title: "Houseboat cruise", place: "Alleppey", line: "A night aboard a traditional houseboat.", img: ALLEPPEY };
const kumarakom = { title: "Kumarakom backwaters", place: "Kumarakom", line: "Lakeside days and a slow backwater cruise.", img: KUMARAKOM };
const tea = (line: string) => ({ title: "Tea plantation experiences", place: "Munnar", line, img: MUNNAR });

// "Plan your trip" journey pages, one per Figma frame.
export const TRIPS: Trip[] = [
  {
    pkg: "kerala", days: 8, frame: "564:186", Page: KeralaEscape8,
    experiences: [tea("Walk the tea country above Munnar."), fortKochi, spice, periyar, houseboat],
    description: "An 8-day private journey through Kochi, Munnar, Thekkady and the Alleppey backwaters, arranged by Afiya Medi-Travels.",
  },
  {
    pkg: "kerala", days: 9, frame: "564:503", Page: KeralaDiscovery9,
    experiences: [tea("A day set aside for the tea gardens."), fortKochi, { ...spice, line: "Spice gardens and Periyar boating." }, kumarakom],
    description: "A 9-day private journey through Kochi, Munnar, Thekkady and the Kerala backwaters, arranged by Afiya Medi-Travels.",
  },
  {
    pkg: "kerala", days: 10, frame: "564:822", Page: KeralaImmersion10,
    experiences: [tea("Tea plantations and a day on the hills."), fortKochi, periyar, houseboat, kumarakom],
    description: "A 10-day private journey across Kerala's hills, spice country, backwaters and coast, arranged by Afiya Medi-Travels.",
  },
  {
    pkg: "wayanad-mysuru", days: 7, frame: "665:186", Page: WayanadEssentials7,
    experiences: [
      { title: "Edakkal Caves", place: "Wayanad", line: "Ancient rock engravings in a cave high on Ambukuthi Hill.", img: "/trip/435b2.jpg" },
      { title: "The ghat road", place: "Wayanad", line: "Hairpin bends up the Thamarassery ghat to Lakkidi Viewpoint.", img: "/trip/5777e.jpg" },
      { title: "Banasura Sagar Dam", place: "Wayanad", line: "An earth dam with islands, ringed by forested hills.", img: "/trip/a9c75.jpg" },
      { title: "Mysuru Palace", place: "Mysuru", line: "The seat of the Wodeyar kings, at the centre of the city.", img: "/trip/ef1d6.jpg" },
      { title: "Brindavan Gardens", place: "Mysuru", line: "Terraced gardens below the KRS dam, at their best in the evening.", img: "/trip/53e83.jpg" },
    ],
    description: "From Wayanad's misty forests to Mysuru's royal palace: a 7-day private road journey from Calicut.",
  },
  {
    pkg: "wayanad-mysuru", days: 9, frame: "665:586", Page: WayanadLeisure9,
    experiences: [
      { title: "Soochipara Falls", place: "Wayanad", line: "A forest walk down to a three-tiered waterfall.", img: "/trip/e553e.jpg" },
      { title: "Muthanga safari", place: "Wayanad", line: "An early jeep safari through the wildlife sanctuary.", img: "/trip/2abff.jpg" },
      { title: "Edakkal Caves", place: "Wayanad", line: "Ancient rock engravings in a cave high on Ambukuthi Hill.", img: "/trip/435b2.jpg" },
      { title: "Srirangapatna", place: "Mysuru", line: "Tipu Sultan's summer palace and the Ranganathaswamy Temple.", img: "/trip/59590.jpg" },
      { title: "Mysuru Palace", place: "Mysuru", line: "The seat of the Wodeyar kings, at the centre of the city.", img: "/trip/ef1d6.jpg" },
    ],
    description: "The Wayanad and Mysuru route at an unhurried pace: a 9-day private road journey from Calicut.",
  },
  {
    pkg: "wayanad-mysuru", days: 11, frame: "666:186", Page: WayanadOoty11,
    experiences: [
      { title: "Nilgiri Mountain Railway", place: "Ooty", line: "A heritage rack railway from Ooty down to Coonoor.", img: "/trip/a813b.jpg" },
      { title: "Tea estates", place: "Ooty", line: "A visit to a working tea estate in the Nilgiris.", img: "/trip/8f391.jpg" },
      { title: "Mysuru Palace", place: "Mysuru", line: "The seat of the Wodeyar kings, at the centre of the city.", img: "/trip/ef1d6.jpg" },
      { title: "Soochipara Falls", place: "Wayanad", line: "A forest walk down to a three-tiered waterfall.", img: "/trip/e553e.jpg" },
      { title: "Ooty Lake", place: "Ooty", line: "An evening by the lake at the heart of the hill town.", img: "/trip/61144.jpg" },
    ],
    description: "Forests, palaces and the Nilgiri mountains: an 11-day private road journey from Calicut.",
  },
];

export const tripName = (t: Pick<Trip, "pkg" | "days">) => JOURNEY_NAMES[`${t.pkg}/${t.days}`];
export const findTrip = (pkg: string, days: number) => TRIPS.find((t) => t.pkg === pkg && t.days === days);
export const tripPath = (t: Pick<Trip, "pkg" | "days">) => `/plan-your-trip/${t.pkg}/${t.days}-days`;
