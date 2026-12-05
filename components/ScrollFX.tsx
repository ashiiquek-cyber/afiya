"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CustomEase } from "gsap/CustomEase";

/*
 * Motion for the whole page, following the Figma notes:
 *  - Lenis smooth scroll (lerp 0.1, desktop only; native on touch)
 *  - GSAP ScrollTrigger for pins and scrubs, simple reveals once
 *  - Reveal ease cubic-bezier(.16,1,.3,1), transitions (.65,0,.35,1)
 *  - Pins and parallax only from 1024px; reduced motion = no motion at all
 * Scroll choreography mirrors the "▶ Scroll preview — Homepage v13.1" prototype
 * and the Jesko Jets reference for the flight section.
 */

const EASE = "expo.out"; // ≈ cubic-bezier(.16,1,.3,1)
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ&";

const unit = () => Math.min(window.innerWidth, 1920) / 1440;
/** +1 in left-to-right pages, -1 in right-to-left ones: every horizontal motion flips with the layout. */
const flip = (el: Element) => (getComputedStyle(el).direction === "rtl" ? -1 : 1);

export default function ScrollFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    const nav = document.querySelector<HTMLElement>(".nav");
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = window.matchMedia("(pointer: coarse)").matches
        ? null
        : new Lenis({ lerp: 0.1, anchors: { offset: 0 } });
      const raf = (time: number) => lenis?.raf(time * 1000);
      if (lenis) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
      }

      const sizes = gsap.matchMedia();
      // The hero is built differently either side of 850px, so it is rebuilt when a window crosses that width.
      sizes.add("(min-height: 440px) and (min-width: 851px)", heroTransition);
      sizes.add("(min-height: 440px) and (max-width: 850.98px)", heroTransition);
      sizes.add("(min-width: 1024px)", () => {
        const resetFlight = flightScene(nav);
        const resetWords = paragraphToHeadline();
        splitHeadlines();
        parallax();
        return () => { resetWords?.(); resetFlight?.(); };
      });

      reveals();
      departuresBoard();
      const resetMap = keralaMap();
      navThemes(nav);
      magnetic();
      ScrollTrigger.sort();
      return () => {
        sizes.revert();
        resetMap?.();
        gsap.ticker.remove(raf);
        lenis?.destroy();
      };
    });
    media.add("(prefers-reduced-motion: reduce)", () => navThemes(nav));

    let mounted = true;
    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    window.addEventListener("load", refresh);
    document.fonts.ready.then(refresh);
    return () => {
      mounted = false;
      window.removeEventListener("load", refresh);
      media.revert();
    };
  }, []);

  return null;
}

/* Once the whole hero has been read, dissolve the photograph into the sky that carries About.
   A tall mobile hero scrolls normally until its bottom reaches view. */
function heroTransition() {
  const opening = document.querySelector<HTMLElement>(".care-opening");
  const hero = opening?.querySelector<HTMLElement>(".care-hero");
  const photo = hero?.querySelector<HTMLElement>(".care-hero__photo");
  const sky = hero?.querySelector<HTMLElement>(".care-hero__window");
  const actions = hero?.querySelector<HTMLElement>(".care-hero__actions");
  if (!opening || !hero || !photo || !sky || !actions) return;
  opening.classList.add("care-opening--motion");
  const figure = hero.querySelector<HTMLElement>(".care-hero__figure");
  const canvas = hero.querySelector<HTMLCanvasElement>(".care-hero__morph");
  const morph = !!figure && !!canvas && window.matchMedia("(min-width: 851px)").matches;
  const nav = document.querySelector<HTMLElement>(".nav");
  const image = morph ? figure : hero.querySelector(".care-hero__particles");

  // On wide screens the whole body stands in the middle of the hero, drawn as dots sharp enough for that size.
  let body: HTMLImageElement | undefined;
  const render = () => {
    if (!morph || !body?.complete || !body.naturalWidth) return;
    drawBody(canvas, body);
    hero.classList.add("is-morph");
  };
  if (morph) {
    body = new Image();
    body.src = BODY_SRC;
    // Draw as soon as it has loaded, so the poster hands over without a jump.
    body.decode().then(() => { if (opening.isConnected && opening.classList.contains("care-opening--motion")) render(); }).catch(() => {});
  }

  // With a mouse, the figure's particles part around the cursor.
  const touch = morph && window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ? figureTouch(hero, canvas, () => (timeline.scrollTrigger?.progress ?? 0) > .001)
    : undefined;

  // On wide screens the organ breaks into particles that regroup as the About paragraph, one line at a time
  // (background untouched).
  const lead = morph ? document.querySelector<HTMLElement>(".about > .lead") : null;
  const dust = morph && lead ? document.createElement("canvas") : null;
  let dustData: DustData | null = null;
  let armed = false;
  const state = { s: 0, f: 0, a: 0 };
  const arm = () => {
    if (armed || !dust || !lead || !canvas) return;
    const st = timeline.scrollTrigger;
    if (!st || st.progress <= 0.001) return; // sample only once the user has actually started scrolling
    touch?.reset(); // sample the figure whole
    dustData = buildDust(hero, canvas, lead, dust, st.end);
    armed = !!dustData; // a failed sample is retried on the next frame
  };
  const paint = () => { arm(); if (dust && dustData) drawDust(dust, dustData, state.s, state.f, state.a); };

  const timeline = gsap.timeline({
    // Drawn once per update, however many of the dust's values moved in it.
    onUpdate: () => { if (dust) paint(); },
    scrollTrigger: {
      trigger: hero, start: "bottom bottom",
      end: () => "+=" + (dust ? Math.round(window.innerHeight * DUST_SCREENS) : Math.round(sky.offsetHeight * .95)),
      pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: ({ progress }) => {
        actions.inert = progress > (dust ? .05 : .45);
        if (dust && progress <= .001) { armed = false; dustData = null; } // back at rest: forget the sample
      },
      onRefresh: () => { armed = false; dustData = null; touch?.reset(); render(); }, // redrawn for the new size
      // The nav sheet is only drawn once the hero is behind us.
      onLeave: () => { nav?.setAttribute("data-past-hero", "true"); },
      onEnterBack: () => { nav?.removeAttribute("data-past-hero"); },
    },
  });

  if (dust && lead) {
    opening.classList.add("care-opening--dust");
    dust.className = "care-hero__dust";
    dust.setAttribute("aria-hidden", "true");
    hero.appendChild(dust);
    // The particles write the paragraph, so its word-by-word reveal is not used.
    const revealMode = lead.getAttribute("data-reveal");
    lead.removeAttribute("data-reveal");
    timeline
      .fromTo(".care-hero__copy", { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: screens(.48), ease: "sine.in" }, 0)
      .to(state, { a: 1, duration: screens(.32), ease: "none" }, 0)
      .to(figure, { opacity: 0, duration: screens(.4), ease: "none" }, 0)
      // The sharp room softens into the blurred copy behind it before the first line forms.
      .fromTo(photo, { opacity: 1 }, { opacity: 0, duration: screens(.64), ease: "sine.inOut" }, 0)
      .to(state, { s: 1, duration: screens(.88), ease: "none" }, 0)
      .to(state, { f: 1, duration: screens(LINES_TO - LINES_FROM), ease: "none" }, screens(LINES_FROM))
      // The canvas carries the sharp lines until the pin ends. Only there does the real paragraph sit exactly
      // beneath them, so that is where the two swap.
      .fromTo(lead, { opacity: 0 }, { opacity: 1, duration: .001, ease: "none" }, .999)
      .set(hero, { visibility: "hidden" }, 1);
    return () => {
      touch?.destroy();
      dust.remove();
      if (revealMode) lead.setAttribute("data-reveal", revealMode);
      nav?.removeAttribute("data-past-hero");
      opening.classList.remove("care-opening--motion", "care-opening--dust");
      hero.classList.remove("is-morph");
      actions.inert = false;
    };
  }

  // The photograph drifts back as the window light takes over: copy lifts away, then the sky dissolves in.
  // Explicit start values: the entrance animation may still be mid-flight when this timeline is built.
  timeline.fromTo(".care-hero__copy", { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: .4, ease: "sine.in" }, 0)
    .to(image, { scale: 1.08, autoAlpha: 0, duration: .45, ease: "none" }, 0)
    // The sharp room goes dark before the soft one rises: they sit differently, so they are never both on screen.
    .fromTo(figure, { opacity: 1 }, { opacity: 0, duration: .45, ease: "sine.in" }, 0)
    .fromTo(sky, { opacity: 0 }, { opacity: 1, duration: .55, ease: "sine.inOut" }, .45)
    // Both skies now occupy the same pixels. Let About scroll across the stationary backdrop.
    .set(hero, { visibility: "hidden" }, 1);

  return () => {
    touch?.destroy();
    nav?.removeAttribute("data-past-hero");
    opening.classList.remove("care-opening--motion");
    hero.classList.remove("is-morph");
    actions.inert = false;
  };
}

