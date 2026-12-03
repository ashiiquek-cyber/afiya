import "../../treatments/treatments.scss";
import { inter, serif } from "../../treatments/fonts";

// Arabic text is set in Noto Sans Arabic (see treatments.scss); the Latin fonts still cover digits and names.
export default function ArabicTreatmentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tr ${serif.variable} ${inter.variable}`} lang="ar" dir="rtl">
      {children}
    </div>
  );
}
