import React, { useState, useEffect } from 'react'
import { getSLARemaining, getSLAPercent } from '../engine/sla.js'

export function SLABar({ complaint, lang = 'en', showLabel = true }) {
  const [remaining, setRemaining] = useState(() => getSLARemaining(complaint.sla_deadline))
  const [percent, setPercent] = useState(() => getSLAPercent(complaint.created_at, complaint.sla_deadline))

  useEffect(() => {
    if (complaint.status === 'resolved' || complaint.status === 'closed') return
    const id = setInterval(() => {
      setRemaining(getSLARemaining(complaint.sla_deadline))
      setPercent(getSLAPercent(complaint.created_at, complaint.sla_deadline))
    }, 60000)
    return () => clearInterval(id)
  }, [complaint])

  const isResolved = complaint.status === 'resolved' || complaint.status === 'closed'
  const color = isResolved ? 'bg-green-500' : remaining.breached ? 'bg-red-500' : percent > 75 ? 'bg-amber-500' : 'bg-green-500'
  const trackColor = isResolved ? 'bg-green-100' : remaining.breached ? 'bg-red-100' : percent > 75 ? 'bg-amber-100' : 'bg-green-100'

  const slaLabel = {
    en: { remaining: 'Remaining', breached: 'SLA Breached', resolved: 'Resolved within SLA' },
    te: { remaining: 'మిగిలి', breached: 'SLA ఉల్లంఘించబడింది', resolved: 'SLA లో పరిష్కరించబడింది' },
    hi: { remaining: 'शेष', breached: 'SLA उल्लंघन', resolved: 'SLA के भीतर हल' },
  }[lang] || { remaining: 'Remaining', breached: 'SLA Breached', resolved: 'Resolved' }

  const ariaLabel = isResolved ? slaLabel.resolved : remaining.breached
    ? slaLabel.breached
    : `SLA ${slaLabel.remaining}: ${remaining.text}`

  return (
    <div className="space-y-1.5" role="meter" aria-label={ariaLabel} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      {showLabel && (
        <div className="flex justify-between items-center text-sm">
          <span className="font-semibold text-gray-700">SLA</span>
          <span className={`font-bold ${remaining.breached ? 'text-red-600' : percent > 75 ? 'text-amber-600' : 'text-green-600'}`}>
            {isResolved ? slaLabel.resolved : remaining.breached ? slaLabel.breached : `${remaining.text} ${slaLabel.remaining}`}
          </span>
        </div>
      )}
      <div className={`h-3 rounded-full ${trackColor} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
    </div>
  )
}
