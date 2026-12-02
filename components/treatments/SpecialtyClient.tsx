"use client";

import { useEffect, useRef, useState } from "react";
import { at } from "@/lib/pos";

const U = (n: number) => `calc(var(--u) * ${n})`;

/**
 * C00 — Preloader: the ring draws 0 → 360° (1.6s) around the live object while the three
 * labels fade in left → centre → right; then the panel slides up to reveal the hero.
 */
export function Preloader({ object, labels, beat = false }: { object: string; labels: string[]; beat?: boolean }) {
  const [state, setState] = useState<"on" | "leaving" | "gone">("on");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setState("gone");
    document.documentElement.style.overflow = "hidden";
    const t1 = setTimeout(() => setState("leaving"), 2000);
    const t2 = setTimeout(() => {
      setState("gone");
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("afiya:preloaded"));
    }, 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.documentElement.style.overflow = "";
    };
  }, []);
  if (state === "gone") return null;
  const pos = [{ left: U(40) }, { left: "50%", transform: "translateX(-50%)" }, { right: U(40) }];
  return (
    <div className={`pre${state === "leaving" ? " is-done" : ""}`} aria-hidden>
      <svg className="pre__ring" viewBox="0 0 262 262">
        <circle cx="131" cy="131" r="130" />
      </svg>
      <div className="pre__obj obj">
        <div className={`obj__beat${beat ? " obj__beat--on" : ""}`}>
          <img className="contain" src={object} alt="" />
        </div>
      </div>
      {labels.map((l, i) => (
        <span key={l} className="pre__lbl" style={{ ...pos[i], animationDelay: `${0.3 + i * 0.3}s` }}>
          {l}
        </span>
      ))}
    </div>
  );
}

/** C11 — Patient stories: quote changes every 7s or on tag click (fade + rise 12px); pauses on hover. */
export function Stories({ tags, attribution }: { tags: string[]; attribution: string }) {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const quote = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => !paused.current && setI((x) => (x + 1) % tags.length), 7000);
    return () => clearInterval(id);
  }, [tags.length]);
  useEffect(() => {
    const el = quote.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" });
  }, [i]);
  const base = attribution.replace(/[^·]+$/, "").trim();
  return (
    <div style={{ display: "contents" }} onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}>
      <h2 id="stories-h" className="abs lbl w60" style={at(40, 676)}>Patient stories</h2>
      <div className="abs" style={at(40, 702)} role="tablist" aria-label="Patient stories">
        {tags.map((t, k) => (
          <button key={t} role="tab" aria-selected={k === i} className={`story-tag${k === i ? " is-on" : ""}`} onClick={() => setI(k)}>
            {k === i ? `→  ${t}` : t}
          </button>
        ))}
      </div>
      <div className="abs" style={at(820, 620, 560)} ref={quote} aria-live="polite">
        <p className="m24">“[Patient quote, collected with written consent: two to four sentences about the care, the team and the trip.]”</p>
        <p className="b14 w60" style={{ marginTop: U(20) }}>{`${base} ${tags[i]}`}</p>
      </div>
      <button className="abs story-dial" style={at(40, 540, 104, 104)} onClick={() => setI((x) => (x - 1 + tags.length) % tags.length)} aria-label="Previous patient story">
        <svg viewBox="0 0 104 104" aria-hidden>
          <circle cx="52" cy="52" r="51" className="story-dial__track" />
          <circle key={i} cx="52" cy="52" r="51" className="story-dial__ring" pathLength={1} />
        </svg>
        <span aria-hidden>←</span>
      </button>
      <p className="abs lbl w60" style={at(1359, 850)}>{`0${i + 1} / 0${tags.length}`}</p>
    </div>
  );
}

/** C14 — Booking form. Submits to WhatsApp with the details prefilled (no backend in this build). */
export function BookingForm({ specialty }: { specialty: string }) {
  const [who, setWho] = useState("Myself");
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = `Hello Afiya — ${specialty}. For: ${who}. Name: ${f.get("name")}. WhatsApp: ${f.get("phone")}. ${f.get("msg") || ""}`;
    window.open(`https://wa.me/918606319909?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setSent(true);
  };
  if (sent)
    return (
      <div className="abs fl" style={at(720, 256, 680)} role="status">
        <p className="m24">Thank you. Your message is ready in WhatsApp — send it and a coordinator will reply within 24 hours.</p>
        <button className="btn btn--glass" style={{ marginTop: U(24) }} onClick={() => setSent(false)}>Edit details</button>
      </div>
    );
  return (
    <form className="abs fl" style={at(720, 256, 680, 400)} onSubmit={submit}>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="lbl w60">Who is the treatment for?</legend>
        <div style={{ display: "flex", gap: U(70), marginTop: U(14), flexWrap: "wrap" }}>
          {["Myself", "A family member", "Someone else"].map((w) => (
            <label key={w} className="radio">
              <input type="radio" name="who" value={w} checked={who === w} onChange={() => setWho(w)} />
              <i />
              {w}
            </label>
          ))}
        </div>
      </fieldset>
      <input className="field" style={{ ...at(0, 84, 330, 56) }} name="name" placeholder="Full name" autoComplete="name" required aria-label="Full name" />
      <input className="field" style={{ ...at(350, 84, 330, 56) }} name="phone" placeholder="WhatsApp number" autoComplete="tel" inputMode="tel" required aria-label="WhatsApp number" />
      <textarea className="field" style={{ ...at(0, 160, 680, 128) }} name="msg" placeholder="What would you like help with? (optional)" aria-label="What would you like help with? (optional)" />
      <p className="abs lbl" style={{ ...at(0, 332), color: "rgba(255,255,255,.55)", fontWeight: 400, lineHeight: 1.5 }}>
        We reply within 24 hours on WhatsApp or email.
        <br />
        Your details are only used to plan your care.
      </p>
      <button className="submit" style={at(616, 320)} type="submit" aria-label="Send request">
        <span>→</span>
      </button>
    </form>
  );
}
