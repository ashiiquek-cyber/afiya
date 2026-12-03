// Page copy for both languages. English lists live in content.ts; the Arabic equivalents and every
// string that used to be inline in Sections.tsx live here, so a section only ever asks for `getCopy(lang)`.
// Arabic is a first translation: have a native speaker review it before it goes live.

import {
  ABOUT_PILLARS, ARRANGED, CITIES, FAQ, FEATURED, HOSPITAL_CITIES, JOURNEYS, MAP_POINTS, NAV, PLACES,
  SPECIALTIES, STAGES,
} from "./content";

import type { Lang } from "./lang";
export type { Lang };

// Forces "25+" to read left to right inside right-to-left text.
const N25 = "‭25+‬";

const UI_EN = {
  pill: "WhatsApp us",
  heroTitle: ["Treat in ", "Kerala."],
  heroSummary:
    "Accredited hospitals in Kerala, with the visa, flights, stay and recovery arranged for you.",
  heroCta: "Send your reports on WhatsApp",
  heroCtaNote: "Reviewed by a specialist before you travel · Arabic or English",
  heroJourney: "See the journey",
  heroStatsLabel: "How Afiya supports your medical journey",
  heroStats: [
    ["25+", "Specialties at partner hospitals"],
    ["2", "Languages: Arabic and English"],
    ["COK", "Met at Cochin International Airport"],
    ["1–2 wks", "Typical hospital stay"],
  ],
  heroCallouts: ["Brain · Neurology", "Heart · Cardiology", "Lungs · Pulmonology", "Knee · Orthopaedics"],
  heroAlt: "A soft cloud of white particles in the shape of a human figure.",
  aboutH: "A medical travel company based in Kochi, Kerala",
  aboutLead:
    "Afiya Medi-Travels is a Kerala-based medical travel company connecting patients from across the world with accredited hospitals in Kerala. We provide comprehensive assistance with medical appointments, travel arrangements, accommodation, and other essential services, ensuring a seamless and comfortable healthcare journey from arrival to recovery.",
  brand: "Afiya Medi-Travels",
  brandSub: "Medical travel to Kerala",
  flyTo: ["Fly to", "Kerala"],
  flySub: ["Flights", "planned around", "your treatment"],
  airport: ["Cochin International", "COK"],
  flyDesc:
    "Afiya coordinates every step of your care, from preliminary reports to recovery at home. Through our network of accredited Hospitals and highly experienced senior Doctors we ensure clear, informed treatment decisions in Arabic or English.",
  journeyTitle: ["From your city", "to Kochi", ", and home again"],
  journeyHome: ["and home", "again"],
  journeyKicker: ["What Afiya arranges", "at each stage"],
  journeyDesc:
    "From the first report to follow-up at home. Afiya is not a hospital: we work with accredited hospitals in Kerala so you can choose your treatment with clear information, in Arabic or English.",
  arrangedFor: "Arranged for you",
  services: [
    ["Languages", "Arabic · English"],
    ["Specialties", "25+"],
    ["Companion", "Visa, travel and stay"],
  ],
  cabinAlt: "Overhead cabin plan showing the jet’s seating and private stateroom.",
  arrangedH: "What is arranged for you",
  consultAlt: "A doctor in consultation with a patient and his family",
  infoSpecialties: ["Specialties", "25+"],
  infoBased: ["Based in", "Kochi, Kerala, India"],
  infoTime: "Local time in Kochi",
  treatKicker: "Treatments",
  treatBig: "25+",
  treatSmall: "specialties",
  treatSr: " at accredited hospitals in Kerala",
  treatSub: ["Packages personalised", "from different hospitals"],
  treatBody:
    "We curate customized treatment packages from accredited hospitals, with specialized care in cardiology, orthopaedics, oncology, IVF and more. Choose a specialty to see how care is arranged.",
  viewTreatment: "View treatment",
  allSpecialties: "All specialties",
  boardBelow: "Departures board below",
  depTitle: "Departures to care",
  depSub: ["Every specialty", "at partner hospitals"],
  depBody: "All specialties are arranged at accredited partner hospitals in Kerala, with reports reviewed before you travel.",
  depHead: ["No.", "Specialty", "To"],
  depTo: "COK",
  depWhatsApp: "Ask about any specialty on WhatsApp",
  hospTitle: "Partner hospitals",
  hospSub: "in Kerala",
  hospBody: "Accredited hospitals with departments for international patients, chosen for your treatment.",
  mapAlt: "Chart of the Kerala coast marking Kannur, Wayanad, Kozhikode, Kochi, Alappuzha, Munnar and Thiruvananthapuram",
  hospCity: "Hospital city",
  hospStay: "Recovery stay",
  hospCities: "Hospital cities",
  hospName: "[Partner hospital name]",
  hospDept: "International patient department",
  hospNote: "Hospital names, logos and accreditations to be added by Afiya.",
  specKicker: "Specialists",
  specTitle: ["Specialists at", "partner hospitals"],
  specBody: "Consultants at our partner hospitals review your reports before you travel.",
  docAlt: "Stand-in photo of a specialist",
  docName: "[Doctor name]",
  docSpecialty: "[Specialty]",
  docHospital: "[Partner hospital, city]",
  specNote: "Names and photographs to be confirmed with each partner hospital before publishing.",
  recoverTitle: ["Recover", "in Kerala"],
  recoverSub: ["Quiet stays near your", "hospital, and time beside", "the backwaters"],
  recoverBody: "Ayurveda only when your specialist approves it, and time beside the backwaters before you fly home.",
  recoverNote: "All recovery activities are planned only with your treating specialist’s approval.",
  planTitle: "Plan your trip",
  planSub: ["Private road journeys", "through Kerala"],
  planBody: "Airport pickup at Kochi, a private AC vehicle and hotels, arranged by the same team that arranges medical travel.",
  passJourney: "Journey",
  passRoute: "Route",
  passIncludes: "Includes",
  passIncluded: "Hotels · daily breakfast · private AC vehicle · airport transfers · sightseeing as per itinerary",
  passEnquire: ["Enquire about", "this journey"],
  passNoPrices: "No prices shown",
  waAsk: "%2C%20I%27d%20like%20to%20ask%20about%20",
  foundKicker: "About Afiya",
  foundTitle: ["A medical travel company", "based in Kochi"],
  foundBody:
    "Afiya is not a hospital. We work with hospitals so you can choose your treatment with clear information, in Arabic or English.",
  teamAlt: "Stand-in photo of a surgical team",
  founderName: "Abdhul Shafeeq N M",
  founderRole: "Founder",
  founderQuote: "“[A short note from the founder, two or three sentences.]”",
  storiesH: "Patient stories",
  storiesQuote: "“[Patient story: two or three sentences in the patient’s own words.]”",
  storiesBy: "[Patient name] · [Country] · [Treatment]",
  storiesNote: "Stories are published only with each patient’s written consent.",
  faqTitle: "Questions",
  faqSub: "patients ask",
  faqStill: "Still unsure? ",
  faqLink: "Send your question on WhatsApp",
  faqAfter: ", in Arabic or English.",
  statsBig: ["25+", "specialties"],
  cardCaption: "At accredited hospitals in Kerala",
  cardBody:
    "We curate customized treatment packages from accredited hospitals, with specialized care in cardiology, orthopaedics, oncology, IVF and more.",
  viewAll: "View all treatments",
  contactH: ["Start with a", "message, in Arabic", "or English"],
  enquiries: ["For", "enquiries"],
  copyright: "© 2026 Afiya Medi-Travels. All rights reserved",
  privacy: "Privacy policy",
  terms: "Terms",
  location: "Kochi, Kerala, India",
  flyFrom: "Fly from",
  flyFromTo: "to Kochi, Kerala",
  kochi: "Kochi · COK",
  globeAlt: (city: string) => `Globe showing routes from Gulf cities to Kochi, with ${city} highlighted`,
  globeSceneAlt: "Interactive globe with flight routes to Kochi. Drag or use the arrow keys to rotate. Press Home to reset.",
};

