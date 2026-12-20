export type Locale = "en" | "hi";

export const dictionaries = {
  en: {
    announcement: "A distinctive taste from Nathdwara · Mewar, Rajasthan · Small-batch pilot (<100 L/month)",
    nav: {
      home: "Home",
      product: "The Gulab",
      making: "Our Making",
      shop: "Shop",
      recipes: "Recipes",
      hospitality: "Hospitality",
      trace: "Trace Bottle",
      journal: "Journal",
      account: "Account",
      bag: "Bag",
      admin: "Admin",
    },
    hero: {
      eyebrow: "A heritage taste, reimagined",
      titleLine1: "A taste born",
      titleAccent: "in Mewar.",
      subtitle:
        "Meet Chaitri Gulab — a distinctive rose sharbat concentrate from Nathdwara, crafted with family maker Kishorebhai Mukutwala to be poured, shared and remembered.",
      ctaPrimary: "Explore the collection",
      ctaSecondary: "Discover our making",
      note: "Rose · Ritual · Remembrance",
      exploreCaption: "Drag to rotate · Scroll to explore",
    },
    common: {
      provisionalNote:
        "Working brand concept (RANAJI — trademark pending). Pricing, shelf-life declaration and nutrition table remain subject to final verification before commercial launch.",
      addToBag: "Add to bag",
      comingSoon: "Coming soon",
      learnMore: "Learn more",
      askAssistant: "Ask RANAJI",
    },
  },
  hi: {
    announcement: "नाथद्वारा · मेवाड़, राजस्थान से एक विशिष्ट स्वाद · सीमित बैच पायलट (<100 ली./माह)",
    nav: {
      home: "होम",
      product: "चैत्री गुलाब",
      making: "हमारा निर्माण",
      shop: "दुकान",
      recipes: "रेसिपी",
      hospitality: "हॉस्पिटैलिटी",
      trace: "बोतल जांचें",
      journal: "जर्नल",
      account: "खाता",
      bag: "बैग",
      admin: "एडमिन",
    },
    hero: {
      eyebrow: "एक पारंपरिक स्वाद, नए रूप में",
      titleLine1: "मेवाड़ में जन्मा",
      titleAccent: "एक विशिष्ट स्वाद।",
      subtitle:
        "चैत्री गुलाब से मिलिए — नाथद्वारा का एक खास गुलाब शरबत कॉन्संट्रेट, परिवार के निर्माता किशोरभाई मुकुटवाला के सहयोग से तैयार।",
      ctaPrimary: "कलेक्शन देखें",
      ctaSecondary: "निर्माण प्रक्रिया जानें",
      note: "गुलाब · परंपरा · स्मृति",
      exploreCaption: "घुमाने के लिए ड्रैग करें · स्क्रॉल करें",
    },
    common: {
      provisionalNote:
        "प्रस्तावित ब्रांड नाम (राणाजी — ट्रेडमार्क प्रक्रियाधीन)। मूल्य, शेल्फ-लाइफ और पोषण विवरण अंतिम सत्यापन के अधीन हैं।",
      addToBag: "बैग में जोड़ें",
      comingSoon: "जल्द आ रहा है",
      learnMore: "और जानें",
      askAssistant: "राणाजी से पूछें",
    },
  },
} as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}
