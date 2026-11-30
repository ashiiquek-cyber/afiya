"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/*
 * Motion for the whole page, following the Figma notes:
 *  - Lenis smooth scroll (lerp 0.1, desktop only; native on touch)
 *  - GSAP ScrollTrigger for pins and scrubs, simple reveals once
 *  - Reveal ease cubic-bezier(.16,1,.3,1), transitions (.65,0,.35,1)
 *  - Pins and parallax only from 1024px; reduced motion = no motion at all
 * Scroll choreography mirrors the "▶ Scroll preview — Homepage v13.1" prototype
 * and the Jesko Jets reference (cabin window → clouds → aircraft → globe).
 */

const EASE = "expo.out"; // ≈ cubic-bezier(.16,1,.3,1)
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ&";

const unit = () => Math.min(window.innerWidth, 1920) / 1440;

export default function ScrollFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = document.querySelector<HTMLElement>(".nav");

    if (reduce) {
      gsap.set("[data-reveal]", { opacity: 1 });
      navThemes(nav);
      if (nav) nav.dataset.mark = "on";
      return;
    }

    /* ---------- smooth scroll ---------- */
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);
    if (!touch) {
      lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 } });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // Pins first: triggers further down the page must be measured with the pin spacing in place.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        heroFlight(nav);
        aircraft();
        splitHeadlines();
        parallax();
      });
      mm.add("(max-width: 1023px)", () => {
        if (nav) nav.dataset.mark = "on";
      });

      introOnLoad();
      reveals();
      departuresBoard();
      keralaMap();
      globeRoutes();
      navThemes(nav);
      magnetic();
      ScrollTrigger.sort();
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis?.destroy();
    };
  }, []);

  return null;
}

/* ------------------------------------------------------------------ */
/* 01 · Page load — window settles 1.08 → 1, headline rises line by line */
function introOnLoad() {
  const tl = gsap.timeline({ defaults: { ease: EASE } });
  tl.fromTo("[data-hero-window] img", { scale: 1.08 }, { scale: 1, duration: 2.4 }, 0)
    .from(".nav", { y: -12, opacity: 0, duration: 0.9 }, 0.3)
    .from("[data-hero] [data-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.5)
    .from("[data-hero-mark]", { opacity: 0, duration: 1.2 }, 0.6)
    .from("[data-hero-copy]", { y: 16, opacity: 0, duration: 0.8, stagger: 0.1 }, 1.1)
    .from(".pill-wrap", { y: 20, opacity: 0, duration: 0.8 }, 1.3);
}

/* 01 → 02 · Scroll flies the camera through the cabin window into the clouds (pinned) */
function heroFlight(nav: HTMLElement | null) {
  const u = unit();
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".intro",
      start: "top top",
      end: () => `+=${window.innerHeight * 1.6}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      onLeave: () => nav && (nav.dataset.mark = "on"),
      onEnterBack: () => nav && (nav.dataset.mark = "off"),
    },
  });
  tl.to("[data-hero-fade]", { opacity: 0, y: -24 * u, duration: 0.25, ease: "power1.out" }, 0)
    .to("[data-hero-window]", { scale: 3.2, duration: 0.7, ease: "power2.in" }, 0.08)
    .to("[data-hero-mark]", { scale: 1.45, y: -54 * u, duration: 0.7, ease: "power2.in" }, 0.08)
    .to("[data-hero]", { autoAlpha: 0, duration: 0.12 }, 0.68)
    .fromTo("[data-clouds-sea]", { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
    .to("[data-clouds-frame]", { scale: 1.9, opacity: 0, duration: 0.3, ease: "power2.in" }, 0.78)
    .to("[data-clouds-mark]", { opacity: 0, y: -20 * u, duration: 0.14 }, 0.86);
}

/* 04 → 05 · The aircraft rises out of "Fly to Kerala", settles, then turns to blueprint (pinned) */
function aircraft() {
  const u = unit();
  gsap.fromTo(
    "[data-aircraft]",
    { y: -300 * u, scale: 1100 / 980 },
    {
      y: 0,
      scale: 1,
      ease: "none",
      scrollTrigger: { trigger: "[data-journey]", start: "top bottom", end: "top top", scrub: 1 },
    },
  );
  gsap.to("[data-flyto] [data-split-left]", {
    x: -70 * u,
    ease: "none",
    scrollTrigger: { trigger: "[data-flyto]", start: "top top", end: "bottom top", scrub: 1 },
  });
  gsap.to("[data-flyto] [data-split-right]", {
    x: 70 * u,
    ease: "none",
    scrollTrigger: { trigger: "[data-flyto]", start: "top top", end: "bottom top", scrub: 1 },
  });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "[data-journey]",
      start: "top top",
      end: () => `+=${window.innerHeight * 1.1}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
    },
  });
  tl.from("[data-journey-copy]", { opacity: 0, y: 40 * u, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0)
    .from("[data-stage]", { opacity: 0, y: 24 * u, duration: 0.2, stagger: 0.06, ease: "power2.out" }, 0.15)
    .to("[data-aircraft-photo]", { opacity: 0, duration: 0.25 }, 0.55)
    .to("[data-aircraft-blueprint]", { opacity: 1, duration: 0.25 }, 0.55)
    .to("[data-aircraft]", { scale: 0.96, duration: 1 }, 0);
}

/* "Recover | in Kerala" (and similar split headlines) part as they enter */
function splitHeadlines() {
  const u = unit();
  gsap.utils.toArray<HTMLElement>(".recover [data-split-left], .recover [data-split-right]").forEach((el) => {
    const dir = el.hasAttribute("data-split-left") ? -1 : 1;
    gsap.from(el, {
      x: dir * 90 * u,
      opacity: 0.2,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: 1 },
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
  // Globe drifts up and turns slightly as the footer comes in
  gsap.fromTo(
    "[data-globe]",
    { y: 160 * unit(), rotate: -10 },
    { y: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: "[data-globe]", start: "top bottom", end: "center center", scrub: 1 } },
  );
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
    { opacity: 0, x: window.innerWidth >= 1024 ? 260 * u : 0, y: window.innerWidth >= 1024 ? 0 : 30 },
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
    gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power3.inOut", scrollTrigger: once(el, "top 92%") });
  });

  // About lead: words light up with scroll
  gsap.utils.toArray<HTMLElement>("[data-reveal='words']").forEach((el) => {
    const words = (el.textContent || "").trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span style="display:inline-block">${w}</span>`).join(" ");
    gsap.set(el, { opacity: 1 });
    gsap.fromTo(
      el.children,
      { opacity: 0.18 },
      { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 35%", scrub: true } },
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
function globeRoutes() {
  const paths = gsap.utils.toArray<SVGPathElement>("[data-route], [data-orbit]");
  if (!paths.length) return;
  paths.forEach((p) => {
    const len = p.getTotalLength() * 1.05;
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  });
  const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-globe]", start: "top 70%", once: true } });
  tl.to("[data-orbit]", { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0).to(
    "[data-route]",
    { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: "power2.inOut" },
    0.4,
  );
}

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