type UI = typeof UI_EN;

const UI_AR: UI = {
  pill: "راسلنا على واتساب",
  heroTitle: ["عالج في ", "كيرالا."],
  heroSummary:
    "مستشفيات معتمدة في كيرالا، مع ترتيب التأشيرة والرحلات والإقامة والتعافي لك.",
  heroCta: "أرسل تقاريرك عبر واتساب",
  heroCtaNote: "يراجعها أخصائي قبل سفرك · بالعربية أو الإنجليزية",
  heroJourney: "اطلع على الرحلة",
  heroStatsLabel: "كيف تدعم عافية رحلتك العلاجية",
  heroStats: [
    ["+25", "تخصصاً في مستشفيات شريكة"],
    ["2", "اللغتان: العربية والإنجليزية"],
    ["COK", "استقبال في مطار كوتشي الدولي"],
    ["1–2 أسبوع", "مدة الإقامة المعتادة في المستشفى"],
  ],
  heroCallouts: ["الدماغ · الأعصاب", "القلب · أمراض القلب", "الرئتان · أمراض الرئة", "الركبة · جراحة العظام"],
  heroAlt: "سحابة ناعمة من الجسيمات البيضاء على شكل جسم إنسان.",
  aboutH: "شركة سياحة علاجية مقرها كوتشي، كيرالا",
  aboutLead:
    "عافية للسياحة العلاجية شركة مقرها كيرالا تربط المرضى من مختلف أنحاء العالم بمستشفيات معتمدة في كيرالا. نقدم مساعدة شاملة في المواعيد الطبية وترتيبات السفر والإقامة وغيرها من الخدمات الأساسية، لتكون رحلتك العلاجية سلسة ومريحة من الوصول حتى التعافي.",
  brand: "Afiya Medi-Travels",
  brandSub: "السياحة العلاجية إلى كيرالا",
  flyTo: ["سافر إلى", "كيرالا"],
  flySub: ["رحلات جوية", "مرتبة حسب", "موعد علاجك"],
  airport: ["مطار كوتشي الدولي", "COK"],
  flyDesc:
    "تنسق عافية كل خطوة في رعايتك، من التقارير الأولية حتى التعافي في المنزل. ومن خلال شبكتنا من المستشفيات المعتمدة والأطباء الاستشاريين ذوي الخبرة، نضمن لك قرارات علاجية واضحة ومدروسة بالعربية أو الإنجليزية.",
  journeyTitle: ["من مدينتك", "إلى كوتشي", "، ثم إلى بيتك مجدداً"],
  journeyHome: ["ثم إلى بيتك", "مجدداً"],
  journeyKicker: ["ما ترتبه عافية", "في كل مرحلة"],
  journeyDesc:
    "من أول تقرير حتى المتابعة في المنزل. عافية ليست مستشفى: نحن نعمل مع مستشفيات معتمدة في كيرالا لتختار علاجك بمعلومات واضحة، بالعربية أو الإنجليزية.",
  arrangedFor: "مرتب لأجلك",
  services: [
    ["اللغات", "العربية · الإنجليزية"],
    ["التخصصات", N25],
    ["المرافق", "التأشيرة والسفر والإقامة"],
  ],
  cabinAlt: "مخطط علوي لمقصورة الطائرة يوضح المقاعد والغرفة الخاصة.",
  arrangedH: "ما نرتبه لأجلك",
  consultAlt: "طبيب في استشارة مع مريض وعائلته",
  infoSpecialties: ["التخصصات", N25],
  infoBased: ["المقر", "كوتشي، كيرالا، الهند"],
  infoTime: "الوقت الحالي في كوتشي",
  treatKicker: "العلاجات",
  treatBig: N25,
  treatSmall: "تخصصاً",
  treatSr: " في مستشفيات معتمدة في كيرالا",
  treatSub: ["باقات مخصصة", "من مستشفيات مختلفة"],
  treatBody:
    "نصمم باقات علاجية مخصصة من مستشفيات معتمدة، مع رعاية متخصصة في أمراض القلب والعظام والأورام وأطفال الأنابيب وغيرها. اختر تخصصاً لتعرف كيف تُرتَّب الرعاية.",
  viewTreatment: "عرض العلاج",
  allSpecialties: "جميع التخصصات",
  boardBelow: "لوحة الرحلات أدناه",
  depTitle: "رحلات نحو العلاج",
  depSub: ["كل التخصصات", "في مستشفيات شريكة"],
  depBody: "تُرتَّب جميع التخصصات في مستشفيات شريكة معتمدة في كيرالا، مع مراجعة تقاريرك قبل سفرك.",
  depHead: ["الرقم", "التخصص", "إلى"],
  depTo: "COK",
  depWhatsApp: "اسأل عن أي تخصص عبر واتساب",
  hospTitle: "مستشفيات شريكة",
  hospSub: "في كيرالا",
  hospBody: "مستشفيات معتمدة لديها أقسام للمرضى الدوليين، تُختار بحسب علاجك.",
  mapAlt: "خريطة لساحل كيرالا تحدد كوزيكود وكوتشي وألابوزا ومونار وثيروفانانثابورام",
  hospCity: "مدينة المستشفى",
  hospStay: "إقامة النقاهة",
  hospCities: "مدن المستشفيات",
  hospName: "[اسم المستشفى الشريك]",
  hospDept: "قسم المرضى الدوليين",
  hospNote: "ستضيف عافية أسماء المستشفيات وشعاراتها واعتماداتها.",
  specKicker: "الأخصائيون",
  specTitle: ["أخصائيون في", "مستشفيات شريكة"],
  specBody: "يراجع استشاريو مستشفياتنا الشريكة تقاريرك قبل سفرك.",
  docAlt: "صورة مؤقتة لأخصائي",
  docName: "[اسم الطبيب]",
  docSpecialty: "[التخصص]",
  docHospital: "[المستشفى الشريك، المدينة]",
  specNote: "تُؤكَّد الأسماء والصور مع كل مستشفى شريك قبل النشر.",
  recoverTitle: ["تعافَ", "في كيرالا"],
  recoverSub: ["إقامات هادئة قرب", "المستشفى، ووقت على", "ضفاف المياه الراكدة"],
  recoverBody: "الأيورفيدا فقط عند موافقة طبيبك المختص، ووقت على ضفاف المياه الراكدة قبل عودتك.",
  recoverNote: "تُخطَّط جميع أنشطة التعافي بموافقة طبيبك المعالج فقط.",
  planTitle: "خطط لرحلتك",
  planSub: ["رحلات برية خاصة", "عبر كيرالا"],
  planBody: "استقبال في مطار كوتشي، وسيارة خاصة مكيفة وفنادق، يرتبها الفريق نفسه الذي يرتب السفر العلاجي.",
  passJourney: "الرحلة",
  passRoute: "المسار",
  passIncludes: "تشمل",
  passIncluded: "الفنادق · إفطار يومي · سيارة خاصة مكيفة · التنقل من المطارات وإليها · جولات سياحية حسب البرنامج",
  passEnquire: ["استفسر عن", "هذه الرحلة"],
  passNoPrices: "الأسعار غير معروضة",
  waAsk: "%2C%20I%27d%20like%20to%20ask%20about%20",
  foundKicker: "عن عافية",
  foundTitle: ["شركة سياحة علاجية", "مقرها كوتشي"],
  foundBody: "عافية ليست مستشفى. نحن نعمل مع المستشفيات لتختار علاجك بمعلومات واضحة، بالعربية أو الإنجليزية.",
  teamAlt: "صورة مؤقتة لفريق جراحي",
  founderName: "Abdhul Shafeeq N M",
  founderRole: "المؤسس",
  founderQuote: "“[كلمة قصيرة من المؤسس، جملتان أو ثلاث.]”",
  storiesH: "قصص المرضى",
  storiesQuote: "“[قصة مريض: جملتان أو ثلاث بكلمات المريض نفسه.]”",
  storiesBy: "[اسم المريض] · [البلد] · [العلاج]",
  storiesNote: "لا تُنشر القصص إلا بموافقة كتابية من كل مريض.",
  faqTitle: "الأسئلة",
  faqSub: "التي يطرحها المرضى",
  faqStill: "ما زلت غير متأكد؟ ",
  faqLink: "أرسل سؤالك عبر واتساب",
  faqAfter: "، بالعربية أو الإنجليزية.",
  statsBig: [N25, "تخصصاً"],
  cardCaption: "في مستشفيات معتمدة في كيرالا",
  cardBody:
    "نصمم باقات علاجية مخصصة من مستشفيات معتمدة، مع رعاية متخصصة في أمراض القلب والعظام والأورام وأطفال الأنابيب وغيرها.",
  viewAll: "عرض جميع العلاجات",
  contactH: ["ابدأ برسالة،", "بالعربية", "أو الإنجليزية"],
  enquiries: ["للاستفسارات", ""],
  copyright: "© 2026 Afiya Medi-Travels. جميع الحقوق محفوظة",
  privacy: "سياسة الخصوصية",
  terms: "الشروط",
  location: "كوتشي، كيرالا، الهند",
  flyFrom: "سافر من",
  flyFromTo: "إلى كوتشي، كيرالا",
  kochi: "كوتشي · COK",
  globeAlt: (city: string) => `كرة أرضية تُظهر مسارات الرحلات من مدن الخليج إلى كوتشي، مع إبراز ${city}`,
  globeSceneAlt: "كرة أرضية تفاعلية تُظهر مسارات الرحلات إلى كوتشي. اسحب أو استخدم مفاتيح الأسهم للتدوير. اضغط Home لإعادة الضبط.",
};

