// AI Engine entry point — processes a new complaint through the full pipeline

import { classifyComplaint } from './classifier.js'
import { checkDuplicate } from './deduplicator.js'
import { routeComplaint } from './router.js'
import { calculateDeadline } from './sla.js'

// Re-export individual functions
export { classifyComplaint, checkDuplicate, routeComplaint, calculateDeadline }

let ticketCounter = 1050

export function processNewComplaint(formData, existingComplaints) {
  const { description, category: manualCategory, location, lang } = formData

  // Step 1: Classify
  const classification = classifyComplaint(description)
  const category = manualCategory || classification.category
  const { priority, confidence, language_detected } = classification

  // Step 2: Check for duplicates
  const dupCheck = checkDuplicate(
    { description, category, lat: location?.lat, lng: location?.lng },
    existingComplaints
  )

  // Step 3: Route
  const routing = routeComplaint(category, location?.zone || 'zone1', confidence)

  // Step 4: Calculate SLA deadline
  const createdAt = Date.now()
  const slaDeadline = calculateDeadline(priority, createdAt)

  // Step 5: Generate ticket number
  const ticketNo = `GS-${ticketCounter++}`

  const complaint = {
    id: `c-${Date.now()}`,
    ticket_no: ticketNo,
    category,
    sub_category: formData.sub_category || '',
    description,
    language: lang || language_detected,
    zone: location?.zone || 'zone1',
    ward: location?.ward || 'Ward-01',
    lat: location?.lat || null,
    lng: location?.lng || null,
    landmark: location?.landmark || '',
    image_urls: formData.images || [],
    status: 'open',
    priority,
    assigned_dept: routing.dept,
    assigned_to: null,
    created_at: createdAt,
    updated_at: createdAt,
    resolved_at: null,
    sla_deadline: slaDeadline,
    confidence,
    duplicate_of: dupCheck.isDuplicate ? dupCheck.matchedTicket?.id : null,
    similarity_score: dupCheck.similarity_score,
    audit_trail: [
      {
        actor: 'System',
        action: 'Created',
        reason: 'New complaint submitted',
        timestamp: createdAt,
      },
      {
        actor: 'AI Engine',
        action: 'Classified',
        reason: `Category: ${category}, Confidence: ${Math.round(confidence * 100)}%, Language: ${language_detected}`,
        timestamp: createdAt,
      },
      {
        actor: 'AI Engine',
        action: 'Routed',
        reason: routing.reason,
        timestamp: createdAt,
      },
      ...(dupCheck.isDuplicate ? [{
        actor: 'AI Engine',
        action: 'DuplicateDetected',
        reason: `Geo+text similarity ${Math.round(dupCheck.similarity_score * 100)}% with ${dupCheck.matchedTicket?.ticket_no}`,
        timestamp: createdAt,
      }] : []),
      ...(routing.requiresHumanReview ? [{
        actor: 'System',
        action: 'RouteToHumanReview',
        reason: routing.reason,
        timestamp: createdAt,
      }] : []),
    ],
    reporter_id: formData.reporter_id || null,
  }

  return {
    complaint,
    classification,
    dupCheck,
    routing,
    ticketNo,
  }
}
