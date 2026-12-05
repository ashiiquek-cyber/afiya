import type { Metadata } from "next";
import { SPECIALTIES } from "@/lib/specialties";
import { TFooter } from "@/components/treatments/Chrome";
import { Closing } from "@/components/treatments/Closing";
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
        <div id="book">
          <Closing />
        </div>
      </main>
      <TFooter />
      <TreatmentsFX />
    </>
  );
}
