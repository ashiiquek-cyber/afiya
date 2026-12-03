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
        : new Lenis({ lerp: 0.14, anchors: { offset: 0 } });
      const raf = (time: number) => lenis?.raf(time * 1000);
      if (lenis) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
      }

      const sizes = gsap.matchMedia();
      sizes.add("(min-height: 440px)", heroTransition);
      sizes.add("(min-width: 1024px)", () => {
        const resetFlight = flightScene(nav);
        const resetWords = paragraphToHeadline();
        splitHeadlines();
        parallax();
        return () => { resetWords?.(); resetFlight?.(); };
      });

      reveals();
      departuresBoard();
      keralaMap();
      navThemes(nav);
      magnetic();
      ScrollTrigger.sort();
      return () => {
        sizes.revert();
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

  // The figure morphs on its own clock (body, lungs, heart, brain, knee, then round again); scroll is not involved.
  let auto: gsap.core.Timeline | undefined;
  if (morph) {
    loadMorphFrames();
    const state = { f: 0 };
    const render = () => drawMorph(hero, canvas, state.f);
    const callouts = hero.querySelectorAll(".care-hero__callout");
    auto = gsap.timeline({ repeat: -1, delay: 1.8 });
    auto.to(callouts, { opacity: 0, duration: .4 }, 0);
    HOLDS.slice(1).forEach((frame, k) => {
      auto!.to(state, { f: frame, duration: 1.6, ease: "power1.inOut", onUpdate: render }, k * 3.4); // morph, then hold 1.8s
    });
    const back = (HOLDS.length - 1) * 3.4;
    auto.to(canvas, { opacity: 0, duration: .6 }, back)
      .call(() => { state.f = 0; render(); }, undefined, back + .6)
      .to(canvas, { opacity: 1, duration: .6 }, back + .6)
      .to(callouts, { opacity: 1, duration: .5 }, back + 1)
      .to({}, { duration: 2 }, back + 1.2); // rest on the body before the next round
    // Draw frame 0 as soon as it has loaded, so the poster hands over without a jump.
    frameCache[0]?.decode?.().then(render).catch(() => {});
  }

  // On wide screens the organ breaks into particles that regroup as the About paragraph (background untouched).
  const lead = morph ? document.querySelector<HTMLElement>(".about > .lead") : null;
  const dust = morph && lead ? document.createElement("canvas") : null;
  let dustData: DustData | null = null;
  let armed = false;
  const state = { s: 0, f: 0, a: 0 };
  const arm = () => {
    if (armed || !dust || !lead || !canvas) return;
    const st = timeline.scrollTrigger;
    if (!st || st.progress <= 0.001) return; // sample only once the user has actually started scrolling
    dustData = buildDust(hero, canvas, lead, dust, st.end);
    armed = !!dustData; // a failed sample is retried on the next frame
  };
  const paint = () => { arm(); if (dust && dustData) drawDust(dust, dustData, state.s, state.f, state.a); };

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: hero, start: "bottom bottom",
      end: () => "+=" + (dust ? Math.round(window.innerHeight * 3) : Math.round(sky.offsetHeight * .95)),
      pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: ({ progress }) => {
        actions.inert = progress > (dust ? .05 : .45);
        if (dust) {
          if (progress > .001) auto?.pause();
          else { auto?.resume(); armed = false; dustData = null; } // back at rest: forget the sample
        }
      },
      onRefresh: () => { armed = false; dustData = null; },
      // The nav sheet is only drawn once the hero is behind us.
      onLeave: () => { nav?.setAttribute("data-past-hero", "true"); auto?.pause(); },
      onEnterBack: () => { nav?.removeAttribute("data-past-hero"); if (!dust) auto?.resume(); },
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
      .fromTo(".care-hero__copy", { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: .12, ease: "sine.in" }, 0)
      .to(state, { a: 1, duration: .08, ease: "none", onUpdate: paint }, 0)
      .to(figure, { opacity: 0, duration: .1, ease: "none" }, 0)
      .to(state, { s: 1, duration: .42, ease: "none", onUpdate: paint }, 0)
      .to(state, { f: 1, duration: .66, ease: "none", onUpdate: paint }, .24)
      .fromTo(lead, { opacity: 0 }, { opacity: 1, duration: .1, ease: "none" }, .9)
      .to(state, { a: 0, duration: .1, ease: "none", onUpdate: paint }, .9)
      .set(hero, { visibility: "hidden" }, 1);
    return () => {
      auto?.kill();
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
  timeline.fromTo(morph ? ".care-hero__copy" : ".care-hero__copy, .care-hero__callout", { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: .4, ease: "sine.in" }, 0)
    .to(image, { scale: 1.08, autoAlpha: 0, duration: .8, ease: "none" }, 0)
    .fromTo(sky, { opacity: 0 }, { opacity: 1, duration: .7, ease: "sine.inOut" }, .25)
    // Both skies now occupy the same pixels. Let About scroll across the stationary backdrop.
    .set(hero, { visibility: "hidden" }, 1);

  return () => {
    auto?.kill();
    nav?.removeAttribute("data-past-hero");
    opening.classList.remove("care-opening--motion");
    hero.classList.remove("is-morph");
    actions.inert = false;
  };
}

/* Particle hand-off: sample the organ on screen as starting points and the About paragraph (laid out where it
   will stand when the hero lets go) as end points. Everything is in viewport pixels. */
const DUST_N = 14000;
type DustData = { sx: Float32Array; sy: Float32Array; ax: Float32Array; ay: Float32Array; tx: Float32Array; ty: Float32Array; d: Float32Array };

function buildDust(hero: HTMLElement, morph: HTMLCanvasElement, lead: HTMLElement, dust: HTMLCanvasElement, endScroll: number): DustData | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const hr = hero.getBoundingClientRect();
  dust.width = Math.round(hr.width * dpr);
  dust.height = Math.round(hr.height * dpr);

  // Start points: bright pixels of the figure as it is drawn right now.
  const S = 360;
  const sc = document.createElement("canvas");
  sc.width = sc.height = S;
  const sctx = sc.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  sctx.drawImage(morph, 0, 0, S, S);
  const sd = sctx.getImageData(0, 0, S, S).data;
  const src: number[] = [];
  for (let i = 0; i < S * S; i++) if (sd[i * 4 + 3] > 60) src.push(i);
  if (src.length < 200) return null;
  const mr = morph.getBoundingClientRect();

  // End points: the paragraph, wrapped to the same width, at the spot it will occupy when the pin ends.
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const cs = getComputedStyle(lead);
  const lr = lead.getBoundingClientRect();
  const fs = parseFloat(cs.fontSize);
  const lh = parseFloat(cs.lineHeight) || fs * 1.3;
  const top = lr.top + window.scrollY - endScroll;
  const tc = document.createElement("canvas");
  tc.width = W;
  tc.height = H;
  const t = tc.getContext("2d", { willReadFrequently: true }) as (CanvasRenderingContext2D & { letterSpacing?: string }) | null;
  if (!t) return null;
  const rtl = setType(t, cs);
  t.textBaseline = "top";
  const lines = wrapText(t, lead.textContent || "", lr.width);
  const x0 = rtl ? lr.right : lr.left;
  lines.forEach((l, i) => t.fillText(l, x0, top + i * lh + (lh - fs) / 2));
  const td = t.getImageData(0, 0, W, H).data;
  const tgt: number[] = [];
  for (let i = 0; i < W * H; i++) if (td[i * 4 + 3] > 128) tgt.push(i);
  if (tgt.length < 200) return null;

  const D: DustData = {
    sx: new Float32Array(DUST_N), sy: new Float32Array(DUST_N), ax: new Float32Array(DUST_N),
    ay: new Float32Array(DUST_N), tx: new Float32Array(DUST_N), ty: new Float32Array(DUST_N), d: new Float32Array(DUST_N),
  };
  for (let k = 0; k < DUST_N; k++) {
    const si = src[(Math.random() * src.length) | 0];
    const ti = tgt[Math.floor(((k + Math.random() * .5) / DUST_N) * tgt.length)];
    const x = mr.left + (((si % S) + Math.random()) / S) * mr.width;
    const y = mr.top + ((Math.floor(si / S) + Math.random()) / S) * mr.height;
    const ang = Math.random() * Math.PI * 2;
    const rad = 40 + Math.pow(Math.random(), 1.6) * 210; // most stay close, a few drift further
    D.sx[k] = x; D.sy[k] = y;
    D.ax[k] = x + Math.cos(ang) * rad * 1.1;
    D.ay[k] = y + Math.sin(ang) * rad * 0.8 - Math.random() * 30;
    D.tx[k] = (ti % W) + (Math.random() - .5) * .5;
    D.ty[k] = Math.floor(ti / W) + (Math.random() - .5) * .5;
    D.d[k] = Math.random() * .28;
  }
  return D;
}

