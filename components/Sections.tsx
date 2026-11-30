import Image from "next/image";
import { at } from "@/lib/pos";
import { svgPath } from "@/lib/svg";
import {
  ABOUT_PILLARS, ARRANGED, CITIES, DOCTORS, EMAIL, FAQ, FEATURED, HOSPITAL_CITIES, JOURNEYS, MAP_POINTS,
  PHONE_LABEL, PLACES, ROUTE_BOXES, SPECIALTIES, STAGES, WHATSAPP_URL, slugify,
} from "@/lib/content";
import { Accordion, KochiClock } from "./Interactive";
import { GlobeRoller } from "./Globe";

/** Masked lines that rise into place (headline reveal). */
function Lines({ lines, className }: { lines: string[]; className: string }) {
  return (
    <>
      {lines.map((l) => (
        <span key={l} className={`mask ${className}`}>
          <span data-line>{l}</span>
        </span>
      ))}
    </>
  );
}

// Code 128B bar/space module pairs for "AFIYA" (Start B + AFIYA + checksum 8 + Stop)
const BARCODE_PAIRS: readonly [number, number][] = [
  [2, 1], [1, 2], [1, 4], [1, 1], [1, 3], [2, 3], [1, 3], [2, 1], [1, 3],
  [1, 3], [2, 3], [1, 1], [3, 1], [1, 2], [3, 1], [1, 1], [1, 3], [2, 3],
  [1, 3], [1, 2], [2, 2], [2, 3], [3, 1], [1, 1], [2, 0],
];

const Barcode = ({ x = 1192, y = 22 }: { x?: number; y?: number }) => (
  <span className="barcode" aria-hidden style={at(x, y)}>
    {BARCODE_PAIRS.map(([bar, space], i) => (
      <i
        key={i}
        style={{
          height: `calc(var(--u) * ${(bar * 1.38).toFixed(2)})`,
          marginBottom: space ? `calc(var(--u) * ${(space * 1.38).toFixed(2)})` : undefined,
        }}
      />
    ))}
  </span>
);

export function FloatingPill() {
  return (
    <div className="pill-wrap">
    <a className="pill" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-magnetic>
      <span className="pill__label">WhatsApp a coordinator</span>
      <span className="pill__icon">
        <img src="/assets/icons/arrow-up-right.svg" alt="" />
      </span>
    </a>
    </div>
  );
}

