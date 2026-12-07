import Image from "next/image";
import { getAbout } from "@/lib/about";
import { CONTACT } from "@/lib/specialties";
import type { Lang } from "@/lib/lang";
import { TFooter } from "@/components/treatments/Chrome";
import { getT } from "@/lib/tcopy";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";
import AboutFX from "./AboutFX";

// The About page, rebuilt in the homepage's colours and type (ivory, ink, gold; Krona One and Encode Sans).
// Copy is unchanged from lib/about.ts. The scroll has three held moments (the photo window opening in the
// hero, the seven steps as a sideways track, the values stacking as cards) with lighter reveals between.
// Photos are Unsplash stock: see photo-credits.md.

const STEP_PHOTOS = ["listen", "match", "plan", "travel", "arrive", "recover", "follow-up"];

/** Line icons from the old badge SVGs, drawn in currentColor so they work on ivory and on ink. */
const ICONS: Record<string, React.ReactNode> = {
  shield: <path d="M32 43.25C32 43.25 41 38.75 41 32V24.125L32 20.75L23 24.125V32C23 38.75 32 43.25 32 43.25Z" />,
  eye: (
    <>
      <path d="M20.75 32C20.75 32 24.6875 24.125 32 24.125C39.3125 24.125 43.25 32 43.25 32C43.25 32 39.3125 39.875 32 39.875C24.6875 39.875 20.75 32 20.75 32Z" />
      <circle cx="32" cy="32" r="3.375" />
    </>
  ),
  home: (
    <>
      <path d="M21.875 30.3125L32 21.875L42.125 30.3125" />
      <path d="M24.125 29.1875V42.125H39.875V29.1875" />
      <path d="M29.75 42.125V35.375H34.25V42.125" />
    </>
  ),
  loop: (
    <>
      <path d="M37.625 20.75L42.125 25.25L37.625 29.75" />
      <path d="M21.875 30.875V28.625C21.875 26.76 23.385 25.25 25.25 25.25H42.125" />
      <path d="M26.375 43.25L21.875 38.75L26.375 34.25" />
      <path d="M42.125 33.125V35.375C42.125 37.24 40.615 38.75 38.75 38.75H21.875" />
    </>
  ),
};
const VALUE_ICONS = ["shield", "eye", "home", "loop"];

const Icon = ({ name }: { name: string }) => (
  <svg className="ab-icon" viewBox="16 16 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

const Check = () => (
  <svg className="ab-check" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <circle cx="16" cy="16" r="16" fill="currentColor" opacity="0.18" />
    <path d="M10.5 16.5L14 20L21.5 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Lines = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((l) => (
      <span key={l} className="mask">
        <span>{l}</span>
      </span>
    ))}
  </>
);

/** Words as separate spans, so a sentence can light up one word at a time as it scrolls past. */
const Words = ({ text }: { text: string }) => (
  <>
    {text.split(" ").map((w, i) => (
      <span key={i} className="ab-w">
        {w}{" "}
      </span>
    ))}
  </>
);

