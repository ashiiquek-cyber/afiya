import Image from "next/image";
import { Baskervville } from "next/font/google";
import { at } from "@/lib/pos";
import { svgPath } from "@/lib/svg";
import { bySlug } from "@/lib/specialties";
import {
  ABOUT_PILLARS, ARRANGED, CITIES, DOCTORS, EMAIL, FAQ, FEATURED, HOSPITAL_CITIES, JOURNEYS, MAP_POINTS,
  PHONE_LABEL, PLACES, ROUTE_BOXES, SPECIALTIES, STAGES, WHATSAPP_URL, slugify,
} from "@/lib/content";
import { Accordion, KochiClock } from "./Interactive";
import { GlobeRoller } from "./Globe";

const heroSerif = Baskervville({
  weight: "400", style: ["normal", "italic"], subsets: ["latin"], display: "swap", variable: "--hero-serif",
});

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
      <span className="pill__label">WhatsApp us</span>
      <span className="pill__icon">
        <img src="/assets/icons/arrow-up-right.svg" alt="" />
      </span>
    </a>
    </div>
  );
}

/* ------------------------------------------------------------- 01 Hero */
export function Intro() {
  return (
    <section id="top" className={`care-hero ${heroSerif.variable}`} data-nav="ink" aria-labelledby="care-title">
      <div className="care-hero__photo">
        <picture>
          <source media="(max-width: 850px)" srcSet="/assets/hero/welcome-room-1024.webp" />
          <img src="/assets/hero/welcome-room.webp" width={1536} height={864} fetchPriority="high" decoding="async"
            alt="In a quiet, sunlit recovery suite in Kerala, a care coordinator kneels to offer tea to a father and his daughter." />
        </picture>
      </div>
      <div className="care-hero__main">
        <div className="care-hero__copy">
          <p className="care-hero__welcome">
            <span lang="ar" dir="rtl">أهلاً وسهلاً</span>
            <span aria-hidden="true" className="care-hero__rule" />
            Welcome to Kochi
          </p>
          <h1 id="care-title">Specialist care <em>in Kerala.</em></h1>
          <p className="care-hero__summary">
            Before you travel, our team in Kochi helps you get a specialist’s opinion
            and compare treatment options at accredited hospitals. When you arrive,
            we look after everything else.
          </p>
          <div className="care-hero__actions">
            <a className="care-hero__contact" href={`mailto:${EMAIL}?subject=Medical%20travel%20enquiry`}>
              Email a care coordinator <span aria-hidden="true">↗</span>
            </a>
            <a className="care-hero__treatments" href="/treatments">Explore treatments</a>
          </div>
          <p className="care-hero__languages">Speak with us in Arabic or English.</p>
        </div>
      </div>
      <dl className="care-hero__support" aria-label="How Afiya supports your medical journey">
        <div><dt>Before you travel</dt><dd>Reports reviewed by a specialist</dd></div>
        <div><dt>During your stay</dt><dd>Appointments, transport and accommodation</dd></div>
        <div><dt>When you return</dt><dd>Follow-up with your care team from home</dd></div>
      </dl>
      <div className="care-hero__window" aria-hidden="true" />
    </section>
  );
}

