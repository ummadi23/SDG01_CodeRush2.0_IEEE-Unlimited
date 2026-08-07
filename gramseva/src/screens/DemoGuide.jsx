import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18nStore } from '../store/i18nStore.js'

const SCENARIOS = [
  {
    id: 1,
    icon: '🗣️',
    titleKey: 'scenario1_title',
    descKey: 'scenario1_desc',
    steps: [
      { text: 'Go to "Report an Issue"', nav: '/report', highlight: 'report-btn' },
      { text: 'Select "Sewage / Drainage" category', nav: '/report' },
      { text: 'Skip location — system shows gentle clarification (but never blocks)', nav: '/report' },
      { text: 'Speak in Telugu using voice button', nav: '/report' },
      { text: 'Submit — ticket generated with AI confidence score', nav: '/report' },
    ]
  },
  {
    id: 2,
    icon: '🔁',
    titleKey: 'scenario2_title',
    descKey: 'scenario2_desc',
    steps: [
      { text: 'Open Operator Dashboard', nav: '/operator' },
      { text: 'Find ticket GS-1014 — marked ⚡ Duplicate of GS-1013', nav: '/operator' },
      { text: 'Click GS-1014 — see "Duplicate of GS-1013" banner with 87% similarity score', nav: '/operator' },
      { text: 'Click "Re-route" — REQUIRED to select a reason (audit trail enforced)', nav: '/operator' },
      { text: 'See new audit log entry: actor, reason, timestamp', nav: '/admin' },
    ]
  },
  {
    id: 3,
    icon: '⏰',
    titleKey: 'scenario3_title',
    descKey: 'scenario3_desc',
    steps: [
      { text: 'Open ticket GS-1015 — already breached SLA (100% bar)', nav: '/status/GS-1015' },
      { text: 'See red SLA bar with "SLA Breached" label', nav: '/status/GS-1015' },
      { text: 'Scroll down — Audit trail shows AUTO_ESCALATED → Commissioner', nav: '/status/GS-1015' },
      { text: 'Tap "Escalate" — select reason and submit manual escalation', nav: '/status/GS-1015' },
      { text: 'Go to Admin → Audit Log — see every step timestamped', nav: '/admin' },
    ]
  },
  {
    id: 4,
    icon: '📊',
    titleKey: 'scenario4_title',
    descKey: 'scenario4_desc',
    steps: [
      { text: 'Open Analytics Dashboard', nav: '/analytics' },
      { text: 'See Zone 4 heatmap — deepest red = HOTSPOT', nav: '/analytics' },
      { text: 'Read hotspot alert: Zone 4 — 12+ sewage complaints, 40% weekly growth', nav: '/analytics' },
      { text: 'Scroll to Fairness Widget — Telugu/Hindi/English bars showing parity', nav: '/analytics' },
      { text: 'Confirm: Zero individual names/contacts anywhere on this page', nav: '/analytics' },
    ]
  }
]

