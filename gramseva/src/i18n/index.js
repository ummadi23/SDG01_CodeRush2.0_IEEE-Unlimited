import { en } from './en.js';
import { te } from './te.js';
import { hi } from './hi.js';
import { mr } from './mr.js';
import { ta } from './ta.js';
import { kn } from './kn.js';

export const translations = { en, te, hi, mr, ta, kn };
export const LANGUAGES = [
  { code: 'en', label: 'English', script: 'Latin' }, { code: 'hi', label: 'हिन्दी', script: 'Devanagari' },
  { code: 'te', label: 'తెలుగు', script: 'Telugu' }, { code: 'mr', label: 'मराठी', script: 'Devanagari' },
  { code: 'ta', label: 'தமிழ்', script: 'Tamil' }, { code: 'kn', label: 'ಕನ್ನಡ', script: 'Kannada' },
];
export function t(lang, key, fallback = '') { const dict = translations[lang] || translations.en; return dict[key] || translations.en[key] || fallback || key; }
