"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OpenHero } from "@/components/treatments/OpenHero";
import type { Specialty } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import { lp, type Lang } from "@/lib/lang";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function OverviewBody({ items, lang = "en" }: { items: Specialty[]; lang?: Lang }) {
  const flow = useRef<HTMLDivElement>(null);

  // The opening and the grid share one ground, which turns from night to ivory once the objects have gone.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = flow.current;
    if (!el || reduced()) return;
    const tone = (self: ScrollTrigger) => (el.dataset.light = String(self.progress > 0.5));
    const ctx = gsap.context(() => {
      // Through a soft teal on the way, so the middle never turns a flat grey.
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".ov-grid-sec", start: "top 55%", end: "top 5%", scrub: true, onUpdate: tone, onRefresh: tone } })
        .fromTo(el, { "--ov-bg": "#04110f" }, { "--ov-bg": "#4f8680" })
        .to(el, { "--ov-bg": "#fff8ed" });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={flow} className="ov-flow">
      <OpenHero items={items} title={getT(lang).title} intro={getT(lang).intro} />
      <Grid items={items} lang={lang} />
    </div>
  );
}

/* T03 — All 26 specialties grid: rise-in, floating objects, 3D hover tilt */
function Grid({ items, lang }: { items: Specialty[]; lang: Lang }) {
  const t = getT(lang);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (reduced()) return;
      const cards = gsap.utils.toArray<HTMLElement>(".ov-card", root.current);
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (elements) => gsap.from(elements, {
          opacity: 0, y: 28, duration: 0.65, ease: "expo.out", stagger: 0.06,
        }),
      });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [items]);

  const tilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reduced() || e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${px * 16}deg) rotateX(${-py * 16}deg)`;
  };
  const untilt = (e: React.PointerEvent<HTMLAnchorElement>) => (e.currentTarget.style.transform = "");

  return (
    <section className="ov-grid-sec" aria-labelledby="grid-h">
      <h2 id="grid-h" className="r56" style={{ fontWeight: 500, letterSpacing: 0, marginBottom: "calc(var(--u) * 56)" }}>{t.choose}</h2>
      <div className="ov-grid" ref={root}>
        {items.map((s) => (
          <a key={s.slug} className="ov-card" href={lp(lang, `/treatments/${s.slug}`)} onPointerMove={tilt} onPointerLeave={untilt} aria-label={s.cardTitle}>
            <div className="ov-card__stage">
              <img className="ov-card__glow" src="/t/ui/90114.svg" alt="" />
              <div className="ov-card__obj">
                <img className="contain" src={s.cardImg} alt="" style={{ WebkitMaskImage: "radial-gradient(closest-side,#000 64%,transparent)", maskImage: "radial-gradient(closest-side,#000 64%,transparent)" }} />
              </div>
              <span className="abs lbl" style={{ insetInlineStart: "max(14px, calc(var(--u) * 24))", top: "max(12px, calc(var(--u) * 20))", color: "rgba(255,255,255,.45)" }}>{s.n}</span>
              <span className="abs ov-card__arrow" style={{ insetInlineEnd: "max(14px, calc(var(--u) * 28))", top: "max(10px, calc(var(--u) * 16))", fontSize: "max(16px, calc(var(--u) * 18))", color: "rgba(255,255,255,.7)" }}>↗</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "max(6px, calc(var(--u) * 8))", padding: "calc(var(--u) * 4) max(14px, calc(var(--u) * 24)) max(14px, calc(var(--u) * 26))" }}>
              <span className="lbl" style={{ color: "var(--teal)", fontSize: "max(12px, calc(var(--u) * 13))" }}>{t.categories[s.category] ?? s.category}</span>
              <span style={{ fontSize: "max(17px, calc(var(--u) * 22))", fontWeight: 500, lineHeight: 1.27 }}>{s.cardTitle}</span>
              <span style={{ fontSize: "max(13px, calc(var(--u) * 15))", lineHeight: 1.47, color: "rgba(255,255,255,.62)" }}>{s.short}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
