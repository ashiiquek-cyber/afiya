"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Scroll choreography for the specialty template, implementing the Figma interaction notes
 * C01–C14 (and the reference: aventuradentalarts.com). Pins and scrubs run from 1024px up;
 * below that, sections stack and only simple reveals play. Reduced motion: nothing moves.
 */
const EXPO = "expo.out";
const unit = () => Math.min(innerWidth, 1920) / 1440;
const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const one = (s: string) => document.querySelector<HTMLElement>(s);

export default function SpecialtyFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      q(".sp-area__title, .sp-area__col, .sp-area__photo").forEach((e) => (e.style.opacity = "1"));
      return;
    }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        hero();
        explore();
        sequence();
        statement();
        areas();
        technology();
        why();
        closing();
      });
      mm.add("(max-width: 1023px)", () => {
        q("[data-words] .word").forEach((w) => (w.style.opacity = "1"));
      });
      common();
      ScrollTrigger.sort();
    });
    // Hero entrance plays when the preloader has slid away
    const enter = () => {
      gsap.fromTo("[data-hero-obj]", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.2, ease: EXPO });
      gsap.from("[data-hero-copy]", { y: 24, opacity: 0, duration: 0.9, ease: EXPO, stagger: 0.08, delay: 0.2 });
      gsap.from(".sp-title", { yPercent: 18, opacity: 0, duration: 1.1, ease: EXPO, delay: 0.1 });
    };
    addEventListener("afiya:preloaded", enter, { once: true });
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh);
    return () => {
      removeEventListener("afiya:preloaded", enter);
      removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);
  return null;
}

/* C01 — ivory panel 39% → 0, object turns −20°, scales to 0.8 and moves to centre */
function hero() {
  const u = unit();
  const sec = one("[data-hero]");
  if (!sec) return;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${innerHeight}`, pin: true, scrub: 1, anticipatePin: 1 },
  });
  tl.fromTo(sec, { "--panel": `${560 * u}px` }, { "--panel": "0px", duration: 1 }, 0)
    .to("[data-hero-obj]", { rotate: -20, scale: 0.8, x: -290 * u, duration: 1 }, 0)
    .to("[data-hero-glow]", { x: -290 * u, scale: 0.85, duration: 1 }, 0)
    .to("[data-hero-copy]", { opacity: 0, y: -20, duration: 0.4 }, 0.5);
}

/* C02 — pinned: object turns +8° → −8° and scales 0.86 → 1; one callout per quarter */
function explore() {
  const sec = one("[data-explore]");
  if (!sec) return;
  const u = unit();
  const callouts = q("[data-callout]", sec);
  const count = one("[data-explore-count]");
  callouts.forEach((c) => {
    const left = c.dataset.side === "left";
    gsap.set(c.querySelector("[data-callout-line]"), { scaleX: 0 });
    gsap.set(c.querySelectorAll("[data-callout-text]"), { opacity: 0, x: left ? -24 * u : 24 * u });
    gsap.set(c.querySelectorAll(".callout__dot, .callout__ring"), { opacity: 0 });
  });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sec, start: "top top", end: () => `+=${innerHeight * 3}`, pin: true, scrub: 1, anticipatePin: 1,
      onUpdate: (self) => count && (count.textContent = `0${Math.min(4, Math.floor(self.progress * 4) + 1)}`),
    },
  });
  tl.fromTo("[data-explore-obj]", { rotate: 8, scale: 0.86 }, { rotate: -8, scale: 1, duration: 4 }, 0);
  callouts.forEach((c, i) => {
    tl.to(c.querySelector("[data-callout-line]"), { scaleX: 1, duration: 0.45, ease: "power2.out" }, i + 0.1)
      .to(c.querySelectorAll(".callout__dot, .callout__ring"), { opacity: 1, duration: 0.2 }, i + 0.1)
      .to(c.querySelectorAll("[data-callout-text]"), { opacity: 1, x: 0, duration: 0.5, ease: "power2.out", stagger: 0.08 }, i + 0.35);
  });
}

/* C03 — pinned: headline slides left; photos crossfade at 25/50/75%, each settling 1.1 → 1 */
function sequence() {
  const sec = one("[data-seq]");
  const title = one("[data-seq-title]");
  if (!sec || !title) return;
  const photos = q("[data-seq-photo]", sec);
  const ticks = q("[data-seq-tick]", sec);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sec, start: "top top", end: () => `+=${innerHeight * 2}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (self) => ticks.forEach((t, i) => t.classList.toggle("is-on", i === Math.min(3, Math.floor(self.progress * 4)))),
    },
  });
  tl.to(title, { x: () => -(title.scrollWidth - innerWidth * 0.6), duration: 1 }, 0);
  photos.forEach((p, i) => {
    if (i === 0) tl.fromTo(p, { scale: 1.1 }, { scale: 1, duration: 0.25 }, 0);
    else tl.fromTo(p, { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.12 }, i * 0.25 - 0.06).to(p, { scale: 1, duration: 0.2 }, ">");
  });
}

