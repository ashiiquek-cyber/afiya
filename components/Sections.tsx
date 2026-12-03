import Image from "next/image";
import { at } from "@/lib/pos";
import { svgPath } from "@/lib/svg";
import { CITIES, DOCTORS, EMAIL, PHONE_LABEL, ROUTE_BOXES, WHATSAPP_URL, slugify } from "@/lib/content";
import { getCopy, type Lang } from "@/lib/copy";
import { lp } from "@/lib/lang";
import { Accordion, KochiClock } from "./Interactive";
import { GlobeRoller } from "./Globe";


// Hero callouts, in px on the 1440 canvas relative to the particle figure's top-left (Figma 606:422).
// `x`/`y` is the dot; the leader line runs right (`ltr`) or left from it; the label sits at its far end.
const HERO_CALLOUTS = [
  { x: 406.5, y: 218.5, line: [414, 176], text: 600 },
  { x: 419.5, y: 304.5, line: [427, 163], text: 600 },
  { x: 392.5, y: 288.5, line: [300, 92], text: 148 },
  { x: 392.5, y: 516.5, line: [300, 92], text: 148 },
] as const;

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

type P = { lang?: Lang };

export function FloatingPill({ lang = "en" }: P) {
  const { ui } = getCopy(lang);
  return (
    <div className="pill-wrap">
    <a className="pill" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-magnetic>
      <span className="pill__label">{ui.pill}</span>
      <span className="pill__icon">
        <img src="/assets/icons/arrow-up-right.svg" alt="" />
      </span>
    </a>
    </div>
  );
}

/* ------------------------------------------------------------- 01 Hero */
export function Intro({ lang = "en" }: P) {
  const { ui } = getCopy(lang);
  const cu = (n: number) => `calc(var(--u) * ${n})`;
  return (
    <section id="top" className="care-hero" data-nav="light" aria-labelledby="care-title">
      <div className="care-hero__photo" aria-hidden="true" />
      {/* The figure is a picture, not text: it keeps its left-to-right geometry and mirrors as a whole in Arabic. */}
      <div className="care-hero__figure">
       <div className="care-hero__stage" dir="ltr">
        <img className="care-hero__particles" src="/assets/hero/particles.png" width={1200} height={1200}
          fetchPriority="high" decoding="async" alt="" />
        {/* Scroll-driven morph (body to lungs, heart, brain, joints): the frames are drawn here once loaded. */}
        <canvas className="care-hero__morph" width={1200} height={1200} aria-hidden="true" />
        {HERO_CALLOUTS.map((c, i) => {
          return (
            <div key={i} className="care-hero__callout" aria-hidden="true">
              <img src="/assets/hero/callout-dot.svg" alt="" style={{ left: cu(c.x), top: cu(c.y) }} />
              <span className="care-hero__leader" style={{ left: cu(c.line[0]), top: cu(c.y + 3.5), width: cu(c.line[1]) }} />
              <span className="care-hero__label" style={{ left: cu(c.text), top: cu(c.y - 3.5) }}>
                <bdi dir={lang === "ar" ? "rtl" : "ltr"}>{ui.heroCallouts[i]}</bdi>
              </span>
            </div>
          );
        })}
       </div>
      </div>
      <div className="care-hero__main">
        <div className="care-hero__copy">
          <h1 id="care-title">{ui.heroTitle[0]}<em>{ui.heroTitle[1]}</em></h1>
          <p className="care-hero__summary">{ui.heroSummary}</p>
          <div className="care-hero__actions">
            <a className="care-hero__journey" href="#journey">
              {ui.heroJourney} <img src="/assets/hero/arrow-white.svg" alt="" width={12} height={12} />
            </a>
          </div>
        </div>
      </div>
      <div className="care-hero__window" aria-hidden="true" />
    </section>
  );
}

