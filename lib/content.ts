// Page copy, taken from Figma frame 608:434 (Homepage v13.1 — Flight) and its dev notes.
// Items marked CONFIRM are not written out in the design and need sign-off from Afiya.

export const WHATSAPP_NUMBER = "918606319909";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20Afiya`;
export const EMAIL = "care@afiyameditravels.com";
export const PHONE_LABEL = "+91 86063 19909";

export const NAV = [
  { label: "Plan your trip", href: "/plan-your-trip", x: 96 },
  { label: "Treatments", href: "/treatments", x: 208 },
  { label: "Hospitals", href: "#hospitals", x: 302 },
  { label: "About", href: "/about", x: 389 },
  { label: "Questions", href: "#questions", x: 451 },
];

export const ABOUT_PILLARS = [
  { title: ["Arabic and", "English"], body: "Speak with someone who understands you, before, during and after treatment.", x: 636, y: 720 },
  { title: ["Personalised", "packages"], body: "Options from different hospitals, built around your treatment.", x: 996, y: 720 },
  { title: ["Visa and", "travel"], body: "Medical visa invitation letter, flights and reception at Cochin, Calicut and other airports across Kerala.", x: 636, y: 960 },
  { title: ["Follow-up", "from home"], body: "Stay in touch with your care team after you fly home.", x: 996, y: 960 },
];

export const STAGES = [
  { k: "Before you travel", v: "Reports reviewed by a specialist", x: 96, y: 560 },
  { k: "Visa", v: "Hospital invitation letter", x: 276, y: 560 },
  { k: "Arrival", v: "Met at Kochi airport (COK)", x: 96, y: 628 },
  { k: "Hospital stay", v: "Typically 1–2 weeks", x: 276, y: 628 },
  { k: "Recovery", v: "In Kerala, with your specialist’s approval", x: 96, y: 696 },
  { k: "Follow-up", v: "From home", x: 276, y: 696 },
];

export const ARRANGED = [
  {
    q: "Your companion",
    a: "We take care of your companion’s visa arrangements, travel, and accommodation, ensuring your loved ones can stay by your side throughout your medical journey. Because we believe that having someone you trust beside you makes all the difference.",
  },
  {
    q: "A stay near the hospital",
    // CONFIRM
    a: "Accommodation close to your hospital for you and your companion, booked around your admission and discharge dates.",
  },
  {
    q: "Recover in Kerala",
    a: "Quiet stays near your hospital, Ayurveda when your specialist approves it, and time beside the backwaters before you fly home. Then continue with remote follow-up at home.",
  },
  {
    q: "Reports reviewed first",
    a: "Send your scans and reports. A specialist reviews them and explains your options before you decide anything.",
  },
];

export const FEATURED = [
  { name: "Cardiology", body: "Heart care and cardiothoracic surgery", img: "/assets/photos/cardiology.png", alt: "A cardiology procedure in progress", slug: "cardiology", x: 96 },
  { name: "Orthopaedics", body: "Joints, spine and rehabilitation", img: "/assets/photos/orthopaedics.png", alt: "An orthopaedic surgeon reviewing an X-ray", slug: "orthopaedics", x: 414 },
  { name: "Cancer care", body: "Surgical oncology and cancer care", img: "/assets/photos/cancer-care.png", alt: "A clinician reviewing cancer scans", slug: "surgical-oncology-and-cancer-care", x: 732 },
  { name: "Gynaecology & IVF", body: "Gynaecology, obstetrics and IVF", img: "/assets/photos/gynaecology-ivf.png", alt: "A fertility specialist at a microscope", slug: "gynaecology-obstetrics-and-ivf", x: 1050 },
];

export const SPECIALTIES = [
  "Cardiology",
  "Orthopaedics",
  "Surgical Oncology & Cancer Care",
  "Gynaecology, Obstetrics & IVF",
  "Neurology & Neurosurgery",
  "Gastroenterology & GI Surgery",
  "Ophthalmology",
  "Ayurveda & Wellness",
  "General Surgery",
  "Paediatrics",
  "Nephrology",
  "Urology & Andrology",
  "Dermatology",
  "Pulmonology",
  "ENT (Ear, Nose & Throat)",
  "Dentistry",
  "Radiology",
  "Nuclear Medicine",
  "Endocrinology",
  "Rheumatology",
  "Plastic & Reconstructive Surgery",
  "Cardiothoracic & Vascular Surgery",
  "Paediatric Surgery",
  "Anaesthetics",
  "Physical Medicine & Rehabilitation",
  "Ambulance & Air Ambulance",
];

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const HOSPITAL_CITIES = [
  { id: "kochi", city: "Kochi", y: 376 },
  { id: "kozhikode", city: "Kozhikode", y: 496 },
  { id: "kannur", city: "Kannur", y: 616 },
  { id: "trivandrum", city: "Thiruvananthapuram", y: 736 },
];

// Positions on the 1440 canvas of the Kerala map section
export const MAP_POINTS = [
  { id: "kannur", label: "Kannur", kind: "city", dot: [475, 357], line: [401, 363], text: [328, 357], side: "left" },
  { label: "Wayanad", kind: "stay", dot: [578, 395], line: [590, 399], text: [668, 393], side: "right" },
  { id: "kozhikode", label: "Kozhikode", kind: "city", dot: [535, 447], line: [461, 453], text: [388, 447], side: "left" },
  { id: "kochi", label: "Kochi · COK", kind: "city", dot: [604, 639], line: [530, 645], text: [457, 639], side: "left" },
  { label: "Alappuzha", kind: "stay", dot: [616, 703.5], line: [542, 707.5], text: [466, 701.5], side: "left" },
  { label: "Munnar", kind: "stay", dot: [719, 618], line: [731, 622], text: [809, 616], side: "right" },
  { id: "trivandrum", label: "Thiruvananthapuram", kind: "city", dot: [699, 842.5], line: [715, 848.5], text: [793, 842.5], side: "right" },
] as const;

export const DOCTORS = [
  { img: "/assets/photos/specialist-1.png", x: 96 },
  { img: "/assets/photos/specialist-2.png", x: 414 },
  { img: "/assets/photos/specialist-3.png", x: 732 },
  { img: "/assets/photos/specialist-4.png", x: 1050 },
];

export const PLACES = [
  { name: "Kadamakkudy", coord: "10°04′N 76°15′E", cx: 269, body: "Island villages and canoes, just north of Kochi.", img: "/assets/photos/kadamakkudy.png", alt: "Island villages and canoes at Kadamakkudy", x: 150 },
  { name: "Munnar", coord: "10°05′N 77°04′E", cx: 567, body: "Tea hills and cool air in the Western Ghats.", img: "/assets/photos/munnar.png", alt: "Tea hills in Munnar", x: 450 },
  { name: "Alappuzha canals", coord: "9°30′N 76°20′E", cx: 873, body: "Slow mornings on village waterways.", img: "/assets/photos/alappuzha.png", alt: "A canal in Alappuzha", x: 750 },
  { name: "Ayurveda", coord: "Across Kerala", cx: 1161, body: "Traditional Kerala therapies, only with your specialist’s approval.", img: "/assets/photos/ayurveda.png", alt: "An Ayurveda treatment room", x: 1050 },
];

export const JOURNEYS = [
  { name: "Kerala Escape", length: "8 days · 7 nights", route: ["Kochi", "Munnar", "Thekkady", "Alleppey", "Kochi"] },
  { name: "Kerala Discovery", length: "9 days · 8 nights", route: ["Kochi", "Munnar", "Thekkady", "Kumarakom", "Kochi"] },
  { name: "Kerala Immersion", length: "10 days · 9 nights", route: ["Kochi", "Munnar", "Thekkady", "Alleppey", "Kumarakom", "Kochi"] },
];

export const FAQ = [
  {
    q: "How long will I stay in hospital?",
    a: "A hospital stay is typically 1–2 weeks, depending on your treatment. Your stay in Kerala is planned around it.",
  },
  {
    q: "What does Afiya arrange for me?",
    // CONFIRM
    a: "A specialist review of your reports, options from different hospitals, the hospital’s invitation letter for your medical visa, flights, reception at Kochi airport, a stay near the hospital and follow-up once you are home.",
  },
  {
    q: "How do I share my medical reports?",
    a: "Send your scans and reports on WhatsApp or by email. A specialist reviews them and explains your options before you decide anything.",
  },
  {
    q: "Can a family member travel with me?",
    a: "Yes. We take care of your companion’s visa arrangements, travel and accommodation, so someone you trust can stay by your side.",
  },
  {
    q: "Do you help with the medical visa?",
    a: "We arrange the hospital’s invitation letter for your medical visa, and for the family member travelling with you.",
  },
  {
    q: "Which hospital will treat me?",
    // CONFIRM
    a: "You choose. We share options from accredited partner hospitals in Kerala, with clear information on each, in Arabic or English.",
  },
  {
    q: "Is Afiya a hospital?",
    a: "No. Afiya is a medical travel company based in Kochi. We work with hospitals so you can choose your treatment with clear information, in Arabic or English.",
  },
];

// Airport coordinates and marker positions for the static globe fallback.
export const CITIES = [
  { name: "Kuwait", route: "kuwait", latitude: 29.2266, longitude: 47.9689, dot: [682, 1512] },
  { name: "Manama", route: "manama", latitude: 26.2708, longitude: 50.6336, dot: [692, 1545] },
  { name: "Doha", route: "doha", latitude: 25.2731, longitude: 51.6081, dot: [697, 1551] },
  { name: "Riyadh", route: "riyadh", latitude: 24.9576, longitude: 46.6988, dot: [662, 1565] },
  { name: "Dubai", route: "dubai", latitude: 25.2532, longitude: 55.3657, dot: [717, 1547] },
  { name: "Muscat", route: "muscat", latitude: 23.5933, longitude: 58.2844, dot: [752, 1577] },
  { name: "Jeddah", route: "jeddah", latitude: 21.6796, longitude: 39.1565, dot: [617, 1585] },
] as const;

// Further regions whose planes fly in to Kochi on the globe. `phase` is where each plane starts on
// its path, spaced so that they do not arrive together. `side` is where the name sits beside its dot.
export const INBOUND_REGIONS = [
  { id: "europe", latitude: 51.47, longitude: -0.45, phase: 0.08, side: "left" },
  { id: "centralAsia", latitude: 41.26, longitude: 69.28, phase: 0.78, side: "top" },
  { id: "eastAsia", latitude: 1.36, longitude: 103.99, phase: 0.22, side: "bottom" },
  { id: "eastAfrica", latitude: -1.32, longitude: 36.93, phase: 0.92, side: "left" },
] as const;

export const KOCHI_AIRPORT = { latitude: 10.1520, longitude: 76.4019 };

// Route boxes for the static globe fallback: [left, top, width, height]
export const ROUTE_BOXES: Record<string, [number, number, number, number]> = {
  riyadh: [662, 1565, 198, 103.867],
  kuwait: [682, 1512, 178, 149.195],
  manama: [692, 1545, 168, 117.696],
  doha: [697, 1551, 163, 111.719],
  dubai: [717, 1547, 143, 113.419],
  muscat: [752, 1577, 108, 83.516],
  jeddah: [617, 1585, 243, 95.195],
};
