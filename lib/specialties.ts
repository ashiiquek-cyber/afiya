// Content for the Treatments overview and the 26 specialty pages.
// Generated from Figma page "06 — Treatments" (frames "… — cinematic scroll (v2)" and the
// "Treatments — Desktop 1440" overview). Copy is verbatim from the design, including the
// bracketed placeholders and VERIFY notes that Afiya still has to confirm.
import data from "./specialties.json";
import arData from "./specialties.ar.json";
import type { Lang } from "./lang";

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

/** Arabic copy, same shape and order as the English data. Slugs, categories, images and numbers are unchanged. */
export const SPECIALTIES_AR = arData as Specialty[];
export const getSpecialties = (lang: Lang) => (lang === "ar" ? SPECIALTIES_AR : SPECIALTIES);
export const bySlugIn = (lang: Lang, slug: string) => getSpecialties(lang).find((s) => s.slug === slug);
export const indexGroups = (list: Specialty[]) => ({
  main: list.filter((s) => s.category === "Specialty"),
  wellness: list.filter((s) => s.category === "Wellness"),
  support: list.filter((s) => s.category === "Hospital support"),
});

/** Index layout used by "Explore all specialties": four columns of specialties, then wellness and support. */
export const INDEX_MAIN = SPECIALTIES.filter((s) => s.category === "Specialty");
export const INDEX_WELLNESS = SPECIALTIES.filter((s) => s.category === "Wellness");
export const INDEX_SUPPORT = SPECIALTIES.filter((s) => s.category === "Hospital support");

export const CONTACT = {
  email: "care@afiyameditravels.com",
  phone: "+91 86063 19909",
  whatsapp: "https://wa.me/918606319909?text=Hello%20Afiya",
};
