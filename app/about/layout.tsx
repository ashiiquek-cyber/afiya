import "../treatments/treatments.scss";
import "./about.scss";
import { inter, serif } from "../treatments/fonts";
import { schibsted } from "./fonts";

// The shared closing band and footer are styled by the treatments sheet (.tr).
export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tr ${serif.variable} ${inter.variable} ${schibsted.variable}`}>{children}</div>;
}
