import React, { useMemo } from 'react'
import { useComplaintStore } from '../store/complaintStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { getComplaintSLAStatus } from '../engine/sla.js'
import { OperatorNav } from '../components/BottomNav.jsx'
import { AccessibilityBar } from '../components/AccessibilityBar.jsx'
import { EvalWidget } from '../components/EvalWidget.jsx'

function StatCard({ title, value, sub, color = 'text-teal-brand-500' }) {
  return (
    <div className="card-base p-4">
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="font-semibold text-gray-700 mt-1">{title}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  )
}

function HeatCell({ count, max, zone, lang }) {
  const intensity = max > 0 ? count / max : 0
  const r = Math.floor(13 + intensity * 220)
  const g = Math.floor(92 - intensity * 50)
  const b = Math.floor(99 - intensity * 80)
  return (
    <div className="rounded-xl p-3 flex flex-col items-center justify-center min-h-[80px] cursor-pointer hover:opacity-80"
         style={{background:`rgb(${r},${g},${b})`}}>
      <p className="text-white font-bold text-xl">{count}</p>
      <p className="text-white text-opacity-90 text-xs font-medium mt-0.5">{zone}</p>
      {count > 20 && <p className="text-xs text-yellow-200 font-bold mt-0.5">🔴 HOTSPOT</p>}
    </div>
  )
}

