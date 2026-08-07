import { useNavigate } from 'react-router-dom';
import { Globe2 } from 'lucide-react';
import { useI18nStore } from '@/store/i18nStore';
import { SUPPORTED_LANGUAGES } from '@/i18n/messages';

export default function LanguageSelect() {
  const navigate = useNavigate(); const { setLang } = useI18nStore();
  return <main className="min-h-screen bg-gradient-to-b from-cyan-50 to-white p-4"><div className="mx-auto max-w-lg py-10"><div className="mb-8 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal-100"><Globe2 className="h-8 w-8 text-teal-700" /></span><h1 className="mt-4 text-3xl font-bold text-slate-900">Choose your language</h1><p className="mt-2 text-slate-600">भाषा चुनें · భాష ఎంచుకోండి · மொழியைத் தேர்ந்தெடுக்கவும்</p></div><div className="space-y-3">{SUPPORTED_LANGUAGES.map((language) => <button key={language.code} onClick={() => { setLang(language.code); navigate('/role-select'); }} className="flex w-full items-center justify-between rounded-2xl border-2 border-transparent bg-white p-5 text-left shadow-sm transition hover:border-teal-400 hover:shadow"><span className="text-xl font-bold text-slate-900">{language.name}</span><span className="text-sm font-semibold text-teal-700">Select</span></button>)}</div><p className="mt-6 text-center text-sm text-slate-500">You can change language in Account at any time.</p></div></main>;
}
