"use client";

import { useEffect, useRef } from "react";
import type { Specialty } from "@/lib/specialties";

// Seven objects at different distances: position (%), width (vw), depth, and which specialty it comes from.
const FIELD = [
  { x: 17, y: 25, w: 25, z: 1, i: 4 },
  { x: 83, y: 22, w: 21, z: 0.7, i: 5 },
  { x: 10, y: 76, w: 19, z: 0.55, i: 14 },
  { x: 88, y: 74, w: 30, z: 1.25, i: 1 },
  { x: 35, y: 84, w: 15, z: 0.35, i: 13 },
  { x: 66, y: 13, w: 13, z: 0.3, i: 6 },
  { x: 61, y: 87, w: 17, z: 0.45, i: 10 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** T01 — the opening: the objects hang at different depths and fly past as the page is scrolled. */
export function OpenHero({ items, title, intro }: { items: Specialty[]; title: string; intro: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const objects = Array.from(el.querySelectorAll<HTMLElement>(".ov-hero__obj"));
    const heading = el.querySelector<HTMLElement>("h1")!;
    const copy = el.querySelector<HTMLElement>("p")!;
    let frame = 0;
    const draw = (t: number) => {
      const box = el.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
      objects.forEach((o, k) => {
        const { x, y, z } = FIELD[k];
        const dx = (x - 50) / 50, dy = (y - 50) / 50;
        const bob = Math.sin(t / 1400 + k * 1.7) * 8;
        o.style.transform = `translate(${dx * p * z * 38}vw, ${dy * p * z * 38}vh) translateY(${bob}px) scale(${1 + p * z * 1.7}) rotate(${dx * p * 14}deg)`;
        o.style.filter = `blur(${Math.abs(z - 0.8) * 5 + p * p * z * 10}px)`;
        o.style.opacity = String(Math.min(1, 0.55 + z * 0.35) * (1 - clamp((p - 0.62) / 0.35)));
      });
      heading.style.transform = `scale(${1 + p * 0.55})`;
      heading.style.opacity = String(1 - clamp((p - 0.45) / 0.35));
      copy.style.opacity = String(1 - clamp(p / 0.28));
      frame = requestAnimationFrame(draw);
    };
    // Only animate while the opening is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={root} className="ov-hero" aria-labelledby="ov-h">
      <div className="ov-hero__pin">
        {FIELD.map(({ x, y, w, z, i }) => (
          <img
            key={i}
            className="ov-hero__obj"
            src={items[i].cardImg}
            alt=""
            style={{ left: `${x}%`, top: `${y}%`, ["--w" as string]: `${w}vw`, opacity: Math.min(1, 0.55 + z * 0.35), filter: `blur(${Math.abs(z - 0.8) * 5}px)` }}
          />
        ))}
        <h1 id="ov-h">{title}</h1>
        <p>{intro}</p>
      </div>
    </section>
  );
}
