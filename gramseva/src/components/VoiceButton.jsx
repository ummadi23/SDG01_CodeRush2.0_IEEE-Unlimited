import React, { useState, useRef } from 'react'
import { useI18nStore } from '../store/i18nStore.js'

const LANG_CODE = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' }

export function VoiceButton({ onTranscript, className = '' }) {
  const { lang, t } = useI18nStore()
  const [listening, setListening] = useState(false)
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

  const start = () => {
    if (!SpeechRecognition) {
      setError(t('voice_not_supported'))
      return
    }
    setError(null)
    const rec = new SpeechRecognition()
    rec.lang = LANG_CODE[lang] || 'en-IN'
    rec.continuous = false
    rec.interimResults = true

    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)
    rec.onerror = (e) => {
      setListening(false)
      setError(e.error === 'not-allowed' ? 'Microphone access denied' : 'Voice recognition error')
    }
    rec.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join('')
      onTranscript(transcript)
    }

    recognitionRef.current = rec
    rec.start()
  }

  const stop = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      <button
        type="button"
        onClick={listening ? stop : start}
        aria-label={listening ? t('voice_tap_stop') : t('voice_record')}
        aria-pressed={listening}
        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold min-h-[48px] transition-all shadow-sm ${
          listening
            ? 'bg-red-500 text-white animate-pulse'
            : 'bg-teal-brand-500 text-white hover:bg-teal-brand-600'
        }`}>
        <span className="text-xl" aria-hidden="true">{listening ? '🔴' : '🎤'}</span>
        <span>{listening ? t('voice_listening') : t('voice_record')}</span>
      </button>
      {listening && (
        <p className="text-sm text-gray-500 mt-1" aria-live="polite">{t('voice_tap_stop')}</p>
      )}
      {error && (
        <p className="text-sm text-red-600 mt-1" role="alert">{error}</p>
      )}
    </div>
  )
}