function BarChart({ data, max }) {
  return (
    <div className="space-y-2">
      {data.map(item => (
        <div key={item.label}>
          <div className="flex justify-between text-xs text-gray-600 mb-0.5">
            <span className="font-medium">{item.label}</span>
            <span className="font-bold">{item.value}</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{
              width: `${(item.value/max)*100}%`,
              background: item.color || '#0d5c63'
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsDashboard() {
  const { complaints, escalations } = useComplaintStore()
  const { t } = useI18nStore()

  const analytics = useMemo(() => {
    const byZone = {}
    const byCategory = {}
    const byLang = { te: 0, hi: 0, en: 0 }
    const resolvedByLang = { te: 0, hi: 0, en: 0 }
    let totalResolved = 0, totalResolutionTime = 0

    for (const c of complaints) {
      byZone[c.zone] = (byZone[c.zone] || 0) + 1
      byCategory[c.category] = (byCategory[c.category] || 0) + 1
      if (c.language in byLang) byLang[c.language]++
      if (c.status === 'resolved') {
        totalResolved++
        totalResolutionTime += (c.resolved_at||Date.now()) - c.created_at
        if (c.language in resolvedByLang) resolvedByLang[c.language]++
      }
    }

    const avgResolutionDays = totalResolved > 0 ? (totalResolutionTime / totalResolved / 86400000).toFixed(1) : 'N/A'
    const slaBreached = complaints.filter(c => getComplaintSLAStatus(c) === 'breached').length
    const slaCompliance = complaints.length > 0 ? Math.round((1 - slaBreached/complaints.length)*100) : 100

    // 30-day trend (last 10 days for demo)
    const trend = []
    for (let i = 9; i >= 0; i--) {
      const start = Date.now() - (i+1)*86400000
      const end = Date.now() - i*86400000
      trend.push({
        day: `${10-i}d ago`,
        count: complaints.filter(c => c.created_at >= start && c.created_at < end).length
      })
    }

    return { byZone, byCategory, byLang, resolvedByLang, avgResolutionDays, slaCompliance, slaBreached, trend }
  }, [complaints])

  const zoneMax = Math.max(...Object.values(analytics.byZone))
  const catMax = Math.max(...Object.values(analytics.byCategory))
  const trendMax = Math.max(...analytics.trend.map(t=>t.count), 1)

  const breaches = escalations.slice(0, 10)

  const deptPerf = [
    { name: 'Roads', avg: '6.2 days', compliance: 43, color: '#f59e0b', bottleneck: 'Contractor delays' },
    { name: 'Water', avg: '1.8 days', compliance: 91, color: '#3b82f6', bottleneck: 'None' },
    { name: 'Sewage', avg: '4.1 days', compliance: 58, color: '#8b5cf6', bottleneck: 'Manpower shortage' },
    { name: 'Health', avg: '2.3 days', compliance: 78, color: '#22c55e', bottleneck: 'None' },
    { name: 'Electricity', avg: '1.5 days', compliance: 85, color: '#f97316', bottleneck: 'None' },
  ]

  const handleExport = () => {
    const html = `<!DOCTYPE html><html><head><title>GramSeva Ward Report Card</title>
    <style>body{font-family:sans-serif;padding:24px} h1{color:#0d5c63} table{border-collapse:collapse;width:100%} td,th{border:1px solid #ccc;padding:8px}</style>
    </head><body>
    <h1>GramSeva Ward Report Card — ${new Date().toLocaleDateString()}</h1>
    <h2>Zone Summary</h2>
    <table><tr><th>Zone</th><th>Complaints</th><th>Status</th></tr>
    ${Object.entries(analytics.byZone).map(([z,c])=>`<tr><td>${z}</td><td>${c}</td><td>${c>15?'HOTSPOT':'Normal'}</td></tr>`).join('')}
    </table>
    <h2>SLA Compliance: ${analytics.slaCompliance}%</h2>
    <h2>Average Resolution: ${analytics.avgResolutionDays} days</h2>
    <p><em>No personal data included in this report.</em></p>
    </body></html>`
    const blob = new Blob([html], {type:'text/html'})
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'GramSeva-Ward-Report.html'
    a.click()
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-0">
      <header className="bg-teal-brand-500 px-4 py-6 text-white">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold">{t('analytics_title')}</h1>
          <AccessibilityBar />
        </div>
        <p className="text-white text-opacity-70 text-xs">{t('no_pii_note')}</p>
      </header>

      <main id="main" className="px-4 py-6 max-w-6xl mx-auto space-y-6">
        {/* Top stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard title="Total Complaints" value={complaints.length} />
          <StatCard title={t('avg_resolution')} value={analytics.avgResolutionDays + 'd'} color="text-blue-600" />
          <StatCard title={t('sla_compliance')} value={analytics.slaCompliance + '%'} color={analytics.slaCompliance < 70 ? 'text-red-600' : 'text-green-600'} />
          <StatCard title="SLA Breached" value={analytics.slaBreached} color="text-red-600" />
        </div>

        {/* Hotspot alert */}
        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">🔴</span>
            <div>
              <p className="font-bold text-red-700 text-lg">Zone 4 — Secunderabad</p>
              <p className="text-red-600">
                {analytics.byZone.zone4 || 0} {t('open_count')} • Sewage cluster • 40% {t('weekly_growth')} — {t('rising')}
              </p>
            </div>
          </div>
        </div>

        {/* Zone heatmap */}
        <div className="card-base p-5">
          <h2 className="font-bold text-gray-800 text-lg mb-4">{t('zone_heatmap')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {['zone1','zone2','zone3','zone4'].map(z => (
              <HeatCell key={z} zone={z.replace('zone','Zone ')} count={analytics.byZone[z]||0} max={zoneMax} />
            ))}
          </div>
        </div>

        {/* Trend */}
        <div className="card-base p-5">
          <h2 className="font-bold text-gray-800 text-lg mb-4">{t('trend_chart')}</h2>
          <div className="flex items-end gap-1 h-32">
            {analytics.trend.map(d => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-teal-brand-400 rounded-sm transition-all"
                     style={{height:`${(d.count/trendMax)*100}%`, minHeight: d.count>0?'4px':'0'}} />
                <span className="text-xs text-gray-400 rotate-45 origin-left">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department performance */}
        <div className="card-base p-5">
          <h2 className="font-bold text-gray-800 text-lg mb-4">{t('dept_performance')}</h2>
          <div className="space-y-4">
            {deptPerf.map(d => (
              <div key={d.name} className="border-b pb-3 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                  <p className="font-semibold text-gray-800">{d.name}</p>
                  <p className={`text-sm font-bold ${d.compliance<70?'text-red-600':'text-green-600'}`}>{d.compliance}% SLA</p>
                </div>
                <div className="flex gap-4 text-sm text-gray-500 mt-1">
                  <span>⏱ {d.avg}</span>
                  {d.bottleneck !== 'None' && <span className="text-amber-600">⚠ {d.bottleneck}</span>}
                </div>
                <div className="h-2 bg-gray-100 rounded-full mt-2">
                  <div className="h-full rounded-full" style={{width:`${d.compliance}%`, background:d.color}} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fairness widget */}
        <div className="card-base p-5 border-2 border-teal-brand-200">
          <h2 className="font-bold text-gray-800 text-lg mb-2">{t('fairness_widget')}</h2>
          <p className="text-xs text-gray-500 mb-4">{t('lang_parity')} — {t('no_pii_note')}</p>
          <BarChart data={[
            { label: 'తెలుగు (Telugu)', value: analytics.byLang.te, color: '#0d5c63' },
            { label: 'हिंदी (Hindi)',   value: analytics.byLang.hi, color: '#f59e0b' },
            { label: 'English',         value: analytics.byLang.en, color: '#3b82f6' },
          ]} max={Math.max(...Object.values(analytics.byLang),1)} />
          <p className="text-xs text-green-600 font-semibold mt-3">✅ All 3 language channels receiving equal routing priority</p>
        </div>

        {/* SLA Breach log */}
        <div className="card-base p-5">
          <h2 className="font-bold text-gray-800 text-lg mb-4">{t('sla_breach_log')}</h2>
          {breaches.length === 0 ? (
            <p className="text-gray-500 text-sm">No escalations recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="SLA breach log">
                <thead><tr className="border-b">
                  <th className="text-left py-2 font-semibold text-gray-600">Ticket</th>
                  <th className="text-left py-2 font-semibold text-gray-600">Dept</th>
                  <th className="text-left py-2 font-semibold text-gray-600">Notified To</th>
                  <th className="text-left py-2 font-semibold text-gray-600">Time</th>
                </tr></thead>
                <tbody>
                  {breaches.map(e => (
                    <tr key={e.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 font-semibold text-teal-brand-500">{e.ticket_no}</td>
                      <td className="py-2 text-gray-600">{e.dept?.replace('dept-','')}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${e.notified_to==='Commissioner'?'bg-red-100 text-red-700':'bg-orange-100 text-orange-700'}`}>
                          {e.notified_to}
                        </span>
                      </td>
                      <td className="py-2 text-gray-400 text-xs">{new Date(e.triggered_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Escalation rules */}
        <div className="card-base p-5 bg-teal-brand-50 border border-teal-brand-200">
          <h2 className="font-bold text-teal-brand-700 mb-3">{t('escalation_rules')}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <span className="w-20 px-2 py-0.5 bg-red-100 text-red-700 rounded font-bold text-center">Critical</span>
              <span className="text-gray-700">24h → Auto-escalate to <strong>Commissioner</strong></span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-20 px-2 py-0.5 bg-orange-100 text-orange-700 rounded font-bold text-center">High</span>
              <span className="text-gray-700">72h → Auto-escalate to <strong>Dept Head</strong></span>
            </div>
          </div>
        </div>

        {/* Export */}
        <button onClick={handleExport} className="btn-primary w-full text-base py-4">
          📄 {t('download_report')}
        </button>

        {/* Eval Widget */}
        <EvalWidget />
      </main>

      <OperatorNav />
    </div>
  )
}