const AR_NAV = ["خطط لرحلتك", "العلاجات", "المستشفيات", "من نحن", "الأسئلة"];

const AR_ABOUT = [
  { title: ["العربية", "والإنجليزية"], body: "تحدث مع من يفهمك، قبل العلاج وأثناءه وبعده." },
  { title: ["باقات", "مخصصة"], body: "خيارات من مستشفيات مختلفة، مصممة حول علاجك." },
  { title: ["التأشيرة", "والسفر"], body: "خطاب دعوة للتأشيرة الطبية، وحجز الرحلات، والاستقبال في مطارات كوتشي وكاليكوت ومدن أخرى في كيرالا." },
  { title: ["المتابعة", "من منزلك"], body: "ابقَ على تواصل مع فريق رعايتك بعد عودتك إلى بلدك." },
];

const AR_STAGES = [
  ["قبل السفر", "يراجع أخصائي تقاريرك"],
  ["التأشيرة", "خطاب الدعوة من المستشفى"],
  ["الوصول", "استقبالك في مطار كوتشي (COK)"],
  ["الإقامة في المستشفى", "عادةً من أسبوع إلى أسبوعين"],
  ["التعافي", "في كيرالا، بموافقة طبيبك المختص"],
  ["المتابعة", "من منزلك"],
];

