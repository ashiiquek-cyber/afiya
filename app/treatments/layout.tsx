import { Schibsted_Grotesk } from "next/font/google";
import "./treatments.scss";

const sg = Schibsted_Grotesk({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-sg", display: "swap" });

export default function TreatmentsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tr ${sg.variable}`}>{children}</div>;
}
