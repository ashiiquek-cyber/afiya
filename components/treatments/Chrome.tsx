import { at } from "@/lib/pos";
import { CONTACT } from "@/lib/specialties";

/** Global footer (Figma component 18:43). */
export function TFooter() {
  const treatments = [
    ["Cardiology", "cardiology"],
    ["Orthopaedics", "orthopaedics"],
    ["Surgical Oncology & Cancer Care", "surgical-oncology-and-cancer-care"],
    ["Gynaecology, Obstetrics & IVF", "gynaecology-obstetrics-and-ivf"],
    ["Plastic & Reconstructive", "plastic-and-reconstructive-surgery"],
    ["Ayurveda & Wellness", "ayurveda-and-wellness"],
    ["Dentistry", "dentistry"],
  ];
  return (
    <footer className="tfoot">
      <div className="abs" style={{ ...at(80, 100), display: "flex", alignItems: "center", gap: "calc(var(--u) * 16)" }}>
        <img src="/t/ui/7ca18.png" alt="" style={{ width: "calc(var(--u) * 56)", height: "calc(var(--u) * 56)", borderRadius: "50%", objectFit: "cover" }} />
        <span className="lbl" style={{ letterSpacing: "0.01em", whiteSpace: "pre" }}>{"AFIYA  MEDI-TRAVELS"}</span>
      </div>
      <p className="abs b14" style={{ ...at(80, 190, 340), opacity: 0.6, lineHeight: 1.55 }}>
        An international healthcare concierge connecting patients from the GCC, the Middle East and Europe with trusted
        medical care in Kerala, India.
      </p>
      <div className="tfoot__col" style={{ left: "calc(var(--u) * 560)" }}>
        <h4>EXPLORE</h4>
        {["About", "Why Afiya", "Patient Journey", "Hospitals & Specialists", "FAQ", "Contact"].map((x) => (
          <a key={x} href={x === "FAQ" ? "/#questions" : "/#about"}>
            {x}
          </a>
        ))}
      </div>
      <div className="tfoot__col" style={{ left: "calc(var(--u) * 840)" }}>
        <h4>TREATMENTS</h4>
        {treatments.map(([l, s]) => (
          <a key={s} href={`/treatments/${s}`}>
            {l}
          </a>
        ))}
      </div>
      <div className="tfoot__col" style={{ left: "calc(var(--u) * 1120)" }}>
        <h4>CONTACT</h4>
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}&nbsp;&nbsp;◆</a>
        <span style={{ opacity: 0.75 }}>Afiya Towers, MG Road,</span>
        <span style={{ opacity: 0.75 }}>Ernakulam, Kochi 682016</span>
        <span style={{ opacity: 0.75 }}>GCC desks: Riyadh · Dubai</span>
        <span style={{ opacity: 0.75 }}>Muscat · Kuwait City</span>
      </div>
      <div className="abs desk" style={{ ...at(80, 500, 1280, 1), background: "var(--ivory)", opacity: 0.15 }} />
      <p className="abs b14" style={{ ...at(80, 530), opacity: 0.5, whiteSpace: "pre" }}>
        {"© 2026 Afiya Medi-Travels   ·   Privacy Policy   ·   Terms & Conditions   ·   Medical disclaimer"}
      </p>
      <p className="abs b14" dir="auto" style={{ ...at(1000, 530), opacity: 0.5, whiteSpace: "pre" }}>
        {"EN  /  العربية        Instagram  ·  LinkedIn  ·  YouTube  ◆"}
      </p>
    </footer>
  );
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
        <a className="btn btn--clay" href="#book">Request a free consultation</a>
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
