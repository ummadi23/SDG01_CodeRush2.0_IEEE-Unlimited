import { en } from './en.js'
import { te } from './te.js'
import { hi } from './hi.js'

export const translations = { en, te, hi }

export const LANGUAGES = [
  { code: 'te', label: 'తెలుగు', script: 'Telugu' },
  { code: 'hi', label: 'हिंदी', script: 'Devanagari' },
  { code: 'en', label: 'English', script: 'Latin' },
]

export function t(lang, key, fallback = '') {
  const dict = translations[lang] || translations.en
  return dict[key] || translations.en[key] || fallback || key
}
