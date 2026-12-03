import "./treatments.scss";
import { inter, serif } from "./fonts";

export default function TreatmentsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tr ${serif.variable} ${inter.variable}`}>{children}</div>;
}
