import React from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx'
import { CategoryIcon } from './CategoryIcon.jsx'
import { SLABar } from './SLABar.jsx'
import { getSLARemaining } from '../engine/sla.js'
import { useI18nStore } from '../store/i18nStore.js'

function timeAgo(ts, lang) {
  const diff = Date.now() - ts
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  if (lang === 'te') {
    if (h < 1) return 'ఇప్పుడే'
    if (h < 24) return `${h} గంటల క్రితం`
    return `${d} రోజుల క్రితం`
  }
  if (lang === 'hi') {
    if (h < 1) return 'अभी'
    if (h < 24) return `${h} घंटे पहले`
    return `${d} दिन पहले`
  }
  if (h < 1) return 'Just now'
  if (h < 24) return `${h}h ago`
  return `${d}d ago`
}

export function TicketCard({ complaint, onClick, compact = false }) {
  const { lang, t } = useI18nStore()
  const navigate = useNavigate()
  const rem = getSLARemaining(complaint.sla_deadline)

  const handleClick = () => {
    if (onClick) onClick(complaint)
    else navigate(`/status/${complaint.ticket_no}`)
  }

  if (compact) {
    return (
      <button onClick={handleClick}
        className="w-full text-left card-hover p-3 flex items-center gap-3"
        aria-label={`Complaint ${complaint.ticket_no}: ${complaint.category}, status ${complaint.status}`}>
        <CategoryIcon category={complaint.category} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-teal-brand-500 text-sm">{complaint.ticket_no}</span>
            <StatusBadge status={complaint.status} lang={lang} />
          </div>
          <p className="text-sm text-gray-600 truncate mt-0.5">{complaint.description}</p>
        </div>
      </button>
    )
  }

  return (
    <button onClick={handleClick}
      className="w-full text-left card-hover p-4 space-y-3"
      aria-label={`Complaint ${complaint.ticket_no}: ${complaint.category}, status ${complaint.status}`}>
      <div className="flex items-start gap-3">
        <CategoryIcon category={complaint.category} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="font-bold text-teal-brand-500 text-base">{complaint.ticket_no}</span>
            <div className="flex gap-2 flex-wrap">
              <PriorityBadge priority={complaint.priority} lang={lang} />
              <StatusBadge status={complaint.status} lang={lang} />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{complaint.description}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
            <span>{timeAgo(complaint.created_at, lang)}</span>
            <span>•</span>
            <span>{complaint.zone?.replace('zone', 'Zone ')}</span>
            {complaint._isDuplicate && (
              <span className="text-orange-600 font-semibold">⚡ {t('duplicate_notice')}</span>
            )}
          </div>
        </div>
      </div>
      {complaint.status !== 'resolved' && complaint.status !== 'closed' && (
        <SLABar complaint={complaint} lang={lang} />
      )}
    </button>
  )
}
