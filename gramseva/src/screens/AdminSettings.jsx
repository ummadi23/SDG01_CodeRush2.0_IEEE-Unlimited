import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useComplaintStore } from '../store/complaintStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { useAuthStore } from '../store/authStore.js'
import { AccessibilityBar } from '../components/AccessibilityBar.jsx'
import { OperatorNav } from '../components/BottomNav.jsx'

const TABS = ['tab_categories','tab_zones','tab_sla','tab_users','tab_consent','tab_audit']

function SLARulesTab({ slaRules, updateSLARules, t }) {
  const [rules, setRules] = useState({...slaRules})
  const [saved, setSaved] = useState(false)
  const priorities = ['critical','high','medium','low']
  const handleSave = () => { updateSLARules(rules); setSaved(true); setTimeout(()=>setSaved(false),2000) }
  return (
    <div>
      <h2 className="font-bold text-gray-800 text-lg mb-4">{t('tab_sla')}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" aria-label="SLA rules table">
          <thead><tr className="border-b">
            <th className="text-left py-3 font-semibold text-gray-600">{t('priority')}</th>
            <th className="text-left py-3 font-semibold text-gray-600">{t('response_time')} (h)</th>
            <th className="text-left py-3 font-semibold text-gray-600">{t('resolution_time')} (h)</th>
            <th className="text-left py-3 font-semibold text-gray-600">{t('escalate_to')}</th>
          </tr></thead>
          <tbody>
            {priorities.map(p => (
              <tr key={p} className="border-b hover:bg-gray-50">
                <td className="py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    p==='critical'?'bg-red-100 text-red-700':p==='high'?'bg-orange-100 text-orange-700':
                    p==='medium'?'bg-yellow-100 text-yellow-700':'bg-blue-100 text-blue-700'}`}>
                    {t(`${p}_label`)}
                  </span>
                </td>
                <td className="py-3">
                  <input type="number" value={rules[p]?.responseHours||24}
                    onChange={e=>setRules({...rules,[p]:{...rules[p],responseHours:+e.target.value}})}
                    className="input-base w-20 py-1.5 text-sm" min="1" max="720" />
                </td>
                <td className="py-3">
                  <input type="number" value={rules[p]?.resolutionHours||24}
                    onChange={e=>setRules({...rules,[p]:{...rules[p],resolutionHours:+e.target.value}})}
                    className="input-base w-20 py-1.5 text-sm" min="1" max="720" />
                </td>
                <td className="py-3">
                  <select value={rules[p]?.escalateTo||'Commissioner'}
                    onChange={e=>setRules({...rules,[p]:{...rules[p],escalateTo:e.target.value}})}
                    className="input-base py-1.5 text-sm w-auto">
                    <option>Commissioner</option>
                    <option>Dept Head</option>
                    <option>Supervisor</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={handleSave} className="btn-primary mt-4">
        {saved ? '✅ '+t('changes_saved') : t('save_changes')}
      </button>
    </div>
  )
}

function ConsentTab({ anonymizeAll, t }) {
  const [retention, setRetention] = useState('90')
  const [showConfirm, setShowConfirm] = useState(false)
  const [done, setDone] = useState(false)
  const handleAnon = () => { anonymizeAll(); setDone(true); setShowConfirm(false) }
  return (
    <div className="space-y-6">
      <h2 className="font-bold text-gray-800 text-lg">{t('tab_consent')}</h2>
      <div>
        <label className="label-base">{t('retention_duration')}</label>
        <select value={retention} onChange={e=>setRetention(e.target.value)} className="input-base w-auto">
          {[['30','days_30'],['60','days_60'],['90','days_90'],['180','days_180']].map(([v,k])=>
            <option key={v} value={v}>{t(k)}</option>
          )}
        </select>
      </div>
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
        <h3 className="font-bold text-red-700 mb-2">⚠️ {t('anonymize_toggle')}</h3>
        <p className="text-sm text-red-600 mb-4">{t('anonymize_confirm')}</p>
        {done ? (
          <p className="text-green-700 font-bold">✅ {t('anonymize_done')}</p>
        ) : (
          <button onClick={()=>setShowConfirm(true)} className="bg-red-600 text-white rounded-xl px-4 py-2 font-semibold min-h-[48px] hover:bg-red-700">
            {t('anonymize_toggle')}
          </button>
        )}
      </div>
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-red-700 mb-3">Confirm Anonymization</h3>
            <p className="text-sm text-gray-600 mb-4">{t('anonymize_confirm')}</p>
            <div className="flex gap-3">
              <button onClick={()=>setShowConfirm(false)} className="btn-outline flex-1">{t('cancel')}</button>
              <button onClick={handleAnon} className="bg-red-600 text-white rounded-xl px-4 py-3 font-semibold flex-1">{t('confirm')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AuditLogTab({ auditLog, t }) {
  const [search, setSearch] = useState('')
  const filtered = auditLog.filter(a =>
    !search || a.actor?.toLowerCase().includes(search.toLowerCase()) ||
    a.action?.toLowerCase().includes(search.toLowerCase()) ||
    a.ticket_no?.toLowerCase().includes(search.toLowerCase())
  ).slice(0,50)
  return (
    <div>
      <h2 className="font-bold text-gray-800 text-lg mb-4">{t('tab_audit')}</h2>
      <input type="search" value={search} onChange={e=>setSearch(e.target.value)}
        placeholder={t('filter_by_actor')} className="input-base mb-4" />
      {filtered.length === 0 ? (
        <p className="text-gray-500">{t('no_audit_entries')}</p>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {filtered.map(a => (
            <div key={a.id} className="border-l-4 border-teal-brand-300 pl-3 py-1 bg-white rounded-r-lg">
              <div className="flex items-start justify-between flex-wrap gap-1">
                <div>
                  <span className="font-semibold text-gray-800 text-sm">{a.action}</span>
                  <span className="text-gray-500 text-sm ml-2">by {a.actor}</span>
                  {a.ticket_no && <span className="ml-2 text-teal-brand-500 text-sm font-mono">{a.ticket_no}</span>}
                </div>
                <span className="text-xs text-gray-400">{new Date(a.timestamp).toLocaleString()}</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{a.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function UsersTab({ users, t }) {
  return (
    <div>
      <h2 className="font-bold text-gray-800 text-lg mb-4">{t('tab_users')}</h2>
      <div className="space-y-2">
        {users.map(u => (
          <div key={u.id} className="card-base p-3 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800">{u.name}</p>
              <p className="text-sm text-gray-500">{u.zone} • {u.lang}</p>
            </div>
            <div className="text-right">
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                u.role==='admin'?'bg-red-100 text-red-700':u.role==='manager'?'bg-purple-100 text-purple-700':
                u.role==='operator'?'bg-blue-100 text-blue-700':'bg-gray-100 text-gray-600'}`}>
                {u.role}
              </span>
              <p className="text-xs text-gray-400 mt-1 font-mono">{u.phone}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminSettings() {
  const { slaRules, updateSLARules, users, zones, auditLog, anonymizeAll, resetToSeed } = useComplaintStore()
  const { t } = useI18nStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('tab_sla')

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-0">
      <header className="bg-teal-brand-500 px-4 py-6 text-white">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('admin_title')}</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/model-card')}
              className="bg-white bg-opacity-20 text-white text-xs px-3 py-2 rounded-xl min-h-[44px] hover:bg-opacity-30">
              🤖 Model Card
            </button>
            <AccessibilityBar />
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
        <div className="flex gap-1 min-w-max" role="tablist">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              role="tab" aria-selected={activeTab===tab}
              className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                activeTab===tab ? 'border-teal-brand-500 text-teal-brand-500' : 'border-transparent text-gray-600 hover:text-teal-brand-400'
              }`}>
              {t(tab)}
            </button>
          ))}
        </div>
      </div>

      <main id="main" className="px-4 py-6 max-w-4xl mx-auto" role="tabpanel">
        {/* Demo reset banner */}
        <div className="bg-teal-brand-50 border border-teal-brand-200 rounded-2xl p-3 mb-4 flex items-center justify-between">
          <p className="text-xs text-teal-brand-700 font-medium">🎬 Demo mode — 45 seeded complaints loaded</p>
          <button onClick={resetToSeed}
            className="text-xs text-teal-brand-600 border border-teal-brand-300 rounded-lg px-3 py-1.5 hover:bg-teal-brand-100 min-h-[36px] font-semibold">
            ↺ Reset Demo Data
          </button>
        </div>
        {activeTab === 'tab_categories' && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">{t('tab_categories')}</h2>
            <div className="grid grid-cols-2 gap-3">
              {['roads','sewage','water','streetlight','garbage','health','safety','other'].map(cat => (
                <div key={cat} className="card-base p-3 flex items-center justify-between">
                  <span className="font-medium text-gray-700">{t(`cat_${cat}`)}</span>
                  <button className="text-xs text-teal-brand-500 hover:underline min-h-[36px] px-2">{t('edit_category')}</button>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'tab_zones' && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">{t('tab_zones')}</h2>
            <div className="space-y-3">
              {zones.map(z => (
                <div key={z.id} className="card-base p-4">
                  <p className="font-bold text-gray-800">{z.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{t('dept_mapping')}: {z.dept}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'tab_sla' && <SLARulesTab slaRules={slaRules} updateSLARules={updateSLARules} t={t} />}
        {activeTab === 'tab_users' && <UsersTab users={users} t={t} />}
        {activeTab === 'tab_consent' && <ConsentTab anonymizeAll={anonymizeAll} t={t} />}
        {activeTab === 'tab_audit' && <AuditLogTab auditLog={auditLog} t={t} />}
      </main>

      <OperatorNav />
    </div>
  )
}