/* s: 0 to 1 scatter outward, f: 0 to 1 regroup into the text, a: overall opacity. */
function drawDust(c: HTMLCanvasElement, D: DustData, s: number, f: number, a: number) {
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const r = c.getBoundingClientRect();
  const dpr = c.width / r.width;
  const loose = 1.5 * dpr, landed = 1.1 * dpr;
  ctx.clearRect(0, 0, c.width, c.height);
  if (a <= 0.001) return;
  ctx.fillStyle = `rgba(255,255,255,${(0.9 * a).toFixed(3)})`;
  const es = 1 - Math.pow(1 - s, 3);
  const g = f * 1.28;
  for (let i = 0; i < DUST_N; i++) {
    const q = Math.min(1, Math.max(0, g - D.d[i]));
    const ef = q * q * q * (q * (q * 6 - 15) + 10); // smootherstep: no snap at either end
    const x1 = D.sx[i] + (D.ax[i] - D.sx[i]) * es;
    const y1 = D.sy[i] + (D.ay[i] - D.sy[i]) * es;
    const x = x1 + (D.tx[i] - x1) * ef;
    const y = y1 + (D.ty[i] - y1) * ef;
    const size = loose + (landed - loose) * ef;
    ctx.fillRect((x - r.left) * dpr, (y - r.top) * dpr, size, size);
  }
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

/* Second hand-off: the About paragraph breaks up as it leaves and regroups as the "Fly to Kerala" headline.
   No pin: starting points ride with the page, end points are where the headline sits when the flight scene sticks. */
function paragraphToHeadline() {
  const lead = document.querySelector<HTMLElement>(".about > .lead");
  const flyto = document.querySelector<HTMLElement>(".flyto");
  const title = flyto?.querySelector<HTMLElement>(".flyto__title");
  const track = document.querySelector<HTMLElement>(".flight__track");
  if (!lead || !flyto || !title || !track) return;

  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.className = "text-dust";
  document.body.appendChild(c);

  type Cloud = { sx: Float32Array; sy: Float32Array; ox: Float32Array; oy: Float32Array; tx: Float32Array; ty: Float32Array; d: Float32Array };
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

    const fr = flyto.getBoundingClientRect();
    const to = inkPoints(W, H, (t) => {
      title.querySelectorAll<HTMLElement>(":scope > span").forEach((span) => {
        const rtl = setType(t, getComputedStyle(span));
        t.textBaseline = "middle";
        const r = span.getBoundingClientRect();
        t.fillText(span.textContent || "", rtl ? r.right : r.left, r.top - fr.top + r.height / 2);
      });
    });
    if (from.length < 400 || to.length < 400) return null;

    const N = DUST_N;
    const D: Cloud = {
      sx: new Float32Array(N), sy: new Float32Array(N), ox: new Float32Array(N), oy: new Float32Array(N),
      tx: new Float32Array(N), ty: new Float32Array(N), d: new Float32Array(N),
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
      D.d[k] = Math.random() * .28;
    }
    return D;
  };

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const draw = (p: number) => {
    const live = p > 0 && p < 1;
    const landed = clamp((p - .93) / .07);
    lead.style.visibility = p > .03 && live ? "hidden" : "";
    title.style.opacity = String(p >= 1 ? 1 : landed);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    if (live && !cloud) cloud = build();
    ctx.clearRect(0, 0, c.width, c.height);
    if (!live || !cloud) return;
    const dpr = c.width / c.clientWidth;
    const es = 1 - Math.pow(1 - clamp(p / .45), 3);
    const g = clamp((p - .3) / .65) * 1.28;
    // White on the teal, turning to ink as the page turns ivory.
    const k = clamp((p - .62) / .28);
    const mix = (v: number) => Math.round(255 + (v - 255) * k);
    ctx.fillStyle = `rgba(${mix(49)},${mix(39)},${mix(38)},${(.92 * clamp(p / .03) * (1 - landed)).toFixed(3)})`;
    // The words ride with the page as they start to break, then hang on screen while they travel.
    const held = st.start + (window.scrollY - st.start) * (1 - clamp(p / .18));
    for (let i = 0; i < DUST_N; i++) {
      const q = clamp(g - cloud.d[i]);
      const ef = q * q * q * (q * (q * 6 - 15) + 10);
      const x1 = cloud.sx[i] + cloud.ox[i] * es;
      const y1 = cloud.sy[i] - held + cloud.oy[i] * es;
      const size = (1.1 + .7 * Math.sin(Math.PI * ef)) * dpr;
      ctx.fillRect((x1 + (cloud.tx[i] - x1) * ef) * dpr, (y1 + (cloud.ty[i] - y1) * ef) * dpr, size, size);
    }
  };

  const st = ScrollTrigger.create({
    start: () => lead.getBoundingClientRect().top + window.scrollY - window.innerHeight * .2,
    end: () => track.getBoundingClientRect().top + window.scrollY,
    refreshPriority: -1, // measured after the hero pin has added its space
    invalidateOnRefresh: true,
    onUpdate: (self) => draw(self.progress),
    onRefresh: (self) => { cloud = null; draw(self.progress); },
  });

  return () => {
    st.kill();
    c.remove();
    lead.style.visibility = "";
    title.style.opacity = "";
  };
}

