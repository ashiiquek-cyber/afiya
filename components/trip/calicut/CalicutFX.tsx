"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/* Scroll-linked motion trails the scroll slightly (≈100 ms), on top of Lenis (lerp 0.1). */
const SCRUB = 0.1;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Motion for the Calicut journeys. Scenes, top to bottom:
 *  hero (the title sinks into rising mist) → statement (words fill in) → season (photo rises) →
 *  journeys (the focused card opens, neighbours blur) → who arranges it → stops (stripes wipe the valley
 *  into tea rows, frosted glass cards travel across and clear into their photos at the centre) →
 *  the ghat road (CCJ — CCJ surfaces) → route (the loop draws itself, a dot drives it) → close →
 *  footer wordmark fitted to width.
 * Pinned and staged scenes run at ≥1024px without reduced motion; phones get the light parts.
 */
export default function CalicutFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".cj");
    const nav = root?.querySelector<HTMLElement>(".cj-nav");
    if (!root || !nav) return;
    const cleanups: (() => void)[] = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;

    // ---------- Smooth scroll ----------
    let lenis: Lenis | null = null;
    if (!reduce && window.matchMedia("(pointer: fine)").matches) {
      lenis = new Lenis({ lerp: 0.14, anchors: { offset: 0 } });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => { gsap.ticker.remove(raf); lenis?.destroy(); });
    }

    // ---------- Nav: tone follows what is under it; hides on the way down ----------
    let lastY = window.scrollY;
    let frame = 0;
    const navUpdate = () => {
      frame = 0;
      const y = window.scrollY;
      let theme = "dark";
      for (const el of document.elementsFromPoint(window.innerWidth / 2, 36)) {
        if (nav.contains(el)) continue;
        const owner = (el as HTMLElement).closest<HTMLElement>("[data-nav]");
        if (owner) { theme = owner.dataset.nav!; break; }
      }
      nav.dataset.theme = theme;
      nav.dataset.away = String(y > window.innerHeight * 0.8 && y > lastY + 2);
      if (Math.abs(y - lastY) > 2) lastY = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(navUpdate); };
    window.addEventListener("scroll", onScroll, { passive: true });
    navUpdate();
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // ---------- Footer wordmark spans the page ----------
    const word = root.querySelector<HTMLElement>(".cj-foot__word");
    const fit = () => {
      if (!word) return;
      word.style.fontSize = "";
      const ratio = word.clientWidth / word.scrollWidth;
      if (ratio < 1 || ratio > 1.02) word.style.fontSize = `${parseFloat(getComputedStyle(word).fontSize) * ratio * 0.995}px`;
    };
    document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    cleanups.push(() => window.removeEventListener("resize", fit));

    const ctx = gsap.context(() => {
      if (reduce) return;

      // ---------- Statement: words fill in as they are read ----------
      const words = gsap.utils.toArray<HTMLElement>(".cj-statement__text span");
      gsap.fromTo(words, { opacity: 0.14 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ".cj-statement__text", start: "top 82%", end: "bottom 42%", scrub: SCRUB },
      });

      // ---------- Route: the loop draws itself and a dot drives it ----------
      // Created after the pins above it, so its start accounts for their spacers.
      const setupRoute = () => {
      const route = root.querySelector<SVGPathElement>(".cj-map__route");
      const dot = root.querySelector<SVGCircleElement>(".cj-map__dot");
      const stage = root.querySelector<HTMLElement>(".cj-route__stage");
      if (route && dot && stage) {
        const len = route.getTotalLength();
        const stops = gsap.utils.toArray<SVGGElement>(".cj-map__stop");
        // Where along the path each stop sits (first pass only, so Calicut lights at the start).
        const at = stops.map((g) => {
          const c = g.querySelector("circle:not(.cj-map__halo)")!;
          const x = Number(c.getAttribute("cx")), y = Number(c.getAttribute("cy"));
          let best = 0, bestD = Infinity;
          for (let s = 0; s <= 200; s++) {
            const p = route.getPointAtLength((len * s) / 200);
            const d = (p.x - x) ** 2 + (p.y - y) ** 2;
            if (d < bestD - 1) { bestD = d; best = s / 200; }
          }
          return best;
        });
        const legs = gsap.utils.toArray<HTMLElement>(".cj-route__legs li:not(.cj-route__note)");
        gsap.set(route, { strokeDasharray: len, strokeDashoffset: len });
        route.ownerSVGElement?.setAttribute("data-live", "");
        const state = { p: 0 };
        const draw = () => {
          route.style.strokeDashoffset = String(len * (1 - state.p));
          const pt = route.getPointAtLength(len * state.p);
          dot.setAttribute("cx", String(pt.x));
          dot.setAttribute("cy", String(pt.y));
          stops.forEach((g, i) => g.classList.toggle("is-on", state.p >= at[i] - 0.01));
          legs.forEach((li, i) => li.style.opacity = String(state.p * legs.length >= i ? 1 : 0.35));
        };
        draw();
        // The loop closes about three quarters of the way through the pin, then holds so it is seen whole.
        const map = root.querySelector<SVGSVGElement>(".cj-map")!;
        gsap.timeline({
          scrollTrigger: desktop
            ? { trigger: stage, start: "top top", end: () => `+=${window.innerHeight * 1.8}`, pin: true, scrub: SCRUB, invalidateOnRefresh: true }
            : { trigger: map, start: "top 80%", end: "bottom 65%", scrub: SCRUB }, // closed while the map is mid-screen
        })
          .to(state, { p: 1, ease: "none", duration: desktop ? 0.74 : 1, onUpdate: draw })
          .to({}, { duration: desktop ? 0.26 : 0 });
      }
      };

      if (!desktop) {
        // Phones keep the reference's glass: each stop card arrives frosted and clears into its photo.
        gsap.utils.toArray<HTMLElement>(".cj-stay").forEach((card) => {
          ScrollTrigger.create({
            trigger: card, start: "top 85%", end: "top 35%", scrub: SCRUB,
            onUpdate: ({ progress }) => card.style.setProperty("--photo", progress.toFixed(3)),
          });
        });
        setupRoute();
        return;
      }
      root.classList.add("cj--motion");
      cleanups.push(() => root.classList.remove("cj--motion"));

      // ---------- Hero: mist rises, the title sinks into it ----------
      const hero = root.querySelector<HTMLElement>(".cj-hero")!;
      const heroTl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: SCRUB },
      });
      heroTl
        .fromTo(".cj-hero__media img", { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
        .to(".cj-hero__route, .cj-hero__meta", { autoAlpha: 0, y: -20, duration: 0.2 }, 0.05)
        // The mist climbs over the valley first; the title lifts a little and dissolves into it.
        .to(".cj-hero__fog i:nth-child(1)", { yPercent: -95, duration: 0.7 }, 0.05)
        .to(".cj-hero__fog i:nth-child(2)", { yPercent: -85, duration: 0.7 }, 0.12)
        .to(".cj-hero__fog i:nth-child(3)", { yPercent: -112, duration: 0.6 }, 0.3)
        .to(".cj-hero__title", { y: "-5vh", duration: 0.85 }, 0.1)
        // The letters soften and fade with the fog as it reaches them, never resting as flat grey on white.
        .to(".cj-hero__title", { color: "#a9b6be", duration: 0.3 }, 0.12)
        .to(".cj-hero__title", { filter: "blur(18px)", opacity: 0, duration: 0.42, ease: "sine.in" }, 0.24);

      // ---------- Season: the mountain rises out of the white ----------
      gsap.fromTo(".cj-season__media img", { yPercent: -12 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: ".cj-season__media", start: "top bottom", end: "bottom top", scrub: SCRUB },
      });
      gsap.from(".cj-season__copy", {
        y: 30, autoAlpha: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: ".cj-season__copy", start: "top 85%" },
      });

      // ---------- Journeys: focus travels along the strip ----------
      const cards = gsap.utils.toArray<HTMLElement>(".cj-card");
      if (cards.length) {
        const focus = { f: 0 };
        const apply = () => cards.forEach((c, i) => {
          const d = Math.abs(focus.f - i);
          c.style.setProperty("--g", String(1 + 3.2 * Math.max(0, 1 - d)));
          c.style.setProperty("--b", `${(10 * Math.min(1, d)).toFixed(2)}px`);
          c.style.setProperty("--o", String(clamp01(1 - d * 1.6)));
        });
        apply();
        gsap.to(focus, {
          f: cards.length - 1, ease: "none", onUpdate: apply,
          scrollTrigger: {
            trigger: ".cj-journeys__stage", start: "center center", end: () => `+=${window.innerHeight * 0.75 * cards.length}`,
            pin: true, scrub: SCRUB, invalidateOnRefresh: true,
            // Every resting position shows one open card.
            snap: { snapTo: 1 / (cards.length - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
          },
        });
      }

      // ---------- Founder ----------
      gsap.from(".cj-founder > *", {
        y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: ".cj-founder", start: "top 70%" },
      });

      // ---------- Stays: stripes wipe in, frosted cards travel and open ----------
      const staysStage = root.querySelector<HTMLElement>(".cj-stays__stage");
      const track = root.querySelector<HTMLElement>(".cj-stays__track");
      const stays = gsap.utils.toArray<HTMLElement>(".cj-stay");
      if (staysStage && track && stays.length) {
        const endX = () => {
          const last = stays[stays.length - 1];
          return window.innerWidth / 2 - (last.offsetLeft + last.offsetWidth / 2);
        };
        const open = () => {
          const mid = window.innerWidth / 2;
          stays.forEach((c) => {
            const r = c.getBoundingClientRect();
            // As in the reference: a card clears into its photo as it reaches the centre and keeps it once past.
            const ahead = (r.left + r.width / 2 - mid) / (r.width * 0.9);
            c.style.setProperty("--photo", clamp01(1 - Math.max(0, ahead)).toFixed(3));
          });
        };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: open, // after the scrubbed tween renders, so card positions are current
          scrollTrigger: {
            trigger: staysStage, start: "top top", end: () => `+=${window.innerHeight * (1.2 + stays.length * 0.85)}`,
            pin: true, scrub: SCRUB, invalidateOnRefresh: true,
          },
        });
        tl.to(".cj-stays__photo", { scale: 1.08, duration: 0.3 }, 0)
          .to(".cj-stays__title, .cj-stays__intro", { autoAlpha: 0, y: -24, duration: 0.08 }, 0.1)
          .to(".cj-stays__stripes i", { scaleY: 1, duration: 0.1, stagger: 0.012, ease: "power2.inOut" }, 0.08)
          .fromTo(track, { x: 0 }, { x: endX, duration: 0.78 }, 0.22);
      }

      // ---------- Quote: the airport codes surface through the mist road ----------
      const qTl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".cj-quote", start: "top top", end: "bottom bottom", scrub: SCRUB },
      });
      qTl.fromTo(".cj-quote__stage > img", { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
        .to(".cj-quote__copy", { autoAlpha: 0, y: -30, duration: 0.2 }, 0.4)
        .fromTo(".cj-quote__codes", { opacity: 0, scale: 0.92, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35 }, 0.5);

      setupRoute();

      // ---------- Route stats and CTA ----------
      gsap.from(".cj-route__stats > div, .cj-route__legs", {
        y: 26, autoAlpha: 0, stagger: 0.1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: ".cj-route__stage", start: "top 60%" },
      });
      gsap.fromTo(".cj-cta > img", { scale: 1.16 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: ".cj-cta", start: "top bottom", end: "bottom bottom", scrub: SCRUB },
      });
      gsap.from(".cj-cta__copy > *", {
        y: 30, autoAlpha: 0, stagger: 0.12, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: ".cj-cta", start: "top 35%" },
      });
    }, root);
    cleanups.push(() => ctx.revert());

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    cleanups.push(() => window.removeEventListener("load", refresh));

    // The two layouts need different set-up; reload when crossing the breakpoint.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onBreak = () => window.location.reload();
    wide.addEventListener("change", onBreak);
    cleanups.push(() => wide.removeEventListener("change", onBreak));

    return () => cleanups.reverse().forEach((f) => f());
  }, []);

  return null;
}
