import { Gilda_Display, Oswald } from "next/font/google";
import {
  CALICUT_JOURNEYS, CLIMATE, PHOTO_CREDITS, PLACES, VIAS, coordOf,
  type CalicutJourney as Journey, type Place,
} from "@/lib/calicut";
import { JOURNEY_NAMES, enquireHref } from "@/lib/enquire";
import { CONTACT } from "@/lib/specialties";
import CalicutFX from "./CalicutFX";
import "./calicut.scss";

const display = Oswald({ weight: ["400", "500"], subsets: ["latin"], variable: "--cj-display", display: "swap" });
const serif = Gilda_Display({ weight: "400", subsets: ["latin"], variable: "--cj-serif", display: "swap" });

/* ---------- Route map geometry (equirectangular, corrected for latitude) ---------- */
const BOUNDS = { n: 12.95, s: 10.55, w: 74.7, e: 77.0 };
const K = 1000 / ((BOUNDS.e - BOUNDS.w) * Math.cos((11.75 * Math.PI) / 180));
const MAP_W = 1000;
const MAP_H = Math.round((BOUNDS.n - BOUNDS.s) * K);
const xy = (lat: number, lon: number): [number, number] => [
  (lon - BOUNDS.w) * K * Math.cos((11.75 * Math.PI) / 180),
  (BOUNDS.n - lat) * K,
];
const COAST: [number, number][] = [
  [12.95, 74.80], [12.5, 74.99], [12.12, 75.15], [11.87, 75.35], [11.75, 75.49], [11.6, 75.59],
  [11.45, 75.68], [11.26, 75.77], [11.05, 75.86], [10.78, 75.92], [10.55, 76.0],
];
const LAND = [...COAST, [10.55, 77.0], [12.95, 77.0]].map(([a, b]) => xy(a, b).map((n) => n.toFixed(1)).join(",")).join(" ");
const COAST_LINE = COAST.map(([a, b]) => xy(a, b).map((n) => n.toFixed(1)).join(",")).join(" ");

/** Catmull-Rom through the points, as cubic Béziers. */
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((n) => n.toFixed(1))} ${c2.map((n) => n.toFixed(1))} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
const P = (p: Place) => xy(PLACES[p].lat, PLACES[p].lon);
const V = (label: string, dLat = 0, dLon = 0) => {
  const v = VIAS.find((x) => x.label === label)!;
  return xy(v.lat + dLat, v.lon + dLon);
};
/** The road loop, with return legs nudged off the outbound line so the loop reads. */
function routeFor(days: number) {
  if (days === 11) {
    return smooth([
      P("calicut"), V("Lakkidi"), P("wayanad"), V("Sulthan Bathery"), V("Bandipur", 0.05, -0.05), P("mysuru"),
      V("Bandipur", -0.04, 0.06), V("Mudumalai"), P("ooty"), V("Gudalur"), V("Nilambur"), P("calicut"),
    ]);
  }
  return smooth([
    P("calicut"), V("Lakkidi"), P("wayanad"), V("Sulthan Bathery"), V("Bandipur", 0.03, -0.06), P("mysuru"),
    V("Bandipur", -0.08, 0.04), V("Sulthan Bathery", -0.09, 0.03), xy(11.52, 76.14), xy(11.3, 75.92), P("calicut"),
  ]);
}

/** "About 12½ hours": plain, and honest about the approximation. */
/** Via labels placed clear of the route line and the stop labels. */
const VIA_LABEL: Record<string, { dx: number; dy: number; anchor: "start" | "end" }> = {
  Lakkidi: { dx: -9, dy: 5, anchor: "end" },
  "Sulthan Bathery": { dx: 8, dy: 22, anchor: "start" },
  Bandipur: { dx: 10, dy: -8, anchor: "start" },
  Mudumalai: { dx: -9, dy: -6, anchor: "end" },
  Gudalur: { dx: -9, dy: 18, anchor: "end" },
  Nilambur: { dx: 0, dy: 22, anchor: "start" },
};
/** The 11-day map adds Mudumalai east of Sulthan Bathery, so Bathery's label moves above the line. */
const VIA_LABEL_11: typeof VIA_LABEL = { "Sulthan Bathery": { dx: -4, dy: -12, anchor: "end" } };
const STOP_LEFT = new Set<Place>(["wayanad"]);

const hrs = (n: number) => `About ${Math.floor(n)}${n % 1 ? "½" : ""} hours`;

const Mark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.6" /><ellipse cx="20" cy="20" rx="8.4" ry="18.6" /></svg>
);

