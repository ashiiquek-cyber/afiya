import { Albert_Sans, Archivo, Libre_Caslon_Display } from "next/font/google";
import "./trip.gen.scss";
import "./trip.scss";

const albert = Albert_Sans({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--f-albert", display: "swap" });
const caslon = Libre_Caslon_Display({ weight: "400", subsets: ["latin"], variable: "--f-caslon", display: "swap" });
const archivo = Archivo({ weight: "500", subsets: ["latin"], variable: "--f-archivo", display: "swap" });

export default function TripLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tp ${albert.variable} ${caslon.variable} ${archivo.variable}`}>{children}</div>;
}
