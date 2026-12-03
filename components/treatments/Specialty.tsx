import Image from "next/image";
import { at } from "@/lib/pos";
import { CONTACT, getSpecialties, indexGroups, type Specialty } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import { lp, type Lang } from "@/lib/lang";
import { BookingForm, Preloader, Stories } from "./SpecialtyClient";
import { Balls } from "./Balls";

const U = (n: number) => `calc(var(--u) * ${n})`;
const lines = (s: string) => s.split("\n");
const Mask = ({ text }: { text: string }) => (
  <>
    {lines(text).map((l, i) => (
      <span key={i} className="mask">
        <span>{l}</span>
      </span>
    ))}
  </>
);
const Pic = ({ src, alt = "", sizes = "100vw", priority }: { src: string; alt?: string; sizes?: string; priority?: boolean }) => (
  <Image src={src} alt={alt} fill sizes={sizes} className="cover" priority={priority} />
);

/** Figma frame "<Specialty> — cinematic scroll (v2)", sections C01–C14 + footer. */
export function SpecialtyPage({ s, lang = "en" }: { s: Specialty; lang?: Lang }) {
  const t = getT(lang);
  const { main: INDEX_MAIN, wellness: INDEX_WELLNESS, support: INDEX_SUPPORT } = indexGroups(getSpecialties(lang));
  const beat = s.slug === "cardiology"; // only the heart beats
  const titleLines = lines(s.title).length;
  const titleTop = 450 - (titleLines * s.titleSize * 0.9) / 2;
  // Stat balls that drop into the arc — only figures already in the data
  const balls = [
    ...s.statement.facts.map((f) => ({ label: f.label, value: f.value })),
    { label: t.areasOfCare, value: String(s.areas.length) },
    { label: t.specialtiesWord, value: t.n25 },
  ];
  const words = (t: string, dim: boolean) =>
    t.split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : <span key={`${dim}${i}`} className="word" data-dim={dim || undefined}>{w}</span>));

  return (
    <>
      <Preloader object={s.object} labels={s.preloader} beat={beat} />

      {/* C01 — Split hero: the object is alive */}
      <section className="sec sp-hero" style={{ background: "var(--ink)" }} data-hero aria-labelledby="sp-h1">
        <div className="sp-hero__panel" data-hero-panel>
          <p className="abs lbl desk" style={{ ...at(40, 796), color: "rgba(11,26,26,.6)" }}>{t.treated}</p>
          <p className="abs m15 desk" style={{ ...at(40, 818), whiteSpace: "pre" }}>{t.treatedAt}</p>
        </div>
        <img className="abs glow-pulse desk" src="/t/ui/b8c17.svg" alt="" style={at(576, 16, 868, 868)} data-hero-glow />
        <div className="obj" style={at(660, 100, 700, 700)} data-hero-obj>
          <div className={`obj__beat${beat ? " obj__beat--on" : ""}`}>
            <Image src={s.object} alt={`${s.name} — ${t.illustration}`} fill sizes="(max-width:1023px) 80vw, 50vw" className="contain" priority />
          </div>
        </div>
        <h1 id="sp-h1" className="sp-title sp-title--white" style={{ top: U(titleTop), fontSize: U(s.titleSize) }}>{s.title}</h1>
        <p className="sp-title sp-title--ink desk" aria-hidden style={{ top: U(titleTop), fontSize: U(s.titleSize) }}>{s.title}</p>
        <p className="abs m24 white hero-copy" style={{ ...at(600, 790), whiteSpace: "pre-line" }} data-hero-copy>{s.heroCaption}</p>
        <p className="abs b15 desk" style={{ ...at(1140, 810, 260), textAlign: "end", color: "rgba(255,255,255,.85)", whiteSpace: "pre-line" }} data-hero-copy>{s.heroNote}</p>
      </section>

      {/* C02 — Object scroll: callouts reveal */}
      <section className="sec sp-explore flow" data-explore aria-labelledby="explore-h">
        <p className="abs lbl w60" style={at(40, 80)}>{t.exploreK}</p>
        <h2 id="explore-h" className="abs r56" style={{ ...at(40, 108, 760), whiteSpace: "pre-line" }}>{s.explore.headline}</h2>
        <img className="abs glow-pulse desk" src="/t/ui/92696.svg" alt="" style={at(328, 168, 784, 784)} />
        <div className="obj" style={at(440, 280, 560, 560)} data-explore-obj>
          <Image src={s.object} alt="" fill sizes="(max-width:1023px) 90vw, 40vw" className="contain" />
        </div>
        <div className="callouts-m fl" style={{ position: "absolute", inset: 0 }}>
          {s.explore.callouts.map((c, i) => {
            const left = c.side === "left";
            return (
              <a key={c.title} href={`#area-${Math.min(i, 2)}`} className="callout" style={{ top: U(c.top) }} data-callout data-side={c.side}>
                <span className="abs m24" style={{ insetInlineStart: U(left ? 40 : 1060), top: 0, width: U(340), textAlign: left ? "end" : "start" }} data-callout-text>{c.title}</span>
                <span className="abs b15 w60" style={{ insetInlineStart: U(left ? 40 : 1060), top: U(34), width: U(340), textAlign: left ? "end" : "start" }} data-callout-text>{c.sub}</span>
                <span className="callout__line" style={{ insetInlineStart: U(c.lineLeft), width: U(c.lineW), ["--from" as string]: left !== (lang === "ar") ? "left" : "right" }} data-callout-line />
                <img className="callout__dot" src="/t/ui/1e708.svg" alt="" style={{ insetInlineStart: U(c.dot) }} />
                <img className="callout__ring" src="/t/ui/524c4.svg" alt="" style={{ insetInlineStart: U(c.dot - 7.5) }} />
              </a>
            );
          })}
        </div>
        <p className="abs lbl w60 desk" style={at(670, 920)}>{t.scrollExplore}</p>
        <p className="abs lbl w60 desk" style={at(1359, 920)}>
          <span className="counter"><span data-explore-count>01</span></span> / 04
        </p>
      </section>

      {/* C03 — Horizontal headline over a photo sequence */}
      <section className="sec sp-seq" data-seq aria-label={s.sequence.headline}>
        <div className="abs" style={at(0, 0, 1440, 900)}>
          {s.sequence.photos.map((p, i) => (
            <div key={p + i} className="sp-seq__photo" data-seq-photo>
              <Pic src={p} sizes="95vw" />
            </div>
          ))}
          <div className="abs" style={{ inset: 0, background: "linear-gradient(to bottom, rgba(11,26,26,.15), rgba(11,26,26,.45))" }} />
        </div>
        <p className="abs white seq-title" style={{ ...at(300, 330), fontSize: U(200), lineHeight: 0.96, letterSpacing: "-0.045em", whiteSpace: "nowrap" }} data-seq-title>
          {s.sequence.headline}
        </p>
        <p className="abs b15 desk" style={{ ...at(1080, 810, 320), textAlign: "end", color: "rgba(255,255,255,.9)", whiteSpace: "pre-line" }}>{s.sequence.caption}</p>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`sp-seq__tick${i === 0 ? " is-on" : ""}`} style={{ insetInlineStart: U(136 + i * 18) }} data-seq-tick />
        ))}
      </section>

      {/* C04 — Statement: word-by-word fill */}
      <section className="sec sp-statement flow" data-statement aria-label={t.goalAria}>
        <p className="abs r64" style={at(40, 214)}>{s.statement.lead}</p>
        <div className="abs" style={{ ...at(400, 214, 300, 380), overflow: "hidden" }} data-portrait>
          <Pic src={s.statement.portrait} sizes="(max-width:1023px) 100vw, 22vw" />
        </div>
        <div className="abs" style={at(760, 214, 640)}>
          <p className="serif" style={{ fontSize: U(48), lineHeight: 1.1, letterSpacing: "-0.03em" }} data-words>
            {words(s.statement.strong, false)}
            {words(s.statement.dim, true)}
          </p>
          <a className="btn btn--deep" style={{ marginTop: U(48) }} href={lp(lang, "/") + "#about"}>{t.aboutAfiya}</a>
        </div>
        <div className="abs fl" style={{ ...at(40, 846), display: "flex", gap: U(20), flexWrap: "wrap" }} data-facts>
          {s.statement.facts.map((f, i) => (
            <div key={f.label} style={{ width: U(220) }}>
              <p className="lbl" style={{ color: "var(--stone)" }}>{f.label}</p>
              <p style={i === 0 && (f.label === "Pricing" || f.label === "التكلفة") ? { fontSize: U(16), fontWeight: 500, lineHeight: 1.3, marginTop: U(8) } : { fontSize: U(26), fontWeight: 500, lineHeight: 1.4, letterSpacing: "-0.01em", marginTop: U(8) }}>{f.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* C05 — Areas of care: pinned panels, 3 states */}
      <section className="sec sp-areas" data-areas aria-labelledby="areas-h">
        <h2 id="areas-h" className="sr-only">{s.areasLabel.replace(":", "")}</h2>
        {s.areas.map((a, i) => (
          <div key={a.name} id={`area-${i}`} className="sp-area" data-area>
            <div className="sp-area__photo" data-area-photo>
              <Pic src={a.photo} sizes="(max-width:1023px) 100vw, 50vw" />
              <div className="abs" style={{ ...at(0, 480, 720, 420), background: "linear-gradient(to bottom, rgba(11,26,26,0), rgba(11,26,26,.85))" }} />
            </div>
            <h3 className={`sp-area__title${i === 0 ? " is-on" : ""}`} data-area-title>
              <Mask text={a.title} />
            </h3>
            <div className={`sp-area__col${i === 0 ? " is-on" : ""}`} data-area-col>
              <p className="lbl w60">{t.solutions}</p>
              <p style={{ fontSize: U(22), fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.01em", marginTop: U(15) }}>{a.desc}</p>
              <div style={{ display: "flex", gap: U(16), marginTop: U(36) }}>
                <div style={{ position: "relative", width: U(100), height: U(220), flex: "none" }}>
                  <Pic src={a.thumb} sizes="120px" />
                </div>
                <ul style={{ flex: 1 }}>
                  {a.services.map((sv) => (
                    <li key={sv}>
                      <a className="svc" href={`#book`} data-svc={sv}>
                        <span>{sv}</span>
                        <span aria-hidden>↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <a className="btn btn--glass" style={{ marginTop: U(208 - 0), float: "inline-end" as never }} href="#book">{a.cta}</a>
            </div>
          </div>
        ))}
        <div className="abs sp-index desk" style={{ ...at(40, 716), zIndex: 4 }}>
          <p className="lbl w60" style={{ marginBottom: U(10) }}>{s.areasLabel}</p>
          {s.areas.map((a, i) => (
            <button key={a.name} className={i === 0 ? "is-on" : ""} data-area-idx={i}>{a.name}</button>
          ))}
        </div>
      </section>

      {/* C06 — Technology reveal: the photo clips away upward */}
      <section className="sec sp-reveal" data-reveal-sec aria-hidden>
        <div className="abs" style={{ inset: 0 }} data-reveal-photo>
          <Pic src={s.tech.reveal} />
          <div className="abs" style={{ ...at(0, 500, 1440, 400), background: "linear-gradient(to bottom, rgba(11,26,26,0), rgba(11,26,26,.6))" }} />
        </div>
        <p className="abs r150 white nowrap" style={{ left: "50%", top: U(716), transform: "translateX(-50%)" }} data-t-rise>
          <span className="mask"><span>{s.tech.word}</span></span>
        </p>
      </section>

      {/* C07 — Technology headline (words drift apart on scroll) */}
      <section className="sec sp-tech-head flow" aria-label={s.tech.headline}>
        <p className="abs r104" style={{ ...at(40, 96, 1360), textAlign: "center" }} data-t-rise data-drift>
          <Mask text={s.tech.headline} />
        </p>
      </section>

      {/* C08 — Technology: pinned scroll-spy */}
      <section className="sec sp-tech flow" data-tech aria-labelledby="tech-h">
        <p className="abs desk serif" style={{ ...at(80, 380), fontSize: U(110), lineHeight: 0.96, letterSpacing: "-0.03em" }}>
          <span className="counter"><span data-tech-count>01</span></span>
        </p>
        <p className="abs lbl desk" style={{ ...at(214, 456), color: "var(--stone)" }}>/ 0{s.tech.items.length}</p>
        <div className="abs" style={{ ...at(300, 130, 480, 640), overflow: "hidden" }}>
          {s.tech.photos.map((p, i) => (
            <div key={p + i} className="tech-photo" data-tech-photo>
              <Pic src={p} sizes="(max-width:1023px) 100vw, 34vw" />
            </div>
          ))}
        </div>
        <div className="abs" style={at(840, 130, 560)}>
          <h2 id="tech-h" className="lbl tech-label" style={{ color: "var(--stone)" }}>{s.tech.label}</h2>
          <div className="tech-window" data-tech-window>
          <div className="tech-list" data-tech-list>
          {s.tech.items.map((ti, i) => (
            <div key={ti.title} className={`tech-item${i === 0 ? " is-on" : ""}`} style={{ position: "relative", insetInlineStart: 0 }} data-tech-item={i}>
              <p className="tech-item__t">{ti.title}</p>
              <span className="tech-item__more">{t.learnMore}</span>
              <div className="tech-item__d">
                <p>{ti.desc}</p>
              </div>
            </div>
          ))}
          </div>
          </div>
        </div>
      </section>

      {/* C09 — Team of specialists */}
      <section className="sec sp-team flow" data-team aria-labelledby="team-h">
        <div className="abs sp-team-photo" style={{ ...at(0, 0, 1440, 900), overflow: "hidden" }}>
          <div className="abs" style={{ inset: "-8% 0" }} data-parallax="0.15">
            <Pic src={s.team.photo} />
          </div>
          <div className="abs" style={{ ...at(0, 0, 1440, 360), background: "linear-gradient(to bottom, rgba(11,26,26,.75), rgba(11,26,26,0))" }} />
          <div className="abs" style={{ ...at(0, 600, 1440, 300), background: "linear-gradient(to bottom, rgba(11,26,26,0), #0b1a1a)" }} />
        </div>
        <h2 id="team-h" className="abs r150 white nowrap" style={{ left: "50%", top: U(64), transform: "translateX(-50%)" }} data-letters>
          {s.team.headline}
        </h2>
        {[0, 1, 2].map((i) => (
          <div key={i} className="abs" style={at(40 + i * 460, 980, 420)} data-t-up>
            <p className="serif" style={{ fontSize: U(32), fontWeight: 500, lineHeight: 1.4, letterSpacing: "-0.01em" }}>{i === 0 ? s.team.lead.name : s.team.otherName}</p>
            <p className="b15 w60" style={{ marginTop: U(12) }}>{i === 0 ? s.team.lead.role : t.specConfirm}</p>
            <p className="b15" style={{ marginTop: U(22), color: "rgba(255,255,255,.8)", width: U(400) }}>{t.bio}</p>
            <div style={{ height: 1, background: "rgba(255,255,255,.18)", marginTop: U(48), width: U(400) }} />
          </div>
        ))}
        <p className="abs serif" style={{ ...at(40, 1300), fontSize: U(32), fontWeight: 500, lineHeight: 1.2, letterSpacing: "-0.01em", whiteSpace: "pre-line" }} data-t-up>
          {t.teamLine}
        </p>
        <a className="abs btn btn--glass" style={{ insetInlineEnd: U(40), top: U(1316) }} href={lp(lang, "/") + "#doctors"}>{t.meet}</a>
      </section>

      {/* C10 — Why Afiya: orbit lines */}
      <section className="sec sp-why flow" data-why aria-label={t.whyAria}>
        <div className="why-stage" data-why-stage>
          <img className="abs orbit-c" src="/t/ui/5df09.svg" alt="" style={at(-450, 450, 900, 900)} data-orbit-l />
          <img className="abs orbit-c" src="/t/ui/5df09.svg" alt="" style={at(990, 450, 900, 900)} data-orbit-r />
          <p className="abs r104" style={at(40, 560)} data-why-l>{t.weAre[0]}<em>{t.weAre[1]}</em></p>
          <p className="abs r104" style={{ insetInlineEnd: U(40), top: U(560) }} data-why-r>{t.toBring[0]}<em>{t.toBring[1]}</em></p>
          <p className="abs lbl desk" style={{ ...at(680, 596, 80), textAlign: "center", color: "rgba(255,255,255,.7)" }} data-why-c>
            {t.whyAfiya[0]}
            <br />
            {t.whyAfiya[1]}
          </p>
          <p className="abs r104 nowrap" style={{ left: "50%", top: U(674), transform: "translateX(-50%)" }} data-why-b>{s.why}</p>
          <Balls items={balls} />
        </div>
      </section>

      {/* C11 — Patient stories: arc + quote */}
      <section className="sec sp-stories flow" data-stories aria-labelledby="stories-h">
        <Stories tags={s.stories.tags} attribution={s.stories.attribution} lang={lang} />
      </section>

      {/* C12 — Closing: split headline, the dome rises */}
      <section className="sec sp-close" data-close aria-label={`${s.closing.line1} ${s.closing.line2}`}>
        <div className="abs" style={{ inset: "-10% 0" }} data-parallax="0.2">
          <Pic src={s.closing.photo} />
        </div>
        <div className="abs" style={{ inset: 0, background: "linear-gradient(to bottom, rgba(11,26,26,.2), rgba(11,26,26,.6))" }} />
        <p className="abs lbl desk" style={{ ...at(600, 400, 240), textAlign: "center", color: "rgba(255,255,255,.8)", whiteSpace: "pre-line" }}>{s.closing.label}</p>
        <p className="abs r104 nowrap close-l" style={at(40, 470)} data-close-l>{s.closing.line1}</p>
        <p className="abs r104 nowrap close-r" style={{ insetInlineEnd: U(40), top: U(590), textAlign: "end" }} data-close-r>{s.closing.line2}</p>
      </section>

      {/* C13 — All specialties (index) */}
      <section className="sec sp-index-sec flow" aria-labelledby="ix-h">
        <h2 id="ix-h" className="abs r56" style={at(40, 96)}>{t.allSpecialties}</h2>
        <p className="abs b15 desk" style={{ insetInlineEnd: U(40), top: U(124), color: "var(--stone)" }}>{t.indexNote}</p>
        {INDEX_MAIN.map((x, i) => (
          <IxRow key={x.slug} x={x} cur={x.slug === s.slug} left={40 + (i % 4) * 340} top={220 + Math.floor(i / 4) * 60} w={300} lang={lang} />
        ))}
        <p className="abs lbl" style={{ ...at(40, 616), color: "var(--stone)" }}>{t.wellness}</p>
        {INDEX_WELLNESS.map((x) => <IxRow key={x.slug} x={x} cur={x.slug === s.slug} left={40} top={640} w={640} lang={lang} />)}
        <p className="abs lbl" style={{ ...at(720, 616), color: "var(--stone)" }}>{t.support}</p>
        {INDEX_SUPPORT.map((x) => <IxRow key={x.slug} x={x} cur={x.slug === s.slug} left={720} top={640} w={640} lang={lang} />)}
        <a className="abs b15" style={{ ...at(40, 744), color: "var(--teal-ink)", fontWeight: 500 }} href={lp(lang, "/treatments")}>{t.back}</a>
      </section>

      {/* C14 — Book a free consultation */}
      <section id="book" className="sec sp-book flow" aria-labelledby="book-h">
        <div className="abs" style={{ ...at(40, 80), display: "flex", gap: U(12) }}>
          {[["IG", "Instagram"], ["in", "LinkedIn"], ["YT", "YouTube"]].map(([abbr, l]) => (
            <a key={abbr} href="#" aria-label={t.social(l)} style={{ width: U(48), height: U(48), borderRadius: "50%", border: "1px solid rgba(255,255,255,.4)", display: "grid", placeItems: "center", fontSize: U(13), fontWeight: 500 }}>{abbr}</a>
          ))}
        </div>
        <h2 id="book-h" className="abs serif" style={{ ...at(720, 80, 680), fontSize: U(52), lineHeight: 1.05, letterSpacing: "-0.03em", whiteSpace: "pre-line" }}>{s.cta}</h2>
        <BookingForm specialty={s.name} lang={lang} />
        <p className="abs lbl w60" style={at(40, 690)}>{t.orMessage}</p>
        <a className="abs btn btn--glass" style={at(40, 716)} href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a>
      </section>
    </>
  );
}

function IxRow({ x, cur, left, top, w, lang }: { x: Specialty; cur: boolean; left: number; top: number; w: number; lang: Lang }) {
  return (
    <a className={`ix-row${cur ? " is-current" : ""}`} style={at(left, top, w)} href={lp(lang, `/treatments/${x.slug}`)} aria-current={cur ? "page" : undefined} data-ix>
      <span>{x.name}</span>
      <span aria-hidden>{cur ? "●" : "↗"}</span>
    </a>
  );
}