/* Particle hand-off: sample the organ on screen as starting points and the About paragraph (laid out where it
   will stand when the hero lets go) as end points. The paragraph forms line by line. Everything is in viewport
   pixels. */
const DUST_N = 14000;
const DUST_SCREENS = 2.3; // how long the hero stays pinned, in screen heights
// Lines arrive in pairs. The first pair takes its time; the rest follow more quickly. Screen heights of scrolling.
const LINES_FROM = .64, LINES_TO = 2.14, FIRST_STEP = .533, LINES_PER_STEP = 2, STEP_OVERLAP = .6;
const screens = (n: number) => n / DUST_SCREENS; // a position on the pinned timeline
type DustLine = { text: string; left: number; width: number; baseline: number };
type DustData = {
  sx: Float32Array; sy: Float32Array; ax: Float32Array; ay: Float32Array; tx: Float32Array; ty: Float32Array;
  d: Float32Array; line: Uint8Array; lines: DustLine[]; type: CSSStyleDeclaration;
};

/* The lines exactly as the browser wrapped them, so the dust can't disagree with the real paragraph. */
function domLines(el: HTMLElement) {
  const lines: { words: string[]; top: number; left: number; right: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of (node.textContent || "").matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const r = range.getBoundingClientRect();
      const line = lines[lines.length - 1];
      if (line && Math.abs(r.top - line.top) < r.height / 2) {
        line.words.push(match[0]);
        line.left = Math.min(line.left, r.left);
        line.right = Math.max(line.right, r.right);
      } else lines.push({ words: [match[0]], top: r.top, left: r.left, right: r.right });
    }
  }
  return lines;
}

/* One paragraph line, stretched to the width the page gave it (covers canvases without letterSpacing). */
function fillLine(t: TypeCtx, line: DustLine) {
  const rtl = t.direction === "rtl";
  t.textAlign = "left";
  const measured = t.measureText(line.text).width;
  if (!measured) return;
  t.save();
  t.translate(line.left, line.baseline);
  t.scale(line.width / measured, 1);
  t.direction = rtl ? "rtl" : "ltr";
  t.fillText(line.text, 0, 0);
  t.restore();
}

function buildDust(hero: HTMLElement, morph: HTMLCanvasElement, lead: HTMLElement, dust: HTMLCanvasElement, endScroll: number): DustData | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const hr = hero.getBoundingClientRect();
  dust.width = Math.round(hr.width * dpr);
  dust.height = Math.round(hr.height * dpr);

  // Start points: bright pixels of the figure as it is drawn right now.
  const S = 360, SH = Math.round(S * morph.height / morph.width);
  const sc = document.createElement("canvas");
  sc.width = S;
  sc.height = SH;
  const sctx = sc.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  sctx.drawImage(morph, 0, 0, S, SH);
  const sd = sctx.getImageData(0, 0, S, SH).data;
  const src: number[] = [];
  for (let i = 0; i < S * SH; i++) if (sd[i * 4 + 3] > 50) src.push(i);
  if (src.length < 200) return null;
  const live = morph.getBoundingClientRect();
  const corner = pinnedCorner(hero);
  const mr = {
    left: corner.left + (live.left - hr.left), top: corner.top + (live.top - hr.top), width: live.width, height: live.height,
  };

  // End points: each line of the paragraph, at the spot it will occupy when the pin ends.
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const cs = getComputedStyle(lead);
  const tc = document.createElement("canvas");
  tc.width = W;
  tc.height = H;
  const t = tc.getContext("2d", { willReadFrequently: true }) as TypeCtx | null;
  if (!t) return null;
  const rtl = setType(t, cs);
  t.textBaseline = "alphabetic";
  const ascent = t.measureText("Hg").fontBoundingBoxAscent;
  const shift = window.scrollY - endScroll;
  const lines: DustLine[] = domLines(lead).map((l) => ({
    text: l.words.join(" "), left: l.left, width: l.right - l.left, baseline: l.top + shift + ascent,
  }));

  // Sample line by line, so every particle knows which line it belongs to.
  const tgt: number[] = [];
  const owner: number[] = [];
  const size = parseFloat(cs.fontSize);
  lines.forEach((l, n) => {
    // Only the strip this line occupies: reading back the whole screen for every line stalls the first scroll.
    const x0 = Math.max(0, Math.floor(l.left - size / 2)), x1 = Math.min(W, Math.ceil(l.left + l.width + size / 2));
    const y0 = Math.max(0, Math.floor(l.baseline - size * 1.3)), y1 = Math.min(H, Math.ceil(l.baseline + size * .6));
    if (x1 <= x0 || y1 <= y0) return;
    t.clearRect(0, 0, W, H);
    fillLine(t, l);
    const bw = x1 - x0;
    const td = t.getImageData(x0, y0, bw, y1 - y0).data;
    for (let i = 0; i < bw * (y1 - y0); i++) {
      if (td[i * 4 + 3] > 128) { tgt.push((y0 + Math.floor(i / bw)) * W + x0 + (i % bw)); owner.push(n); }
    }
  });
  if (tgt.length < 200) return null;

  const D: DustData = {
    sx: new Float32Array(DUST_N), sy: new Float32Array(DUST_N), ax: new Float32Array(DUST_N),
    ay: new Float32Array(DUST_N), tx: new Float32Array(DUST_N), ty: new Float32Array(DUST_N), d: new Float32Array(DUST_N),
    line: new Uint8Array(DUST_N), lines, type: cs,
  };
  for (let k = 0; k < DUST_N; k++) {
    const si = src[(Math.random() * src.length) | 0];
    const j = Math.floor(((k + Math.random() * .5) / DUST_N) * tgt.length);
    const ti = tgt[j];
    const x = mr.left + (((si % S) + Math.random()) / S) * mr.width;
    const y = mr.top + ((Math.floor(si / S) + Math.random()) / SH) * mr.height;
    const ang = Math.random() * Math.PI * 2;
    const rad = 40 + Math.pow(Math.random(), 1.6) * 210; // most stay close, a few drift further
    D.sx[k] = x; D.sy[k] = y;
    D.ax[k] = x + Math.cos(ang) * rad * 1.1;
    D.ay[k] = y + Math.sin(ang) * rad * 0.8 - Math.random() * 30;
    D.tx[k] = (ti % W) + (Math.random() - .5) * .5;
    D.ty[k] = Math.floor(ti / W) + (Math.random() - .5) * .5;
    // Within a line, dots arrive in reading order.
    const l = lines[owner[j]];
    const along = Math.min(1, Math.max(0, (D.tx[k] - l.left) / l.width));
    D.line[k] = owner[j];
    D.d[k] = (rtl ? 1 - along : along) * .2 + Math.random() * .1;
  }
  return D;
}

