import type { Metadata } from "next";
import PlanJourney from "@/components/trip/plan/PlanJourney";

export const metadata: Metadata = {
  title: "Plan your trip — six private journeys through Kerala | Afiya Medi-Travels",
  description:
    "Two starting points, six journeys: Kerala Escape, Discovery and Immersion from Kochi; Wayanad, Mysuru and Ooty from Calicut. Private road journeys arranged by Afiya Medi-Travels.",
  alternates: { canonical: "/plan-your-trip" },
};

// Parent page of the six journey pages (app/plan-your-trip/[pkg]/[days]).
export default function PlanYourTrip() {
  return <PlanJourney />;
}
