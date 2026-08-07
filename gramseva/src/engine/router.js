// Complaint router: maps category + zone → department
// Low confidence → human_review queue

const CATEGORY_DEPT_MAP = {
  roads:       'dept-roads',
  sewage:      'dept-sewage',
  water:       'dept-water',
  streetlight: 'dept-electricity',
  garbage:     'dept-health',
  health:      'dept-health',
  safety:      'dept-safety',
  other:       'dept-other',
}

// Zone overrides (some zones have different dept coverage)
const ZONE_OVERRIDES = {
  zone4: { sewage: 'dept-sewage', health: 'dept-health' },
}

export function routeComplaint(category, zone, confidence) {
  if (confidence < 0.6) {
    return {
      dept: 'dept-human-review',
      reason: `Low confidence (${Math.round(confidence * 100)}%) — requires human triage`,
      requiresHumanReview: true,
    }
  }

  const zoneOverride = ZONE_OVERRIDES[zone]?.[category]
  const dept = zoneOverride || CATEGORY_DEPT_MAP[category] || 'dept-other'

  return {
    dept,
    reason: `Auto-routed: ${category} → ${dept}`,
    requiresHumanReview: false,
  }
}
