export const COMPLAINT_STAGES = [
  'submitted',
  'triaged',
  'assigned',
  'in_progress',
  'resolved',
  'closed',
  'escalated',
  'rejected',
] as const;

export type ComplaintStage = (typeof COMPLAINT_STAGES)[number];

export const STAGE_COPY: Record<ComplaintStage, { label: string; detail: string }> = {
  submitted: { label: 'Received', detail: 'Your report has been received.' },
  triaged: { label: 'Under review', detail: 'The right civic team is being confirmed.' },
  assigned: { label: 'Assigned', detail: 'A field team has been assigned.' },
  in_progress: { label: 'Work in progress', detail: 'The responsible team is working on the issue.' },
  resolved: { label: 'Repair reported', detail: 'The team has marked the work complete. Please verify it.' },
  closed: { label: 'Confirmed closed', detail: 'The repair was confirmed by the resident.' },
  escalated: { label: 'Escalated', detail: 'This report has been escalated because it needs attention.' },
  rejected: { label: 'Needs correction', detail: 'A staff member needs more information to proceed.' },
};

export const STAFF_TRANSITIONS: Record<ComplaintStage, ComplaintStage[]> = {
  submitted: ['triaged', 'assigned', 'escalated'],
  triaged: ['assigned', 'escalated', 'rejected'],
  assigned: ['in_progress', 'escalated'],
  in_progress: ['resolved', 'escalated'],
  resolved: ['closed', 'in_progress'],
  closed: [],
  escalated: ['triaged', 'assigned', 'in_progress'],
  rejected: ['triaged'],
};

export function canTransition(from: ComplaintStage, to: ComplaintStage) {
  return STAFF_TRANSITIONS[from].includes(to);
}

export function makeAccessCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function validAccessCode(value: string) {
  return /^[A-F0-9]{12}$/.test(value.replace(/\s/g, '').toUpperCase());
}
