import React, { useState } from 'react'
import { useI18nStore } from '../store/i18nStore.js'
import { BottomNav } from '../components/BottomNav.jsx'
import { AccessibilityBar } from '../components/AccessibilityBar.jsx'

const FAQ_COUNT = 10

export default function HelpScreen() {
  const { t } = useI18nStore()
  const [open, setOpen] = useState(null)
  const faqs = Array.from({ length: FAQ_COUNT }, (_, i) => ({
    q: t(`faq_q${i+1}`),
    a: t(`faq_a${i+1}`)
  }))

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-teal-brand-500 px-4 py-6 text-white flex items-start justify-between">
        <h1 className="text-2xl font-bold">{t('help_title')}</h1>
        <AccessibilityBar />
      </header>
      <main id="main" className="px-4 py-6 max-w-lg mx-auto space-y-6">
        <div className="card-base p-4">
          <h2 className="font-bold text-gray-800 mb-3">📞 {t('helpline')}</h2>
          <a href="tel:1916" className="flex items-center gap-2 text-teal-brand-500 font-semibold text-lg mb-2 min-h-[48px]">
            📱 {t('helpline_civic')}
          </a>
          <a href="tel:155300" className="flex items-center gap-2 text-teal-brand-500 font-semibold text-lg min-h-[48px]">
            📱 {t('helpline_consumer')}
          </a>
        </div>

        <div className="card-base p-4">
          <h2 className="font-bold text-gray-800 mb-4">🎤 {t('voice_guide_title')}</h2>
          <ol className="space-y-3">
            {[1,2,3,4,5].map(i => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-7 h-7 bg-teal-brand-100 rounded-full flex items-center justify-center text-teal-brand-700 font-bold text-sm flex-shrink-0">{i}</span>
                <span className="text-gray-700">{t(`voice_step${i}`)}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h2 className="font-bold text-gray-800 mb-4">❓ {t('faq_title')}</h2>
          <div className="space-y-2">
            {faqs.map((f, i) => (
              <div key={i} className="card-base overflow-hidden">
                <button onClick={() => setOpen(open === i ? null : i)}
                  className="w-full text-left px-4 py-4 flex items-center justify-between font-semibold text-gray-800"
                  aria-expanded={open === i}>
                  <span>{f.q}</span>
                  <span className="text-xl text-teal-brand-500 ml-2">{open === i ? '−' : '+'}</span>
                </button>
                {open === i && (
                  <div className="px-4 pb-4 text-gray-600 text-sm">{f.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}