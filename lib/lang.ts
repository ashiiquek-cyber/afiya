export type Lang = "en" | "ar";

/** Prefixes an internal path with /ar for Arabic pages. Hash and external links pass through untouched. */
export const lp = (lang: Lang, path: string) =>
  lang === "ar" && path.startsWith("/") && !path.startsWith("//") ? (path === "/" ? "/ar" : `/ar${path}`) : path;