const AR_ARRANGED = [
  {
    q: "مرافقك",
    a: "نتولى ترتيب تأشيرة مرافقك وسفره وإقامته، ليبقى أحباؤك إلى جانبك طوال رحلتك العلاجية. فوجود شخص تثق به بجوارك يصنع فرقاً كبيراً.",
  },
  { q: "إقامة قرب المستشفى", a: "إقامة قريبة من المستشفى لك ولمرافقك، تُحجز وفق مواعيد دخولك وخروجك." },
  {
    q: "التعافي في كيرالا",
    a: "إقامات هادئة قرب المستشفى، والأيورفيدا عند موافقة طبيبك، ووقت على ضفاف المياه الراكدة قبل عودتك. ثم تتابع حالتك عن بُعد من منزلك.",
  },
  { q: "مراجعة التقارير أولاً", a: "أرسل الأشعة والتقارير. يراجعها أخصائي ويشرح لك الخيارات المتاحة قبل أن تقرر أي شيء." },
];

const AR_FEATURED = [
  { name: "أمراض القلب", body: "رعاية القلب وجراحة القلب والصدر", alt: "إجراء في طب القلب أثناء تنفيذه" },
  { name: "جراحة العظام", body: "المفاصل والعمود الفقري والتأهيل", alt: "جراح عظام يراجع صورة أشعة" },
  { name: "علاج السرطان", body: "جراحة الأورام ورعاية مرضى السرطان", alt: "طبيب يراجع فحوصات الأورام" },
  { name: "النساء وأطفال الأنابيب", body: "أمراض النساء والتوليد وأطفال الأنابيب", alt: "أخصائي خصوبة أمام المجهر" },
];

