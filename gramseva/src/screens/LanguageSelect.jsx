import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18nStore } from '../store/i18nStore.js'
import Icon from '../components/Icon.jsx'

const LANGUAGES = [
  { 
    code: 'te', 
    name: 'తెలుగు', 
    nativeName: 'Telugu',
    region: 'Telangana, Andhra Pradesh'
  },
  { 
    code: 'hi', 
    name: 'हिन्दी', 
    nativeName: 'Hindi',
    region: 'National Language'
  },
  { 
    code: 'en', 
    name: 'English', 
    nativeName: 'English',
    region: 'Official Language'
  },
]

export default function LanguageSelect() {
  const navigate = useNavigate()
  const { setLang } = useI18nStore()

  const handleSelect = (code) => {
    setLang(code)
    navigate('/role')
  }

  return (
    <div className="min-h-screen bg-gov-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gov-primary-100 rounded-full flex items-center justify-center">
            <Icon name="language" size={32} className="text-gov-primary-600" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-gov-gray-900 mb-2">
            Select Language
          </h1>
          <p className="text-gov-gray-600">
            भाषा चुनें | భాషను ఎంచుకోండి
          </p>
        </div>

        {/* Language Options */}
        <div className="space-y-3">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className="w-full gov-card hover:shadow-gov-md transition-all duration-200 hover:border-gov-primary-300 border-2 border-transparent"
            >
              <div className="p-6 flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gov-primary-50 rounded-lg flex items-center justify-center">
                  <Icon name="language" size={24} className="text-gov-primary-600" aria-hidden="true" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-xl font-bold text-gov-gray-900 mb-0.5">
                    {lang.name}
                  </p>
                  <p className="text-sm text-gov-gray-600">
                    {lang.nativeName}
                  </p>
                  <p className="text-xs text-gov-gray-500 mt-1">
                    {lang.region}
                  </p>
                </div>
                <Icon name="forward" size={20} className="text-gov-gray-400" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gov-gray-500">
            You can change language anytime from settings
          </p>
          <p className="text-xs text-gov-gray-400 mt-2">
            <Icon name="accessibility" size={14} className="inline mr-1" aria-hidden="true" />
            Accessible to all citizens
          </p>
        </div>

        {/* Government Badge */}
        <div className="mt-12 flex items-center justify-center gap-2 text-gov-gray-400 text-xs">
          <Icon name="shield" size={16} aria-hidden="true" />
          <span>Secure Government Platform</span>
        </div>
      </div>
    </div>
  )
}
