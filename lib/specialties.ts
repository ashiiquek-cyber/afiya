// Content for the Treatments overview and the 26 specialty pages.
// Generated from Figma page "06 — Treatments" (frames "… — cinematic scroll (v2)" and the
// "Treatments — Desktop 1440" overview). Copy is verbatim from the design, including the
// bracketed placeholders and VERIFY notes that Afiya still has to confirm.
import data from "./specialties.json";

export type Callout = {
  title: string;
  sub: string;
  side: "left" | "right";
  top: number;
  lineLeft: number;
  lineW: number;
  dot: number;
};
export type Area = {
  name: string;
  title: string;
  desc: string;
  services: string[];
  cta: string;
  photo: string;
  thumb: string;
};
export type Specialty = {
  n: string;
  slug: string;
  name: string;
  cardTitle: string;
  category: "Specialty" | "Wellness" | "Hospital support" | string;
  short: string;
  cardImg: string;
  title: string;
  titleSize: number;
  heroCaption: string;
  heroNote: string;
  object: string;
  explore: { headline: string; callouts: Callout[] };
  sequence: { headline: string; caption: string; photos: string[] };
  statement: {
    lead: string;
    strong: string;
    dim: string;
    portrait: string;
    facts: { label: string; value: string }[];
    verify: string | null;
  };
  areasLabel: string;
  areas: Area[];
  tech: {
    word: string;
    headline: string;
    label: string;
    items: { title: string; desc: string }[];
    photos: string[];
    reveal: string;
    verify: string | null;
  };
  team: { headline: string; photo: string; lead: { name: string; role: string }; otherName: string };
  why: string;
  stories: { tags: string[]; attribution: string };
  closing: { line1: string; line2: string; label: string; photo: string };
  cta: string;
  preloader: string[];
};

export const SPECIALTIES = data as Specialty[];
export const bySlug = (slug: string) => SPECIALTIES.find((s) => s.slug === slug);

/** Index layout used by "Explore all specialties": four columns of specialties, then wellness and support. */
export const INDEX_MAIN = SPECIALTIES.filter((s) => s.category === "Specialty");
export const INDEX_WELLNESS = SPECIALTIES.filter((s) => s.category === "Wellness");
export const INDEX_SUPPORT = SPECIALTIES.filter((s) => s.category === "Hospital support");

export const CONTACT = {
  email: "care@afiyameditravels.com",
  phone: "+91 98765 43210", // ◆ unverified in the design
  whatsapp: "https://wa.me/?text=Hello%20Afiya", // CONFIRM number
};
