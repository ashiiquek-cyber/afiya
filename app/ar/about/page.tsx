import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "عن عافية | علاج في كيرالا يُنظَّم حولك",
  description: "تساعد عافية للسياحة العلاجية مرضى الخليج وأوروبا على العلاج في كيرالا، بمنسق إلى جانبهم من أول تقرير حتى المتابعة في بلدهم.",
  alternates: { canonical: "/ar/about", languages: { en: "/about", ar: "/ar/about", "x-default": "/about" } },
};

export default function Page() {
  return <AboutPage lang="ar" />;
}
