/**
 * Voice Recorder Component
 * Beautiful voice recording UI with waveform animation
 */

import { useState, useEffect } from 'react';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, Square, Play, Pause, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceRecorderProps {
  language?: string;
  onComplete: (transcript: string) => void;
  onCancel?: () => void;
  className?: string;
}

export default function VoiceRecorder({
  language = 'en-US',
  onComplete,
  onCancel,
  className,
}: VoiceRecorderProps) {
  const [audioLevel, setAudioLevel] = useState(0);
  const [duration, setDuration] = useState(0);

  const {
    isRecording,
    isPaused,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
    changeLanguage,
  } = useVoiceRecorder({
    language,
    continuous: true,
    interimResults: true,
  });

  // Timer
  useEffect(() => {
    if (!isRecording || isPaused) return;

    const interval = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  // Simulate audio level (in production, use real audio analysis)
  useEffect(() => {
    if (!isRecording || isPaused) {
      setAudioLevel(0);
      return;
    }

    const interval = setInterval(() => {
      setAudioLevel(Math.random() * 100);
    }, 100);

    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setDuration(0);
    startRecording();
  };

  const handleStop = () => {
    stopRecording();
  };

  const handleComplete = () => {
    if (transcript) {
      onComplete(transcript);
      resetRecording();
      setDuration(0);
    }
  };

  const handleReset = () => {
    resetRecording();
    setDuration(0);
    onCancel?.();
  };

  if (!isSupported) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Voice Input Not Supported
            </h3>
            <p className="text-sm text-gray-600">
              Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="pt-6">
        {/* Status Header */}
        <div className="flex items-center justify-between mb-4">
          <Badge variant={isRecording ? 'destructive' : 'secondary'}>
            {isRecording ? (isPaused ? 'Paused' : 'Recording') : 'Ready'}
          </Badge>
          {isRecording && (
            <span className="text-sm font-mono text-gray-600">
              {formatDuration(duration)}
            </span>
          )}
        </div>

        {/* Waveform Visualization */}
        <div className="relative h-32 bg-gray-100 rounded-lg mb-4 overflow-hidden">
          {/* Animated waveform */}
          <div className="absolute inset-0 flex items-center justify-center gap-1 px-4">
            {Array.from({ length: 40 }).map((_, i) => {
              const height = isRecording && !isPaused
                ? Math.max(20, (Math.sin(i * 0.5 + audioLevel) * 50) + 50)
                : 20;
              return (
                <div
                  key={i}
                  className={cn(
                    'w-1 rounded-full transition-all duration-100',
                    isRecording && !isPaused
                      ? 'bg-primary'
                      : 'bg-gray-300'
                  )}
                  style={{
                    height: `${height}%`,
                    opacity: isRecording && !isPaused ? 0.8 : 0.3,
                  }}
                />
              );
            })}
          </div>

          {/* Recording pulse effect */}
          {isRecording && !isPaused && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-16 rounded-full bg-red-500 animate-ping opacity-20" />
            </div>
          )}

          {/* Mic icon when not recording */}
          {!isRecording && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Mic className="h-12 w-12 text-gray-400" />
            </div>
          )}
        </div>

        {/* Transcript Display */}
        {(transcript || interimTranscript) && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-900">
              {transcript}
              {interimTranscript && (
                <span className="text-gray-500 italic">
                  {' ' + interimTranscript}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200 flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex gap-2">
          {!isRecording ? (
            <>
              <Button
                onClick={handleStart}
                className="flex-1"
                size="lg"
              >
                <Mic className="mr-2 h-5 w-5" />
                Start Recording
              </Button>
              {transcript && (
                <Button
                  onClick={handleComplete}
                  variant="default"
                  size="lg"
                >
                  <Check className="h-5 w-5" />
                </Button>
              )}
              {onCancel && (
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                >
                  Cancel
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                onClick={isPaused ? resumeRecording : pauseRecording}
                variant="outline"
                size="lg"
              >
                {isPaused ? (
                  <Play className="h-5 w-5" />
                ) : (
                  <Pause className="h-5 w-5" />
                )}
              </Button>
              <Button
                onClick={handleStop}
                variant="destructive"
                className="flex-1"
                size="lg"
              >
                <Square className="mr-2 h-5 w-5" />
                Stop & Review
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                size="lg"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>

        {/* Language Selector */}
        {!isRecording && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-xs text-gray-600">Language:</span>
            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
            >
              <option value="en-US">English</option>
              <option value="hi-IN">Hindi (हिंदी)</option>
              <option value="te-IN">Telugu (తెలుగు)</option>
              <option value="ta-IN">Tamil (தமிழ்)</option>
              <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
              <option value="ml-IN">Malayalam (മലയാളം)</option>
            </select>
          </div>
        )}

        {/* Tips */}
        {!isRecording && !transcript && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              <strong>Tips:</strong>
            </p>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Speak clearly near your device microphone</li>
              <li>• Describe the issue in detail</li>
              <li>• Include location if possible</li>
              <li>• You can pause and resume anytime</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
