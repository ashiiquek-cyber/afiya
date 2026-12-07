"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { Experience } from "@/lib/trips";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");
const u = () => Math.min(window.innerWidth, 1920) / 1440; // px per design unit (matches --u)
/* Flyward's scroll interactions run with 50% smoothing on top of Lenis (lerp 0.1), so motion trails
   the scroll by ~90 ms (measured on flyward.com). A short numeric scrub reproduces that follow-through.
   Route drawing stays locked to the scroll (scrub: true), as on Flyward. */
const SCRUB = 0.1;

/**
 * Motion for the journey pages, modelled on the scroll interactions of flyward.com:
 *  - Lenis smooth scrolling (desktop pointers only)
 *  - Fixed nav that switches between the frames' ink and white variants per section
 *  - Sticky hero: the silhouette mask grows until the photo is full-bleed while the photo eases
 *    from 1.2x to 1x; the hero copy scrolls away and the introduction rises over the same photo
 *  - Torn-paper sections slide up 80 units as they arrive
 *  - Background photos drift (±48 units) for parallax
 *  - Route lines draw themselves as you scroll
 * Plus the Experiences carousel. Markup is the converted Figma frame, so elements are found by
 * their Figma layer names (data-f) and the classes the converter adds (tp-hero, tp-navitem).
 */
