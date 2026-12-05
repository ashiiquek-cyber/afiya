import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "About Afiya | Medical treatment in Kerala, arranged around you",
  description:
    "Afiya Medi-Travels helps patients from the Gulf and Europe get medical treatment in Kerala, with a coordinator beside them from the first report to follow-up at home.",
  alternates: { canonical: "/about", languages: { en: "/about", ar: "/ar/about", "x-default": "/about" } },
};

export default function Page() {
  return <AboutPage />;
}
