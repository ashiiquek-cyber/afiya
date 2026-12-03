"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

/*
 * Scroll choreography for the specialty template, implementing the Figma interaction notes
 * C01–C14 (and the reference: aventuradentalarts.com). Pins and scrubs run from 1024px up;
 * below that, sections stack and only simple reveals play. Reduced motion: nothing moves.
 */
// ADA's "default-ease" curve (cubic-bezier .24,1,.36,1) — used for every non-scrubbed motion
const EXPO = "default-ease";
const unit = () => Math.min(innerWidth, 1920) / 1440;
// -1 on right-to-left pages: every horizontal move and turn mirrors
const dir = () => (document.querySelector(".tr")?.getAttribute("dir") === "rtl" ? -1 : 1);
const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
// Lenis owns scrolling; native smooth-scroll would fight it
const goTo = (top: number) => {
  const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
  if (l) l.scrollTo(top, { duration: 1.2 });
  else window.scrollTo({ top, behavior: "smooth" });
};
const one = (s: string) => document.querySelector<HTMLElement>(s);

export default function SpecialtyFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create("default-ease", "0.24, 1, 0.36, 1");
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
  const d = dir();
  const sec = one("[data-hero]");
  if (!sec) return;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${innerHeight}`, pin: true, scrub: 0.15 },
  });
  tl.fromTo(sec, { "--panel": `${560 * u}px` }, { "--panel": "0px", duration: 1 }, 0)
    .to("[data-hero-obj]", { rotate: -20 * d, scale: 0.8, x: -290 * u * d, duration: 1 }, 0)
    .to("[data-hero-glow]", { x: -290 * u * d, scale: 0.85, duration: 1 }, 0)
    .to("[data-hero-copy]", { opacity: 0, y: -20, duration: 0.4 }, 0.5);
}

/* C02 — pinned: object turns +8° → −8° and scales 0.86 → 1; one callout per quarter */
function explore() {
  const sec = one("[data-explore]");
  if (!sec) return;
  const u = unit();
  const d = dir();
  const callouts = q("[data-callout]", sec);
  const count = one("[data-explore-count]");
  callouts.forEach((c) => {
    const left = c.dataset.side === "left";
    gsap.set(c.querySelector("[data-callout-line]"), { scaleX: 0 });
    gsap.set(c.querySelectorAll("[data-callout-text]"), { opacity: 0, x: (left ? -24 * u : 24 * u) * d });
    gsap.set(c.querySelectorAll(".callout__dot, .callout__ring"), { opacity: 0 });
  });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sec, start: "top top", end: () => `+=${innerHeight}`, pin: true, scrub: 0.15,
      onUpdate: (self) => count && (count.textContent = `0${Math.min(4, Math.floor(self.progress * 4) + 1)}`),
    },
  });
  tl.fromTo("[data-explore-obj]", { rotate: 8 * d, scale: 0.86 }, { rotate: -8 * d, scale: 1, duration: 4 }, 0);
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
      trigger: sec, start: "top top", end: () => `+=${innerHeight * 1.5}`, pin: true, scrub: 0.15, invalidateOnRefresh: true,
      onUpdate: (self) => ticks.forEach((t, i) => t.classList.toggle("is-on", i === Math.min(3, Math.floor(self.progress * 4)))),
    },
  });
  tl.to(title, { x: () => -(title.scrollWidth - innerWidth * 0.6) * dir(), duration: 1 }, 0);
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
    scrollTrigger: { trigger: box, start: "top 60%", end: "bottom 45%", scrub: 0.15 },
  });
  gsap.fromTo("[data-portrait]", { scale: 0.6, transformOrigin: "50% 0%" }, {
    scale: 1, ease: "none", scrollTrigger: { trigger: "[data-statement]", start: "top 90%", end: "top 15%", scrub: 0.15 },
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
    const prevIdx = cur;
    const fwd = n > prevIdx;
    cur = n;
    groups.forEach((g, i) => {
      const ph = g.querySelector<HTMLElement>("[data-area-photo]")!;
      const t = g.querySelector<HTMLElement>("[data-area-title]")!;
      const c = g.querySelector<HTMLElement>("[data-area-col]")!;
      const masks = t.querySelectorAll(".mask > span");
      // Kill anything still running on this group first — a fast scroll otherwise lets an old
      // fade-in finish after the new state has started and the two columns draw on top of each other.
      gsap.killTweensOf([ph, t, c, masks]);
      if (i === n) {
        t.classList.add("is-on");
        c.classList.add("is-on");
        // ADA-style wipe: the next photo is drawn over the previous one
        gsap.set(ph, { zIndex: 2, opacity: 1 });
        gsap.fromTo(ph, { clipPath: fwd ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)", scale: 1.08 }, {
          clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.2, ease: EXPO,
          onComplete: () => { gsap.set(groups[prevIdx].querySelector("[data-area-photo]"), { opacity: 0, zIndex: 0 }); },
        });
        gsap.set(t, { opacity: 1 });
        gsap.fromTo(masks, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: EXPO, stagger: 0.08 });
        gsap.fromTo(c, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: EXPO, delay: 0.1 });
      } else {
        t.classList.remove("is-on");
        c.classList.remove("is-on");
        gsap.set([t, c], { opacity: 0 });
        if (i === prevIdx) gsap.set(ph, { zIndex: 1 }); // stays visible under the wipe, then clears
        else gsap.set(ph, { opacity: 0, zIndex: 0, clipPath: "none" });
      }
    });
    idx.forEach((b, i) => b.classList.toggle("is-on", i === n));
  };
  const st = ScrollTrigger.create({
    trigger: sec, start: "top top", end: () => `+=${innerHeight * 2.5}`, pin: true,
    onUpdate: (self) => show(Math.min(2, Math.floor(self.progress * 3))),
  });
  idx.forEach((b, i) =>
    b.addEventListener("click", () => goTo(st.start + ((st.end - st.start) * (i + 0.5)) / 3)),
  );
  // callouts in C02 jump to an area of care
  q<HTMLAnchorElement>("[data-callout]").forEach((a, i) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      goTo(st.start + ((st.end - st.start) * (Math.min(i, 2) + 0.5)) / 3);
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
      scrollTrigger: { trigger: reveal, start: "top top", end: "bottom top", scrub: 0.15 },
    });
  }
  q("[data-drift] .mask").forEach((m, i) =>
    gsap.fromTo(m, { x: (i % 2 ? 40 : -40) * u * dir() }, { x: (i % 2 ? -40 : 40) * u * dir(), ease: "none", scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: 0.15 } }),
  );
  const sec = one("[data-tech]");
  if (!sec) return;
  const items = q("[data-tech-item]", sec);
  const photos = q("[data-tech-photo]", sec);
  const count = one("[data-tech-count]");
  let cur = 0;
  const list = one("[data-tech-list]");
  // collapsed row height (every item except the first starts collapsed)
  const rowH = () => (items.length > 1 ? items[1].offsetHeight : 0);
  const slide = (n: number, fast = false) =>
    list && gsap.to(list, { y: -n * rowH(), duration: fast ? 0 : 0.9, ease: "default-ease", overwrite: true });
  const show = (n: number) => {
    if (n === cur) return;
    slide(n);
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
    trigger: sec, start: "top top", end: () => `+=${innerHeight * 2}`, pin: true,
    onUpdate: (self) => show(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
  });
  items.forEach((it, i) =>
    it.addEventListener("click", () => goTo(st.start + ((st.end - st.start) * (i + 0.5)) / items.length)),
  );
}

/* C10 — ADA's "why" scene. The stage sticks (CSS) with its bottom on the viewport bottom, so the headline scrolls away
   by itself. While the section scrolls in, the left ring turns 90°, grows 1.8× and becomes the bowl and the right ring
   lifts out of the way; once the stage has locked the balls drop (physics in Balls) and the page holds one screen. */
function why() {
  const sec = one("[data-why]");
  if (!sec) return;
  const u = unit();
  const d = dir();
  const lock = () => `top ${innerHeight - 1350 * u}px`; // section top where the sticky stage takes hold
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: sec, start: "top 75%", end: lock, scrub: 0.15, invalidateOnRefresh: true },
  });
  tl.fromTo("[data-orbit-l]", { x: 0, y: 0, scale: 1, rotate: 0 }, { x: 720 * u * d, y: -376 * u, scale: 1.8, rotate: 90 * d, ease: "power2.inOut" }, 0)
    .fromTo("[data-orbit-r]", { x: 0, y: 0, rotate: 0, opacity: 1 }, { x: -720 * u * d, y: -450 * u, rotate: 90 * d, ease: "power2.inOut" }, 0)
    .to("[data-orbit-r]", { opacity: 0, duration: 0.25 }, 0.75);
  ScrollTrigger.create({
    trigger: sec, start: () => `top ${innerHeight - 1350 * u + innerHeight * 0.35}px`,
    onEnter: () => dispatchEvent(new Event("afiya:drop")),
    onLeaveBack: () => dispatchEvent(new Event("afiya:undrop")),
  });
}

/* C12 — headline halves slide in from the edges; the dark dome rises and the logo fades in */
function closing() {
  const sec = one("[data-close]");
  if (!sec) return;
  const u = unit();
  const d = dir();
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top 85%", end: "top top", scrub: 0.15 } })
    .fromTo("[data-close-l]", { x: -300 * u * d }, { x: 0 }, 0)
    .fromTo("[data-close-r]", { x: 300 * u * d }, { x: 0 }, 0);
}

/* reveals, parallax, letters, arc, index rows (all sizes) */
function common() {
  q("[data-parallax]").forEach((el) => {
    const f = parseFloat(el.dataset.parallax || "0");
    const sec = el.closest("section")!;
    gsap.fromTo(el, { yPercent: -f * 50 }, { yPercent: f * 50, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.15 } });
  });
  q("[data-letters]").forEach((h) => {
    const text = h.textContent || "";
    h.innerHTML = `<span class="mask" style="display:inline-block">${[...text].map((ch) => `<span style="display:inline-block">${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</span>`;
    gsap.from(h.querySelectorAll(".mask > span"), { yPercent: 110, duration: 0.9, ease: EXPO, stagger: 0.025, scrollTrigger: { trigger: h, start: "top 80%", once: true } });
  });
  const rows = q("[data-ix]");
  if (rows.length) gsap.from(rows, { opacity: 0, y: 16, duration: 0.6, ease: EXPO, stagger: 0.03, scrollTrigger: { trigger: rows[0], start: "top 85%", once: true } });
}

