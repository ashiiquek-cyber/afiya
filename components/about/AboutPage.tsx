import Image from "next/image";
import { getAbout } from "@/lib/about";
import { CONTACT } from "@/lib/specialties";
import type { Lang } from "@/lib/lang";
import { CtaBand, TFooter } from "@/components/treatments/Chrome";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";
import AboutFX from "./AboutFX";

const VALUE_ICONS = ["shield", "eye", "home", "loop"];

const Icon = ({ name, className = "abt-icon" }: { name: string; className?: string }) => (
  <span className={className} aria-hidden="true">
    <img src={`/about/${name}.svg`} alt="" width={64} height={64} />
  </span>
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

/** Figma frame 19:2 "About — Desktop 1440"; phones follow 266:1673. */
export function AboutPage({ lang = "en" }: { lang?: Lang }) {
  const t = getAbout(lang);
  return (
    <>
      <main className="abt">
        {/* A01 — full-bleed photo, headline and the journey list */}
        <section className="abt-hero" data-abt-hero aria-labelledby="abt-h1">
          <div className="abt-hero__photo" data-abt-heroimg>
            <Image src="/about/hero.webp" alt="" fill sizes="100vw" priority />
          </div>
          <div className="abt-hero__veil" />
          <h1 id="abt-h1" className="abt-hero__h" data-abt-h1>
            <Lines lines={t.heroH} />
          </h1>
          <div className="abt-hero__side">
            <span className="abt-hero__top" data-abt-heroline />
            <ol className="abt-steps">
              {t.steps.map(([k, v]) => (
                <li key={k} data-abt-step>
                  <span>{k}</span>
                  <span>{v}</span>
                </li>
              ))}
            </ol>
            <a className="abt-btn" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" data-abt-herobtn>
              {t.talk}
            </a>
          </div>
          <div className="abt-progress" aria-hidden="true" data-abt-progress>
            <img src="/about/dot.svg" alt="" width={10} height={10} />
          </div>
        </section>

        {/* A02 — statement that fills as it scrolls */}
        <section className="abt-statement">
          <p className="abt-kicker" data-t-up>{t.aboutK}</p>
          <div className="abt-fill">
            <p className="abt-fill__dim">{t.statement}</p>
            <p className="abt-fill__lit" aria-hidden="true" data-abt-fill>{t.statement}</p>
          </div>
        </section>

        {/* A03 — photo grows to full bleed */}
        <section className="abt-reveal" data-abt-reveal>
          <div className="abt-reveal__frame" data-abt-frame>
            <div className="abt-reveal__photo" data-abt-revealimg>
              <Image src="/about/theatre.webp" alt={t.theatreAlt} fill sizes="100vw" />
            </div>
          </div>
        </section>

        {/* A04 — story, tilted oval photo, mission and values */}
        <section className="abt-story" aria-labelledby="abt-story-h">
          <h2 id="abt-story-h" className="abt-story__h" data-t-rise>
            <Lines lines={t.storyH.slice(0, 2)} />
          </h2>
          <div className="abt-story__row">
            <p className="abt-story__p" data-t-up>{t.storyP}</p>
            <p className="abt-story__last" data-t-rise>
              <Lines lines={t.storyH.slice(2)} />
              <span className="abt-story__rule" data-abt-draw />
            </p>
          </div>
          <div className="abt-oval">
            <div className="abt-oval__tilt">
              <img src="/about/oval.webp" alt={t.ovalAlt} width={660} height={380} loading="lazy" data-abt-oval />
            </div>
            <p className="abt-story__team" data-t-up>{t.teamP}</p>
          </div>
          <p className="abt-mission" data-t-up>{t.mission}</p>
          <ul className="abt-values">
            {t.values.map(([k, v], i) => (
              <li key={k} data-abt-rise="values">
                <span className="abt-values__n">0{i + 1}</span>
                <Icon name={VALUE_ICONS[i]} />
                <h3>{k}</h3>
                <p>{v}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* A05 — founder */}
        <section className="abt-founder" aria-labelledby="abt-founder-h">
          <p className="abt-pill" data-t-up>{t.founderRole}</p>
          <h2 id="abt-founder-h" className="abt-founder__name" data-t-rise>
            <Lines lines={[t.founderName]} />
          </h2>
          <div className="abt-founder__body">
            <div className="abt-portrait" data-abt-portrait>
              <Image src="/about/founder.webp" alt={t.founderAlt} fill sizes="(max-width:1023px) 100vw, 37vw" />
            </div>
            <div className="abt-notes">
              <div className="abt-note" data-abt-rise="notes">
                <Icon name="quote" />
                <figure>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>{t.quoteBy}</figcaption>
                </figure>
              </div>
              <div className="abt-note" data-abt-rise="notes">
                <Icon name="user" />
                <p>{t.bio}</p>
              </div>
              <div className="abt-note" data-abt-rise="notes">
                <Icon name="pin" />
                <p>{t.today}</p>
              </div>
            </div>
          </div>
        </section>

        {/* A06 — ruled comparison */}
        <section className="abt-diff" aria-labelledby="abt-diff-h">
          <h2 id="abt-diff-h" className="abt-diff__h" data-t-up>{t.diffH}</h2>
          <div role="table" aria-labelledby="abt-diff-h">
            <div className="abt-diff__head" role="row">
              <span role="columnheader" />
              <span role="columnheader">{t.alone}</span>
              <span role="columnheader">
                <Icon name="check" className="abt-check" />
                {t.withUs}
              </span>
            </div>
            {t.rows.map(([k, a, b]) => (
              <div key={k} className="abt-diff__row" role="row" data-abt-rise="rows">
                <span role="rowheader">{k}</span>
                <span role="cell">{a}</span>
                <span role="cell">
                  <Icon name="check" className="abt-check" />
                  {b}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* A07 — wide photo band and three promises */}
        <section className="abt-control" aria-labelledby="abt-control-h">
          <div className="abt-band" data-abt-band>
            <div className="abt-band__photo" data-abt-bandimg>
              <Image src="/about/band.webp" alt={t.bandAlt} fill sizes="(max-width:1023px) 100vw, 89vw" />
            </div>
          </div>
          <h2 id="abt-control-h" className="abt-h2" data-t-up>{t.controlH}</h2>
          <ol className="abt-promises">
            {t.promises.map(([k, v], i) => (
              <li key={k} data-abt-rise="promises">
                <span>0{i + 1}</span>
                <h3>{k}</h3>
                <p>{v}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* A08 — reach */}
        <section className="abt-reach" aria-labelledby="abt-reach-h">
          <div>
            <h2 id="abt-reach-h" className="abt-h2" data-t-rise>
              <Lines lines={t.reachH} />
            </h2>
            <p data-t-up>{t.reachP}</p>
          </div>
          <ul>
            {t.places.map(([k, v]) => (
              <li key={k} data-abt-slide>
                <span>{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* A09 — closing statement */}
        <section className="abt-closing">
          <p data-t-up>{t.closing}</p>
        </section>
      </main>
      <CtaBand lang={lang} />
      <TFooter lang={lang} />
      <AboutFX />
      <TreatmentsFX />
    </>
  );
}
