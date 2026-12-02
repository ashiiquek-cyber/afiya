import { Instrument_Serif, Inter_Tight } from "next/font/google";
import "./treatments.scss";

// Same pairing as aventuradentalarts.com: Instrument Serif for display, Inter Tight for text.
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif", display: "swap" });
const inter = Inter_Tight({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-inter", display: "swap" });

export default function TreatmentsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tr ${serif.variable} ${inter.variable}`}>{children}</div>;
}
