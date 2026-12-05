"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { at } from "@/lib/pos";
import { CITIES } from "@/lib/content";
import { getCopy, type Lang } from "@/lib/copy";

type Path = { d: string; viewBox: string };

const GlobeScene = dynamic(() => import("./GlobeScene"), { ssr: false });
const ROW = 30;
const OPACITY = [1, 0.45, 0.25, 0.12];

export function GlobeRoller({
  routes,
  boxes,
  orbit,
  lang = "en",
}: {
  routes: Record<string, Path>;
  boxes: Record<string, [number, number, number, number]>;
  orbit: Path;
  lang?: Lang;
}) {
  const { ui, cityNames } = getCopy(lang);
  const [active, setActive] = useState(3);
  const [loadScene, setLoadScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const paused = useRef(false);
  const pickerVisible = useRef(false);
  const picker = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pickerObserver = new IntersectionObserver(([entry]) => {
      pickerVisible.current = entry.isIntersecting;
    });
    const sceneObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches) setLoadScene(true);
    }, { rootMargin: "320px" });
    const updateMotion = () => {
      if (motion.matches) {
        setLoadScene(false);
        setSceneReady(false);
      }
      if (frame.current) {
        sceneObserver.unobserve(frame.current);
        sceneObserver.observe(frame.current);
      }
    };

    if (picker.current) pickerObserver.observe(picker.current);
    if (frame.current) sceneObserver.observe(frame.current);
    motion.addEventListener("change", updateMotion);
    const timer = window.setInterval(() => {
      if (!motion.matches && !paused.current && pickerVisible.current && !document.hidden) {
        setActive((index) => (index + 1) % CITIES.length);
      }
    }, 2200);
    return () => {
      pickerObserver.disconnect();
      sceneObserver.disconnect();
      motion.removeEventListener("change", updateMotion);
      window.clearInterval(timer);
    };
  }, []);

  const city = CITIES[active];

  return (
    <>
      <p className="abs h24 desk" style={at(547, 210)}>{ui.flyFrom}</p>
      <span className="abs desk" style={{ ...at(668, 222, 56, 1), background: "rgba(255,255,255,.4)" }} />
      <img className="abs desk" src="/assets/icons/plane-flyfrom.svg" alt="" style={at(732, 214, 16, 16)} />
      <div
        ref={picker}
        className="abs roller"
        role="group"
        aria-label={ui.flyFrom}
        onPointerEnter={() => { paused.current = true; }}
        onPointerLeave={(event) => { paused.current = event.currentTarget.contains(document.activeElement); }}
        onFocus={() => { paused.current = true; }}
        onBlur={(event) => {
          paused.current = event.currentTarget.contains(event.relatedTarget) || event.currentTarget.matches(":hover");
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          const step = event.key === "ArrowDown" ? 1 : -1;
          const next = (active + step + CITIES.length) % CITIES.length;
          setActive(next);
          picker.current?.querySelectorAll("button")[next]?.focus();
        }}
      >
        <ul>
          {CITIES.map((option, index) => {
            let distance = index - active;
            if (distance > CITIES.length / 2) distance -= CITIES.length;
            if (distance < -CITIES.length / 2) distance += CITIES.length;
            return (
              <li
                key={option.route}
                style={{
                  transform: `translateY(calc(var(--u) * ${90 + distance * ROW}))`,
                  opacity: OPACITY[Math.abs(distance)],
                }}
              >
                <button onClick={() => setActive(index)} tabIndex={index === active ? 0 : -1} aria-pressed={index === active}>
                  {cityNames[option.route]}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="abs l10" style={{ ...at(776, 350), color: "rgba(255,255,255,.6)" }}>{ui.flyFromTo}</p>
      <svg className="globe__orbit desk" viewBox="0 0 1440 2100" aria-hidden="true">
        <path d={orbit.d} transform="translate(70 1180)" fill="none" stroke="white" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="abs globe__frame" ref={frame}>
        {!sceneReady && (
          <div className="globe__fallback" dir="ltr" role="img" aria-label={ui.globeAlt(cityNames[city.route])}>
            <Image src="/assets/globe/globe.png" alt="" fill sizes="(max-width: 1023px) 100vw, 60vw" className="contain" />
            <svg viewBox="290 1240 860 860" aria-hidden="true">
              {CITIES.map((option, index) => {
                const route = routes[option.route];
                const [x, y, width, height] = boxes[option.route];
                const [, , viewWidth, viewHeight] = route.viewBox.split(" ").map(Number);
                return (
                  <path
                    key={option.route}
                    d={route.d}
                    transform={`translate(${x} ${y}) scale(${width / viewWidth} ${height / viewHeight})`}
                    fill="none"
                    stroke="white"
                    strokeWidth={index === active ? 1.6 : 1}
                    strokeOpacity={index === active ? 0.95 : 0.35}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
              {CITIES.map((option, index) => (
                <circle key={option.route} cx={option.dot[0]} cy={option.dot[1]} r={index === active ? 4 : 2.5} fill="white" />
              ))}
              <circle cx="860" cy="1655" r="5" fill="white" />
              <text x={city.dot[0] - 8} y={city.dot[1]} textAnchor="end" dominantBaseline="central">{cityNames[city.route]}</text>
              <text x="872" y="1655" dominantBaseline="central">{ui.kochi}</text>
            </svg>
          </div>
        )}
        {loadScene && <GlobeScene active={active} ready={sceneReady} onReadyChange={setSceneReady} originName={cityNames[city.route]} destinationName={ui.kochi} regionNames={ui.globeRegions} ariaLabel={ui.globeSceneAlt} />}
      </div>
    </>
  );
}
