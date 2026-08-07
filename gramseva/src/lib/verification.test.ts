import { describe, expect, it } from 'vitest';
import { createDemoOtp, validateEmail, validateIndianPhone } from './verification';

describe('verification guards', () => {
  it('accepts valid emails and rejects malformed ones', () => {
    expect(validateEmail('resident@example.org')).toBe(true);
    expect(validateEmail('not-an-email')).toBe(false);
  });
  it('requires a 10 digit Indian mobile number', () => {
    expect(validateIndianPhone('9876543210')).toBe(true);
    expect(validateIndianPhone('1234')).toBe(false);
  });
  it('creates a six digit demo OTP', () => expect(createDemoOtp()).toMatch(/^\d{6}$/));
});
