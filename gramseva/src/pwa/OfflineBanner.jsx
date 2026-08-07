import React, { useState, useEffect } from 'react'
import { useComplaintStore } from '../store/complaintStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { setupOfflineSync } from './offlineQueue.js'

export function OfflineBanner() {
  const { offlineQueue, syncOfflineQueue } = useComplaintStore()
  const { t } = useI18nStore()
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [syncing, setSyncing] = useState(false)
  const [justSynced, setJustSynced] = useState(false)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      if (offlineQueue.length > 0) {
        setSyncing(true)
        setTimeout(() => {
          syncOfflineQueue()
          setSyncing(false)
          setJustSynced(true)
          setTimeout(() => setJustSynced(false), 4000)
        }, 1500)
      }
    }
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [offlineQueue.length, syncOfflineQueue])

  if (!isOnline) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white text-center py-2 px-4 text-sm font-semibold"
           role="status" aria-live="polite">
        📵 Offline — complaints will be saved and submitted when connected
      </div>
    )
  }

  if (syncing) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-teal-brand-500 text-white text-center py-2 px-4 text-sm font-semibold"
           role="status" aria-live="polite">
        🔄 {t('offline_sync')}
      </div>
    )
  }

  if (justSynced) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-green-600 text-white text-center py-2 px-4 text-sm font-semibold"
           role="status" aria-live="polite">
        ✅ {t('offline_synced')}
      </div>
    )
  }

  return null
}
