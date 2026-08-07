// Escalation engine: monitors complaints for SLA breach and triggers escalation

import { getComplaintSLAStatus } from './sla.js'

export function checkAndEscalate(complaints, escalations, onEscalate) {
  const now = Date.now()
  
  for (const complaint of complaints) {
    if (complaint.status === 'resolved' || complaint.status === 'closed') continue
    if (escalations.some(e => e.complaint_id === complaint.id)) continue // Already escalated
    
    const status = getComplaintSLAStatus(complaint)
    if (status === 'breached') {
      const notifiedTo = complaint.priority === 'critical' ? 'Commissioner' : 'Dept Head'
      onEscalate(
        complaint.id,
        `Auto-escalation: ${complaint.priority} SLA breached → ${notifiedTo}`,
        notifiedTo
      )
    }
  }
}

export function startEscalationMonitor(store, intervalMs = 30000) {
  const check = () => {
    const { complaints, escalations, escalateComplaint } = store.getState()
    checkAndEscalate(complaints, escalations, (id, reason, notifiedTo) => {
      escalateComplaint(id, reason, notifiedTo)
    })
  }

  check() // Run immediately
  return setInterval(check, intervalMs)
}