export default function CalicutJourney({ journey }: { journey: Journey }) {
  const { days } = journey;
  const enquire = enquireHref("wayanad-mysuru", days);
  const totalH = journey.legs.reduce((s, l) => s + l.hours, 0);
  const totalKm = journey.legs.reduce((s, l) => s + l.km, 0);
  const places = journey.stops.map((s) => s.place);
  const words = journey.statement.split(" ");
  const far = places.includes("ooty") ? "ooty" : "mysuru";

  return (
    <div className={`cj ${display.variable} ${serif.variable}`} data-days={days}>
      <header className="cj-nav" data-theme="dark">
        <nav aria-label="On this page" className="cj-nav__links">
          <a href="#journey">The trip</a>
          <a href="#stays">Stops</a>
          <a href="#route">Route</a>
        </nav>
        <a className="cj-nav__logo" href="/" aria-label="Afiya Medi-Travels home">
          <Mark />
          <span>Afiya</span>
        </a>
        <div className="cj-nav__links cj-nav__links--end">
          <a href="#journeys">Other lengths</a>
          <a href="#plan">Enquire</a>
        </div>
      </header>

      <a className="cj-tab" href={enquire} target="_blank" rel="noopener noreferrer">
        <span>Plan this journey</span>
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5" /></svg>
      </a>

      <main>
        {/* 01 · The place name sinks into the mist */}
        <section className="cj-hero" data-nav="dark" aria-labelledby="cj-title">
          <div className="cj-hero__stage">
            <picture className="cj-hero__media">
              <source media="(max-width: 900px)" srcSet="/calicut/hero-960.webp" />
              <img src="/calicut/hero.webp" alt="Hills above a sea of morning cloud." fetchPriority="high" />
            </picture>
            <p className="cj-hero__route">{journey.route}</p>
            <p className="cj-hero__meta">{days} days · {journey.nights} nights · by private car</p>
            <h1 id="cj-title" className="cj-hero__title">
              <span className="sr-only">{journey.name}, {days} days, from </span>{journey.title}
            </h1>
            <div className="cj-hero__fog" aria-hidden="true"><i /><i /><i /></div>
          </div>
        </section>

        {/* 02 · What the trip is, in one sentence */}
        <section className="cj-statement" id="journey" data-nav="light" aria-label="The trip">
          <p className="cj-statement__text">
            {words.map((w, i) => <span key={i}>{w} </span>)}
          </p>
        </section>

        {/* 03 · When to go */}
        <section className="cj-season" data-nav="light" aria-labelledby="cj-season-h">
          <div className="cj-season__copy">
            <h2 id="cj-season-h">When to go</h2>
            <p>
              September to March. The monsoon has passed, the waterfalls are still full and the hills stay cool,
              around {CLIMATE[days]} on the way.
            </p>
          </div>
          <div className="cj-season__media">
            <img src="/calicut/season.webp" alt="A green ridge with cloud rolling over it." loading="lazy" />
          </div>
        </section>

        {/* 04 · Three lengths of the same loop */}
        <section className="cj-journeys" id="journeys" data-nav="light" aria-labelledby="cj-journeys-h">
          <h2 id="cj-journeys-h" className="cj-display-serif">From Calicut</h2>
          <div className="cj-journeys__stage">
            <ul className="cj-journeys__track">
              {CALICUT_JOURNEYS.map((j) => (
                <li key={j.days} className="cj-card" data-current={j.days === days || undefined}>
                  <a href={`/plan-your-trip/wayanad-mysuru/${j.days}-days`} aria-current={j.days === days ? "page" : undefined}>
                    <img src={j.card.img} alt={j.card.alt} loading="lazy" />
                    <span className="cj-card__name">{JOURNEY_NAMES[`wayanad-mysuru/${j.days}`]}</span>
                    <span className="cj-card__body">
                      <span className="cj-card__meta">{j.days} days · {j.nights} nights</span>
                      <span>{j.card.line}</span>
                      <span className="cj-card__more">{j.days === days ? "You are viewing this one" : "See this journey"}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 05 · Who arranges it (Afiya's own words from the site) */}
        <section className="cj-founder" data-nav="light" aria-label="About Afiya">
          <p className="cj-founder__lead">
            One coordinator in Kochi, one car and driver for the whole trip, and every hotel booked before you land.
          </p>
          <p className="cj-founder__body">
            Afiya is a medical travel company in Kochi, not a hospital. Many of our guests come with family for
            treatment and add a few days in the hills; others come just for the drive. We speak Arabic and English.
          </p>
          <p className="cj-founder__sign"><Mark /> Afiya Medi-Travels, Kochi</p>
        </section>

        {/* 06 · Stops: stripes wipe the valley, glass cards travel and clear */}
        <section className="cj-stays" id="stays" data-nav="dark" aria-labelledby="cj-stays-h">
          <div className="cj-stays__stage">
            <img className="cj-stays__photo" src="/calicut/stays-valley.webp" alt="Tea-covered hills under drifting cloud." loading="lazy" />
            <h2 id="cj-stays-h" className="cj-stays__title cj-display-serif">Where you stop</h2>
            <p className="cj-stays__intro">
              {journey.stops.length} places, {journey.nights} nights. We book a hotel in each once you have chosen
              your dates, and confirm the names with your itinerary.
            </p>
            <div className="cj-stays__stripes" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
            </div>
            <ul className="cj-stays__track">
              {journey.stops.map((s) => (
                <li key={s.place} className="cj-stay">
                  <div className="cj-stay__pane">
                    <img src={s.img} alt="" loading="lazy" />
                    <h3>{s.name}</h3>
                    <p className="cj-stay__meta">{s.days} · {s.nights}</p>
                    <p className="cj-stay__line">{s.line}</p>
                    <p className="cj-stay__coord">[ {coordOf(s.place)} ]</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 07 · The first road, and the airport codes */}
        <section className="cj-quote" data-nav="dark" aria-labelledby="cj-ghat-h">
          <div className="cj-quote__stage">
            <img src="/calicut/ghat-road.webp" alt="Hairpin bends of the Thamarassery ghat road through forest." loading="lazy" />
            <div className="cj-quote__copy">
              <h2 id="cj-ghat-h">Thamarassery ghat</h2>
              <p>Nine hairpin bends up to Lakkidi, about 700 metres above the coast. It is the first road of the trip.</p>
            </div>
            <p className="cj-quote__codes" aria-label="Calicut International Airport, there and back">CCJ — CCJ</p>
          </div>
        </section>

        {/* 08 · The loop draws itself */}
        <section className="cj-route" id="route" data-nav="light" aria-labelledby="cj-route-h">
          <div className="cj-route__head">
            <p className="cj-route__coord">[ {coordOf("calicut")} ]<br />Calicut, Kerala</p>
            <div>
              <h2 id="cj-route-h" className="cj-display-serif">Calicut to Calicut</h2>
              <p>
                {journey.legs.length} drives through {places.includes("ooty") ? "Kerala, Karnataka and Tamil Nadu" : "Kerala and Karnataka"},
                with the same car and driver throughout.
              </p>
            </div>
            <p className="cj-route__coord cj-route__coord--end">[ {coordOf(far)} ]<br />{far === "ooty" ? "Ooty, Tamil Nadu" : "Mysuru, Karnataka"}</p>
          </div>
          <div className="cj-route__stage" data-nav="dark">
            <svg className="cj-map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={`Map of the road loop: ${journey.legs.map((l) => l.from).join(", ")} and back to Calicut.`}>
              <defs>
                <radialGradient id="cj-land" cx="62%" cy="42%" r="70%">
                  <stop offset="0" stopColor="#3a4643" />
                  <stop offset="1" stopColor="#1b2221" />
                </radialGradient>
                <radialGradient id="cj-fade-g" cx="52%" cy="50%" r="55%">
                  <stop offset="0.55" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </radialGradient>
                <mask id="cj-fade" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_W} height={MAP_H}>
                  <rect width={MAP_W} height={MAP_H} fill="url(#cj-fade-g)" />
                </mask>
              </defs>
              <g mask="url(#cj-fade)">
                <g className="cj-map__grid">
                  {[11, 11.5, 12, 12.5].map((lat) => <line key={lat} x1="0" x2={MAP_W} y1={xy(lat, 75)[1]} y2={xy(lat, 75)[1]} />)}
                  {[75.5, 76, 76.5].map((lon) => <line key={lon} y1="0" y2={MAP_H} x1={xy(12, lon)[0]} x2={xy(12, lon)[0]} />)}
                </g>
                <polygon className="cj-map__land" points={LAND} fill="url(#cj-land)" />
                <polyline className="cj-map__coast" points={COAST_LINE} />
              </g>
              <text className="cj-map__region" x={xy(11.75, 74.95)[0]} y={xy(11.75, 74.95)[1]}>Arabian Sea</text>
              <text className="cj-map__region" x={xy(12.62, 76.05)[0]} y={xy(12.62, 76.05)[1]}>Karnataka</text>
              <text className="cj-map__region" x={xy(10.85, 76.25)[0]} y={xy(10.85, 76.25)[1]}>Kerala</text>
              <text className="cj-map__region" x={xy(10.95, 76.72)[0]} y={xy(10.95, 76.72)[1]}>Tamil Nadu</text>
              <path className="cj-map__ghost" d={routeFor(days)} />
              <path className="cj-map__route" d={routeFor(days)} />
              {VIAS.filter((v) => days === 11 || !["Mudumalai", "Gudalur", "Nilambur"].includes(v.label)).map((v) => {
                const [x, y] = xy(v.lat, v.lon);
                const o = (days === 11 && VIA_LABEL_11[v.label]) || VIA_LABEL[v.label] || { dx: 9, dy: 4, anchor: "start" as const };
                return <g key={v.label} className="cj-map__via"><circle cx={x} cy={y} r="3" /><text x={x + o.dx} y={y + o.dy} textAnchor={o.anchor}>{v.label}</text></g>;
              })}
              {places.map((p) => {
                const [x, y] = P(p);
                const stop = journey.stops.find((s) => s.place === p)!;
                const left = STOP_LEFT.has(p); // Wayanad sits next to Sulthan Bathery, so its label goes west
                // On the 11-day loop the road home reaches Calicut from the east, so its label drops below the dot.
                const below = days === 11 && p === "calicut";
                const tx = left ? x - 18 : x + 16;
                const ty = below ? y + 34 : y - 12;
                const anchor = left ? "end" : "start";
                return (
                  <g key={p} className="cj-map__stop" data-place={p}>
                    <circle cx={x} cy={y} r="16" className="cj-map__halo" />
                    <circle cx={x} cy={y} r="5.5" />
                    <text x={tx} y={ty} textAnchor={anchor}>{PLACES[p].label}</text>
                    <text x={tx} y={ty + 20} textAnchor={anchor} className="cj-map__days">{stop.days}</text>
                  </g>
                );
              })}
              <circle className="cj-map__dot" r="7" cx={P("calicut")[0]} cy={P("calicut")[1]} />
            </svg>
            <dl className="cj-route__stats">
              <div><dt>Time on the road</dt><dd>{hrs(totalH)}</dd></div>
              <div><dt>Distance</dt><dd>About {totalKm} km</dd></div>
              <div><dt>September to March</dt><dd>{CLIMATE[days]}</dd></div>
            </dl>
            <ol className="cj-route__legs">
              {journey.legs.map((l) => (
                <li key={l.from + l.to}><strong>{l.from} → {l.to}</strong><span>About {l.hours} hours · {l.km} km · {l.via}</span></li>
              ))}
              <li className="cj-route__note">Times and distances are approximate and depend on traffic and weather.</li>
            </ol>
          </div>
        </section>

        {/* 09 · Close */}
        <section className="cj-cta" id="plan" data-nav="dark" aria-labelledby="cj-cta-h">
          <img src="/calicut/cta-viewpoint.webp" alt="Cloud lifting off a forested ridge." loading="lazy" />
          <div className="cj-cta__copy">
            <h2 id="cj-cta-h" className="cj-display-serif">Plan this journey with us</h2>
            <p>Tell us your dates and who is travelling. We reply in Arabic or English.</p>
            <div className="cj-cta__actions">
              <a href={enquire} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
              <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`${journey.name}, ${days} days`)}`}>Email {CONTACT.email}</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="cj-foot" data-nav="light">
        <div className="cj-foot__cols">
          <Mark className="cj-foot__mark" />
          <div>
            <h3>Enquiries</h3>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <span>Arabic or English</span>
          </div>
          <div>
            <h3>From Calicut</h3>
            {CALICUT_JOURNEYS.map((j) => <a key={j.days} href={`/plan-your-trip/wayanad-mysuru/${j.days}-days`}>{JOURNEY_NAMES[`wayanad-mysuru/${j.days}`]}</a>)}
          </div>
          <div>
            <h3>From Kochi</h3>
            {[8, 9, 10].map((d) => <a key={d} href={`/plan-your-trip/kerala/${d}-days`}>{JOURNEY_NAMES[`kerala/${d}`]}</a>)}
          </div>
          <div>
            <h3>Afiya</h3>
            <a href="/">Medical travel to Kerala</a>
            <a href="/treatments">Treatments</a>
          </div>
        </div>
        <details className="cj-foot__credits">
          <summary>Photo credits <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" /></svg></summary>
          <ul>
            {PHOTO_CREDITS.map((c) => (
              <li key={c.href}><a href={c.href} target="_blank" rel="noopener noreferrer">{c.what}</a>, {c.who}, {c.licence}</li>
            ))}
          </ul>
        </details>
        <p className="cj-foot__word" aria-hidden="true">Afiya Medi-Travels</p>
        <p className="cj-foot__legal">© {new Date().getFullYear()} Afiya Medi-Travels · Kochi, Kerala</p>
      </footer>

      <CalicutFX />
    </div>
  );
}
