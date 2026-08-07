import { describe, expect, it } from 'vitest';
import { readableSubmissionError, toPublicIssue } from './civicApi';
import { canTransition, validAccessCode } from './workflow';
import { coarsenLocation, formatSLARemaining } from './utils';

describe('complaint workflow', () => {
  it('allows only the published staff state flow', () => {
    expect(canTransition('submitted', 'triaged')).toBe(true);
    expect(canTransition('in_progress', 'resolved')).toBe(true);
    expect(canTransition('closed', 'in_progress')).toBe(false);
  });

  it('requires the private 12-character tracking code format', () => {
    expect(validAccessCode('A1B2C3D4E5F6')).toBe(true);
    expect(validAccessCode('bad-code')).toBe(false);
  });

  it('coarsens public map coordinates to ward-scale precision', () => {
    expect(coarsenLocation(17.385678, 78.486123)).toEqual({ lat: 17.39, lng: 78.49 });
  });

  it('never copies private source fields into the public issue shape', () => {
    const issue = toPublicIssue({ id: '1', category: 'roads', status: 'submitted', latitude: 17.39, longitude: 78.49, area_label: 'Ward 2', created_at: '2026-08-07T00:00:00Z', description: 'Private address and details', resident_phone: '9999999999' });
    expect(issue).not.toHaveProperty('description');
    expect(issue).not.toHaveProperty('resident_phone');
    expect(issue.areaLabel).toBe('Ward 2');
  });

  it('marks elapsed SLAs as breached', () => {
    expect(formatSLARemaining(new Date(Date.now() - 60_000)).status).toBe('breached');
  });

  it('turns missing database setup into an actionable submission error', () => {
    expect(readableSubmissionError({ message: 'Could not find the function public.create_secure_complaint' })).toContain('04_VERIFIED_DEPARTMENT_WORKFLOW.sql');
  });
});
