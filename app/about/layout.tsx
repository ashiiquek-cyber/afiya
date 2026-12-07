import "../treatments/treatments.scss";
import "./about.scss";
import { inter, serif } from "../treatments/fonts";

// The shared closing band and footer are styled by the treatments sheet (.tr). The page itself uses the
// homepage's Krona One and Encode Sans, loaded in the root layout.
export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tr ${serif.variable} ${inter.variable}`}>{children}</div>;
}
