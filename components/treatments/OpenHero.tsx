"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Specialty } from "@/lib/specialties";
import { CONTACT } from "@/lib/specialties";
import { lp, type Lang } from "@/lib/lang";

// The specialties the showcase turns through, by index in specialties.json: the renders that read best alone.
const SHOW = [4, 5, 1, 13, 10, 6, 14, 9];
const TURN_MS = 3200;

type Copy = { title: string; intro: string; kicker: string; explore: string; consult: string; consultSubject: string; choose: string; photoAlt: string };

/**
 * T01 — the opening, built like the About hero: a full-screen photograph of two specialists reading scans,
 * graded dark on the reading side, the headline set large over it, and a small glass card that turns through
 * the specialties. The section is taller than the screen and its inside stays put (CSS sticky) while the
 * photo pushes in, the words leave, and the bottom of the photo melts into the ivory of the grid below.
 */
export function OpenHero({ items, lang, copy }: { items: Specialty[]; lang: Lang; copy: Copy }) {
  const root = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const shown = items[SHOW[cur]];

  // Turn to the next specialty while the opening is on screen, unless the visitor is pointing at it or
  // has asked for less motion.
  useEffect(() => {
    const el = root.current;
    if (!el || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setCur((c) => (c + 1) % SHOW.length), TURN_MS);
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearInterval(timer);
    };
  }, [paused]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    const q = (s: string) => el.querySelector(s);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(q("[data-ov-img]"), { scale: 1.16, duration: 2.6, ease: "expo.out" });
      gsap.from(q("[data-ov-shade]"), { opacity: 0.4, duration: 1.6, ease: "power2.out" });
      gsap.from(el.querySelectorAll("[data-ov-in]"), { y: 26, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 0.3 });
      gsap.from(q("[data-ov-card]"), { y: 30, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.8 });
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1 } })
        .fromTo(q("[data-ov-img]"), { scale: 1 }, { scale: 1.1, duration: 1 }, 0)
        .to(q("[data-ov-copy]"), { y: -70, opacity: 0, duration: 0.32, ease: "power1.in" }, 0)
        .to(q("[data-ov-card]"), { y: -40, opacity: 0, duration: 0.3, ease: "power1.in" }, 0.06)
        .fromTo(q("[data-ov-fade]"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut" }, 0.5);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="ov-hero" aria-labelledby="ov-h">
      <div className="ov-hero__pin">
        <div className="ov-hero__frame">
          <div className="ov-hero__photo" data-ov-img>
            <img src="/treatments/hero-scans.webp" alt={copy.photoAlt} fetchPriority="high" />
          </div>
          <div className="ov-hero__shade" data-ov-shade aria-hidden="true" />
          <div className="ov-hero__fade" data-ov-fade aria-hidden="true" />
        </div>

        <div className="ov-hero__copy" data-ov-copy>
          <p className="ov-hero__k" data-ov-in>{copy.kicker}</p>
          <h1 id="ov-h" data-ov-in>{copy.title}</h1>
          <p className="ov-hero__p" data-ov-in>{copy.intro}</p>
          <div className="ov-hero__cta" data-ov-in>
            <a className="ov-hero__btn" href={`mailto:${CONTACT.email}?subject=${copy.consultSubject}`}>{copy.consult}</a>
            <a className="ov-hero__more" href="#grid-h">
              {copy.choose}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        {/* The specialties, one at a time, on a glass card over the photo. */}
        <div className="ov-hero__card" data-ov-card onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          <div className="ov-hero__lens">
            {SHOW.map((i, k) => (
              <img key={i} className={`ov-hero__obj${k === cur ? " is-on" : ""}`} src={items[i].cardImg} alt="" />
            ))}
          </div>
          <a key={shown.slug} className="ov-hero__label" href={lp(lang, `/treatments/${shown.slug}`)}>
            <span className="ov-hero__n">{shown.n}</span>
            <span className="ov-hero__name">{shown.cardTitle}</span>
            <span className="ov-hero__go">
              {copy.explore} <span aria-hidden="true">↗</span>
            </span>
          </a>
          <div className="ov-hero__dots">
            {SHOW.map((i, k) => (
              <button key={i} type="button" className={k === cur ? "is-on" : undefined} aria-label={items[i].cardTitle} aria-pressed={k === cur} onClick={() => setCur(k)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
