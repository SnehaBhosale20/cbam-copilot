export const COUNTRY_LIST = [
  {
    code: "EU",
    badge: "EU",
    currencyCode: "EUR",
    currencySymbol: "€",
    fxToInr: 107.89,
    isModelingOnly: false,
    thresholdType: "tonnes",
    thresholdValue: 50,
    cbamFactor: 0.975,
    defaultMarkup: 1.10,
    pricingModel: "eu_certificates",
    name: {
      en: "European Union (EU CBAM)",
      hi: "यूरोपीय संघ (EU CBAM)",
      mr: "युरोपियन युनियन (EU CBAM)",
    },
    shortName: { en: "EU", hi: "EU", mr: "EU" },
    statusBadge: {
      en: "Active Law (1 Jan 2026)",
      hi: "सक्रिय कानून (1 जनवरी 2026)",
      mr: "सक्रिय कायदा (1 जानेवारी 2026)",
    },
    deadline: {
      en: "30 Sept 2027",
      hi: "30 सितंबर 2027",
      mr: "30 सप्टेंबर 2027",
    },
    deadlineFull: {
      en: "30 September 2027 (2026 annual CBAM declaration & surrender)",
      hi: "30 सितंबर 2027 (2026 वार्षिक CBAM घोषणा और प्रमाणपत्र समर्पण)",
      mr: "30 सप्टेंबर 2027 (2026 वार्षिक CBAM घोषणा व प्रमाणपत्र सादरीकरण)",
    },
    authority: {
      en: "European Commission (Reg. 2023/956 & 2025/2083)",
      hi: "यूरोपीय आयोग (Reg. 2023/956 व 2025/2083)",
      mr: "युरोपियन कमिशन (Reg. 2023/956 व 2025/2083)",
    },
    thresholdTitle: {
      en: "50t Importer Threshold",
      hi: "50t आयातक सीमा",
      mr: "50t आयातदार मर्यादा",
    },
    exemptLabel: {
      en: "MAY BE EXEMPT (≤ 50t/yr)",
      hi: "छूट संभव (≤ 50t/वर्ष)",
      mr: "सवलत शक्य (≤ 50t/वर्ष)",
    },
    mandatoryLabel: {
      en: "MANDATORY DECLARATION",
      hi: "अनिवार्य घोषणा",
      mr: "अनिवार्य घोषणा",
    },
    reminders: {
      en: [
        { head: "REMINDER 1 · 15 JAN 2027 (EXPORTER)", body: "Lock Q1–Q4 2026 fuel, grid power, and production logs before sharing preliminary SEE with EU buyers." },
        { head: "REMINDER 2 · 30 JUN 2027 (VERIFIER)", body: "Complete accredited EU / ISO 14065 verifier site inspection so actual SEE replaces +10% default penalties." },
        { head: "STATUTORY DEADLINE · 30 SEPTEMBER 2027", body: "EU importer must file the 2026 annual CBAM declaration and surrender CBAM certificates by 30 September 2027." },
      ],
      hi: [
        { head: "रिमाइंडर 1 · 15 जनवरी 2027 (निर्यातक)", body: "EU खरीदारों के साथ प्रारंभिक SEE साझा करने से पहले Q1–Q4 2026 के ईंधन, बिजली और उत्पादन लॉग लॉक करें।" },
        { head: "रिमाइंडर 2 · 30 जून 2027 (सत्यापनकर्ता)", body: "मान्यता प्राप्त EU / ISO 14065 सत्यापनकर्ता ऑडिट पूरा कराएँ ताकि +10% डिफ़ॉल्ट जुर्माने से बचा जा सके।" },
        { head: "वैधानिक अंतिम तिथि · 30 सितंबर 2027", body: "EU आयातक को 30 सितंबर 2027 तक 2026 की वार्षिक CBAM घोषणा और प्रमाणपत्र जमा करना अनिवार्य है।" },
      ],
      mr: [
        { head: "स्मरणपत्र 1 · 15 जानेवारी 2027 (निर्यातदार)", body: "EU खरेदीदारांना प्राथमिक SEE देण्यापूर्वी Q1–Q4 2026 च्या इंधन, वीज आणि उत्पादन नोंदी निश्चित करा." },
        { head: "स्मरणपत्र 2 · 30 जून 2027 (तपासनीस)", body: "मान्यताप्राप्त EU / ISO 14065 तपासनीस ऑडिट पूर्ण करा जेणेकरून +10% डीफॉल्ट दंड टाळता येईल." },
        { head: "वैधानिक अंतिम मुदत · 30 सप्टेंबर 2027", body: "EU आयातदाराने 30 सप्टेंबर 2027 पर्यंत 2026 ची वार्षिक CBAM घोषणा व प्रमाणपत्रे सादर करणे बंधनकारक आहे." },
      ],
    },
    rules: [
      {
        id: "EU-01",
        officialSource: "Regulation (EU) 2023/956 & Regulation (EU) 2025/2083 (EUR-Lex)",
        sourceUrl: "https://eur-lex.europa.eu/eli/reg/2025/2083/oj",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "Definitive Phase Start & 30 September 2027 Surrender Deadline",
          hi: "निर्णायक चरण की शुरुआत और 30 सितंबर 2027 अंतिम तिथि",
          mr: "निर्णायक टप्प्याची सुरुवात आणि 30 सप्टेंबर 2027 अंतिम मुदत",
        },
        currentRule: {
          en: "Definitive EU CBAM started 1 January 2026. Certificate sales open 1 February 2027, and the first annual declaration & surrender for 2026 imports is due 30 September 2027.",
          hi: "निर्णायक EU CBAM 1 जनवरी 2026 से शुरू हुआ। प्रमाणपत्र बिक्री 1 फ़रवरी 2027 से खुलेगी और 2026 आयात की पहली वार्षिक घोषणा 30 सितंबर 2027 तक देय है।",
          mr: "निर्णायक EU CBAM 1 जानेवारी 2026 पासून सुरू झाला. प्रमाणपत्र विक्री 1 फेब्रुवारी 2027 पासून सुरू होईल आणि 2026 आयातीची पहिली वार्षिक घोषणा 30 सप्टेंबर 2027 पर्यंत आहे.",
        },
      },
      {
        id: "EU-02",
        officialSource: "Regulation (EU) 2025/2083, Article 2a",
        sourceUrl: "https://taxation-customs.ec.europa.eu/news/cbam-de-minimis-threshold-assessment-2026-09-30_en",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "50-Tonne Cumulative Annual De Minimis Threshold",
          hi: "50-टन संचयी वार्षिक डी मिनिमिस छूट",
          mr: "50-टन एकत्रित वार्षिक डी मिनिमिस सवलत",
        },
        currentRule: {
          en: "EU importers bringing in 50 tonnes or less of cumulative net mass of CBAM goods per calendar year across Annex I goods (excluding electricity & hydrogen) are exempt.",
          hi: "प्रति कैलेंडर वर्ष 50 टन या उससे कम संचयी CBAM वस्तुएँ (बिजली व हाइड्रोजन छोड़कर) आयात करने वाले EU आयातक CBAM दायित्व से मुक्त हैं।",
          mr: "प्रति कॅलेंडर वर्ष 50 टन किंवा त्यापेक्षा कमी एकत्रित CBAM वस्तू (वीज व हायड्रोजन वगळून) आयात करणारे EU आयातदार सवलतीस पात्र आहेत.",
        },
      },
      {
        id: "EU-03",
        officialSource: "Commission Implementing Regulation (EU) 2025/2620",
        sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202502620",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "2026 SEFA Deduction (97.5%) & +10% Default Mark-Up",
          hi: "2026 SEFA कटौती (97.5%) और +10% डिफ़ॉल्ट जुर्माना",
          mr: "2026 SEFA सवलत (97.5%) आणि +10% डीफॉल्ट दंड",
        },
        currentRule: {
          en: "Actual verified declarations deduct Column A SEFA (97.5% CBAM factor in 2026). Missing verified data triggers country defaults with +10% mark-up in 2026 (+20% in 2027, +30% in 2028+).",
          hi: "सत्यापित वास्तविक डेटा पर कॉलम A SEFA (97.5% गुणक) की कटौती मिलती है। सत्यापित डेटा न होने पर 2026 में +10% डिफ़ॉल्ट जुर्माना (+20% 2027 में, +30% 2028 से) लगता है।",
          mr: "सत्यापित प्रत्यक्ष डेटावर कॉलम A SEFA (97.5% गुणक) सवलत मिळते. सत्यापित डेटा नसल्यास 2026 मध्ये +10% डीफॉल्ट दंड (+20% 2027 मध्ये, +30% 2028 पासून) लागू होतो.",
        },
      },
      {
        id: "EU-04",
        officialSource: "Regulation (EU) 2023/956, Annex II",
        sourceUrl: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "Direct vs. Indirect Electricity Scope (Metals vs. Cement)",
          hi: "प्रत्यक्ष बनाम अप्रत्यक्ष बिजली दायरा (धातु बनाम सीमेंट)",
          mr: "थेट विरुद्ध अप्रत्यक्ष वीज व्याप्ती (धातू विरुद्ध सिमेंट)",
        },
        currentRule: {
          en: "For Iron/Steel and Aluminium, 2026 EU CBAM taxes direct process & precursor emissions only. For Cement and Fertilisers, both direct and indirect electricity emissions are counted.",
          hi: "लोहा/स्टील और एल्युमिनियम के लिए 2026 में केवल प्रत्यक्ष व प्रीकर्सर उत्सर्जन पर कर लगता है। सीमेंट व उर्वरक के लिए प्रत्यक्ष और अप्रत्यक्ष बिजली दोनों शामिल हैं।",
          mr: "लोह/स्टील व ॲल्युमिनियमसाठी 2026 मध्ये फक्त थेट व प्रीकर्सर उत्सर्जनावर कर लागू होतो. सिमेंट व खतांसाठी थेट आणि अप्रत्यक्ष वीज दोन्ही मोजले जातात.",
        },
      },
    ],
  },
  {
    code: "UK",
    badge: "UK",
    currencyCode: "GBP",
    currencySymbol: "£",
    fxToInr: 114.50,
    isModelingOnly: false,
    thresholdType: "value_gbp",
    thresholdValue: 50000,
    cbamFactor: 0.0,
    defaultMarkup: 1.0,
    pricingModel: "uk_net_sector_tax",
    name: {
      en: "United Kingdom (UK CBAM)",
      hi: "यूनाइटेड किंगडम (UK CBAM)",
      mr: "युनायटेड किंगडम (UK CBAM)",
    },
    shortName: { en: "UK", hi: "UK", mr: "UK" },
    statusBadge: {
      en: "Enacted Law — Finance Act 2026 (1 Jan 2027)",
      hi: "अधिनियमित कानून — Finance Act 2026 (1 जनवरी 2027)",
      mr: "मंजूर कायदा — Finance Act 2026 (1 जानेवारी 2027)",
    },
    deadline: {
      en: "31 May 2028",
      hi: "31 मई 2028",
      mr: "31 मे 2028",
    },
    deadlineFull: {
      en: "31 May 2028 (First UK CBAM annual return & payment for 2027 imports)",
      hi: "31 मई 2028 (2027 आयात के लिए पहला UK CBAM रिटर्न और भुगतान)",
      mr: "31 मे 2028 (2027 आयातीसाठी पहिला UK CBAM रिटर्न व भरणा)",
    },
    authority: {
      en: "HMRC (UK Finance Act 2026)",
      hi: "HMRC (UK Finance Act 2026)",
      mr: "HMRC (UK Finance Act 2026)",
    },
    thresholdTitle: {
      en: "£50,000 Value Threshold",
      hi: "£50,000 मूल्य सीमा",
      mr: "£50,000 मूल्य मर्यादा",
    },
    exemptLabel: {
      en: "EXEMPT (< £50,000 / 12 mo)",
      hi: "छूट (< £50,000 / 12 माह)",
      mr: "सवलत (< £50,000 / 12 महिने)",
    },
    mandatoryLabel: {
      en: "HMRC REGISTRATION REQUIRED",
      hi: "HMRC पंजीकरण आवश्यक",
      mr: "HMRC नोंदणी आवश्यक",
    },
    reminders: {
      en: [
        { head: "REMINDER 1 · 1 JAN 2027 (GO-LIVE)", body: "UK CBAM applies directly to Iron & Steel, Aluminium, Cement, Fertilisers, and Hydrogen imports with no transitional phase." },
        { head: "REMINDER 2 · 31 JAN 2028 (REGISTRATION)", body: "UK importers crossing £50,000 in rolling 12-month CBAM goods value must register with HMRC." },
        { head: "STATUTORY DEADLINE · 31 MAY 2028", body: "First annual UK CBAM tax return and payment covering calendar year 2027 imports is due to HMRC by 31 May 2028." },
      ],
      hi: [
        { head: "रिमाइंडर 1 · 1 जनवरी 2027 (शुरुआत)", body: "UK CBAM बिना किसी संक्रमण काल के सीधे लोहा-स्टील, एल्युमिनियम, सीमेंट, उर्वरक और हाइड्रोजन पर लागू होगा।" },
        { head: "रिमाइंडर 2 · 31 जनवरी 2028 (पंजीकरण)", body: "12 महीनों में £50,000 से अधिक मूल्य के CBAM आयात करने वाले UK आयातकों को HMRC में पंजीकरण कराना होगा।" },
        { head: "वैधानिक अंतिम तिथि · 31 मई 2028", body: "वर्ष 2027 के आयात के लिए पहला UK CBAM कर रिटर्न और भुगतान 31 मई 2028 तक HMRC को देना होगा।" },
      ],
      mr: [
        { head: "स्मरणपत्र 1 · 1 जानेवारी 2027 (सुरुवात)", body: "UK CBAM कोणत्याही संक्रमण काळाशिवाय थेट लोह-स्टील, ॲल्युमिनियम, सिमेंट, खते व हायड्रोजनवर लागू होईल." },
        { head: "स्मरणपत्र 2 · 31 जानेवारी 2028 (नोंदणी)", body: "12 महिन्यांत £50,000 पेक्षा जास्त CBAM आयात करणाऱ्या UK आयातदारांना HMRC कडे नोंदणी करावी लागेल." },
        { head: "वैधानिक अंतिम मुदत · 31 मे 2028", body: "वर्ष 2027 च्या आयातीसाठी पहिला UK CBAM कर परतावा आणि भरणा 31 मे 2028 पर्यंत HMRC कडे करावा लागेल." },
      ],
    },
    rules: [
      {
        id: "UK-01",
        officialSource: "UK Finance Act 2026 & HMRC CBAM Policy Paper",
        sourceUrl: "https://www.gov.uk/government/publications/carbon-border-adjustment-mechanism-cbam",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "Direct Tax Model (No Certificates) Starting 1 January 2027",
          hi: "1 जनवरी 2027 से प्रत्यक्ष कर मॉडल (बिना प्रमाणपत्र)",
          mr: "1 जानेवारी 2027 पासून थेट कर प्रणाली (प्रमाणपत्रांशिवाय)",
        },
        currentRule: {
          en: "Unlike the EU certificate system, UK CBAM is a direct tax self-assessed via HMRC returns. First accounting period runs 1 Jan–31 Dec 2027 with return & payment due 31 May 2028 (quarterly from 2028).",
          hi: "EU प्रमाणपत्र प्रणाली के विपरीत, UK CBAM एक प्रत्यक्ष कर है जो HMRC रिटर्न के माध्यम से भरा जाता है। पहला वार्षिक रिटर्न 31 मई 2028 तक देय है (2028 से तिमाही)।",
          mr: "EU प्रमाणपत्र प्रणालीपेक्षा वेगळे, UK CBAM हा थेट कर असून HMRC रिटर्नद्वारे भरला जातो. पहिला वार्षिक रिटर्न 31 मे 2028 पर्यंत देय आहे (2028 पासून तिमाही).",
        },
      },
      {
        id: "UK-02",
        officialSource: "HMRC UK CBAM Technical Consultation & Finance Act 2026",
        sourceUrl: "https://www.gov.uk/government/publications/carbon-border-adjustment-mechanism-cbam",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "£50,000 Rolling 12-Month Import Value Threshold",
          hi: "£50,000 रोलिंग 12-माह आयात मूल्य सीमा",
          mr: "£50,000 रोलिंग 12-महिने आयात मूल्य मर्यादा",
        },
        currentRule: {
          en: "Liability triggers when a UK importer's cumulative customs value of CBAM goods reaches £50,000 over any rolling 12-month period (value-based, unlike the EU's 50-tonne weight limit).",
          hi: "UK CBAM तब लागू होता है जब किसी UK आयातक का 12 महीनों में CBAM वस्तुओं का कुल मूल्य £50,000 तक पहुँच जाता है (यह वजन नहीं बल्कि मूल्य आधारित सीमा है)।",
          mr: "UK आयातदाराची कोणत्याही 12 महिन्यांतील CBAM वस्तूंची एकूण किंमत £50,000 गाठल्यास UK CBAM लागू होतो (ही वजनाऐवजी मूल्य आधारित मर्यादा आहे).",
        },
      },
      {
        id: "UK-03",
        officialSource: "HMRC Illustrative UK CBAM Sector Rates (2026)",
        sourceUrl: "https://www.gov.uk/government/publications/carbon-border-adjustment-mechanism-cbam",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "Net Sector Rates (£9.69 Steel · £9.79 Aluminium · £8.78 Cement)",
          hi: "शुद्ध क्षेत्र दरें (£9.69 स्टील · £9.79 एल्युमिनियम · £8.78 सीमेंट)",
          mr: "निव्वळ क्षेत्र दर (£9.69 स्टील · £9.79 ॲल्युमिनियम · £8.78 सिमेंट)",
        },
        currentRule: {
          en: "HMRC publishes quarterly net sector rates that already deduct UK ETS free allowances—so tax equals SEE × Tonnes × Sector Rate with no separate SEFA deduction step. Initial 2027 scope excludes indirect electricity.",
          hi: "HMRC तिमाही शुद्ध क्षेत्र दरें जारी करता है जिनमें UK ETS निःशुल्क आवंटन पहले ही घटा होता है—इसलिए कर = SEE × टन × क्षेत्र दर। प्रारंभिक 2027 दायरे में अप्रत्यक्ष बिजली बाहर है।",
          mr: "HMRC तिमाही निव्वळ क्षेत्र दर जाहीर करते ज्यात UK ETS मोफत वाटप आधीच वजा असते—त्यामुळे कर = SEE × टन × क्षेत्र दर. 2027 च्या सुरुवातीच्या व्याप्तीत अप्रत्यक्ष वीज वगळली आहे.",
        },
      },
    ],
  },
  {
    code: "EEA_NO_IS",
    badge: "NO/IS",
    currencyCode: "EUR",
    currencySymbol: "€",
    fxToInr: 107.89,
    isModelingOnly: false,
    thresholdType: "tonnes",
    thresholdValue: 50,
    cbamFactor: 0.95,
    defaultMarkup: 1.20,
    pricingModel: "eu_certificates",
    name: {
      en: "Norway & Iceland (EEA CBAM)",
      hi: "नॉर्वे और आइसलैंड (EEA CBAM)",
      mr: "नॉर्वे आणि आइसलँड (EEA CBAM)",
    },
    shortName: { en: "Norway / Iceland", hi: "नॉर्वे / आइसलैंड", mr: "नॉर्वे / आइसलँड" },
    statusBadge: {
      en: "Enacted Law — EEA Decision 283/2026 (1 Jan 2027)",
      hi: "अधिनियमित कानून — EEA निर्णय 283/2026 (1 जनवरी 2027)",
      mr: "मंजूर कायदा — EEA निर्णय 283/2026 (1 जानेवारी 2027)",
    },
    deadline: {
      en: "30 Sept 2028",
      hi: "30 सितंबर 2028",
      mr: "30 सप्टेंबर 2028",
    },
    deadlineFull: {
      en: "30 September 2028 (First EEA CBAM annual declaration for 2027 imports)",
      hi: "30 सितंबर 2028 (2027 आयात के लिए पहली EEA CBAM वार्षिक घोषणा)",
      mr: "30 सप्टेंबर 2028 (2027 आयातीसाठी पहिली EEA CBAM वार्षिक घोषणा)",
    },
    authority: {
      en: "EEA Joint Committee / Norwegian Customs (TIN Required)",
      hi: "EEA संयुक्त समिति / नॉर्वे कस्टम्स (TIN आवश्यक)",
      mr: "EEA संयुक्त समिती / नॉर्वे कस्टम्स (TIN आवश्यक)",
    },
    thresholdTitle: {
      en: "50t EEA Combined Limit",
      hi: "50t EEA संयुक्त सीमा",
      mr: "50t EEA एकत्रित मर्यादा",
    },
    exemptLabel: {
      en: "MAY BE EXEMPT (≤ 50t EU+NO+IS)",
      hi: "छूट संभव (≤ 50t EU+NO+IS)",
      mr: "सवलत शक्य (≤ 50t EU+NO+IS)",
    },
    mandatoryLabel: {
      en: "MANDATORY EEA SURRENDER",
      hi: "अनिवार्य EEA घोषणा",
      mr: "अनिवार्य EEA घोषणा",
    },
    reminders: {
      en: [
        { head: "REMINDER 1 · 1 JAN 2027 (EEA LAUNCH)", body: "Norway and Iceland enter the definitive CBAM regime directly at 2027 parameters (95.0% SEFA, +20% default markup)." },
        { head: "REMINDER 2 · 31 MAR 2027 (DECLARANT AUTH)", body: "Importers in Norway/Iceland must submit CBAM authorisation applications using national TINs (not EU EORI numbers)." },
        { head: "STATUTORY DEADLINE · 30 SEPTEMBER 2028", body: "First annual EEA CBAM declaration and certificate surrender for 2027 imports is due 30 September 2028." },
      ],
      hi: [
        { head: "रिमाइंडर 1 · 1 जनवरी 2027 (EEA शुरुआत)", body: "नॉर्वे और आइसलैंड 2027 के नियमों (95.0% SEFA, +20% डिफ़ॉल्ट जुर्माना) के साथ सीधे CBAM में प्रवेश करेंगे।" },
        { head: "रिमाइंडर 2 · 31 मार्च 2027 (पंजीकरण)", body: "नॉर्वे/आइसलैंड के आयातकों को EU EORI के बजाय राष्ट्रीय TIN का उपयोग करके CBAM प्राधिकरण आवेदन करना होगा।" },
        { head: "वैधानिक अंतिम तिथि · 30 सितंबर 2028", body: "2027 आयात के लिए पहली वार्षिक EEA CBAM घोषणा 30 सितंबर 2028 तक देय है।" },
      ],
      mr: [
        { head: "स्मरणपत्र 1 · 1 जानेवारी 2027 (EEA सुरुवात)", body: "नॉर्वे आणि आइसलँड 2027 च्या निकषांसह (95.0% SEFA, +20% डीफॉल्ट दंड) थेट CBAM मध्ये सामील होतील." },
        { head: "स्मरणपत्र 2 · 31 मार्च 2027 (नोंदणी)", body: "नॉर्वे/आइसलँडमधील आयातदारांना EU EORI ऐवजी राष्ट्रीय TIN वापरून CBAM अधिकृतता अर्ज करावा लागेल." },
        { head: "वैधानिक अंतिम मुदत · 30 सप्टेंबर 2028", body: "2027 आयातीसाठी पहिली वार्षिक EEA CBAM घोषणा 30 सप्टेंबर 2028 पर्यंत सादर करावी लागेल." },
      ],
    },
    rules: [
      {
        id: "EEA-01",
        officialSource: "EEA Joint Committee Decision No 283/2026 (Oct 2026)",
        sourceUrl: "https://www.efta.int/eea-lex",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "2027 Launch with 95.0% SEFA & +20% Default Mark-Up",
          hi: "2027 शुरुआत — 95.0% SEFA और +20% डिफ़ॉल्ट जुर्माना",
          mr: "2027 सुरुवात — 95.0% SEFA आणि +20% डीफॉल्ट दंड",
        },
        currentRule: {
          en: "Norway & Iceland adopt EU CBAM from 1 January 2027 with 2027 EU schedule factors: 95.0% free allocation factor (5% phase-out) and +20% mark-up on unverified default emissions.",
          hi: "नॉर्वे और आइसलैंड 1 जनवरी 2027 से 2027 EU अनुसूची लागू करेंगे: 95.0% निःशुल्क आवंटन गुणक और असत्यापित डिफ़ॉल्ट पर +20% जुर्माना।",
          mr: "नॉर्वे आणि आइसलँड 1 जानेवारी 2027 पासून 2027 चे EU नियम लागू करतील: 95.0% मोफत वाटप गुणक आणि असत्यापित डीफॉल्टवर +20% दंड.",
        },
      },
      {
        id: "EEA-02",
        officialSource: "Norwegian Environment Agency & EEA CBAM Guidance",
        sourceUrl: "https://www.miljodirektoratet.no/",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Approved)",
        approvalStatus: "Approved",
        topic: {
          en: "Single 50t Combined Threshold (EU + NO + IS) & TIN Registration",
          hi: "एकल 50t संयुक्त सीमा (EU + NO + IS) और TIN पंजीकरण",
          mr: "एकच 50t एकत्रित मर्यादा (EU + NO + IS) आणि TIN नोंदणी",
        },
        currentRule: {
          en: "The 50-tonne de minimis threshold counts combined annual imports across the EU, Norway, and Iceland. Norwegian importers register via national TIN rather than EORI.",
          hi: "50-टन सीमा में EU, नॉर्वे और आइसलैंड के संयुक्त वार्षिक आयात गिने जाते हैं। नॉर्वे के आयातक EORI के बजाय राष्ट्रीय TIN से पंजीकरण करते हैं।",
          mr: "50-टन मर्यादेत EU, नॉर्वे आणि आइसलँडमधील एकत्रित वार्षिक आयात मोजली जाते. नॉर्वेचे आयातदार EORI ऐवजी राष्ट्रीय TIN द्वारे नोंदणी करतात.",
        },
      },
    ],
  },
  {
    code: "AU",
    badge: "AU",
    currencyCode: "AUD",
    currencySymbol: "A$",
    fxToInr: 58.20,
    isModelingOnly: true,
    thresholdType: "tonnes",
    thresholdValue: 100,
    cbamFactor: 0.85,
    defaultMarkup: 1.15,
    pricingModel: "au_safeguard_model",
    name: {
      en: "Australia (Proposed BCA)",
      hi: "ऑस्ट्रेलिया (प्रस्तावित BCA)",
      mr: "ऑस्ट्रेलिया (प्रस्तावित BCA)",
    },
    shortName: { en: "Australia", hi: "ऑस्ट्रेलिया", mr: "ऑस्ट्रेलिया" },
    statusBadge: {
      en: "Proposed Review — Planning Estimate",
      hi: "प्रस्तावित समीक्षा — योजना अनुमान",
      mr: "प्रस्तावित आढावा — नियोजन अंदाज",
    },
    deadline: {
      en: "TBD (2026–27 Review)",
      hi: "निर्धारित नहीं (2026–27 समीक्षा)",
      mr: "निश्चित नाही (2026–27 आढावा)",
    },
    deadlineFull: {
      en: "TBD — Policy decision linked to 2026–27 Safeguard Mechanism Review",
      hi: "निर्धारित नहीं — 2026–27 सेफगार्ड मैकेनिज्म समीक्षा के अधीन",
      mr: "निश्चित नाही — 2026–27 सेफगार्ड मेकॅनिझम आढाव्यावर आधारित",
    },
    authority: {
      en: "DCCEEW Australia (Carbon Leakage Review)",
      hi: "DCCEEW ऑस्ट्रेलिया (कार्बन लीकेज समीक्षा)",
      mr: "DCCEEW ऑस्ट्रेलिया (कार्बन लीकेज आढावा)",
    },
    thresholdTitle: {
      en: "100t Modeled Threshold",
      hi: "100t अनुमानित सीमा",
      mr: "100t अंदाजित मर्यादा",
    },
    exemptLabel: {
      en: "BELOW MODELED LIMIT (≤ 100t)",
      hi: "अनुमानित सीमा से कम (≤ 100t)",
      mr: "अंदाजित मर्यादेखाली (≤ 100t)",
    },
    mandatoryLabel: {
      en: "PLANNING ESTIMATE (> 100t)",
      hi: "योजना अनुमान (> 100t)",
      mr: "नियोजन अंदाज (> 100t)",
    },
    reminders: {
      en: [
        { head: "STATUS · FEB 2026 CARBON LEAKAGE REVIEW", body: "Australia's Carbon Leakage Review recommended a phased Border Carbon Adjustment starting with Cement/Clinker and Steel." },
        { head: "MILESTONE · 2026–27 SAFEGUARD REVIEW", body: "Final legislative design, exact threshold, and ACCU-linked carbon price differential are under formal government review." },
        { head: "EXPORTER ACTION · EARLY SCOPE 1 BASELINE", body: "Maintain verified plant-level Scope 1 direct fuel & precursor logs to prepare for potential Australian BCA reporting." },
      ],
      hi: [
        { head: "स्थिति · फ़रवरी 2026 कार्बन लीकेज समीक्षा", body: "ऑस्ट्रेलिया की समीक्षा ने पहले सीमेंट/क्लिंकर और फिर स्टील से चरणबद्ध बॉर्डर कार्बन एडजस्टमेंट की सिफारिश की है।" },
        { head: "चरण · 2026–27 सेफगार्ड समीक्षा", body: "अंतिम कानून, सटीक सीमा और ACCU-आधारित कार्बन मूल्य अंतर अभी सरकारी समीक्षा के अधीन हैं।" },
        { head: "निर्यातक कार्रवाई · स्कोप 1 बेसलाइन", body: "संभावित ऑस्ट्रेलियाई BCA रिपोर्टिंग के लिए सत्यापित प्लांट-स्तरीय स्कोप 1 डेटा तैयार रखें।" },
      ],
      mr: [
        { head: "स्थिती · फेब्रुवारी 2026 कार्बन लीकेज आढावा", body: "ऑस्ट्रेलियाच्या आढाव्यात प्रथम सिमेंट/क्लिंकर आणि नंतर स्टीलसाठी टप्प्याटप्प्याने BCA लागू करण्याची शिफारस केली आहे." },
        { head: "टप्पा · 2026–27 सेफगार्ड आढावा", body: "अंतिम कायदा, अचूक मर्यादा आणि ACCU-आधारित कार्बन दर सध्या शासकीय विचाराधीन आहेत." },
        { head: "निर्यातदार कृती · स्कोप 1 डेटा", body: "संभाव्य ऑस्ट्रेलियन BCA अहवालासाठी सत्यापित स्कोप 1 इंधन व प्रीकर्सर नोंदी तयार ठेवा." },
      ],
    },
    rules: [
      {
        id: "AU-01",
        officialSource: "Australia DCCEEW Carbon Leakage Review Final Report (Feb 2026)",
        sourceUrl: "https://www.dcceew.gov.au/climate-change/emissions-reduction/review-policy-options-carbon-leakage",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Planning Model)",
        approvalStatus: "Approved",
        topic: {
          en: "Proposed Safeguard-Linked BCA (Cement & Steel Priority)",
          hi: "प्रस्तावित सेफगार्ड-लिंक्ड BCA (सीमेंट और स्टील प्राथमिकता)",
          mr: "प्रस्तावित सेफगार्ड-आधारित BCA (सिमेंट आणि स्टील प्राधान्य)",
        },
        currentRule: {
          en: "Planning Estimate Only: Models excess Scope 1 intensity above an illustrative 85% Safeguard Mechanism baseline at A$38/tCO₂e. Not yet enacted into binding law.",
          hi: "केवल योजना अनुमान: 85% सेफगार्ड बेसलाइन से ऊपर अतिरिक्त स्कोप 1 उत्सर्जन को A$38/tCO₂e पर मॉडल करता है। अभी बाध्यकारी कानून नहीं बना है।",
          mr: "फक्त नियोजन अंदाज: 85% सेफगार्ड बेसलाइनवरील अतिरिक्त स्कोप 1 उत्सर्जन A$38/tCO₂e दराने मोजले जाते. अद्याप बंधनकारक कायदा लागू झालेला नाही.",
        },
      },
    ],
  },
  {
    code: "TW",
    badge: "TW",
    currencyCode: "TWD",
    currencySymbol: "NT$",
    fxToInr: 2.68,
    isModelingOnly: true,
    thresholdType: "tonnes",
    thresholdValue: 50,
    cbamFactor: 0.60,
    defaultMarkup: 1.15,
    pricingModel: "tw_carbon_fee_model",
    name: {
      en: "Taiwan (TW-CBAM Pilot)",
      hi: "ताइवान (TW-CBAM पायलट)",
      mr: "तैवान (TW-CBAM पायलट)",
    },
    shortName: { en: "Taiwan", hi: "ताइवान", mr: "तैवान" },
    statusBadge: {
      en: "Planned Pilot — Target 2027 (Pilot Estimate)",
      hi: "योजनाबद्ध पायलट — लक्ष्य 2027 (पायलट अनुमान)",
      mr: "नियोजित पायलट — लक्ष्य 2027 (पायलट अंदाज)",
    },
    deadline: {
      en: "TBD (2027 Pilot)",
      hi: "निर्धारित नहीं (2027 पायलट)",
      mr: "निश्चित नाही (2027 पायलट)",
    },
    deadlineFull: {
      en: "TBD — Taiwan MOENV trial import emissions reporting targeted for 2027",
      hi: "निर्धारित नहीं — ताइवान MOENV पायलट आयात रिपोर्टिंग 2027 में संभावित",
      mr: "निश्चित नाही — तैवान MOENV पायलट आयात अहवाल 2027 मध्ये अपेक्षित",
    },
    authority: {
      en: "Taiwan Ministry of Environment (MOENV)",
      hi: "ताइवान पर्यावरण मंत्रालय (MOENV)",
      mr: "तैवान पर्यावरण मंत्रालय (MOENV)",
    },
    thresholdTitle: {
      en: "50t Pilot Scope Check",
      hi: "50t पायलट दायरा जाँच",
      mr: "50t पायलट मर्यादा तपासणी",
    },
    exemptLabel: {
      en: "BELOW PILOT THRESHOLD (≤ 50t)",
      hi: "पायलट सीमा से कम (≤ 50t)",
      mr: "पायलट मर्यादेखाली (≤ 50t)",
    },
    mandatoryLabel: {
      en: "PILOT ESTIMATE (> 50t)",
      hi: "पायलट अनुमान (> 50t)",
      mr: "पायलट अंदाज (> 50t)",
    },
    reminders: {
      en: [
        { head: "ACTIVE DOMESTIC FEE · NT$300 / tCO₂e", body: "Taiwan's domestic carbon fee launched in 2025 at NT$300/tCO₂e standard rate (NT$50–100 preferential) covering Scope 1 & 2." },
        { head: "TARGET 2027 · TW-CBAM PILOT REPORTING", body: "MOENV plans trial import embedded-emissions reporting initially targeting Steel and Cement imports." },
        { head: "EXPORTER ACTION · TRACK SCOPE 1 + POWER", body: "Because Taiwan's carbon fee covers Scope 1 + Scope 2 electricity, captive solar directly lowers modeled Taiwan exposure." },
      ],
      hi: [
        { head: "सक्रिय घरेलू शुल्क · NT$300 / tCO₂e", body: "ताइवान का घरेलू कार्बन शुल्क 2025 में NT$300/tCO₂e मानक दर से शुरू हुआ जिसमें स्कोप 1 और 2 शामिल हैं।" },
        { head: "लक्ष्य 2027 · TW-CBAM पायलट रिपोर्टिंग", body: "MOENV प्रारंभिक रूप से स्टील और सीमेंट आयात के लिए पायलट उत्सर्जन रिपोर्टिंग शुरू करने की योजना बना रहा है।" },
        { head: "निर्यातक कार्रवाई · स्कोप 1 + बिजली", body: "ताइवान के शुल्क में बिजली (स्कोप 2) शामिल है, इसलिए सोलर ऊर्जा मॉडल की गई लागत सीधे घटाती है।" },
      ],
      mr: [
        { head: "सक्रिय देशांतर्गत शुल्क · NT$300 / tCO₂e", body: "तैवानचे देशांतर्गत कार्बन शुल्क 2025 मध्ये NT$300/tCO₂e दराने सुरू झाले असून त्यात स्कोप 1 आणि 2 समाविष्ट आहेत." },
        { head: "लक्ष्य 2027 · TW-CBAM पायलट अहवाल", body: "MOENV सुरुवातीला स्टील व सिमेंट आयातीसाठी पायलट उत्सर्जन अहवाल सुरू करण्याच्या तयारीत आहे." },
        { head: "निर्यातदार कृती · स्कोप 1 + वीज", body: "तैवानच्या शुल्कात वीज (स्कोप 2) समाविष्ट असल्याने सौर ऊर्जा अंदाजित खर्च थेट कमी करते." },
      ],
    },
    rules: [
      {
        id: "TW-01",
        officialSource: "Taiwan Ministry of Environment (MOENV) Carbon Fee Regulations",
        sourceUrl: "https://www.moenv.gov.tw/en/",
        lastChecked: "2026-12-13",
        approvedBy: "Compliance Lead (Pilot Model)",
        approvalStatus: "Approved",
        topic: {
          en: "Taiwan Carbon Fee (NT$300/t) & Planned 2027 TW-CBAM Pilot",
          hi: "ताइवान कार्बन शुल्क (NT$300/t) और 2027 TW-CBAM पायलट",
          mr: "तैवान कार्बन शुल्क (NT$300/t) आणि 2027 TW-CBAM पायलट",
        },
        currentRule: {
          en: "Pilot Estimate Only: Models Scope 1 + Scope 2 embedded emissions against Taiwan's NT$300/tCO₂e standard carbon fee rate ahead of the targeted 2027 TW-CBAM trial for Steel and Cement.",
          hi: "केवल पायलट अनुमान: 2027 स्टील और सीमेंट पायलट से पहले स्कोप 1 + स्कोप 2 उत्सर्जन को NT$300/tCO₂e मानक कार्बन शुल्क दर पर मॉडल करता है।",
          mr: "फक्त पायलट अंदाज: 2027 मधील स्टील व सिमेंट पायलटपूर्वी स्कोप 1 + स्कोप 2 उत्सर्जन NT$300/tCO₂e मानक कार्बन शुल्क दराने मोजले जाते.",
        },
      },
    ],
  },
];

export function getCountryConfig(code) {
  return COUNTRY_LIST.find((c) => c.code === code) || COUNTRY_LIST[0];
}

export function formatMoney(amount, symbol = "€") {
  const num = Number(amount || 0);
  return `${symbol}${num.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}