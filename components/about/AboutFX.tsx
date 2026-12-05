"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const EXPO = "expo.out";

/**
 * About page motion, from the Figma annotations and timeline. Smooth scrolling and the plain
 * [data-t-up] / [data-t-rise] reveals come from TreatmentsFX.
 */
export default function AboutFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      { move: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" },
      (c) => {
        const { move, wide } = c.conditions as { move: boolean; wide: boolean };
        if (!move) return;
        const one = (s: string) => document.querySelector<HTMLElement>(s);
        const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
        const side = one(".tr[dir='rtl']") ? -1 : 1;

        // Hero: the photo settles, the headline rises, the rule draws and the steps slide in.
        gsap.from("[data-abt-heroimg] img", { scale: 1.12, duration: 2.6, ease: EXPO });
        gsap.from("[data-abt-h1] .mask > span", { yPercent: 110, duration: 1, ease: EXPO, stagger: 0.14, delay: 0.3 });
        gsap.from("[data-abt-heroline]", { scaleX: 0, duration: 1.1, ease: EXPO, delay: 0.5 });
        gsap.from("[data-abt-step]", { x: 28 * side, opacity: 0, duration: 0.8, ease: EXPO, stagger: 0.07, delay: 0.65 });
        gsap.from("[data-abt-herobtn]", { y: 20, opacity: 0, duration: 0.9, ease: EXPO, delay: 1.3 });
        const hero = one("[data-abt-hero]");
        if (hero) {
          // The photo drifts at 0.6× the scroll speed.
          gsap.to("[data-abt-heroimg]", { y: () => hero.offsetHeight * 0.4, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
        }
        const rail = one("[data-abt-progress]");
        if (rail) {
          const dot = rail.querySelector("img");
          gsap.to(dot, { x: () => (rail.offsetWidth - (dot?.clientWidth ?? 10)) * side, ease: "none", scrollTrigger: { start: 0, end: () => hero?.offsetHeight ?? window.innerHeight, scrub: true, invalidateOnRefresh: true } });
        }

        // Statement: the bright copy wipes down over the dim copy.
        gsap.fromTo("[data-abt-fill]", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% -10% 0%)", ease: "none", scrollTrigger: { trigger: "[data-abt-fill]", start: "top 80%", end: "bottom 45%", scrub: true } });

        // Photo grows to full bleed as it reaches the middle of the screen.
        gsap.fromTo("[data-abt-frame]", { scale: wide ? 0.8 : 0.85, borderRadius: wide ? 32 : 24 }, { scale: 1, borderRadius: 0, ease: "none", scrollTrigger: { trigger: "[data-abt-reveal]", start: "top bottom", end: "center center", scrub: true } });
        gsap.fromTo("[data-abt-revealimg]", { y: 0 }, { y: wide ? 60 : 40, ease: "none", scrollTrigger: { trigger: "[data-abt-reveal]", start: "top bottom", end: "bottom top", scrub: true } });

        gsap.from("[data-abt-draw]", { scaleX: 0, duration: 1, ease: EXPO, delay: 0.35, scrollTrigger: { trigger: "[data-abt-draw]", start: "top 88%", once: true } });

        // The oval turns the last 18° into place and grows.
        gsap.fromTo("[data-abt-oval]", { rotate: -18 * side, scale: 0.8, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ".abt-oval", start: "top 95%", end: "center 60%", scrub: true } });

        // Portrait: the clip opens from the bottom while the photo settles.
        const portrait = { trigger: "[data-abt-portrait]", start: "top 75%", once: true };
        gsap.fromTo("[data-abt-portrait]", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power2.inOut", scrollTrigger: { ...portrait } });
        gsap.from("[data-abt-portrait] img", { scale: 1.15, duration: 1.6, ease: "power2.inOut", scrollTrigger: { ...portrait } });

        // Cards, notes, rows and promises rise one after another.
        const stagger: Record<string, number> = { values: 0.12, notes: 0.1, rows: 0.1, promises: 0.12 };
        Object.entries(stagger).forEach(([group, gap]) => {
          const items = all(`[data-abt-rise="${group}"]`);
          gsap.set(items, { y: 40, opacity: 0 });
          ScrollTrigger.batch(items, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.9, ease: EXPO, stagger: gap, overwrite: true }),
          });
        });
        gsap.from("[data-abt-slide]", { x: 40 * side, opacity: 0, duration: 0.8, ease: EXPO, stagger: 0.1, scrollTrigger: { trigger: "[data-abt-slide]", start: "top 85%", once: true } });

        // The wide band's photo moves slower than the page.
        gsap.fromTo("[data-abt-bandimg]", { y: 0 }, { y: wide ? 80 : 50, ease: "none", scrollTrigger: { trigger: "[data-abt-band]", start: "top bottom", end: "bottom top", scrub: true } });
      },
    );
    return () => mm.revert();
  }, []);
  return null;
}
