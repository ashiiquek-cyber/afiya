import type { CSSProperties } from "react";

/**
 * Absolute position on the 1440 Figma canvas, scaled by --u. `inset-inline-start` is `left` in
 * left-to-right pages and `right` under dir="rtl", so the Arabic page is an exact mirror of the English one.
 */
export function at(x: number, y: number, w?: number, h?: number): CSSProperties {
  const s: CSSProperties = { insetInlineStart: `calc(var(--u) * ${x})`, top: `calc(var(--u) * ${y})` };
  if (w !== undefined) s.width = `calc(var(--u) * ${w})`;
  if (h !== undefined) s.height = `calc(var(--u) * ${h})`;
  return s;
}
