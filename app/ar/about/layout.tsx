import "../../treatments/treatments.scss";
import "../../about/about.scss";
import { inter, serif } from "../../treatments/fonts";

export default function ArabicAboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tr ${serif.variable} ${inter.variable}`} lang="ar" dir="rtl">
      {children}
    </div>
  );
}
