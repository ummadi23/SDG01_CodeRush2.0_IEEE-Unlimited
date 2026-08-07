// Deduplication engine: Jaccard token similarity + geo-distance
// Returns: { isDuplicate, matchedTicket, similarity_score }

function tokenize(text) {
  return new Set(
    text.toLowerCase()
      .replace(/[^\w\u0C00-\u0C7F\u0900-\u097F\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2)
  )
}

function jaccardSimilarity(a, b) {
  const setA = tokenize(a)
  const setB = tokenize(b)
  if (setA.size === 0 || setB.size === 0) return 0
  const intersection = [...setA].filter(t => setB.has(t)).length
  const union = new Set([...setA, ...setB]).size
  return intersection / union
}

function geoDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000 // meters
  const φ1 = lat1 * Math.PI / 180
  const φ2 = lat2 * Math.PI / 180
  const Δφ = (lat2 - lat1) * Math.PI / 180
  const Δλ = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const GEO_THRESHOLD = 200 // meters
const TEXT_THRESHOLD = 0.3

export function checkDuplicate(newComplaint, existingComplaints) {
  const candidates = existingComplaints.filter(c => {
    if (c.status === 'resolved' || c.status === 'closed') return false
    if (c.category !== newComplaint.category) return false
    if (!c.lat || !c.lng || !newComplaint.lat || !newComplaint.lng) return false
    const dist = geoDistance(newComplaint.lat, newComplaint.lng, c.lat, c.lng)
    return dist <= GEO_THRESHOLD * 5 // Pre-filter by wider geo radius
  })

  let best = null
  let bestScore = 0

  for (const c of candidates) {
    const textSim = jaccardSimilarity(newComplaint.description || '', c.description || '')
    const geoDist = geoDistance(newComplaint.lat, newComplaint.lng, c.lat, c.lng)
    const geoScore = Math.max(0, 1 - geoDist / GEO_THRESHOLD)
    const combined = textSim * 0.6 + geoScore * 0.4

    if (combined > bestScore) {
      bestScore = combined
      best = c
    }
  }

  if (best && bestScore > 0.5) {
    return {
      isDuplicate: true,
      matchedTicket: best,
      similarity_score: Math.round(bestScore * 100) / 100,
    }
  }

  return { isDuplicate: false, matchedTicket: null, similarity_score: 0 }
}
