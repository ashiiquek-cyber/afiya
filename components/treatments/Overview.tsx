"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { at } from "@/lib/pos";
import type { Specialty } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import { lp, type Lang } from "@/lib/lang";

const TABS = [
  { id: "all" },
  { id: "specialties", cat: "Specialty" },
  { id: "wellness", cat: "Wellness" },
  { id: "support", cat: "Hospital support" },
  { id: "dental", slug: "dentistry" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

export function OverviewBody({ items, lang = "en" }: { items: Specialty[]; lang?: Lang }) {
  const [tab, setTab] = useState<TabId>("all");
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("type") as TabId | null;
    if (t && TABS.some((x) => x.id === t)) setTab(t);
  }, []);
  const choose = (t: TabId) => {
    setTab(t);
    const url = new URL(location.href);
    if (t === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", t);
    history.replaceState(null, "", url);
  };
  return (
    <>
      <Header tab={tab} onTab={choose} lang={lang} />
      {tab === "all" && <Orbit items={items} lang={lang} />}
      <Grid items={items} tab={tab} lang={lang} />
    </>
  );
}

/* T01 — Header + specialty filters */
function Header({ tab, onTab, lang }: { tab: TabId; onTab: (t: TabId) => void; lang: Lang }) {
  const t = getT(lang);
  return (
    <section className="sec ov-head flow" aria-labelledby="ov-h">
      <p className="abs lbl" style={{ ...at(80, 150), color: "var(--stone)", whiteSpace: "pre", lineHeight: 1.2 }}>
        <a href={lp(lang, "/")}>{t.home}</a>
        {`  /  ${t.crumb}`}
      </p>
      <h1 id="ov-h" className="abs ov-h1" style={{ ...at(80, 190), fontSize: "calc(var(--u) * 72)", fontWeight: 500, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--teal-deep)" }}>
        {t.title}
      </h1>
      <p className="abs" style={{ ...at(880, 250, 480), fontSize: "calc(var(--u) * 20)", lineHeight: 1.55, opacity: 0.8, color: "var(--charcoal)" }}>
        {t.intro}
      </p>
      <div className="abs" style={at(80, 480, 1280)}>
        <div className="ov-tabs" role="group" aria-label={t.filterAria}>
          {TABS.map((o) => (
            <button key={o.id} type="button" aria-pressed={tab === o.id} aria-controls="specialty-results" onClick={() => onTab(o.id)}>
              {t.tabs[o.id]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* T02 — 3D specialty orbit: pinned 600vh, one slot per scroll step */
const CX = 1010, CY = 500, RX = 360, RY = 330;
function Orbit({ items, lang }: { items: Specialty[]; lang: Lang }) {
  const t = getT(lang);
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const pos = useRef({ v: 0 });
  const n = items.length;
  const rtl = lang === "ar"; // the orbit sits on the other side of the page, and turns the other way

  const render = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const u = desktop() ? Math.min(innerWidth, 1920) / 1440 : 0.36;
    const ox = desktop() ? 0 : -(rtl ? 1440 - CX : CX) * u + el.clientWidth / 2;
    const oy = desktop() ? 0 : -CY * u + 180;
    el.querySelectorAll<HTMLElement>(".ov-chip").forEach((chip, i) => {
      const th = ((i - pos.current.v) * 2 * Math.PI) / n;
      const d = (1 + Math.cos(th)) / 2;
      const size = 42 + 46 * d;
      const x0 = CX - RX * Math.sin(th);
      const x = rtl ? 1440 - x0 : x0;
      const y = CY + RY * Math.cos(th);
      chip.style.transform = `translate(${(x - 44) * u + ox}px, ${(y - 44) * u + oy}px) scale(${size / 88})`;
      chip.style.opacity = String(0.16 + 0.84 * d);
      chip.style.zIndex = String(Math.round(d * 100));
    });
  }, [n, rtl]);

  // step → ring + spotlight + name + progress
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const dur = reduced() ? 0 : 0.45;
    gsap.to(pos.current, { v: step, duration: dur, ease: "power2.inOut", onUpdate: render, overwrite: true });
    el.querySelectorAll<HTMLElement>(".ov-spot").forEach((s, i) => {
      const on = i === step;
      if (on) gsap.fromTo(s, { opacity: 0, rotate: reduced() ? 0 : -16, scale: 0.8 }, { opacity: 1, rotate: 0, scale: 1, duration: dur * 1.6, ease: "expo.out", overwrite: true });
      else if (Number(s.style.opacity) > 0) gsap.to(s, { opacity: 0, rotate: 16, scale: 1.14, duration: dur, ease: "power2.in", overwrite: true });
    });
    el.querySelectorAll<HTMLElement>(".ov-name").forEach((s, i) => {
      const on = i === step;
      if (on) gsap.fromTo(s, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: dur * 1.4, ease: "expo.out", overwrite: true });
      else gsap.to(s, { opacity: 0, y: -16, duration: dur * 0.6, overwrite: true });
    });
  }, [step, render]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    render();
    const el = root.current!;
    if (reduced()) return;
    if (desktop()) {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${innerHeight * 5}`,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => setStep(Math.min(n - 1, Math.round(self.progress * (n - 1)))),
      });
      const onResize = () => render();
      addEventListener("resize", onResize);
      return () => {
        st.kill();
        removeEventListener("resize", onResize);
      };
    }
    // touch / small screens: the orbit turns on its own while visible
    let vis = false;
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting));
    io.observe(el);
    const id = setInterval(() => vis && setStep((s) => (s + 1) % n), 2600);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [n, render]);

  const active = items[step];
  return (
    <section ref={root} className="sec ov-orbit flow" aria-labelledby="orbit-h">
      <p className="abs m15 w60" style={at(96, 120)}>{t.orbitKicker}</p>
      <h2 id="orbit-h" className="abs" style={{ ...at(96, 152, 500), fontSize: "calc(var(--u) * 52)", fontWeight: 500, lineHeight: 1.08 }}>
        {t.orbitTitle}
      </h2>
      <div className="abs ov-orbit-stage" style={{ ...at(0, 0, 1440, 1000), pointerEvents: "none" }} aria-hidden>
        <img className="abs desk" src="/t/ui/552b2.svg" alt="" style={{ ...at(650, 140, 720, 720), animation: "breathe 8s ease-in-out infinite" }} />
        <img className="abs desk" src="/t/ui/0cead.svg" alt="" style={at(650, 170, 720, 660)} />
        <img className="abs desk" src="/t/ui/cf723.png" alt="" style={at(710, 230, 600, 540)} />
        <img className="abs desk" src="/t/ui/29cff.svg" alt="" style={at(954, 774, 112, 112)} />
        {items.map((s) => (
          <div key={s.slug} className="ov-chip" style={{ width: "calc(var(--u) * 88)", height: "calc(var(--u) * 88)" }}>
            <img className="contain" src={s.cardImg} alt="" />
          </div>
        ))}
        <div className="abs" style={at(800, 290, 420, 420)}>
          {items.map((s) => (
            <div key={s.slug} className="ov-spot">
              <img className="contain" src={s.cardImg} alt="" />
            </div>
          ))}
        </div>
      </div>
      <div className="abs" style={at(96, 430, 500, 230)} aria-live="polite">
        {items.map((s, i) => (
          <div key={s.slug} className="ov-name" aria-hidden={i !== step}>
            <p className="m15" style={{ color: "rgba(255,255,255,.55)", whiteSpace: "pre" }}>{`${s.n}  ·  ${t.categories[s.category] ?? s.category}`}</p>
            <p style={{ fontSize: "calc(var(--u) * 40)", fontWeight: 500, lineHeight: 1.15, width: "calc(var(--u) * 480)" }}>{s.cardTitle}</p>
            <p style={{ fontSize: "calc(var(--u) * 18)", lineHeight: 1.5, color: "rgba(255,255,255,.7)", width: "calc(var(--u) * 430)" }}>{s.short}</p>
          </div>
        ))}
      </div>
      <a className="abs btn btn--clay" style={at(96, 668)} href={lp(lang, `/treatments/${active.slug}`)}>
        {t.explore}
      </a>
      <p className="abs lbl desk" style={{ ...at(96, 858), color: "rgba(255,255,255,.5)" }}>{t.orbitHint}</p>
      <div className="abs desk" style={{ ...at(96, 886, 430, 2), background: "rgba(255,255,255,.14)", borderRadius: 1 }}>
        <div style={{ height: "100%", width: `${((step + 1) / n) * 100}%`, background: "var(--teal)", borderRadius: 1, transition: "width .45s var(--inout)" }} />
      </div>
      <p className="abs lbl desk" style={{ ...at(540, 879), color: "rgba(255,255,255,.5)" }}>{n}</p>
    </section>
  );
}

/* T03 — All 26 specialties grid: rise-in, floating objects, 3D hover tilt, filter */
function Grid({ items, tab, lang }: { items: Specialty[]; tab: TabId; lang: Lang }) {
  const t = getT(lang);
  const root = useRef<HTMLDivElement>(null);
  const filter = TABS.find((option) => option.id === tab);
  const visible = items.filter((item) => {
    if (filter && "cat" in filter) return item.category === filter.cat;
    if (filter && "slug" in filter) return item.slug === filter.slug;
    return true;
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (reduced() || tab !== "all") return;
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
  }, [items, tab]);

  const tilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reduced() || e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${px * 16}deg) rotateX(${-py * 16}deg)`;
  };
  const untilt = (e: React.PointerEvent<HTMLAnchorElement>) => (e.currentTarget.style.transform = "");

  return (
    <section id="specialty-results" className="ov-grid-sec" aria-labelledby="grid-h">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginBottom: "calc(var(--u) * 56)" }}>
        <h2 id="grid-h" className="r56" style={{ fontWeight: 500, letterSpacing: 0 }}>{t.choose}</h2>
        <p role="status" style={{ fontSize: "max(15px, calc(var(--u) * 17))", lineHeight: 1.53, color: "rgba(11,26,26,.65)" }}>
          {visible.length} {visible.length === 1 ? t.result : t.results}
        </p>
      </div>
      <div className="ov-grid" ref={root}>
        {visible.map((s) => (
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
