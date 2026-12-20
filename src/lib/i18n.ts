export type Locale = "en" | "hi" | "ar" | "de" | "fr" | "ms";

export const RTL_LOCALES = new Set<Locale>(["ar"]);

export function isRtlLocale(locale: Locale): boolean {
  return RTL_LOCALES.has(locale);
}

export function formatVolume(volumeMl: number, unitSystem: string): string {
  if (unitSystem === "DUAL_US") {
    const flOz = (volumeMl / 29.5735).toFixed(1);
    return `${volumeMl} ml / ${flOz} fl oz`;
  }
  return `${volumeMl} ml`;
}

export function formatMoneyMinor(
  amountMinor: number,
  currency: string,
  locale = "en-IN"
): string {
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: major % 1 === 0 && ["INR", "AED", "MXN"].includes(currency) ? 0 : 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}

export const dictionaries = {
  en: {
    announcement: "Nathdwara · Mewar, Rajasthan · Luminous Chaitri Rose Sharbat · Small-batch pilot (<100 L/mo)",
    nav: {
      home: "Home",
      product: "The Gulab",
      making: "Our Making",
      shop: "Shop",
      recipes: "Recipes",
      hospitality: "Hospitality",
      trace: "Trace",
      journal: "Journal",
      account: "Account",
      bag: "Bag",
      admin: "Admin",
    },
    hero: {
      eyebrow: "A heritage rose taste, reimagined",
      titleLine1: "A taste born",
      titleAccent: "in Mewar.",
      subtitle:
        "Meet Chaitri Gulab — a luminous rose-red sharbat concentrate from Nathdwara, crafted with family maker Kishorebhai Mukutwala to be poured, shared and remembered worldwide.",
      ctaPrimary: "Explore the collection",
      ctaSecondary: "Discover our making",
      note: "Rose · Leaf · Ritual · Remembrance",
      exploreCaption: "Drag to rotate · Flying 3D rose petals",
    },
    common: {
      provisionalNote:
        "Working brand concept (RANAJI — trademark pending). Pricing, shelf-life declaration and nutrition labels remain subject to per-market verification before commercial launch.",
      addToBag: "Add to bag",
      comingSoon: "Coming soon",
      learnMore: "Learn more",
      askAssistant: "Ask RANAJI",
    },
  },
  hi: {
    announcement: "नाथद्वारा · मेवाड़, राजस्थान · चैत्री गुलाब शरबत · सीमित बैच पायलट (<100 ली./माह)",
    nav: {
      home: "होम",
      product: "चैत्री गुलाब",
      making: "हमारा निर्माण",
      shop: "दुकान",
      recipes: "रेसिपी",
      hospitality: "हॉस्पिटैलिटी",
      trace: "ट्रेस",
      journal: "जर्नल",
      account: "खाता",
      bag: "बैग",
      admin: "एडमिन",
    },
    hero: {
      eyebrow: "एक पारंपरिक गुलाब स्वाद, नए रूप में",
      titleLine1: "मेवाड़ में जन्मा",
      titleAccent: "एक विशिष्ट स्वाद।",
      subtitle:
        "चैत्री गुलाब से मिलिए — नाथद्वारा का चमकदार गुलाब-लाल शरबत कॉन्संट्रेट, परिवार के निर्माता किशोरभाई मुकुटवाला के सहयोग से तैयार।",
      ctaPrimary: "कलेक्शन देखें",
      ctaSecondary: "निर्माण प्रक्रिया जानें",
      note: "गुलाब · पत्तियाँ · परंपरा · स्मृति",
      exploreCaption: "घुमाने के लिए ड्रैग करें",
    },
    common: {
      provisionalNote:
        "प्रस्तावित ब्रांड नाम (राणाजी — ट्रेडमार्क प्रक्रियाधीन)। मूल्य और लेबल विवरण अंतिम सत्यापन के अधीन हैं।",
      addToBag: "बैग में जोड़ें",
      comingSoon: "जल्द आ रहा है",
      learnMore: "और जानें",
      askAssistant: "राणाजी से पूछें",
    },
  },
  ar: {
    announcement: "ناثدوارا · ميوار، الهند · شراب الورد الشايتري الفاخر · إصدار محدود (<100 لتر/شهر)",
    nav: {
      home: "الرئيسية",
      product: "شراب الورد",
      making: "صناعتنا",
      shop: "المتجر",
      recipes: "الوصفات",
      hospitality: "الضيافة",
      trace: "تتبع الزجاجة",
      journal: "المجلة",
      account: "الحساب",
      bag: "الحقيبة",
      admin: "الإدارة",
    },
    hero: {
      eyebrow: "نكهة ورد تراثية برؤية عصرية",
      titleLine1: "مذاق وُلد",
      titleAccent: "في ميوار.",
      subtitle:
        "اكتشف شايتري غولاب — مركز شراب الورد الأحمر المضيء من ناثدوارا، صُنع بعناية ليُسكب ويُشارك في أرقى لحظات الضيافة.",
      ctaPrimary: "استكشف المجموعة",
      ctaSecondary: "تعرّف على الصناعة",
      note: "ورد · أوراق · طقوس · ذكرى",
      exploreCaption: "اسحب للتدوير · بتلات ثلاثية الأبعاد",
    },
    common: {
      provisionalNote: "علامة تجارية قيد التسجيل. الأسعار والملصقات تخضع للتحقق النهائي لكل سوق.",
      addToBag: "أضف إلى الحقيبة",
      comingSoon: "قريباً",
      learnMore: "اعرف المزيد",
      askAssistant: "اسأل راناجي",
    },
  },
  de: {
    announcement: "Nathdwara · Mewar, Indien · Leuchtender Rosen-Sharbat · Kleinserie (<100 L/Monat)",
    nav: { home: "Start", product: "Der Gulab", making: "Herstellung", shop: "Shop", recipes: "Rezepte", hospitality: "Gastronomie", trace: "Prüfen", journal: "Journal", account: "Konto", bag: "Warenkorb", admin: "Admin" },
    hero: {
      eyebrow: "Ein traditionsreicher Rosengeschmack, neu gedacht",
      titleLine1: "Ein Geschmack aus",
      titleAccent: "Mewar.",
      subtitle: "Entdecken Sie Chaitri Gulab — leuchtend rotes Rosen-Sharbat-Konzentrat aus Nathdwara, handwerklich abgefüllt in Kleinserie.",
      ctaPrimary: "Kollektion entdecken",
      ctaSecondary: "Herstellung ansehen",
      note: "Rose · Blatt · Ritual · Erinnerung",
      exploreCaption: "Ziehen zum Drehen · 3D-Rosenblätter",
    },
    common: {
      provisionalNote: "Markenkonzept (RANAJI — Marke angemeldet). Preise und EU-Etiketten vor Verkaufsstart in Prüfung.",
      addToBag: "In den Warenkorb",
      comingSoon: "Bald verfügbar",
      learnMore: "Mehr erfahren",
      askAssistant: "RANAJI fragen",
    },
  },
  fr: {
    announcement: "Nathdwara · Mewar, Inde · Sharbat à la rose Chaitri · Petite série (<100 L/mois)",
    nav: { home: "Accueil", product: "Le Gulab", making: "Savoir-faire", shop: "Boutique", recipes: "Recettes", hospitality: "Hôtellerie", trace: "Tracer", journal: "Journal", account: "Compte", bag: "Panier", admin: "Admin" },
    hero: {
      eyebrow: "Un parfum de rose patrimonial, réinventé",
      titleLine1: "Un goût né",
      titleAccent: "au Mewar.",
      subtitle: "Découvrez Chaitri Gulab — un concentré de sharbat à la rose rouge lumineux de Nathdwara.",
      ctaPrimary: "Découvrir la collection",
      ctaSecondary: "Notre fabrication",
      note: "Rose · Feuille · Rituel · Mémoire",
      exploreCaption: "Faites glisser pour pivoter",
    },
    common: {
      provisionalNote: "Concept de marque provisoire (RANAJI). Prix et étiquettes UE en cours de validation.",
      addToBag: "Ajouter au panier",
      comingSoon: "Bientôt disponible",
      learnMore: "En savoir plus",
      askAssistant: "Demander à RANAJI",
    },
  },
  ms: {
    announcement: "Nathdwara · Mewar, India · Sharbat Mawar Chaitri · Kumpulan kecil (<100 L/bulan)",
    nav: { home: "Utama", product: "Chaitri Gulab", making: "Pembuatan", shop: "Kedai", recipes: "Resipi", hospitality: "Hospitaliti", trace: "Jejak", journal: "Jurnal", account: "Akaun", bag: "Beg", admin: "Admin" },
    hero: {
      eyebrow: "Rasa mawar warisan, diolah moden",
      titleLine1: "Rasa yang lahir",
      titleAccent: "di Mewar.",
      subtitle: "Temui Chaitri Gulab — pekatan sharbat mawar merah dari Nathdwara untuk dinikmati bersama air sejuk atau susu.",
      ctaPrimary: "Terokai koleksi",
      ctaSecondary: "Proses pembuatan",
      note: "Mawar · Daun · Ritual · Kenangan",
      exploreCaption: "Seret untuk pusing",
    },
    common: {
      provisionalNote: "Konsep jenama sementara (RANAJI). Harga dan pengesahan label dalam semakan.",
      addToBag: "Tambah ke beg",
      comingSoon: "Akan datang",
      learnMore: "Ketahui lagi",
      askAssistant: "Tanya RANAJI",
    },
  },
} as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}
