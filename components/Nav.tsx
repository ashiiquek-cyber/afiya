"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getCopy } from "@/lib/copy";
import { lp } from "@/lib/lang";
import { Glass } from "@/components/Glass";
import { SearchButton, SearchDialog } from "@/components/Search";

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
  const isArabic = pathname === "/ar" || pathname.startsWith("/ar/");
  const copy = getCopy(isArabic ? "ar" : "en");
  const isHome = pathname === "/" || pathname === "/ar" || pathname === "/ar/";
  // Journey pages carry their own navigation (Figma "Plan your trip" frames).
  const bare = isArabic ? pathname.replace(/^\/ar/, "") || "/" : pathname;
  const hidden = bare.startsWith("/plan-your-trip");
  const ref = useRef<HTMLElement>(null);
  const [searching, setSearching] = useState(false);
  const drop = useRef<HTMLSpanElement>(null);
  const base = isHome ? "" : lp(isArabic ? "ar" : "en", "/");
  // The language switch opens the same page in the other language.
  const other = isArabic ? bare : lp("ar", bare);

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
      const tones = new Set<string>();
      nav.querySelectorAll<HTMLElement>("a, .nav__search").forEach((a) => {
        const r = a.getBoundingClientRect();
        if (!r.width) return;
        a.dataset.tone = darkAt(r.left + r.width / 2, r.top + r.height / 2) ? "light" : "ink";
        tones.add(a.dataset.tone);
      });
      // The glass takes its tint from what is under it, and none when that is half light, half dark.
      nav.dataset.theme = tones.size > 1 ? "mixed" : tones.has("ink") ? "ink" : "light";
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

  // The floating button's glass turns dark over dark sections, with white words, and pale over pale ones.
  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const pill = document.querySelector<HTMLElement>(".pill");
      if (!pill) return;
      const r = pill.getBoundingClientRect();
      for (const el of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) {
        if (pill.contains(el)) continue;
        const section = el.closest<HTMLElement>("[data-nav]");
        if (!section) continue;
        pill.dataset.on = section.dataset.nav === "ink" ? "pale" : "dark";
        return;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const tick = window.setInterval(onScroll, 400);
    update();
    return () => {
      window.clearInterval(tick);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome, pathname]);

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

  // The water bead runs to a link on a loose spring, so it overshoots a little and settles. Its speed
  // stretches it long and thin on the way.
  const bead = useRef({ x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, frame: 0 });
  const flow = () => {
    const d = drop.current;
    const b = bead.current;
    b.frame = 0;
    if (!d) return;
    b.vx = b.vx * 0.74 + (b.tx - b.x) * 0.11;
    b.vw = b.vw * 0.68 + (b.tw - b.w) * 0.14;
    b.x += b.vx;
    b.w += b.vw;
    const stretch = Math.min(Math.abs(b.vx) / 34, 0.55);
    const width = b.w * (1 + stretch);
    d.style.width = `${width}px`;
    d.style.transform = `translateX(${b.x - width / 2}px) scaleY(${1 - stretch * 0.42})`;
    const moving = Math.abs(b.vx) + Math.abs(b.vw) + Math.abs(b.tx - b.x) + Math.abs(b.tw - b.w) > 0.2;
    if (moving) b.frame = requestAnimationFrame(flow);
  };
  // `pull` is how far the pointer leans the bead off the link's centre.
  const place = (link: HTMLElement | null, pull = 0) => {
    const d = drop.current;
    const b = bead.current;
    if (!d) return;
    if (!link) {
      d.style.opacity = "0";
      return;
    }
    b.tx = link.offsetLeft + link.offsetWidth / 2 + pull;
    b.tw = link.offsetWidth + 6;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (d.style.opacity !== "1" || still) {
      // It lands where it is wanted, small, and swells to size.
      b.x = b.tx;
      b.w = still ? b.tw : b.tw * 0.45;
      b.vx = b.vw = 0;
    }
    d.style.opacity = "1";
    if (!b.frame) b.frame = requestAnimationFrame(flow);
  };
  // At rest it marks the section the current page belongs to.
  const rest = () => {
    const links = Array.from(drop.current?.parentElement?.querySelectorAll("a") ?? []);
    place(links.find((a) => !a.hash && a.pathname !== "/" && a.pathname !== "/ar" && window.location.pathname.startsWith(a.pathname)) ?? null);
  };
  const point = (target: EventTarget, clientX?: number) => {
    const link = (target as HTMLElement).closest("a");
    if (!link) return;
    const r = link.getBoundingClientRect();
    place(link, clientX === undefined ? 0 : (clientX - (r.left + r.width / 2)) * 0.28);
  };

  useEffect(() => {
    rest();
    window.addEventListener("resize", rest);
    document.fonts.ready.then(rest);
    return () => window.removeEventListener("resize", rest);
  });

  if (hidden) return null;

  return (
    <header ref={ref} className="nav" lang={copy.lang} dir={copy.dir} data-theme={isHome ? "ink" : "light"} data-mark="on" data-care-hero={isHome}>
      <Glass className="nav__glass" frost={8} hidden>
        <span className="nav__sheen" />
      </Glass>
      <nav aria-label="Primary" onPointerMove={(e) => point(e.target, e.clientX)} onPointerLeave={rest} onFocus={(e) => point(e.target)} onBlur={rest}>
        <span ref={drop} className="nav__drop" aria-hidden="true" />
        {copy.nav.map((n) => (
          <a key={n.href} href={n.href.startsWith("/") ? lp(copy.lang, n.href) : base + n.href}>
            {n.label}
          </a>
        ))}
      </nav>
      <a
        href={isHome ? "#top" : lp(copy.lang, "/")}
        className="nav__mark d18"
        aria-label={isHome ? `${copy.ui.brand}${isArabic ? " — " : ", "}${isArabic ? "أعلى الصفحة" : "back to top"}` : `${copy.ui.brand}${isArabic ? "" : " home"}`}
      >
        {/* The white emblem is used as a mask over currentColor, so it flips white/ink with the link tone. */}
        <span className="nav__logo" aria-hidden="true" />
        Afiya
      </a>
      <div className="nav__end">
        <SearchButton lang={copy.lang} onOpen={() => setSearching(true)} className="nav__search" />
        <a href={other} className="nav__lang" lang={isArabic ? "en" : "ar"} hrefLang={isArabic ? "en" : "ar"}>
          {isArabic ? "English" : "العربية"}
        </a>
      </div>
      {/* Phones hide the section links, so the journey and About pages get their own links beside Menu. */}
      <div className="nav__actions">
        <SearchButton lang={copy.lang} onOpen={() => setSearching(true)} className="nav__search nav__search--phone" />
        <a href={lp(copy.lang, "/plan-your-trip")} className="nav__trip l10">
          {copy.nav[0].label}
        </a>
        <a href={lp(copy.lang, "/about")} className="nav__about l10">
          {copy.nav.find((n) => n.href === "/about")?.label}
        </a>
        <a href={`${base}#questions`} className="nav__burger l10">
          {isArabic ? "القائمة" : "Menu"}
        </a>
      </div>
      <SearchDialog lang={copy.lang} open={searching} onClose={() => setSearching(false)} />
    </header>
  );
}
