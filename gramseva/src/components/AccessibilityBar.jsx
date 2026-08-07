import React from 'react'
import { useUIStore } from '../store/uiStore.js'
import { useI18nStore } from '../store/i18nStore.js'

export function AccessibilityBar() {
  const { bigText, highContrast, toggleBigText, toggleHighContrast } = useUIStore()
  const { t, lang, setLang } = useI18nStore()

  return (
    <div className="flex items-center gap-2 flex-wrap" role="toolbar" aria-label="Accessibility controls">
      <button
        onClick={toggleBigText}
        aria-pressed={bigText}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold min-h-[36px] transition-colors border ${
          bigText ? 'bg-teal-brand-500 text-white border-teal-brand-500' : 'bg-white text-gray-700 border-gray-300 hover:border-teal-brand-400'
        }`}
        title={t('big_text')}>
        Aa+
      </button>
      <button
        onClick={toggleHighContrast}
        aria-pressed={highContrast}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold min-h-[36px] transition-colors border ${
          highContrast ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-600'
        }`}
        title={t('high_contrast')}>
        ◑
      </button>
      <div className="flex rounded-lg border border-gray-200 overflow-hidden">
        {[['te','తె'], ['hi','हि'], ['en','EN']].map(([code, lbl]) => (
          <button key={code} onClick={() => setLang(code)}
            className={`px-3 py-1.5 text-sm font-semibold min-h-[36px] transition-colors ${
              lang === code ? 'bg-teal-brand-500 text-white' : 'bg-white text-gray-600 hover:bg-teal-brand-50'
            }`}
            aria-pressed={lang === code}
            aria-label={`Switch to ${code === 'te' ? 'Telugu' : code === 'hi' ? 'Hindi' : 'English'}`}>
            {lbl}
          </button>
        ))}
      </div>
    </div>
  )
}