// Same order as SPECIALTIES in content.ts (slugs for the links come from the English names).
const AR_SPECIALTIES = [
  "أمراض القلب",
  "جراحة العظام",
  "جراحة الأورام ورعاية مرضى السرطان",
  "النساء والتوليد وأطفال الأنابيب",
  "الأعصاب وجراحة الأعصاب",
  "الجهاز الهضمي وجراحته",
  "طب العيون",
  "الأيورفيدا والعافية",
  "الجراحة العامة",
  "طب الأطفال",
  "أمراض الكلى",
  "المسالك البولية والذكورة",
  "الأمراض الجلدية",
  "أمراض الصدر والرئة",
  "الأنف والأذن والحنجرة",
  "طب الأسنان",
  "الأشعة",
  "الطب النووي",
  "الغدد الصماء",
  "الروماتيزم",
  "الجراحة التجميلية والترميمية",
  "جراحة القلب والصدر والأوعية الدموية",
  "جراحة الأطفال",
  "التخدير",
  "الطب الطبيعي والتأهيل",
  "الإسعاف والإسعاف الجوي",
];

const AR_PLACE_NAMES: Record<string, string> = {
  Kozhikode: "كوزيكود",
  "Kochi · COK": "كوتشي · COK",
  Alappuzha: "ألابوزا",
  Munnar: "مونار",
  Kannur: "كانور",
  Wayanad: "واياناد",
  Thiruvananthapuram: "ثيروفانانثابورام",
  Kochi: "كوتشي",
};

