import { Gilda_Display, Oswald } from "next/font/google";
import { PHOTO_CREDITS } from "@/lib/calicut";
import { COAST_NORTH, GATEWAYS, GEO, KERALA_SVG, SOUL, keralaXY, type GeoKey, type PlanJourney as Journey } from "@/lib/plan";
import { CONTACT } from "@/lib/specialties";
import { svgPath } from "@/lib/svg";
import PlanFX from "./PlanFX";
import "./plan.scss";

const display = Oswald({ weight: ["300", "400", "500", "600"], subsets: ["latin"], variable: "--pj-display", display: "swap" });
const serif = Gilda_Display({ weight: "400", subsets: ["latin"], variable: "--pj-serif", display: "swap" });

const [KOCHI, CALICUT] = GATEWAYS;
const TRAVEL = [
  { src: "/calicut/ghat-road.webp", alt: "Hairpin bends of the Thamarassery ghat road." },
  { src: "/plan/valley-dawn.webp", alt: "Tea valley and a river at dawn." },
  { src: "/plan/tea-mist.webp", alt: "Mist lifting over tea-covered hills." },
];
const pad2 = (n: number) => String(n).padStart(2, "0");

/* ---------- Small pieces ---------- */

/** Text split into masked characters for the reveal; screen readers get the plain text. */
function Chars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`pj-chars ${className ?? ""}`}>
      <span className="pj-sr">{text}</span>
      <span aria-hidden="true" className="pj-chars__row">
        {[...text].map((ch, i) => (
          <span key={i} className="pj-c">
            <span>{ch === " " ? " " : ch}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** A line that rises out of a mask. */
const Line = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={`pj-line ${className ?? ""}`}>
    <span>{children}</span>
  </span>
);

/** A photo with its 960px version for phones. `src` is "/dir/name.webp" and "/dir/name-960.webp" must exist. */
const Pic = ({ src, alt = "", eager }: { src: string; alt?: string; eager?: boolean }) => (
  <picture>
    <source media="(max-width: 900px)" srcSet={src.replace(/\.webp$/, "-960.webp")} />
    <img src={src} alt={alt} loading={eager ? undefined : "lazy"} decoding="async" />
  </picture>
);

const Mark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18.6" />
    <ellipse cx="20" cy="20" rx="8.4" ry="18.6" />
  </svg>
);

const Arrow = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 7h10M8 3l4 4-4 4" />
  </svg>
);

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

/**
 * The journey's loop on a small map: equirectangular, corrected for latitude, fitted to the
 * places it visits. Positions are real coordinates; the line between them is schematic.
 */
