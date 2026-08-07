// SLA engine: deadline calculation and status assessment

const SLA_HOURS = {
  critical: 24,
  high:     72,
  medium:   168,  // 7 days
  low:      336,  // 14 days
}

export function calculateDeadline(priority, createdAt) {
  const hours = SLA_HOURS[priority] || 168
  return createdAt + hours * 3600000
}

export function getSLAStatus(deadline, resolvedAt) {
  if (resolvedAt) return 'resolved'
  const now = Date.now()
  const remaining = deadline - now
  const total = deadline - (deadline - SLA_HOURS[getSLAPriority(deadline)] * 3600000)

  if (remaining < 0) return 'breached'
  if (remaining < total * 0.2) return 'at_risk' // last 20%
  return 'ok'
}

export function getSLARemaining(deadline) {
  const remaining = deadline - Date.now()
  if (remaining <= 0) return { breached: true, hours: 0, minutes: 0, text: 'Breached' }
  const hours = Math.floor(remaining / 3600000)
  const minutes = Math.floor((remaining % 3600000) / 60000)
  return { breached: false, hours, minutes, text: `${hours}h ${minutes}m` }
}

export function getSLAPercent(createdAt, deadline) {
  const total = deadline - createdAt
  const elapsed = Date.now() - createdAt
  return Math.min(100, Math.max(0, (elapsed / total) * 100))
}

export function getSLAPriority(deadline) {
  // Reverse-compute priority from deadline (approximate)
  return 'critical'
}

export function getSLALabel(status) {
  const map = { ok: 'OK', at_risk: 'At Risk', breached: 'Breached', resolved: 'Resolved' }
  return map[status] || status
}

export function getSLAColor(status) {
  const map = { ok: 'green', at_risk: 'amber', breached: 'red', resolved: 'blue' }
  return map[status] || 'gray'
}

export function getComplaintSLAStatus(complaint) {
  if (!complaint) return 'ok'
  if (complaint.status === 'resolved' || complaint.status === 'closed') return 'resolved'
  const remaining = complaint.sla_deadline - Date.now()
  if (remaining < 0) return 'breached'
  const total = complaint.sla_deadline - complaint.created_at
  if (remaining < total * 0.25) return 'at_risk'
  return 'ok'
}