const AR_PLACES = [
  { name: "كادماكودي", coord: "10°04′N 76°15′E", body: "قرى جزرية وقوارب تقليدية، شمال كوتشي مباشرة.", alt: "قرى جزرية وقوارب في كادماكودي" },
  { name: "مونار", coord: "10°05′N 77°04′E", body: "تلال الشاي والهواء المنعش في جبال غات الغربية.", alt: "تلال الشاي في مونار" },
  { name: "قنوات ألابوزا", coord: "9°30′N 76°20′E", body: "صباحات هادئة على الممرات المائية في القرى.", alt: "قناة في ألابوزا" },
  { name: "الأيورفيدا", coord: "في أنحاء كيرالا", body: "علاجات كيرالا التقليدية، بموافقة طبيبك المختص فقط.", alt: "غرفة علاج الأيورفيدا" },
];

const AR_JOURNEYS = [
  { name: "هروب إلى كيرالا", length: "8 أيام · 7 ليالٍ", route: ["كوتشي", "مونار", "ثيكادي", "ألابوزا", "كوتشي"] },
  { name: "اكتشاف كيرالا", length: "9 أيام · 8 ليالٍ", route: ["كوتشي", "مونار", "ثيكادي", "كوماراكوم", "كوتشي"] },
  { name: "الانغماس في كيرالا", length: "10 أيام · 9 ليالٍ", route: ["كوتشي", "مونار", "ثيكادي", "ألابوزا", "كوماراكوم", "كوتشي"] },
];

