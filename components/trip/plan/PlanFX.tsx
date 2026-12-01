"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Masked text sits this far (in % of its own height) outside its mask: tall glyphs never peek. */
const OUT = 135;

/**
 * Motion for /plan-your-trip. One scroll timeline per scene, each pinned on its own 100vh stage,
 * all coordinated here:
 *
 *  01 arrival   photo rises out of black, the title rises letter by letter; scrolling pushes the camera
 *               in (1 → 1.4), the foreground hills outrun the sky and the title grows past the frame
 *  02 journey   mist hands over to the road; three landscapes dolly forward while BEYOND / THE /
 *               ORDINARY. rise behind the foreground hills; the split screen opens, Kochi takes over
 *  03 Kochi     08 / 09 / 10: each chapter wipes its photo up, the numerals rise from their masks,
 *               the copy staggers in and the route draws itself; chapter links jump straight there
 *  04 north     the Kochi photo collapses into the Kochi dot, Kerala draws itself, the line runs up the
 *               coast to Calicut, and the northern hills open out of the Calicut dot
 *  05 Calicut   vertical scroll drives a horizontal gallery with layered parallax (desktop)
 *  06 soul      photographs fly past the headline from different depths, then one opens to full screen
 *  07 begin     a small photograph opens to the whole screen; hovering a gateway changes the landscape
 *
 * The page is complete without any of this (see the flow layout in plan.scss). Staging only runs
 * without prefers-reduced-motion; phones get shorter, simpler timelines and native swiping.
 */