export function AboutPage({ lang = "en" }: { lang?: Lang }) {
  const t = getAbout(lang);
  const ph = t.photos;
  const band = getT(lang);
  return (
    <>
      <main className="ab">
        {/* 1 — First view: a full-screen surgeon photo, the headline over it. On scroll the page holds while the
            statement lights up over the photo, then the photo fades into the ivory below. */}
        <section className="ab-hero" data-ab-hero aria-labelledby="ab-h1">
          <div className="ab-hero__frame" data-ab-heroframe>
            <div className="ab-hero__photo" data-ab-heroimg>
              <Image src="/about/story/surgery.webp" alt={ph.surgery} fill sizes="100vw" priority />
            </div>
            <div className="ab-hero__shade" data-ab-heroshade />
            <div className="ab-hero__dim" data-ab-herodim />
            <div className="ab-hero__fade" data-ab-herofade />
          </div>
          <div className="ab-hero__copy" data-ab-herocopy>
            <p className="ab-kicker ab-hero__k" data-ab-in>{t.aboutK}</p>
            <h1 id="ab-h1" className="ab-hero__h" data-ab-h1>
              <Lines lines={t.heroH} />
            </h1>
            <div className="ab-hero__foot" data-ab-in>
              <a className="ab-btn ab-btn--gold" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
                {t.talk}
              </a>
              <span className="ab-hero__cue" aria-hidden="true">
                <span />
              </span>
            </div>
          </div>
          {/* On wide screens the statement lights up over the photo while the hero holds, so the opening runs
              straight on into it. AboutFX switches this on (and the separate statement below off). */}
          <div className="ab-hero__say" data-ab-say>
            <p className="ab-hero__sayp">
              <Words text={t.statement} />
            </p>
          </div>
        </section>

        {/* 2 — The statement lights up word by word. */}
        <section className="ab-statement">
          <p className="ab-statement__p ab-lit" data-ab-lit>
            <Words text={t.statement} />
          </p>
        </section>

        {/* 3 — Story: the words stay put while the photos pass. */}
        <section className="ab-story" aria-labelledby="ab-story-h">
          <div className="ab-story__text">
            <h2 id="ab-story-h" className="ab-story__h" data-t-up>
              {t.storyH.join(" ")}
            </h2>
            <p className="ab-story__p" data-t-up>{t.storyP}</p>
          </div>
          <div className="ab-story__media">
            <figure className="ab-frame ab-frame--tall" data-ab-frame>
              <div className="ab-frame__img" data-ab-drift>
                <Image src="/about/story/airport-window.webp" alt={ph.airport} fill sizes="(max-width:1023px) 100vw, 36vw" />
              </div>
            </figure>
            <figure className="ab-story__team">
              <div className="ab-frame ab-frame--wide" data-ab-frame>
                <div className="ab-frame__img" data-ab-drift>
                  <Image src="/about/story/call.webp" alt={ph.call} fill sizes="(max-width:1023px) 100vw, 36vw" />
                </div>
              </div>
              <figcaption data-t-up>{t.teamP}</figcaption>
            </figure>
          </div>
        </section>

        {/* 4 — The seven steps run sideways while the page holds. */}
        <section className="ab-steps" data-ab-steps aria-label={t.steps.map(([k]) => k).join(", ")}>
          <div className="ab-steps__pin" data-ab-stepspin>
            <ol className="ab-steps__track" data-ab-track>
              {t.steps.map(([k, v], i) => (
                <li key={k} className="ab-step">
                  <div className="ab-step__photo">
                    <Image src={`/about/story/${STEP_PHOTOS[i]}.webp`} alt={ph.steps[i]} fill sizes="(max-width:1023px) 100vw, 34vw" />
                  </div>
                  <span className="ab-step__n">
                    {String(i + 1).padStart(2, "0")}
                    <span> / {String(t.steps.length).padStart(2, "0")}</span>
                  </span>
                  <h3 className="ab-step__k">{k}</h3>
                  <p className="ab-step__v">{v}</p>
                </li>
              ))}
              <li className="ab-step ab-step--end">
                <a className="ab-btn ab-btn--gold" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
                  {t.talk}
                </a>
              </li>
            </ol>
            <div className="ab-steps__bar" aria-hidden="true">
              <span data-ab-bar />
            </div>
          </div>
        </section>

        {/* 5 — Mission, then the four values stack up like cards. */}
        <section className="ab-values" aria-labelledby="ab-mission">
          <p id="ab-mission" className="ab-mission ab-lit" data-ab-lit>
            <Words text={t.mission} />
          </p>
          <ol className="ab-cards">
            {t.values.map(([k, v], i) => (
              <li key={k} className="ab-card" style={{ "--i": i } as React.CSSProperties} data-ab-card>
                <div className="ab-card__top">
                  <span className="ab-card__n">0{i + 1}</span>
                  <Icon name={VALUE_ICONS[i]} />
                </div>
                <h3 className="ab-card__k">{k}</h3>
                <p className="ab-card__v">{v}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6 — Founder. */}
        <section className="ab-founder" aria-labelledby="ab-founder-h">
          <div className="ab-portrait" data-ab-portrait>
            <div className="ab-portrait__view">
              <Image src="/about/founder.webp" alt={t.founderAlt} fill sizes="(max-width:1023px) 100vw, 34vw" />
            </div>
          </div>
          <div className="ab-founder__text">
            <p className="ab-pill" data-t-up>{t.founderRole}</p>
            <h2 id="ab-founder-h" className="ab-founder__name" data-t-rise>
              <Lines lines={[t.founderName]} />
            </h2>
            <figure className="ab-quote">
              <blockquote className="ab-lit" data-ab-lit>
                <Words text={t.quote} />
              </blockquote>
              <figcaption data-t-up>{t.quoteBy}</figcaption>
            </figure>
            <div className="ab-founder__bio">
              <p data-t-up>{t.bio}</p>
              <p data-t-up>{t.today}</p>
            </div>
          </div>
        </section>

        {/* 7 — The difference: each "alone" line is struck through as the Afiya line arrives. */}
        <section className="ab-diff" aria-labelledby="ab-diff-h">
          <h2 id="ab-diff-h" className="ab-diff__h" data-t-rise>
            <Lines lines={[t.diffH]} />
          </h2>
          <div className="ab-diff__table" role="table" aria-labelledby="ab-diff-h">
            <div className="ab-diff__head" role="row">
              <span role="columnheader" />
              <span role="columnheader">{t.alone}</span>
              <span role="columnheader">{t.withUs}</span>
            </div>
            {t.rows.map(([k, a, b]) => (
              <div key={k} className="ab-diff__row" role="row" data-ab-row>
                <span role="rowheader">{k}</span>
                <span role="cell" className="ab-diff__alone">
                  <span>{a}</span>
                </span>
                <span role="cell" className="ab-diff__with">
                  <Check />
                  {b}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 8 — In control: the photo opens out, then the three promises. */}
        <section className="ab-control" aria-labelledby="ab-control-h">
          <div className="ab-control__photo" data-ab-open>
            <div className="ab-frame__img" data-ab-openimg>
              <Image src="/about/story/consult.webp" alt={ph.consult} fill sizes="100vw" />
            </div>
          </div>
          <h2 id="ab-control-h" className="ab-control__h" data-t-up>{t.controlH}</h2>
          <ol className="ab-promises">
            {t.promises.map(([k, v], i) => (
              <li key={k} data-ab-rise>
                <span className="ab-promises__n">0{i + 1}</span>
                <h3>{k}</h3>
                <p>{v}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 9 — Reach, over the hills. */}
        <section className="ab-reach" data-ab-reach aria-labelledby="ab-reach-h">
          <div className="ab-reach__bg" data-ab-reachbg>
            <Image src="/about/story/tea-hills.webp" alt={ph.hills} fill sizes="100vw" />
          </div>
          <div className="ab-reach__veil" />
          <div className="ab-reach__copy">
            <h2 id="ab-reach-h" className="ab-reach__h" data-t-rise>
              <Lines lines={t.reachH} />
            </h2>
            <p data-t-up>{t.reachP}</p>
          </div>
          <ul className="ab-places">
            {t.places.map(([k, v]) => (
              <li key={k} data-ab-rise>
                <span>{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 10 — Closing line. */}
        <section className="ab-closing">
          <p className="ab-lit" data-ab-lit>
            <Words text={t.closing} />
          </p>
        </section>

        {/* 11 — Closing call to action, in the page's own ink and gold. */}
        <section className="ab-cta" aria-labelledby="ab-cta-h">
          <div className="ab-cta__card">
            <div className="ab-cta__glow" aria-hidden="true" />
            <h2 id="ab-cta-h" className="ab-cta__h" data-t-rise>
              <Lines lines={band.bandH} />
            </h2>
            <div className="ab-cta__main">
              <p className="ab-cta__p" data-t-up>{band.bandP}</p>
              <div className="ab-cta__btns" data-t-up>
                <a className="ab-btn ab-btn--gold" href={`mailto:${CONTACT.email}?subject=${band.consultSubject}`}>
                  {band.consult}
                </a>
                <a className="ab-btn ab-btn--line" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
                  {band.whatsapp}
                </a>
              </div>
            </div>
            <dl className="ab-cta__facts">
              {band.bandRows.map(([k, v]) => (
                <div key={k} data-ab-rise>
                  <dt>{k}</dt>
                  <dd>{v || CONTACT.email}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <TFooter lang={lang} />
      <AboutFX />
      <TreatmentsFX />
    </>
  );
}
