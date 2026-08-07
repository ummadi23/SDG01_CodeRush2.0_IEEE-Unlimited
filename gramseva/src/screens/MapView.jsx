import React, { useState, useMemo } from 'react'
import { useComplaintStore } from '../store/complaintStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { getComplaintSLAStatus } from '../engine/sla.js'
import { OperatorNav } from '../components/BottomNav.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'

const ZONE_POSITIONS = {
  zone1: { x: 15, y: 15, w: 42, h: 42, label: 'Zone 1\nMadhapur' },
  zone2: { x: 55, y: 15, w: 42, h: 42, label: 'Zone 2\nBanjara Hills' },
  zone3: { x: 15, y: 55, w: 42, h: 42, label: 'Zone 3\nKukatpally' },
  zone4: { x: 55, y: 55, w: 42, h: 42, label: 'Zone 4\nSecunderabad' },
}

const ZONE_COLORS = {
  zone1: '#e0f2fe',
  zone2: '#f0fdf4',
  zone3: '#fef3c7',
  zone4: '#fee2e2',
}

const PIN_COLOR = {
  open: '#ef4444',
  assigned: '#8b5cf6',
  in_progress: '#f59e0b',
  resolved: '#22c55e',
}

function getComplaintColor(c) {
  const sla = getComplaintSLAStatus(c)
  if (sla === 'breached') return '#dc2626'
  if (sla === 'at_risk') return '#d97706'
  return PIN_COLOR[c.status] || '#6b7280'
}

function normalizePin(lat, lng) {
  const minLat = 17.41, maxLat = 17.51, minLng = 78.37, maxLng = 78.53
  return {
    x: ((lng - minLng) / (maxLng - minLng)) * 97 + 1.5,
    y: ((maxLat - lat) / (maxLat - minLat)) * 97 + 1.5,
  }
}

