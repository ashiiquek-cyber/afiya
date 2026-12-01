import { KERALA_JOURNEYS, PLACE_IMG, STAYS, type KeralaJourney as Journey } from "@/lib/kerala";
import { enquireHref } from "@/lib/enquire";
import { CONTACT } from "@/lib/specialties";
import KeralaFX from "./KeralaFX";
import "./kerala.scss";

/*
 * Kerala journeys (Kochi to Kochi, 8 / 9 / 10 days). The scroll follows flyward.com scene for scene:
 *  1. sticky hero, a cream veil with a cut-out (here Kerala's outline) that scales until you are
 *     through it, over a two-layer photo that eases from 1.2x to 1x (the foreground moves more)
 *  2. the statement rises over the same photo
 *  3. torn charcoal paper with an outline title, then full-height place panels
 *  4. the day-by-day route: a line that draws itself between numbered photo cards
 *  5. numbers over a bright photo, with what is included set like a row of logos
 *  6. a slider (Experiences)
 *  7. a text scene on cream (Stays)
 *  8. the closing photo with the enquiry panel, and a footer with a giant wordmark
 * Sections overlap with torn-paper edges and slide up 80px as they arrive; photos drift ±48px.
 * Afiya's own type, colours, copy and photos throughout; no Flyward artwork, code or text.
 */

