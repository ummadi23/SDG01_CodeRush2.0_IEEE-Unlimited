export type WorkOrderState = 'assigned' | 'accepted' | 'in_progress' | 'proof_submitted' | 'returned' | 'completed' | 'cancelled';

const transitions: Record<WorkOrderState, WorkOrderState[]> = {
  assigned: ['accepted', 'cancelled'], accepted: ['in_progress', 'cancelled'], in_progress: ['proof_submitted', 'cancelled'],
  proof_submitted: ['returned', 'completed'], returned: ['in_progress'], completed: [], cancelled: [],
};

export function canAdvanceWork(from: WorkOrderState, to: WorkOrderState) { return transitions[from].includes(to); }
export function isFutureEta(value: string | Date) { return new Date(value).getTime() > Date.now(); }
export function needsGeotaggedProof(action: string) { return action === 'proof' || action === 'complete'; }
