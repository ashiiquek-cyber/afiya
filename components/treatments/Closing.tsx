"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACT } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import type { Lang } from "@/lib/lang";

/** The end of the treatments page: what happens when you ask, then one large way to ask. */
export function Closing({ lang = "en" }: { lang?: Lang }) {
  const t = getT(lang);
  const rows = t.bandRows.map(([k, v]) => [k, v || CONTACT.email]);
  const mail = `mailto:${CONTACT.email}?subject=${t.consultSubject}`;
  const list = useRef<HTMLOListElement>(null);
  const flow = useRef<HTMLDivElement>(null);

  // The line beside the steps fills as they are read, then their ivory ground turns to night as the last screen arrives.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = flow.current!;
    const tone = (self: ScrollTrigger) => (el.dataset.dark = String(self.progress > 0.5));
    const ctx = gsap.context(() => {
      gsap.fromTo(".tc-line i", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list.current, start: "top 65%", end: "bottom 65%", scrub: true } });
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".tc-ask", start: "top 92%", end: "top 40%", scrub: true, onUpdate: tone, onRefresh: tone } })
        .fromTo(el, { "--tc-bg": "#fff8ed", "--tc-glow": 0 }, { "--tc-bg": "#4f8680", "--tc-glow": 0.4 })
        .to(el, { "--tc-bg": "#04110f", "--tc-glow": 1 });
    }, el);
    return () => ctx.revert();
  }, []);

  // The round button leans towards the pointer.
  const lean = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.14}px, ${(e.clientY - r.top - r.height / 2) * 0.14}px) scale(1.04)`;
  };

  return (
    <div ref={flow} className="tc-flow">
      <section className="tc-steps" aria-labelledby="unsure-h">
        <div className="tc-steps__intro">
          <h2 id="unsure-h" data-t-up>{t.unsureH}</h2>
          <a className="tc-pill" href={mail} data-t-up>{t.consult}</a>
        </div>
        <ol ref={list}>
          <li className="tc-line" aria-hidden="true"><i /></li>
          {t.steps.map(([h, p]) => (
            <li key={h} className="tc-step" data-t-up>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="tc-ask" aria-labelledby="band-h">
        <h2 id="band-h" data-t-up>{t.bandH.join(" ")}</h2>
        <p data-t-up>{t.bandP}</p>
        <a className="tc-orb" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" onPointerMove={lean} onPointerLeave={(e) => (e.currentTarget.style.transform = "")}>
          {t.whatsapp}
        </a>
        <a className="tc-mail" href={mail}>{t.orEmail}</a>
        <dl data-t-up>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd dir="auto">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
