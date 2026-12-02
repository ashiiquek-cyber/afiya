import { at } from "@/lib/pos";
import { CONTACT } from "@/lib/specialties";
import { GlobeFooter } from "@/components/Sections";

/** Global footer — the home page's globe footer, shared so every page ends the same way. */
export function TFooter() {
  return <GlobeFooter />;
}

/** Closing consultation CTA (Figma component 18:62). */
export function CtaBand() {
  return (
    <section className="tband" aria-labelledby="band-h">
      <img className="abs tband__glow" src="/t/ui/cc6ae.svg" alt="" />
      <h2 id="band-h" className="abs" style={{ ...at(80, 220, 1000), fontSize: "calc(var(--u) * 60)", fontWeight: 500, lineHeight: 1.06, letterSpacing: "-0.025em" }} data-t-rise>
        <span className="mask"><span>Find the right treatment</span></span>
        <span className="mask"><span>with the right guidance.</span></span>
      </h2>
      <p className="abs" style={{ ...at(84, 460, 520), fontSize: "calc(var(--u) * 20)", lineHeight: 1.55, opacity: 0.8 }}>
        Tell us what you need. Our team will help you understand the next steps.
      </p>
      <div className="abs" style={{ ...at(84, 560), display: "flex", gap: "calc(var(--u) * 20)", flexWrap: "wrap" }}>
        <a className="btn btn--clay" href={`mailto:${CONTACT.email}?subject=Free%20treatment%20consultation`}>Request a free consultation</a>
        <a className="btn btn--glass" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
      </div>
      <dl className="abs" style={{ ...at(1040, 440), display: "flex", flexDirection: "column", gap: "calc(var(--u) * 20)", margin: 0 }}>
        {[
          ["Response", "Usually within 24 hours"],
          ["Languages", "العربية  ·  English"],
          ["Email", CONTACT.email],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="lbl" style={{ color: "var(--teal-light)", textTransform: "uppercase", lineHeight: 1.2 }}>{k}</dt>
            <dd style={{ margin: "calc(var(--u) * 4) 0 0", fontSize: "calc(var(--u) * 16)", lineHeight: 1.6, whiteSpace: "pre" }} dir="auto">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
