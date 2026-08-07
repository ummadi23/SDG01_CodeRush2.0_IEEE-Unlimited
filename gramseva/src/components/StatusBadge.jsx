import React from 'react'

const STATUS_CONFIG = {
  open:        { label: 'Open',        labelTE: 'ఓపెన్',         labelHI: 'खुली',       cls: 'bg-blue-100 text-blue-800',   dot: 'bg-blue-500'   },
  assigned:    { label: 'Assigned',    labelTE: 'కేటాయించబడింది', labelHI: 'सौंपी गई',   cls: 'bg-purple-100 text-purple-800', dot: 'bg-purple-500' },
  in_progress: { label: 'In Progress', labelTE: 'ప్రగతిలో',       labelHI: 'प्रगति में', cls: 'bg-amber-100 text-amber-800',  dot: 'bg-amber-500'  },
  resolved:    { label: 'Resolved',    labelTE: 'పరిష్కరించబడింది', labelHI: 'हल हो गई', cls: 'bg-green-100 text-green-800',  dot: 'bg-green-500'  },
  closed:      { label: 'Closed',      labelTE: 'మూసివేయబడింది', labelHI: 'बंद',       cls: 'bg-gray-100 text-gray-700',   dot: 'bg-gray-400'   },
}

const PRIORITY_CONFIG = {
  critical: { label: 'Critical', labelTE: 'క్రిటికల్', labelHI: 'गंभीर', cls: 'bg-red-100 text-red-800' },
  high:     { label: 'High',     labelTE: 'అధిక',      labelHI: 'उच्च',  cls: 'bg-orange-100 text-orange-800' },
  medium:   { label: 'Medium',   labelTE: 'మధ్యమ',     labelHI: 'मध्यम', cls: 'bg-yellow-100 text-yellow-800' },
  low:      { label: 'Low',      labelTE: 'తక్కువ',    labelHI: 'कम',    cls: 'bg-blue-50 text-blue-700' },
}

export function StatusBadge({ status, lang = 'en', size = 'sm' }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.open
  const label = lang === 'te' ? cfg.labelTE : lang === 'hi' ? cfg.labelHI : cfg.label
  const sz = size === 'lg' ? 'px-4 py-1.5 text-base' : 'px-3 py-1 text-xs'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${cfg.cls} ${sz}`}
          aria-label={`Status: ${cfg.label}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot} flex-shrink-0`} aria-hidden="true" />
      {label}
    </span>
  )
}

export function PriorityBadge({ priority, lang = 'en', size = 'sm' }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium
  const label = lang === 'te' ? cfg.labelTE : lang === 'hi' ? cfg.labelHI : cfg.label
  const sz = size === 'lg' ? 'px-4 py-1.5 text-base' : 'px-3 py-1 text-xs'
  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${cfg.cls} ${sz}`}
          aria-label={`Priority: ${cfg.label}`}>
      {label}
    </span>
  )
}
