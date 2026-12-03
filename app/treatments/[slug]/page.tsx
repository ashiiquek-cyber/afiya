import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SPECIALTIES, bySlug } from "@/lib/specialties";
import { TFooter } from "@/components/treatments/Chrome";
import { SpecialtyPage } from "@/components/treatments/Specialty";
import SpecialtyFX from "@/components/treatments/SpecialtyFX";
import TreatmentsFX from "@/components/treatments/TreatmentsFX";

export const dynamicParams = false;
export function generateStaticParams() {
  return SPECIALTIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = bySlug((await params).slug);
  if (!s) return {};
  return {
    title: `${s.name} in Kerala | Afiya Medi-Travels`,
    description: s.short,
    alternates: { canonical: `/treatments/${s.slug}`, languages: { en: `/treatments/${s.slug}`, ar: `/ar/treatments/${s.slug}`, "x-default": `/treatments/${s.slug}` } },
  };
}

export default async function SpecialtyRoute({ params }: { params: Promise<{ slug: string }> }) {
  const s = bySlug((await params).slug);
  if (!s) notFound();
  return (
    <>
      <main>
        <SpecialtyPage s={s} />
      </main>
      <TFooter />
      <SpecialtyFX />
      <TreatmentsFX />
    </>
  );
}