const AR_FAQ = [
  { q: "كم ستطول إقامتي في المستشفى؟", a: "تستغرق الإقامة في المستشفى عادةً من أسبوع إلى أسبوعين بحسب علاجك. وتُرتَّب إقامتك في كيرالا حولها." },
  {
    q: "ماذا ترتب لي عافية؟",
    a: "مراجعة أخصائي لتقاريرك، وخيارات من مستشفيات مختلفة، وخطاب دعوة المستشفى لتأشيرتك الطبية، والرحلات الجوية، والاستقبال في مطار كوتشي، وإقامة قرب المستشفى، ومتابعة بعد عودتك إلى بلدك.",
  },
  { q: "كيف أشارك تقاريري الطبية؟", a: "أرسل الأشعة والتقارير عبر واتساب أو البريد الإلكتروني. يراجعها أخصائي ويشرح لك الخيارات المتاحة قبل أن تقرر أي شيء." },
  { q: "هل يستطيع أحد أفراد عائلتي السفر معي؟", a: "نعم. نتولى ترتيب تأشيرة مرافقك وسفره وإقامته، ليبقى بجانبك شخص تثق به." },
  { q: "هل تساعدون في التأشيرة الطبية؟", a: "نرتب خطاب دعوة المستشفى لتأشيرتك الطبية، ولمرافقك الذي يسافر معك." },
  { q: "أي مستشفى سيعالجني؟", a: "أنت من يختار. نقدم لك خيارات من مستشفيات شريكة معتمدة في كيرالا، مع معلومات واضحة عن كل منها، بالعربية أو الإنجليزية." },
  {
    q: "هل عافية مستشفى؟",
    a: "لا. عافية شركة سياحة علاجية مقرها كوتشي. نعمل مع المستشفيات لتختار علاجك بمعلومات واضحة، بالعربية أو الإنجليزية.",
  },
];

const AR_CITIES: Record<string, string> = {
  kuwait: "الكويت", manama: "المنامة", doha: "الدوحة", riyadh: "الرياض", dubai: "دبي", muscat: "مسقط", jeddah: "جدة",
};

export function getCopy(lang: Lang) {
  const ar = lang === "ar";
  const ui = ar ? UI_AR : UI_EN;
  return {
    lang,
    dir: ar ? ("rtl" as const) : ("ltr" as const),
    ui,
    nav: NAV.map((n, i) => ({ ...n, label: ar ? AR_NAV[i] : n.label })),
    aboutPillars: ABOUT_PILLARS.map((p, i) => (ar ? { ...p, ...AR_ABOUT[i] } : p)),
    stages: STAGES.map((s, i) => (ar ? { ...s, k: AR_STAGES[i][0], v: AR_STAGES[i][1] } : s)),
    arranged: ar ? AR_ARRANGED : ARRANGED,
    featured: FEATURED.map((f, i) => (ar ? { ...f, ...AR_FEATURED[i] } : f)),
    // English specialty names stay in `slug` so links keep pointing at the English treatment pages.
    specialties: SPECIALTIES.map((en, i) => ({ en, label: ar ? AR_SPECIALTIES[i] : en })),
    hospitalCities: HOSPITAL_CITIES.map((h) => ({ ...h, city: ar ? AR_PLACE_NAMES[h.city] ?? h.city : h.city })),
    mapPoints: MAP_POINTS.map((p) => ({ ...p, label: ar ? AR_PLACE_NAMES[p.label] ?? p.label : p.label })),
    places: PLACES.map((p, i) => (ar ? { ...p, ...AR_PLACES[i] } : p)),
    journeys: JOURNEYS.map((j, i) => ({ ...j, ...(ar ? AR_JOURNEYS[i] : {}), enName: j.name })),
    faq: ar ? AR_FAQ : FAQ,
    cityNames: Object.fromEntries(CITIES.map((c) => [c.route, ar ? AR_CITIES[c.route] : c.name])) as Record<string, string>,
  };
}

export type Copy = ReturnType<typeof getCopy>;
