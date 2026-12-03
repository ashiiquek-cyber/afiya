import type { Metadata } from "next";
import { at } from "@/lib/pos";
import { SPECIALTIES } from "@/lib/specialties";
import { CtaBand, TFooter } from "@/components/treatments/Chrome";
import { OverviewBody } from "@/components/treatments/Overview";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";

export const metadata: Metadata = {
  title: "Treatments in Kerala — 25+ specialties | Afiya Medi-Travels",
  description:
    "25+ specialties delivered by accredited hospitals and internationally trained specialists in Kochi — each coordinated end-to-end by Afiya.",
  alternates: { canonical: "/treatments", languages: { en: "/treatments", ar: "/ar/treatments", "x-default": "/treatments" } },
};

// Figma frame 19:236 "Treatments — Desktop 1440"
export default function TreatmentsPage() {
  return (
    <>
      <main>
        <OverviewBody items={SPECIALTIES} />
        {/* T04 — Not sure which specialty? */}
        <section className="sec flow" style={{ height: "calc(var(--u) * 520)", background: "#fff" }} aria-labelledby="unsure-h">
          <h2 id="unsure-h" className="abs" style={{ ...at(80, 150, 700), fontSize: "calc(var(--u) * 48)", fontWeight: 500, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--teal-deep)" }} data-t-up>
            Not sure which specialty you need?
          </h2>
          <p className="abs" style={{ ...at(820, 160, 520), fontSize: "calc(var(--u) * 20)", lineHeight: 1.55, opacity: 0.8, color: "var(--charcoal)" }} data-t-up>
            Share your reports and symptoms. A medical coordinator will review them with the right specialist and tell you
            which treatment options to consider — at no cost.
          </p>
          <div className="abs" style={{ ...at(820, 320), display: "flex", gap: "calc(var(--u) * 20)", alignItems: "center", flexWrap: "wrap" }} data-t-up>
            <a className="btn btn--clay" href="#book">Request a free consultation</a>
            <a className="tlink" href="/#journey">
              How it works <img src="/t/ui/ffd85.svg" alt="" />
            </a>
          </div>
        </section>
        <div id="book">
          <CtaBand />
        </div>
      </main>
      <TFooter />
      <TreatmentsFX />
    </>
  );
}
