import { CONTACT } from "@/lib/specialties";

/** Journey names by "<pkg>/<days>", as they appear in the Figma frames. */
export const JOURNEY_NAMES: Record<string, string> = {
  "kerala/8": "Kerala Escape",
  "kerala/9": "Kerala Discovery",
  "kerala/10": "Kerala Immersion",
  "wayanad-mysuru/7": "Wayanad & Mysuru Essentials",
  "wayanad-mysuru/9": "Wayanad & Mysuru at Leisure",
  "wayanad-mysuru/11": "Wayanad, Mysuru & Ooty",
};

/** WhatsApp link with the journey named in the message (the "How it works" steps in the design). */
export function enquireHref(pkg: string, days: number) {
  const name = JOURNEY_NAMES[`${pkg}/${days}`];
  const base = CONTACT.whatsapp.split("?")[0]; // CONFIRM: number lives in CONTACT.whatsapp
  const msg = `Hello Afiya, I'd like to enquire about ${name ? `${name} — ${days} days` : "a journey"}.`;
  return `${base}?text=${encodeURIComponent(msg)}`;
}
