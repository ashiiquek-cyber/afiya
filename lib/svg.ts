import fs from "node:fs";
import path from "node:path";

/** Reads the first path `d` (and viewBox) from an SVG exported from Figma, so it can be inlined and animated. */
export function svgPath(rel: string): { d: string; viewBox: string } {
  const src = fs.readFileSync(path.join(process.cwd(), "public", rel), "utf8");
  const d = /<path[^>]*\sd="([^"]+)"/.exec(src)?.[1] ?? "";
  const viewBox = /viewBox="([^"]+)"/.exec(src)?.[1] ?? "0 0 1 1";
  return { d, viewBox };
}
