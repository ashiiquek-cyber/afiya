// About page copy, from Figma frames 19:2 (English desktop) and 35:190 (Arabic desktop).
// Left out until Afiya confirms them: the founding year, the doctors and hospitals lists (still
// placeholders in Figma) and the companion visa limit.
// The founder's quote and biography are approved.
// CONFIRM: "Most of our patients come from the GCC".

import type { Lang } from "@/lib/lang";

const EN = {
  heroH: ["A concierge built", "around the patient."],
  steps: [
    ["Listen", "Your reports reviewed"],
    ["Match", "Accredited hospitals for your condition"],
    ["Plan", "A written estimate before you travel"],
    ["Travel", "Invitation letter, flights & transfers"],
    ["Arrive", "A coordinator at your side"],
    ["Recover", "Family accommodation in Kerala"],
    ["Follow up", "Remote check-ins with your specialist"],
  ],
  talk: "Talk to a coordinator",
  aboutK: "About Afiya",
  statement:
    "Afiya — from the Arabic عافية, meaning wellbeing and good health — was founded to make medical treatment in India feel as safe, clear and personal as care at home.",
  storyH: ["It began with families who", "travelled far for care", "— and felt alone doing it."],
  storyP:
    "International patients often arrive with reports in one hand and questions in the other: which hospital, which specialist, what will it cost, who will meet us at the airport? Afiya exists to answer every one of those questions before you travel — and to stay beside you until you are home and well.",
  teamP:
    "Based in Kerala, our team brings together medical coordinators, Arabic-speaking patient liaisons and travel specialists who work directly with accredited hospitals across the state.",
  mission:
    "Our mission is to give every international patient access to trusted medical expertise in India — with the clarity, comfort and continuity they deserve.",
  values: [
    ["Trust", "We recommend only accredited hospitals and specialists we know, and we tell you plainly what we know and what we don’t."],
    ["Transparency", "Clear estimates in writing before you travel. No hidden fees, no pressure to choose a particular provider."],
    ["Hospitality", "Arabic-speaking care, halal-friendly arrangements, family accommodation — the warmth of Kerala, organised."],
    ["Continuity", "Support from your first message to your final follow-up, in Arabic or English."],
  ],
  founderRole: "Founder & Managing Director",
  founderName: "AbdulShafeek NM",
  founderAlt: "AbdulShafeek NM, founder of Afiya Medi-Travels",
  quote: "“Our role is simple: to make sure no patient ever has to navigate their treatment alone.”",
  quoteBy: "— AbdulShafeek NM, Founder & Managing Director",
  bio: "AbdulShafeek founded Afiya after seeing how much families go through when they travel abroad for treatment — the uncertainty, the paperwork, the distance from home. He built Afiya around one promise: every patient gets a person, not a process.",
  today:
    "Today he leads Afiya’s coordination team in Kerala, working directly with partner hospitals so that families from different countries, especially from the GCC and beyond, can focus on one thing — getting better.",
  diffH: "The difference a guide makes.",
  alone: "Arranging treatment alone",
  withUs: "With Afiya",
  rows: [
    ["Choosing a hospital", "Searching rankings and reviews in another language", "Matched to accredited hospitals for your condition"],
    ["Understanding cost", "Unclear quotes, surprises on arrival", "Written estimate before you travel"],
    ["Visa & travel", "Navigating the e-Medical visa process yourself", "Invitation letter, flights & transfers coordinated"],
    ["Language", "Relying on hospital interpreters when available", "Dedicated Arabic-speaking coordinator"],
    ["At the hospital", "Managing appointments and paperwork", "Coordinator handles admissions & scheduling"],
    ["After you return", "Follow-up is difficult to arrange", "Remote follow-up with your specialist"],
  ],
  controlH: "You remain in control of every decision.",
  promises: [
    ["Your choice of hospital and specialist", "We present options with clear reasoning — the decision is always yours."],
    ["Your medical information, protected", "Reports are shared only with the providers you approve, through secure channels."],
    ["Your family, included", "Companions supported with visas, accommodation and updates."],
  ],
  reachH: ["Rooted in Kerala.", "Trusted across the Gulf."],
  reachP:
    "Our team coordinates care with hospitals across Kerala. Most of our patients come from the GCC, and we welcome international patients from the wider Middle East, Europe and beyond.",
  places: [
    ["Kerala", "India · Hospitals across the state"],
    ["The GCC", "Saudi Arabia · UAE · Oman · Kuwait · Qatar · Bahrain"],
    ["Worldwide", "Middle East · Europe · and beyond"],
  ],
  closing: "From your first message to your follow-up at home — one team beside you.",
  // Alt text for the About photos (Unsplash, see components/about/photo-credits.md). They describe what is
  // shown and never claim the people or places are Afiya's team or partner hospitals.
  photos: {
    surgery: "A surgical team at work under the lights of an operating theatre",
    airport: "A father and his young daughter looking out of an airport window",
    call: "A woman on a phone call at her laptop",
    steps: [
      "A doctor writing notes on a clipboard",
      "A private hospital room with a bed and a recliner",
      "A hand writing on paper with a pen",
      "An aeroplane wing at sunset, seen through a cabin window",
      "A traveller with a suitcase crossing a bright airport terminal",
      "A bedroom opening onto tropical greenery",
      "A doctor on a phone call at her laptop",
    ],
    consult: "A doctor talking with a patient across her desk",
    hills: "Tea gardens on green hills under a cloudy sky",
  },
};

