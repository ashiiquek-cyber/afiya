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

export default function ScrollFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    const nav = document.querySelector<HTMLElement>(".nav");
    const initialTreatments = window.location.hash === "#specialties"
      ? document.getElementById("specialties")
      : null;
    let scrollImmediately = (top: number) => window.scrollTo({ top, behavior: "instant" });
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
        scrollImmediately = (top) => lenis.scrollTo(top, { immediate: true });
      }

      const sizes = gsap.matchMedia();
      sizes.add("(min-height: 440px)", heroTransition);
      sizes.add("(min-width: 1024px)", () => {
        const resetFlight = flightScene(nav);
        splitHeadlines();
        parallax();
        return resetFlight;
      });
      sizes.add("(min-width: 1024px) and (min-height: 660px)", () => treatmentSequence(lenis));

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
        scrollImmediately = (top) => window.scrollTo({ top, behavior: "instant" });
      };
    });
    media.add("(prefers-reduced-motion: reduce)", () => navThemes(nav));

    let mounted = true;
    let anchorFrame = 0;
    const anchor = new AbortController();
    if (initialTreatments) {
      const stopAligning = () => anchor.abort();
      for (const input of ["wheel", "touchstart", "pointerdown", "keydown"]) {
        window.addEventListener(input, stopAligning, { passive: true, signal: anchor.signal });
      }
    }
    const refresh = () => {
      if (!mounted) return;
      ScrollTrigger.refresh();
      if (!initialTreatments) return;
      cancelAnimationFrame(anchorFrame);
      // The earlier pin and font layout move the target after native hash navigation.
      anchorFrame = requestAnimationFrame(() => {
        if (!anchor.signal.aborted && window.location.hash === "#specialties") {
          scrollImmediately(window.scrollY + initialTreatments.getBoundingClientRect().top);
        }
      });
    };
    window.addEventListener("load", refresh);
    document.fonts.ready.then(refresh);
    return () => {
      mounted = false;
      anchor.abort();
      cancelAnimationFrame(anchorFrame);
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
  const image = photo.querySelector("img");

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: hero, start: "bottom bottom", end: () => "+=" + Math.round(sky.offsetHeight * .95),
      pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: ({ progress }) => { actions.inert = progress > .45; },
    },
  });
  // The room drifts back as the window light takes over: copy lifts away, then the sky dissolves in.
  timeline.to(".care-hero__copy, .care-hero__support", { y: -24, autoAlpha: 0, duration: .4, ease: "sine.in" }, 0)
    .fromTo(image, { scale: 1 }, { scale: 1.08, duration: 1, ease: "none" }, 0)
    .fromTo(sky, { opacity: 0 }, { opacity: 1, duration: .7, ease: "sine.inOut" }, .25)
    // Both skies now occupy the same pixels. Let About scroll across the stationary backdrop.
    .set(hero, { visibility: "hidden" }, 1);

  return () => {
    opening.classList.remove("care-opening--motion");
    actions.inert = false;
  };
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

function treatmentSequence(lenis: Lenis | null) {
  const section = document.querySelector<HTMLElement>(".treat");
  const screen = section?.querySelector<HTMLElement>(".treat__screen");
  if (!section || !screen) return;

  const panels = gsap.utils.toArray<HTMLElement>(".treat__panel", section);
  const photos = gsap.utils.toArray<HTMLElement>(".treat__photo", section);
  const titles = gsap.utils.toArray<HTMLElement>(".treat__title h3", section);
  const details = gsap.utils.toArray<HTMLElement>(".treat__detail", section);
  const buttons = gsap.utils.toArray<HTMLButtonElement>(".treat__index button", section);
  const steps = panels.length - 1;
  const duration = steps + .5;
  let active = -1;

  const setActive = (index: number) => {
    if (index === active) return;
    active = index;
    panels.forEach((panel, i) => {
      panel.inert = i !== index;
      if (i === index) buttons[i].setAttribute("aria-current", "true");
      else buttons[i].removeAttribute("aria-current");
    });
  };

  section.style.setProperty("--treat-travel", String(duration * .75));
  section.classList.add("treat--scroll");
  setActive(0);
  gsap.set(photos.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set([...titles.slice(1), ...details.slice(1)], { autoAlpha: 0 });

  const sequence = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => "+=" + (section.offsetHeight - screen.offsetHeight),
      scrub: true,
      onUpdate: ({ progress }) => setActive(Math.min(steps, Math.floor(progress * duration + .5))),
    },
  });

  // Lift each incoming image through the frame, with the copy handing off at the midpoint.
  photos.slice(1).forEach((photo, i) => {
    sequence.fromTo(photo, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .83 }, i + .12)
      .fromTo(photo.querySelector("img"), { scale: 1.28 }, { scale: 1, duration: .83 }, i + .12)
      .to(titles[i], { yPercent: -45, autoAlpha: 0, duration: .26 }, i + .24)
      .to(details[i], { y: -14, autoAlpha: 0, duration: .22 }, i + .28)
      .fromTo(titles[i + 1], { yPercent: 58, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .32, ease: "power2.out" }, i + .5)
      .fromTo(details[i + 1], { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .34, ease: "power2.out" }, i + .5);
  });
  sequence.to({}, { duration: .5 }, steps);

  const controls = new AbortController();
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const trigger = sequence.scrollTrigger;
      if (!trigger) return;
      const top = trigger.start + (trigger.end - trigger.start) * index / duration;
      if (lenis) lenis.scrollTo(top);
      else window.scrollTo({ top, behavior: "smooth" });
    }, { signal: controls.signal });
  });

  return () => {
    controls.abort();
    panels.forEach((panel) => { panel.inert = false; });
    buttons.forEach((button) => button.removeAttribute("aria-current"));
    section.classList.remove("treat--scroll");
    section.style.removeProperty("--treat-travel");
  };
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