export default function TripFX({ experiences }: { experiences: Experience[] }) {
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const root = document.querySelector<HTMLElement>(".tp main > div");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hero = root.querySelector<HTMLElement>(".tp-hero");
    const [s1, s2] = hero ? (Array.from(hero.children) as HTMLElement[]) : [];

    // ---------- Fixed nav (both colour variants come from the frames) ----------
    const nav = document.createElement("header");
    nav.className = "tp-nav";
    nav.dataset.theme = "light";
    const set = (from: HTMLElement | undefined, theme: string) => {
      const layer = document.createElement("div");
      layer.className = "tp-nav__set";
      layer.dataset.set = theme;
      const items = Array.from(from?.querySelectorAll<HTMLElement>(":scope > .tp-navitem") ?? []);
      const anchor = items[0] ? document.createComment("tp-nav") : null;
      if (anchor) items[0].before(anchor);
      items.forEach((el) => layer.appendChild(el));
      // Put the items back on cleanup (React dev mode mounts effects twice).
      cleanups.push(() => { if (anchor) { anchor.after(...items); anchor.remove(); } });
      nav.appendChild(layer);
      return layer;
    };
    const light = set(s1, "light");
    const dark = set(s2, "dark");
    root.prepend(nav);
    const setTheme = (t: "light" | "dark") => {
      if (nav.dataset.theme === t) return;
      nav.dataset.theme = t;
      light.inert = t !== "light";
      dark.inert = t !== "dark";
    };
    dark.inert = true;
    cleanups.push(() => nav.remove());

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

    // Below 1024px the pages stack into a phone layout (trip.scss); the scroll staging is desktop-only.
    const wide = window.matchMedia("(min-width: 1024px)");
    const desktop = wide.matches;
    const onBreak = () => window.location.reload(); // the two layouts need different DOM set-up
    wide.addEventListener("change", onBreak);
    cleanups.push(() => wide.removeEventListener("change", onBreak));

    const ctx = gsap.context(() => {
      // Nav theme follows the section under the nav strip.
      const sections = Array.from(root.querySelectorAll<HTMLElement>(":scope > section, :scope > footer, .tp-hero > section"));
      for (const sec of sections) {
        if (sec === s1) continue;
        const first = sec.querySelector<HTMLElement>(":scope > [data-f]")?.dataset.f ?? "";
        const theme = /^(Cream|Sand|Grid line)/.test(first) ? "light" : "dark";
        ScrollTrigger.create({
          trigger: sec,
          start: "top 24px",
          end: "bottom 24px",
          onToggle: (self) => self.isActive && setTheme(theme),
        });
      }

      // ---------- Hero ----------
      if (s1 && s2 && !reduce && desktop) {
        const cut = s1.querySelector<HTMLElement>(':scope > [data-f$="(photo cut-out)"]');
        const masked = cut ? (Array.from(cut.children) as HTMLElement[]) : [];
        const photo = cut?.querySelector<HTMLImageElement>("img");
        // Intro frame: its photo and grade are replaced by the sticky silhouette photo beneath.
        const s2Photo = s2.querySelector<HTMLElement>(':scope > [data-f^="Photo"]');
        const s2Grade = s2.querySelector<HTMLElement>(':scope > [data-f="Grade"]');
        s2Photo?.style.setProperty("visibility", "hidden");
        if (cut && s2Grade) {
          const home = document.createComment("tp-grade");
          s2Grade.before(home);
          s2Grade.classList.add("tp-unmasked");
          cut.appendChild(s2Grade);
          gsap.set(s2Grade, { opacity: 0 });
          cleanups.push(() => { s2Grade.classList.remove("tp-unmasked"); home.replaceWith(s2Grade); s2Photo?.style.removeProperty("visibility"); });
        }

        // Mask geometry, read once in px; scaled about the silhouette's centre.
        const geo = masked.map((el) => {
          const cs = getComputedStyle(el);
          const [w, h] = (cs.webkitMaskSize || cs.maskSize).split(" ").map(parseFloat);
          const [x, y] = (cs.webkitMaskPosition || cs.maskPosition).split(" ").map(parseFloat);
          return { el, w, h, cx: x + w / 2, cy: y + h / 2 };
        }).filter((g) => g.w && g.h);
        // Kerala's upright outline is a narrow strip, so it needs a bigger scale to open up.
        const kerala = hero!.classList.contains("tp-hero--kerala");
        const maxS = kerala ? 18 : 8;
        const state = { s: 1 };
        const applyMask = () => {
          // As it grows, the shape's centre drifts to the middle of the stage so it covers evenly.
          const p = Math.min(1, (state.s - 1) / (maxS - 1)) ** 0.5;
          for (const g of geo) {
            const cx = g.cx + (g.el.offsetWidth / 2 - g.cx) * p;
            const cy = g.cy + (g.el.offsetHeight / 2 - g.cy) * p;
            const size = `${g.w * state.s}px ${g.h * state.s}px`;
            const pos = `${cx - (g.w * state.s) / 2}px ${cy - (g.h * state.s) / 2}px`;
            g.el.style.setProperty("-webkit-mask-size", size);
            g.el.style.setProperty("mask-size", size);
            g.el.style.setProperty("-webkit-mask-position", pos);
            g.el.style.setProperty("mask-position", pos);
          }
        };
        // An unmasked copy of the photo fades in at the end, so the reveal never snaps.
        let full: HTMLImageElement | null = null;
        if (cut && photo) {
          full = photo.cloneNode() as HTMLImageElement;
          full.removeAttribute("loading");
          full.className = `${photo.className} tp-unmasked`;
          full.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none";
          const grade = cut.querySelector<HTMLElement>(':scope > [data-f="Grade"]');
          (grade ?? cut.firstElementChild)?.before(full);
          const f = full;
          cleanups.push(() => f.remove());
        }
        const h = s1.offsetHeight;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: () => `+=${h * 0.9}`,
            scrub: SCRUB,
            onUpdate: (self) => setTheme(self.progress > 0.35 ? "dark" : "light"),
          },
        });
        tl.to(state, { s: maxS, duration: 1, onUpdate: applyMask }, 0);
        if (photo) tl.fromTo([photo, full].filter(Boolean), { scale: 1.2 }, { scale: 1, duration: 1 }, 0);
        if (full) tl.to(full, { opacity: 1, duration: 0.4, ease: "power1.in" }, 0.5);
        if (s2Grade) tl.to(s2Grade, { opacity: 1, duration: 0.45 }, 0.55);

        // Hero copy scrolls away with the page while the stage stays put.
        const copy = (Array.from(s1.children) as HTMLElement[]).filter(
          (el) => !el.matches('[data-f="Grid line"], [data-f="Cross"], [data-f="Cream"], [data-f^="Far ridge"], [data-f$="(photo cut-out)"]'),
        );
        tl.to(copy, { opacity: 0, duration: 0.25 }, 0.45); // nothing dark trails over the opened photo
        gsap.to(copy, {
          y: () => -h,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: () => `+=${h}`, scrub: SCRUB, invalidateOnRefresh: true },
        });
        cleanups.push(() => geo.forEach((g) => ["-webkit-mask-size", "mask-size", "-webkit-mask-position", "mask-position", "-webkit-mask-image", "mask-image"].forEach((k) => g.el.style.removeProperty(k))));
      }

      if (reduce || !desktop) return;

      // ---------- Torn-paper sections slide up as they arrive ----------
      for (const sec of sections) {
        if (hero?.contains(sec)) continue;
        const first = sec.querySelector<HTMLElement>(":scope > [data-f]")?.dataset.f ?? "";
        if (!/paper$|^Photo — /.test(first)) continue;
        gsap.fromTo(sec, { y: () => 80 * u() }, {
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: sec, start: "top bottom", end: "top 35%", scrub: SCRUB, invalidateOnRefresh: true },
        });
      }

      // ---------- Background photo parallax ----------
      root.querySelectorAll<HTMLElement>('[data-f^="Photo — "] > [data-f="Photo"]').forEach((ph) => {
        const sec = ph.closest("section, footer");
        if (!sec || hero?.contains(sec)) return;
        gsap.fromTo(ph, { y: () => -48 * u() }, {
          y: () => 48 * u(),
          ease: "none",
          scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: SCRUB, invalidateOnRefresh: true },
        });
      });
    }, root);
    cleanups.push(() => ctx.revert());

    // ---------- Route lines draw on scroll (SVGs inlined so their strokes can animate) ----------
    if (!reduce) {
      const routeEls = Array.from(root.querySelectorAll<Element>('[data-f^="Route — "] :is(img, svg), [data-f="Route"] :is(img, svg)'));
      const groups = new Map<Element, SVGPathElement[]>();
      const collect = (svg: Element) => {
        const sec = svg.closest("section") ?? root;
        groups.set(sec, [...(groups.get(sec) ?? []), ...Array.from(svg.querySelectorAll<SVGPathElement>("path"))]);
      };
      let alive = true;
      cleanups.push(() => { alive = false; });
      Promise.all(
        routeEls.map(async (img) => {
          let svg: Element;
          if (img instanceof HTMLImageElement) {
            svg = new DOMParser().parseFromString(await (await fetch(img.src)).text(), "image/svg+xml").documentElement;
            if (!alive || !img.isConnected || svg.tagName.toLowerCase() !== "svg") return;
          } else if (img.parentElement?.closest("svg")) return;
          else svg = img;
          if (svg === img) { collect(svg); return; }
          svg.setAttribute("class", (img as HTMLImageElement).className);
          svg.setAttribute("aria-hidden", "true");
          img.replaceWith(svg);
          collect(svg);
        }),
      ).then(() => {
        if (!alive) return;
        ctx.add(() => {
          for (const [sec, paths] of groups) {
            const isMap = (sec as HTMLElement).dataset.f?.includes("Route map");
            const line = isMap ? sec : sec.querySelector('[data-f="Route"]') ?? sec;
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: line,
                start: isMap ? "top 70%" : "top 40%",
                end: isMap ? "bottom 80%" : "bottom 70%",
                scrub: true,
              },
            });
            paths.forEach((p) => {
              const len = p.getTotalLength();
              gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
              tl.to(p, { strokeDashoffset: 0, duration: 1 }); // map legs draw one after another
            });
          }
          ScrollTrigger.refresh();
        });
      }).catch(() => {});
    }

    // ---------- Experiences carousel ----------
    const sec = root.querySelector<HTMLElement>('[data-f$="— Experiences"]');
    if (sec && experiences.length > 1) {
      const texts = Array.from(sec.querySelectorAll<HTMLParagraphElement>(":scope > p"));
      const thumbs = Array.from(sec.querySelectorAll<HTMLElement>(':scope > [data-f^="Thumb — "]'));
      const photos = Array.from(sec.querySelectorAll<HTMLElement>(':scope > [data-f^="Photo — "]'));
      // Wayanad frames: big photo first, then "01 / 05 · PLACE", title, line, thumbnails.
      // Kerala frames: dusk backdrop, small photo, title, place, line, "1 / 5".
      const wide = thumbs.length > 0;
      const photo = wide ? photos[0]?.querySelector('[data-f="Photo"] img, img') : photos[1]?.querySelector("img");
      const [counter, title, place, line] = wide
        ? [texts[1], texts[2], null, texts[3]]
        : [texts[4], texts[1], texts[2], texts[3]];
      const targets = [photo, counter, title, place, line].filter(Boolean) as HTMLElement[];
      targets.forEach((el) => el.setAttribute("data-tp-slide", ""));
      sec.setAttribute("aria-roledescription", "carousel");
      title?.setAttribute("aria-live", "polite");

      const n = experiences.length;
      let i = 0;
      let timer = 0;
      const show = (next: number) => {
        i = (next + n) % n;
        const e = experiences[i];
        targets.forEach((el) => el.classList.add("is-swapping"));
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (photo instanceof HTMLImageElement) { photo.src = e.img; photo.alt = e.title; }
          if (title) title.textContent = e.title.toUpperCase();
          if (place) place.textContent = e.place.toUpperCase();
          if (line) line.textContent = e.line;
          if (counter) counter.textContent = wide ? `${pad(i + 1)} / ${pad(n)} · ${e.place.toUpperCase()}` : `${i + 1} / ${n}`;
          thumbs.forEach((t, k) => t.style.setProperty("opacity", k === i ? "1" : "0.55"));
          targets.forEach((el) => el.classList.remove("is-swapping"));
        }, 180);
      };

      // Arrow circles: the first is "previous", the second "next". Arrow glyphs let clicks through.
      const circles = Array.from(sec.querySelectorAll<HTMLElement>(':scope > [data-f="Arrow circle"]'));
      sec.querySelectorAll<HTMLElement>(':scope > [data-f="Arrow"]').forEach((a) => (a.style.pointerEvents = "none"));
      const bind = (el: HTMLElement | undefined, dir: -1 | 1) => {
        if (!el) return;
        el.setAttribute(dir < 0 ? "data-tp-prev" : "data-tp-next", "");
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.setAttribute("aria-label", dir < 0 ? "Previous experience" : "Next experience");
        const go = () => show(i + dir);
        const key = (ev: KeyboardEvent) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } };
        el.addEventListener("click", go);
        el.addEventListener("keydown", key);
        cleanups.push(() => { el.removeEventListener("click", go); el.removeEventListener("keydown", key); });
      };
      bind(circles[0], -1);
      bind(circles[1], 1);
      thumbs.forEach((t, k) => {
        t.style.cursor = "pointer";
        t.style.transition = "opacity 0.3s ease";
        t.style.setProperty("opacity", k === 0 ? "1" : "0.55");
        t.setAttribute("role", "button");
        t.setAttribute("tabindex", "0");
        t.setAttribute("aria-label", experiences[k]?.title ?? `Experience ${k + 1}`);
        const go = () => show(k);
        t.addEventListener("click", go);
        cleanups.push(() => t.removeEventListener("click", go));
      });
      cleanups.push(() => window.clearTimeout(timer));
    }

    return () => cleanups.forEach((f) => f());
  }, [experiences]);

  return null;
}
