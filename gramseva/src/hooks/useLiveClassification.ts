/**
 * Live AI Classification Hook
 * Classifies complaint as user speaks (debounced)
 */

import { useState, useEffect } from 'react';
import { debounce } from '@/lib/utils';
import { classifyComplaint } from '@/engine/classifier';

interface ClassificationResult {
  category: string;
  subcategory?: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  suggestedDepartment?: string;
  keywords: string[];
}

export function useLiveClassification(text: string, enabled: boolean = true) {
  const [classification, setClassification] = useState<ClassificationResult | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);

  useEffect(() => {
    if (!enabled || !text || text.length < 10) {
      setClassification(null);
      return;
    }

    setIsClassifying(true);

    // Debounced classification (wait 500ms after user stops speaking)
    const debouncedClassify = debounce(() => {
      try {
        const result = classifyComplaint(text);
        
        // Map to our interface
        setClassification({
          category: result.category || 'general',
          subcategory: result.subcategory,
          urgency: result.urgency || 'medium',
          confidence: result.confidence || 0.5,
          suggestedDepartment: result.department,
          keywords: result.keywords || [],
        });
      } catch (error) {
        console.error('Classification error:', error);
      } finally {
        setIsClassifying(false);
      }
    }, 500);

    debouncedClassify();

    return () => {
      setIsClassifying(false);
    };
  }, [text, enabled]);

  return {
    classification,
    isClassifying,
  };
}