/* ------------------------------------------------------------- 03 About */
export function About() {
  return (
    <section className="stage about" id="about" data-nav="light" aria-labelledby="about-h">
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
    <div className="flight">
      <div className="flight__sky" aria-hidden="true" />
      <div id="journey" className="flight__track" data-nav="ink">
        <div className="flight__screen">
          <div className="flight__backdrop" aria-hidden="true" />
          <section className="flyto" aria-labelledby="flyto-h">
            <h2 id="flyto-h" className="flyto__title">
              <span>Fly to</span>{" "}<span>Kerala</span>
            </h2>
            <p className="flyto__subtitle h24">Flights<br />planned around<br />your treatment</p>
            <div className="flyto__description">
              <p className="flyto__airport l10"><span>Cochin International</span><span>COK</span></p>
              <p className="b12">
                Afiya coordinates every step of your care, from preliminary reports to recovery at home. Through our network
                of accredited Hospitals and highly experienced senior Doctors we ensure clear, informed treatment decisions in
                Arabic or English.
              </p>
            </div>
          </section>

          <section className="journey" aria-labelledby="journey-h">
            <h2 id="journey-h" className="journey__title">
              <span className="h24">From your city</span>
              <span className="d72">to Kochi</span>
              <span className="sr-only">, and home again</span>
            </h2>
            <div className="journey__description">
              <p className="h24" aria-hidden="true">and home<br />again</p>
              <p className="l10">What Afiya arranges<br />at each stage</p>
              <p className="b12">
                From the first report to follow-up at home. Afiya is not a hospital: we work with accredited hospitals in
                Kerala so you can choose your treatment with clear information, in Arabic or English.
              </p>
            </div>
            <div className="journey__facts">
              <dl className="journey__stages l10">
                {STAGES.map((stage) => (
                  <div key={stage.k}><dt className="mute">{stage.k}</dt><dd>{stage.v}</dd></div>
                ))}
              </dl>
              <div className="journey__services l10">
                <p className="mute">Arranged for you</p>
                <dl>
                  <dt>Languages</dt><dd>Arabic · English</dd>
                  <dt>Specialties</dt><dd>25+</dd>
                  <dt>Companion</dt><dd>Visa, travel and stay</dd>
                </dl>
              </div>
            </div>
            <Image className="journey__cabin" src="/assets/scenes/flight-cabin.avif"
              alt="Overhead cabin plan showing the jet’s seating and private stateroom."
              width={1056} height={1416} sizes="32vw" />
          </section>
        </div>
        <div className="flight__aircraft" aria-hidden="true">
          <Image className="flight__jet" src="/assets/scenes/flight-jet.webp" alt=""
            width={2160} height={2400} sizes="100vw" loading="eager" />
        </div>
      </div>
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
    <section className={`treat ${heroSerif.variable}`} id="specialties" data-nav="ink" aria-labelledby="treat-h">
      <div className="treat__screen">
        <header className="treat__header">
          <h2 id="treat-h">Treatments</h2>
          <p>25+ specialties at accredited hospitals in Kerala</p>
        </header>
        <div className="treat__panels">
          {FEATURED.map((treatment) => {
            const href = `/treatments/${treatment.slug}`;
            const areas = bySlug(treatment.slug)?.areas ?? [];

            return (
              <article key={treatment.slug} className="treat__panel">
                <div className="treat__photo">
                  <Image src={treatment.img} alt={treatment.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="cover" />
                </div>
                <div className="treat__title"><h3>{treatment.name}</h3></div>
                <div className="treat__detail">
                  <p>{treatment.body}</p>
                  <ul className="treat__areas">
                    {areas.map((area, index) => (
                      <li key={area.name}>
                        <a className="treat__area" href={`${href}#area-${index}`}>
                          <span>{area.name}</span>
                          <img className="treat__arrow" src="/assets/icons/arrow-up-right.svg" alt="" />
                          <span className="treat__preview" aria-hidden="true">
                            <Image src={area.thumb} alt="" fill sizes="160px" className="cover" />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <a className="treat__link" href={href} aria-label={`View treatment: ${treatment.name}`}>
                    View treatment <img className="treat__arrow" src="/assets/icons/arrow-up-right.svg" alt="" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <nav className="treat__index" aria-label="Featured treatments">
          {FEATURED.map((treatment) => (
            <button key={treatment.slug} type="button">{treatment.name}</button>
          ))}
        </nav>
        <footer className="treat__footer">
          <a href="/treatments">All specialties <img className="treat__arrow" src="/assets/icons/arrow-up-right.svg" alt="" /></a>
          <a href="#departures">Departures board below</a>
        </footer>
      </div>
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
        Afiya
      </p>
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
