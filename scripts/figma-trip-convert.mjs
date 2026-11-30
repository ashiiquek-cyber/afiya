// Converts Figma MCP get_design_context output (React + Tailwind) for the "Plan your trip" frames
// into components/trip/frames/*.tsx plus app/plan-your-trip/trip.gen.scss (--u-scaled classes).
// Usage: node scripts/figma-trip-convert.mjs <outDir> <cssOut> <frame.tsx:Component:pkg:days:siblings>...
// Re-run it when a frame changes in Figma, then re-check anything edited by hand in the frames.
import fs from "node:fs";
import path from "node:path";

const [outDir, cssOut, ...jobs] = process.argv.slice(2);
const U = (n) => (n === 0 ? "0" : `calc(var(--u) * ${+n.toFixed(3)})`);
const FONT = {
  "Albert_Sans:Light": ["var(--f-albert)", 300],
  "Albert_Sans:Regular": ["var(--f-albert)", 400],
  "Albert_Sans:Medium": ["var(--f-albert)", 500],
  "Archivo:Medium": ["var(--f-archivo)", 500],
  "Libre_Caslon_Display:Regular": ["var(--f-caslon)", 400],
};

function val(v) {
  // arbitrary value inside [] → CSS, scaling px
  v = v.replace(/_/g, " ");
  return v.replace(/(-?[\d.]+)px/g, (_, n) => U(+n));
}
const len = (v) => (v === "px" ? U(1) : v === "full" ? "100%" : v === "0" ? "0" : v.startsWith("[") ? val(v.slice(1, -1)) : v.includes("/") ? `${(eval(v) * 100).toFixed(4)}%` : U(+v * 4));