/* C04 — words fill 20% → 100% as they cross 60% of the viewport; portrait 0.6 → 1; facts after */
function statement() {
  const box = one("[data-words]");
  if (!box) return;
  gsap.to(q(".word", box), {
    opacity: 1, ease: "none", stagger: 0.1,
    scrollTrigger: { trigger: box, start: "top 60%", end: "bottom 45%", scrub: true },
  });
  gsap.fromTo("[data-portrait]", { scale: 0.6, transformOrigin: "50% 0%" }, {
    scale: 1, ease: "none", scrollTrigger: { trigger: "[data-statement]", start: "top 90%", end: "top 15%", scrub: true },
  });
  gsap.from("[data-facts] > *", { opacity: 0, y: 24, duration: 0.8, ease: EXPO, stagger: 0.08, scrollTrigger: { trigger: "[data-facts]", start: "top 95%", once: true } });
}

/* C05 — pinned 300vh, three states: photo crossfade + 1.06 → 1, title lines rise, column fades up */
function areas() {
  const sec = one("[data-areas]");
  if (!sec) return;
  const groups = q("[data-area]", sec);
  const idx = q<HTMLButtonElement>("[data-area-idx]", sec);
  let cur = 0;
  const show = (n: number) => {
    if (n === cur) return;
    const prev = groups[cur], next = groups[n];
    cur = n;
    gsap.to(prev.querySelector("[data-area-photo]"), { opacity: 0, duration: 0.6, ease: "power2.out" });
    gsap.fromTo(next.querySelector("[data-area-photo]"), { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.9, ease: EXPO });
    prev.querySelector("[data-area-title]")!.classList.remove("is-on");
    prev.querySelector("[data-area-col]")!.classList.remove("is-on");
    gsap.set(prev.querySelectorAll("[data-area-title], [data-area-col]"), { opacity: 0 });
    const t = next.querySelector("[data-area-title]")!, c = next.querySelector("[data-area-col]")!;
    t.classList.add("is-on");
    c.classList.add("is-on");
    gsap.set(t, { opacity: 1 });
    gsap.fromTo(t.querySelectorAll(".mask > span"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: EXPO, stagger: 0.08 });
    gsap.fromTo(c, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: EXPO, delay: 0.1 });
    idx.forEach((b, i) => b.classList.toggle("is-on", i === n));
  };
  const st = ScrollTrigger.create({
    trigger: sec, start: "top top", end: () => `+=${innerHeight * 2}`, pin: true, anticipatePin: 1,
    onUpdate: (self) => show(Math.min(2, Math.floor(self.progress * 3))),
  });
  idx.forEach((b, i) =>
    b.addEventListener("click", () => window.scrollTo({ top: st.start + ((st.end - st.start) * (i + 0.5)) / 3, behavior: "smooth" })),
  );
  // callouts in C02 jump to an area of care
  q<HTMLAnchorElement>("[data-callout]").forEach((a, i) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: st.start + ((st.end - st.start) * (Math.min(i, 2) + 0.5)) / 3, behavior: "smooth" });
    }),
  );
}

