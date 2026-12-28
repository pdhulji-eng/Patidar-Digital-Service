import { PricingTier, SectorDemoTemplate, SectorId } from '../types/app';

export const BRAND_ASSETS = {
  logo: '/assets/aistudio/image_5837b6a4_203ef2dc.jpg',
  poster: '/assets/aistudio/image_8e06cdfc_31ec64df.jpg',
};

export const BUSINESS_OWNER = {
  businessName: 'Patidar Digital Solutions',
  businessNameHi: 'पाटीदार डिजिटल सॉल्यूशंस',
  ownerName: 'Dhulji Patidar',
  ownerNameHi: 'धूलजी पाटीदार',
  address: 'Mukam Nayagoav, Aspur Tehsil, Dungarpur, Rajasthan 314038',
  addressHi: 'मुकाम नयागांव, आसपुर तहसील, डूंगरपुर, राजस्थान 314038',
  phone: '7874649668',
  phoneDisplay: '+91 78746 49668',
  whatsappNumber: '917874649668',
  website: 'www.patidardigitalsolution.com',
};

export const SECTOR_TEMPLATES: Record<SectorId, SectorDemoTemplate> = {
  mandal: {
    id: 'mandal',
    label: 'Mitra Mandal',
    labelHi: 'मित्र मंडल',
    orgName: 'Mitra Mandal',
    orgNameHi: 'मित्र मंडल',
    location: '',
    locationHi: '',
    goalAmount: 0,
    goalLabel: 'Mandal Fund',
    goalLabelHi: 'मंडल कोष',
    members: [],
    transactions: [],
    monthlySeries: [],
  },
  mandir: {
    id: 'mandir',
    label: 'Mandir Committee',
    labelHi: 'मंदिर कमेटी',
    orgName: 'Mandir Committee',
    orgNameHi: 'मंदिर कमेटी',
    location: '',
    locationHi: '',
    goalAmount: 0,
    goalLabel: 'Mandir Fund',
    goalLabelHi: 'मंदिर कोष',
    members: [],
    transactions: [],
    monthlySeries: [],
  },
  samaj: {
    id: 'samaj',
    label: 'Samaj Sangathan',
    labelHi: 'समाज संगठन',
    orgName: 'Samaj Sangathan',
    orgNameHi: 'समाज संगठन',
    location: '',
    locationHi: '',
    goalAmount: 0,
    goalLabel: 'Samaj Fund',
    goalLabelHi: 'समाज कोष',
    members: [],
    transactions: [],
    monthlySeries: [],
  },
  vyapar: {
    id: 'vyapar',
    label: 'Dukan & Vyapar',
    labelHi: 'दुकान व व्यापार',
    orgName: 'Dukan & Vyapar',
    orgNameHi: 'दुकान व व्यापार',
    location: '',
    locationHi: '',
    goalAmount: 0,
    goalLabel: 'Business Ledger',
    goalLabelHi: 'व्यापार खाता',
    members: [],
    transactions: [],
    monthlySeries: [],
  },
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'rural-starter',
    name: 'Gramin Vishesh Offer',
    nameHi: 'ग्रामीण विशेष ऑफर',
    tag: 'Most Popular for Villages & Mandals',
    tagHi: 'गांव, मंडल व छोटे व्यापार के लिए सर्वोत्तम',
    price: '₹1,999',
    priceNote: 'One-time setup · Starting price',
    priceNoteHi: 'शुरुआती पैकेज · एकमुश्त सेटअप',
    description:
      'Complete branded mobile app for local Mitra Mandals, Gram Samitis, and small shops ready to go digital.',
    descriptionHi:
      'स्थानीय मित्र मंडल, ग्राम समिति और दुकान के लिए आपका खुद का ब्रांडेड मोबाइल ऐप।',
    features: [
      'Custom App with Your Mandal / Shop Name & Logo',
      'Instant WhatsApp Donation & Payment Receipts',
      'Ready-to-Share Aabhar (Thank You) Banner Maker',
      'Member Directory & Monthly Hisab Ledger',
      'Admin PIN Lock for Authorized Entries',
    ],
    featuresHi: [
      'आपके मंडल या दुकान के नाम व लोगो के साथ कस्टम ऐप',
      'तुरंत WhatsApp रसीद (चंदा / बिल) जनरेटर',
      'आभार बैनर मेकर — 1 क्लिक में फोटो व नाम सहित शेयर करें',
      'सक्रिय सदस्य सूची एवं मासिक आवक-जावक हिसाब',
      'एडमिन पिन सुरक्षा — केवल अधिकृत व्यक्ति ही एंट्री करें',
    ],
    recommended: true,
  },
  {
    id: 'mandir-samaj',
    name: 'Mandir & Samaj Pro',
    nameHi: 'मंदिर एवं समाज प्रो',
    tag: 'Android & iOS + Cloud Sync',
    tagHi: 'Android व iOS + सुरक्षित क्लाउड डेटा',
    price: '₹3,999',
    priceNote: 'Complete Trust & Sangathan Suite',
    priceNoteHi: 'मंदिर ट्रस्ट व समाज संगठन के लिए पूर्ण पैकेज',
    description:
      'Built for temple construction committees, district samaj organizations, and multi-treasurer trusts.',
    descriptionHi:
      'मंदिर निर्माण कमेटी, जिला समाज संगठन और ट्रस्ट के पारदर्शी प्रबंधन के लिए।',
    features: [
      'Android & iOS Mobile App Support',
      'Multi-Admin PIN Roles (Adhyaksh & Koshadhyaksh)',
      'Project-wise Donation Goal Tracker (e.g., Nirman Fund)',
      'Automated Monthly & Annual PDF Audit Reports',
      'Custom Festival & Event Broadcast Banners',
    ],
    featuresHi: [
      'Android और iOS दोनों पर चलने वाला मोबाइल ऐप',
      'मल्टी-एडमिन पिन (अध्यक्ष एवं कोषाध्यक्ष अलग-अलग लॉगिन)',
      'निर्माण कोष लक्ष्य ट्रैकर एवं दानदाता सूची',
      'मासिक और वार्षिक PDF हिसाब रिपोर्ट 1 क्लिक में',
      'त्योहार व कार्यक्रम आमंत्रण और आभार बैनर टेम्पलेट्स',
    ],
  },
  {
    id: 'vyapar-custom',
    name: 'Vyapar & Enterprise App',
    nameHi: 'व्यापार व कस्टम बिजनेस ऐप',
    tag: 'Custom Website + Mobile App',
    tagHi: 'कस्टम वेबसाइट + मोबाइल ऐप पैकेज',
    price: '₹6,999',
    priceNote: 'Tailored Business Workflow & Website',
    priceNoteHi: 'व्यापार के अनुसार कस्टम फीचर्स व वेबसाइट',
    description:
      'Full digital transformation for Krishi Kendras, Mandis, Distributors, and Showroom Owners.',
    descriptionHi:
      'कृषि केंद्र, मंडी व्यापारी, होलसेल दुकान और शोरूम के लिए संपूर्ण डिजिटल सिस्टम।',
    features: [
      'Dedicated Business Website + Customer Mobile App',
      'Customer Udhar-Jama Khata & WhatsApp Payment Reminders',
      'Digital GST / Non-GST Bill & Receipt Sharing',
      'Monthly Profit-Loss & Exportable Excel/PDF Statements',
      'Priority WhatsApp Support & Onboarding Training',
    ],
    featuresHi: [
      'खुद की बिजनेस वेबसाइट + कस्टमर मोबाइल ऐप',
      'ग्राहक उधार-जमा खाता एवं WhatsApp पेमेंट रिमाइंडर',
      'डिजिटल बिल एवं रसीद WhatsApp पर शेयर करें',
      'मासिक मुनाफा-खर्च हिसाब और Excel/PDF एक्सपोर्ट',
      'प्राथमिकता WhatsApp सपोर्ट और पूरा उपयोग प्रशिक्षण',
    ],
  },
];

