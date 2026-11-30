"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { at } from "@/lib/pos";
import type { Specialty } from "@/lib/specialties";

const TABS = [
  { id: "all", label: "All 26" },
  { id: "specialties", label: "Specialties", cat: "Specialty" },
  { id: "wellness", label: "Wellness", cat: "Wellness" },
  { id: "support", label: "Hospital support", cat: "Hospital support" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

export function OverviewBody({ items }: { items: Specialty[] }) {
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
      <Header tab={tab} onTab={choose} />
      <Orbit items={items} />
      <Grid items={items} tab={tab} />
    </>
  );
}

/* T01 — Header + filter tabs (underline slides to the active tab) */
function Header({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  const tabsRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  useIso(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [tab]);
  return (
    <section className="sec ov-head flow" aria-labelledby="ov-h">
      <p className="abs lbl" style={{ ...at(80, 150), color: "var(--stone)", whiteSpace: "pre", lineHeight: 1.2 }}>
        <a href="/">Home</a>
        {"  /  treatments"}
      </p>
      <h1 id="ov-h" className="abs ov-h1" style={{ ...at(80, 190), fontSize: "calc(var(--u) * 72)", fontWeight: 500, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--teal-deep)" }}>
        Treatments
      </h1>
      <p className="abs" style={{ ...at(880, 250, 480), fontSize: "calc(var(--u) * 20)", lineHeight: 1.55, opacity: 0.8, color: "var(--charcoal)" }}>
        25+ specialties delivered by accredited hospitals and internationally trained specialists in Kochi — each
        coordinated end-to-end by Afiya.
      </p>
      <div className="abs" style={at(80, 480, 1280)}>
        <div className="ov-tabs" role="tablist" aria-label="Filter specialties" ref={tabsRef}>
          {TABS.map((t) => (
            <button key={t.id} role="tab" data-tab={t.id} aria-selected={tab === t.id} onClick={() => onTab(t.id)}>
              {t.label}
            </button>
          ))}
          <span className="ov-tabs__bar" style={{ left: bar.left, width: bar.width }} />
        </div>
        <div style={{ height: 1, background: "var(--sand)", marginTop: -1 }} />
      </div>
    </section>
  );
}

/* T02 — 3D specialty orbit: pinned 600vh, one slot per scroll step */
const CX = 1010, CY = 500, RX = 360, RY = 330;
function Orbit({ items }: { items: Specialty[] }) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const pos = useRef({ v: 0 });
  const n = items.length;

  const render = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const u = desktop() ? Math.min(innerWidth, 1920) / 1440 : 0.36;
    const ox = desktop() ? 0 : -CX * u + el.clientWidth / 2;
    const oy = desktop() ? 0 : -CY * u + 180;
    el.querySelectorAll<HTMLElement>(".ov-chip").forEach((chip, i) => {
      const th = ((i - pos.current.v) * 2 * Math.PI) / n;
      const d = (1 + Math.cos(th)) / 2;
      const size = 42 + 46 * d;
      const x = CX - RX * Math.sin(th);
      const y = CY + RY * Math.cos(th);
      chip.style.transform = `translate(${(x - 44) * u + ox}px, ${(y - 44) * u + oy}px) scale(${size / 88})`;
      chip.style.opacity = String(0.16 + 0.84 * d);
      chip.style.zIndex = String(Math.round(d * 100));
    });
  }, [n]);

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
      <p className="abs m15 w60" style={at(96, 120)}>All 25+ specialties</p>
      <h2 id="orbit-h" className="abs" style={{ ...at(96, 152, 500), fontSize: "calc(var(--u) * 52)", fontWeight: 500, lineHeight: 1.08 }}>
        25+ specialties, one coordinated journey.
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
            <p className="m15" style={{ color: "rgba(255,255,255,.55)", whiteSpace: "pre" }}>{`${s.n}  ·  ${s.category}`}</p>
            <p style={{ fontSize: "calc(var(--u) * 40)", fontWeight: 500, lineHeight: 1.15, width: "calc(var(--u) * 480)" }}>{s.cardTitle}</p>
            <p style={{ fontSize: "calc(var(--u) * 18)", lineHeight: 1.5, color: "rgba(255,255,255,.7)", width: "calc(var(--u) * 430)" }}>{s.short}</p>
          </div>
        ))}
      </div>
      <a className="abs btn btn--clay" style={at(96, 668)} href={`/treatments/${active.slug}`}>
        Explore this specialty
      </a>
      <p className="abs lbl desk" style={{ ...at(96, 858), color: "rgba(255,255,255,.5)" }}>Scroll to turn the orbit</p>
      <div className="abs desk" style={{ ...at(96, 886, 430, 2), background: "rgba(255,255,255,.14)", borderRadius: 1 }}>
        <div style={{ height: "100%", width: `${((step + 1) / n) * 100}%`, background: "var(--teal)", borderRadius: 1, transition: "width .45s var(--inout)" }} />
      </div>
      <p className="abs lbl desk" style={{ ...at(540, 879), color: "rgba(255,255,255,.5)" }}>{n}</p>
    </section>
  );
}

