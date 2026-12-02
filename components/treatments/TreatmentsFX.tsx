"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

/**
 * Smooth inertial scroll (Lenis, duration 1.2 like aventuradentalarts.com, desktop pointers only) and the simple reveals
 * shared by the Treatments overview and the specialty pages:
 *  [data-t-up]   fades up 24px on enter
 *  [data-t-rise] masked lines rise (0.9s expo-out, 0.08s stagger)
 * Pinned / scrubbed scenes live in their own components and are created before this runs.
 */
export default function TreatmentsFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create("default-ease", "0.24, 1, 0.36, 1");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);
    if (!reduce && !matchMedia("(pointer: coarse)").matches) {
      lenis = new Lenis({ duration: 1.2, orientation: "vertical", smoothWheel: true, anchors: true });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>("[data-t-up]").forEach((el) =>
        gsap.from(el, { opacity: 0, y: 24, duration: 0.9, ease: "default-ease", scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
      );
      gsap.utils.toArray<HTMLElement>("[data-t-rise]").forEach((el) =>
        gsap.from(el.querySelectorAll(".mask > span"), {
          yPercent: 110, duration: 0.9, ease: "default-ease", stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        }),
      );
      ScrollTrigger.sort();
    });
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      removeEventListener("load", refresh);
      ctx.revert();
      gsap.ticker.remove(raf);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis?.destroy();
    };
  }, []);
  return null;
}