/* -------------------------------------------- 01 Hero + 02 Through the window */
export function Intro() {
  return (
    <div className="intro" id="top" data-nav="light">
      {/* 02 — revealed as the camera flies through the window */}
      <section className="stage clouds" aria-hidden>
        <div className="abs clouds__sea" data-clouds-sea>
          <Image src="/assets/scenes/sea-of-clouds.png" alt="" fill sizes="110vw" className="cover" priority />
        </div>
        <div className="abs clouds__sky">
          <Image src="/assets/scenes/sky-plate.png" alt="" fill sizes="100vw" className="cover" />
        </div>
        <div className="abs clouds__frame" data-clouds-frame>
          <Image src="/assets/scenes/window-frame.png" alt="" fill sizes="320vw" className="cover" priority />
        </div>
        <p className="abs clouds__mark d44" data-clouds-mark>
          Afiya
        </p>
      </section>

      {/* 01 — cabin window */}
      <section className="stage hero" data-hero>
        <div className="abs hero__window" data-hero-window>
          <Image
            src="/assets/hero/cabin-window.png"
            alt="View of the sky through an aircraft cabin window"
            fill
            sizes="100vw"
            className="cover"
            priority
          />
        </div>
        <div className="abs hero__shade" />
        <p className="abs hero__mark d30" data-hero-mark aria-hidden>
          Afiya
        </p>
        <h1 style={{ display: "contents" }}>
          <span className="abs hero__h1a white" style={at(96, 156)} data-hero-fade>
            <Lines lines={["Treatment", "in Kerala"]} className="d72" />
          </span>
          <span className="sr-only">. </span>
          <span className="abs hero__h1b white right" style={at(1344, 540)} data-hero-fade>
            <Lines lines={["Every detail", "arranged"]} className="d72" />
          </span>
        </h1>
        <p className="abs hero__sub h24 white" style={at(96, 640)} data-hero-fade data-hero-copy>
          Your journey
          <br />
          to care in
          <br />
          Kerala
        </p>
        <p className="abs hero__intro b12" style={{ ...at(96, 740, 300), color: "rgba(255,255,255,.85)" }} data-hero-fade data-hero-copy>
          Afiya Medi-Travels arranges treatment at accredited hospitals in Kerala for patients from the Gulf and Europe,
          along with the visa, flights, stay and recovery around it.
        </p>
        <div className="hero__scroll" data-hero-fade data-hero-copy>
          <span className="abs" style={{ ...at(996, 740, 348, 1), background: "rgba(255,255,255,.35)" }} />
          <img className="abs" src="/assets/icons/plane.svg" alt="" style={at(996, 752, 14, 14)} />
          <span className="abs l10 white" style={at(1020, 754)}>
            Scroll down
          </span>
          <span className="abs l10 white right" style={at(1344, 754)}>
            To start the journey
          </span>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------- 03 About */
export function About() {
  return (
    <section className="stage about" id="about" data-nav="light" aria-labelledby="about-h">
      <div className="abs about__sky" data-parallax="0.15">
        <Image src="/assets/scenes/sky-plate.png" alt="" fill sizes="100vw" className="cover" />
      </div>
      <div className="abs about__blend" />
      <h2 id="about-h" className="sr-only">
        A medical travel company based in Kochi, Kerala
      </h2>
      <p className="abs lead white" style={at(361, 163, 744)} data-reveal="words">
        Afiya Medi-Travels is a Kerala-based medical travel company connecting patients from across the world with
        accredited hospitals in Kerala. We provide comprehensive assistance with medical appointments, travel
        arrangements, accommodation, and other essential services, ensuring a seamless and comfortable healthcare journey
        from arrival to recovery.
      </p>
      <img className="abs sp" src="/assets/icons/logo-mark.svg" alt="" style={at(96, 720, 40, 40)} data-reveal="up" />
      <p className="abs l10" style={at(276, 722)} data-reveal="up">
        Afiya Medi-Travels
        <br />
        <span style={{ display: "inline-block", marginTop: "calc(var(--u) * 2)" }}>Medical travel to Kerala</span>
      </p>
      {ABOUT_PILLARS.map((p) => (
        <div key={p.body} className="abs" style={at(p.x, p.y, 288)} data-reveal="up">
          <h3 className="h24">
            {p.title[0]}
            <br />
            {p.title[1]}
          </h3>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 36)", color: "rgba(49,39,38,.85)" }}>
            {p.body}
          </p>
        </div>
      ))}
    </section>
  );
}

/* ------------------------------------------------ 04 Fly to + 05 Journey */
export function Flight() {
  return (
    <div id="journey">
      <section className="stage flyto" data-nav="ink" data-flyto aria-label="Fly to Kerala">
        <p className="abs d128" style={at(96, 330)} data-split-left>
          Fly to
        </p>
        <p className="abs d128" style={at(861, 330)} data-split-right>
          Kerala
        </p>
        <p className="abs h24" style={at(96, 500)} data-reveal="up">
          Flights
          <br />
          planned around
          <br />
          your treatment
        </p>
        <div className="abs" style={at(996, 560, 348)} data-reveal="up">
          <p className="l10" style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Cochin International</span>
            <span>COK</span>
          </p>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 28)", width: "calc(var(--u) * 300)" }}>
            Afiya coordinates every step of your care, from preliminary reports to recovery at home. Through our network
            of accredited Hospitals and highly experienced senior Doctors we ensure clear, informed treatment decisions in
            Arabic or English.
          </p>
        </div>
      </section>

      <section className="stage journey" data-nav="ink" data-journey aria-labelledby="journey-h">
        <div className="abs aircraft" data-aircraft>
          <Image
            src="/assets/scenes/aircraft.png"
            alt="An aircraft seen from above"
            fill
            sizes="(max-width: 1023px) 100vw, 70vw"
            className="contain"
            data-aircraft-photo
          />
          <Image
            src="/assets/scenes/aircraft-blueprint.png"
            alt=""
            fill
            sizes="(max-width: 1023px) 100vw, 70vw"
            className="contain blueprint"
            data-aircraft-blueprint
          />
        </div>
        <h2 id="journey-h" className="abs" style={at(96, 110)} data-journey-copy>
          <span className="h24" style={{ display: "block" }}>
            From your city
          </span>
          <span className="d72" style={{ display: "block", marginTop: "calc(var(--u) * 8)" }}>
            to Kochi
          </span>
          <span className="sr-only">, and home again</span>
        </h2>
        <div className="abs" style={at(996, 110, 300)} data-journey-copy>
          <p className="h24" aria-hidden>
            and home
            <br />
            again
          </p>
          <p className="l10" style={{ marginTop: "calc(var(--u) * 42)" }}>
            What Afiya arranges
            <br />
            at each stage
          </p>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 24)" }}>
            From the first report to follow-up at home. Afiya is not a hospital: we work with accredited hospitals in
            Kerala so you can choose your treatment with clear information, in Arabic or English.
          </p>
        </div>
        <div className="facts">
          {STAGES.map((s) => (
            <div key={s.k} className="abs" style={at(s.x, s.y, 160)} data-stage>
              <h3 className="l10 mute">{s.k}</h3>
              <p className="l10 wrap" style={{ marginTop: "calc(var(--u) * 4)" }}>
                {s.v}
              </p>
            </div>
          ))}
          <div className="abs" style={at(96, 790, 360)} data-stage>
            <p className="l10 mute">Arranged for you</p>
            <dl
              className="l10"
              style={{
                display: "grid",
                gridTemplateColumns: "calc(var(--u) * 180) 1fr",
                rowGap: "calc(var(--u) * 4)",
                marginTop: "calc(var(--u) * 10)",
              }}
            >
              <dt>Languages</dt>
              <dd style={{ margin: 0 }}>Arabic · English</dd>
              <dt>Specialties</dt>
              <dd style={{ margin: 0 }}>25+</dd>
              <dt>Companion</dt>
              <dd style={{ margin: 0 }}>Visa, travel and stay</dd>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------- 06 Arranged */
export function Arranged() {
  return (
    <section className="stage arranged" id="arranged" data-nav="ink" aria-labelledby="arranged-h">
      <h2 id="arranged-h" className="abs l10" style={at(96, 120)}>
        What is arranged for you
      </h2>
      <div className="rule" style={at(96, 150, 504)} data-rule />
      <div className="abs arranged__photo" data-reveal="clip">
        <Image
          src="/assets/photos/consultation.png"
          alt="A doctor in consultation with a patient and his family"
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="cover"
          data-inner
        />
      </div>
      <Accordion items={ARRANGED} titleClass="h24" className="arranged-acc" />
      <div className="infobar">
        <div className="rule desk" style={at(96, 960, 1248)} data-rule />
        <p className="abs l10" style={at(96, 976)}>
          Specialties
          <br />
          25+
        </p>
        <p className="abs l10" style={at(636, 976)}>
          Based in
          <br />
          Kochi, Kerala, India
        </p>
        <p className="abs l10" style={at(996, 976)}>
          Local time in Kochi
        </p>
        <KochiClock className="abs d48" style={at(1183, 972)} />
      </div>
    </section>
  );
}

/* ----------------------------------------------------- 08 Treatments */
export function Treatments() {
  return (
    <section className="stage treat" id="specialties" data-nav="ink" aria-labelledby="treat-h">
      <p className="abs l10" style={at(96, 120)}>
        Treatments
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <h2 id="treat-h" className="abs" style={at(96, 190)}>
        <Lines lines={["25+"]} className="d128" />
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 13)" }}>
          <span data-line>specialties</span>
        </span>
        <span className="sr-only"> at accredited hospitals in Kerala</span>
      </h2>
      <div className="abs" style={at(996, 200, 300)} data-reveal="up">
        <p className="h24">
          Packages personalised
          <br />
          from different hospitals
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 28)" }}>
          We curate customized treatment packages from accredited hospitals, with specialized care in cardiology,
          orthopaedics, oncology, IVF and more. Choose a specialty to see how care is arranged.
        </p>
      </div>
      <div className="row-scroll">
        {FEATURED.map((f) => (
          <a key={f.slug} href={`/treatments/${f.slug}`} className="tcard" style={{ left: `calc(var(--u) * ${f.x})` }} data-reveal="window">
            <span className="abs porthole">
              <span className="porthole__glass">
                <Image src={f.img} alt={f.alt} fill sizes="(max-width: 1023px) 240px, 20vw" className="cover" />
              </span>
            </span>
            <span className="abs h24" style={at(0, 456)}>
              {f.name}
            </span>
            <span className="abs b12" style={{ ...at(0, 522, 260), color: "rgba(49,39,38,.8)" }}>
              {f.body}
            </span>
            <span className="abs l10" style={{ ...at(0, 566), display: "flex", gap: "calc(var(--u) * 54)", alignItems: "center" }}>
              View treatment
              <img className="arrow" src="/assets/icons/arrow.svg" alt="" />
            </span>
          </a>
        ))}
      </div>
      <div className="rule" style={at(96, 1140, 1248)} data-rule />
      <a href="/treatments" className="abs l10 ulink" style={at(96, 1160)}>
        All specialties
      </a>
      <a href="#departures" className="abs l10 mute right desk" style={at(1344, 1160)}>
        Departures board below
      </a>
    </section>
  );
}

