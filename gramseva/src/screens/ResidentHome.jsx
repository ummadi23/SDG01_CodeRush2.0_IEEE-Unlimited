import React, { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useComplaintStore } from '../store/complaintStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import Icon from '../components/Icon.jsx'

const QUICK_ACTIONS = [
  { 
    id: 'file', 
    icon: 'send', 
    titleKey: 'file_complaint',
    route: '/intake',
    color: 'gov-primary'
  },
  { 
    id: 'track', 
    icon: 'search', 
    titleKey: 'track_complaint',
    route: '/track',
    color: 'gov-secondary'
  },
  { 
    id: 'help', 
    icon: 'help', 
    titleKey: 'help',
    route: '/help',
    color: 'gov-gray'
  },
]

export default function ResidentHome() {
  const navigate = useNavigate()
  const { complaints, offlineQueue, fetchRealData, getDataStatus } = useComplaintStore()
  const { user } = useAuthStore()
  const { t, lang } = useI18nStore()

  const dataStatus = getDataStatus()

  // Fetch real data on mount if needed
  useEffect(() => {
    if (dataStatus.source === 'demo' && !dataStatus.lastFetched) {
      fetchRealData()
    }
  }, [])

  const myComplaints = useMemo(() => {
    // Filter by reporter if user logged in, otherwise show recent
    const filtered = user?.id 
      ? complaints.filter(c => c.reporter_id === user.id)
      : complaints

    return filtered
      .sort((a, b) => b.created_at - a.created_at)
      .slice(0, 10)
  }, [complaints, user])

  const stats = useMemo(() => ({
    total: myComplaints.length,
    pending: myComplaints.filter(c => ['submitted', 'in_progress'].includes(c.status)).length,
    resolved: myComplaints.filter(c => c.status === 'resolved').length,
  }), [myComplaints])

  return (
    <div className="min-h-screen bg-gov-gray-50">
      {/* Header */}
      <header className="gov-header">
        <div className="px-4 py-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="gov-header-title">GramSeva</h1>
              <p className="gov-header-subtitle">Citizen Portal</p>
            </div>
            <button 
              onClick={() => navigate('/help')}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
              aria-label="Help"
            >
              <Icon name="help" size={20} className="text-white" />
            </button>
          </div>

          {/* Data Source Indicator */}
          {dataStatus.source === 'real' && (
            <div className="flex items-center gap-2 text-white text-opacity-90 text-xs">
              <Icon name="check" size={14} />
              <span>Connected to live data</span>
            </div>
          )}
        </div>
      </header>

      <main className="px-4 py-6 max-w-4xl mx-auto space-y-6">
        {/* Offline Queue Alert */}
        {offlineQueue.length > 0 && (
          <div className="alert-warning">
            <Icon name="warning" size={20} className="text-orange-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-orange-900 text-sm">
                {offlineQueue.length} complaint(s) pending upload
              </p>
              <p className="text-orange-800 text-xs mt-0.5">
                Will be submitted when connection is restored
              </p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="gov-card p-4 text-center">
            <div className="text-2xl font-bold text-gov-gray-900 mb-1">{stats.total}</div>
            <div className="text-xs text-gov-gray-600 font-medium">Total Filed</div>
          </div>
          <div className="gov-card p-4 text-center">
            <div className="text-2xl font-bold text-orange-600 mb-1">{stats.pending}</div>
            <div className="text-xs text-gov-gray-600 font-medium">In Progress</div>
          </div>
          <div className="gov-card p-4 text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">{stats.resolved}</div>
            <div className="text-xs text-gov-gray-600 font-medium">Resolved</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-bold text-gov-gray-900 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-3 gap-3">
            {QUICK_ACTIONS.map(action => (
              <button
                key={action.id}
                onClick={() => navigate(action.route)}
                className="gov-card hover:shadow-gov-md transition-all group"
              >
                <div className="p-4 flex flex-col items-center gap-2 text-center">
                  <div className={`w-12 h-12 bg-${action.color}-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon name={action.icon} size={24} className={`text-${action.color}-600`} />
                  </div>
                  <span className="text-xs font-semibold text-gov-gray-700">
                    {t(action.titleKey)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Complaints */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gov-gray-900">My Complaints</h2>
            {myComplaints.length > 0 && (
              <button 
                onClick={() => navigate('/track')}
                className="btn-gov-link text-sm"
              >
                View All
                <Icon name="forward" size={14} />
              </button>
            )}
          </div>

          {myComplaints.length === 0 ? (
            <div className="gov-card p-8 text-center">
              <div className="w-16 h-16 bg-gov-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="document" size={32} className="text-gov-gray-400" />
              </div>
              <p className="text-gov-gray-600 font-medium mb-2">No complaints filed yet</p>
              <p className="text-sm text-gov-gray-500 mb-4">
                Report civic issues and track their resolution
              </p>
              <button 
                onClick={() => navigate('/intake')}
                className="btn-gov-primary"
              >
                <Icon name="add" size={20} />
                File New Complaint
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myComplaints.map(complaint => (
                <ComplaintCard key={complaint.id} complaint={complaint} onClick={() => navigate(`/status/${complaint.ticket_no}`)} />
              ))}
            </div>
          )}
        </div>

        {/* Info Banner */}
        <div className="alert-info">
          <Icon name="shield" size={20} className="text-blue-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-blue-900 text-sm">Privacy Protected</p>
            <p className="text-blue-800 text-xs mt-0.5">
              Your identity is never shared with operators. All complaints are tracked anonymously.
            </p>
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button onClick={() => navigate('/home')} className="bottom-nav-item active">
          <Icon name="home" size={24} />
          <span className="text-xs">Home</span>
        </button>
        <button onClick={() => navigate('/intake')} className="bottom-nav-item">
          <Icon name="add" size={24} />
          <span className="text-xs">File</span>
        </button>
        <button onClick={() => navigate('/track')} className="bottom-nav-item">
          <Icon name="search" size={24} />
          <span className="text-xs">Track</span>
        </button>
        <button onClick={() => navigate('/help')} className="bottom-nav-item">
          <Icon name="help" size={24} />
          <span className="text-xs">Help</span>
        </button>
      </nav>
    </div>
  )
}

// Complaint Card Component
function ComplaintCard({ complaint, onClick }) {
  const { t } = useI18nStore()

  const statusConfig = {
    submitted: { color: 'badge-info', label: 'Submitted' },
    in_progress: { color: 'badge-warning', label: 'In Progress' },
    resolved: { color: 'badge-success', label: 'Resolved' },
  }

  const priorityConfig = {
    critical: { icon: 'flag', color: 'text-red-600' },
    high: { icon: 'alert', color: 'text-orange-600' },
    medium: { icon: 'info', color: 'text-blue-600' },
    low: { icon: 'info', color: 'text-gov-gray-600' },
  }

  const config = statusConfig[complaint.status] || statusConfig.submitted
  const priorityIcon = priorityConfig[complaint.priority] || priorityConfig.medium

  const daysAgo = Math.floor((Date.now() - complaint.created_at) / 86400000)

  return (
    <button onClick={onClick} className="gov-card hover:shadow-gov-md transition-all w-full text-left">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Icon name={priorityIcon.icon} size={16} className={priorityIcon.color} />
              <span className="text-xs font-mono font-bold text-gov-primary-600">
                {complaint.ticket_no}
              </span>
            </div>
            <p className="text-sm font-semibold text-gov-gray-900 line-clamp-2">
              {complaint.description || complaint.category}
            </p>
          </div>
          <span className={`${config.color} flex-shrink-0`}>
            {config.label}
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-xs text-gov-gray-500">
          <div className="flex items-center gap-1">
            <Icon name="calendar" size={14} />
            <span>{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
          </div>
          <div className="flex items-center gap-1">
            <Icon name="location" size={14} />
            <span className="line-clamp-1">{complaint.ward || complaint.address}</span>
          </div>
        </div>
      </div>
    </button>
  )
}