export const COPY = {
  en: {
    nav: {
      solutions: 'Solutions',
      features: 'Features',
      liveDemo: 'Live App Demo',
      pricing: 'Pricing',
      contact: 'Contact',
      cta: 'Book Live Demo',
    },
    hero: {
      kicker: 'Mitra Mandal · Mandir Committee · Samaj Sangathan · Dukan & Vyapar',
      headline: 'Get a custom mobile app and website built for your organization or business.',
      subheadline:
        '100% digital management with instant WhatsApp receipts, Aabhar thank-you banners, Admin PIN security, and monthly PDF reports — launching at our Rural Special Offer of ₹1,999.',
      primaryCta: 'Try Interactive App Demo',
      secondaryCta: 'Request Custom App',
      switchPoster: 'Official Poster',
      switchApp: 'Interactive App Preview',
      trustLine: 'Built for Android & iOS · Hindi & English Support · Instant WhatsApp Delivery',
    },
    capabilities: {
      sectionTitle: 'Everything your committee or shop needs in one app',
      sectionSubtitle:
        'Replace paper registers and manual calculations with transparent digital records that every member or customer can trust.',
      items: [
        {
          num: '01.',
          title: 'Custom Android & iOS App',
          desc: 'Launched under your own Mandal, Temple Trust, Samaj, or Shop name with your emblem, colors, and Hindi-English interface.',
          metric: 'Ready in 3–5 Days',
        },
        {
          num: '02.',
          title: 'WhatsApp Receipt & Aabhar Banner Maker',
          desc: 'Generate verified digital donation receipts and personalized photo/name Aabhar thank-you banners ready to share on WhatsApp groups in one tap.',
          metric: '1-Tap WhatsApp Share',
        },
        {
          num: '03.',
          title: 'Admin PIN & Protected Records',
          desc: 'Treasurer and admin actions are protected by an encrypted PIN so only authorized office-bearers can add or edit financial entries.',
          metric: 'Role-Locked Security',
        },
        {
          num: '04.',
          title: 'Monthly Hisab & PDF Reports',
          desc: 'Automatic income, expense, and balance statements organized by month. Print or export clean PDF audit reports for committee meetings.',
          metric: 'Instant Audit PDF',
        },
      ],
    },
    demo: {
      title: 'Interactive Live App Workspace',
      subtitle:
        'Switch between organization types below to explore the app — view transparent accounts, generate downloadable Aabhar banners, and print monthly PDF statements.',
    },
    pricing: {
      title: 'Transparent packages starting at ₹1,999',
      subtitle:
        'Special Rural Digital Initiative pricing for village Mandals, Mandir Committees, Samaj groups, and local merchants.',
      selectPlan: 'Select This Plan',
    },
    inquiry: {
      title: 'Call or WhatsApp to start your digital app today',
      subtitle:
        'Fill in your organization or business details below to book a live walkthrough or send your requirements directly on WhatsApp.',
    },
  },
  hi: {
    nav: {
      solutions: 'समाधान',
      features: 'विशेषताएं',
      liveDemo: 'लाइव ऐप डेमो',
      pricing: 'ऑफर व कीमत',
      contact: 'संपर्क करें',
      cta: 'लाइव डेमो देखें',
    },
    hero: {
      kicker: 'मित्र मंडल · मंदिर कमेटी · समाज संगठन · दुकान व व्यापार',
      headline: 'अपनी संस्था या व्यापार का खुद का मोबाईल ऐप और वेबसाइट बनवाएं!',
      subheadline:
        '100% डिजिटल समाधान — WhatsApp रसीद, आभार बैनर मेकर, एडमिन पिन सुरक्षा और मासिक PDF हिसाब रिपोर्ट के साथ। ग्रामीण विशेष ऑफर केवल ₹1,999/- से शुरू।',
      primaryCta: 'लाइव ऐप डेमो चलाकर देखें',
      secondaryCta: 'ऐप बनवाने के लिए संपर्क करें',
      switchPoster: 'आधिकारिक पोस्टर',
      switchApp: 'लाइव ऐप प्रिव्यू',
      trustLine: 'Android एवं iOS सपोर्ट · हिन्दी व अंग्रेजी भाषा · तुरंत WhatsApp रसीद',
    },
    capabilities: {
      sectionTitle: 'आपके मंडल, मंदिर या व्यापार के लिए संपूर्ण डिजिटल सिस्टम',
      sectionSubtitle:
        'कागजी रजिस्टर और हिसाब की झंझट खत्म करें — हर सदस्य और ग्राहक के सामने 100% पारदर्शी डिजिटल रिकॉर्ड रखें।',
      items: [
        {
          num: '01.',
          title: 'Android व iOS कस्टम मोबाइल ऐप',
          desc: 'आपके मंडल, मंदिर ट्रस्ट, समाज संगठन या दुकान के नाम व लोगो के साथ खास तौर पर तैयार किया गया आसान मोबाइल ऐप।',
          metric: '3–5 दिनों में तैयार',
        },
        {
          num: '02.',
          title: 'WhatsApp रसीद व आभार बैनर मेकर',
          desc: 'चंदा या बिल की तुरंत डिजिटल रसीद बनाएं और दानदाता के नाम व राशि के साथ सुंदर आभार बैनर 1 क्लिक में WhatsApp पर भेजें।',
          metric: '1-क्लिक WhatsApp शेयर',
        },
        {
          num: '03.',
          title: 'एडमिन पिन व सुरक्षित डेटा',
          desc: 'हिसाब में एंट्री या बदलाव केवल एडमिन पिन वाले अध्यक्ष व कोषाध्यक्ष ही कर सकते हैं, जबकि सभी सदस्य पारदर्शी विवरण देख सकते हैं।',
          metric: 'पिन सुरक्षित लॉगिन',
        },
        {
          num: '04.',
          title: 'मासिक हिसाब व PDF रिपोर्ट',
          desc: 'हर महीने की कुल आवक, जावक और बकाया बचत का ऑटोमैटिक चार्ट व हिसाब। मीटिंग के लिए 1 क्लिक में PDF रिपोर्ट डाउनलोड या प्रिंट करें।',
          metric: 'ऑटोमैटिक PDF रिपोर्ट',
        },
      ],
    },
    demo: {
      title: 'लाइव ऐप डेमो वर्कस्पेस — अभी चलाकर देखें',
      subtitle:
        'नीचे अपनी संस्था का प्रकार चुनें और सभी फीचर्स देखें: पारदर्शी हिसाब, आभार बैनर डाउनलोड और मासिक PDF रिपोर्ट।',
    },
    pricing: {
      title: 'ग्रामीण विशेष ऑफर — केवल ₹1,999/- से शुरू',
      subtitle:
        'ग्रामीण मित्र मंडल, मंदिर समितियों, समाज संगठनों और स्थानीय व्यापारियों के लिए किफायती एवं पारदर्शी पैकेज।',
      selectPlan: 'यह पैकेज चुनें',
    },
    inquiry: {
      title: 'आज ही अपने मंडल या व्यापार को डिजिटल बनाएं!',
      subtitle:
        'नीचे अपनी संस्था या दुकान की जानकारी भरें — आप सीधे WhatsApp पर भी अपनी रिक्वेस्ट भेज सकते हैं।',
    },
  },
};
