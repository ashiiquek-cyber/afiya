// Site search index for the nav's search dialog. Loaded with import() only when the dialog first
// opens, so the treatment data stays out of the initial page bundle.
// Doctors and hospitals are not named on the site yet (placeholders in copy.ts), so they are found
// through their sections; add named entries here once Afiya confirms them.
import { getCopy } from "./copy";
import { getSpecialties } from "./specialties";
import { JOURNEY_NAMES } from "./enquire";
import { lp, type Lang } from "./lang";

export type Hit = { kind: string; title: string; sub: string; href: string };
type Entry = Hit & { name: string; head: string; tags: string; words: string };

const KINDS = {
  en: { treatment: "Treatment", hospital: "Hospitals", doctor: "Specialists", journey: "Journey", faq: "Question", page: "Page" },
  ar: { treatment: "علاج", hospital: "المستشفيات", doctor: "الأخصائيون", journey: "رحلة", faq: "سؤال", page: "صفحة" },
};

/** Lowercase, no Latin accents, no Arabic diacritics, one form of alef / ya / ta marbuta. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ًͯ-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();

export function buildIndex(lang: Lang): Entry[] {
  const copy = getCopy(lang);
  const k = KINDS[lang];
  const ui = copy.ui;
  const home = lp(lang, "/");
  const out: Entry[] = [];
  // `tags` are words people type for a section ("doctor"); `extra` is detail deep in a page.
  const add = (kind: string, title: string, sub: string, href: string, extra: string[] = [], tags: string[] = []) =>
    out.push({
      kind, title, sub, href,
      name: fold(title),
      head: fold(`${title} ${sub}`),
      tags: fold(tags.join(" ")),
      words: fold([title, sub, ...tags, ...extra].join(" ")),
    });

  for (const s of getSpecialties(lang)) {
    add(k.treatment, s.name, s.short, lp(lang, `/treatments/${s.slug}`), [
      s.slug.replace(/-/g, " "),
      ...s.explore.callouts.flatMap((c) => [c.title, c.sub]),
      ...s.areas.flatMap((a) => [a.name, a.title, ...a.services]),
    ]);
  }

  const hospHref = `${home}#hospitals`;
  add(k.hospital, `${ui.hospTitle} ${ui.hospSub}`, ui.hospBody, hospHref, [], lang === "ar" ? ["مستشفى", "مستشفيات"] : ["hospital", "hospitals", "clinic"]);
  for (const c of copy.hospitalCities) add(k.hospital, c.city, ui.hospCity, hospHref);

  add(k.doctor, ui.specTitle.join(" "), ui.specBody, `${home}#doctors`, [], lang === "ar" ? ["طبيب", "اطباء", "دكتور", "استشاري", "اخصائي"] : ["doctor", "doctors", "consultant", "specialist", "surgeon"]);

  // Journey pages exist in English only.
  // (trips.ts is not imported: it pulls in every journey page component.)
  for (const [key, name] of Object.entries(JOURNEY_NAMES)) {
    const [pkg, days] = key.split("/");
    add(k.journey, name, `${days} ${lang === "ar" ? "أيام" : "days"}`, `/plan-your-trip/${pkg}/${days}-days`, [pkg.replace(/-/g, " ")]);
  }

  for (const f of copy.faq) add(k.faq, f.q, f.a, `${home}#questions`);

  add(k.page, copy.nav[0].label, "", lp(lang, "/plan-your-trip"));
  add(k.page, copy.nav[1].label, "", lp(lang, "/treatments"));
  add(k.page, copy.nav.find((n) => n.href === "/about")?.label ?? "About", "", lp(lang, "/about"));
  return out;
}

/** Every word of the query must appear. Names that start with it rank first, then names, section keywords,
 *  summaries, and last the details deep in a page. Ties keep index order (treatments first). */
export function search(index: Entry[], query: string, limit = 8): Hit[] {
  const q = fold(query);
  if (!q) return [];
  const terms = q.split(" ");
  return index
    .filter((e) => terms.every((t) => e.words.includes(t)))
    .map((e) => {
      const all = (s: string) => terms.every((t) => s.includes(t));
      const score = e.name.startsWith(q) ? 0 : e.name.includes(q) ? 1 : all(e.name) ? 2 : all(e.tags) ? 2 : all(e.head) ? 3 : 4;
      return { e, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ e: { kind, title, sub, href } }) => ({ kind, title, sub, href }));
}
