import type { DiseaseCode, DiseaseProfile, Language } from '../types';

export const DISEASE_PROFILES: Record<DiseaseCode, DiseaseProfile> = {
  'Healthy Leaf': {
    code: 'Healthy Leaf',
    name: { en: 'Healthy Leaf', ur: 'صحت مند پتا' },
    status: 'Healthy',
    severity: 'healthy',
    description: {
      en: 'The scanned leaf appears visually uniform in green pigmentation with no clear signs of powdery spots, angular chlorosis, or necrotic lesions.',
      ur: 'اس جانچ میں پتا سبز اور صحت مند دکھائی دیتا ہے اور اس پر سفوفی دھبوں یا جھلساؤ کی واضح علامات نظر نہیں آتیں۔',
    },
    symptoms: {
      en: [
        'Even green leaf blade color without yellowing patches',
        'Intact leaf margins and clear venation',
        'No visible white powdery residue or dark sunken lesions',
      ],
      ur: [
        'پتے کی سطح پر یکساں سبز رنگ اور کوئی پیلا پن نہیں',
        'پتے کے کنارے سلامت اور رگیں واضح ہیں',
        'سفید پاؤڈر یا گہرے بھورے دھبے موجود نہیں',
      ],
    },
    prevention: {
      en: [
        'Maintain drip or furrow irrigation early in the morning to keep foliage dry overnight',
        'Ensure adequate plant spacing for good airflow across melon vines',
        'Inspect undersides of lower leaves twice a week during humid periods',
      ],
      ur: [
        'صبح سویرے آبپاشی کریں تاکہ رات تک پتے خشک رہیں',
        'بیلوں کے درمیان ہوا کے گزر کے لیے مناسب فاصلہ برقرار رکھیں',
        'نمی والے دنوں میں ہفتے میں دو بار نچلے پتوں کا معائنہ کریں',
      ],
    },
    treatment: {
      en: [
        'No disease treatment is indicated by this screening.',
        'Continue balanced fertilization and regular field monitoring.',
      ],
      ur: [
        'اس جانچ کے مطابق کسی خاص علاج کی ضرورت نہیں ہے۔',
        'متوازن کھاد اور فصل کی باقاعدہ نگرانی جاری رکھیں۔',
      ],
    },
    nextSteps: {
      en: [
        'Keep monitoring new growth and check local weather humidity alerts',
        'Keep this scan as a healthy baseline in your scan history',
      ],
      ur: [
        'نئی کونپلوں کا معائنہ جاری رکھیں اور موسمی نمی کے الرٹ دیکھیں',
        'اس اسکین کو صحت مند ریکارڈ کے طور پر محفوظ رکھیں',
      ],
    },
  },
  'Powdery Mildew': {
    code: 'Powdery Mildew',
    name: { en: 'Powdery Mildew', ur: 'سفوفی پھپھوندی (پاؤڈری ملڈیو)' },
    status: 'Attention Needed',
    severity: 'moderate',
    description: {
      en: 'Possible Powdery Mildew pattern detected. This fungal condition typically appears as white, talcum-like powdery spots on melon leaf surfaces.',
      ur: 'ممکنہ سفوفی پھپھوندی کی علامات ظاہر ہوئی ہیں۔ یہ فنگس پتوں کی سطح پر سفید پاؤڈر جیسے دھبوں کی شکل میں نمودار ہوتی ہے۔',
    },
    symptoms: {
      en: [
        'Circular white or grayish powdery patches on upper leaf surfaces',
        'Gradual yellowing and drying of heavily coated older leaves',
        'Premature senescence exposing developing melons to sunscald',
      ],
      ur: [
        'پتوں کی اوپری سطح پر سفید یا سرمئی پاؤڈر جیسے گول دھبے',
        'پرانے پتوں کا بتدریج پیلا پڑ کر سوکھ جانا',
        'پتوں کے گرنے سے پھل کا دھوپ سے جھلسنے کا خطرہ',
      ],
    },
    prevention: {
      en: [
        'Remove and dispose of severely infected older leaves away from the field',
        'Avoid excessive nitrogen fertilization that creates overly dense foliage',
        'Select tolerant melon cultivars and rotate away from cucurbits next season',
      ],
      ur: [
        'شدید متاثرہ پرانے پتوں کو احتیاط سے توڑ کر کھیت سے دور تلف کریں',
        'زیادہ نائٹروجن کھاد سے گریز کریں تاکہ بیلیں بہت زیادہ گھنی نہ ہوں',
        'مزاحمتی اقسام کا انتخاب کریں اور اگلے موسم میں فصلوں کا ادل بدل کریں',
      ],
    },
    treatment: {
      en: [
        'Guidance only — verify with a local agronomist before spraying.',
        'Wettable sulfur or potassium bicarbonate sprays are commonly evaluated in early stages.',
        'Avoid spraying in extreme midday heat.',
      ],
      ur: [
        'صرف رہنمائی کے لیے — کسی بھی سپرے سے پہلے مقامی زرعی ماہر سے تصدیق ضرور کریں۔',
        'ابتدائی مرحلے میں زرعی ماہر کے مشورے سے موزوں پھپھوندی کش کا جائزہ لیا جاتا ہے۔',
        'انتہائی تیز دھوپ میں سپرے سے گریز کریں۔',
      ],
    },
    nextSteps: {
      en: [
        'Inspect neighboring melon vines within 3–5 meters for early white specks',
        'Consult an agricultural expert independently if spread accelerates',
      ],
      ur: [
        'قریبی بیلوں کا معائنہ کریں تاکہ ابتدائی پھیلاؤ کا اندازہ ہو سکے',
        'اگر پھیلاؤ تیز ہو تو زرعی ماہر سے مشورہ کریں',
      ],
    },
  },
  'Downy Mildew': {
    code: 'Downy Mildew',
    name: { en: 'Downy Mildew', ur: 'روئیں دار پھپھوندی (ڈاؤنی ملڈیو)' },
    status: 'Action Recommended',
    severity: 'high',
    description: {
      en: 'Possible Downy Mildew pattern detected. Favored by cool nights, heavy dew, and humid conditions, producing angular yellow lesions bounded by veins.',
      ur: 'ممکنہ ڈاؤنی ملڈیو کی علامات ظاہر ہوئی ہیں۔ یہ مرض شبنم، زیادہ نمی اور بارش کے موسم میں پھیلتا ہے اور پتوں کی رگوں کے درمیان زاویہ دار پیلے دھبے بناتا ہے۔',
    },
    symptoms: {
      en: [
        'Angular yellow to pale-green spots restricted by leaf veins',
        'Purplish-gray fuzzy growth on leaf undersides in morning dew',
        'Lesions turning brown and necrotic, causing rapid leaf collapse',
      ],
      ur: [
        'پتوں کی رگوں تک محدود زاویہ دار پیلے یا ہلکے سبز دھبے',
        'صبح کی نمی میں پتے کے نچلے حصے پر ہلکی جامنی یا سرمئی تہہ',
        'دھبوں کا بھورا ہو کر خشک ہونا اور پتوں کا تیزی سے مرجھانا',
      ],
    },
    prevention: {
      en: [
        'Avoid overhead sprinkler irrigation; water early in the day at soil level',
        'Improve field drainage and prune dense lower runners to reduce humidity',
        'Monitor weather advisories closely when relative humidity exceeds 80%',
      ],
      ur: [
        'فوارے سے آبپاشی سے گریز کریں اور صبح کے وقت جڑوں کے قریب پانی دیں',
        'کھیت میں پانی کے نکاس کو بہتر بنائیں تاکہ نمی جمع نہ ہو',
        'جب ہوا میں نمی 80 فیصد سے بڑھے تو موسمی الرٹ پر نظر رکھیں',
      ],
    },
    treatment: {
      en: [
        'Guidance only — confirm diagnosis with an agricultural officer before applying chemicals.',
        'Targeted oomycete protectants are typically recommended before heavy rain events.',
      ],
      ur: [
        'صرف رہنمائی کے لیے — کیمیائی دوا کے استعمال سے پہلے زرعی ماہر سے تصدیق کروائیں۔',
        'بارش یا شدید نمی سے قبل ماہر کے مشورے سے مخصوص حفاظتی سپرے استعمال کیا جاتا ہے۔',
      ],
    },
    nextSteps: {
      en: [
        'Check undersides of 10–15 leaves across the field early tomorrow morning',
        'Review the Weather Advisory screen for upcoming rain and humidity risk',
      ],
      ur: [
        'کل صبح سویرے کھیت کے مختلف حصوں سے 10 سے 15 پتوں کی نچلی سطح دیکھیں',
        'آنے والی بارش اور نمی کے خطرے کے لیے موسمی مشورہ اسکرین دیکھیں',
      ],
    },
  },
  Anthracnose: {
    code: 'Anthracnose',
    name: { en: 'Anthracnose', ur: 'اینتھراکنوز (پتوں اور پھل کے دھبے)' },
    status: 'Action Recommended',
    severity: 'high',
    description: {
      en: 'Possible Anthracnose pattern detected. Spreads via rain splash and crop debris, producing dark brown circular to irregular lesions.',
      ur: 'ممکنہ اینتھراکنوز کی علامات ظاہر ہوئی ہیں۔ یہ فنگس بارش کے چھینٹوں سے پھیلتی ہے اور پتوں اور پھل پر گہرے بھورے دھبے بناتی ہے۔',
    },
    symptoms: {
      en: [
        'Dark brown to black necrotic spots, sometimes with a faint yellow halo',
        'Shot-hole tearing as dry center tissue drops out of older lesions',
        'Sunken circular lesions on stems or maturing melon rinds in wet weather',
      ],
      ur: [
        'گہرے بھورے یا کالے دھبے جن کے گرد ہلکا پیلا حلقہ ہو سکتا ہے',
        'پرانے دھبوں کے درمیان سے خشک ٹشو کا جھڑ کر سوراخ بن جانا',
        'نمی میں تنوں اور پھل کی جلد پر دھنسے ہوئے گول داغ',
      ],
    },
    prevention: {
      en: [
        'Use certified disease-free melon seed and practice non-cucurbit rotation',
        'Stay out of fields when vines are wet to avoid mechanical spore transfer',
        'Remove infected crop residue after harvest',
      ],
      ur: [
        'تصدیق شدہ صحت مند بیج استعمال کریں اور فصلوں کا ادل بدل اپنائیں',
        'جب بیلیں گیلی ہوں تو کھیت میں کام کرنے سے گریز کریں',
        'فصل کٹائی کے بعد بیمار پودوں کی باقیات کھیت سے صاف کر دیں',
      ],
    },
    treatment: {
      en: [
        'Guidance only — obtain local agronomic verification prior to treatment.',
        'Broad-spectrum protectant fungicides are commonly applied ahead of warm, wet forecasts.',
      ],
      ur: [
        'صرف رہنمائی کے لیے — علاج شروع کرنے سے پہلے مقامی زرعی ماہر سے مشورہ کریں۔',
        'گرم اور مرطوب موسم کی پیش گوئی سے پہلے منظور شدہ حفاظتی سپرے پر غور کیا جاتا ہے۔',
      ],
    },
    nextSteps: {
      en: [
        'Inspect melon stems and developing fruits for sunken spots',
        'Submit photos to an agricultural expert for tailored verification',
      ],
      ur: [
        'میلن کے تنوں اور پھل کا بھی معائنہ کریں کہ کہیں دھنسے ہوئے داغ تو نہیں',
        'ضرورت ہو تو زرعی ماہر کو تصاویر بھیجیں',
      ],
    },
  },
};

