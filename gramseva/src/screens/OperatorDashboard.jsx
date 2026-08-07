import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useComplaintStore } from '../store/complaintStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import Icon from '../components/Icon.jsx'

const FILTER_OPTIONS = {
  status: ['all', 'submitted', 'in_progress', 'resolved'],
  priority: ['all', 'critical', 'high', 'medium', 'low'],
  department: ['all', 'dept-water', 'dept-sewage', 'dept-roads', 'dept-electricity', 'dept-health'],
}

export default function OperatorDashboard() {
  const navigate = useNavigate()
  const { complaints, updateComplaint, rerouteComplaint, reprioritizeComplaint, departments } = useComplaintStore()
  const { user } = useAuthStore()
  const { t } = useI18nStore()

  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    department: user?.dept_id || 'all',
    search: '',
  })
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [showActionModal, setShowActionModal] = useState(null) // 'status', 'reroute', 'priority'
  const [actionReason, setActionReason] = useState('')
  const [newValue, setNewValue] = useState('')

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      if (filters.status !== 'all' && c.status !== filters.status) return false
      if (filters.priority !== 'all' && c.priority !== filters.priority) return false
      if (filters.department !== 'all' && c.dept_id !== filters.department) return false
      if (filters.search && !c.ticket_no.toLowerCase().includes(filters.search.toLowerCase()) && 
          !c.description.toLowerCase().includes(filters.search.toLowerCase())) return false
      
      // Operators only see their department's complaints
      if (user?.role === 'operator' && user?.dept_id && c.dept_id !== user.dept_id) return false
      
      return true
    }).sort((a, b) => {
      // Sort by priority then created date
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      }
      return b.created_at - a.created_at
    })
  }, [complaints, filters, user])

  // Stats
  const stats = useMemo(() => ({
    total: filteredComplaints.length,
    pending: filteredComplaints.filter(c => c.status === 'submitted').length,
    inProgress: filteredComplaints.filter(c => c.status === 'in_progress').length,
    critical: filteredComplaints.filter(c => c.priority === 'critical').length,
    needsReview: filteredComplaints.filter(c => c._needsHumanReview).length,
  }), [filteredComplaints])

  const handleStatusUpdate = (status) => {
    if (!selectedComplaint || !actionReason.trim()) return
    
    updateComplaint(
      selectedComplaint.id,
      { status, updated_at: Date.now() },
      {
        actor: user?.name || 'Operator',
        action: `Status changed to ${status}`,
        reason: actionReason,
      }
    )
    
    setShowActionModal(null)
    setActionReason('')
    setSelectedComplaint(null)
  }

  const handleReroute = () => {
    if (!selectedComplaint || !newValue || !actionReason.trim()) return
    
    rerouteComplaint(selectedComplaint.id, newValue, actionReason, user?.name || 'Operator')
    
    setShowActionModal(null)
    setActionReason('')
    setNewValue('')
    setSelectedComplaint(null)
  }

  const handleReprioritize = () => {
    if (!selectedComplaint || !newValue || !actionReason.trim()) return
    
    reprioritizeComplaint(selectedComplaint.id, newValue, actionReason, user?.name || 'Operator')
    
    setShowActionModal(null)
    setActionReason('')
    setNewValue('')
    setSelectedComplaint(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="gov-header">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="gov-header-title">Operator Dashboard</h1>
              <p className="gov-header-subtitle">{user?.dept_id ? departments.find(d => d.id === user.dept_id)?.name : 'All Departments'}</p>
            </div>
            <button
              onClick={() => navigate('/role')}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
              aria-label="Switch role"
            >
              <Icon name="user" size={20} className="text-white" />
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-5 gap-2">
            <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <div className="text-xs text-white text-opacity-80">Total</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-white">{stats.pending}</div>
              <div className="text-xs text-white text-opacity-80">Pending</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-white">{stats.inProgress}</div>
              <div className="text-xs text-white text-opacity-80">In Progress</div>
            </div>
            <div className="bg-red-500 bg-opacity-90 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-white">{stats.critical}</div>
              <div className="text-xs text-white text-opacity-90">Critical</div>
            </div>
            <div className="bg-orange-500 bg-opacity-90 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-white">{stats.needsReview}</div>
              <div className="text-xs text-white text-opacity-90">Review</div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 max-w-7xl mx-auto space-y-4">
        {/* Filters */}
        <div className="gov-card p-4">
          <div className="grid md:grid-cols-4 gap-3">
            <div>
              <label className="form-label text-xs">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="form-select text-sm"
              >
                {FILTER_OPTIONS.status.map(s => (
                  <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label text-xs">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                className="form-select text-sm"
              >
                {FILTER_OPTIONS.priority.map(p => (
                  <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p}</option>
                ))}
              </select>
            </div>
            {!user?.dept_id && (
              <div>
                <label className="form-label text-xs">Department</label>
                <select
                  value={filters.department}
                  onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                  className="form-select text-sm"
                >
                  <option value="all">All Departments</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="form-label text-xs">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Ticket # or keywords"
                className="form-input text-sm"
              />
            </div>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="gov-card overflow-hidden">
          {filteredComplaints.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="document" size={32} className="text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium">No complaints found</p>
              <p className="text-sm text-gray-500 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-gov">
                <thead>
                  <tr>
                    <th className="w-32">Ticket #</th>
                    <th>Description</th>
                    <th className="w-24">Priority</th>
                    <th className="w-24">Status</th>
                    <th className="w-32">Category</th>
                    <th className="w-32">Location</th>
                    <th className="w-28">Created</th>
                    <th className="w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map(complaint => (
                    <ComplaintRow 
                      key={complaint.id} 
                      complaint={complaint} 
                      onSelect={setSelectedComplaint}
                      onAction={(action) => {
                        setSelectedComplaint(complaint)
                        setShowActionModal(action)
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Privacy Notice */}
        <div className="alert-info">
          <Icon name="shield" size={20} className="text-blue-600 flex-shrink-0" />
          <div className="text-xs text-blue-800">
            <strong>Privacy Mode Active:</strong> Resident identities are masked. Only complaint details and coarsened locations are visible.
          </div>
        </div>
      </main>

      {/* Action Modals */}
      {showActionModal && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 animate-fade-in">
            {showActionModal === 'status' && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Update Status</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Ticket: <span className="font-mono font-semibold">{selectedComplaint.ticket_no}</span>
                </p>
                
                <div className="mb-4">
                  <label className="form-label">New Status</label>
                  <select
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select status</option>
                    <option value="submitted">Submitted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Reason (Required)</label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="form-textarea"
                    rows={3}
                    placeholder="Explain the status change..."
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowActionModal(null); setActionReason(''); setNewValue('') }}
                    className="btn-gov-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(newValue)}
                    disabled={!newValue || !actionReason.trim()}
                    className="btn-gov-primary flex-1"
                  >
                    Update
                  </button>
                </div>
              </>
            )}

            {showActionModal === 'reroute' && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Reroute Complaint</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Ticket: <span className="font-mono font-semibold">{selectedComplaint.ticket_no}</span>
                </p>
                
                <div className="mb-4">
                  <label className="form-label">New Department</label>
                  <select
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select department</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Reason (Required)</label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="form-textarea"
                    rows={3}
                    placeholder="Why is this being rerouted?"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowActionModal(null); setActionReason(''); setNewValue('') }}
                    className="btn-gov-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReroute}
                    disabled={!newValue || !actionReason.trim()}
                    className="btn-gov-primary flex-1"
                  >
                    Reroute
                  </button>
                </div>
              </>
            )}

            {showActionModal === 'priority' && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Change Priority</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Ticket: <span className="font-mono font-semibold">{selectedComplaint.ticket_no}</span>
                </p>
                
                <div className="mb-4">
                  <label className="form-label">New Priority</label>
                  <select
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select priority</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Reason (Required)</label>
                  <textarea
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="form-textarea"
                    rows={3}
                    placeholder="Why is priority being changed?"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowActionModal(null); setActionReason(''); setNewValue('') }}
                    className="btn-gov-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReprioritize}
                    disabled={!newValue || !actionReason.trim()}
                    className="btn-gov-primary flex-1"
                  >
                    Update
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Complaint Row Component
function ComplaintRow({ complaint, onSelect, onAction }) {
  const navigate = useNavigate()
  
  const priorityConfig = {
    critical: { color: 'text-red-600', bg: 'bg-red-100', badge: 'badge-critical' },
    high: { color: 'text-orange-600', bg: 'bg-orange-100', badge: 'badge-warning' },
    medium: { color: 'text-blue-600', bg: 'bg-blue-100', badge: 'badge-info' },
    low: { color: 'text-gray-600', bg: 'bg-gray-100', badge: 'badge-neutral' },
  }

  const statusConfig = {
    submitted: 'badge-info',
    in_progress: 'badge-warning',
    resolved: 'badge-success',
  }

  const config = priorityConfig[complaint.priority] || priorityConfig.medium
  const daysAgo = Math.floor((Date.now() - complaint.created_at) / 86400000)

  return (
    <tr className="hover:bg-blue-50 cursor-pointer transition-colors">
      <td>
        <button
          onClick={() => navigate(`/status/${complaint.ticket_no}`)}
          className="font-mono text-blue-600 hover:underline font-semibold"
        >
          {complaint.ticket_no}
        </button>
        {complaint._needsHumanReview && (
          <div className="text-xs text-orange-600 flex items-center gap-1 mt-1">
            <Icon name="alert" size={12} />
            Review
          </div>
        )}
      </td>
      <td>
        <p className="line-clamp-2 text-sm text-gray-900">{complaint.description}</p>
        {complaint.confidence && (
          <p className="text-xs text-gray-500 mt-1">
            AI: {Math.round(complaint.confidence * 100)}%
          </p>
        )}
      </td>
      <td>
        <span className={config.badge}>
          {complaint.priority}
        </span>
      </td>
      <td>
        <span className={statusConfig[complaint.status] || statusConfig.submitted}>
          {complaint.status.replace('_', ' ')}
        </span>
      </td>
      <td>
        <span className="text-sm text-gray-700 capitalize">{complaint.category}</span>
      </td>
      <td>
        <p className="text-sm text-gray-700 line-clamp-1">{complaint.ward || complaint.address}</p>
      </td>
      <td>
        <span className="text-sm text-gray-600">{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
      </td>
      <td>
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onAction('status') }}
            className="p-1.5 hover:bg-gray-100 rounded"
            title="Update status"
          >
            <Icon name="edit" size={16} className="text-gray-600" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/status/${complaint.ticket_no}`) }}
            className="p-1.5 hover:bg-gray-100 rounded"
            title="View details"
          >
            <Icon name="view" size={16} className="text-gray-600" />
          </button>
        </div>
      </td>
    </tr>
  )
}
