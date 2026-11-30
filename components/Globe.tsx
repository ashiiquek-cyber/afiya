"use client";

import { useEffect, useRef, useState } from "react";
import { at } from "@/lib/pos";
import { CITIES } from "@/lib/content";

type Path = { d: string; viewBox: string };

const ROW = 30; // px between names on the canvas
const OPACITY = [1, 0.45, 0.25, 0.12];

/**
 * "Fly from" roller: the Gulf cities roll through the highlighted slot every few seconds,
 * and the matching route on the globe brightens. Pauses while hovered or off-screen.
 */
export function GlobeRoller({
  routes,
  boxes,
  orbit,
}: {
  routes: Record<string, Path>;
  boxes: Record<string, [number, number, number, number]>;
  orbit: Path;
}) {
  const [active, setActive] = useState(3); // Riyadh, as in the design
  const paused = useRef(false);
  const visible = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting));
    if (root.current) io.observe(root.current);
    const id = reduce
      ? 0
      : window.setInterval(() => {
          if (!paused.current && visible.current) setActive((a) => (a + 1) % CITIES.length);
        }, 2200);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, []);

  const n = CITIES.length;
  const city = CITIES[active];

  return (
    <div
      ref={root}
      style={{ display: "contents" }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      {/* Fly from → roller */}
      <p className="abs h24 desk" style={at(547, 330)}>
        Fly from
      </p>
      <span className="abs desk" style={{ ...at(668, 342, 56, 1), background: "rgba(255,255,255,.4)" }} />
      <img className="abs desk" src="/assets/icons/plane-flyfrom.svg" alt="" style={at(732, 334, 16, 16)} />
      <div className="abs roller" aria-live="polite">
        <span className="sr-only">Fly from {city.name} to Kochi, Kerala</span>
        <ul aria-hidden>
          {CITIES.map((c, i) => {
            // signed distance from the active slot, wrapped around the list
            let d = i - active;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const dist = Math.abs(d);
            return (
              <li
                key={c.name}
                style={{
                  transform: `translateY(calc(var(--u) * ${90 + d * ROW}))`,
                  opacity: dist > 3 ? 0 : OPACITY[dist],
                }}
              >
                <button onClick={() => setActive(i)} tabIndex={-1}>
                  {c.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="abs l10" style={{ ...at(776, 470), color: "rgba(255,255,255,.6)" }}>
        to Kochi, Kerala
      </p>

      {/* Routes, orbit and markers drawn over the globe render */}
      <svg className="globe__svg" viewBox="0 0 1440 2100" aria-hidden>
        <path
          d={orbit.d}
          transform="translate(70 1180) scale(1 1)"
          fill="none"
          stroke="white"
          strokeOpacity="0.25"
          vectorEffect="non-scaling-stroke"
          data-orbit
        />
        {CITIES.map((c, i) => {
          const r = routes[c.route];
          const [x, y, w, h] = boxes[c.route];
          const [, , vw, vh] = r.viewBox.split(" ").map(Number);
          const on = i === active;
          return (
            <g key={c.route} transform={`translate(${x} ${y}) scale(${w / vw} ${h / vh})`}>
              <path
                d={r.d}
                fill="none"
                stroke="white"
                strokeWidth={on ? 1.6 : 1}
                strokeOpacity={on ? 0.95 : 0.35}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "stroke-opacity .6s, stroke-width .6s" }}
                data-route
              />
            </g>
          );
        })}
        {CITIES.map((c, i) => (
          <circle
            key={c.name}
            cx={c.dot[0]}
            cy={c.dot[1]}
            r={i === active ? 4 : 2.5}
            fill="white"
            style={{ transition: "r .5s" }}
          />
        ))}
      </svg>
      <span className="abs l10 white citylabel desk" style={{ ...at(city.dot[0] - 8, city.dot[1] - 6), transform: "translateX(-100%)", lineHeight: "normal" }}>
        {city.name}
      </span>
      <span className="abs dot pulse desk" style={{ ...at(855, 1650, 10, 10), background: "#fff" }} />
      <span className="abs l10 white desk" style={{ ...at(872, 1649), lineHeight: "normal" }}>
        Kochi · COK
      </span>
    </div>
  );
}
