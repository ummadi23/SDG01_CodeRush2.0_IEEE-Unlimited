import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apiManager } from '../api/index.js'
import { COMPLAINTS, ESCALATIONS, AUDIT_LOG, ZONES, DEPARTMENTS, USERS, SLA_RULES } from '../data/seed.js'

const SEED_KEY = 'gramseva-seeded-v4'
const DATA_SOURCE_KEY = 'gramseva-data-source'

function initStore() {
  if (typeof localStorage !== 'undefined') {
    const seeded = localStorage.getItem(SEED_KEY)
    if (!seeded) {
      localStorage.setItem(SEED_KEY, '1')
      return {
        complaints: COMPLAINTS,
        escalations: ESCALATIONS,
        auditLog: AUDIT_LOG,
        offlineQueue: [],
        dataSource: 'demo',
        isLoading: false,
      }
    }
  }
  return null
}

export const useComplaintStore = create(
  persist(
    (set, get) => ({
      complaints: COMPLAINTS,
      escalations: ESCALATIONS,
      auditLog: AUDIT_LOG,
      offlineQueue: [],
      zones: ZONES,
      departments: DEPARTMENTS,
      users: USERS,
      slaRules: SLA_RULES,
      dataSource: 'demo', // 'real', 'demo', 'cached'
      isLoading: false,
      lastFetched: null,

      // Fetch real data from API
      fetchRealData: async () => {
        set({ isLoading: true })
        try {
          const realComplaints = await apiManager.getComplaints({ limit: 50 })
          const realWards = await apiManager.getWards('Hyderabad')
          
          if (realComplaints && realComplaints.length > 0) {
            set({ 
              complaints: realComplaints,
              zones: realWards.length > 0 ? realWards : get().zones,
              dataSource: apiManager.dataSource,
              isLoading: false,
              lastFetched: Date.now(),
            })
            localStorage.setItem(DATA_SOURCE_KEY, apiManager.dataSource)
            return true
          }
          
          // Keep demo data if API fails
          set({ isLoading: false, dataSource: 'demo' })
          return false
        } catch (error) {
          console.error('Failed to fetch real data:', error)
          set({ isLoading: false, dataSource: 'demo' })
          return false
        }
      },

      // Toggle between real and demo mode
      setDataMode: (mode) => {
        apiManager.setMode(mode)
        if (mode === 'demo') {
          set({ 
            complaints: COMPLAINTS,
            zones: ZONES,
            dataSource: 'demo',
          })
        } else {
          get().fetchRealData()
        }
      },

      // Get data source status
      getDataStatus: () => ({
        source: get().dataSource,
        isLoading: get().isLoading,
        lastFetched: get().lastFetched,
        complaintCount: get().complaints.length,
      }),

      // Add complaint
      addComplaint: (complaint) => {
        const newAudit = {
          id: `al-${complaint.id}-0`,
          complaint_id: complaint.id,
          ticket_no: complaint.ticket_no,
          actor: 'Resident',
          action: 'Created',
          reason: 'New complaint submitted',
          timestamp: Date.now(),
        }
        set((s) => ({
          complaints: [complaint, ...s.complaints],
          auditLog: [newAudit, ...s.auditLog],
        }))
      },

      // Update complaint status
      updateComplaint: (id, updates, auditEntry) => set((s) => ({
        complaints: s.complaints.map(c => c.id === id ? { ...c, ...updates } : c),
        auditLog: auditEntry ? [{ id: `al-${id}-${Date.now()}`, complaint_id: id, ...auditEntry, timestamp: Date.now() }, ...s.auditLog] : s.auditLog,
      })),

      // Add to offline queue
      queueOffline: (complaint) => set((s) => ({
        offlineQueue: [...s.offlineQueue, complaint],
      })),

      // Sync offline queue
      syncOfflineQueue: () => {
        const { offlineQueue, addComplaint } = get()
        offlineQueue.forEach(c => addComplaint(c))
        set({ offlineQueue: [] })
      },

      // Escalate complaint
      escalateComplaint: (complaintId, reason, notifiedTo) => {
        const c = get().complaints.find(x => x.id === complaintId)
        if (!c) return
        const esc = {
          id: `esc-${complaintId}-${Date.now()}`,
          complaint_id: complaintId,
          ticket_no: c.ticket_no,
          level: c.priority,
          triggered_at: Date.now(),
          reason,
          notified_to: notifiedTo || (c.priority === 'critical' ? 'Commissioner' : 'Dept Head'),
          dept: c.assigned_dept,
        }
        const auditEntry = {
          id: `al-esc-${Date.now()}`,
          complaint_id: complaintId,
          ticket_no: c.ticket_no,
          actor: 'Resident',
          action: 'ESCALATED',
          reason,
          timestamp: Date.now(),
        }
        set((s) => ({
          escalations: [esc, ...s.escalations],
          auditLog: [auditEntry, ...s.auditLog],
        }))
      },

      // Delete user data
      deleteUserData: (complaintId) => set((s) => ({
        complaints: s.complaints.map(c =>
          c.id === complaintId
            ? { ...c, _deleted: true, description: '[Data deleted by user]', landmark: '', image_urls: [], phone_masked: '***' }
            : c
        ),
        auditLog: [{
          id: `al-del-${Date.now()}`,
          complaint_id: complaintId,
          ticket_no: s.complaints.find(c => c.id === complaintId)?.ticket_no,
          actor: 'Resident',
          action: 'DATA_DELETED',
          reason: 'User requested data deletion (DPDP compliance)',
          timestamp: Date.now(),
        }, ...s.auditLog],
      })),

      // Anonymize all PII
      anonymizeAll: () => set((s) => ({
        complaints: s.complaints.map(c => ({
          ...c,
          _anonymized: true,
          landmark: c.landmark ? '[Redacted]' : '',
          image_urls: [],
        })),
        users: s.users.map(u => ({
          ...u,
          name: u.name.split(' ')[0] + '* ' + u.name.split(' ').slice(1).map(() => '***').join(' '),
          phone: u.phone.replace(/\d(?=\d{4})/g, '*'),
        })),
        auditLog: [{
          id: `al-anon-${Date.now()}`,
          complaint_id: null,
          ticket_no: 'SYSTEM',
          actor: 'Admin',
          action: 'ANONYMIZE_ALL',
          reason: 'Admin triggered global anonymization',
          timestamp: Date.now(),
        }, ...s.auditLog],
      })),

      // Update SLA rules
      updateSLARules: (rules) => set({ slaRules: rules }),

      // Reroute complaint (requires reason for audit)
      rerouteComplaint: (id, newDept, reason, actor) => set((s) => ({
        complaints: s.complaints.map(c => c.id === id ? { ...c, assigned_dept: newDept } : c),
        auditLog: [{
          id: `al-rr-${Date.now()}`,
          complaint_id: id,
          ticket_no: s.complaints.find(c => c.id === id)?.ticket_no,
          actor: actor || 'Operator',
          action: 'REROUTED',
          reason,
          timestamp: Date.now(),
        }, ...s.auditLog],
      })),

      // Reprioritize complaint (requires reason for audit)
      reprioritizeComplaint: (id, newPriority, reason, actor) => set((s) => ({
        complaints: s.complaints.map(c => c.id === id ? { ...c, priority: newPriority } : c),
        auditLog: [{
          id: `al-rp-${Date.now()}`,
          complaint_id: id,
          ticket_no: s.complaints.find(c => c.id === id)?.ticket_no,
          actor: actor || 'Operator',
          action: 'REPRIORITIZED',
          reason,
          timestamp: Date.now(),
        }, ...s.auditLog],
      })),

      // Get complaint by ticket number
      getByTicket: (ticketNo) => get().complaints.find(c => c.ticket_no === ticketNo),

      // Reset to seed data (with fresh timestamps)
      resetToSeed: () => {
        localStorage.removeItem(SEED_KEY)
        set({ complaints: COMPLAINTS, escalations: ESCALATIONS, auditLog: AUDIT_LOG, offlineQueue: [] })
        // Force page reload so seed re-runs processTimestamps fresh
        window.location.reload()
      },
    }),
    {
      name: 'gramseva-complaints',
      onRehydrateStorage: () => (state) => {
        // Re-seed if empty
        if (!state?.complaints?.length) {
          const init = initStore()
          if (init) Object.assign(state, init)
        }
      }
    }
  )
)
