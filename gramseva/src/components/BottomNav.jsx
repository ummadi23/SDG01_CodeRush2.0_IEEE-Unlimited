import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useI18nStore } from '../store/i18nStore.js'

const navItems = [
  { to: '/home',   icon: '🏠', key: 'nav_home'   },
  { to: '/report', icon: '📝', key: 'nav_report'  },
  { to: '/status', icon: '🔍', key: 'nav_status'  },
  { to: '/help',   icon: '❓', key: 'nav_help'    },
]

export function BottomNav() {
  const { t } = useI18nStore()
  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 max-w-lg mx-auto md:hidden"
         aria-label="Main navigation">
      <div className="flex">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 min-h-[56px] text-xs font-medium transition-colors ${
                isActive ? 'text-teal-brand-500' : 'text-gray-500 hover:text-teal-brand-400'
              }`
            }
            aria-label={t(item.key)}>
            {({ isActive }) => (
              <>
                <span className={`text-xl mb-0.5 ${isActive ? 'scale-110' : ''} transition-transform`}
                      aria-hidden="true">{item.icon}</span>
                <span>{t(item.key)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export function OperatorNav() {
  const { t } = useI18nStore()
  const items = [
    { to: '/operator', icon: '📋', key: 'queue' },
    { to: '/map',      icon: '🗺️', key: 'nav_map' },
    { to: '/analytics',icon: '📊', key: 'nav_analytics' },
    { to: '/admin',    icon: '⚙️', key: 'nav_settings' },
  ]
  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 md:hidden"
         aria-label="Operator navigation">
      <div className="flex">
        {items.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 min-h-[56px] text-xs font-medium transition-colors ${
                isActive ? 'text-teal-brand-500' : 'text-gray-500 hover:text-teal-brand-400'
              }`
            }
            aria-label={t(item.key)}>
            {({ isActive }) => (
              <>
                <span className={`text-xl mb-0.5 ${isActive ? 'scale-110' : ''}`} aria-hidden="true">{item.icon}</span>
                <span>{t(item.key)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
