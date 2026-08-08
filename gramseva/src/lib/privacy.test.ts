import { describe, expect, it } from 'vitest';
import { redactForStaff, serializePublicIssue } from './privacy';

describe('privacy boundaries', () => {
  const source = { id: 'x', category: 'roads', status: 'submitted', description: 'private', resident_name: 'A', phone: '1', location_address: 'home', public_latitude: 17.1, public_longitude: 78.2, created_at: '2026-08-08T00:00:00Z' };
  it('never publishes description, address, or identity', () => { const item = serializePublicIssue(source); expect(item).not.toHaveProperty('description'); expect(item).not.toHaveProperty('location_address'); });
  it('removes resident identifiers from staff payloads', () => { expect(redactForStaff(source)).not.toHaveProperty('resident_name'); expect(redactForStaff(source)).not.toHaveProperty('phone'); });
});