export default function DemoGuide() {
  const { t } = useI18nStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [activeScenario, setActiveScenario] = useState(null)
  const [step, setStep] = useState(0)

  const startScenario = (s) => {
    setActiveScenario(s)
    setStep(0)
    navigate(s.steps[0].nav)
  }

  const nextStep = () => {
    if (!activeScenario) return
    const next = step + 1
    if (next < activeScenario.steps.length) {
      setStep(next)
      navigate(activeScenario.steps[next].nav)
    } else {
      setActiveScenario(null)
      setStep(0)
    }
  }

  const prevStep = () => {
    if (step > 0) {
      setStep(step - 1)
      navigate(activeScenario.steps[step - 1].nav)
    }
  }

  const exitDemo = () => {
    setActiveScenario(null)
    setOpen(false)
    setStep(0)
  }

  return (
    <>
      {/* FAB button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-4 md:bottom-8 z-40 bg-teal-brand-500 text-white
                   px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 font-semibold
                   hover:bg-teal-brand-600 active:scale-95 transition-all border-2 border-white"
        aria-label={t('demo_guide')}
        style={{ display: activeScenario ? 'none' : 'flex' }}>
        <span className="text-xl" aria-hidden="true">🎬</span>
        <span className="text-sm">{t('demo_guide')}</span>
      </button>

      {/* Active scenario overlay */}
      {activeScenario && (
        <div className="fixed bottom-0 left-0 right-0 bg-teal-brand-500 text-white z-50 shadow-2xl"
             role="dialog" aria-label={`Demo scenario: ${t(activeScenario.titleKey)}`}>
          <div className="px-4 py-4 max-w-2xl mx-auto">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <p className="text-xs font-semibold text-teal-brand-200 uppercase tracking-wide mb-1">
                  {t('demo_scenario')} {activeScenario.id}/4 — {t('demo_step')} {step + 1}/{activeScenario.steps.length}
                </p>
                <h3 className="font-bold text-white text-base">{t(activeScenario.titleKey)}</h3>
              </div>
              <button onClick={exitDemo}
                className="text-white text-opacity-70 hover:text-opacity-100 ml-4 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={t('demo_exit')}>✕</button>
            </div>

            {/* Progress bar */}
            <div className="flex gap-1 mb-3">
              {activeScenario.steps.map((_, i) => (
                <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors ${i <= step ? 'bg-amber-brand-400' : 'bg-white bg-opacity-30'}`} />
              ))}
            </div>

            {/* Current step */}
            <div className="bg-white bg-opacity-15 rounded-xl px-4 py-3 mb-3">
              <p className="font-semibold text-white text-sm">
                👉 {activeScenario.steps[step].text}
              </p>
            </div>

            {/* Navigation */}
            <div className="flex gap-3">
              {step > 0 && (
                <button onClick={prevStep}
                  className="btn-outline border-white text-white hover:bg-white hover:bg-opacity-20 flex-1 py-3 text-sm">
                  ← {t('demo_prev')}
                </button>
              )}
              <button onClick={nextStep}
                className="bg-amber-brand-500 hover:bg-amber-brand-600 text-white rounded-xl font-semibold flex-1 py-3 text-sm transition-colors min-h-[48px]">
                {step === activeScenario.steps.length - 1
                  ? '✅ Scenario Complete'
                  : t('demo_next') + ' →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scenario panel */}
      {open && !activeScenario && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="fixed bottom-0 left-0 right-0 bg-white z-50 rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto"
               role="dialog" aria-modal="true" aria-label={t('demo_guide')}>
            <div className="px-4 pt-4 pb-2 border-b border-gray-100 sticky top-0 bg-white flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">🎬 {t('demo_guide')}</h2>
                <p className="text-sm text-gray-500 mt-0.5">4 Judge Scenarios — SDG-01 Evaluation</p>
              </div>
              <button onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={t('close')}>✕</button>
            </div>

            <div className="p-4 space-y-3">
              {SCENARIOS.map(s => (
                <button key={s.id} onClick={() => startScenario(s)}
                  className="w-full card-hover p-4 text-left"
                  aria-label={`Start scenario ${s.id}: ${t(s.titleKey)}`}>
                  <div className="flex items-start gap-3">
                    <span className="text-3xl flex-shrink-0" aria-hidden="true">{s.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-teal-brand-500 bg-teal-brand-50 px-2 py-0.5 rounded-full">
                          Scenario {s.id}
                        </span>
                        <span className="text-xs text-gray-400">{s.steps.length} steps</span>
                      </div>
                      <p className="font-bold text-gray-800 text-sm">{t(s.titleKey)}</p>
                      <p className="text-xs text-gray-500 mt-1">{t(s.descKey)}</p>
                    </div>
                    <span className="text-teal-brand-400 text-xl flex-shrink-0" aria-hidden="true">▶</span>
                  </div>
                </button>
              ))}

              {/* Quick links */}
              <div className="bg-teal-brand-50 rounded-2xl p-4 mt-4">
                <p className="text-sm font-bold text-teal-brand-700 mb-3">Quick Navigation</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {label:'Resident Home', path:'/home', icon:'🏠'},
                    {label:'New Complaint', path:'/report', icon:'📝'},
                    {label:'Operator Queue', path:'/operator', icon:'🛠️'},
                    {label:'Ward Map', path:'/map', icon:'🗺️'},
                    {label:'Analytics', path:'/analytics', icon:'📊'},
                    {label:'Admin Settings', path:'/admin', icon:'⚙️'},
                    {label:'Model Card', path:'/model-card', icon:'🤖'},
                    {label:'Track Ticket', path:'/status', icon:'🔍'},
                  ].map(l => (
                    <button key={l.path} onClick={() => { navigate(l.path); setOpen(false) }}
                      className="bg-white rounded-xl p-2 text-left flex items-center gap-2 hover:bg-teal-brand-100 transition-colors min-h-[48px]">
                      <span aria-hidden="true">{l.icon}</span>
                      <span className="text-xs font-medium text-gray-700">{l.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-center text-gray-400 pb-4">
                SDG-01 Community Redressal Planner • Hackathon Build • Aug 2026
              </p>
            </div>
          </div>
        </>
      )}
    </>
  )
}