/* C06–C08 — photo clips away upward; headline drifts; pinned scroll-spy list */
function technology() {
  const u = unit();
  const reveal = one("[data-reveal-sec]");
  if (reveal) {
    gsap.to("[data-reveal-photo]", {
      clipPath: "inset(0% 0% 35% 0%)", yPercent: 20, ease: "none",
      scrollTrigger: { trigger: reveal, start: "top top", end: "bottom top", scrub: true },
    });
  }
  q("[data-drift] .mask").forEach((m, i) =>
    gsap.fromTo(m, { x: (i % 2 ? 40 : -40) * u }, { x: (i % 2 ? -40 : 40) * u, ease: "none", scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true } }),
  );
  const sec = one("[data-tech]");
  if (!sec) return;
  const items = q("[data-tech-item]", sec);
  const photos = q("[data-tech-photo]", sec);
  const count = one("[data-tech-count]");
  let cur = 0;
  const show = (n: number) => {
    if (n === cur) return;
    items.forEach((it, i) => it.classList.toggle("is-on", i === n));
    gsap.set(photos, { zIndex: 0 });
    gsap.set(photos[n], { zIndex: 2 });
    gsap.fromTo(photos[n], { clipPath: n > cur ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" });
    if (count) {
      count.animate([{ transform: `translateY(${n > cur ? 100 : -100}%)` }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(.16,1,.3,1)" });
      count.textContent = `0${n + 1}`;
    }
    cur = n;
  };
  const st = ScrollTrigger.create({
    trigger: sec, start: "top top", end: () => `+=${innerHeight * 3}`, pin: true, anticipatePin: 1,
    onUpdate: (self) => show(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
  });
  items.forEach((it, i) =>
    it.addEventListener("click", () => window.scrollTo({ top: st.start + ((st.end - st.start) * (i + 0.5)) / items.length, behavior: "smooth" })),
  );
}

/* C10 — pinned 150vh: circles turn ±40° and slide together; words slide in from the edges */
function why() {
  const sec = one("[data-why]");
  if (!sec) return;
  const u = unit();
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${innerHeight * 0.5}`, pin: true, scrub: 1, anticipatePin: 1 },
  })
    .fromTo("[data-orbit-l]", { x: -260 * u, rotate: 0 }, { x: 0, rotate: -40 }, 0)
    .fromTo("[data-orbit-r]", { x: 260 * u, rotate: 0 }, { x: 0, rotate: 40 }, 0)
    .fromTo("[data-why-l]", { x: -420 * u, opacity: 0 }, { x: 0, opacity: 1 }, 0)
    .fromTo("[data-why-r]", { x: 420 * u, opacity: 0 }, { x: 0, opacity: 1 }, 0)
    .fromTo("[data-why-b]", { y: 60 * u, opacity: 0 }, { y: 0, opacity: 1 }, 0.25);
}

/* C12 — headline halves slide in from the edges; the dark dome rises and the logo fades in */
function closing() {
  const sec = one("[data-close]");
  if (!sec) return;
  const u = unit();
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top 85%", end: "top top", scrub: 1 } })
    .fromTo("[data-close-l]", { x: -300 * u }, { x: 0 }, 0)
    .fromTo("[data-close-r]", { x: 300 * u }, { x: 0 }, 0);
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top top", end: "bottom top", scrub: 1 } })
    .fromTo("[data-dome]", { y: 0 }, { y: -320 * u }, 0)
    .fromTo("[data-dome-logo]", { y: 0, opacity: 0 }, { y: -320 * u, opacity: 1 }, 0);
}

/* reveals, parallax, letters, arc, index rows (all sizes) */
function common() {
  q("[data-parallax]").forEach((el) => {
    const f = parseFloat(el.dataset.parallax || "0");
    const sec = el.closest("section")!;
    gsap.fromTo(el, { yPercent: -f * 50 }, { yPercent: f * 50, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  });
  q("[data-letters]").forEach((h) => {
    const text = h.textContent || "";
    h.innerHTML = `<span class="mask" style="display:inline-block">${[...text].map((ch) => `<span style="display:inline-block">${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</span>`;
    gsap.from(h.querySelectorAll(".mask > span"), { yPercent: 110, duration: 0.9, ease: EXPO, stagger: 0.025, scrollTrigger: { trigger: h, start: "top 80%", once: true } });
  });
  const arc = document.querySelector<SVGCircleElement>("[data-arc]");
  if (arc) {
    const len = 2 * Math.PI * 859;
    gsap.fromTo(arc, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", scrollTrigger: { trigger: "[data-stories]", start: "top 70%", once: true } });
  }
  const rows = q("[data-ix]");
  if (rows.length) gsap.from(rows, { opacity: 0, y: 16, duration: 0.6, ease: EXPO, stagger: 0.03, scrollTrigger: { trigger: rows[0], start: "top 85%", once: true } });
}