const pic = (base: string) => ({ src: `${base}.webp`, srcSet: `${base}-960.webp 960w, ${base}.webp 1800w` });

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 0 9.2 6.8 16 8 9.2 9.2 8 16 6.8 9.2 0 8 6.8 6.8Z" fill="currentColor" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" className="kj-arrow">
      <path d="M2 8 8 2M3.5 2H8v4.5" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export default function KeralaJourney({ journey }: { journey: Journey }) {
  const { days, nights, name, stops } = journey;
  const enquire = enquireHref("kerala", days);
  const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${name}, ${days} days`)}`;
  const places = stops.length;

  return (
    <div className="kj" data-days={days}>
      {/* ---------- Fixed nav ---------- */}
      <header className="kj-nav" data-theme="light">
        <nav className="kj-nav__links" aria-label="On this page">
          <a href="#journey">Journey</a>
          <a href="#itinerary">Itinerary</a>
          <a href="#stays">Stays</a>
          <a href="#included">Included</a>
        </nav>
        <a className="kj-nav__word" href="/" aria-label="Afiya Medi-Travels home">Afiya</a>
        <div className="kj-nav__end">
          <nav className="kj-nav__len" aria-label="Journey length">
            {KERALA_JOURNEYS.map((j) => (
              <a key={j.days} href={`/plan-your-trip/kerala/${j.days}-days`} aria-current={j.days === days ? "page" : undefined}>{j.days}</a>
            ))}
            <span>Days</span>
          </nav>
          <a className="kj-pill kj-pill--line" href={enquire} target="_blank" rel="noopener noreferrer">Enquire</a>
        </div>
      </header>

      <main>
        {/* ---------- 1–2. Hero and statement ---------- */}
        <section className="kj-hero" data-nav="light" aria-label={`${name}, ${days} days`}>
          <div className="kj-hero__stage">
            <div className="kj-hero__photo">
              <img className="kj-hero__bg" {...pic(`${journey.hero.img}-bg`)} sizes="100vw" alt="" fetchPriority="high" />
              <img className="kj-hero__fg" {...pic(`${journey.hero.img}-fg`)} sizes="100vw" alt="" />
              <div className="kj-hero__grade" />
            </div>
            <div className="kj-hero__veil" aria-hidden="true">
              <div className="kj-hero__grid" />
            </div>
          </div>

          <div className="kj-hero__copy">
            <h1 className="kj-hero__title">
              <span>{journey.hero.title[0]}</span>
              <span>{journey.hero.title[1]}</span>
            </h1>
            <p className="kj-hero__lead">From mist-covered mountains to timeless backwaters, discover the extraordinary beauty of God’s Own Country.</p>
            <a className="kj-pill kj-pill--dark" href={enquire} target="_blank" rel="noopener noreferrer">Enquire about this journey <Arrow /></a>
            <p className="kj-hero__meta">{name} · {days} days · {nights} nights</p>
          </div>

          <div className="kj-hero__intro" id="journey">
            <h2 className="kj-hero__statement">
              <span>A journey through</span>
              <span>nature, culture</span>
              <span>&amp; serenity</span>
            </h2>
            <div className="kj-hero__body">
              {journey.intro.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </section>

        {/* ---------- 3. Places ---------- */}
        <section className="kj-places kj-torn kj-torn--b" data-nav="dark" data-slide>
          <div className="kj-places__head">
            <img className="kj-places__map" src="/kerala/kerala-line.svg" alt="" aria-hidden="true" />
            <h2 className="kj-outline"><span>{journey.placesTitle[0]}</span><span>{journey.placesTitle[1]}</span></h2>
          </div>
          <div className={`kj-panels kj-panels--${places}`}>
            {stops.map((s) => (
              <a key={s.place} className="kj-panel" href={`#day-${s.place}`}>
                <div className="kj-panel__photo"><img {...pic(PLACE_IMG[s.place].panel)} sizes="(min-width: 1024px) 50vw, 100vw" alt={PLACE_IMG[s.place].alt} loading="lazy" /></div>
                <span className="kj-pill kj-pill--glass">{s.when} <Arrow /></span>
                <div className="kj-panel__foot">
                  <div>
                    <h3>{s.name}</h3>
                    <p className="kj-cap">{s.nights}</p>
                  </div>
                  <p className="kj-panel__line">{s.line}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ---------- 4. Day by day ---------- */}
        <section className="kj-days kj-torn kj-torn--a" id="itinerary" data-nav="light" data-slide>
          <div className="kj-lines" aria-hidden="true" />
          <header className="kj-days__head">
            <h2 className="kj-h2">Day by day</h2>
            <p>{journey.dayIntro}</p>
          </header>
          <div className="kj-route">
            <svg className="kj-route__line" aria-hidden="true"><path /></svg>
            {stops.map((s, i) => (
              <article key={s.place} id={`day-${s.place}`} className={`kj-stop kj-stop--${i % 2 ? "r" : "l"}`}>
                <div className="kj-stop__photo">
                  <span className="kj-stop__n">{i + 1}</span>
                  <img {...pic(PLACE_IMG[s.place].card)} sizes="(min-width: 1024px) 26vw, 80vw" alt={PLACE_IMG[s.place].alt} loading="lazy" />
                </div>
                <div className="kj-stop__text">
                  <h3>{s.name} · {s.when}</h3>
                  <p className="kj-cap">{s.nights}</p>
                  <ol>
                    {s.days.map((d) => (
                      <li key={d.n}>
                        <p className="kj-stop__day">Day {d.n} · {d.title}</p>
                        <p>{d.line}</p>
                        {d.night && <p className="kj-cap">Night: {d.night}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- 5. At a glance ---------- */}
        <section className="kj-glance kj-torn kj-torn--c" id="included" data-nav="light" data-slide>
          <div className="kj-bg"><img {...pic("/kerala/valley-sunrise")} sizes="100vw" alt="" loading="lazy" data-drift /></div>
          <h2 className="kj-h2">The journey<br />at a glance</h2>
          <dl className="kj-stats">
            {[["Days", days], ["Nights", nights], ["Destinations", places], ["Private AC vehicle", 1]].map(([k, v]) => (
              <div key={k}>
                <dt className="kj-cap">{k}</dt>
                <dd>{v}</dd>
                <Star className="kj-star" />
              </div>
            ))}
          </dl>
          <div className="kj-incl">
            <p className="kj-cap kj-incl__label"><Star className="kj-star" />Included</p>
            <ul>{journey.included.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>

        {/* ---------- 6. Experiences ---------- */}
        <section className="kj-exp kj-torn kj-torn--a" data-nav="dark" data-slide aria-roledescription="carousel" aria-label="Experiences">
          <div className="kj-bg"><img {...pic("/kerala/munnar-hills")} sizes="100vw" alt="" loading="lazy" data-drift /></div>
          <h2 className="kj-h2">Experiences</h2>
          <div className="kj-exp__slider">
            <button type="button" className="kj-exp__btn" data-dir="-1" aria-label="Previous experience">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6 8 12l6 6" fill="none" stroke="currentColor" /></svg>
            </button>
            <ul className="kj-exp__track">
              {journey.experiences.map((e, i) => (
                <li key={e.title + i} className="kj-exp__slide" data-active={i === 0 ? "" : undefined} aria-hidden={i === 0 ? undefined : true}>
                  <img src={e.img} alt={e.title} loading="lazy" />
                  <h3>{e.title}</h3>
                  <p className="kj-cap">{e.place}</p>
                  <p className="kj-exp__line">{e.line}</p>
                </li>
              ))}
            </ul>
            <button type="button" className="kj-exp__btn" data-dir="1" aria-label="Next experience">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" fill="none" stroke="currentColor" /></svg>
            </button>
          </div>
          <p className="kj-cap kj-exp__count" aria-live="polite"><span>1</span> / {journey.experiences.length}</p>
        </section>

        {/* ---------- 7. Stays ---------- */}
        <section className="kj-stays kj-torn kj-torn--b" id="stays" data-nav="light" data-slide>
          <div className="kj-lines" aria-hidden="true" />
          <h2 className="kj-h2 kj-stays__h">Where<br />you stay</h2>
          <div className="kj-stays__cols">
            {STAYS.filter((st) => st.places.some((p) => stops.some((s) => s.place === p))).map((st) => (
              <div key={st.title}>
                <h3>{st.title}</h3>
                <p>{st.line}</p>
                <p className="kj-cap">{st.places.filter((p) => stops.some((s) => s.place === p)).map((p) => p[0].toUpperCase() + p.slice(1)).join(" · ")}</p>
              </div>
            ))}
          </div>
          <h2 className="kj-h2 kj-stays__close">Your Kerala story<br />begins here.</h2>
        </section>

        {/* ---------- 8. Enquire ---------- */}
        <section className="kj-cta kj-torn kj-torn--c" data-nav="dark" data-slide>
          <div className="kj-bg"><img {...pic(journey.cta)} sizes="100vw" alt="" loading="lazy" data-rise /></div>
          <h2 className="kj-h2 kj-cta__h"><span>Let us curate a journey</span> <span>that stays with you</span> <span>long after you return.</span></h2>
          <div className="kj-cta__panel">
            <div className="kj-cta__how">
              <h3 className="kj-cap">How it works</h3>
              <ol>
                <li><span>1</span>Tap “Enquire about this journey”</li>
                <li><span>2</span>WhatsApp opens with {name} named in the message</li>
                <li><span>3</span>A travel expert takes it from there</li>
              </ol>
            </div>
            <div className="kj-cta__go">
              <p className="kj-cta__ask">Shall we<br />begin?</p>
              <a className="kj-pill kj-pill--light" href={enquire} target="_blank" rel="noopener noreferrer">Enquire about this journey <Arrow /></a>
              <a className="kj-cta__mail" href={mail}>Speak to our travel expert</a>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- 9. Footer ---------- */}
      <footer className="kj-foot" data-nav="dark">
        <div className="kj-bg"><img {...pic("/kerala/dark-water")} sizes="100vw" alt="" loading="lazy" /></div>
        <div className="kj-foot__cols">
          <div>
            <h3 className="kj-cap">Menu</h3>
            <a href="#journey">Journey</a><a href="#itinerary">Itinerary</a><a href="#stays">Stays</a><a href="#included">Included</a>
          </div>
          <div>
            <h3 className="kj-cap">Journeys</h3>
            {KERALA_JOURNEYS.map((j) => <a key={j.days} href={`/plan-your-trip/kerala/${j.days}-days`}>{j.name} — {j.days} days</a>)}
            <a href="/plan-your-trip">All six journeys</a>
          </div>
          <div>
            <h3 className="kj-cap">Contact</h3>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={enquire} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
          <div>
            <h3 className="kj-cap">Location</h3>
            <p>Kochi, Kerala, India</p>
            <p>Afiya Medi-Travels</p>
          </div>
        </div>
        <div className="kj-foot__legal">
          <p>© {new Date().getFullYear()} Afiya Medi-Travels</p>
          <p>Kerala journeys arranged from Kochi</p>
        </div>
        <p className="kj-foot__word" aria-hidden="true">Afiya</p>
      </footer>
      <KeralaFX />
    </div>
  );
}
