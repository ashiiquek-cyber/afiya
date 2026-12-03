import { Instrument_Serif, Inter_Tight } from "next/font/google";

// Same pairing as aventuradentalarts.com: Instrument Serif for display, Inter Tight for text.
// One declaration shared by the English and Arabic treatment layouts.
export const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif", display: "swap" });
export const inter = Inter_Tight({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-inter", display: "swap" });
