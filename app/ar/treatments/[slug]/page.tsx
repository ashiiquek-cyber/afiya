import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SPECIALTIES, bySlugIn } from "@/lib/specialties";
import { TFooter } from "@/components/treatments/Chrome";
import { SpecialtyPage } from "@/components/treatments/Specialty";
import SpecialtyFX from "@/components/treatments/SpecialtyFX";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";

export const dynamicParams = false;
export function generateStaticParams() {
  return SPECIALTIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const s = bySlugIn("ar", slug);
  if (!s) return {};
  return {
    title: `${s.name} في كيرالا | عافية للسياحة العلاجية`,
    description: s.short,
    alternates: { canonical: `/ar/treatments/${slug}`, languages: { en: `/treatments/${slug}`, ar: `/ar/treatments/${slug}`, "x-default": `/treatments/${slug}` } },
  };
}

export default async function ArabicSpecialtyRoute({ params }: { params: Promise<{ slug: string }> }) {
  const s = bySlugIn("ar", (await params).slug);
  if (!s) notFound();
  return (
    <>
      <main>
        <SpecialtyPage s={s} lang="ar" />
      </main>
      <TFooter lang="ar" />
      <SpecialtyFX />
      <TreatmentsFX />
    </>
  );
}
