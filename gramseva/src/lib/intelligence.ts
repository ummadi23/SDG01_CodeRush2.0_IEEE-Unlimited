import { classifyComplaint } from '@/engine/classifier';

export type ReviewStatus = 'auto_routed' | 'needs_review' | 'human_overridden';
export type IntelligenceResult = {
  category: string; department: string; urgency: 'low' | 'medium' | 'high' | 'critical';
  confidence: number; language: string; rationale: string; clarificationQuestion?: string; reviewStatus: ReviewStatus;
};

const departmentByCategory: Record<string, string> = {
  roads: 'Roads & Infrastructure', sewage: 'Sewage & Drainage', water: 'Water Supply',
  streetlight: 'Electricity', garbage: 'Health & Sanitation', health: 'Health & Sanitation', safety: 'Safety', other: 'Human Review Queue',
};

/** Safe browser fallback. Providers may improve this result but may never silently reject a report. */
export function classifyForPreview(text: string): IntelligenceResult {
  const result = classifyComplaint(text) as { category: string; priority: IntelligenceResult['urgency']; confidence: number; language_detected: string };
  const confidence = Math.round(result.confidence * 100);
  const needsReview = confidence < 55 || result.category === 'other';
  const urgentWords = /fire|wire|electric|accident|danger|hazard|flood|overflow|gas|आग|खतरा|बिजली|प्रमाद|ప్రమాదం|వైర్/i.test(text);
  const urgency = urgentWords ? 'critical' : result.priority;
  return {
    category: result.category, department: departmentByCategory[result.category] || 'Human Review Queue', urgency,
    confidence, language: result.language_detected,
    rationale: urgentWords ? 'Safety terms detected; human review is required.' : needsReview ? 'The wording is unclear, so a human should confirm routing.' : 'Matched multilingual civic issue indicators.',
    clarificationQuestion: needsReview ? 'Please add the nearest landmark or describe the issue in one more sentence.' : undefined,
    reviewStatus: needsReview ? 'needs_review' : 'auto_routed',
  };
}

export function isProviderEnabled(name: 'groq' | 'bhashini' | 'gemini' | 'whatsapp' | 'sms') {
  return Boolean(import.meta.env[`VITE_${name.toUpperCase()}_ENABLED`]);
}

export function normalizeCodeMixedText(text: string) {
  return text.normalize('NFKC').replace(/\s+/g, ' ').trim();
}
