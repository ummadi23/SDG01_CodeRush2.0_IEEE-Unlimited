import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { t } from '../i18n/index.js'

export const useI18nStore = create(
  persist(
    (set, get) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
      t: (key, fallback) => t(get().lang, key, fallback),
    }),
    { name: 'gramseva-lang' }
  )
)
