import { useI18nStore } from '@/store/i18nStore';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'hi', name: 'हिन्दी' }, { code: 'te', name: 'తెలుగు' },
  { code: 'mr', name: 'मराठी' }, { code: 'ta', name: 'தமிழ்' }, { code: 'kn', name: 'ಕನ್ನಡ' },
] as const;

const common: Record<string, Record<string, string>> = {
  en: { continue: 'Continue', back: 'Back', signIn: 'Sign in', resident: 'Resident', fieldOfficer: 'Field Officer', departmentWorker: 'Department Worker', report: 'Report an issue', track: 'Track a report', account: 'Account', logout: 'Log out', language: 'Language', required: 'Required' },
  hi: { continue: 'जारी रखें', back: 'वापस', signIn: 'साइन इन', resident: 'निवासी', fieldOfficer: 'फील्ड अधिकारी', departmentWorker: 'विभाग कर्मचारी', report: 'समस्या दर्ज करें', track: 'रिपोर्ट देखें', account: 'खाता', logout: 'लॉग आउट', language: 'भाषा', required: 'आवश्यक' },
  te: { continue: 'కొనసాగించండి', back: 'వెనుకకు', signIn: 'సైన్ ఇన్', resident: 'నివాసి', fieldOfficer: 'ఫీల్డ్ అధికారి', departmentWorker: 'విభాగ కార్మికుడు', report: 'సమస్యను నివేదించండి', track: 'నివేదికను ట్రాక్ చేయండి', account: 'ఖాతా', logout: 'లాగ్ అవుట్', language: 'భాష', required: 'తప్పనిసరి' },
  mr: { continue: 'पुढे जा', back: 'मागे', signIn: 'साइन इन', resident: 'नागरिक', fieldOfficer: 'क्षेत्र अधिकारी', departmentWorker: 'विभाग कर्मचारी', report: 'तक्रार नोंदवा', track: 'तक्रार पाहा', account: 'खाते', logout: 'लॉग आउट', language: 'भाषा', required: 'आवश्यक' },
  ta: { continue: 'தொடரவும்', back: 'பின்செல்', signIn: 'உள்நுழையவும்', resident: 'குடியிருப்பாளர்', fieldOfficer: 'கள அலுவலர்', departmentWorker: 'துறை பணியாளர்', report: 'புகார் அளிக்கவும்', track: 'புகாரை கண்காணிக்கவும்', account: 'கணக்கு', logout: 'வெளியேறு', language: 'மொழி', required: 'கட்டாயம்' },
  kn: { continue: 'ಮುಂದುವರಿಸಿ', back: 'ಹಿಂದೆ', signIn: 'ಸೈನ್ ಇನ್', resident: 'ನಿವಾಸಿ', fieldOfficer: 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ', departmentWorker: 'ವಿಭಾಗ ಸಿಬ್ಬಂದಿ', report: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ', track: 'ವರದಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ', account: 'ಖಾತೆ', logout: 'ಲಾಗ್ ಔಟ್', language: 'ಭಾಷೆ', required: 'ಕಡ್ಡಾಯ' },
};

export function textFor(language: string, key: string) { return common[language]?.[key] || common.en[key] || key; }
export function useAppText() { const { lang } = useI18nStore(); return { lang, t: (key: string) => textFor(lang, key) }; }
