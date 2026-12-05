"use client";

import { useEffect, useId, useRef } from "react";

/**
 * A piece of "liquid glass": a pill-shaped lens that bends whatever is behind its rim, with a faint colour
 * fringe. Bending needs an SVG filter inside backdrop-filter, which only Chromium draws; everywhere else the
 * element keeps the clear blur and lit rim given to .glass in the stylesheet.
 */
export function Glass({ className = "", children, hidden, frost = 2.5 }: { className?: string; children?: React.ReactNode; hidden?: boolean; frost?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = `glass-${useId().replace(/[^a-z0-9]/gi, "")}`;

  useEffect(() => {
    const el = ref.current;
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!el) return;
    const stopLight = followLight(el);
    const stopLens = brands?.some((b) => b.brand === "Chromium") ? refract(el, id, frost) : undefined;
    return () => {
      stopLight();
      stopLens?.();
    };
  }, [id, frost]);

  return (
    <span ref={ref} className={`glass ${className}`} aria-hidden={hidden || undefined}>
      {children}
    </span>
  );
}

/* Moves the light on the glass: a pool that follows the pointer, and a rim highlight that swings round as
   the page scrolls, as it would on a real pane being tilted. */
function followLight(el: HTMLElement) {
  const host = el.closest<HTMLElement>("header, a");
  let frame = 0;
  const swing = () => {
    frame = 0;
    el.style.setProperty("--swing", `${Math.round(Math.sin(window.scrollY / 260) * 55)}deg`);
  };
  const scrolled = () => {
    if (!frame) frame = requestAnimationFrame(swing);
  };
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  // A press drops a ripple into the glass at that spot.
  const press = (e: PointerEvent) => {
    if (still) return;
    const r = el.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "glass__ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.setProperty("--rx", `${e.clientX - r.left}px`);
    ripple.style.setProperty("--ry", `${e.clientY - r.top}px`);
    el.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 1150);
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) window.addEventListener("scroll", scrolled, { passive: true });
  host?.addEventListener("pointermove", move);
  host?.addEventListener("pointerdown", press);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", scrolled);
    host?.removeEventListener("pointermove", move);
    host?.removeEventListener("pointerdown", press);
  };
}

const SVG = "http://www.w3.org/2000/svg";

/* Red and green of the map say how far, and which way, each pixel reaches for the one it shows: nothing in the
   flat middle, more and more towards the rim, always inwards, as a thick rounded edge would. */
function lensMap(w: number, h: number, bevel: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const data = ctx.createImageData(w, h);
  const r = Math.min(w, h) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Distance in from the rounded outline, and the direction that points out through it.
      const px = x + 0.5, py = y + 0.5;
      const dx = px - Math.min(Math.max(px, r), w - r);
      const dy = py - Math.min(Math.max(py, r), h - r);
      const len = Math.hypot(dx, dy);
      const depth = r - len;
      const t = len && depth < bevel ? 1 - Math.max(depth, 0) / bevel : 0;
      // The profile of a rounded lens: flat across the middle, turning sharply at the very edge.
      const bend = 1 - Math.sqrt(1 - t * t);
      const i = (y * w + x) * 4;
      data.data[i] = Math.round(127.5 - (len ? dx / len : 0) * bend * 127.5);
      data.data[i + 1] = Math.round(127.5 - (len ? dy / len : 0) * bend * 127.5);
      data.data[i + 2] = 128;
      data.data[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL();
}

function refract(el: HTMLElement, id: string, frost: number) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  document.body.appendChild(svg);
  let drawn = "";

  const draw = () => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h || drawn === `${w}x${h}`) return;
    // Only a narrow rim bends, so that words behind the middle stay calm.
    const bevel = Math.min(h * 0.3, 16);
    const map = lensMap(w, h, bevel);
    if (!map) return;
    drawn = `${w}x${h}`;
    const shift = bevel * 1.8;
    // Red, green and blue bend by slightly different amounts, which leaves the fringe a thick lens has.
    const channel = (name: string, amount: number, row: string) =>
      `<feDisplacementMap in="soft" in2="map" scale="${(shift * 2 * amount).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/>` +
      `<feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
    svg.innerHTML =
      `<filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">` +
      `<feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>` +
      `<feGaussianBlur in="SourceGraphic" stdDeviation="${frost}" edgeMode="duplicate" result="soft"/>` +
      channel("r", 1.07, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0") +
      channel("g", 1, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0") +
      channel("b", 0.93, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0") +
      `<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>` +
      `</filter>`;
    el.style.backdropFilter = `url(#${id}) saturate(180%) brightness(1.04)`;
  };

  // While the piece is changing size, a plain blur stands in: a new lens each frame would stutter.
  let settle = 0;
  const resized = () => {
    if (!drawn) return draw();
    if (drawn === `${el.offsetWidth}x${el.offsetHeight}`) return;
    drawn = "changing";
    el.style.backdropFilter = "";
    window.clearTimeout(settle);
    settle = window.setTimeout(draw, 120);
  };
  const observer = new ResizeObserver(resized);
  observer.observe(el, { box: "border-box" });
  draw();
  return () => {
    observer.disconnect();
    window.clearTimeout(settle);
    svg.remove();
    el.style.backdropFilter = "";
  };
}
