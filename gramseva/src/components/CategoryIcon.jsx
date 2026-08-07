import React from 'react'

export const CATEGORY_META = {
  roads:       { icon: '🛣️',  color: 'bg-gray-100 text-gray-700',   borderColor: 'border-gray-300'   },
  sewage:      { icon: '🚰',  color: 'bg-brown-100 text-yellow-900', borderColor: 'border-yellow-400' },
  water:       { icon: '💧',  color: 'bg-blue-100 text-blue-700',    borderColor: 'border-blue-300'   },
  streetlight: { icon: '💡',  color: 'bg-yellow-100 text-yellow-700',borderColor: 'border-yellow-300' },
  garbage:     { icon: '🗑️',  color: 'bg-green-100 text-green-700',  borderColor: 'border-green-300'  },
  health:      { icon: '🏥',  color: 'bg-red-100 text-red-700',      borderColor: 'border-red-300'    },
  safety:      { icon: '⚠️',  color: 'bg-orange-100 text-orange-700',borderColor: 'border-orange-300' },
  other:       { icon: '📋',  color: 'bg-purple-100 text-purple-700',borderColor: 'border-purple-300' },
}

export function CategoryIcon({ category, size = 'md', className = '' }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.other
  const sz = { sm: 'w-8 h-8 text-lg', md: 'w-12 h-12 text-2xl', lg: 'w-16 h-16 text-3xl' }[size] || 'w-12 h-12 text-2xl'
  return (
    <span className={`${sz} rounded-2xl ${meta.color} flex items-center justify-center flex-shrink-0 ${className}`}
          role="img" aria-label={category}>
      {meta.icon}
    </span>
  )
}
