import type { Metadata, Viewport } from "next";
import { Krona_One, Encode_Sans_Expanded, Noto_Sans_Arabic } from "next/font/google";
import "./globals.scss";
import { Nav } from "@/components/Nav";

const krona = Krona_One({ weight: "400", subsets: ["latin"], variable: "--font-krona", display: "swap" });
const encode = Encode_Sans_Expanded({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-encode",
  display: "swap",
});

// Arabic script for the /ar pages: Krona One and Encode Sans have no Arabic glyphs.
const arabic = Noto_Sans_Arabic({
  weight: ["400", "500", "700"],
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

// Copy from the "Homepage v12 — SEO and structure notes" frame in the Figma file.
export const metadata: Metadata = {
  metadataBase: new URL("https://afiyameditravels.com"),
  title: "Treatment in Kerala for GCC Patients | Afiya Medi-Travels",
  description:
    "Afiya Medi-Travels arranges treatment at accredited hospitals in Kerala for patients from the Gulf and Europe, with visa, flights, stay and recovery.",
  alternates: {
    canonical: "/",
    languages: { en: "/", ar: "/ar", "x-default": "/" },
  },
};

export const viewport: Viewport = { themeColor: "#0a0604" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Afiya Medi-Travels",
  url: "https://afiyameditravels.com/",
  logo: "https://afiyameditravels.com/assets/icons/logo-mark.svg",
  email: "care@afiyameditravels.com",
  address: { "@type": "PostalAddress", addressLocality: "Kochi", addressRegion: "Kerala", addressCountry: "IN" },
  areaServed: ["Saudi Arabia", "United Arab Emirates", "Qatar", "Oman", "Kuwait", "Bahrain"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${krona.variable} ${encode.variable} ${arabic.variable}`}>
      <body>
        <noscript>
          <style>{"[data-reveal]{opacity:1!important}"}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Nav />
        {children}
      </body>
    </html>
  );
}