/* T03 — All 26 specialties grid: rise-in, floating objects, 3D hover tilt, filter */
function Grid({ items, tab }: { items: Specialty[]; tab: TabId }) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const cards = gsap.utils.toArray<HTMLElement>(".ov-card", root.current);
    if (reduced()) return;
    gsap.set(cards, { opacity: 0, y: 90, scale: 0.9 });
    const bt = ScrollTrigger.batch(cards, {
      start: "top 92%",
      once: true,
      onEnter: (els) =>
        gsap.to(els, {
          opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "expo.out",
          stagger: (i, el) => ((Number((el as HTMLElement).dataset.col) || 0) * 0.07 + Math.floor(i / 4) * 0.18),
        }),
    });
    return () => bt.forEach((t) => t.kill());
  }, []);

  // Filter: leaving cards fade/scale 0.96, entering fade up 16px with a 60ms stagger
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const cat = TABS.find((t) => t.id === tab) as { cat?: string };
    const cards = gsap.utils.toArray<HTMLElement>(".ov-card", root.current);
    const keep = (c: HTMLElement) => !cat.cat || c.dataset.cat === cat.cat;
    const leaving = cards.filter((c) => !c.classList.contains("is-out") && !keep(c));
    gsap.to(leaving, {
      opacity: 0, scale: 0.96, duration: reduced() ? 0 : 0.25,
      onComplete: () => {
        cards.forEach((c) => c.classList.toggle("is-out", !keep(c)));
        const shown = cards.filter(keep);
        gsap.fromTo(shown, { opacity: 0, y: 16, scale: 1 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.06 });
        ScrollTrigger.refresh();
      },
    });
  }, [tab]);

  const tilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reduced() || e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${px * 16}deg) rotateX(${-py * 16}deg)`;
  };
  const untilt = (e: React.PointerEvent<HTMLAnchorElement>) => (e.currentTarget.style.transform = "");

  return (
    <section className="ov-grid-sec" aria-labelledby="grid-h">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginBottom: "calc(var(--u) * 56)" }}>
        <h2 id="grid-h" className="r56" style={{ fontWeight: 500, letterSpacing: 0 }}>Choose your specialty</h2>
        <p style={{ width: "min(100%, calc(var(--u) * 420))", fontSize: "max(15px, calc(var(--u) * 17))", lineHeight: 1.53, color: "rgba(11,26,26,.65)" }}>
          25+ specialties · Wellness · Hospital support.
          <br />
          Every page opens with its own live 3D object.
        </p>
      </div>
      <div className="ov-grid" ref={root}>
        {items.map((s, i) => (
          <a key={s.slug} className="ov-card" href={`/treatments/${s.slug}`} data-cat={s.category} data-col={i % 4} onPointerMove={tilt} onPointerLeave={untilt} aria-label={s.cardTitle}>
            <div className="ov-card__stage">
              <img className="ov-card__glow" src="/t/ui/90114.svg" alt="" />
              <div className="ov-card__obj">
                <img className="contain" src={s.cardImg} alt="" style={{ WebkitMaskImage: "radial-gradient(closest-side,#000 64%,transparent)", maskImage: "radial-gradient(closest-side,#000 64%,transparent)" }} />
              </div>
              <span className="abs lbl" style={{ left: "max(14px, calc(var(--u) * 24))", top: "max(12px, calc(var(--u) * 20))", color: "rgba(255,255,255,.45)" }}>{s.n}</span>
              <span className="abs ov-card__arrow" style={{ right: "max(14px, calc(var(--u) * 28))", top: "max(10px, calc(var(--u) * 16))", fontSize: "max(16px, calc(var(--u) * 18))", color: "rgba(255,255,255,.7)" }}>↗</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "max(6px, calc(var(--u) * 8))", padding: "calc(var(--u) * 4) max(14px, calc(var(--u) * 24)) max(14px, calc(var(--u) * 26))" }}>
              <span className="lbl" style={{ color: "var(--teal)", fontSize: "max(12px, calc(var(--u) * 13))" }}>{s.category}</span>
              <span style={{ fontSize: "max(17px, calc(var(--u) * 22))", fontWeight: 500, lineHeight: 1.27 }}>{s.cardTitle}</span>
              <span style={{ fontSize: "max(13px, calc(var(--u) * 15))", lineHeight: 1.47, color: "rgba(255,255,255,.62)" }}>{s.short}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