/* Hero morph: 56 particle frames (Figma 594:*), held at body, lungs, heart, brain and knee. */
const MORPH_FRAMES = 56;
const HOLDS = [0, 11, 22, 33, 44];
const frameCache: HTMLImageElement[] = [];

function loadMorphFrames() {
  if (frameCache.length) return;
  for (let i = 0; i < MORPH_FRAMES; i++) {
    const img = new Image();
    img.decoding = "async";
    img.src = `/assets/hero/morph/f${String(i).padStart(2, "0")}.webp`;
    frameCache.push(img);
  }
}

function drawMorph(hero: HTMLElement, canvas: HTMLCanvasElement, f: number) {
  const ctx = canvas.getContext("2d");
  const ready = (i: number) => !!frameCache[i] && frameCache[i].complete && frameCache[i].naturalWidth > 0;
  const lo = Math.min(MORPH_FRAMES - 1, Math.floor(f));
  if (!ctx || !ready(lo)) return;
  const hi = Math.min(MORPH_FRAMES - 1, lo + 1);
  const a = f - lo;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.drawImage(frameCache[lo], 0, 0, canvas.width, canvas.height);
  if (a > .01 && ready(hi)) {
    ctx.globalAlpha = a;
    ctx.drawImage(frameCache[hi], 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }
  hero.classList.add("is-morph");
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
  const reveal = gsap.timeline({
    defaults: { ease: "none" }, scrollTrigger: trigger("85% bottom", "bottom bottom", true),
  });
  reveal.fromTo(".flight__jet", { maskSize: "100% 150%" }, { maskSize: "100% 0%" }, 0)
    .fromTo(".journey__cabin", { maskSize: "100% 0%", maskPosition: "50% 200%" },
      { maskSize: "100% 150%", maskPosition: "50% 50%" }, 0);

  ScrollTrigger.create({
    trigger: scene, start: "top top", end: "bottom top",
    onToggle: ({ isActive }) => nav?.toggleAttribute("data-flight", isActive),
  });
  return () => {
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
  if (!outline) return;
  const len = outline.getTotalLength();
  const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-map]", start: "top 75%", once: true } });
  tl.fromTo(outline, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" })
    .to(outline, { fillOpacity: 1, duration: 0.8, ease: "power1.out" }, 1)
    .from("[data-map-point] .dot", { scale: 0, duration: 0.5, stagger: 0.1, ease: "back.out(2)" }, 1.1)
    .from("[data-map-point] .lead-line", { scaleX: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, 1.25)
    .from("[data-map-point] .maplabel", { opacity: 0, duration: 0.4, stagger: 0.1 }, 1.4);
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
