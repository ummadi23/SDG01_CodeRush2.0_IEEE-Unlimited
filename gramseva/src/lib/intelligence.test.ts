import { describe, expect, it } from 'vitest';
import { classifyForPreview, normalizeCodeMixedText } from './intelligence';

describe('safe intelligence fallback', () => {
  it('understands a Hindi-English drainage complaint', () => {
    const result = classifyForPreview('naali overflow ho rahi hai and children are falling');
    expect(result.category).toBe('sewage'); expect(result.urgency).toBe('critical');
  });
  it('routes unclear reports to human review', () => {
    expect(classifyForPreview('please solve this soon').reviewStatus).toBe('needs_review');
  });
  it('normalizes code mixed text without losing scripts', () => {
    expect(normalizeCodeMixedText('  naali   overflow  \u0939\u0948 ')).toContain('\u0939\u0948');
  });
});
