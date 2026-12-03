import type { Metadata } from "next";
import { at } from "@/lib/pos";
import { SPECIALTIES_AR } from "@/lib/specialties";
import { getT } from "@/lib/tcopy";
import { CtaBand, TFooter } from "@/components/treatments/Chrome";
import { OverviewBody } from "@/components/treatments/Overview";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";

export const metadata: Metadata = {
  title: "العلاج في كيرالا — أكثر من 25 تخصصاً | عافية للسياحة العلاجية",
  description: "أكثر من 25 تخصصاً تقدمها مستشفيات معتمدة وأخصائيون مدربون دولياً في كوتشي — وتنسق عافية كل منها من البداية إلى النهاية.",
  alternates: { canonical: "/ar/treatments", languages: { en: "/treatments", ar: "/ar/treatments", "x-default": "/treatments" } },
};

// The Arabic treatments overview: same sections as /treatments, mirrored.
export default function ArabicTreatmentsPage() {
  const t = getT("ar");
  return (
    <>
      <main>
        <OverviewBody items={SPECIALTIES_AR} lang="ar" />
        <section className="sec flow" style={{ height: "calc(var(--u) * 520)", background: "#fff" }} aria-labelledby="unsure-h">
          <h2 id="unsure-h" className="abs" style={{ ...at(80, 150, 700), fontSize: "calc(var(--u) * 48)", fontWeight: 700, lineHeight: 1.2, color: "var(--teal-deep)" }} data-t-up>
            {t.unsureH}
          </h2>
          <p className="abs" style={{ ...at(820, 160, 520), fontSize: "calc(var(--u) * 20)", lineHeight: 1.7, opacity: 0.8, color: "var(--charcoal)" }} data-t-up>
            {t.unsureP}
          </p>
          <div className="abs" style={{ ...at(820, 320), display: "flex", gap: "calc(var(--u) * 20)", alignItems: "center", flexWrap: "wrap" }} data-t-up>
            <a className="btn btn--clay" href="#book">{t.consult}</a>
            <a className="tlink" href="/ar#journey">
              {t.how} <img src="/t/ui/ffd85.svg" alt="" />
            </a>
          </div>
        </section>
        <div id="book">
          <CtaBand lang="ar" />
        </div>
      </main>
      <TFooter lang="ar" />
      <TreatmentsFX />
    </>
  );
}