/* Where the hero's corner sits while it is pinned by its bottom edge. Worked out rather than measured: after a
   fast jump the dust can be drawn a tick before the pin is applied. */
function pinnedCorner(hero: HTMLElement) {
  return { left: hero.parentElement!.getBoundingClientRect().left, top: window.innerHeight - hero.offsetHeight };
}

/* s: 0 to 1 scatter outward, f: 0 to 1 form the paragraph one line after another, a: overall opacity. */
function drawDust(c: HTMLCanvasElement, D: DustData, s: number, f: number, a: number) {
  const ctx = c.getContext("2d") as TypeCtx | null;
  if (!ctx) return;
  const r = pinnedCorner(c.parentElement!);
  const dpr = c.width / c.offsetWidth;
  const loose = 1.5 * dpr, landed = 1.1 * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, c.width, c.height);
  if (a <= 0.001) return;
  ctx.fillStyle = "#fff";
  const es = 1 - Math.pow(1 - s, 3);
  const first = FIRST_STEP / (LINES_TO - LINES_FROM); // the first pair's share of f
  const steps = Math.ceil(D.lines.length / LINES_PER_STEP);
  // Whole number part: steps finished; fraction: progress of the current one.
  const g = f <= first ? f / first : 1 + ((f - first) / (1 - first)) * (steps - 1);
  // Each pair sets off while the one ahead is still settling, so the writing never comes to a stop between them.
  const share = (1 - first) / Math.max(1, steps - 1);
  const progress = (line: number) => {
    const step = Math.floor(line / LINES_PER_STEP);
    const from = step ? first + (step - 1 - STEP_OVERLAP) * share : 0;
    const to = first + step * share;
    return Math.min(1, Math.max(0, (f - from) / (to - from)));
  };
  const ramp = (from: number, to: number, v: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));
  // Dots still waiting for their line hang back as a faint cloud, which thins as each line draws from it.
  const waiting = .9 - .5 * ramp(0, .8, g);
  for (let i = 0; i < DUST_N; i++) {
    const p = progress(D.line[i]);
    const sharp = ramp(.76, 1, p);
    if (sharp >= 1) continue; // this line is solid type now
    const q = ramp(0, .55, p - D.d[i]);
    const ef = q * q * q * (q * (q * 6 - 15) + 10); // smootherstep: no snap at either end
    const x1 = D.sx[i] + (D.ax[i] - D.sx[i]) * es;
    const y1 = D.sy[i] + (D.ay[i] - D.sy[i]) * es;
    const x = x1 + (D.tx[i] - x1) * ef;
    const y = y1 + (D.ty[i] - y1) * ef;
    const size = loose + (landed - loose) * ef;
    ctx.globalAlpha = a * (waiting + (.92 - waiting) * ef) * (1 - sharp);
    ctx.fillRect((x - r.left) * dpr, (y - r.top) * dpr, size, size);
  }
  setType(ctx, D.type);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = D.type.color;
  ctx.setTransform(dpr, 0, 0, dpr, -r.left * dpr, -r.top * dpr);
  D.lines.forEach((line, n) => {
    const sharp = ramp(.76, 1, progress(n));
    if (sharp <= 0) return;
    ctx.globalAlpha = a * sharp;
    fillLine(ctx, line);
  });
  ctx.globalAlpha = 1;
}

type TypeCtx = CanvasRenderingContext2D & { letterSpacing?: string };

