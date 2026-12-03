import type { Metadata } from "next";
import ScrollFX from "@/components/ScrollFX";
import {
  About, Arranged, Departures, Flight, FloatingPill, Founder, GlobeFooter, Hospitals, Intro, PlanTrip,
  Questions, Recover, Specialists, Treatments,
} from "@/components/Sections";

export const metadata: Metadata = {
  title: "العلاج في كيرالا لمرضى الخليج | عافية للسياحة العلاجية",
  description:
    "تنظم عافية للسياحة العلاجية العلاج في مستشفيات معتمدة في كيرالا لمرضى الخليج وأوروبا، مع التأشيرة والرحلات والإقامة والتعافي.",
  alternates: {
    canonical: "/ar",
    languages: { en: "/", ar: "/ar", "x-default": "/" },
  },
};

// The Arabic homepage: the same sections as the English one, mirrored. The wrapper sets the language and
// direction for everything inside it; the header sets its own (see Nav).
export default function ArabicHome() {
  const lang = "ar";
  return (
    <div lang="ar" dir="rtl" className="rtl-page">
      <main>
        <div className="care-opening">
          <div className="care-opening__sky" aria-hidden="true" />
          <Intro lang={lang} />
          <About lang={lang} />
        </div>
        <Flight lang={lang} />
        <Arranged lang={lang} />
        <Treatments lang={lang} />
        <Departures lang={lang} />
        <Hospitals lang={lang} />
        <Specialists lang={lang} />
        <Recover lang={lang} />
        <PlanTrip lang={lang} />
        <Founder lang={lang} />
        <Questions lang={lang} />
      </main>
      <GlobeFooter lang={lang} />
      <FloatingPill lang={lang} />
      <ScrollFX />
    </div>
  );
}
