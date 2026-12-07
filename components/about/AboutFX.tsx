"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const EXPO = "expo.out";

/**
 * About page scroll. Three held moments on wide screens: the full-screen hero photo settling into a frame,
 * the seven steps running sideways, and (with CSS sticky) the value cards stacking. Everything else is a
 * light reveal or a scrub that never stops the page. Smooth scrolling and the plain [data-t-up] /
 * [data-t-rise] reveals come from TreatmentsFX. With reduced motion nothing here runs and the page shows
 * its final state.
 */
export default function AboutFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      { move: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" },
      (c) => {
        const { move, wide } = c.conditions as { move: boolean; wide: boolean };
        if (!move) return;
        const one = (s: string) => document.querySelector<HTMLElement>(s);
        const all = (s: string, root: ParentNode = document) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(s));
        const side = one(".tr[dir='rtl']") ? -1 : 1;
        const u = (n: number) => (n * Math.min(window.innerWidth, 1920)) / 1440;
        const mmCleanup: (() => void)[] = [];

        // ---------- 1 hero: the photo settles in, the headline rises; on scroll the page holds while the
        // photo pushes in, the words leave, and the full-screen photo lands as a rounded frame on the ivory ----------
        gsap.from("[data-ab-heroimg] img", { scale: 1.18, duration: 2.6, ease: EXPO });
        gsap.from("[data-ab-heroshade]", { opacity: 0.35, duration: 1.6, ease: "power2.out" });
        gsap.from("[data-ab-h1] .mask > span", { yPercent: 110, duration: 1.3, ease: EXPO, stagger: 0.12, delay: 0.35 });
        gsap.from("[data-ab-in]", { y: 18, opacity: 0, duration: 1.1, ease: EXPO, stagger: 0.12, delay: 0.75 });
        const hero = one("[data-ab-hero]");
        const main = one("main.ab");
        if (hero && main && wide) {
          // One held sequence, so nothing is ever left empty: the headline fades out as the photo dims, the
          // statement fades in and lights up word by word over it, and then the bottom of the photo fades into
          // the ivory of the next section.
          main.classList.add("ab--held");
          const words = all("[data-ab-say] .ab-w");
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: hero, start: "top top", end: "+=260%", pin: true, scrub: 1.2, anticipatePin: 1, invalidateOnRefresh: true },
            })
            .fromTo("[data-ab-heroimg]", { scale: 1 }, { scale: 1.12, duration: 1 }, 0)
            .fromTo("[data-ab-herocopy]", { y: 0, opacity: 1 }, { y: () => -u(70), opacity: 0, duration: 0.11, ease: "power1.in", immediateRender: false }, 0)
            .fromTo("[data-ab-herodim]", { opacity: 0 }, { opacity: 0.55, duration: 0.25, ease: "power1.inOut" }, 0.08)
            .fromTo("[data-ab-say]", { y: () => u(60), opacity: 0 }, { y: 0, opacity: 1, duration: 0.12, ease: "power2.out" }, 0.11)
            .fromTo(words, { opacity: 0.16 }, { opacity: 1, duration: 0.03, stagger: 0.42 / Math.max(words.length, 1) }, 0.2)
            // The bottom of the photo melts into the ivory, so the page simply carries on into the story.
            .fromTo("[data-ab-herofade]", { opacity: 0 }, { opacity: 1, duration: 0.26, ease: "power1.inOut" }, 0.74);
          ScrollTrigger.refresh();
        } else if (hero) {
          gsap.to("[data-ab-heroimg]", { yPercent: 10, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        }

        mmCleanup.push(() => main?.classList.remove("ab--held"));

        // ---------- lit sentences: each word comes up to full strength as it passes ----------
        all("[data-ab-lit]").forEach((el) => {
          const words = all(".ab-w", el);
          gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true } });
        });

        // ---------- 3 story: frames open from the bottom, photos drift inside them ----------
        all("[data-ab-frame]").forEach((f) => {
          gsap.from(f, { clipPath: "inset(18% 0% 0% 0% round 32px)", duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: f, start: "top 85%", once: true } });
        });
        all("[data-ab-drift]").forEach((img) => {
          gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // ---------- 4 steps: the track runs sideways while the page holds ----------
        const pin = one("[data-ab-stepspin]");
        const track = one("[data-ab-track]");
        if (pin && track && wide) {
          const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth);
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
            })
            .fromTo(track, { x: 0 }, { x: () => -distance() * side, duration: 1 }, 0)
            .fromTo("[data-ab-bar]", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
        }

        // ---------- 5 values: each card sinks back a little as the next one lands on it ----------
        const cards = all("[data-ab-card]");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          // A shade, not transparency: the card underneath must never show through.
          gsap.to(card, { scale: 0.93, "--shade": 0.4, ease: "none", scrollTrigger: { trigger: next, start: "top 92%", end: "top 35%", scrub: true } });
        });

        // ---------- 6 founder: the portrait opens upward ----------
        const portrait = one("[data-ab-portrait]");
        if (portrait) {
          const at = { trigger: portrait, start: "top 80%", once: true };
          gsap.from(portrait, { clipPath: "inset(100% 0% 0% 0% round 40px)", duration: 1.3, ease: "power3.inOut", scrollTrigger: at });
          gsap.from(portrait.querySelector("img"), { scale: 1.2, duration: 1.8, ease: "power3.inOut", scrollTrigger: at });
        }

        // ---------- 7 difference: rows arrive, then the "alone" line is struck through ----------
        const rows = all("[data-ab-row]");
        gsap.set(rows, { opacity: 0, y: 30 });
        gsap.set(all(".ab-diff__alone > span"), { "--strike": 0 });
        ScrollTrigger.batch(rows, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EXPO, stagger: 0.12, overwrite: true });
            gsap.to(batch.map((r) => r.querySelector(".ab-diff__alone > span")), { "--strike": 1, duration: 0.8, ease: "power2.inOut", stagger: 0.12, delay: 0.45 });
            gsap.from(batch.map((r) => r.querySelector(".ab-diff__with")), { x: 24 * side, opacity: 0, duration: 1, ease: EXPO, stagger: 0.12, delay: 0.6 });
          },
        });

        // ---------- 8 control: the photo opens out to its frame ----------
        const open = one("[data-ab-open]");
        if (open) {
          gsap
            .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: open, start: "top bottom", end: "center 55%", scrub: true } })
            .fromTo(open, { clipPath: `inset(10% ${wide ? 14 : 6}% round 40px)` }, { clipPath: "inset(0% 0% round 40px)" }, 0)
            .fromTo("[data-ab-openimg]", { scale: 1.25 }, { scale: 1 }, 0);
        }

        // Promises and places rise one after another.
        const rise = all("[data-ab-rise]");
        gsap.set(rise, { opacity: 0, y: 40 });
        ScrollTrigger.batch(rise, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EXPO, stagger: 0.12, overwrite: true }),
        });

        // ---------- 9 reach: the hills move slower than the page ----------
        const reach = one("[data-ab-reach]");
        if (reach) {
          gsap.fromTo("[data-ab-reachbg]", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: reach, start: "top bottom", end: "bottom top", scrub: true } });
        }
        return () => mmCleanup.forEach((f) => f());
      },
    );
    return () => mm.revert();
  }, []);
  return null;
}