/* Give a canvas the same type as an element, so its glyphs land where the page's do. */
function setType(t: TypeCtx, cs: CSSStyleDeclaration) {
  const rtl = cs.direction === "rtl";
  t.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize)}px ${cs.fontFamily}`;
  t.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  t.direction = rtl ? "rtl" : "ltr";
  t.textAlign = rtl ? "right" : "left";
  t.fillStyle = "#fff";
  return rtl;
}

function wrapText(t: TypeCtx, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of text.trim().split(/\s+/)) {
    const next = line ? line + " " + w : w;
    if (line && t.measureText(next).width > width) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/* Pixels covered by whatever `paint` draws, as x/y pairs. */
function inkPoints(w: number, h: number, paint: (t: TypeCtx) => void): number[] {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const t = c.getContext("2d", { willReadFrequently: true }) as TypeCtx | null;
  if (!t) return [];
  paint(t);
  const d = t.getImageData(0, 0, c.width, c.height).data;
  const pts: number[] = [];
  for (let i = 0; i < c.width * c.height; i++) if (d[i * 4 + 3] > 128) pts.push(i % c.width, Math.floor(i / c.width));
  return pts;
}

/* Second hand-off: the About paragraph breaks up as it leaves and its particles build the small Afiya logo below
   it, which then breaks up in turn and regroups as the "Fly to Kerala" headline. The logo is only there once the
   particles have made it. No pin: starting points and the logo ride with the page, end points are where the
   headline sits when the flight scene sticks. */
function paragraphToHeadline() {
  const lead = document.querySelector<HTMLElement>(".about > .lead");
  const flyto = document.querySelector<HTMLElement>(".flyto");
  const title = flyto?.querySelector<HTMLElement>(".flyto__title");
  const track = document.querySelector<HTMLElement>(".flight__track");
  const emblem = document.querySelector<HTMLImageElement>(".about > img.sp");
  const about = emblem?.parentElement;
  if (!lead || !flyto || !title || !track || !emblem || !about) return;
  // Through the filter, so the logo's own reveal tween (which drives opacity) can't bring it back early.
  const showLogo = (v: number) => { emblem.style.filter = `brightness(0) invert(1) opacity(${v.toFixed(3)})`; };

  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.className = "text-dust";
  document.body.appendChild(c);

  type Cloud = {
    sx: Float32Array; sy: Float32Array; ox: Float32Array; oy: Float32Array; tx: Float32Array; ty: Float32Array; d: Float32Array;
    heads: { line: DustLine; type: CSSStyleDeclaration }[];
    mx: Float32Array; my: Float32Array; bow: Float32Array; md: Float32Array;
    logo: { x: number; y: number }; // its centre, in page pixels
  };
  let cloud: Cloud | null = null;

  const build = (): Cloud | null => {
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    c.style.width = W + "px";
    c.style.height = H + "px";

    const cs = getComputedStyle(lead);
    const lr = lead.getBoundingClientRect();
    const fs = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) || fs * 1.3;
    const leadTop = lr.top + window.scrollY;
    const from = inkPoints(W, lr.height + lh, (t) => {
      const rtl = setType(t, cs);
      t.textBaseline = "top";
      wrapText(t, lead.textContent || "", lr.width)
        .forEach((l, i) => t.fillText(l, rtl ? lr.right : lr.left, i * lh + (lh - fs) / 2));
    });

    // The headline exactly where the page will set it once the flight scene sticks.
    const fr = flyto.getBoundingClientRect();
    const heads: Cloud["heads"] = [];
    const to = inkPoints(W, H, (t) => {
      title.querySelectorAll<HTMLElement>(":scope > span").forEach((span) => {
        const type = getComputedStyle(span);
        setType(t, type);
        t.textBaseline = "alphabetic";
        const ascent = t.measureText("Hg").fontBoundingBoxAscent;
        domLines(span).forEach((l) => {
          const line = { text: l.words.join(" "), left: l.left, width: l.right - l.left, baseline: l.top - fr.top + ascent };
          heads.push({ line, type });
          fillLine(t, line);
        });
      });
    });
    if (from.length < 400 || to.length < 400) return null;

    // Layout offsets, so the logo's own reveal animation can't shift the spot.
    const ar = about.getBoundingClientRect();
    const logo = {
      x: ar.left + emblem.offsetLeft + emblem.offsetWidth / 2,
      y: ar.top + window.scrollY + emblem.offsetTop + emblem.offsetHeight / 2,
    };
    // Each dot's place in the logo, sampled finer than it is shown so the thin strokes hold their shape.
    const side = emblem.offsetWidth, fine = 4;
    const ink = emblem.complete && emblem.naturalWidth
      ? inkPoints(side * fine, side * fine, (t) => t.drawImage(emblem, 0, 0, side * fine, side * fine))
      : [];

    const N = DUST_N;
    const D: Cloud = {
      sx: new Float32Array(N), sy: new Float32Array(N), ox: new Float32Array(N), oy: new Float32Array(N),
      tx: new Float32Array(N), ty: new Float32Array(N), d: new Float32Array(N), heads,
      mx: new Float32Array(N), my: new Float32Array(N), bow: new Float32Array(N), md: new Float32Array(N), logo,
    };
    const nf = from.length / 2, nt = to.length / 2;
    for (let k = 0; k < N; k++) {
      // Both ends are covered evenly; the stride through the headline is shuffled so paths cross.
      const i = Math.floor(((k + Math.random() * .5) / N) * nf) * 2;
      const j = (((k * 7919) % N) / N * nt | 0) * 2;
      D.sx[k] = from[i] + Math.random() - .5;
      D.sy[k] = leadTop + from[i + 1] + Math.random() - .5;
      D.tx[k] = to[j] + Math.random() - .5;
      D.ty[k] = to[j + 1] + Math.random() - .5;
      const ang = Math.random() * Math.PI * 2;
      const rad = 40 + Math.pow(Math.random(), 1.6) * 210;
      D.ox[k] = Math.cos(ang) * rad * 1.1;
      D.oy[k] = Math.sin(ang) * rad * .8;
      D.d[k] = Math.random();
      if (ink.length) {
        const m = ((Math.random() * ink.length) / 2 | 0) * 2;
        D.mx[k] = (ink[m] + Math.random()) / fine - side / 2;
        D.my[k] = (ink[m + 1] + Math.random()) / fine - side / 2;
      } else { // image not in yet: a disc stands in for it
        const turn = Math.random() * Math.PI * 2, out = Math.sqrt(Math.random()) * side * .45;
        D.mx[k] = Math.cos(turn) * out;
        D.my[k] = Math.sin(turn) * out;
      }
      D.bow[k] = (Math.random() - .5) * 140; // widens the streams into and out of the logo
      D.md[k] = Math.random();
    }
    return D;
  };

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  // Takes the trigger itself: it can call this while it is still being created.
  const draw = (st: ScrollTrigger) => {
    const p = st.progress;
    const live = p > 0 && p < 1;
    const landed = clamp((p - .9) / .09);
    lead.style.visibility = p > .03 && live ? "hidden" : "";
    // The real headline is still on its way up until the very end, so showing it early would double it.
    // The canvas turns the dots solid in place, and the two swap once they coincide.
    title.style.opacity = p >= 1 ? "1" : "0";
    const ctx = c.getContext("2d") as TypeCtx | null;
    if (!ctx) return;
    if (live && !cloud) cloud = build();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, c.width, c.height);
    if (!live || !cloud) { showLogo(0); return; }
    const dpr = c.width / c.clientWidth;
    const es = 1 - Math.pow(1 - clamp(p / .45), 3);
    // White on the teal, turning to ink as the page turns ivory.
    const k = clamp((p - .62) / .28);
    const mix = (v: number) => Math.round(255 + (v - 255) * k);
    ctx.fillStyle = `rgb(${mix(49)},${mix(39)},${mix(38)})`;
    const alpha = .92 * clamp(p / .03) * (1 - landed);
    // The words ride with the page as they start to break, then hang on screen while they travel.
    const held = st.start + (window.scrollY - st.start) * (1 - clamp(p / .18));
    // The logo scrolls with the page, so both streams are timed to where it is on screen: it is complete a little
    // above mid-screen, holds for a moment, and the last dot has left before it nears the top.
    const span = st.end - st.start;
    const { x: lx, y: ly } = cloud.logo;
    const reaches = (share: number) => (ly - window.innerHeight * share - st.start) / span;
    const full = Math.min(.45, Math.max(.2, reaches(.45)));
    const last = Math.min(.62, Math.max(full + .18, reaches(.12)));
    const intoFrom = .04, intoRun = full - intoFrom;
    const outFrom = full + .08, outRun = .94 - last;
    const formed = clamp((p - (full - .08)) / .08); // dots in place turn into the solid mark
    const made = formed * (1 - clamp((p - outFrom) / (last - outFrom))); // which thins as they leave again
    showLogo(made);
    const smoother = (q: number) => q * q * q * (q * (q * 6 - 15) + 10);
    const cy = ly - window.scrollY;
    for (let i = 0; i < DUST_N; i++) {
      const into = clamp((p - intoFrom - cloud.md[i] * intoRun * .4) / (intoRun * .6));
      const leaves = outFrom + cloud.d[i] * (last - outFrom);
      const q = clamp((p - leaves) / outRun);
      // A dot resting in the logo gives way to the solid mark.
      const shown = q > 0 || into < 1 ? 1 : 1 - made;
      if (shown <= 0) continue;
      let x: number, y: number, swell: number;
      if (q > 0) {
        // Out from where the logo was when this dot left it.
        const e = smoother(q);
        const x0 = lx + cloud.mx[i];
        const y0 = ly - (st.start + leaves * span) + cloud.my[i];
        swell = Math.sin(Math.PI * e);
        x = x0 + (cloud.tx[i] - x0) * e + cloud.bow[i] * swell;
        y = y0 + (cloud.ty[i] - y0) * e;
      } else {
        const e = smoother(into);
        const x1 = cloud.sx[i] + cloud.ox[i] * es;
        const y1 = cloud.sy[i] - held + cloud.oy[i] * es;
        swell = Math.sin(Math.PI * e);
        x = x1 + (lx + cloud.mx[i] - x1) * e + cloud.bow[i] * swell;
        y = y1 + (cy + cloud.my[i] - y1) * e;
      }
      const size = (.9 + .8 * swell) * dpr;
      ctx.globalAlpha = alpha * shown;
      ctx.fillRect(x * dpr, y * dpr, size, size);
    }
    if (landed <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = landed;
    cloud.heads.forEach(({ line, type }) => {
      setType(ctx, type);
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = type.color;
      fillLine(ctx, line);
    });
  };

  // Sampling the type takes a moment, so it is done while the page is quiet rather than on the first frame.
  let queued = 0;
  const prepare = () => {
    window.clearTimeout(queued);
    queued = window.setTimeout(() => { cloud ??= build(); }, 250);
  };

  const st = ScrollTrigger.create({
    start: () => lead.getBoundingClientRect().top + window.scrollY - window.innerHeight * .2,
    end: () => track.getBoundingClientRect().top + window.scrollY,
    refreshPriority: -1, // measured after the hero pin has added its space
    invalidateOnRefresh: true,
    onUpdate: draw,
    onRefresh: (self) => { cloud = null; draw(self); prepare(); },
  });

  return () => {
    window.clearTimeout(queued);
    st.kill();
    c.remove();
    emblem.style.filter = "";
    lead.style.visibility = "";
    title.style.opacity = "";
  };
}

/* Hero morph: 56 particle frames (Figma 594:*), held at body, lungs, heart, brain and knee. */
/* The figure parts around the cursor. The picture on the canvas is cut into tiny grains; each is pushed clear of
   the pointer and eases home again, so at rest it is the original picture, pixel for pixel. */
const GRAIN = 2;       // canvas pixels per grain side
const PART_REACH = 85; // radius of the opening, in screen pixels
function figureTouch(hero: HTMLElement, canvas: HTMLCanvasElement, locked: () => boolean) {
  type Grains = {
    whole: ImageData; src: Uint32Array; out: ImageData; px: Uint32Array;
    at: Uint32Array; dx: Float32Array; dy: Float32Array; give: Float32Array; swirl: Float32Array;
  };
  let grains: Grains | null = null;
  // Pointer in canvas pixels; `force` swells with quick movement and settles again.
  const pointer = { x: 0, y: 0, over: false, reach: 0, force: 0 };

  const cut = (ctx: CanvasRenderingContext2D): Grains => {
    const { width: w, height: h } = canvas;
    const whole = ctx.getImageData(0, 0, w, h);
    const src = new Uint32Array(whole.data.buffer);
    const found: number[] = [];
    for (let y = 0; y + GRAIN <= h; y += GRAIN) {
      for (let x = 0; x + GRAIN <= w; x += GRAIN) {
        const i = y * w + x;
        if (src[i] >>> 24 > 8 || src[i + 1] >>> 24 > 8 || src[i + w] >>> 24 > 8 || src[i + w + 1] >>> 24 > 8) found.push(i);
      }
    }
    const n = found.length;
    const out = ctx.createImageData(w, h);
    const G: Grains = {
      whole, src, out, px: new Uint32Array(out.data.buffer), at: Uint32Array.from(found),
      dx: new Float32Array(n), dy: new Float32Array(n), give: new Float32Array(n), swirl: new Float32Array(n),
    };
    for (let k = 0; k < n; k++) {
      G.give[k] = .45 + Math.random() * .85;     // some grains fly further than others
      G.swirl[k] = (Math.random() - .5) * .9;    // and not all straight outward
    }
    return G;
  };

  const reset = () => {
    if (!grains) return false;
    gsap.ticker.remove(tick);
    canvas.getContext("2d")?.putImageData(grains.whole, 0, 0);
    grains = null;
    return true;
  };

  const tick = (_time: number, delta: number) => {
    const ctx = canvas.getContext("2d");
    if (!grains || !ctx) return;
    if (locked()) { reset(); return; }
    const G = grains, w = canvas.width, h = canvas.height;
    const ease = 1 - Math.pow(.86, Math.min(3, delta / 16.7)); // same drift at any frame rate
    pointer.force *= .92;
    const R = pointer.reach * (1 + pointer.force);
    let moving = false;
    G.px.fill(0);
    for (let k = 0; k < G.at.length; k++) {
      const i = G.at[k];
      const hx = i % w, hy = (i / w) | 0;
      let tx = 0, ty = 0;
      if (pointer.over) {
        const ox = hx - pointer.x, oy = hy - pointer.y;
        const d2 = ox * ox + oy * oy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const push = (R - d) * G.give[k] / d;
          tx = (ox - oy * G.swirl[k]) * push;
          ty = (oy + ox * G.swirl[k]) * push;
        }
      }
      const dx = G.dx[k] += (tx - G.dx[k]) * ease;
      const dy = G.dy[k] += (ty - G.dy[k]) * ease;
      if (dx * dx + dy * dy > .2) moving = true;
      const x = (hx + dx + .5) | 0, y = (hy + dy + .5) | 0;
      if (x < 0 || y < 0 || x > w - GRAIN || y > h - GRAIN) continue;
      const j = y * w + x;
      G.px[j] = G.src[i]; G.px[j + 1] = G.src[i + 1];
      G.px[j + w] = G.src[i + w]; G.px[j + w + 1] = G.src[i + w + 1];
    }
    if (!pointer.over && !moving) { reset(); return; }
    ctx.putImageData(G.out, 0, 0);
  };

  /* Is there any of the figure under (or right beside) the pointer? */
  const onFigure = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const r = 18;
    const d = ctx.getImageData(Math.round(x) - r, Math.round(y) - r, r * 2, r * 2).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return true;
    return false;
  };

  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch" || locked() || !hero.classList.contains("is-morph")) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const k = canvas.width / r.width;
    const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    if (grains) pointer.force = Math.min(.5, pointer.force + Math.hypot(x - pointer.x, y - pointer.y) / k / 600);
    pointer.x = x; pointer.y = y; pointer.reach = PART_REACH * k;
    const inside = x >= 0 && y >= 0 && x < canvas.width && y < canvas.height;
    if (grains) {
      // Stays engaged anywhere over the figure's box, so the opening doesn't snap shut in the gap it made.
      pointer.over = inside;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!inside || !ctx || !onFigure(ctx, x, y)) return;
    grains = cut(ctx);
    pointer.over = true;
    pointer.force = 0;
    gsap.ticker.add(tick);
  };
  const leave = () => { pointer.over = false; };

  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", leave);
  return {
    reset,
    destroy: () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      reset();
    },
  };
}

/* The whole body. CROP is the part of the 1200px square picture the canvas covers: the figure plus room for its
   grains to move. The same numbers place the canvas in globals.scss. */
const BODY_SRC = "/assets/hero/morph/f00.webp";
const CROP = { x: 380, y: 225, w: 440, h: 755 };

/* The picture is small for the size it is shown at, so it is laid down faintly for its glow and then redrawn as
   dots: one for each lit pixel, set at the screen's own resolution. */
function drawBody(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const w = Math.round(canvas.offsetWidth * dpr), h = Math.round(canvas.offsetHeight * dpr);
  const ctx = canvas.getContext("2d");
  const probe = document.createElement("canvas");
  probe.width = CROP.w;
  probe.height = CROP.h;
  const pctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx || !pctx || !w || !h) return;
  pctx.drawImage(img, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, CROP.w, CROP.h);
  const d = pctx.getImageData(0, 0, CROP.w, CROP.h).data;
  canvas.width = w;
  canvas.height = h;
  ctx.globalAlpha = .4;
  ctx.drawImage(probe, 0, 0, w, h);
  ctx.fillStyle = "#fff";
  const k = w / CROP.w;
  let seed = 7; // the same scatter every time it is redrawn
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < CROP.w * CROP.h; i++) {
    const a = d[i * 4 + 3] / 255;
    if (a < .06) continue;
    const size = (.7 + random() * .9) * dpr;
    ctx.globalAlpha = Math.min(1, a * (.55 + random() * .75));
    ctx.fillRect((i % CROP.w + random()) * k - size / 2, (Math.floor(i / CROP.w) + random()) * k - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

/* The jet blown into grains. WIPE_END is the share of the scroll in which the wipe passes from tail to nose; the
   rest lets the last grains drift off. EDGE is where flight/jet-mask.webp is half faded, as a share of its height. */
const WIPE_END = .72;
const EDGE = .735;
const GRAIN_LIFE = .3;

type Grain = { u: number; v: number; born: number; dx: number; dy: number; swirl: number; phase: number; size: number };

function jetDust(aircraft: HTMLElement, jet: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.className = "flight__dust";
  aircraft.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let shades: { colour: string; grains: Grain[] }[] | null = null;
  let progress = 0;
  let drawn = false;
  let alive = true;

  // One grain for each solid point of the photograph, gathered by shade so the colour is set once per group.
  const sample = () => {
    if (shades || !jet.complete || !jet.naturalWidth) return;
    const w = 270, h = Math.round(w * jet.naturalHeight / jet.naturalWidth);
    const probe = document.createElement("canvas");
    probe.width = w;
    probe.height = h;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    if (!pctx) return;
    pctx.drawImage(jet, 0, 0, w, h);
    const d = pctx.getImageData(0, 0, w, h).data;
    let seed = 11; // the same scatter every time, so scrolling back retraces it
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const groups = new Map<number, { r: number; g: number; b: number; grains: Grain[] }>();
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] < 215) continue; // the soft shadow under the jet stays behind
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      const key = (r >> 6) * 16 + (g >> 6) * 4 + (b >> 6);
      const group = groups.get(key) ?? { r: 0, g: 0, b: 0, grains: [] };
      groups.set(key, group);
      group.r += r; group.g += g; group.b += b;
      const u = (i % w + .5) / w, v = (Math.floor(i / w) + .5) / h;
      const side = u - .508 + (random() - .5) * .22; // away from the fuselage
      group.grains.push({
        u, v,
        born: Math.max(0, WIPE_END * (1 - v / (EDGE * 1.5)) + (random() - .5) * .07),
        dx: Math.sign(side) * (.04 + random() * random() * .42) + side * .2,
        dy: .05 + random() * random() * .34,
        swirl: .01 + random() * .035,
        phase: random() * Math.PI * 2,
        size: (.8 + random() * .7) / w,
      });
    }
    // A touch darker than the photograph, so the pale grains still show against the ivory.
    const tone = (sum: number, n: number) => Math.round(sum / n * .86);
    shades = [...groups.values()].map((g) => ({
      colour: `rgb(${tone(g.r, g.grains.length)},${tone(g.g, g.grains.length)},${tone(g.b, g.grains.length)})`,
      grains: g.grains,
    }));
  };

  const draw = (p: number) => {
    progress = p;
    if (!ctx) return;
    if (p <= 0 || p >= 1) {
      if (drawn) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); // the last frame left it scaled
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      drawn = false;
      return;
    }
    sample();
    const W = jet.offsetWidth, H = jet.offsetHeight;
    if (!shades || !W) return;
    // Laid over the jet with room around it. Its pixels follow the size it is seen at: the jet is scaled down here.
    const cw = W * 2, ch = H * 1.7;
    canvas.style.cssText = `left:${-W / 2}px;top:${-H * .6}px;width:${cw}px;height:${ch}px`;
    const seen = canvas.getBoundingClientRect().width / cw;
    const k = Math.min(1.5, window.devicePixelRatio || 1) * Math.ceil(Math.min(1, seen) * 10) / 10;
    const bw = Math.round(cw * k), bh = Math.round(ch * k);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, bw, bh);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const left = W / 2, top = H * .1; // the jet's own corner inside the canvas
    for (const shade of shades) {
      ctx.fillStyle = shade.colour;
      for (const g of shade.grains) {
        const age = (p - g.born) / GRAIN_LIFE;
        if (age <= 0 || age >= 1) continue;
        const out = age * (.35 + .65 * age); // slow to leave, then carried off
        const turn = age * 7 + g.phase;
        const size = g.size * W * (1.25 - .75 * age);
        ctx.globalAlpha = Math.min(1, age * 12) * (1 - age * age);
        ctx.fillRect(
          left + (g.u + g.dx * out + Math.sin(turn) * g.swirl * age) * W - size / 2,
          top + (g.v + g.dy * out) * H + Math.cos(turn) * g.swirl * age * W - size / 2,
          size, size,
        );
      }
    }
    ctx.globalAlpha = 1;
    drawn = true;
  };

  jet.decode().then(() => { if (alive) { sample(); if (progress > 0) draw(progress); } }).catch(() => {});
  return { draw, destroy: () => { alive = false; canvas.remove(); } };
}

/* 04 → 05 · The screen and jet stick independently. The jet's initial ascent is
   native scroll. Only its scale, the sliding panels and their masks are scrubbed. */
function flightScene(nav: HTMLElement | null) {
  const scene = document.querySelector<HTMLElement>(".flight");
  if (!scene) return;
  const track = scene.querySelector<HTMLElement>(".flight__track")!;
  scene.classList.add("flight--animated");

  const trigger = (start: string, end: string, scrub: boolean | number) => ({
    trigger: track, start, end, scrub,
  });

  gsap.fromTo(".flight__backdrop", { opacity: 0 }, {
    opacity: 1, ease: "none", scrollTrigger: trigger("top top", "center center", true),
  });
  gsap.fromTo(".flyto, .journey", { yPercent: 0 }, {
    yPercent: 100, ease: "none", scrollTrigger: trigger("50% center", "85% bottom", 1.2),
  });
  gsap.fromTo(".flight__aircraft", { scale: 1, yPercent: 0 }, {
    scale: 0.4, yPercent: -15, ease: CustomEase.create("flight-settle", "0.5,0,0.75,0"),
    scrollTrigger: trigger("25% center", "85% bottom", 1.2),
  });
  // The jet is wiped away from the tail up, and what the wipe takes blows off as grains.
  const jet = scene.querySelector<HTMLImageElement>(".flight__jet")!;
  const grains = jetDust(scene.querySelector<HTMLElement>(".flight__aircraft")!, jet);
  const wipe = { p: 0 };
  gsap.fromTo(wipe, { p: 0 }, {
    p: 1, ease: "none",
    onUpdate: () => {
      const size = `100% ${150 * Math.max(0, 1 - wipe.p / WIPE_END)}%`;
      jet.style.setProperty("mask-size", size);
      jet.style.setProperty("-webkit-mask-size", size);
      grains.draw(wipe.p);
    },
    scrollTrigger: trigger("82% bottom", "bottom 65%", .4),
  });

  ScrollTrigger.create({
    trigger: scene, start: "top top", end: "bottom top",
    onToggle: ({ isActive }) => nav?.toggleAttribute("data-flight", isActive),
  });
  return () => {
    grains.destroy();
    jet.style.removeProperty("mask-size");
    jet.style.removeProperty("-webkit-mask-size");
    scene.classList.remove("flight--animated");
    nav?.removeAttribute("data-flight");
  };
}

/* "Recover | in Kerala" (and similar split headlines) part as they enter */
function splitHeadlines() {
  const u = unit();
  gsap.utils.toArray<HTMLElement>(".recover [data-split-left], .recover [data-split-right]").forEach((el) => {
    const dir = (el.hasAttribute("data-split-left") ? -1 : 1) * flip(el);
    gsap.from(el, {
      x: dir * 90 * u,
      opacity: 0.2,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: 0.3 },
    });
  });
}

function parallax() {
  gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
    const f = parseFloat(el.dataset.parallax || "0");
    const section = el.closest("section, footer") as HTMLElement;
    gsap.fromTo(
      el,
      { y: () => -f * section.offsetHeight * 0.5 },
      {
        y: () => f * section.offsetHeight * 0.5,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      },
    );
  });
  gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((img) => {
    gsap.fromTo(
      img,
      { scale: 1.18, yPercent: -6 },
      { yPercent: 6, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
  // Image inside each clip reveal settles 1.15 → 1 while scrolling
  gsap.utils.toArray<HTMLElement>(".arranged__photo [data-inner]").forEach((img) => {
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

/* ------------------------------------------------------------------ */
/* Reveals used across sections (all sizes) */
function reveals() {
  const u = unit();
  const once = (el: Element, start = "top 85%") => ({ trigger: el, start, once: true });

  // Masked headline lines (outside the hero)
  gsap.utils.toArray<HTMLElement>("section:not([data-hero]), footer").forEach((section) => {
    const lines = section.querySelectorAll("[data-line]");
    if (!lines.length) return;
    gsap.from(lines, {
      yPercent: 110,
      duration: 0.9,
      ease: EASE,
      stagger: 0.12,
      scrollTrigger: once(lines[0].closest(".abs, h2") || section, "top 85%"),
    });
  });

  const batch = (sel: string, from: gsap.TweenVars, to: gsap.TweenVars, stagger = 0.12, start = "top 88%") => {
    gsap.set(sel, from);
    ScrollTrigger.batch(sel, {
      start,
      once: true,
      onEnter: (els) => {
        // Elements already scrolled past (e.g. after an anchor jump) appear at once; only visible ones stagger in.
        const passed = els.filter((el) => el.getBoundingClientRect().bottom < 0);
        const inView = els.filter((el) => !passed.includes(el));
        if (passed.length) gsap.set(passed, { ...to, duration: 0, overwrite: true });
        if (inView.length) gsap.to(inView, { ...to, stagger, overwrite: true });
      },
    });
  };

  batch("[data-reveal='up']", { opacity: 0, y: 24 * u }, { opacity: 1, y: 0, duration: 0.8, ease: EASE });
  batch("[data-reveal='fade']", { opacity: 0, y: 16 * u }, { opacity: 1, y: 0, duration: 0.6, ease: EASE }, 0.06);
  batch("[data-reveal='window']", { opacity: 0, y: 90 * u }, { opacity: 1, y: 0, duration: 1, ease: EASE }, 0.1);
  batch("[data-reveal='cwin']", { opacity: 0, y: 70 * u }, { opacity: 1, y: 0, duration: 1, ease: EASE }, 0.1);
  batch(
    "[data-reveal='pass']",
    { opacity: 0, x: window.innerWidth >= 1024 ? 260 * u * flip(document.body.querySelector("[data-reveal='pass']") ?? document.body) : 0, y: window.innerWidth >= 1024 ? 0 : 30 },
    { opacity: 1, x: 0, y: 0, duration: 1, ease: EASE },
    0.12,
    "top 92%",
  );

  // Clip reveal bottom → top with the inner image settling
  gsap.utils.toArray<HTMLElement>("[data-reveal='clip']").forEach((el) => {
    gsap.set(el, { opacity: 1 });
    const tl = gsap.timeline({ scrollTrigger: once(el, "top 80%") });
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.out" });
    const inner = el.querySelector("[data-inner]");
    if (inner) tl.fromTo(inner, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: EASE }, 0);
  });

  // Hairlines draw left → right
  gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) => {
    gsap.from(el, { scaleX: 0, transformOrigin: flip(el) < 0 ? "right center" : "left center", duration: 1.1, ease: "power3.inOut", scrollTrigger: once(el, "top 92%") });
  });

  // About lead: words light up with scroll
  gsap.utils.toArray<HTMLElement>("[data-reveal='words']").forEach((el) => {
    const words = (el.textContent || "").trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span style="display:inline-block">${w}</span>`).join(" ");
    gsap.set(el, { opacity: 1 });
    gsap.fromTo(
      el.children,
      { opacity: 0.12, filter: "blur(9px)" },
      { opacity: 1, filter: "blur(0px)", stagger: 0.12, duration: 0.5, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 35%", scrub: true } },
    );
  });
}

