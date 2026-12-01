import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TRIPS, findTrip, tripName, tripPath } from "@/lib/trips";
import TripFX from "@/components/trip/TripFX";
import CalicutJourney from "@/components/trip/calicut/CalicutJourney";
import { findCalicut } from "@/lib/calicut";

export const dynamicParams = false;
export function generateStaticParams() {
  return TRIPS.map((t) => ({ pkg: t.pkg, days: `${t.days}-days` }));
}

type Params = Promise<{ pkg: string; days: string }>;
const resolve = async (params: Params) => {
  const { pkg, days } = await params;
  const m = days.match(/^(\d+)-days$/);
  return m ? findTrip(pkg, Number(m[1])) : undefined;
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const t = await resolve(params);
  if (!t) return {};
  return {
    title: `${tripName(t)} — ${t.days} days | Afiya Medi-Travels`,
    description: t.description,
    alternates: { canonical: tripPath(t) },
  };
}

export default async function TripRoute({ params }: { params: Params }) {
  const t = await resolve(params);
  if (!t) notFound();
  // The Calicut-to-Calicut journeys use their own long-scroll design (components/trip/calicut).
  const calicut = t.pkg === "wayanad-mysuru" ? findCalicut(t.days) : undefined;
  if (calicut) return <CalicutJourney journey={calicut} />;
  const { Page } = t;
  return (
    <main>
      <Page />
      <TripFX experiences={t.experiences} />
    </main>
  );
}