const AR: typeof EN = {
  heroH: ["خدمة رعاية صُمّمت", "حول المريض."],
  steps: [
    ["نستمع", "نراجع تقاريرك"],
    ["نختار", "مستشفيات معتمدة تناسب حالتك"],
    ["نخطط", "تقدير مكتوب قبل سفرك"],
    ["نسافر", "خطاب الدعوة والطيران والتنقلات"],
    ["نستقبلك", "منسق إلى جانبك"],
    ["تتعافى", "إقامة للعائلة في كيرالا"],
    ["نتابع", "متابعة عن بُعد مع طبيبك"],
  ],
  talk: "تحدّث إلى منسق",
  aboutK: "عن عافية",
  statement: "اسم «عافية» يعني الصحة والسلامة، وقد تأسست لتجعل العلاج الطبي في الهند آمنًا وواضحًا وشخصيًا كما لو كان في الوطن.",
  storyH: ["بدأت القصة مع عائلات", "سافرت بعيدًا طلبًا للعلاج", "— وشعرت بالوحدة في رحلتها."],
  storyP:
    "كثيرًا ما يصل المرضى الدوليون وفي يدٍ تقاريرهم وفي الأخرى أسئلتهم: أي مستشفى؟ أي طبيب؟ كم ستكون التكلفة؟ من سيستقبلنا في المطار؟ وُجدت عافية للإجابة عن كل هذه الأسئلة قبل سفرك — والبقاء بجانبك حتى تعود إلى وطنك بصحة جيدة.",
  teamP:
    "يضم فريقنا في ولاية كيرالا منسقين طبيين ومسؤولي تواصل يتحدثون العربية ومتخصصين في السفر، يعملون مباشرة مع المستشفيات المعتمدة في أنحاء الولاية.",
  mission: "رسالتنا أن نمنح كل مريض دولي إمكانية الوصول إلى خبرة طبية موثوقة في الهند — بالوضوح والراحة والاستمرارية التي يستحقها.",
  values: [
    ["الثقة", "لا نوصي إلا بمستشفيات وأطباء معتمدين نعرفهم، ونخبرك بوضوح بما نعرفه وما لا نعرفه."],
    ["الشفافية", "تقديرات واضحة ومكتوبة قبل سفرك. لا رسوم خفية، ولا ضغط لاختيار مقدم خدمة بعينه."],
    ["الضيافة", "رعاية باللغة العربية، وترتيبات تراعي الطعام الحلال، وإقامة للعائلة — دفء كيرالا بتنظيم متقن."],
    ["الاستمرارية", "دعم من أول رسالة حتى آخر متابعة، بالعربية أو الإنجليزية."],
  ],
  founderRole: "المؤسس والعضو المنتدب",
  founderName: "عبد الشفيق ن. م.",
  founderAlt: "عبد الشفيق ن. م.، مؤسس عافية للسياحة العلاجية",
  quote: "«دورنا بسيط: أن نضمن ألا يخوض أي مريض رحلة علاجه وحيدًا.»",
  quoteBy: "— عبد الشفيق ن. م.، المؤسس والعضو المنتدب",
  bio: "أسّس عبد الشفيق عافية بعد أن رأى ما تمرّ به العائلات حين تسافر للعلاج — القلق، والأوراق، والبعد عن الوطن. فبنى عافية على وعد واحد: لكل مريض شخصٌ يرافقه، لا مجرد إجراءات.",
  today: "واليوم يقود فريق التنسيق في كيرالا، ويعمل مباشرة مع المستشفيات الشريكة، لتتفرغ العائلات القادمة من الخليج وخارجه لأمر واحد — التعافي.",
  diffH: "الفرق الذي يصنعه المرشد.",
  alone: "ترتيب العلاج بمفردك",
  withUs: "مع عافية",
  rows: [
    ["اختيار المستشفى", "البحث في التصنيفات والمراجعات بلغة أخرى", "اختيار مستشفيات معتمدة تناسب حالتك"],
    ["فهم التكلفة", "عروض أسعار غير واضحة ومفاجآت عند الوصول", "تقدير مكتوب قبل سفرك"],
    ["التأشيرة والسفر", "التعامل مع إجراءات التأشيرة الطبية بنفسك", "تنسيق خطاب الدعوة والطيران والتنقلات"],
    ["اللغة", "الاعتماد على مترجمي المستشفى عند توفرهم", "منسق مخصص يتحدث العربية"],
    ["بالقرب من مستشفاك", "إدارة المواعيد والأوراق بنفسك", "المنسق يتولى إجراءات الدخول والمواعيد"],
    ["بعد عودتك", "صعوبة ترتيب المتابعة", "متابعة عن بُعد مع طبيبك"],
  ],
  controlH: "القرار في كل خطوة يبقى بيدك.",
  promises: [
    ["اختيارك للمستشفى والطبيب", "نعرض الخيارات مع أسباب واضحة — والقرار دائمًا لك."],
    ["معلوماتك الطبية محمية", "لا تُشارك التقارير إلا مع مقدمي الخدمة الذين توافق عليهم، وعبر قنوات آمنة."],
    ["عائلتك معك", "ندعم مرافقيك بالتأشيرات والإقامة والتحديثات."],
  ],
  reachH: ["جذورنا في كيرالا.", "وثقة تمتد عبر الخليج."],
  reachP: "ينسّق فريقنا الرعاية مع مستشفيات في أنحاء كيرالا. يأتي معظم مرضانا من دول الخليج، ونرحّب بالمرضى الدوليين من الشرق الأوسط وأوروبا وخارجهما.",
  places: [
    ["كيرالا", "الهند · مستشفيات في أنحاء الولاية"],
    ["دول الخليج", "السعودية · الإمارات · عُمان · الكويت · قطر · البحرين"],
    ["العالم", "الشرق الأوسط · أوروبا · وغيرها"],
  ],
  closing: "من رسالتك الأولى حتى متابعتك في بلدك — فريق واحد إلى جانبك.",
  // Arabic alt text: first translation, for native review.
  photos: {
    surgery: "فريق جراحي يعمل تحت أضواء غرفة العمليات",
    airport: "أب وابنته الصغيرة ينظران من نافذة في المطار",
    call: "امرأة تتحدث في الهاتف أمام حاسوبها المحمول",
    steps: [
      "طبيب يدوّن ملاحظات على لوح الكتابة",
      "غرفة مستشفى خاصة فيها سرير وكرسي مريح",
      "يد تكتب بالقلم على ورقة",
      "جناح طائرة عند الغروب من نافذة المقصورة",
      "مسافرة تجرّ حقيبتها عبر صالة مطار مضيئة",
      "غرفة نوم تطل على خضرة استوائية",
      "طبيبة تتحدث في الهاتف أمام حاسوبها المحمول",
    ],
    consult: "طبيبة تتحدث مع مريض عبر مكتبها",
    hills: "مزارع شاي على تلال خضراء تحت سماء غائمة",
  },
};

export const getAbout = (lang: Lang) => (lang === "ar" ? AR : EN);