function RouteMap({ route, label }: { route: GeoKey[]; label: string }) {
  const W = 220, H = 150, PAD = 22;
  const pts = route.map((k) => GEO[k]);
  const lat0 = (Math.max(...pts.map((p) => p.lat)) + Math.min(...pts.map((p) => p.lat))) / 2;
  const kx = Math.cos((lat0 * Math.PI) / 180);
  const xs = pts.map((p) => p.lon * kx), ys = pts.map((p) => -p.lat);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((W - PAD * 2) / (maxX - minX), (H - PAD * 2) / (maxY - minY));
  const ox = (W - (maxX - minX) * s) / 2, oy = (H - (maxY - minY) * s) / 2;
  const xy = (k: GeoKey): [number, number] => [ox + (GEO[k].lon * kx - minX) * s, oy + (-GEO[k].lat - minY) * s];
  // Loop routes start and end in the same city: nudge the return leg so the loop reads.
  const line = route.map((k, i) => {
    const [x, y] = xy(k);
    return i > 0 && i < route.length - 1 && i === route.length - 2 ? [x, y + 4] as [number, number] : [x, y] as [number, number];
  });
  const unique = [...new Set(route)];
  return (
    <svg className="pj-route" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <path className="pj-route__line" d={smooth(line)} pathLength={1} />
      {unique.map((k, i) => {
        const [x, y] = xy(k);
        const right = x < W * 0.55;
        return (
          <g key={k} className="pj-route__stop" data-i={i}>
            <circle cx={x} cy={y} r={i === 0 ? 4 : 2.6} className={i === 0 ? "is-home" : undefined} />
            <text x={x + (right ? 8 : -8)} y={y + 3.5} textAnchor={right ? "start" : "end"}>
              {GEO[k].label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Everything a journey shows, shared by the Kochi chapters and the Calicut gallery. */
function JourneyCopy({ j, gateway }: { j: Journey; gateway: string }) {
  const n = pad2(j.days);
  return (
    <div className="pj-jc">
      <p className="pj-jc__kicker pj-st">
        <span>{gateway} to {gateway}</span>
        <span>{j.days} days · {j.nights} nights</span>
      </p>
      <h3 className="pj-jc__name pj-st">{j.name}</h3>
      <p className="pj-jc__summary pj-st">{j.summary}</p>
      <ol className="pj-jc__stops" aria-label="Where you stay">
        {j.stops.map((s) => (
          <li key={s.name + s.when} className="pj-st">
            <span className="pj-jc__place">{s.name}</span>
            <span>{s.when}</span>
            <span>{s.nights}</span>
          </li>
        ))}
      </ol>
      <ul className="pj-jc__hl pj-st" aria-label="Highlights">
        {j.highlights.map((h) => <li key={h}>{h}</li>)}
      </ul>
      {j.facts && (
        <ul className="pj-jc__facts pj-st" aria-label="Facts">
          {j.facts.map((f) => <li key={f}>{f}</li>)}
        </ul>
      )}
      <div className="pj-jc__foot pj-st">
        <RouteMap route={j.route} label={`Route: ${j.route.map((k) => GEO[k].label).join(", ")}`} />
        <a className="pj-cta" href={j.href} data-magnetic data-cursor="Explore">
          <span className="pj-cta__label">Explore itinerary</span>
          <span className="pj-cta__sr pj-sr">: {j.name}, {n} days</span>
          <Arrow />
        </a>
      </div>
    </div>
  );
}

/* ---------- Kerala outline, for the turn north ---------- */
const KERALA = svgPath("trip/kerala-upright.svg");
const NORTH_LINE = smooth(COAST_NORTH.map(([a, b]) => keralaXY(a, b)));
const [KX, KY] = keralaXY(GEO.kochi.lat, GEO.kochi.lon);
const [CX, CY] = keralaXY(GEO.calicut.lat, GEO.calicut.lon);

export default function PlanJourney() {
  const allJourneys = GATEWAYS.flatMap((g) => g.journeys.map((j) => ({ ...j, city: g.city })));

  return (
    <div className={`pj ${display.variable} ${serif.variable}`}>
      <a className="pj-skip" href="#choose">Skip to the six journeys</a>

      <header className="pj-nav">
        <a className="pj-nav__logo" href="/" aria-label="Afiya Medi-Travels home">
          <Mark />
          <span>Afiya</span>
        </a>
        <nav aria-label="Plan your trip" className="pj-nav__links">
          <a href="#kochi" data-goto="kochi">From Kochi</a>
          <a href="#calicut" data-goto="calicut">From Calicut</a>
          <a href="#choose" data-goto="choose">All journeys</a>
        </nav>
        <a className="pj-nav__enquire" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
          Enquire
        </a>
      </header>

      {/* Scroll progress: scene number, scene name and a hairline that fills. */}
      <div className="pj-progress" aria-hidden="true">
        <span className="pj-progress__no">01</span>
        <span className="pj-progress__bar"><i /></span>
        <span className="pj-progress__name">The arrival</span>
      </div>
      <div className="pj-cursor" aria-hidden="true"><span className="pj-cursor__label" /></div>

      <main>
        {/* ===== 01 The arrival  +  02 Follow the journey (one continuous stage) ===== */}
        <section className="pj-open" id="arrival" data-scene="01" data-name="The arrival" aria-labelledby="pj-h1">
          <div className="pj-open__stage pj-stage">
            <div className="pj-open__far pj-layer">
              <picture>
                <source media="(max-width: 900px)" srcSet="/calicut/hero-960.webp" />
                <img src="/calicut/hero.webp" alt="Hills above a sea of morning cloud." fetchPriority="high" />
              </picture>
            </div>
            <div className="pj-open__shade pj-layer" aria-hidden="true" />

            <div className="pj-open__title">
              <p className="pj-kicker"><Line>The art of travelling</Line></p>
              <h1 id="pj-h1" className="pj-open__h1">
                <Chars text="Kerala" className="pj-open__w1" />
                <Chars text="Unfolds." className="pj-open__w2" />
              </h1>
              <p className="pj-open__support"><Line>Your journey. Your pace. Your Kerala.</Line></p>
            </div>

            {/* Foreground: the lower hills, cut from the same photo, travel faster than the sky. */}
            <div className="pj-open__fore pj-layer" aria-hidden="true">
              <Pic src="/calicut/hero.webp" eager />
            </div>
            <div className="pj-mist pj-layer" aria-hidden="true" />

            {/* 02: the road through Kerala */}
            <div className="pj-travel pj-layer">
              {TRAVEL.map((t, i) => (
                <figure className="pj-travel__f" data-i={i} key={t.src}>
                  <Pic src={t.src} alt={t.alt} eager />
                </figure>
              ))}
            </div>
            <h2 className="pj-beyond" aria-label="Beyond the ordinary.">
              <Line className="pj-beyond__w">Beyond</Line>
              <Line className="pj-beyond__w">the</Line>
              <Line className="pj-beyond__w">ordinary.</Line>
            </h2>
            {/* The lower hills of each frame, in front of the words. */}
            <div className="pj-travel__fore pj-layer" aria-hidden="true">
              {TRAVEL.map((t, i) => (
                <figure className="pj-travel__ff" data-i={i} key={t.src}><Pic src={t.src} eager /></figure>
              ))}
            </div>

            <p className="pj-two">
              <Line>Two starting points.</Line>
              <Line>Six extraordinary journeys.</Line>
            </p>

            <div className="pj-split pj-layer">
              <a className="pj-split__half pj-split__kochi" href="#kochi" data-goto="kochi" data-cursor="Kochi">
                <Pic src="/plan/kochi-nets.webp" alt="Chinese fishing nets at Fort Kochi." eager />
                <span className="pj-split__label">
                  <span className="pj-split__no">{KOCHI.no} / {KOCHI.label}</span>
                  <span className="pj-split__city">Kochi</span>
                  <span className="pj-split__meta">08 · 09 · 10 days</span>
                </span>
              </a>
              <a className="pj-split__half pj-split__calicut" href="#calicut" data-goto="calicut" data-cursor="Calicut">
                <Pic src="/calicut/stay-calicut.webp" alt="Evening on Kozhikode beach." eager />
                <span className="pj-split__label">
                  <span className="pj-split__no">{CALICUT.no} / {CALICUT.label}</span>
                  <span className="pj-split__city">Calicut</span>
                  <span className="pj-split__meta">07 · 09 · 11 days</span>
                </span>
              </a>
            </div>

            <div className="pj-cue" aria-hidden="true"><span>Scroll</span><i /></div>
          </div>
        </section>

        {/* ===== 03 Kochi to Kochi ===== */}
        <section className="pj-kochi" id="kochi" data-scene="03" data-name="Kochi to Kochi" aria-labelledby="pj-kochi-h">
          <div className="pj-kochi__stage pj-stage">
            <div className="pj-kochi__bgs pj-layer">
              <div className="pj-kochi__bg pj-kochi__bg--intro">
                <Pic src="/plan/kochi-nets.webp" />
                <i className="pj-kochi__shade" />
              </div>
            </div>

            <header className="pj-gate pj-kochi__intro">
              <p className="pj-gate__no"><Line>{KOCHI.no} / {KOCHI.label}</Line></p>
              <h2 id="pj-kochi-h" className="pj-gate__h">
                <Chars text="Kochi" />
                <Chars text="to Kochi" className="pj-gate__to" />
              </h2>
              <p className="pj-gate__sub"><Line>Three private road journeys, arranged from Kochi.</Line></p>
            </header>

            {KOCHI.journeys.map((j, i) => (
              <article className="pj-ch" data-i={i} id={`kochi-${j.days}`} key={j.days} aria-label={`${j.name}, ${j.days} days`}>
                <div className="pj-ch__bg">
                  <picture>
                    <source media="(max-width: 900px)" srcSet={j.imgSmall} />
                    <img src={j.img} alt={j.alt} loading="lazy" />
                  </picture>
                  <div className="pj-ch__scrim" aria-hidden="true" />
                </div>
                <p className="pj-ch__num" aria-hidden="true">
                  {[...pad2(j.days)].map((d, k) => <span key={k} className="pj-digit"><span>{d}</span></span>)}
                  <span className="pj-ch__unit">Days</span>
                </p>
                <JourneyCopy j={j} gateway="Kochi" />
              </article>
            ))}

            <nav className="pj-chapters" aria-label="Kochi journeys">
              <ol>
                {KOCHI.journeys.map((j, i) => (
                  <li key={j.days}>
                    <a href={`#kochi-${j.days}`} data-chapter={i}>
                      <span>{pad2(i + 1)}</span> — {pad2(j.days)} days
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </section>

        {/* ===== 04 The transition north ===== */}
        <section className="pj-north" data-scene="04" data-name="The journey north" aria-labelledby="pj-north-h">
          <div className="pj-north__stage pj-stage">
            <div className="pj-north__from pj-layer" aria-hidden="true">
              <Pic src={KOCHI.journeys[2].img} />
            </div>
            <div className="pj-map" aria-hidden="true">
              <svg viewBox={`0 0 ${KERALA_SVG.w} ${KERALA_SVG.h}`} preserveAspectRatio="xMidYMid meet">
                <path className="pj-map__land" d={KERALA.d} />
                <path className="pj-map__edge" d={KERALA.d} pathLength={1} />
                <path className="pj-map__route" d={NORTH_LINE} pathLength={1} />
                <g className="pj-map__pin pj-map__pin--kochi">
                  <circle cx={KX} cy={KY} r="14" className="pj-map__pulse" />
                  <circle cx={KX} cy={KY} r="5" />
                  <text x={KX - 22} y={KY + 7} textAnchor="end">Kochi</text>
                </g>
                <g className="pj-map__pin pj-map__pin--calicut">
                  <circle cx={CX} cy={CY} r="14" className="pj-map__pulse" />
                  <circle cx={CX} cy={CY} r="5" />
                  <text x={CX + 22} y={CY + 7}>Calicut</text>
                </g>
                <circle className="pj-map__car" cx={KX} cy={KY} r="7" />
              </svg>
              <i className="pj-map__at pj-map__at--kochi" style={{ left: `${(KX / KERALA_SVG.w) * 100}%`, top: `${(KY / KERALA_SVG.h) * 100}%` }} />
              <i className="pj-map__at pj-map__at--calicut" style={{ left: `${(CX / KERALA_SVG.w) * 100}%`, top: `${(CY / KERALA_SVG.h) * 100}%` }} />
            </div>
            <div className="pj-north__copy">
              <h2 id="pj-north-h" className="pj-north__h">
                <Chars text="The journey" />
                <Chars text="continues." />
              </h2>
              <p className="pj-north__lat">
                <span className="pj-north__deg">9.93</span>° N
                <span className="pj-north__leg">Kochi <i /> Calicut</span>
              </p>
            </div>
            <div className="pj-north__to pj-layer" aria-hidden="true">
              <Pic src="/calicut/stays-valley.webp" />
            </div>
          </div>
        </section>

        {/* ===== 05 Calicut to Calicut: vertical scroll drives a horizontal gallery ===== */}
        <section className="pj-calicut" id="calicut" data-scene="05" data-name="Calicut to Calicut" aria-labelledby="pj-calicut-h">
          <div className="pj-calicut__stage pj-stage">
            <div className="pj-track">
              <div className="pj-panel pj-panel--intro">
                <div className="pj-panel__media">
                  <Pic src="/calicut/stays-valley.webp" alt="Forested hills in drifting cloud." />
                </div>
                <header className="pj-gate pj-calicut__intro">
                  <p className="pj-gate__no"><Line>{CALICUT.no} / {CALICUT.label}</Line></p>
                  <h2 id="pj-calicut-h" className="pj-gate__h">
                    <Chars text="Calicut" />
                    <Chars text="to Calicut" className="pj-gate__to" />
                  </h2>
                  <p className="pj-gate__sub"><Line>Start and end at Calicut International Airport (CCJ).</Line></p>
                </header>
              </div>
              {CALICUT.journeys.map((j, i) => (
                <article className="pj-panel" data-i={i} id={`calicut-${j.days}`} key={j.days} aria-label={`${j.name}, ${j.days} days`}>
                  <div className="pj-panel__media">
                    <picture>
                      <source media="(max-width: 900px)" srcSet={j.imgSmall} />
                      <img src={j.img} alt={j.alt} loading="lazy" />
                    </picture>
                  </div>
                  <div className="pj-panel__scrim" aria-hidden="true" />
                  <p className="pj-panel__num" aria-hidden="true">{pad2(j.days)}</p>
                  <JourneyCopy j={j} gateway="Calicut" />
                  <p className="pj-panel__count" aria-hidden="true">{pad2(i + 1)} / {pad2(CALICUT.journeys.length)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== 06 The soul of Kerala ===== */}
        <section className="pj-soul" data-scene="06" data-name="The soul of Kerala" aria-labelledby="pj-soul-h">
          <div className="pj-soul__stage pj-stage">
            <h2 id="pj-soul-h" className="pj-soul__h">
              <Chars text="Some places" />
              <Chars text="stay with you." />
            </h2>
            <ul className="pj-soul__tiles">
              {SOUL.map((s, i) => (
                <li className="pj-tile" data-i={i} key={s.img}>
                  <figure>
                    <div className="pj-tile__img">
                      <picture>
                        <source media="(max-width: 900px)" srcSet={s.small} />
                        <img src={s.img} alt={s.alt} loading="lazy" />
                      </picture>
                    </div>
                    <figcaption><span>{s.place}</span>{s.where}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            <div className="pj-soul__full" aria-hidden="true">
              <Pic src="/calicut/tea-texture.webp" />
              <i className="pj-soul__veil" />
            </div>
            <p className="pj-soul__note">Every place here is on one of the six journeys.</p>
          </div>
        </section>

        {/* ===== 07 Where will your story begin? ===== */}
        <section className="pj-final" id="choose" data-scene="07" data-name="Begin" aria-labelledby="pj-final-h">
          <div className="pj-final__stage pj-stage">
            <div className="pj-final__media pj-layer">
              <div className="pj-final__bg is-on" data-bg="base">
                <Pic src="/plan/still-water.webp" />
              </div>
              <div className="pj-final__bg" data-bg="kochi">
                <Pic src="/plan/kochi-nets.webp" />
              </div>
              <div className="pj-final__bg" data-bg="calicut">
                <Pic src="/calicut/ghat-road.webp" />
              </div>
              <div className="pj-final__scrim" aria-hidden="true" />
            </div>
            <h2 id="pj-final-h" className="pj-final__h">
              <Line>Where will</Line>
              <Line>your story</Line>
              <Line>begin?</Line>
            </h2>
            <div className="pj-choose">
              {GATEWAYS.map((g) => (
                <div className="pj-choice" data-bg-key={g.key} key={g.key}>
                  <p className="pj-choice__no">{g.no} / {g.label}</p>
                  <a className="pj-choice__city" href={`#${g.key}`} data-goto={g.key} data-cursor={g.city}>
                    {g.city}
                  </a>
                  <ul className="pj-choice__days" aria-label={`Journeys from ${g.city}`}>
                    {g.journeys.map((j) => (
                      <li key={j.days}>
                        <a href={j.href} data-magnetic data-cursor="Open">
                          <span className="pj-choice__n">{pad2(j.days)}</span>
                          <span className="pj-choice__name">{j.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="pj-choice__unit">Days</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="pj-foot">
        <div className="pj-foot__cols">
          <Mark className="pj-foot__mark" />
          <div>
            <h3>Enquiries</h3>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <span>Arabic or English</span>
          </div>
          {GATEWAYS.map((g) => (
            <div key={g.key}>
              <h3>From {g.city}</h3>
              {g.journeys.map((j) => <a key={j.days} href={j.href}>{j.name} — {j.days} days</a>)}
            </div>
          ))}
          <div>
            <h3>Afiya</h3>
            <a href="/">Medical travel to Kerala</a>
            <a href="/treatments">Treatments</a>
          </div>
        </div>
        <details className="pj-foot__credits">
          <summary>Photo credits</summary>
          <ul>
            {PHOTO_CREDITS.map((c) => (
              <li key={c.href}><a href={c.href} target="_blank" rel="noopener noreferrer">{c.what}</a>, {c.who}, {c.licence}</li>
            ))}
          </ul>
        </details>
        <p className="pj-foot__word" aria-hidden="true">Afiya Medi-Travels</p>
        <p className="pj-foot__legal">© {new Date().getFullYear()} Afiya Medi-Travels · Kochi, Kerala</p>
      </footer>

      {/* Structured list of the six journeys for search engines. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Plan your trip: Kerala journeys",
            itemListElement: allJourneys.map((j, i) => ({
              "@type": "ListItem", position: i + 1, name: `${j.name} — ${j.days} days`,
              url: `https://afiyameditravels.com${j.href}`,
            })),
          }),
        }}
      />
      <PlanFX />
    </div>
  );
}
