/**
 * Voice Recorder with Live AI Classification
 * Shows real-time category/urgency as user speaks
 */

import { useState } from 'react';
import VoiceRecorder from './VoiceRecorder';
import { useLiveClassification } from '@/hooks/useLiveClassification';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Sparkles, AlertTriangle } from 'lucide-react';
import { cn, getConfidenceColor, getPriorityColor } from '@/lib/utils';

interface VoiceRecorderWithAIProps {
  language?: string;
  onComplete: (data: {
    transcript: string;
    classification: {
      category: string;
      urgency: string;
      confidence: number;
    };
  }) => void;
  onCancel?: () => void;
  className?: string;
}

export default function VoiceRecorderWithAI({
  language = 'en-US',
  onComplete,
  onCancel,
  className,
}: VoiceRecorderWithAIProps) {
  const [currentTranscript, setCurrentTranscript] = useState('');

  const { classification, isClassifying } = useLiveClassification(
    currentTranscript,
    currentTranscript.length > 10
  );

  const handleComplete = (transcript: string) => {
    onComplete({
      transcript,
      classification: classification
        ? {
            category: classification.category,
            urgency: classification.urgency,
            confidence: classification.confidence,
          }
        : {
            category: 'general',
            urgency: 'medium',
            confidence: 0,
          },
    });
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Voice Recorder */}
      <VoiceRecorder
        language={language}
        onComplete={handleComplete}
        onCancel={onCancel}
      />

      {/* Live AI Classification */}
      {currentTranscript && classification && (
        <div className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <h3 className="text-sm font-semibold text-gray-900">
              AI Analysis {isClassifying && '(analyzing...)'}
            </h3>
          </div>

          <div className="space-y-3">
            {/* Category */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-700">
                  Category
                </span>
                <Badge variant="secondary" className="text-xs">
                  {classification.category}
                </Badge>
              </div>
            </div>

            {/* Urgency */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-700">
                  Urgency
                </span>
                <Badge
                  variant={
                    classification.urgency === 'critical'
                      ? 'destructive'
                      : classification.urgency === 'high'
                      ? 'warning'
                      : 'secondary'
                  }
                  className="text-xs"
                >
                  {classification.urgency}
                </Badge>
              </div>
            </div>

            {/* Confidence */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-700">
                  AI Confidence
                </span>
                <span className="text-xs font-mono text-gray-600">
                  {Math.round(classification.confidence * 100)}%
                </span>
              </div>
              <Progress
                value={classification.confidence * 100}
                className={cn(
                  'h-2',
                  getConfidenceColor(classification.confidence * 100) === 'green' &&
                    '[&>div]:bg-green-500',
                  getConfidenceColor(classification.confidence * 100) === 'yellow' &&
                    '[&>div]:bg-yellow-500',
                  getConfidenceColor(classification.confidence * 100) === 'red' &&
                    '[&>div]:bg-red-500'
                )}
              />
            </div>

            {/* Keywords */}
            {classification.keywords && classification.keywords.length > 0 && (
              <div>
                <span className="text-xs font-medium text-gray-700 mb-2 block">
                  Keywords Detected
                </span>
                <div className="flex flex-wrap gap-1">
                  {classification.keywords.slice(0, 5).map((keyword, i) => (
                    <span
                      key={i}
                      className="text-xs bg-white px-2 py-1 rounded border border-gray-200"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Low confidence warning */}
            {classification.confidence < 0.6 && (
              <div className="flex items-start gap-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
                <p className="text-xs text-yellow-800">
                  Low confidence. You may need to provide more details or an officer
                  will review this manually.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