/* 09 · Departures board — rows flap in, names scramble like a split-flap display */
function departuresBoard() {
  const rows = gsap.utils.toArray<HTMLElement>("[data-flap]");
  if (!rows.length) return;
  gsap.set(rows, { opacity: 0, y: -8 });
  ScrollTrigger.create({
    trigger: "[data-board]",
    start: "top 75%",
    once: true,
    onEnter: () => {
      rows.forEach((row, i) => {
        // left and right columns flip together, row by row
        const delay = (i % 13) * 0.07 + (i >= 13 ? 0.035 : 0);
        gsap.to(row, { opacity: 1, y: 0, duration: 0.45, delay, ease: "power2.out" });
        const label = row.querySelector<HTMLElement>("[data-flap-text]");
        if (!label) return;
        const final = label.dataset.flapText || "";
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          duration: 0.9,
          delay,
          ease: "none",
          onUpdate: () => {
            const settled = Math.floor(state.p * final.length);
            label.textContent = final
              .split("")
              .map((ch, k) => (k < settled || ch === " " ? ch : FLAP_CHARS[(Math.random() * FLAP_CHARS.length) | 0]))
              .join("");
          },
          onComplete: () => {
            label.textContent = final;
          },
        });
      });
    },
  });
}

/* 10 · Kerala map — outline draws, cities drop in, leader lines extend */
function keralaMap() {
  const outline = document.querySelector<SVGPathElement>("[data-map-outline]");
  const map = outline?.closest<HTMLElement>("[data-map]");
  if (!outline || !map) return;
  const flights = hospitalFlights(map);
  const len = outline.getTotalLength();
  gsap.set('[data-map-point][data-kind="city"] .lead-line', { scaleX: 0 }); // not there until a plane draws it
  const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: "top 75%", once: true }, onComplete: flights.begin });
  tl.fromTo(outline, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" })
    .to(outline, { fillOpacity: 1, duration: 0.8, ease: "power1.out" }, 1)
    .from("[data-map-point] .dot", { scale: 0, duration: 0.5, stagger: 0.1, ease: "back.out(2)" }, 1.1)
    // The city lines are drawn by the planes instead, as their trails.
    .from('[data-map-point][data-kind="stay"] .lead-line', { scaleX: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, 1.25)
    .from("[data-map-point] .maplabel", { opacity: 0, duration: 0.4, stagger: 0.1 }, 1.4);
  // Called, not nested, so each flight is measured at the moment it sets off.
  tl.call(flights.all, undefined, 1.5);
  return flights.destroy;
}

/* A small plane drifts in along each hospital city's leader line, drawing it as a trail, and lands on the black
   dot, which sends out a ring. All four fly together, again and again while the map is on screen, and pointing
   at a city in the list calls its plane again. The map is geography, so nothing here mirrors. */
const FLIGHT = 4.5; // seconds from the end of the line to the dot
const ROUND = 7; // seconds from one set of departures to the next
function hospitalFlights(map: HTMLElement) {
  const cities = gsap.utils.toArray<HTMLElement>('[data-map-point][data-kind="city"]', map).map((point) => {
    const dot = point.querySelector<HTMLElement>(".dot")!;
    const line = point.querySelector<HTMLElement>(".lead-line")!;
    const hop = document.createElement("span");
    hop.className = "hop";
    hop.setAttribute("aria-hidden", "true");
    hop.innerHTML = '<span class="hop__trail"></span><span class="hop__ring"></span><span class="hop__plane"></span>';
    point.appendChild(hop);
    const [trail, ring, plane] = Array.from(hop.children) as HTMLElement[];
    // +1 when the line, and so the flight, comes in from the west; -1 when it comes from the east.
    const east = line.classList.contains("ltr") ? -1 : 1;
    let current: gsap.core.Timeline | undefined;
    let landed = false;

    const arrive = () => {
      current?.progress(1).kill();
      // Measured as the flight is made: the map has its own scale on phones, where the lines are hidden.
      const x = dot.offsetLeft + dot.offsetWidth / 2;
      const y = dot.offsetTop + dot.offsetHeight / 2;
      const drawn = line.offsetWidth > 0;
      const start = drawn ? (east > 0 ? line.offsetLeft : line.offsetLeft + line.offsetWidth) : x - east * 44;
      const run = x - start;
      hop.style.left = `${x}px`;
      hop.style.top = `${y}px`;
      trail.style.display = drawn ? "none" : "block";
      trail.style.width = `${Math.abs(run)}px`;
      trail.style.left = `${Math.min(-run, 0)}px`;
      // The trail grows from where the plane set out.
      const path = drawn ? line : trail;
      gsap.set(path, { transformOrigin: east > 0 ? "left center" : "right center" });
      current = gsap.timeline()
        .set(plane, { x: -run, scale: 1, autoAlpha: 0, rotation: east * 90 })
        // Only the first arrival draws the line; later ones fly along it, so it never blinks out.
        .set(path, { scaleX: landed ? 1 : 0 })
        .to(plane, { autoAlpha: 1, duration: 0.8, ease: "none" })
        .to(plane, { x: 0, duration: FLIGHT, ease: "sine.inOut" }, 0)
        .to(path, { scaleX: 1, duration: FLIGHT, ease: "sine.inOut" }, 0)
        // It shrinks into the dot as it touches down.
        .to(plane, { scale: 0.2, autoAlpha: 0, duration: 0.8, ease: "sine.in" }, FLIGHT - 0.7)
        .fromTo(ring, { scale: 1, autoAlpha: 0.9 }, { scale: 3.6, autoAlpha: 0, duration: 1.6, ease: "sine.out", immediateRender: false }, FLIGHT - 0.1)
        .fromTo(ring, { borderWidth: 2 }, { borderWidth: 0.5, duration: 1.6, immediateRender: false }, FLIGHT - 0.1);
      landed = true;
      return current;
    };
    return { id: point.dataset.city, hop, line, arrive, stop: () => current?.kill() };
  });

  const all = () => cities.forEach((c) => c.arrive());
  let timer: gsap.core.Tween | undefined;
  let begun = false;
  let seen = false;
  const queue = (wait = ROUND) => {
    timer?.kill();
    if (!begun || !seen) return;
    timer = gsap.delayedCall(wait, () => {
      all();
      queue();
    });
  };
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    queue(1); // coming back to the map, the planes set off again almost at once
  });
  watch.observe(map);

  const unbind: (() => void)[] = [];
  cities.forEach((city) => {
    const entry = map.closest("section")?.querySelector<HTMLElement>(`div.abs[data-city="${city.id}"]`);
    if (!entry) return;
    const call = () => {
      city.arrive();
      queue(); // the round waits its turn again
    };
    entry.addEventListener("pointerenter", call);
    unbind.push(() => entry.removeEventListener("pointerenter", call));
  });

  return {
    all,
    begin: () => {
      begun = true;
      queue();
    },
    destroy: () => {
      watch.disconnect();
      timer?.kill();
      unbind.forEach((off) => off());
      cities.forEach((c) => {
        c.stop();
        c.hop.remove();
        gsap.set(c.line, { clearProps: "transform,transformOrigin" });
      });
    },
  };
}

/* 07 · Routes from Gulf cities draw toward Kochi, orbit line sweeps */
/* Nav switches between white and ink type to suit the section beneath it */
function navThemes(nav: HTMLElement | null) {
  if (!nav) return;
  gsap.utils.toArray<HTMLElement>("[data-nav]").forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 40px",
      end: "bottom 40px",
      onToggle: (self) => {
        if (self.isActive) nav.dataset.theme = sec.dataset.nav || "light";
      },
    });
  });
}

/* Primary CTA follows the cursor slightly (max 6px) */
function magnetic() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      xTo(gsap.utils.clamp(-1, 1, dx) * 6);
      yTo(gsap.utils.clamp(-1, 1, dy) * 6);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", () => {
      xTo(0);
      yTo(0);
    });
  });
}
