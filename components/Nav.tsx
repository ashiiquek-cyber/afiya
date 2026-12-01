"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { at } from "@/lib/pos";
import { EMAIL, NAV, PHONE_LABEL } from "@/lib/content";

/** Relative luminance (0–1) of an rgb()/rgba() string, or null when transparent. */
function luminance(color: string): number | null {
  const m = color.match(/[\d.]+/g);
  if (!m) return null;
  const [r, g, b, a = "1"] = m;
  if (Number(a) < 0.5) return null;
  return (0.2126 * Number(r) + 0.7152 * Number(g) + 0.0722 * Number(b)) / 255;
}

/**
 * Site-wide navigation. On the homepage ScrollFX drives the theme. Elsewhere section links point
 * back to the homepage, and the type flips between white and ink to suit what is beneath it.
 */
export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Journey pages carry their own navigation (Figma "Plan your trip" frames).
  const hidden = pathname.startsWith("/plan-your-trip");
  const ref = useRef<HTMLElement>(null);
  const base = isHome ? "" : "/";

  useEffect(() => {
    const nav = ref.current;
    if (isHome || hidden || !nav) return;
    let frame = 0;
    // True when the page beneath (x, y) is dark: the first opaque colour wins; imagery counts as dark.
    const darkAt = (x: number, y: number) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (nav.contains(el)) continue;
        if (el.matches("img, video, canvas, picture")) return true;
        const cs = getComputedStyle(el);
        if (cs.backgroundImage !== "none") return true;
        const l = luminance(cs.backgroundColor);
        if (l !== null) return l < 0.55;
      }
      return true;
    };
    // Each link picks its own tone, so split heroes (light panel | dark panel) stay legible.
    const update = () => {
      frame = 0;
      nav.querySelectorAll<HTMLElement>("a").forEach((a) => {
        const r = a.getBoundingClientRect();
        if (!r.width) return;
        a.dataset.tone = darkAt(r.left + r.width / 2, r.top + r.height / 2) ? "light" : "ink";
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Intro animations move panels without scrolling; re-check on a slow tick as well.
    const tick = window.setInterval(onScroll, 400);
    return () => {
      window.clearInterval(tick);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome, hidden]);

  useEffect(() => {
    const nav = ref.current;
    const hero = isHome && document.getElementById("top");
    if (!hero || !nav) return;
    const observer = new IntersectionObserver(([entry]) => {
      nav.dataset.careHero = String(entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  // Slide the bar away while scrolling down; bring it back on any upward scroll or near the top.
  useEffect(() => {
    const nav = ref.current;
    if (hidden || !nav) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last;
      if (Math.abs(dy) < 6) return; // ignore jitter
      nav.dataset.away = dy > 0 && y > nav.offsetHeight ? "true" : "false";
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hidden, pathname]);

  if (hidden) return null;

  return (
    <header ref={ref} className="nav" data-theme={isHome ? "ink" : "light"} data-mark="on" data-care-hero={isHome}>
      <nav aria-label="Primary">
        {NAV.map((n) => (
          <a key={n.href} href={n.href.startsWith("/") ? n.href : base + n.href} className="abs ulink" style={at(n.x, 28)}>
            {n.label}
          </a>
        ))}
      </nav>
      <a
        href={isHome ? "#top" : "/"}
        className="abs nav__mark d18"
        style={at(720, 24)}
        aria-label={isHome ? "Afiya Medi-Travels, back to top" : "Afiya Medi-Travels home"}
      >
        {/* The white emblem is used as a mask over currentColor, so it flips white/ink with the link tone. */}
        <span className="nav__logo" aria-hidden="true" />
        Afiya
      </a>
      <a href="/ar/" className="abs ulink" style={at(973, 28)} lang="ar" dir="rtl" hrefLang="ar">
        العربية
      </a>
      <a href="tel:" className="abs ulink" style={at(1042, 28)}>
        {PHONE_LABEL}
      </a>
      <a href={`mailto:${EMAIL}`} className="abs ulink" style={at(1171, 28)}>
        {EMAIL}
      </a>
      {/* Phones hide the section links, so the journey pages get their own link beside Menu. */}
      <a href="/plan-your-trip" className="nav__trip l10">
        Plan your trip
      </a>
      <a href={`${base}#questions`} className="nav__burger l10">
        Menu
      </a>
    </header>
  );
}