/* ----------------------------------------------------- 09 Departures */
export function Departures() {
  const cols = [SPECIALTIES.slice(0, 13), SPECIALTIES.slice(13)];
  return (
    <section className="stage dep" id="departures" data-nav="light" aria-labelledby="dep-h">
      <h2 id="dep-h" className="abs d72 white" style={at(96, 110)}>
        <Lines lines={["Departures to care"]} className="" />
      </h2>
      <div className="abs white" style={at(996, 110, 300)} data-reveal="up">
        <p className="h24">
          Every specialty
          <br />
          at partner hospitals
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 22)", color: "rgba(255,255,255,.75)" }}>
          All specialties are arranged at accredited partner hospitals in Kerala, with reports reviewed before you travel.
        </p>
      </div>
      <div className="abs board" data-board>
        {cols.map((col, c) => (
          <div key={c} className="board__col" style={{ left: `calc(var(--u) * ${c === 0 ? 23 : 636})` }}>
            <p className="board__head l10" aria-hidden>
              <span style={{ width: "calc(var(--u) * 56)" }}>No.</span>
              <span style={{ flex: 1 }}>Specialty</span>
              <span style={{ paddingRight: "calc(var(--u) * 16)" }}>To</span>
            </p>
            <ol start={c * 13 + 1}>
              {col.map((s, i) => {
                const n = String(c * 13 + i + 1).padStart(2, "0");
                return (
                  <li key={s}>
                    <a className="board__row" href={`/treatments/${slugify(s)}`} data-flap>
                      <span className="board__no" aria-hidden>
                        {n}
                      </span>
                      <span className="board__name" data-flap-text={s.toUpperCase()}>
                        {s.toUpperCase()}
                      </span>
                      <span className="board__to" aria-hidden>
                        COK
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="abs l10 ulink" style={{ ...at(96, 1030), color: "rgba(255,255,255,.7)" }}>
        Ask about any specialty on WhatsApp
      </a>
    </section>
  );
}

/* ------------------------------------------------------ 10 Hospitals */
export function Hospitals() {
  const kerala = svgPath("assets/map/kerala.svg");
  return (
    <section className="stage hosp" id="hospitals" data-nav="ink" aria-labelledby="hosp-h">
      <h2 id="hosp-h" className="abs" style={at(96, 110)}>
        <Lines lines={["Partner hospitals"]} className="d72" />
        <span className="h24" style={{ display: "block", marginTop: "calc(var(--u) * 17)" }} data-reveal="up">
          in Kerala
        </span>
      </h2>
      <p className="abs b12" style={at(96, 250, 300)} data-reveal="up">
        Accredited hospitals with departments for international patients, chosen for your treatment.
      </p>
      <div className="abs hosp__map" data-map>
        <svg viewBox={kerala.viewBox} width="100%" height="100%" preserveAspectRatio="none" style={{ overflow: "visible" }} role="img" aria-label="Chart of the Kerala coast marking Kozhikode, Kochi, Alappuzha, Munnar and Thiruvananthapuram">
          <path d={kerala.d} fill="#dccbb2" stroke="rgba(49,39,38,.38)" strokeWidth="1.2" data-map-outline />
        </svg>
        {MAP_POINTS.map((p) => (
          <div key={p.label} data-map-point>
            <span
              className={`dot ${p.kind === "city" ? "dot--city" : "dot--stay"}`}
              style={at(p.dot[0] - 409, p.dot[1] - 215)}
            />
            <span className={`lead-line${p.side === "right" ? " ltr" : ""}`} style={at(p.line[0] - 409, p.line[1] - 215)} />
            <span className="abs l10 maplabel" style={at(p.text[0] - 409, p.text[1] - 215)}>
              {p.label}
            </span>
          </div>
        ))}
      </div>
      <p className="abs l10 desk" style={{ ...at(96, 840), display: "flex", alignItems: "center", gap: "calc(var(--u) * 24)" }} data-reveal="up">
        Hospital city <span className="dot dot--city-legend" style={{ position: "relative" }} />
        <span style={{ marginLeft: "calc(var(--u) * 6)" }}>Recovery stay</span>
        <span className="dot dot--stay" style={{ position: "relative" }} />
      </p>
      <p className="abs l10" style={at(996, 330)}>
        Hospital cities
      </p>
      <div className="rule" style={at(996, 356, 348)} data-rule />
      {HOSPITAL_CITIES.map((h) => (
        <div key={h.city} className="abs" style={at(996, h.y, 348, 120)} data-reveal="up">
          <h3 className="h24">{h.city}</h3>
          <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 16)" }}>
            [Partner hospital name]
          </p>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 8)", color: "rgba(49,39,38,.8)" }}>
            International patient department
          </p>
          <div className="rule" style={{ left: 0, top: "calc(var(--u) * 100)", width: "100%" }} data-rule />
        </div>
      ))}
      <p className="abs l10 wrap" style={{ ...at(996, 760, 300), color: "rgba(49,39,38,.5)" }}>
        Hospital names, logos and accreditations to be added by Afiya.
      </p>
    </section>
  );
}

/* ---------------------------------------------------- 11 Specialists */
export function Specialists() {
  return (
    <section className="stage spec" id="doctors" data-nav="ink" aria-labelledby="spec-h">
      <p className="abs l10" style={at(96, 120)}>
        Specialists
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <h2 id="spec-h" className="abs" style={at(96, 190)}>
        <span className="h24" style={{ display: "block" }} data-reveal="up">
          Specialists at
        </span>
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 8)" }}>
          <span data-line>partner hospitals</span>
        </span>
      </h2>
      <p className="abs b12" style={at(996, 196, 300)} data-reveal="up">
        Consultants at our partner hospitals review your reports before you travel.
      </p>
      <div className="row-scroll">
        {DOCTORS.map((d, i) => (
          <article key={d.img} className="doc" style={{ left: `calc(var(--u) * ${d.x})` }} data-reveal="up">
            <div className="doc__photo">
              <Image src={d.img} alt="Stand-in photo of a specialist" fill sizes="(max-width: 1023px) 240px, 20vw" className="cover" />
            </div>
            <h3 className="h24" style={{ marginTop: "calc(var(--u) * 28)" }}>
              [Doctor name]
            </h3>
            <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 14)" }}>
              [Specialty]
            </p>
            <p className="b12" style={{ marginTop: "calc(var(--u) * 8)", color: "rgba(49,39,38,.8)" }}>
              [Partner hospital, city]
            </p>
            <span className="sr-only">{i + 1}</span>
          </article>
        ))}
      </div>
      <p className="abs l10 wrap" style={{ ...at(96, 920), color: "rgba(49,39,38,.5)" }}>
        Names and photographs to be confirmed with each partner hospital before publishing.
      </p>
    </section>
  );
}

/* -------------------------------------------------------- 12 Recover */
export function Recover() {
  return (
    <section className="stage recover" id="recovery" data-nav="ink" aria-labelledby="rec-h">
      <h2 id="rec-h" style={{ display: "contents" }}>
        <span className="abs d104" style={at(96, 110)} data-split-left>
          Recover
        </span>
        <span className="abs d104" style={at(820, 110)} data-split-right>
          in Kerala
        </span>
      </h2>
      <p className="abs h24" style={at(96, 270)} data-reveal="up">
        Quiet stays near your
        <br />
        hospital, and time beside
        <br />
        the backwaters
      </p>
      <p className="abs b12" style={at(996, 276, 300)} data-reveal="up">
        Ayurveda only when your specialist approves it, and time beside the backwaters before you fly home.
      </p>
      <p className="abs l10 wrap" style={{ ...at(96, 410), color: "rgba(49,39,38,.55)" }}>
        All recovery activities are planned only with your treating specialist’s approval.
      </p>
      <div className="abs cabin-wall" />
      <div className="rule desk" style={{ ...at(0, 430, 1440), background: "rgba(49,39,38,.1)" }} />
      <div className="rule desk" style={{ ...at(0, 899, 1440), background: "rgba(49,39,38,.1)" }} />
      <div className="row-scroll">
        {PLACES.map((p) => (
          <div key={p.name} className="abs" style={at(p.x, 480, 200, 380)} data-reveal="cwin">
            <div className="cwin" style={{ left: 0, top: 0 }}>
              <div className="cwin__view">
                <Image src={p.img} alt={p.alt} fill sizes="(max-width: 1023px) 200px, 14vw" className="cover" data-parallax-img />
              </div>
            </div>
            <h3 className="abs l10" style={at(0, 304)}>
              {p.name}
            </h3>
            <p className="abs l10" style={{ ...at(p.cx - p.x, 304), color: "rgba(49,39,38,.5)" }}>
              {p.coord}
            </p>
            <p className="abs b12" style={{ ...at(0, 326, 200), color: "rgba(49,39,38,.8)" }}>
              {p.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------- 13 Plan your trip */
export function PlanTrip() {
  return (
    <section className="stage plan" id="plan" data-nav="light" aria-labelledby="plan-h">
      <h2 id="plan-h" className="abs d72 white" style={at(96, 110)}>
        <Lines lines={["Plan your trip"]} className="" />
      </h2>
      <div className="abs white" style={at(996, 110, 300)} data-reveal="up">
        <p className="h24">
          Private road journeys
          <br />
          through Kerala
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 22)", color: "rgba(255,255,255,.75)" }}>
          Airport pickup at Kochi, a private AC vehicle and hotels, arranged by the same team that arranges medical travel.
        </p>
      </div>
      {JOURNEYS.map((j, i) => (
        <a
          key={j.name}
          className="pass"
          style={{ top: `calc(var(--u) * ${330 + i * 200})` }}
          href={`${WHATSAPP_URL}%2C%20I%27d%20like%20to%20ask%20about%20${encodeURIComponent(j.name)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="pass"
        >
          <span className="abs l10 mute" style={at(28, 24)}>
            Journey
          </span>
          <h3 className="abs d32" style={at(28, 44)}>
            {j.name}
          </h3>
          <span className="abs l10" style={at(28, 96)}>
            {j.length}
          </span>
          <span className="abs l10 mute" style={at(420, 24)}>
            Route
          </span>
          <span className="abs b14 pass__route" style={at(420, 52)}>
            {j.route.map((r, k) => (
              <span key={k} style={{ display: "contents" }}>
                <span>{r}</span>
                {k < j.route.length - 1 && <img className="plane" src="/assets/icons/plane-route.svg" alt="" />}
              </span>
            ))}
          </span>
          <span className="abs l10 mute" style={at(420, 96)}>
            Includes
          </span>
          <span className="abs b12" style={at(420, 114, 560)}>
            Hotels · daily breakfast · private AC vehicle · airport transfers · sightseeing as per itinerary
          </span>
          <span className="perf" />
          <span className="abs l10 mute" style={at(1024, 24)}>
            Enquire about
            <br />
            this journey
          </span>
          <img className="abs" src="/assets/icons/arrow-pass.svg" alt="" style={at(1024, 64, 14, 14)} />
          <span className="abs l10" style={{ ...at(1024, 130), color: "rgba(49,39,38,.4)" }}>
            No prices shown
          </span>
          <Barcode />
        </a>
      ))}
    </section>
  );
}

/* --------------------------------------------- 14 Founder + patient stories */
export function Founder() {
  return (
    <section className="stage founder" id="stories" data-nav="ink" aria-labelledby="stories-h">
      <p className="abs l10" style={at(96, 120)}>
        About Afiya
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <div className="abs" style={at(96, 190)}>
        <p className="h24" data-reveal="up">
          A medical travel company
        </p>
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 8)" }}>
          <span data-line>based in Kochi</span>
        </span>
      </div>
      <p className="abs b12" style={at(96, 340, 340)} data-reveal="up">
        Afiya is not a hospital. We work with hospitals so you can choose your treatment with clear information, in Arabic
        or English.
      </p>
      <div className="abs" style={{ ...at(96, 410, 348, 420), borderRadius: "calc(var(--u) * 4)", overflow: "hidden" }} data-reveal="clip">
        <Image src="/assets/photos/team.png" alt="Stand-in photo of a surgical team" fill sizes="(max-width: 1023px) 100vw, 25vw" className="cover" data-inner />
      </div>
      <div className="abs" style={at(636, 410, 708)} data-reveal="up">
        <p className="h24">Abdhul Shafeeq N M</p>
        <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 12)" }}>
          Founder
        </p>
        <blockquote className="d28" style={{ margin: "calc(var(--u) * 32) 0 0", width: "calc(var(--u) * 620)", maxWidth: "100%" }}>
          “[A short note from the founder, two or three sentences.]”
        </blockquote>
      </div>
      <div className="rule" style={at(636, 650, 708)} data-rule />
      <div className="abs" style={at(636, 676, 520)} data-reveal="up">
        <h2 id="stories-h" className="l10">
          Patient stories
        </h2>
        <blockquote className="b16" style={{ margin: "calc(var(--u) * 16) 0 0" }}>
          “[Patient story: two or three sentences in the patient’s own words.]”
        </blockquote>
        <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 32)" }}>
          [Patient name] · [Country] · [Treatment]
        </p>
        <p className="l10" style={{ marginTop: "calc(var(--u) * 18)", color: "rgba(49,39,38,.45)" }}>
          Stories are published only with each patient’s written consent.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ 15 Questions */
export function Questions() {
  return (
    <section className="stage faq" id="questions" data-nav="ink" aria-labelledby="faq-h">
      <h2 id="faq-h" className="abs" style={at(96, 110)}>
        <Lines lines={["Questions"]} className="d72" />
        <span className="h24" style={{ display: "block", marginTop: "calc(var(--u) * 17)" }} data-reveal="up">
          patients ask
        </span>
      </h2>
      <p className="abs b12" style={at(96, 240, 300)} data-reveal="up">
        Still unsure?{" "}
        <a className="ulink" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          Send your question on WhatsApp
        </a>
        , in Arabic or English.
      </p>
      <Accordion items={FAQ} titleClass="h20" className="faq__list" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}

/* ------------------------------------------ 07 Fly from — globe + contact */
export function GlobeFooter() {
  const routes = Object.fromEntries(
    CITIES.map((c) => [c.route, svgPath(`assets/globe/route-${c.route}.svg`)]),
  );
  const orbit = svgPath("assets/globe/orbit.svg");
  return (
    <footer className="stage globe" id="contact" data-nav="light" aria-labelledby="contact-h">
      <p className="abs d330 globe__word" data-parallax="-0.25" aria-hidden>
        Kerala
      </p>
      <div className="abs globe__img" data-globe>
        <Image src="/assets/globe/globe.png" alt="Globe showing routes from Gulf cities to Kochi, Kerala" fill sizes="(max-width: 1023px) 100vw, 60vw" className="contain" />
      </div>
      <GlobeRoller routes={routes} boxes={ROUTE_BOXES} orbit={orbit} />

      <div className="abs card" data-reveal="up" style={{ zIndex: 3 }}>
        <p className="abs d40" style={at(24, 28)}>
          25+
          <br />
          specialties
        </p>
        <Barcode x={302} y={24} />
        <p className="abs l10 wrap" style={at(24, 124, 240)}>
          At accredited hospitals in Kerala
        </p>
        <div className="rule" style={at(24, 156, 292)} />
        <img className="abs" src="/assets/icons/logo-mark-small.svg" alt="" style={at(24, 180, 32, 32)} />
        <p className="abs b12" style={at(24, 230, 292)}>
          We curate customized treatment packages from accredited hospitals, with specialized care in cardiology,
          orthopaedics, oncology, IVF and more.
        </p>
        <a href="/treatments" className="abs l10 ulink" style={at(24, 306)}>
          View all treatments
        </a>
      </div>

      <h2 id="contact-h" className="abs h24" style={at(96, 1560)} data-reveal="up">
        Start with a
        <br />
        message, in Arabic
        <br />
        or English
      </h2>
      <div className="abs right" style={at(1344, 1560)} data-reveal="up">
        <a href={`mailto:${EMAIL}`} className="b12 bold ulink" style={{ display: "inline-block" }}>
          {EMAIL}
        </a>
        <br />
        <a href="tel:" className="b12 bold ulink" style={{ display: "inline-block", marginTop: "calc(var(--u) * 2)" }}>
          {PHONE_LABEL}
        </a>
        <p className="l10" style={{ marginTop: "calc(var(--u) * 14)" }}>
          For
          <br />
          enquiries
        </p>
      </div>

      <div className="rule light" style={at(96, 2030, 1248)} />
      <p className="abs l10" style={{ ...at(96, 2046), color: "rgba(255,255,255,.6)" }}>
        © 2026 Afiya Medi-Travels. All rights reserved
      </p>
      <a href="/privacy" className="abs l10 ulink" style={{ ...at(636, 2046), color: "rgba(255,255,255,.6)" }}>
        Privacy policy
      </a>
      <a href="/terms" className="abs l10 ulink" style={{ ...at(816, 2046), color: "rgba(255,255,255,.6)" }}>
        Terms
      </a>
      <p className="abs l10 right" style={{ ...at(1344, 2046), color: "rgba(255,255,255,.6)" }}>
        Kochi, Kerala, India
      </p>
    </footer>
  );
}
