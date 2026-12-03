"use client";

import { useEffect, useRef, useState } from "react";
import { at } from "@/lib/pos";
import { getT } from "@/lib/tcopy";
import type { Lang } from "@/lib/lang";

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
  const pos = [{ insetInlineStart: U(40) }, { left: "50%", transform: "translateX(-50%)" }, { insetInlineEnd: U(40) }];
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
export function Stories({ tags, attribution, lang = "en" }: { tags: string[]; attribution: string; lang?: Lang }) {
  const tt = getT(lang);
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
      <h2 id="stories-h" className="abs lbl w60" style={at(40, 676)}>{tt.storiesH}</h2>
      <div className="abs" style={at(40, 702)} role="tablist" aria-label={tt.storiesH}>
        {tags.map((t, k) => (
          <button key={t} role="tab" aria-selected={k === i} className={`story-tag${k === i ? " is-on" : ""}`} onClick={() => setI(k)}>
            {k === i ? `${lang === "ar" ? "←" : "→"}  ${t}` : t}
          </button>
        ))}
      </div>
      <div className="abs" style={at(820, 620, 560)} ref={quote} aria-live="polite">
        <p className="m24">{tt.storyQuote}</p>
        <p className="b14 w60" style={{ marginTop: U(20) }}>{`${base} ${tags[i]}`}</p>
      </div>
      <button className="abs story-dial" style={at(40, 540, 104, 104)} onClick={() => setI((x) => (x - 1 + tags.length) % tags.length)} aria-label={tt.prevStory}>
        <svg viewBox="0 0 104 104" aria-hidden>
          <circle cx="52" cy="52" r="51" className="story-dial__track" />
          <circle key={i} cx="52" cy="52" r="51" className="story-dial__ring" pathLength={1} />
        </svg>
        <span aria-hidden>{lang === "ar" ? "→" : "←"}</span>
      </button>
      <p className="abs lbl w60" style={at(1359, 850)}>{`0${i + 1} / 0${tags.length}`}</p>
    </div>
  );
}

/** C14 — Booking form. Submits to WhatsApp with the details prefilled (no backend in this build). */
export function BookingForm({ specialty, lang = "en" }: { specialty: string; lang?: Lang }) {
  const tt = getT(lang).form;
  const whoValues = getT(lang).whoValues;
  const [who, setWho] = useState(whoValues[0]);
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = tt.wa(specialty, who, String(f.get("name")), String(f.get("phone")), String(f.get("msg") || ""));
    window.open(`https://wa.me/918606319909?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setSent(true);
  };
  if (sent)
    return (
      <div className="abs fl" style={at(720, 256, 680)} role="status">
        <p className="m24">{tt.thanks}</p>
        <button className="btn btn--glass" style={{ marginTop: U(24) }} onClick={() => setSent(false)}>{tt.edit}</button>
      </div>
    );
  return (
    <form className="abs fl" style={at(720, 256, 680, 400)} onSubmit={submit}>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="lbl w60">{tt.who}</legend>
        <div style={{ display: "flex", gap: U(70), marginTop: U(14), flexWrap: "wrap" }}>
          {whoValues.map((w) => (
            <label key={w} className="radio">
              <input type="radio" name="who" value={w} checked={who === w} onChange={() => setWho(w)} />
              <i />
              {w}
            </label>
          ))}
        </div>
      </fieldset>
      <input className="field" style={{ ...at(0, 84, 330, 56) }} name="name" placeholder={tt.name} autoComplete="name" required aria-label={tt.name} />
      <input className="field" style={{ ...at(350, 84, 330, 56) }} name="phone" placeholder={tt.phone} autoComplete="tel" inputMode="tel" required aria-label={tt.phone} />
      <textarea className="field" style={{ ...at(0, 160, 680, 128) }} name="msg" placeholder={tt.msg} aria-label={tt.msg} />
      <p className="abs lbl" style={{ ...at(0, 332), color: "rgba(255,255,255,.55)", fontWeight: 400, lineHeight: 1.5 }}>
        {tt.note1}
        <br />
        {tt.note2}
      </p>
      <button className="submit" style={at(616, 320)} type="submit" aria-label={tt.send}>
        <span>{lang === "ar" ? "←" : "→"}</span>
      </button>
    </form>
  );
}
