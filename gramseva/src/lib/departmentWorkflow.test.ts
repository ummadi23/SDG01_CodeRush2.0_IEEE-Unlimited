import { describe, expect, it } from 'vitest';
import { canAdvanceWork, isFutureEta, needsGeotaggedProof } from './departmentWorkflow';

describe('department work workflow', () => {
  it('requires acceptance before work begins', () => {
    expect(canAdvanceWork('assigned', 'in_progress')).toBe(false);
    expect(canAdvanceWork('assigned', 'accepted')).toBe(true);
  });
  it('requires proof only at proof/completion actions', () => {
    expect(needsGeotaggedProof('proof')).toBe(true);
    expect(needsGeotaggedProof('start')).toBe(false);
  });
  it('rejects expired estimates', () => {
    expect(isFutureEta(new Date(Date.now() + 60_000))).toBe(true);
    expect(isFutureEta(new Date(Date.now() - 60_000))).toBe(false);
  });
});
