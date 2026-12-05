import type { Metadata } from "next";
import { SPECIALTIES_AR } from "@/lib/specialties";
import { TFooter } from "@/components/treatments/Chrome";
import { Closing } from "@/components/treatments/Closing";
import { OverviewBody } from "@/components/treatments/Overview";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";

export const metadata: Metadata = {
  title: "العلاج في كيرالا — أكثر من 25 تخصصاً | عافية للسياحة العلاجية",
  description: "أكثر من 25 تخصصاً تقدمها مستشفيات معتمدة وأخصائيون مدربون دولياً في كوتشي — وتنسق عافية كل منها من البداية إلى النهاية.",
  alternates: { canonical: "/ar/treatments", languages: { en: "/treatments", ar: "/ar/treatments", "x-default": "/treatments" } },
};

// The Arabic treatments overview: same sections as /treatments, mirrored.
export default function ArabicTreatmentsPage() {
  return (
    <>
      <main>
        <OverviewBody items={SPECIALTIES_AR} lang="ar" />
        <div id="book">
          <Closing lang="ar" />
        </div>
      </main>
      <TFooter lang="ar" />
      <TreatmentsFX />
    </>
  );
}
