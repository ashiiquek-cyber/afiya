import { Schibsted_Grotesk } from "next/font/google";

// The About page's typeface in Figma. One declaration shared by the English and Arabic layouts.
export const schibsted = Schibsted_Grotesk({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-schibsted", display: "swap" });
