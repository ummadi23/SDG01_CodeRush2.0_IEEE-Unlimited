import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18nStore } from '../store/i18nStore.js'
import { useAuthStore } from '../store/authStore.js'
import Icon from '../components/Icon.jsx'

const ROLES = [
  {
    id: 'resident',
    icon: 'home',
    title: 'Resident / Citizen',
    titleTE: 'నివాసి / పౌరుడు',
    titleHI: 'निवासी / नागरिक',
    description: 'File complaints, track status, and receive updates',
    descriptionTE: 'ఫిర్యాదులు నమోదు చేయండి, స్థితిని ట్రాక్ చేయండి',
    descriptionHI: 'शिकायत दर्ज करें, स्थिति ट्रैक करें',
    route: '/home',
    color: 'gov-primary',
  },
  {
    id: 'operator',
    icon: 'users',
    title: 'Department Operator',
    titleTE: 'విభాగం ఆపరేటర్',
    titleHI: 'विभाग संचालक',
    description: 'Process complaints, update status, and manage workflows',
    descriptionTE: 'ఫిర్యాదులను ప్రాసెస్ చేయండి, స్థితిని నవీకరించండి',
    descriptionHI: 'शिकायतों को प्रोसेस करें, स्थिति अपडेट करें',
    route: '/operator',
    color: 'gov-secondary',
    requiresAuth: true,
  },
  {
    id: 'manager',
    icon: 'chart',
    title: 'Manager / Supervisor',
    titleTE: 'మేనేజర్ / పర్యవేక్షకుడు',
    titleHI: 'प्रबंधक / पर्यवेक्षक',
    description: 'View analytics, monitor performance, and review trends',
    descriptionTE: 'విశ్లేషణలు చూడండి, పనితీరును పర్యవేక్షించండి',
    descriptionHI: 'विश्लेषण देखें, प्रदर्शन की निगरानी करें',
    route: '/analytics',
    color: 'gov-primary',
    requiresAuth: true,
  },
  {
    id: 'admin',
    icon: 'settings',
    title: 'System Administrator',
    titleTE: 'సిస్టమ్ నిర్వాహకుడు',
    titleHI: 'सिस्टम व्यवस्थापक',
    description: 'Configure system, manage users, and access audit logs',
    descriptionTE: 'సిస్టమ్‌ను కాన్ఫిగర్ చేయండి, యూజర్‌లను నిర్వహించండి',
    descriptionHI: 'सिस्टम कॉन्फ़िगर करें, उपयोगकर्ताओं का प्रबंधन करें',
    route: '/admin',
    color: 'gov-gray',
    requiresAuth: true,
  },
]

export default function RoleSelect() {
  const navigate = useNavigate()
  const { t, lang } = useI18nStore()
  const { login } = useAuthStore()

  const handleRoleSelect = (role) => {
    if (role.requiresAuth) {
      // In production, this would show login modal
      // For demo, auto-login with role
      login({
        id: `user-${role.id}-demo`,
        name: `Demo ${role.title}`,
        role: role.id,
        dept_id: role.id === 'operator' ? 'dept-roads' : null,
      })
    } else {
      login({
        id: 'user-resident',
        name: 'Resident',
        role: 'resident',
        dept_id: null,
      })
    }
    navigate(role.route)
  }

  const getLocalizedTitle = (role) => {
    if (lang === 'te') return role.titleTE
    if (lang === 'hi') return role.titleHI
    return role.title
  }

  const getLocalizedDescription = (role) => {
    if (lang === 'te') return role.descriptionTE
    if (lang === 'hi') return role.descriptionHI
    return role.description
  }

  return (
    <div className="min-h-screen bg-gov-gray-50">
      {/* Header */}
      <header className="gov-header py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Icon name="shield" size={24} className="text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="gov-header-title">GramSeva Portal</h1>
              <p className="gov-header-subtitle">Select Your Role</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-4">
          {ROLES.map((role) => (
            <button
              key={role.id}
              onClick={() => handleRoleSelect(role)}
              className="gov-card hover:shadow-gov-lg transition-all duration-200 text-left group hover:border-gov-primary-300 border-2 border-transparent"
            >
              <div className="gov-card-body p-6">
                {/* Icon */}
                <div className={`w-14 h-14 bg-${role.color}-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon 
                    name={role.icon} 
                    size={28} 
                    className={`text-${role.color}-600`}
                    aria-hidden="true"
                  />
                </div>

                {/* Title */}
                <h2 className="text-xl font-bold text-gov-gray-900 mb-2">
                  {getLocalizedTitle(role)}
                </h2>

                {/* Description */}
                <p className="text-sm text-gov-gray-600 mb-4 line-clamp-2">
                  {getLocalizedDescription(role)}
                </p>

                {/* Auth Badge */}
                {role.requiresAuth && (
                  <div className="flex items-center gap-2 text-xs text-gov-gray-500">
                    <Icon name="lock" size={14} aria-hidden="true" />
                    <span>Authentication Required</span>
                  </div>
                )}

                {/* Arrow */}
                <div className="mt-4 flex justify-end">
                  <div className="w-8 h-8 bg-gov-gray-100 rounded-lg flex items-center justify-center group-hover:bg-gov-primary-100 transition-colors">
                    <Icon name="forward" size={16} className="text-gov-gray-600 group-hover:text-gov-primary-600" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Info Note */}
        <div className="alert-info mt-8">
          <Icon name="info" size={20} className="text-blue-600 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold text-blue-900 text-sm">
              Demo Mode Active
            </p>
            <p className="text-blue-800 text-xs mt-0.5">
              Authentication is bypassed for demonstration purposes. In production, operators and administrators would log in with government credentials.
            </p>
          </div>
        </div>

        {/* Language Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/language')}
            className="btn-gov-link text-sm"
          >
            <Icon name="language" size={16} aria-hidden="true" />
            Change Language
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 pb-8 text-center text-xs text-gov-gray-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Icon name="shield" size={14} aria-hidden="true" />
          <span>Government of India | Ministry of Urban Affairs</span>
        </div>
        <p>Privacy Policy | Terms of Service | Accessibility Statement</p>
      </footer>
    </div>
  )
}
