"use client";

import { useEffect, useState } from "react";

type Item = { q: string; a: string };

/** Accordion used by "What is arranged for you" and "Questions patients ask". One item open at a time. */
export function Accordion({
  items,
  titleClass,
  className,
  style,
  headingLevel = "h3",
}: {
  items: Item[];
  titleClass: string;
  className: string;
  style?: React.CSSProperties;
  headingLevel?: "h3" | "p";
}) {
  const [open, setOpen] = useState(0);
  const Heading = headingLevel;
  return (
    <div className={`abs acc ${className}`} style={style}>
      {items.map((it, i) => {
        const isOpen = open === i;
        const id = `${className}-${i}`;
        return (
          <div key={it.q} className={`acc__item${isOpen ? " is-open" : ""}`} data-reveal="fade">
            <Heading>
              <button
                className="acc__head"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className={titleClass}>{it.q}</span>
                <img src={isOpen ? "/assets/icons/minus.svg" : "/assets/icons/plus.svg"} alt="" />
              </button>
            </Heading>
            <div className="acc__body" id={id} role="region" aria-hidden={!isOpen}>
              <div>
                <p className="b12">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A live 24-hour clock for one place. */
export function LocalClock({ timeZone, className, style }: { timeZone: string; className?: string; style?: React.CSSProperties }) {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [timeZone]);
  return (
    <time className={className} style={style} suppressHydrationWarning>
      {t}
    </time>
  );
}