export default function PlanFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".pj");
    if (!root) return;
    const $ = <T extends Element = HTMLElement>(sel: string, el: ParentNode = root) => el.querySelector<T>(sel)!;
    const $$ = <T extends Element = HTMLElement>(sel: string, el: ParentNode = root) => Array.from(el.querySelectorAll<T>(sel));
    const cleanups: (() => void)[] = [];
    const listen = <K extends keyof WindowEventMap>(el: Window | Element | Document, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
      el.addEventListener(type, fn as EventListener, opts);
      cleanups.push(() => el.removeEventListener(type, fn as EventListener, opts));
    };

    ScrollTrigger.config({ ignoreMobileResize: true });

    // ---------- Always on: nav hides on the way down; footer wordmark fits the width ----------
    const nav = $(".pj-nav");
    let lastY = window.scrollY;
    listen(window, "scroll", () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 4) return;
      nav.dataset.away = String(y > lastY && y > 200);
      lastY = y;
    }, { passive: true });

    const word = $(".pj-foot__word");
    const fit = () => {
      word.style.fontSize = "";
      const ratio = word.clientWidth / word.scrollWidth;
      if (ratio < 1 || ratio > 1.02) word.style.fontSize = `${parseFloat(getComputedStyle(word).fontSize) * ratio * 0.995}px`;
    };
    document.fonts.ready.then(fit);
    listen(window, "resize", fit);

    // Where each [data-goto] / chapter link should land; filled in by the scenes below.
    const targets: Record<string, () => number> = {};
    let lenis: Lenis | null = null;
    const scrollToY = (y: number) => {
      if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };
    listen(root, "click", (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-goto], a[data-chapter]");
      if (!a) return;
      const key = a.dataset.chapter !== undefined ? `kochi-${a.dataset.chapter}` : a.dataset.goto!;
      const to = targets[key];
      if (!to) return; // flow layout: let the browser follow the anchor
      e.preventDefault();
      scrollToY(to());
    });

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desk: "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { motion, desk } = ctx.conditions as { motion: boolean; desk: boolean };
        if (!motion) return;
        root.classList.add("is-staged");
        root.classList.toggle("is-desk", desk);
        const vh = () => window.innerHeight;
        const vw = () => window.innerWidth;
        const scrub = desk ? 0.5 : 0.3;
        const local: (() => void)[] = [];

        // ---------- Smooth scroll (desktop pointers only; touch keeps native momentum) ----------
        if (desk) {
          lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
          lenis.on("scroll", ScrollTrigger.update);
          const raf = (t: number) => lenis?.raf(t * 1000);
          gsap.ticker.add(raf);
          gsap.ticker.lagSmoothing(0);
          local.push(() => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; });
        }

        /** Scroll position for a label (or 0–1 progress) of a pinned timeline. */
        const posOf = (tl: gsap.core.Timeline, at: string | number) => {
          const st = tl.scrollTrigger!;
          const t = typeof at === "number" ? at * tl.duration() : tl.labels[at];
          return st.start + (t / tl.duration()) * (st.end - st.start);
        };
        const pinned = (section: HTMLElement, lengthVh: number) => ({
          trigger: section,
          pin: $(".pj-stage", section),
          start: "top top",
          end: () => `+=${vh() * lengthVh}`,
          scrub,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        // ---------- Progress: scene number, name, hairline ----------
        const pNo = $(".pj-progress__no"), pName = $(".pj-progress__name"), pBar = $(".pj-progress__bar i");
        const setBar = gsap.quickSetter(pBar, "scaleX");
        ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => setBar(s.progress) });

        /* ================= 01 + 02 ================= */
        const open = $(".pj-open");
        {
          const far = $(".pj-open__far", open), fore = $(".pj-open__fore", open);
          const h1 = $(".pj-open__h1", open);
          const frames = $$(".pj-travel__f", open), fores = $$(".pj-travel__ff", open);
          const words = $$(".pj-beyond__w > span", open);
          const two = $$(".pj-two .pj-line > span", open);
          const kochi = $(".pj-split__kochi", open), calicut = $(".pj-split__calicut", open);
          const half = desk
            ? { kIn: "inset(100% 50% 0% 0%)", kHalf: "inset(0% 50% 0% 0%)", cIn: "inset(0% 0% 100% 50%)", cHalf: "inset(0% 0% 0% 50%)", cOut: "inset(0% 0% 0% 100%)" }
            : { kIn: "inset(0% 0% 100% 0%)", kHalf: "inset(0% 0% 50% 0%)", cIn: "inset(100% 0% 0% 0%)", cHalf: "inset(50% 0% 0% 0%)", cOut: "inset(100% 0% 0% 0%)" };

          // Opening reveal, played once on load: the photo rises out of darkness, then the title.
          const intro = gsap.timeline({ delay: 0.15 });
          intro
            .fromTo($$(".pj-open__far img, .pj-open__fore img", open), { opacity: 0, scale: 1.18 }, { opacity: 1, scale: 1, duration: 2.6, ease: "power2.out" })
            .fromTo($$(".pj-c > span", h1), { yPercent: OUT }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.055 }, 0.7)
            .fromTo($$(".pj-kicker .pj-line > span, .pj-open__support .pj-line > span", open), { yPercent: OUT }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.25 }, 1.2)
            .fromTo($(".pj-cue", open), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 2);

          gsap.set(frames, { autoAlpha: 0 });
          gsap.set(fores, { autoAlpha: 0 });
          gsap.set([...words, ...two], { yPercent: OUT });
          gsap.set($$(".pj-split__label", open), { autoAlpha: 0, y: 40 });

          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(open, desk ? 6.2 : 4.6) });
          tl
            // 01: the camera pushes into the landscape; the foreground hills move faster than the sky
            .to(far, { scale: 1.4, yPercent: 4, duration: 2.2 }, 0)
            .to(fore, { scale: 1.62, yPercent: -6, duration: 2.2 }, 0)
            .to(h1, { scale: desk ? 3.4 : 2.6, yPercent: -8, transformOrigin: "50% 58%", duration: 2.2, ease: "power1.in" }, 0)
            .to(h1, { autoAlpha: 0, duration: 0.5 }, 1.5)
            .to($$(".pj-kicker, .pj-open__support", open), { autoAlpha: 0, y: -50, duration: 0.6 }, 0)
            .to($(".pj-cue", open), { autoAlpha: 0, duration: 0.2 }, 0)
            // mist swallows the frame and hands over to the road
            .to($(".pj-mist", open), { autoAlpha: 1, duration: 0.7, ease: "power1.in" }, 1.5)
            .set([far, fore], { autoAlpha: 0 }, 2.25)
            .set([frames[0], fores[0]], { autoAlpha: 1 }, 2.2)
            .to($(".pj-mist", open), { autoAlpha: 0, duration: 0.8, ease: "power1.out" }, 2.3)
            .addLabel("journey", 2.4)
            // 02: three landscapes, each a slow dolly forward; the foreground runs ahead of it
            .fromTo(frames[0], { scale: 1.12 }, { scale: 1.42, duration: 2.6 }, 2.2)
            .fromTo(fores[0], { scale: 1.12 }, { scale: 1.6, yPercent: -4, duration: 2.6 }, 2.2)
            .fromTo([frames[1], fores[1]], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 3.6)
            .fromTo(frames[1], { scale: 1.08 }, { scale: 1.32, duration: 2.4 }, 3.6)
            .fromTo(fores[1], { scale: 1.08 }, { scale: 1.48, yPercent: -4, duration: 2.4 }, 3.6)
            .fromTo([frames[2], fores[2]], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 4.8)
            .fromTo(frames[2], { scale: 1.06 }, { scale: 1.26, duration: 2.6 }, 4.8)
            .fromTo(fores[2], { scale: 1.06 }, { scale: 1.44, yPercent: -5, duration: 2.6 }, 4.8)
            // BEYOND / THE / ORDINARY. — one word per landscape, set behind the foreground hills
            .to(words[0], { yPercent: 0, duration: 0.6, ease: "power3.out" }, 2.9)
            .to(words[1], { yPercent: 0, duration: 0.6, ease: "power3.out" }, 3.9)
            .to(words[2], { yPercent: 0, duration: 0.6, ease: "power3.out" }, 5.0)
            .fromTo($(".pj-beyond", open), { x: () => vw() * 0.03 }, { x: () => -vw() * 0.04, duration: 4.2 }, 2.9)
            .to(words, { yPercent: -OUT, duration: 0.5, stagger: 0.08, ease: "power2.in" }, 6.4)
            .to([$(".pj-travel", open), $(".pj-travel__fore", open)], { autoAlpha: 0.32, duration: 0.6 }, 6.4)
            // Two starting points. Six extraordinary journeys.
            .to(two, { yPercent: 0, duration: 0.6, stagger: 0.3, ease: "power3.out" }, 6.9)
            .to(two, { yPercent: -OUT, duration: 0.5, stagger: 0.1, ease: "power2.in" }, 8.1)
            // the split screen: Kochi rises from below, Calicut falls from above
            .addLabel("split", 8.3)
            .fromTo(kochi, { clipPath: half.kIn }, { clipPath: half.kHalf, duration: 0.9, ease: "power3.inOut" }, 8.3)
            .fromTo(calicut, { clipPath: half.cIn }, { clipPath: half.cHalf, duration: 0.9, ease: "power3.inOut" }, 8.4)
            .fromTo($$(".pj-split__half img", open), { scale: 1.25 }, { scale: 1, duration: 1.4, ease: "power2.out" }, 8.3)
            .to($$(".pj-split__label", open), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, 8.9)
            .addLabel("gateways", 9.4)
            // Kochi takes the whole frame; Calicut is pushed out of it
            .to($$(".pj-split__label", open), { autoAlpha: 0, y: -30, duration: 0.35 }, 9.9)
            .to(kochi, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut" }, 10)
            .to(calicut, { clipPath: half.cOut, duration: 1.1, ease: "power3.inOut" }, 10)
            .to($(".pj-split__calicut img", open), { xPercent: desk ? 12 : 0, yPercent: desk ? 0 : 12, duration: 1.1, ease: "power3.inOut" }, 10)
            .to({}, { duration: 0.15 });

          const st = tl.scrollTrigger!;
          ScrollTrigger.create({
            trigger: open, start: "top 55%", end: () => st.end + vh() * 0.45,
            onUpdate: () => {
              const second = st.progress > 2.4 / tl.duration();
              pNo.textContent = second ? "02" : "01";
              pName.textContent = second ? "Follow the journey" : "The arrival";
            },
          });
          local.push(() => intro.kill());
        }

        /* ================= 03 Kochi ================= */
        const kochi = $(".pj-kochi");
        {
          const chapters = $$(".pj-ch", kochi);
          const links = $$("a[data-chapter]", kochi);
          const intro = $(".pj-kochi__intro", kochi);
          gsap.set($$(".pj-c > span, .pj-line > span", intro), { yPercent: OUT });
          gsap.set($$(".pj-digit > span", kochi), { yPercent: OUT });
          gsap.set($$(".pj-st, .pj-jc__stops li", kochi), { autoAlpha: 0, y: 36 });
          gsap.set($$(".pj-ch__bg", kochi), { clipPath: "inset(100% 0% 0% 0%)" });
          $$(".pj-route__line", kochi).forEach((p) => gsap.set(p, { strokeDasharray: "1 1", strokeDashoffset: 1 }));
          gsap.set($$(".pj-route__stop", kochi), { autoAlpha: 0 });

          const STEP = 2.6, FIRST = 1.7;
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(kochi, desk ? 6.4 : 5) });
          tl
            .to($(".pj-kochi__bg--intro img", kochi), { scale: 1.14, duration: 2.2 }, 0)
            .to($(".pj-kochi__shade", kochi), { opacity: 0.35, duration: 0.5 }, 0)
            .fromTo($(".pj-chapters", kochi), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, FIRST - 0.2)
            .to($$(".pj-gate__no .pj-line > span", intro), { yPercent: 0, duration: 0.5, ease: "power3.out" }, 0)
            .to($$(".pj-gate__h .pj-c > span", intro), { yPercent: 0, duration: 0.7, stagger: 0.04, ease: "power3.out" }, 0.1)
            .to($$(".pj-gate__sub .pj-line > span", intro), { yPercent: 0, duration: 0.5, ease: "power3.out" }, 0.6)
            .to(intro, { autoAlpha: 0, y: () => -vh() * 0.12, duration: 0.5, ease: "power2.in" }, 1.4);

          chapters.forEach((ch, i) => {
            const b = FIRST + i * STEP;
            const bg = $(".pj-ch__bg", ch), img = $(".pj-ch__bg img", ch);
            const digits = $$(".pj-digit > span", ch);
            const items = $$(".pj-st, .pj-jc__stops li", ch);
            tl
              .set(ch, { visibility: "visible" }, b - 0.01)
              .to(bg, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" }, b)
              .fromTo(img, { scale: 1.3 }, { scale: 1.02, duration: 1.6, ease: "power2.out" }, b)
              .to(img, { scale: 1.08, duration: STEP - 1.6 }, b + 1.6)
              .to(digits, { yPercent: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" }, b + 0.45)
              .fromTo($(".pj-ch__num", ch), { y: () => vh() * 0.06 }, { y: () => -vh() * 0.03, duration: STEP }, b)
              .to(items, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.045, ease: "power2.out" }, b + 0.6)
              .to($(".pj-route__line", ch), { strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut" }, b + 1.0)
              .to($$(".pj-route__stop", ch), { autoAlpha: 1, duration: 0.2, stagger: 0.12 }, b + 1.0)
              .addLabel(`ch${i}`, b + 1.35);
            if (i < chapters.length - 1) {
              tl
                .to(digits, { yPercent: -OUT, duration: 0.5, stagger: 0.06, ease: "power2.in" }, b + STEP - 0.45)
                .to(items, { autoAlpha: 0, y: -24, duration: 0.35, stagger: 0.015, ease: "power2.in" }, b + STEP - 0.45);
            }
          });
          tl.to({}, { duration: 0.6 });

          // Chapter links: highlight the current one; jump straight to any chapter.
          const setActive = (n: number) => links.forEach((a, k) => a.classList.toggle("is-active", k === n));
          setActive(-1);
          tl.eventCallback("onUpdate", () => {
            const t = tl.time();
            setActive(t < FIRST ? -1 : Math.min(chapters.length - 1, Math.floor((t - FIRST) / STEP)));
          });
          targets.kochi = () => tl.scrollTrigger!.start;
          chapters.forEach((ch, i) => {
            targets[`kochi-${i}`] = () => posOf(tl, `ch${i}`);
            // Keyboard: tabbing into a chapter that is not on screen brings it on screen.
            listen(ch, "focusin", () => {
              const y = posOf(tl, `ch${i}`);
              if (Math.abs(window.scrollY - y) > vh() * 0.4) (lenis ? lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y));
            });
          });
        }

        /* ================= 04 The turn north ================= */
        const north = $(".pj-north");
        {
          const map = $(".pj-map", north);
          const svg = $<SVGSVGElement>("svg", map);
          const route = $<SVGPathElement>(".pj-map__route", map);
          const car = $<SVGCircleElement>(".pj-map__car", map);
          const deg = $(".pj-north__deg", north);
          // Screen positions of Kochi and Calicut, from layout boxes (unaffected by the map's scale).
          const at = (cls: string) => {
            const dot = $(cls, map);
            return { x: map.offsetLeft + dot.offsetLeft, y: map.offsetTop + dot.offsetTop };
          };
          const far = () => Math.hypot(vw(), vh());
          const viewH = svg.viewBox.baseVal.height;
          const LEN = route.getTotalLength();

          gsap.set($$(".pj-map__edge, .pj-map__route", map), { strokeDasharray: "1 1", strokeDashoffset: 1 });
          gsap.set($$(".pj-map__land", map), { autoAlpha: 0 });
          gsap.set($$(".pj-map__pin", map), { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%", transformBox: "fill-box" });
          gsap.set($$(".pj-c > span", north), { yPercent: OUT });
          gsap.set($(".pj-north__lat", north), { autoAlpha: 0, y: 20 });

          const drive = { p: 0 };
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(north, desk ? 4.6 : 3.6) });
          tl
            // the Kochi landscape collapses into the Kochi dot
            .fromTo($(".pj-north__from", north),
              { clipPath: () => { const k = at(".pj-map__at--kochi"); return `circle(${far()}px at ${k.x}px ${k.y}px)`; } },
              { clipPath: () => { const k = at(".pj-map__at--kochi"); return `circle(0px at ${k.x}px ${k.y}px)`; }, duration: 1.3, ease: "power3.inOut" }, 0)
            .fromTo($(".pj-north__from img", north), { scale: 1.08 }, { scale: 1.3, duration: 1.3 }, 0)
            .to($(".pj-map__edge", map), { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut" }, 0.3)
            .to($(".pj-map__land", map), { autoAlpha: 1, duration: 0.8 }, 0.9)
            .to($(".pj-map__pin--kochi", map), { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 1.1)
            .to($$(".pj-north__h .pj-c > span", north), { yPercent: 0, duration: 0.6, stagger: 0.035, ease: "power3.out" }, 1.2)
            .to($(".pj-north__lat", north), { autoAlpha: 1, y: 0, duration: 0.4 }, 1.6)
            // the line runs up the coast; the latitude counts north with it
            .set(car, { opacity: 1 }, 1.8)
            .to($(".pj-map__route", map), { strokeDashoffset: 0, duration: 1.5, ease: "power1.inOut" }, 1.8)
            .to(drive, {
              p: 1, duration: 1.5, ease: "power1.inOut",
              onUpdate: () => {
                const pt = route.getPointAtLength(drive.p * LEN);
                car.setAttribute("cx", pt.x.toFixed(1));
                car.setAttribute("cy", pt.y.toFixed(1));
                deg.textContent = (12.79 - (pt.y / viewH) * 4.5).toFixed(2);
              },
            }, 1.8)
            .to($(".pj-map__pin--calicut", map), { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 3.2)
            .addLabel("calicut", 3.4)
            // the camera falls into Calicut and the northern hills open out of it
            .to(map, {
              scale: 2.6, duration: 1.3, ease: "power2.in",
              transformOrigin: () => { const c = at(".pj-map__at--calicut"); return `${c.x - map.offsetLeft}px ${c.y - map.offsetTop}px`; },
            }, 3.5)
            .to($(".pj-north__copy", north), { autoAlpha: 0, x: () => -vw() * 0.05, duration: 0.6, ease: "power2.in" }, 3.5)
            .fromTo($(".pj-north__to", north),
              { clipPath: () => { const c = at(".pj-map__at--calicut"); return `circle(0px at ${c.x}px ${c.y}px)`; } },
              { clipPath: () => { const c = at(".pj-map__at--calicut"); return `circle(${far()}px at ${c.x}px ${c.y}px)`; }, duration: 1.2, ease: "power2.inOut" }, 3.8)
            .fromTo($(".pj-north__to img", north), { scale: 1.35 }, { scale: 1, duration: 1.4, ease: "power2.out" }, 3.9)
            .to({}, { duration: 0.2 });
        }

        /* ================= 05 Calicut ================= */
        const calicut = $(".pj-calicut");
        const panels = $$(".pj-panel", calicut);
        const cIntro = $(".pj-calicut__intro", calicut);
        if (desk) {
          const track = $(".pj-track", calicut);
          gsap.set($$(".pj-c > span, .pj-line > span", cIntro), { yPercent: OUT });
          gsap.set($$(".pj-st, .pj-jc__stops li", calicut), { autoAlpha: 0, y: 30 });
          $$(".pj-route__line", calicut).forEach((p) => gsap.set(p, { strokeDasharray: "1 1", strokeDashoffset: 1 }));
          gsap.set($$(".pj-route__stop", calicut), { autoAlpha: 0 });

          const n = panels.length - 1; // journeys after the intro panel
          const H0 = 1.1; // intro hold before the track moves
          const MOVE = 1, HOLD = 0.5; // each journey slides in, then rests on screen
          // Panel i (1..n) is centred at arrive(i) and rests there until arrive(i) + HOLD.
          const arrive = (i: number) => H0 + i * MOVE + (i - 1) * HOLD;
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(calicut, 1 + n * 1.5) });
          tl
            .to($$(".pj-gate__no .pj-line > span", cIntro), { yPercent: 0, duration: 0.4, ease: "power3.out" }, 0)
            .to($$(".pj-gate__h .pj-c > span", cIntro), { yPercent: 0, duration: 0.6, stagger: 0.035, ease: "power3.out" }, 0.1)
            .to($$(".pj-gate__sub .pj-line > span", cIntro), { yPercent: 0, duration: 0.4, ease: "power3.out" }, 0.5);
          for (let k = 1; k <= n; k++) {
            tl.to(track, { x: () => -vw() * k, duration: MOVE, ease: "power1.inOut" }, arrive(k) - MOVE);
          }
          tl.addLabel("end", arrive(n) + HOLD + 0.6);

          panels.forEach((p, i) => {
            const img = $(".pj-panel__media img", p);
            if (i === 0) {
              tl.to(img, { xPercent: 9, duration: MOVE }, H0)
                .to(cIntro, { x: () => -vw() * 0.25, autoAlpha: 0, duration: 0.8 }, H0);
              return;
            }
            // Layers cross the screen at different speeds: photo slowest, copy, then the numeral.
            const from = arrive(i) - MOVE, life = MOVE * 2 + HOLD;
            tl
              .fromTo(img, { xPercent: -9 }, { xPercent: 9, duration: life }, from)
              .fromTo($(".pj-panel__num", p), { x: () => vw() * 0.4 }, { x: () => -vw() * 0.3, duration: life }, from)
              .fromTo($(".pj-jc", p), { x: () => vw() * 0.06 }, { x: () => -vw() * 0.03, duration: life }, from)
              .to($$(".pj-st, .pj-jc__stops li", p), { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.03, ease: "power2.out" }, from + 0.55)
              .to($(".pj-route__line", p), { strokeDashoffset: 0, duration: 0.6 }, from + 0.8)
              .to($$(".pj-route__stop", p), { autoAlpha: 1, duration: 0.15, stagger: 0.08 }, from + 0.8)
              .addLabel(`c${i}`, arrive(i) + HOLD / 2);
          });
          // The last photograph closes down into a frame: the editorial scene follows.
          const last = panels[panels.length - 1];
          tl
            .to($(".pj-panel__media", last), { clipPath: "inset(16% 30% 16% 30%)", duration: 0.7, ease: "power2.inOut" }, "end+=0.1")
            .to($$(".pj-jc, .pj-panel__num, .pj-panel__scrim, .pj-panel__count", last), { autoAlpha: 0, duration: 0.4 }, "end+=0.1")
            .to({}, { duration: 0.1 });

          targets.calicut = () => tl.scrollTrigger!.start;
          panels.forEach((p, i) => {
            if (i === 0) return;
            listen(p, "focusin", () => {
              const y = posOf(tl, `c${i}`);
              if (Math.abs(window.scrollY - y) > vh() * 0.3) lenis ? lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y);
            });
          });
        } else {
          // Phones: native horizontal swipe; the copy rises in as each panel arrives.
          panels.forEach((p) => {
            const items = $$(".pj-st, .pj-jc__stops li, .pj-gate .pj-line > span, .pj-gate .pj-c > span", p);
            gsap.from(items, { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.04, ease: "power2.out", scrollTrigger: { trigger: calicut, start: "top 70%" } });
          });
        }

        /* ================= 06 The soul of Kerala ================= */
        const soul = $(".pj-soul");
        {
          const tiles = $$(".pj-tile", soul);
          const chars = $$(".pj-soul__h .pj-c > span", soul);
          if (desk) {
            gsap.set(chars, { yPercent: OUT });
            const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(soul, 4) });
            tl.to(chars, { yPercent: 0, duration: 0.7, stagger: 0.03, ease: "power3.out" }, 0);
            tiles.forEach((t, i) => {
              const front = getComputedStyle(t).zIndex === "3";
              const life = front ? 2.2 : 3.4; // nearer photographs pass faster
              tl.fromTo(t,
                { y: () => vh() * 1.05, scale: front ? 1.04 : 0.82 },
                { y: () => -t.offsetHeight - vh() * 0.1, scale: front ? 1.12 : 0.9, duration: life }, 0.3 + i * 0.5);
              tl.fromTo($("img", t), { scale: 1.25 }, { scale: 1, duration: life }, 0.3 + i * 0.5);
            });
            tl
              // one photograph opens into the whole frame, the headline over it
              .fromTo($(".pj-soul__full", soul), { clipPath: "inset(36% 38% 36% 38%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut" }, 4.6)
              .fromTo($(".pj-soul__full img", soul), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: "power2.out" }, 4.6)
              .to($(".pj-soul__note", soul), { autoAlpha: 0, duration: 0.3 }, 4.6)
              .to($(".pj-soul__veil", soul), { opacity: 1, duration: 0.7 }, 6)
              .to(chars, { yPercent: -OUT, duration: 0.5, stagger: 0.02, ease: "power2.in" }, 6.1)
              .to({}, { duration: 0.2 });
          } else {
            gsap.from(chars, { yPercent: OUT, duration: 1, stagger: 0.03, ease: "expo.out", scrollTrigger: { trigger: soul, start: "top 70%" } });
            tiles.forEach((t, i) => {
              gsap.fromTo($("img", t), { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
              gsap.fromTo(t, { y: 30 + (i % 2) * 40 }, { y: -30, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
            });
          }
        }

        /* ================= 07 Begin ================= */
        const fin = $(".pj-final");
        {
          const lines = $$(".pj-final__h .pj-line > span", fin);
          const choices = $$(".pj-choice", fin);
          gsap.set(lines, { yPercent: OUT });
          gsap.set(choices, { autoAlpha: 0, y: 40 });
          if (desk) {
            const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: pinned(fin, 2.4) });
            tl
              .fromTo($(".pj-final__media", fin), { clipPath: "inset(32% 37% 32% 37%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, 0)
              .fromTo($$(".pj-final__bg img", fin), { scale: 1.45 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0)
              .to(lines, { yPercent: 0, duration: 0.6, stagger: 0.22, ease: "power3.out" }, 0.95)
              .to(choices, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.15, ease: "power2.out" }, 1.5)
              .to({}, { duration: 0.6 });
            targets.choose = () => tl.scrollTrigger!.end;
          } else {
            gsap.fromTo($(".pj-final__media", fin), { clipPath: "inset(18% 14% 18% 14%)" }, {
              clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: fin, start: "top bottom", end: "top top", scrub: true },
            });
            gsap.timeline({ scrollTrigger: { trigger: $(".pj-final__h", fin), start: "top 85%" } })
              .to(lines, { yPercent: 0, duration: 1, stagger: 0.15, ease: "expo.out" })
              .to(choices, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.15, ease: "power2.out" }, 0.4);
          }
        }

        // Scene labels, created after the pins so their positions include the pin spacing.
        $$("[data-scene]").forEach((sec) => {
          if (sec === open) return; // the opening stage names itself (01 then 02)
          ScrollTrigger.create({
            trigger: sec, start: "top 55%", end: "bottom 55%",
            onToggle: (s) => { if (s.isActive) { pNo.textContent = sec.dataset.scene!; pName.textContent = sec.dataset.name!; } },
          });
        });

        // The progress line steps aside for the footer.
        const progress = $(".pj-progress");
        ScrollTrigger.create({ trigger: ".pj-foot", start: "top 92%", onToggle: (s) => progress.classList.toggle("is-off", s.isActive) });

        // Gateway links in scene 02 and 07 land on the start of their scene.
        if (!targets.choose) targets.choose = () => fin.getBoundingClientRect().top + window.scrollY;
        if (!targets.calicut) targets.calicut = () => calicut.getBoundingClientRect().top + window.scrollY;

        // ---------- Desktop pointer: cursor, magnetic links ----------
        if (desk) {
          const cursor = $(".pj-cursor"), label = $(".pj-cursor__label");
          const cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
          const cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
          const move = (e: PointerEvent) => { cx(e.clientX); cy(e.clientY); cursor.classList.remove("is-hidden"); };
          const over = (e: PointerEvent) => {
            const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
            cursor.classList.toggle("is-label", !!t);
            if (t) label.textContent = t.dataset.cursor!;
          };
          const leave = () => cursor.classList.add("is-hidden");
          window.addEventListener("pointermove", move, { passive: true });
          root.addEventListener("pointerover", over);
          document.documentElement.addEventListener("pointerleave", leave);
          local.push(() => {
            window.removeEventListener("pointermove", move);
            root.removeEventListener("pointerover", over);
            document.documentElement.removeEventListener("pointerleave", leave);
            cursor.classList.remove("is-label");
          });

          $$("[data-magnetic]").forEach((el) => {
            const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
            const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
            const onMove = (e: PointerEvent) => {
              const r = el.getBoundingClientRect();
              mx((e.clientX - (r.left + r.width / 2)) * 0.3);
              my((e.clientY - (r.top + r.height / 2)) * 0.45);
            };
            const onLeave = () => { mx(0); my(0); };
            el.addEventListener("pointermove", onMove);
            el.addEventListener("pointerleave", onLeave);
            local.push(() => { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); gsap.set(el, { x: 0, y: 0 }); });
          });
        }

        // Fonts change line boxes; measure again once they are in.
        document.fonts.ready.then(() => ScrollTrigger.refresh());

        return () => {
          local.forEach((f) => f());
          Object.keys(targets).forEach((k) => delete targets[k]);
          root.classList.remove("is-staged", "is-desk");
        };
      },
    );

    // ---------- Scene 07: hovering or focusing a gateway changes the landscape (any layout) ----------
    const bgs = $$("[data-bg]");
    const show = (key: string) => bgs.forEach((b) => b.classList.toggle("is-on", b.dataset.bg === key));
    $$(".pj-choice").forEach((c) => {
      const key = c.dataset.bgKey!;
      listen(c, "pointerenter", () => show(key));
      listen(c, "pointerleave", () => show("base"));
      listen(c, "focusin", () => show(key));
      listen(c, "focusout", () => show("base"));
    });

    return () => {
      mm.revert();
      cleanups.forEach((f) => f());
    };
  }, []);

  return null;
}
