"use client";

import { useEffect, useRef } from "react";
import { glaze } from "@/lib/glaze";

/**
 * Liquid glass over a framed photograph. Place it inside the frame, after an element marked
 * data-glass-view that holds the <img>. `milk` is how pale the glass edge is (0 clear, 1 white). `soft`
 * blurs the reflection in the lower part, for pictures with strong shapes along the bottom.
 * Without WebGL, or with reduced motion, the frame's own styling is what shows.
 */
export function Glaze({ milk = 0.16, soft = false }: { milk?: number; soft?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? glaze(ref.current, milk, soft) : undefined), [milk, soft]);
  return <canvas ref={ref} className="glaze" aria-hidden="true" />;
}
