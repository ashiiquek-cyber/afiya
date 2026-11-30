import { redirect } from "next/navigation";
import { TRIPS, tripPath } from "@/lib/trips";

// No index page is designed yet: send visitors to the first journey.
export default function PlanYourTrip() {
  redirect(tripPath(TRIPS[0]));
}
