"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACT } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import type { Lang } from "@/lib/lang";

// Stock photos from the About page (see components/about/photo-credits.md), one per step. Decorative: the
// step's own heading says what it is, and none of them is presented as Afiya's team or patients.
const STEP_PHOTOS = ["call", "listen", "consult"];

/**
 * The end of the treatments page, told on scroll. On wide screens the steps hold on the screen: the line beside
 * them fills, each step comes up to full strength in turn, and its photograph wipes in over the last one. Then
 * the last dark screen opens out from a rounded card to the full width while its headline lights word by word.
 * On phones and with reduced motion everything simply stacks, each step with its own photograph.
 */
export function Closing({ lang = "en" }: { lang?: Lang }) {
  const t = getT(lang);
  const rows = t.bandRows.map(([k, v]) => [k, v || CONTACT.email]);
  const mail = `mailto:${CONTACT.email}?subject=${t.consultSubject}`;
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const words = t.bandH.join(" ").split(" ");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add({ move: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" }, (c) => {
      const { move, wide } = c.conditions as { move: boolean; wide: boolean };
      if (!move) return;
      const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(el.querySelectorAll(s));
      const steps = el.querySelector<HTMLElement>(".tc-steps");

      if (wide && steps) {
        // The steps: the screen holds while the line fills and the photographs wipe in, one per step.
        steps.classList.add("is-live");
        const shots = q("[data-tc-shot]");
        const n = shots.length;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: steps, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true,
            onUpdate: (self) => setStep(Math.min(n - 1, Math.floor(self.progress * n * 0.999 + 0.15))),
          },
        });
        tl.fromTo("[data-tc-fill]", { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
        shots.forEach((shot, i) => {
          const img = shot.querySelector("img");
          if (i > 0) {
            const at = (i / n) - 0.06;
            tl.fromTo(shot, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.16, ease: "power2.inOut" }, at)
              .fromTo(img, { scale: 1.22, yPercent: 6 }, { scale: 1.04, yPercent: 0, duration: 0.3, ease: "power2.out" }, at);
          }
          // Each photograph drifts the whole time it is showing, so the picture is never still.
          tl.fromTo(img, { y: 0 }, { y: -30, duration: 1 / n }, i / n);
        });
        ScrollTrigger.refresh();
      } else {
        q("[data-tc-drift]").forEach((img) => {
          gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }

      // The last screen: a rounded card that opens out to the full width as it arrives, its photograph settling in.
      const ask = el.querySelector<HTMLElement>(".tc-ask");
      if (ask) {
        const side = wide ? 5 : 3;
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ask, start: "top bottom", end: "top 20%", scrub: 0.6 } })
          .fromTo(ask, { clipPath: `inset(0% ${side}% 0% ${side}% round 44px)` }, { clipPath: "inset(0% 0% 0% 0% round 44px 44px 0px 0px)" }, 0)
          .fromTo("[data-tc-window] img", { scale: 1.3 }, { scale: 1.06 }, 0)
          .fromTo("[data-tc-window]", { y: 80 }, { y: 0 }, 0);
        // The headline lights word by word as it passes.
        gsap.fromTo(q(".tc-w"), { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: "#band-h", start: "top 85%", end: "bottom 45%", scrub: true } });
      }
      return () => steps?.classList.remove("is-live");
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="tc-flow">
      <section className="tc-steps" aria-labelledby="unsure-h">
        <div className="tc-steps__pin">
          <div className="tc-steps__copy">
            <h2 id="unsure-h" data-t-up>{t.unsureH}</h2>
            <a className="tc-pill" href={mail} data-t-up>{t.consult}</a>
            <ol>
              <li className="tc-steps__track" aria-hidden="true"><i data-tc-fill /></li>
              {t.steps.map(([h, p], i) => (
                <li key={h} className={`tc-step${i === step ? " is-on" : ""}`}>
                  <div className="tc-step__photo">
                    <img src={`/about/story/${STEP_PHOTOS[i]}.webp`} alt="" loading="lazy" data-tc-drift />
                  </div>
                  <span className="tc-step__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{h}</h3>
                    <p>{p}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {/* Wide screens: one frame, each step's photograph wiping in over the last. */}
          <div className="tc-steps__stage" aria-hidden="true">
            {STEP_PHOTOS.map((name, i) => (
              <div key={name} className="tc-steps__shot" data-tc-shot style={{ zIndex: i }}>
                <img src={`/about/story/${name}.webp`} alt="" loading="lazy" />
              </div>
            ))}
            <span className="tc-steps__count">
              {String(step + 1).padStart(2, "0")} <i>/ {String(STEP_PHOTOS.length).padStart(2, "0")}</i>
            </span>
          </div>
        </div>
      </section>
      <section className="tc-ask" aria-labelledby="band-h">
        <div className="tc-ask__copy">
          <h2 id="band-h">
            {words.map((w, i) => (
              <span key={i} className="tc-w">{w}{i < words.length - 1 ? " " : ""}</span>
            ))}
          </h2>
          <p data-t-up>{t.bandP}</p>
          <div className="tc-ask__cta" data-t-up>
            <a className="tc-wa" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
              {t.whatsapp} <span aria-hidden="true">↗</span>
            </a>
            <a className="tc-mail" href={mail}>{t.orEmail}</a>
          </div>
          <dl data-t-up>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd dir="auto">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="tc-ask__window" data-tc-window aria-hidden="true">
          <img src="/about/story/travel.webp" alt="" loading="lazy" />
        </div>
      </section>
    </div>
  );
}
