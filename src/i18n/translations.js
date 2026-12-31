export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'gu', label: 'ગુજરાતી' },
];

const DICT = {
  en: {
    home: 'Home', consult: 'Consult', live: 'Live Darbar', kundli: 'Kundli',
    astromall: 'AstroMall', assistant: 'Assistant', invites: 'Invites',
    wallet: 'Wallet', history: 'History', profile: 'Account',
    freeChatCta: 'Claim Free 3-Min Chat', startChat: 'Start Live Chat',
    recharge: 'Add Cash', onlineExperts: 'Online Experts',
  },
  hi: {
    home: 'होम', consult: 'परामर्श', live: 'लाइव दरबार', kundli: 'कुंडली',
    astromall: 'एस्ट्रोमॉल', assistant: 'असिस्टेंट', invites: 'निमंत्रण',
    wallet: 'वॉलेट', history: 'इतिहास', profile: 'प्रोफ़ाइल',
    freeChatCta: '3 मिनट मुफ्त चैट शुरू करें', startChat: 'लाइव चैट शुरू करें',
    recharge: 'रिचार्ज करें', onlineExperts: 'ऑनलाइन ज्योतिषी',
  },
  mr: {
    home: 'मुख्यपृष्ठ', consult: 'सल्लामसलत', live: 'लाइव्ह दरबार', kundli: 'कुंडली',
    astromall: 'अ‍ॅस्ट्रोमॉल', assistant: 'सहाय्यक', invites: 'निमंत्रणे',
    wallet: 'वॉलेट', history: 'इतिहास', profile: 'खाते',
    freeChatCta: '३ मिनिटे मोफत चॅट', startChat: 'थेट चॅट सुरू करा',
    recharge: 'रिचार्ज', onlineExperts: 'ऑनलाइन ज्योतिषी',
  },
  ta: {
    home: 'முகப்பு', consult: 'ஆலோசனை', live: 'நேரலை தர்பார்', kundli: 'ஜாதகம்',
    astromall: 'அஸ்ட்ரோமால்', assistant: 'உதவியாளர்', invites: 'அழைப்புகள்',
    wallet: 'வாலட்', history: 'வரலாறு', profile: 'கணக்கு',
    freeChatCta: '3 நிமிடம் இலவச அரட்டை', startChat: 'நேரலை அரட்டை',
    recharge: 'ரீசார்ஜ்', onlineExperts: 'ஆன்லைன் ஜோதிடர்கள்',
  },
  bn: {
    home: 'হোম', consult: 'পরামর্শ', live: 'লাইভ দরবার', kundli: 'কুণ্ডলী',
    astromall: 'অ্যাস্ট্রোমল', assistant: 'অ্যাসিস্ট্যান্ট', invites: 'আমন্ত্রণ',
    wallet: 'ওয়ালেট', history: 'ইতিহাস', profile: 'অ্যাকাউন্ট',
    freeChatCta: '৩ মিনিট ফ্রি চ্যাট', startChat: 'লাইভ চ্যাট শুরু করুন',
    recharge: 'রিচার্জ', onlineExperts: 'অনলাইন জ্যোতিষী',
  },
  gu: {
    home: 'હોમ', consult: 'સલાહ', live: 'લાઈવ દરબાર', kundli: 'કુંડળી',
    astromall: 'એસ્ટ્રોમોલ', assistant: 'આસિસ્ટન્ટ', invites: 'આમંત્રણ',
    wallet: 'વોલેટ', history: 'ઇતિહાસ', profile: 'એકાઉન્ટ',
    freeChatCta: '૩ મિનિટ ફ્રી ચેટ', startChat: 'લાઈવ ચેટ શરૂ કરો',
    recharge: 'રિચાર્જ', onlineExperts: 'ઓનલાઇન જ્યોતિષી',
  },
};

export function tr(lang, key) {
  return DICT[lang]?.[key] || DICT.en[key] || key;
}