/* ------------------------------------------------------------- 03 About */
export function About({ lang = "en" }: P) {
  const { ui, aboutPillars } = getCopy(lang);
  return (
    <section className="stage about" id="about" data-nav="light" aria-labelledby="about-h">
      <h2 id="about-h" className="sr-only">
        {ui.aboutH}
      </h2>
      <p className="abs lead white" style={at(361, 163, 744)} data-reveal="words">
        {ui.aboutLead}
      </p>
      <img className="abs sp" src="/assets/icons/logo-mark.svg" alt="" style={at(96, 720, 40, 40)} data-reveal="up" />
      <p className="abs l10" style={at(276, 722)} data-reveal="up">
        {ui.brand}
        <br />
        <span style={{ display: "inline-block", marginTop: "calc(var(--u) * 2)" }}>{ui.brandSub}</span>
      </p>
      {aboutPillars.map((p) => (
        <div key={p.body} className="abs" style={at(p.x, p.y, 288)} data-reveal="up">
          <h3 className="h24">
            {p.title[0]}
            <br />
            {p.title[1]}
          </h3>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 36)", color: "rgba(255,255,255,.82)" }}>
            {p.body}
          </p>
        </div>
      ))}
    </section>
  );
}

/* ------------------------------------------------ 04 Fly to + 05 Journey */
export function Flight({ lang = "en" }: P) {
  const { ui, stages } = getCopy(lang);
  return (
    <div className="flight">
      <div className="flight__sky" aria-hidden="true" />
      <div id="journey" className="flight__track" data-nav="ink">
        <div className="flight__screen">
          <div className="flight__backdrop" aria-hidden="true" />
          <section className="flyto" aria-labelledby="flyto-h">
            <h2 id="flyto-h" className="flyto__title">
              <span>{ui.flyTo[0]}</span>{" "}<span>{ui.flyTo[1]}</span>
            </h2>
            <p className="flyto__subtitle h24">{ui.flySub[0]}<br />{ui.flySub[1]}<br />{ui.flySub[2]}</p>
            <div className="flyto__description">
              <p className="flyto__airport l10"><span>{ui.airport[0]}</span><span>{ui.airport[1]}</span></p>
              <p className="b12">{ui.flyDesc}</p>
            </div>
          </section>

          <section className="journey" aria-labelledby="journey-h">
            <h2 id="journey-h" className="journey__title">
              <span className="h24">{ui.journeyTitle[0]}</span>
              <span className="d72">{ui.journeyTitle[1]}</span>
              <span className="sr-only">{ui.journeyTitle[2]}</span>
            </h2>
            <div className="journey__description">
              <p className="h24" aria-hidden="true">{ui.journeyHome[0]}<br />{ui.journeyHome[1]}</p>
              <p className="l10">{ui.journeyKicker[0]}<br />{ui.journeyKicker[1]}</p>
              <p className="b12">{ui.journeyDesc}</p>
            </div>
            <div className="journey__facts">
              <dl className="journey__stages l10">
                {stages.map((stage) => (
                  <div key={stage.k}><dt className="mute">{stage.k}</dt><dd>{stage.v}</dd></div>
                ))}
              </dl>
              <div className="journey__services l10">
                <p className="mute">{ui.arrangedFor}</p>
                <dl>
                  {ui.services.map(([k, v]) => (
                    <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
              </div>
            </div>
            <Image className="journey__cabin" src="/assets/scenes/flight-cabin.avif"
              alt={ui.cabinAlt}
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
export function Arranged({ lang = "en" }: P) {
  const { ui, arranged } = getCopy(lang);
  return (
    <section className="stage arranged" id="arranged" data-nav="ink" aria-labelledby="arranged-h">
      <h2 id="arranged-h" className="abs l10" style={at(96, 120)}>
        {ui.arrangedH}
      </h2>
      <div className="rule" style={at(96, 150, 504)} data-rule />
      <div className="abs arranged__photo" data-reveal="clip">
        <Image
          src="/assets/photos/consultation.png"
          alt={ui.consultAlt}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="cover"
          data-inner
        />
      </div>
      <Accordion items={arranged} titleClass="h24" className="arranged-acc" />
      <div className="infobar">
        <div className="rule desk" style={at(96, 960, 1248)} data-rule />
        <p className="abs l10" style={at(96, 976)}>
          {ui.infoSpecialties[0]}
          <br />
          {ui.infoSpecialties[1]}
        </p>
        <p className="abs l10" style={at(636, 976)}>
          {ui.infoBased[0]}
          <br />
          {ui.infoBased[1]}
        </p>
        <p className="abs l10" style={at(996, 976)}>
          {ui.infoTime}
        </p>
        <KochiClock className="abs d48" style={at(1183, 972)} />
      </div>
    </section>
  );
}

/* ----------------------------------------------------- 08 Treatments */
export function Treatments({ lang = "en" }: P) {
  const { ui, featured } = getCopy(lang);
  return (
    <section className="stage treat" id="specialties" data-nav="ink" aria-labelledby="treat-h">
      <p className="abs l10" style={at(96, 120)}>
        {ui.treatKicker}
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <h2 id="treat-h" className="abs" style={at(96, 190)}>
        <Lines lines={[ui.treatBig]} className="d128" />
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 13)" }}>
          <span data-line>{ui.treatSmall}</span>
        </span>
        <span className="sr-only">{ui.treatSr}</span>
      </h2>
      <div className="abs" style={at(996, 200, 300)} data-reveal="up">
        <p className="h24">
          {ui.treatSub[0]}
          <br />
          {ui.treatSub[1]}
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 28)" }}>
          {ui.treatBody}
        </p>
      </div>
      <div className="row-scroll">
        {featured.map((f) => (
          <a key={f.slug} href={lp(lang, `/treatments/${f.slug}`)} className="tcard" style={{ insetInlineStart: `calc(var(--u) * ${f.x})` }} data-reveal="window">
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
              {ui.viewTreatment}
              <img className="arrow" src="/assets/icons/arrow.svg" alt="" />
            </span>
          </a>
        ))}
      </div>
      <div className="rule" style={at(96, 1140, 1248)} data-rule />
      <a href={lp(lang, "/treatments")} className="abs l10 ulink" style={at(96, 1160)}>
        {ui.allSpecialties}
      </a>
      <a href="#departures" className="abs l10 mute right desk" style={at(1344, 1160)}>
        {ui.boardBelow}
      </a>
    </section>
  );
}

/* ----------------------------------------------------- 09 Departures */
export function Departures({ lang = "en" }: P) {
  const { ui, specialties } = getCopy(lang);
  const ar = lang === "ar";
  const cols = [specialties.slice(0, 13), specialties.slice(13)];
  return (
    <section className="stage dep" id="departures" data-nav="light" aria-labelledby="dep-h">
      <h2 id="dep-h" className="abs d72 white" style={at(96, 110)}>
        <Lines lines={[ui.depTitle]} className="" />
      </h2>
      <div className="abs white" style={at(996, 110, 300)} data-reveal="up">
        <p className="h24">
          {ui.depSub[0]}
          <br />
          {ui.depSub[1]}
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 22)", color: "rgba(255,255,255,.75)" }}>
          {ui.depBody}
        </p>
      </div>
      <div className="abs board" data-board>
        {cols.map((col, c) => (
          <div key={c} className="board__col" style={{ insetInlineStart: `calc(var(--u) * ${c === 0 ? 23 : 636})` }}>
            <p className="board__head l10" aria-hidden>
              <span style={{ width: "calc(var(--u) * 56)" }}>{ui.depHead[0]}</span>
              <span style={{ flex: 1 }}>{ui.depHead[1]}</span>
              <span style={{ paddingInlineEnd: "calc(var(--u) * 16)" }}>{ui.depHead[2]}</span>
            </p>
            <ol start={c * 13 + 1}>
              {col.map((s, i) => {
                const n = String(c * 13 + i + 1).padStart(2, "0");
                return (
                  <li key={s.en}>
                    <a className="board__row" href={lp(lang, `/treatments/${slugify(s.en)}`)} data-flap>
                      <span className="board__no" aria-hidden>
                        {n}
                      </span>
                      {/* The split-flap scramble is Latin-only: Arabic letters must stay joined. */}
                      <span className="board__name" data-flap-text={ar ? undefined : s.label.toUpperCase()}>
                        {ar ? s.label : s.label.toUpperCase()}
                      </span>
                      <span className="board__to" aria-hidden>
                        {ui.depTo}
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
        {ui.depWhatsApp}
      </a>
    </section>
  );
}

/* ------------------------------------------------------ 10 Hospitals */
export function Hospitals({ lang = "en" }: P) {
  const { ui, mapPoints, hospitalCities } = getCopy(lang);
  const ar = lang === "ar";
  const kerala = svgPath("assets/map/kerala.svg");
  return (
    <section className="stage hosp" id="hospitals" data-nav="ink" aria-labelledby="hosp-h">
      <h2 id="hosp-h" className="abs" style={at(96, 110)}>
        <Lines lines={[ui.hospTitle]} className="d72" />
        <span className="h24" style={{ display: "block", marginTop: "calc(var(--u) * 17)" }} data-reveal="up">
          {ui.hospSub}
        </span>
      </h2>
      <p className="abs b12" style={at(96, 250, 300)} data-reveal="up">
        {ui.hospBody}
      </p>
      <div className="abs hosp__map" data-map>
        {/* A map is geography, not text: it never mirrors, so everything on it stays left to right. */}
        <div dir="ltr" style={{ position: "absolute", inset: 0 }}>
        <svg viewBox={kerala.viewBox} width="100%" height="100%" preserveAspectRatio="none" style={{ overflow: "visible" }} role="img" aria-label={ui.mapAlt}>
          <path d={kerala.d} fill="#dccbb2" stroke="rgba(49,39,38,.38)" strokeWidth="1.2" data-map-outline />
        </svg>
        {mapPoints.map((p) => (
          <div key={p.label} data-map-point>
            <span
              className={`dot ${p.kind === "city" ? "dot--city" : "dot--stay"}`}
              style={at(p.dot[0] - 409, p.dot[1] - 215)}
            />
            <span className={`lead-line${p.side === "right" ? " ltr" : ""}`} style={at(p.line[0] - 409, p.line[1] - 215)} />
            <span
              className="abs l10 maplabel"
              style={{
                ...at(p.text[0] - 409, p.text[1] - 215),
                // Arabic names are a different width: pin each to its leader line.
                ...(ar ? { width: `calc(var(--u) * ${p.side === "left" ? p.line[0] - p.text[0] - 6 : 150})`, textAlign: p.side === "left" ? "right" : "left" } : {}),
              }}
            >
              {ar ? <bdi dir="rtl">{p.label}</bdi> : p.label}
            </span>
          </div>
        ))}
        </div>
      </div>
      <p className="abs l10 desk" style={{ ...at(96, 840), display: "flex", alignItems: "center", gap: "calc(var(--u) * 24)" }} data-reveal="up">
        {ui.hospCity} <span className="dot dot--city-legend" style={{ position: "relative" }} />
        <span style={{ marginInlineStart: "calc(var(--u) * 6)" }}>{ui.hospStay}</span>
        <span className="dot dot--stay" style={{ position: "relative" }} />
      </p>
      <p className="abs l10" style={at(996, 330)}>
        {ui.hospCities}
      </p>
      <div className="rule" style={at(996, 356, 348)} data-rule />
      {hospitalCities.map((h) => (
        <div key={h.city} className="abs" style={at(996, h.y, 348, 120)} data-reveal="up">
          <h3 className="h24">{h.city}</h3>
          <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 16)" }}>
            {ui.hospName}
          </p>
          <p className="b12" style={{ marginTop: "calc(var(--u) * 8)", color: "rgba(49,39,38,.8)" }}>
            {ui.hospDept}
          </p>
          <div className="rule" style={{ insetInlineStart: 0, top: "calc(var(--u) * 100)", width: "100%" }} data-rule />
        </div>
      ))}
      <p className="abs l10 wrap" style={{ ...at(996, 880, 300), color: "rgba(49,39,38,.5)" }}>
        {ui.hospNote}
      </p>
    </section>
  );
}

/* ---------------------------------------------------- 11 Specialists */
export function Specialists({ lang = "en" }: P) {
  const { ui } = getCopy(lang);
  return (
    <section className="stage spec" id="doctors" data-nav="ink" aria-labelledby="spec-h">
      <p className="abs l10" style={at(96, 120)}>
        {ui.specKicker}
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <h2 id="spec-h" className="abs" style={at(96, 190)}>
        <span className="h24" style={{ display: "block" }} data-reveal="up">
          {ui.specTitle[0]}
        </span>
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 8)" }}>
          <span data-line>{ui.specTitle[1]}</span>
        </span>
      </h2>
      <p className="abs b12" style={at(996, 196, 300)} data-reveal="up">
        {ui.specBody}
      </p>
      <div className="row-scroll">
        {DOCTORS.map((d, i) => (
          <article key={d.img} className="doc" style={{ insetInlineStart: `calc(var(--u) * ${d.x})` }} data-reveal="up">
            <div className="doc__photo">
              <Image src={d.img} alt={ui.docAlt} fill sizes="(max-width: 1023px) 240px, 20vw" className="cover" />
            </div>
            <h3 className="h24" style={{ marginTop: "calc(var(--u) * 28)" }}>
              {ui.docName}
            </h3>
            <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 14)" }}>
              {ui.docSpecialty}
            </p>
            <p className="b12" style={{ marginTop: "calc(var(--u) * 8)", color: "rgba(49,39,38,.8)" }}>
              {ui.docHospital}
            </p>
            <span className="sr-only">{i + 1}</span>
          </article>
        ))}
      </div>
      <p className="abs l10 wrap" style={{ ...at(96, 920), color: "rgba(49,39,38,.5)" }}>
        {ui.specNote}
      </p>
    </section>
  );
}

/* -------------------------------------------------------- 12 Recover */
export function Recover({ lang = "en" }: P) {
  const { ui, places } = getCopy(lang);
  return (
    <section className="stage recover" id="recovery" data-nav="ink" aria-labelledby="rec-h">
      <h2 id="rec-h" style={{ display: "contents" }}>
        <span className="abs d104" style={at(96, 110)} data-split-left>
          {ui.recoverTitle[0]}
        </span>
        <span className="abs d104" style={at(820, 110)} data-split-right>
          {ui.recoverTitle[1]}
        </span>
      </h2>
      <p className="abs h24" style={at(96, 270)} data-reveal="up">
        {ui.recoverSub[0]}
        <br />
        {ui.recoverSub[1]}
        <br />
        {ui.recoverSub[2]}
      </p>
      <p className="abs b12" style={at(996, 276, 300)} data-reveal="up">
        {ui.recoverBody}
      </p>
      <p className="abs l10 wrap" style={{ ...at(96, 410), color: "rgba(49,39,38,.55)" }}>
        {ui.recoverNote}
      </p>
      <div className="abs cabin-wall" />
      <div className="rule desk" style={{ ...at(0, 430, 1440), background: "rgba(49,39,38,.1)" }} />
      <div className="rule desk" style={{ ...at(0, 899, 1440), background: "rgba(49,39,38,.1)" }} />
      <div className="row-scroll">
        {places.map((p) => (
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
              <bdi dir="ltr">{p.coord}</bdi>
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
export function PlanTrip({ lang = "en" }: P) {
  const { ui, journeys } = getCopy(lang);
  return (
    <section className="stage plan" id="plan" data-nav="light" aria-labelledby="plan-h">
      <h2 id="plan-h" className="abs d72 white" style={at(96, 110)}>
        <Lines lines={[ui.planTitle]} className="" />
      </h2>
      <div className="abs white" style={at(996, 110, 300)} data-reveal="up">
        <p className="h24">
          {ui.planSub[0]}
          <br />
          {ui.planSub[1]}
        </p>
        <p className="b12" style={{ marginTop: "calc(var(--u) * 22)", color: "rgba(255,255,255,.75)" }}>
          {ui.planBody}
        </p>
      </div>
      {journeys.map((j, i) => (
        <a
          key={j.name}
          className="pass"
          style={{ top: `calc(var(--u) * ${330 + i * 200})` }}
          href={`${WHATSAPP_URL}${ui.waAsk}${encodeURIComponent(j.enName)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-reveal="pass"
        >
          <span className="abs l10 mute" style={at(28, 24)}>
            {ui.passJourney}
          </span>
          <h3 className="abs d32" style={at(28, 44)}>
            {j.name}
          </h3>
          <span className="abs l10" style={at(28, 96)}>
            {j.length}
          </span>
          <span className="abs l10 mute" style={at(420, 24)}>
            {ui.passRoute}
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
            {ui.passIncludes}
          </span>
          <span className="abs b12" style={at(420, 114, 560)}>
            {ui.passIncluded}
          </span>
          <span className="perf" />
          <span className="abs l10 mute" style={at(1024, 24)}>
            {ui.passEnquire[0]}
            <br />
            {ui.passEnquire[1]}
          </span>
          <img className="abs" src="/assets/icons/arrow-pass.svg" alt="" style={at(1024, 64, 14, 14)} />
          <span className="abs l10" style={{ ...at(1024, 130), color: "rgba(49,39,38,.4)" }}>
            {ui.passNoPrices}
          </span>
          <Barcode />
        </a>
      ))}
    </section>
  );
}

/* --------------------------------------------- 14 Founder + patient stories */
export function Founder({ lang = "en" }: P) {
  const { ui } = getCopy(lang);
  return (
    <section className="stage founder" id="stories" data-nav="ink" aria-labelledby="stories-h">
      <p className="abs l10" style={at(96, 120)}>
        {ui.foundKicker}
      </p>
      <div className="rule" style={at(96, 150, 1248)} data-rule />
      <div className="abs" style={at(96, 190)}>
        <p className="h24" data-reveal="up">
          {ui.foundTitle[0]}
        </p>
        <span className="mask d72" style={{ marginTop: "calc(var(--u) * 8)" }}>
          <span data-line>{ui.foundTitle[1]}</span>
        </span>
      </div>
      <p className="abs b12" style={at(96, 340, 340)} data-reveal="up">
        {ui.foundBody}
      </p>
      <div className="abs" style={{ ...at(96, 410, 348, 420), borderRadius: "calc(var(--u) * 4)", overflow: "hidden" }} data-reveal="clip">
        <Image src="/assets/photos/team.png" alt={ui.teamAlt} fill sizes="(max-width: 1023px) 100vw, 25vw" className="cover" data-inner />
      </div>
      <div className="abs" style={at(636, 410, 708)} data-reveal="up">
        <p className="h24">{ui.founderName}</p>
        <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 12)" }}>
          {ui.founderRole}
        </p>
        <blockquote className="d28" style={{ margin: "calc(var(--u) * 32) 0 0", width: "calc(var(--u) * 620)", maxWidth: "100%" }}>
          {ui.founderQuote}
        </blockquote>
      </div>
      <div className="rule" style={at(636, 650, 708)} data-rule />
      <div className="abs" style={at(636, 676, 520)} data-reveal="up">
        <h2 id="stories-h" className="l10">
          {ui.storiesH}
        </h2>
        <blockquote className="b16" style={{ margin: "calc(var(--u) * 16) 0 0" }}>
          {ui.storiesQuote}
        </blockquote>
        <p className="l10 mute" style={{ marginTop: "calc(var(--u) * 32)" }}>
          {ui.storiesBy}
        </p>
        <p className="l10" style={{ marginTop: "calc(var(--u) * 18)", color: "rgba(49,39,38,.45)" }}>
          {ui.storiesNote}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ 15 Questions */
export function Questions({ lang = "en" }: P) {
  const { ui, faq } = getCopy(lang);
  return (
    <section className="stage faq" id="questions" data-nav="ink" aria-labelledby="faq-h">
      <h2 id="faq-h" className="abs" style={at(96, 110)}>
        <Lines lines={[ui.faqTitle]} className="d72" />
        <span className="h24" style={{ display: "block", marginTop: "calc(var(--u) * 17)" }} data-reveal="up">
          {ui.faqSub}
        </span>
      </h2>
      <p className="abs b12" style={at(96, 240, 300)} data-reveal="up">
        {ui.faqStill}
        <a className="ulink" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          {ui.faqLink}
        </a>
        {ui.faqAfter}
      </p>
      <Accordion items={faq} titleClass="h20" className="faq__list" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}

/* ------------------------------------------ 07 Fly from — globe + contact */
export function GlobeFooter({ lang = "en" }: P) {
  const { ui } = getCopy(lang);
  const routes = Object.fromEntries(
    CITIES.map((c) => [c.route, svgPath(`assets/globe/route-${c.route}.svg`)]),
  );
  const orbit = svgPath("assets/globe/orbit.svg");
  return (
    <footer className="stage globe" id="contact" data-nav="light" aria-labelledby="contact-h">
      <p className="abs d330 globe__word" data-parallax="-0.25" aria-hidden>
        Afiya
      </p>
      <GlobeRoller routes={routes} boxes={ROUTE_BOXES} orbit={orbit} lang={lang} />

      <h2 id="contact-h" className="abs h24" style={at(96, 1560)} data-reveal="up">
        {ui.contactH[0]}
        <br />
        {ui.contactH[1]}
        <br />
        {ui.contactH[2]}
      </h2>
      <div className="abs right" style={at(1344, 1560)} data-reveal="up">
        <a href={`mailto:${EMAIL}`} className="b12 bold ulink" style={{ display: "inline-block" }}>
          {EMAIL}
        </a>
        <br />
        <a href="tel:+918606319909" className="b12 bold ulink" style={{ display: "inline-block", marginTop: "calc(var(--u) * 2)" }}>
          <bdi dir="ltr">{PHONE_LABEL}</bdi>
        </a>
        <p className="l10" style={{ marginTop: "calc(var(--u) * 14)" }}>
          {ui.enquiries[0]}
          <br />
          {ui.enquiries[1]}
        </p>
      </div>

      <div className="rule light" style={at(96, 2030, 1248)} />
      <p className="abs l10" style={{ ...at(96, 2046), color: "rgba(255,255,255,.6)" }}>
        {ui.copyright}
      </p>
      <a href="/privacy" className="abs l10 ulink" style={{ ...at(636, 2046), color: "rgba(255,255,255,.6)" }}>
        {ui.privacy}
      </a>
      <a href="/terms" className="abs l10 ulink" style={{ ...at(816, 2046), color: "rgba(255,255,255,.6)" }}>
        {ui.terms}
      </a>
      <p className="abs l10 right" style={{ ...at(1344, 2046), color: "rgba(255,255,255,.6)" }}>
        {ui.location}
      </p>
    </footer>
  );
}
