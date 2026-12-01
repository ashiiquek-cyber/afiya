"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/*
 * Motion for the Kerala journeys, with the curves measured on flyward.com (1440 x 900):
 *  - Lenis lerp 0.1; scroll-linked tweens trail by ~0.1 s (SCRUB), route drawing is locked (scrub: true)
 *  - hero veil grows on a quadratic ease-out (75% of its growth by half-way, as measured), photo 1.2x to 1x over the
 *    first two thirds; here the foreground layer starts larger so it moves more than the background
 *  - torn sections rise 80px as they come in; background photos drift -48px to 48px; the closing
 *    photo rises 48px to 0
 */
const SCRUB = 0.1;

export default function KeralaFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".kj");
    if (!root) return;
    const cleanups: Array<() => void> = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = root.querySelector<HTMLElement>(".kj-nav");
    const hero = root.querySelector<HTMLElement>(".kj-hero");

    // ---------- Nav colour follows the scene under it ----------
    const setTheme = () => {
      if (!nav) return;
      const hit = document.elementsFromPoint(window.innerWidth / 2, 28).find((el) => el !== nav && !nav.contains(el) && el.closest("[data-nav]"));
      const theme = hit?.closest<HTMLElement>("[data-nav]")?.dataset.nav ?? "light";
      if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    };

    // ---------- Experiences slider ----------
    const slides = Array.from(root.querySelectorAll<HTMLElement>(".kj-exp__slide"));
    const count = root.querySelector<HTMLElement>(".kj-exp__count span");
    let cur = 0;
    const show = (i: number) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.toggleAttribute("data-active", k === cur);
        if (k === cur) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      });
      if (count) count.textContent = String(cur + 1);
    };
    root.querySelectorAll<HTMLButtonElement>(".kj-exp__btn").forEach((b) => {
      const go = () => show(cur + Number(b.dataset.dir));
      b.addEventListener("click", go);
      cleanups.push(() => b.removeEventListener("click", go));
    });

    if (reduce) {
      setTheme();
      window.addEventListener("scroll", setTheme, { passive: true });
      return () => { window.removeEventListener("scroll", setTheme); cleanups.forEach((f) => f()); };
    }
    root.classList.add("kj--motion");
    cleanups.push(() => root.classList.remove("kj--motion"));

    // ---------- Smooth scroll (mouse and trackpad only, as on Flyward) ----------
    let lenis: Lenis | null = null;
    if (window.matchMedia("(pointer: fine)").matches) {
      lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 } });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => { gsap.ticker.remove(raf); lenis?.destroy(); });
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: setTheme, onRefresh: setTheme });

      // ---------- 1–2. Hero ----------
      if (hero) {
        const veil = hero.querySelector(".kj-hero__veil");
        const bg = hero.querySelector(".kj-hero__bg");
        const fg = hero.querySelector(".kj-hero__fg");
        const grade = hero.querySelector(".kj-hero__grade");
        const copy = hero.querySelector(".kj-hero__copy");
        const phone = window.innerWidth < 1024;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: () => `+=${window.innerHeight}`,
            scrub: SCRUB,
            invalidateOnRefresh: true,
            onUpdate: (self) => { hero.dataset.nav = self.progress > 0.12 ? "dark" : "light"; },
          },
        });
        // The zoom point sits inside the outline; it drifts to the middle of the screen as the veil
        // grows, so the opening ends centred (Flyward's cut-out is centred from the start).
        const toCentre = () => {
          if (!(veil instanceof HTMLElement)) return { x: 0, y: 0 };
          const [ox, oy] = getComputedStyle(veil).transformOrigin.split(" ").map(parseFloat);
          return { x: window.innerWidth / 2 - ox, y: window.innerHeight / 2 - oy };
        };
        tl.fromTo(veil, { scale: 1, x: 0, y: 0 }, {
          scale: phone ? 30 : 26, x: () => toCentre().x, y: () => toCentre().y, duration: 1, ease: "power1.out",
        }, 0)
          .to(veil, { autoAlpha: 0, duration: 0.2 }, 0.8)
          .fromTo(bg, { scale: 1.2 }, { scale: 1, duration: 0.66 }, 0)
          .fromTo(fg, { scale: 1.36 }, { scale: 1, duration: 0.66 }, 0)
          .fromTo(grade, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.55)
          // The ink copy belongs to the cream veil: it leaves with it rather than trailing over the photo.
          .to(copy, { autoAlpha: 0, duration: 0.22 }, 0.06);
      }

      // ---------- Torn sections rise as they arrive ----------
      root.querySelectorAll<HTMLElement>("[data-slide]").forEach((sec) => {
        gsap.fromTo(sec, { y: 80 }, { y: 0, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top top", scrub: SCRUB } });
      });

      // ---------- Photo drift ----------
      root.querySelectorAll<HTMLElement>("[data-drift]").forEach((img) => {
        const sec = img.closest("section, footer") ?? img;
        gsap.fromTo(img, { y: -48 }, { y: 48, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: SCRUB } });
      });
      root.querySelectorAll<HTMLElement>("[data-rise]").forEach((img) => {
        const sec = img.closest("section") ?? img;
        gsap.fromTo(img, { y: 48 }, { y: 0, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top top", scrub: SCRUB } });
      });

      // ---------- Day-by-day route: a line through the numbered cards, drawn by the scroll ----------
      const route = root.querySelector<HTMLElement>(".kj-route");
      const svg = route?.querySelector<SVGSVGElement>(".kj-route__line");
      const path = svg?.querySelector("path");
      if (route && svg && path) {
        const build = () => {
          const box = route.getBoundingClientRect();
          const W = box.width, H = box.height;
          svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
          const pts: [number, number][] = Array.from(route.querySelectorAll<HTMLElement>(".kj-stop__n")).map((n) => {
            const r = n.getBoundingClientRect();
            return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
          });
          if (!pts.length) return;
          const phone = W < 900;
          // Start above the first card and finish below the last, swinging out between cards.
          const all: [number, number][] = [[phone ? pts[0][0] : W * 0.5, -0.12 * H]];
          pts.forEach((p, i) => {
            if (i > 0 && !phone) {
              const q = pts[i - 1];
              all.push([(p[0] + q[0]) / 2 + (i % 2 ? 1 : -1) * W * 0.06, (p[1] + q[1]) / 2]);
            }
            all.push(p);
          });
          all.push([phone ? pts[0][0] : W * 0.5, H + 40]);
          let d = `M${all[0][0].toFixed(1)},${all[0][1].toFixed(1)}`;
          for (let i = 0; i < all.length - 1; i++) {
            const p0 = all[i - 1] ?? all[i], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2] ?? p2;
            const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
            const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
            d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
          }
          path.setAttribute("d", d);
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          return len;
        };
        let len = build() ?? 0;
        const state = { p: 0 };
        const paint = () => { path.style.strokeDashoffset = `${len * (1 - state.p)}`; };
        paint();
        gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: paint,
          scrollTrigger: {
            trigger: route,
            start: "top 75%",
            end: "bottom 65%",
            scrub: true,
            onRefresh: () => { len = build() ?? len; paint(); },
          },
        });
      }
    }, root);
    cleanups.push(() => ctx.revert());

    // Images and fonts change the layout after first paint.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    cleanups.push(() => window.removeEventListener("load", refresh));

    return () => cleanups.forEach((f) => f());
  }, []);

  return null;
}