export default function MapView() {
  const { complaints, zones } = useComplaintStore()
  const { t } = useI18nStore()
  const [selectedPin, setSelectedPin] = useState(null)
  const [showLegend, setShowLegend] = useState(true)
  const [filter, setFilter] = useState('all')

  const activeComplaints = useMemo(() =>
    complaints.filter(c => c.lat && c.lng && (filter === 'all' || getComplaintSLAStatus(c) === filter || c.status === filter)),
    [complaints, filter]
  )

  const zoneCounts = useMemo(() => {
    const counts = {}
    for (const c of complaints) {
      counts[c.zone] = (counts[c.zone] || 0) + 1
    }
    return counts
  }, [complaints])

  // Group pins by proximity for clustering
  const clustered = useMemo(() => {
    const cells = {}
    for (const c of activeComplaints) {
      const pos = normalizePin(c.lat, c.lng)
      const cell = `${Math.floor(pos.x/8)}_${Math.floor(pos.y/8)}`
      if (!cells[cell]) cells[cell] = []
      cells[cell].push({ ...c, _pos: pos })
    }
    return cells
  }, [activeComplaints])

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-0 flex flex-col">
      <header className="bg-teal-brand-500 px-4 py-6 text-white flex-shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('map_title')}</h1>
          <button onClick={() => setShowLegend(!showLegend)}
            className="px-3 py-1.5 bg-white bg-opacity-20 rounded-lg text-sm min-h-[36px]">
            {t('map_legend')}
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row flex-1">
        {/* Map SVG */}
        <div className="flex-1 relative bg-white border-b md:border-b-0 md:border-r border-gray-200">
          <div className="absolute top-3 left-3 right-3 z-10 flex gap-2 flex-wrap">
            {['all','open','at_risk','breached','resolved'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold min-h-[36px] transition-colors ${
                  filter===f ? 'bg-teal-brand-500 text-white' : 'bg-white text-gray-600 shadow-sm'
                }`}>
                {f==='all'?t('all'):f.replace('_',' ')}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 100 100" className="w-full h-64 md:h-full" style={{minHeight:'280px'}} aria-label="Ward map with complaint pins">
            {/* Zone backgrounds */}
            {Object.entries(ZONE_POSITIONS).map(([zone, pos]) => (
              <g key={zone}>
                <rect x={pos.x} y={pos.y} width={pos.w} height={pos.h} fill={ZONE_COLORS[zone]} stroke="#e5e7eb" strokeWidth="0.5" rx="2" />
                <text x={pos.x+pos.w/2} y={pos.y+pos.h/2} textAnchor="middle" dominantBaseline="middle"
                  fontSize="3" fill="#374151" fontWeight="600" opacity="0.6">
                  {zone.replace('zone','Zone ')}
                </text>
                <text x={pos.x+pos.w/2} y={pos.y+pos.h/2+4} textAnchor="middle" dominantBaseline="middle"
                  fontSize="2.5" fill="#6b7280">
                  {zoneCounts[zone]||0} {t('complaints_in_zone')}
                </text>
              </g>
            ))}

            {/* Complaint pins and clusters */}
            {Object.entries(clustered).map(([cell, items]) => {
              const pos = items[0]._pos
              if (items.length === 1) {
                const c = items[0]
                return (
                  <g key={c.id} onClick={() => setSelectedPin(c)}
                     style={{cursor:'pointer'}} role="button" aria-label={`${c.ticket_no}: ${c.category}`}>
                    <circle cx={pos.x} cy={pos.y} r="1.8" fill={getComplaintColor(c)} stroke="white" strokeWidth="0.5" />
                  </g>
                )
              } else {
                return (
                  <g key={cell} onClick={() => setSelectedPin(items)}
                     style={{cursor:'pointer'}}>
                    <circle cx={pos.x} cy={pos.y} r="3" fill="#0d5c63" stroke="white" strokeWidth="0.5" opacity="0.9" />
                    <text x={pos.x} y={pos.y+0.8} textAnchor="middle" dominantBaseline="middle" fontSize="2.5" fill="white" fontWeight="bold">
                      {items.length}
                    </text>
                  </g>
                )
              }
            })}
          </svg>

          {/* Legend */}
          {showLegend && (
            <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow-lg p-3 text-xs space-y-1.5">
              {[
                { color: '#ef4444', label: t('map_open') },
                { color: '#d97706', label: t('map_at_risk') },
                { color: '#22c55e', label: t('map_resolved') },
                { color: '#0d5c63', label: 'Cluster' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{background:l.color}} aria-hidden="true" />
                  <span>{l.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Zone panel */}
        <div className="w-full md:w-64 p-4">
          <h2 className="font-bold text-gray-800 mb-3">Zone Summary</h2>
          <div className="space-y-2">
            {Object.entries(ZONE_POSITIONS).map(([zoneId, pos]) => {
              const count = complaints.filter(c=>c.zone===zoneId).length
              const atRisk = complaints.filter(c=>c.zone===zoneId && (getComplaintSLAStatus(c)==='at_risk'||getComplaintSLAStatus(c)==='breached')).length
              return (
                <div key={zoneId} className="card-base p-3" style={{borderLeft:`4px solid ${ZONE_COLORS[zoneId]}`}}>
                  <p className="font-semibold text-gray-800 text-sm">{zoneId.replace('zone','Zone ')}</p>
                  <div className="flex gap-3 text-xs mt-1">
                    <span className="text-gray-600">{count} total</span>
                    {atRisk > 0 && <span className="text-red-600 font-semibold">{atRisk} at risk</span>}
                    {zoneId === 'zone4' && <span className="text-red-500 font-bold">🔴 HOTSPOT</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Popup */}
      {selectedPin && (
        <div className="fixed inset-x-4 bottom-24 md:bottom-8 bg-white rounded-2xl shadow-2xl p-4 z-40 max-h-64 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-teal-brand-500">
              {Array.isArray(selectedPin) ? `${selectedPin.length} complaints` : selectedPin.ticket_no}
            </h3>
            <button onClick={()=>setSelectedPin(null)} className="text-gray-400 hover:text-gray-600 min-h-[36px] min-w-[36px]">✕</button>
          </div>
          {Array.isArray(selectedPin) ? (
            <div className="space-y-2">
              {selectedPin.slice(0,5).map(c => (
                <div key={c.id} className="flex items-center gap-2 text-sm border-b pb-2">
                  <span className="font-semibold text-teal-brand-500">{c.ticket_no}</span>
                  <StatusBadge status={c.status} />
                  <span className="text-gray-600 truncate">{c.description.slice(0,40)}...</span>
                </div>
              ))}
              {selectedPin.length > 5 && <p className="text-xs text-gray-500">+{selectedPin.length-5} more</p>}
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-700 mb-2">{selectedPin.description}</p>
              <div className="flex gap-2 flex-wrap">
                <StatusBadge status={selectedPin.status} />
                <span className="text-xs text-gray-500">{selectedPin.zone?.replace('zone','Zone ')}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <OperatorNav />
    </div>
  )
}
