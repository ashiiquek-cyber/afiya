"use client";

import { useEffect, useRef } from "react";

type Item = { label: string; value: string };

// Ball radius, colour (brand sand / ivory / mist / teal-light), in 1440-canvas units.
const LOOK = [
  { r: 168, c: "#d9d2c4" },
  { r: 132, c: "#f7f6f1" },
  { r: 150, c: "#9fb3b2" },
  { r: 120, c: "#7fc4c3" },
  { r: 140, c: "#e8e2d6" },
];
// The bowl is the lower part of the big arc drawn in the stories section: centre (720, −360), r 859.
const BOWL = { x: 720, y: 524, r: 810 };

/**
 * Stat balls that fall into the arc and settle against each other and its curve — the "ball drop"
 * from aventuradentalarts.com's "Why choose us" → testimonials transition. Small circle physics
 * (gravity, bounce, ball–ball collisions, circular container); starts once the section is in view.
 */
export function Balls({ items }: { items: Item[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const sec = root.closest<HTMLElement>("[data-why]");
    const els = Array.from(root.querySelectorAll<HTMLElement>(".ball"));
    if (!sec || !els.length || matchMedia("(max-width: 1023px)").matches) return;
    const u = () => Math.min(innerWidth, 1920) / 1440;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    type B = { rot: number; x: number; y: number; vx: number; vy: number; r: number; el: HTMLElement; delay: number };
    let balls: B[] = [];
    const spawn = () => {
      balls = els.map((el, i) => {
        const l = LOOK[i % LOOK.length];
        return {
          el, r: l.r, rot: 0,
          x: BOWL.x + (i - (els.length - 1) / 2) * 190 + (Math.random() - 0.5) * 16,
          y: Math.max(0, 1350 - innerHeight / u()) - l.r - 60 - i * 50, vx: (Math.random() - 0.5) * 40, vy: 0, delay: i * 0.07,
        };
      });
    };
    const G = 2800, REST = 0.38, FRIC = 0.998;
    const step = (dt: number) => {
      const n = 4, h = dt / n;
      for (let s = 0; s < n; s++) {
        for (const b of balls) {
          if (b.delay > 0) { b.delay -= h; continue; }
          b.vy += G * h; b.vx *= FRIC; b.x += b.vx * h; b.y += b.vy * h;
          b.rot += (b.vx * h) / b.r; if (Math.hypot(b.vx, b.vy) < 60) b.rot *= 0.96;
          // inside the bowl circle
          const dx = b.x - BOWL.x, dy = b.y - BOWL.y, d = Math.hypot(dx, dy), lim = BOWL.r - b.r;
          if (d > lim) {
            const nx = dx / d, ny = dy / d;
            b.x = BOWL.x + nx * lim; b.y = BOWL.y + ny * lim;
            const vn = b.vx * nx + b.vy * ny;
            if (vn > 0) { b.vx -= (1 + REST) * vn * nx; b.vy -= (1 + REST) * vn * ny; b.vx *= 0.985; }
          }
        }
        for (let i = 0; i < balls.length; i++)
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i], c = balls[j];
            if (a.delay > 0 || c.delay > 0) continue;
            const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + c.r;
            if (d < min) {
              const nx = dx / d, ny = dy / d, push = (min - d) / 2;
              a.x -= nx * push; a.y -= ny * push; c.x += nx * push; c.y += ny * push;
              const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
              if (rv < 0) { const j2 = (-(1 + REST) * rv) / 2; a.vx -= j2 * nx; a.vy -= j2 * ny; c.vx += j2 * nx; c.vy += j2 * ny; }
            }
          }
      }
    };
    const paint = () => {
      const k = u();
      balls.forEach((b) => {
        const show = b.delay <= 0;
        b.el.style.opacity = show ? "1" : "0";
        b.el.style.transform = `translate3d(${(b.x - b.r) * k}px, ${(b.y - b.r) * k}px, 0) rotate(${b.rot}rad)`;
      });
    };

    let raf = 0, last = 0, running = false, t0 = 0, calm = 0;
    const loop = (t: number) => {
      // advance by real elapsed time (in 1/60s steps) so a slow frame doesn't slow the drop
      let el = Math.min((t - last) / 1000 || 0.016, 0.5);
      last = t;
      while (el > 0) { const h = Math.min(1 / 60, el); step(h); el -= h; }
      paint();
      const moving = balls.some((b) => b.delay > 0 || Math.hypot(b.vx, b.vy) > 8);
      calm = moving ? 0 : calm + 1;
      if (calm < 30 && t - t0 < 20000) raf = requestAnimationFrame(loop); else running = false;
    };
    const start = () => {
      if (running) return;
      spawn();
      els.forEach((el, i) => { const k = LOOK[i % LOOK.length]; el.style.width = el.style.height = `${k.r * 2 * u()}px`; });
      if (reduce) { for (let i = 0; i < 600; i++) step(1 / 60); balls.forEach((b) => (b.delay = 0)); paint(); return; }
      running = true; last = performance.now(); t0 = last; raf = requestAnimationFrame(loop);
    };
    // the Why-Afiya scroll scene fires this once its rings have closed into the bowl
    const go = () => start();
    addEventListener("afiya:drop", go);
    const reset = () => { cancelAnimationFrame(raf); running = false; els.forEach((el) => (el.style.opacity = "0")); };
    addEventListener("afiya:undrop", reset);
    if (reduce) start();
    return () => { removeEventListener("afiya:drop", go); removeEventListener("afiya:undrop", reset); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="sp-balls" ref={box} aria-hidden>
      {items.map((it, i) => (
        <div key={it.label} className="ball" style={{ background: LOOK[i % LOOK.length].c }}>
          <span className={`ball__v${it.value.length > 12 ? " ball__v--sm" : ""}`}>{it.value}</span>
          <span className="ball__l">{it.label}</span>
        </div>
      ))}
    </div>
  );
}
