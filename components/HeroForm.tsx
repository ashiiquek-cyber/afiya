"use client";

import { useRef, useState } from "react";
import { WHATSAPP_NUMBER } from "@/lib/content";

const ENQUIRY_EMAIL = "afiyameditravels@gmail.com";
import type { Lang } from "@/lib/lang";

const T = {
  en: {
    title: "Medical Details",
    sub: "Share your details and medical report. A specialist reviews it before you travel.",
    name: "Full name", phone: "Phone / WhatsApp", need: "Condition (optional)",
    upload: "Upload your report", hint: "PDF, JPG or PNG", remove: "Remove file",
    send: "Send details", sending: "Sending…",
    note: "Your details and report go to our team by email, and WhatsApp opens so you can follow up with us.",
    done: "Sent. Our team will review your report and reply on WhatsApp.", fail: "The email did not go through. Please send your report in the WhatsApp chat instead.", big: "Please choose a file under 5 MB.",
    msg: (n: string, p: string, d: string, f: string) =>
      `Hello Afiya, I'd like a medical opinion.\nName: ${n}\nPhone: ${p}${d ? `\nNeed: ${d}` : ""}${f ? `\nReport: ${f} (attaching it here)` : ""}`,
  },
  ar: {
    title: "البيانات الطبية",
    sub: "شارك بياناتك وتقريرك الطبي، ويراجعه أخصائي قبل سفرك.",
    name: "الاسم الكامل", phone: "الهاتف / واتساب", need: "الحالة (اختياري)",
    upload: "ارفع تقريرك الطبي", hint: "PDF أو JPG أو PNG", remove: "إزالة الملف",
    send: "إرسال البيانات", sending: "جارٍ الإرسال…",
    note: "تصل بياناتك وتقريرك إلى فريقنا عبر البريد، ويفتح واتساب لمتابعة الطلب معنا.",
    done: "تم الإرسال. سيراجع فريقنا تقريرك ويرد عليك عبر واتساب.", fail: "تعذر إرسال البريد. يرجى إرسال التقرير في محادثة واتساب.", big: "يرجى اختيار ملف أقل من 5 ميجابايت.",
    msg: (n: string, p: string, d: string, f: string) =>
      `مرحباً أفية، أرغب في رأي طبي.\nالاسم: ${n}\nالهاتف: ${p}${d ? `\nالحالة: ${d}` : ""}${f ? `\nالتقرير: ${f} (سأرفقه هنا)` : ""}`,
  },
};

/* Liquid-glass lens: a displacement map that is neutral in the middle and pushes the backdrop inward along the rim,
   so whatever sits behind the card bends at its edges like a thick drop of water. Red = x shift, blue = y shift. */
const MAP = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500" preserveAspectRatio="none">
<defs>
<linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ff0000"/><stop offset=".09" stop-color="#800000"/><stop offset=".91" stop-color="#800000"/><stop offset="1" stop-color="#000000"/></linearGradient>
<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0000ff"/><stop offset=".07" stop-color="#000080"/><stop offset=".93" stop-color="#000080"/><stop offset="1" stop-color="#000000"/></linearGradient>
</defs>
<rect width="400" height="500" fill="#808080"/>
<rect width="400" height="500" fill="url(#x)"/>
<rect width="400" height="500" fill="url(#y)" style="mix-blend-mode:screen"/>
</svg>`,
);

function LiquidFilter() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <filter id="care-liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${MAP}`} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="B" result="dr" />
        <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="B" result="dg" />
        <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="18" xChannelSelector="R" yChannelSelector="B" result="db" />
        <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  );
}

export function HeroForm({ lang = "en" }: { lang?: Lang }) {
  const t = T[lang === "ar" ? "ar" : "en"];
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<"idle" | "sending" | "done" | "fail" | "big">("idle");

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setStatus("big"); return; }
    setStatus("idle");
    setFile(f);
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name")), phone = String(f.get("phone")), need = String(f.get("need") || "");
    // Open WhatsApp first, inside the click, so the browser does not block the popup.
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.msg(name, phone, need, file?.name ?? ""))}`, "_blank", "noopener,noreferrer");
    setStatus("sending");
    // Email with the report attached, through FormSubmit (no backend on this static site).
    const body = new FormData();
    body.set("name", name); body.set("phone", phone); body.set("condition", need);
    body.set("_subject", `Medical enquiry from ${name}`); body.set("_template", "table"); body.set("_captcha", "false");
    if (file) body.set("attachment", file);
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${ENQUIRY_EMAIL}`, { method: "POST", body, headers: { Accept: "application/json" } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error("mail");
      setStatus("done");
      form.reset(); setFile(null); if (input.current) input.current.value = "";
    } catch {
      setStatus("fail");
    }
  };

  return (
    <form className="care-form" onSubmit={submit} aria-labelledby="care-form-title">
      <LiquidFilter />
      <h2 id="care-form-title">{t.title}</h2>
      <p className="care-form__sub">{t.sub}</p>
      <hr className="care-form__rule" />
      <input className="care-form__field" name="name" placeholder={t.name} aria-label={t.name} autoComplete="name" required />
      <input className="care-form__field" name="phone" placeholder={t.phone} aria-label={t.phone} autoComplete="tel" inputMode="tel" required />
      <input className="care-form__field" name="need" placeholder={t.need} aria-label={t.need} />
      <div
        className={`care-form__drop${drag ? " is-drag" : ""}${file ? " has-file" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
      >
        <input ref={input} id="care-report" type="file" accept=".pdf,image/*" onChange={(e) => pick(e.target.files?.[0])} />
        <label htmlFor="care-report">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          </svg>
          <em>
            <span>{file ? file.name : t.upload}</span>
            {!file && <small>{t.hint}</small>}
          </em>
        </label>
        {file && (
          <button type="button" className="care-form__x" aria-label={t.remove}
            onClick={() => { setFile(null); if (input.current) input.current.value = ""; }}>×</button>
        )}
      </div>
      <button className="care-form__send" type="submit" disabled={status === "sending"}>{status === "sending" ? t.sending : t.send}</button>
      <p className="care-form__note" role="status" aria-live="polite">
        {status === "done" ? t.done : status === "fail" ? t.fail : status === "big" ? t.big : t.note}
      </p>
    </form>
  );
}