export const MOBILE_STRINGS: Record<Language, Record<string, string>> = {
  en: {
    brand: 'FasalDoctor',
    tagline: 'AI Melon Crop Advisory',
    tabHome: 'Home',
    tabScan: 'Scan',
    tabWeather: 'Weather',
    tabAssistant: 'Ask AI',
    tabExperts: 'Experts',
    loginTitle: 'Sign In to FasalDoctor',
    loginSub: 'Access your Farmer Mobile Portal',
    registerTitle: 'Create Farmer Account',
    email: 'Email Address',
    password: 'Password',
    signIn: 'Sign In',
    demoFarmer: 'Quick Demo Farmer Sign-In',
    createAccount: 'Create Account',
    totalScans: 'Total Scans',
    healthyResults: 'Healthy Results',
    diseaseAlerts: 'Disease Alerts',
    pendingRequests: 'Expert Cases',
    scanLeaf: 'Scan Leaf',
    checkWeather: 'Weather',
    askAi: 'Ask AI',
    consultExpert: 'Experts',
    scanHistory: 'Scan History',
    knowledgeCenter: 'Knowledge',
    supportRequests: 'My Requests',
    profile: 'Profile',
    settings: 'Settings',
    notifications: 'Notifications',
    recentScans: 'Recent Disease Scans',
    viewAll: 'View All',
    analyzeImage: 'Analyze Melon Leaf',
    takePhoto: 'Camera Capture',
    chooseGallery: 'Choose from Gallery',
    weatherAdvisory: 'Weather Advisory',
    askFasalDoctor: 'Ask FasalDoctor',
    pushToTalk: 'Hold / Tap Voice',
    stopRecording: 'Stop & Transcribe',
    newConsultation: 'New Consultation',
    logout: 'Logout',
    languageLabel: 'Language / زبان',
  },
  ur: {
    brand: 'فصل ڈاکٹر',
    tagline: 'خربوزے کی فصل کا ذہین مشیر',
    tabHome: 'ہوم',
    tabScan: 'اسکین',
    tabWeather: 'موسم',
    tabAssistant: 'پوچھیں',
    tabExperts: 'ماہرین',
    loginTitle: 'فصل ڈاکٹر میں لاگ ان کریں',
    loginSub: 'اپنا کسان موبائل پورٹل کھولیں',
    registerTitle: 'نیا کسان اکاؤنٹ بنائیں',
    email: 'ای میل ایڈریس',
    password: 'پاس ورڈ',
    signIn: 'لاگ ان کریں',
    demoFarmer: 'فوری ڈیمو کسان لاگ ان',
    createAccount: 'اکاؤنٹ بنائیں',
    totalScans: 'کل اسکین',
    healthyResults: 'صحت مند پتے',
    diseaseAlerts: 'بیماری الرٹس',
    pendingRequests: 'مشاورتی کیسز',
    scanLeaf: 'پتا اسکین',
    checkWeather: 'موسم',
    askAi: 'AI مشیر',
    consultExpert: 'ماہرین',
    scanHistory: 'اسکین ہسٹری',
    knowledgeCenter: 'معلومات',
    supportRequests: 'درخواستیں',
    profile: 'پروفائل',
    settings: 'ترتیبات',
    notifications: 'اطلاعات',
    recentScans: 'حالیہ بیماری کے اسکین',
    viewAll: 'سب دیکھیں',
    analyzeImage: 'پتے کا تجزیہ کریں',
    takePhoto: 'کیمرہ سے تصویر',
    chooseGallery: 'گیلری سے منتخب کریں',
    weatherAdvisory: 'موسمی مشورہ',
    askFasalDoctor: 'فصل ڈاکٹر سے پوچھیں',
    pushToTalk: 'آواز ریکارڈ کریں',
    stopRecording: 'ریکارڈنگ بند کریں',
    newConsultation: 'نئی مشاورت',
    logout: 'لاگ آؤٹ',
    languageLabel: 'زبان / Language',
  },
};

export function tMobile(lang: Language, key: string): string {
  return MOBILE_STRINGS[lang][key] ?? MOBILE_STRINGS.en[key] ?? key;
}