function classesToCss(cls) {
  const d = {};
  const grad = {};
  let tx = null;
  for (const c of cls) {
    let m;
    if (c === "absolute") d.position = "absolute";
    else if (c === "relative") d.position = "relative";
    else if (c === "block") d.display = "block";
    else if (c === "flex") d.display = "flex";
    else if (c === "content-stretch") d["align-content"] = "stretch";
    else if (c === "items-center") d["align-items"] = "center";
    else if (c === "items-start") d["align-items"] = "flex-start";
    else if (c === "justify-center") d["justify-content"] = "center";
    else if (c === "shrink-0") d["flex-shrink"] = "0";
    else if (c === "size-full") { d.width = "100%"; d.height = "100%"; }
    else if (c === "max-w-none") d["max-width"] = "none";
    else if (c === "object-cover") d["object-fit"] = "cover";
    else if (c === "pointer-events-none") d["pointer-events"] = "none";
    else if (c === "overflow-clip") d.overflow = "clip";
    else if (c === "whitespace-nowrap") d["white-space"] = "nowrap";
    else if (c === "whitespace-pre") d["white-space"] = "pre";
    else if (c === "whitespace-pre-wrap") d["white-space"] = "pre-wrap";
    else if (c === "uppercase") d["text-transform"] = "uppercase";
    else if (c === "text-center") d["text-align"] = "center";
    else if (c === "text-left") d["text-align"] = "left";
    else if (c === "not-italic") d["font-style"] = "normal";
    else if (c === "font-normal") d["font-weight"] ??= "400";
    else if (c === "font-light") d["font-weight"] = "300";
    else if (c === "font-medium") d["font-weight"] = "500";
    else if (c === "text-white") d.color = "#fff";
    else if (c === "bg-white") d.background = "#fff";
    else if (c === "border-white") d["border-color"] = "#fff";
    else if (c === "border") { d["border-width"] = U(1); d["border-style"] ??= "solid"; }
    else if (c === "border-3") { d["border-width"] = U(3); d["border-style"] ??= "solid"; }
    else if (c === "border-solid") d["border-style"] = "solid";
    else if (c === "cursor-pointer") d.cursor = "pointer";
    else if (c === "underline") d["text-decoration-line"] = "underline";
    else if (c === "decoration-solid") d["text-decoration-style"] = "solid";
    else if (c === "decoration-from-font") d["text-decoration-thickness"] = "from-font";
    else if (c === "leading-none") d["line-height"] = "1";
    else if (c === "opacity-60") d.opacity = "0.6";
    else if (c === "mb-0") d["margin-bottom"] = "0";
    else if (c === "-translate-x-1/2") tx = "-50%";
    else if (c === "bg-gradient-to-b") grad.dir = "to bottom";
    else if (c.startsWith("mask-alpha") || c === "mask-intersect" || c === "mask-no-clip") {
      if (c === "mask-alpha") d["mask-mode"] = "alpha";
      if (c === "mask-intersect") d["mask-composite"] = "intersect";
      if (c === "mask-no-clip") { d["mask-clip"] = "no-clip"; d["-webkit-mask-clip"] = "no-clip"; }
    } else if (c === "mask-no-repeat") { d["mask-repeat"] = "no-repeat"; d["-webkit-mask-repeat"] = "no-repeat"; }
    else if ((m = c.match(/^mask-position-\[(.+)\]$/))) { d["mask-position"] = val(m[1]); d["-webkit-mask-position"] = val(m[1]); }
    else if ((m = c.match(/^mask-size-\[(.+)\]$/))) { d["mask-size"] = val(m[1]); d["-webkit-mask-size"] = val(m[1]); }
    else if ((m = c.match(/^\[([a-z-]+):(.+)\]$/))) d[m[1]] = m[2].replace(/_/g, " ");
    else if ((m = c.match(/^font-\['(.+)'\]$/))) { const f = FONT[m[1]]; if (!f) throw new Error("font " + m[1]); d["font-family"] = f[0]; d["font-weight"] = String(f[1]); }
    else if ((m = c.match(/^text-\[(#|rgba|transparent)(.*)\]$/))) d.color = m[1] + m[2];
    else if ((m = c.match(/^text-\[([\d.]+px)\]$/))) d["font-size"] = val(m[1]);
    else if ((m = c.match(/^bg-\[(.+)\]$/))) d.background = m[1].replace(/_/g, " ");
    else if ((m = c.match(/^border-\[(#.+|rgba.+)\]$/))) d["border-color"] = m[1];
    else if ((m = c.match(/^border-\[([\d.]+px)\]$/))) { d["border-width"] = val(m[1]); d["border-style"] ??= "solid"; }
    else if ((m = c.match(/^from-\[(.+)\]$/))) grad.from = m[1];
    else if ((m = c.match(/^to-\[(.+)\]$/))) grad.to = m[1];
    else if ((m = c.match(/^via-\[([\d.]+%)\]$/))) grad.viaPos = m[1];
    else if (c === "via-1/2") grad.viaPos = "50%";
    else if ((m = c.match(/^via-\[(.+)\]$/))) grad.via = m[1];
    else if ((m = c.match(/^leading-\[(.+)\]$/))) d["line-height"] = val(m[1]);
    else if ((m = c.match(/^tracking-\[(.+)\]$/))) d["letter-spacing"] = val(m[1]);
    else if ((m = c.match(/^rounded-\[(.+)\]$/))) d["border-radius"] = val(m[1]);
    else if ((m = c.match(/^gap-\[(.+)\]$/))) d.gap = val(m[1]);
    else if ((m = c.match(/^px-\[(.+)\]$/))) { d["padding-left"] = val(m[1]); d["padding-right"] = val(m[1]); }
    else if ((m = c.match(/^py-\[(.+)\]$/))) { d["padding-top"] = val(m[1]); d["padding-bottom"] = val(m[1]); }
    else if ((m = c.match(/^size-(.+)$/))) { d.width = len(m[1]); d.height = len(m[1]); }
    else if ((m = c.match(/^inset-(.+)$/))) d.inset = len(m[1]);
    else if ((m = c.match(/^(left|top|w|h)-(.+)$/))) d[{ left: "left", top: "top", w: "width", h: "height" }[m[1]]] = len(m[2]);
    else throw new Error("Unknown class " + c);
  }
  if (grad.dir) {
    const via = grad.via ? `, ${grad.via}${grad.viaPos ? " " + grad.viaPos : ""}` : "";
    d["background-image"] = `linear-gradient(${grad.dir}, ${grad.from ?? "transparent"}${via}, ${grad.to ?? "transparent"})`;
  }
  if (tx) d.transform = `translateX(${tx})`;
  return d;
}

// ---------- tiny JSX parser ----------
function parse(src) {
  const root = { tag: "#root", attrs: [], kids: [] };
  const stack = [root];
  const re = /<\/([a-zA-Z]+)\s*>|<([a-zA-Z]+)((?:\s+[a-zA-Z-]+(?:=(?:"[^"]*"|\{\{[\s\S]*?\}\}|\{[^{}]*\}))?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[1]) { const n = stack.pop(); if (n.tag !== m[1]) throw new Error(`mismatch ${n.tag} ${m[1]}`); }
    else if (m[2]) {
      const attrs = [];
      const ar = /([a-zA-Z-]+)(?:=("[^"]*"|\{\{[\s\S]*?\}\}|\{[^{}]*\}))?/g;
      let a;
      while ((a = ar.exec(m[3]))) attrs.push([a[1], a[2] ?? null]);
      const n = { tag: m[2], attrs, kids: [] };
      stack.at(-1).kids.push(n);
      if (!m[4]) stack.push(n);
    } else if (m[5].trim()) stack.at(-1).kids.push({ text: m[5].trim().replace(/\s+/g, " ") });
  }
  return root;
}
const attr = (n, k) => { const a = n.attrs?.find((x) => x[0] === k); return a ? a[1] : undefined; };
const setAttr = (n, k, v) => { const a = n.attrs.find((x) => x[0] === k); if (a) a[1] = v; else n.attrs.push([k, v]); };
const delAttr = (n, k) => { n.attrs = n.attrs.filter((x) => x[0] !== k); };
const textOf = (n) => (n.text ?? n.kids?.map(textOf).join(" ") ?? "").replace(/\s+/g, " ").trim();
const strip = (s) => s?.replace(/^"|"$/g, "");


// ---------- geometry (design px) ----------
function boxOf(cn) {
  const g = (re) => { const m = (cn || "").match(re); return m ? +m[1] : undefined; };
  let l = g(/(?:^|\s)left-\[(-?[\d.]+)px\]/) ?? (/(?:^|\s)left-0(?:\s|$)/.test(cn || "") ? 0 : undefined);
  const t = g(/(?:^|\s)top-\[(-?[\d.]+)px\]/) ?? (/(?:^|\s)top-0(?:\s|$)/.test(cn || "") ? 0 : undefined);
  let w = g(/(?:^|\s)w-\[([\d.]+)px\]/) ?? g(/(?:^|\s)size-\[([\d.]+)px\]/) ?? (/(?:^|\s)w-px/.test(cn || "") ? 1 : undefined);
  const h = g(/(?:^|\s)h-\[([\d.]+)px\]/) ?? g(/(?:^|\s)size-\[([\d.]+)px\]/) ?? (/(?:^|\s)h-px/.test(cn || "") ? 1 : undefined);
  if (l !== undefined && w !== undefined && /-translate-x-1\/2/.test(cn || "")) l -= w / 2;
  return { l, t, w, h };
}
const shift = (cn, dx, dy) => cn
  .replace(/(^|\s)left-\[(-?[\d.]+)px\]/, (_, s, v) => `${s}left-[${+(+v - dx).toFixed(3)}px]`)
  .replace(/(^|\s)top-\[(-?[\d.]+)px\]/, (_, s, v) => `${s}top-[${+(+v - dy).toFixed(3)}px]`);
// Content that sits on a plain card rectangle becomes that card's children, so cards stay
// together when the layout stacks on phones. Desktop rendering is unchanged.
function contain(node) {
  if (!node.kids) return;
  for (let i = 0; i < node.kids.length; i++) {
    const k = node.kids[i];
    if (k.text !== undefined || k.kids.length) continue;
    const cn = strip(attr(k, "className")) || "";
    if (!/(?:^|\s)bg-(\[|white)/.test(cn)) continue;
    const b = boxOf(cn);
    if (!(b.w >= 200 && b.h >= 120) || b.l === undefined || b.t === undefined) continue;
    if (b.w >= 1400) continue; // a section background, not a card
    for (let j = i + 1; j < node.kids.length; j++) {
      const s = node.kids[j];
      if (s.text !== undefined) continue;
      const sc = strip(attr(s, "className")) || "";
      const sb = boxOf(sc);
      if (sb.l === undefined || sb.t === undefined) continue;
      const inside = sb.l >= b.l - 2 && sb.t >= b.t - 2 && sb.l + (sb.w || 0) <= b.l + b.w + 2 && sb.t + (sb.h || 0) <= b.t + b.h + 2;
      if (!inside) continue;
      setAttr(s, "className", `"${shift(sc, b.l, b.t)}"`);
      k.kids.push(s);
      node.kids.splice(j, 1);
      j--;
    }
  }
  node.kids.forEach(contain);
}

// ---------- run ----------
const cssMap = new Map(); // decl string → class name
let cssCount = 0;
const assetUse = new Set();

for (const job of jobs) {
  const [file, comp, pkg, days, siblingsCsv] = job.split(":");
  const siblings = siblingsCsv.split(",");
  const src = fs.readFileSync(file, "utf8");
  const assets = {};
  for (const [, k, f] of src.matchAll(/const (\w+) = `\$\{assetPathPrefix\}\/([\w.]+)`;/g)) {
    const pub = f.endsWith(".png") ? f.replace(/\.png$/, ".jpg") : f;
    assets[k] = `/trip/${pub}`;
    assetUse.add(f);
  }
  const body = src.slice(src.indexOf("return (") + 8, src.lastIndexOf(");"));
  const tree = parse(body);
  const frame = tree.kids[0];
  contain(frame);

  const base = `/plan-your-trip/${pkg}`;
  const sectionIds = { "Hero (introduction": "journey", "Day by day": "itinerary", Stays: "stays", "At a glance": "included", "Route map": "route", "Compare journeys": "compare", Enquire: "enquire" };
  const navHref = { Journey: "#journey", Itinerary: "#itinerary", Stays: "#stays", Included: "#included", Route: "#route", Compare: "#compare", Contact: "#contact" };

  function linkify(n, href, ext) {
    if (n.tag === "p" || n.tag === "div") n.tag = "a";
    n.tag = "a";
    setAttr(n, "href", `"${href}"`);
    if (ext) { setAttr(n, "target", '"_blank"'); setAttr(n, "rel", '"noopener noreferrer"'); }
  }

  function walk(n, depth, inFooter, parentTag, inHero, secName, pbox, mctx) {
    if (n.text !== undefined) return;
    const name = strip(attr(n, "data-name"));
    const nid = strip(attr(n, "data-node-id"));
    // className → generated css class
    const cn = strip(attr(n, "className"));
    let d = cn ? classesToCss(cn.split(/\s+/)) : {};
    const style = attr(n, "style");
    if (style?.includes("maskImage")) {
      const k = style.match(/\$\{(\w+)\}/)[1];
      d["mask-image"] = `url("${assets[k]}")`;
      d["-webkit-mask-image"] = `url("${assets[k]}")`;
      delAttr(n, "style");
    } else if (style?.includes("fontVariationSettings")) delAttr(n, "style");
    const classes = [];
    // depth-1 sections become flow sections
    if (depth === 1) {
      const h = d.height;
      d = { position: "relative", width: "100%", height: h };
      n.tag = name === "Footer" ? "footer" : "section";
      const key = Object.keys(sectionIds).find((k) => name?.includes("— " + k));
      const id = name === "Footer" ? "contact" : key ? sectionIds[key] : null;
      if (id) setAttr(n, "id", `"${id}"`);
      classes.push("tp-sec");
      setAttr(n, "data-sec", `"${(name || "").split(" — ")[0].toLowerCase()}"`);
    }
    if (d.color === "transparent") classes.push("tp-outline");
    // ---- phone roles (see the max-width:1023px block in trip.scss) ----
    const box = boxOf(cn);
    let role = null;
    if (depth >= 2 && mctx === "flow") {
      const pw = pbox?.w || 1440, ph = pbox?.h || 900;
      const kidsEl = n.kids.filter((k) => k.tag);
      const textOnly = n.kids.length > 0 && n.kids.every((k) => k.text !== undefined || (k.tag === "p" || k.tag === "span" || k.tag === "br"));
      const line = (box.w !== undefined && box.w <= 2) || (box.h !== undefined && box.h <= 2);
      if (/^(Grid line|Cross|Route|Star|Far ridge.*|Stop \d+|Map frame|Charcoal lead-in|Charcoal paper hanging)$/.test(name || "") || (line && depth === 2)) role = "m-hide";
      else if (name === "Map") role = "m-fig";
      else if (line && box.h <= 2) role = "m-rule"; // dividers inside cards stay as full-width lines
      else if ((box.w >= pw * 0.9 && box.h >= ph * 0.9) || /(paper|^Cream|^Sand|Line art clip|art clip|photo cut-out|^Grade|^Photo)$/.test(name || "") && !kidsEl.some((k) => k.tag === "p")) role = "m-bg";
      else if (name === "Map") role = "m-fig"; // the route map scales as one picture
      else if (/(?:^|\s)flex(?:\s|$)/.test(cn || "")) role = "m-pill";
      else if (n.tag === "p" || textOnly) role = "m-text";
      else if (kidsEl.length && !kidsEl.every((k) => k.tag === "img")) role = "m-box";
      else role = box.w >= 200 ? "m-media m-wide" : "m-media";
      if (role === "m-box" && n.kids.some((k) => { const kc = strip(attr(k, "className")) || ""; const kb = boxOf(kc); return k.tag && kb.w >= (box.w || 0) * 0.9 && kb.h >= (box.h || 0) * 0.9; })) role += " m-boxbg";
    }
    if (role === "m-fig") { d["--fw"] = String(box.w); d["--fh"] = String(box.h); }
    const fsPx = (cn || "").match(/(?:^|\s)text-\[([\d.]+)px\]/);
    if (fsPx && +fsPx[1] > 28) {
      const N = +fsPx[1];
      d["--fsm"] = N >= 200 ? `${(N / 1440 * 100).toFixed(2)}vw` : `${(28 + (N - 28) * 0.4).toFixed(1)}px`;
      classes.push("m-big");
    }
    if (box.w > 2 && box.h > 2) d["--ar"] = `${box.w} / ${box.h}`;
    // Items in the 48px nav strip of the two hero frames become the fixed nav (see TripFX).
    if (depth === 2 && /^S0[12] /.test(secName || "") && cn) {
      const t = cn.match(/(?:^|\s)top-\[([\d.]+)px\]/), h = cn.match(/(?:^|\s)h-\[([\d.]+)px\]/);
      if (t && +t[1] <= 47 && !(h && +h[1] > 60)) classes.push("tp-navitem");
    }
    // Hero copy hooks (the Kerala hero is re-laid out around an upright map in trip.scss).
    if (depth === 2 && /^S01 /.test(secName || "") && !classes.includes("tp-navitem")) {
      const txt0 = textOf(n);
      if (name?.startsWith("Pill — Enquire about")) classes.push("tp-hero-cta");
      else if (n.tag === "div" && /Libre_Caslon/.test(cn || "")) classes.push("tp-hero-title");
      else if (n.tag === "p" && /text-\[20px\]/.test(cn || "")) classes.push("tp-hero-copy");
      else if (n.tag === "p" && /NIGHTS/.test(txt0) && txt0.includes("·")) classes.push("tp-hero-facts");
    }
    if (role && !classes.includes("tp-navitem")) classes.push(...role.split(" "));
    if (depth === 0) d = { position: "relative", width: "100%", background: d.background };
    const decl = Object.entries(d).map(([k, v]) => `${k}:${v}`).join(";");
    if (decl) {
      if (!cssMap.has(decl)) cssMap.set(decl, `t${(cssCount++).toString(36)}`);
      classes.unshift(cssMap.get(decl));
    }
    if (classes.length) setAttr(n, "className", `"${classes.join(" ")}"`); else delAttr(n, "className");
    const src = attr(n, "src");
    if (src) {
      setAttr(n, "src", `"${assets[src.slice(1, -1)]}"`);
      // Photos below the first screen load lazily (the hero is the first section).
      if (assets[src.slice(1, -1)].endsWith(".jpg") && !inHero) { setAttr(n, "loading", '"lazy"'); setAttr(n, "decoding", '"async"'); }
    }
    delAttr(n, "data-node-id");
    delAttr(n, "data-name");
    if (name) setAttr(n, "data-f", `"${name.replace(/"/g, "")}"`);


    // ---- interactivity ----
    const txt = textOf(n);
    if (name?.startsWith("Nav ") && navHref[name.slice(4)]) linkify(n, navHref[name.slice(4)]);
    else if (name?.startsWith("Pill — Enquire")) linkify(n, "{{WA}}", true);
    else if (name === "Secondary link") linkify(n, "{{WA}}", true);
    else if (name?.startsWith("View journey ")) linkify(n, `${base}/${name.split(" ").pop()}-days`);
    else if (n.tag === "a" && /^\d+$/.test(txt) && !n.attrs.find((a) => a[0] === "href")) linkify(n, `${base}/${txt}-days`);
    else if (inFooter && parentTag !== "a" && (n.tag === "p" || n.tag === "a") && !n.kids.some((k) => k.tag && k.tag !== "p")) {
      if (navHref[txt]) linkify(n, navHref[txt]);
      else if (/@/.test(txt)) linkify(n, `mailto:${txt}`);
      else if (txt === "WhatsApp") linkify(n, "{{WA_PLAIN}}", true);
      else { const mm = txt.match(/— (\d+) days$/); if (mm) linkify(n, `${base}/${mm[1]}-days`); }
    }
    if (classes.includes("tp-navitem") && n.tag === "p") {
      if (navHref[txt]) linkify(n, navHref[txt]);
      else if (txt === "AFIYA") { linkify(n, "/"); setAttr(n, "aria-label", '"Afiya Medi-Travels home"'); }
      else if (txt === String(days)) setAttr(n, "aria-current", '"page"');
    }
        const childCtx = depth === 0 ? "none" : depth === 1 ? "flow" : mctx !== "flow" ? mctx : /m-box/.test(classes.join(" ")) ? "flow" : "none";
    const childBox = depth === 1 ? { w: 1440, h: parseFloat((cn || "").match(/h-\[([\d.]+)px\]/)?.[1] || "900") } : box;
    for (const k of n.kids) walk(k, depth + 1, inFooter || name === "Footer", n.tag, inHero || /^S01 /.test(name || ""), depth === 1 ? name : secName, childBox, childCtx);
  }
  walk(frame, 0, false, undefined, false, undefined, undefined, "none");
  // S01 (silhouette) + S02 (intro) share one sticky stage, as on the reference site.
  const kerala = /^S01 — Hero \(silhouette\)/.test(strip(attr(frame.kids[0], "data-f")) || "");
  frame.kids.splice(0, 2, { tag: "div", attrs: [["className", kerala ? '"tp-hero tp-hero--kerala"' : '"tp-hero"']], kids: frame.kids.slice(0, 2) });

  const esc = (t) => (/^\{`[^`]*`\}$/.test(t) ? t : t.replace(/[{}]/g, (c) => `{"${c}"}`));
  function ser(n, ind) {
    const pad = "  ".repeat(ind);
    if (n.text !== undefined) return pad + esc(n.text);
    const at = n.attrs.map(([k, v]) => {
      if (v === null) return k;
      if (v === '"{{WA}}"') return `${k}={wa}`;
      if (v === '"{{WA_PLAIN}}"') return `${k}={CONTACT.whatsapp}`;
      return `${k}=${v}`;
    }).join(" ");
    const open = `<${n.tag}${at ? " " + at : ""}`;
    if (!n.kids.length) return n.tag === "img" || n.tag === "br" || n.tag === "div" || n.tag === "a" ? `${pad}${open} />` : `${pad}${open}></${n.tag}>`;
    if (n.kids.length === 1 && n.kids[0].text !== undefined) return `${pad}${open}>${esc(n.kids[0].text)}</${n.tag}>`;
    return `${pad}${open}>\n${n.kids.map((k) => ser(k, ind + 1)).join("\n")}\n${pad}</${n.tag}>`;
  }
  const out = `// Generated from Figma frame ${strip(attr(frame, "data-n"))} by the trip converter, then hand-wired.
import { CONTACT } from "@/lib/specialties";
import { enquireHref } from "@/lib/enquire";

export default function ${comp}() {
  const wa = enquireHref("${pkg}", ${days});
  return (
${ser(frame, 2)}
  );
}
`;
  fs.writeFileSync(path.join(outDir, comp + ".tsx"), out);
  console.log("wrote", comp);
}

let css = `// Generated by the trip converter from the Figma frames. Do not hand-edit; overrides live in trip.scss.\n`;
for (const [decl, c] of cssMap) css += `.tp .${c}{${decl}}\n`;
fs.writeFileSync(cssOut, css);
fs.writeFileSync(path.join(path.dirname(cssOut), "assets.txt"), [...assetUse].join("\n"));
console.log("classes", cssMap.size);
