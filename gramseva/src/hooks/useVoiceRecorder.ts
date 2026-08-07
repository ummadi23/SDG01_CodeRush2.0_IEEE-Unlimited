/**
 * Voice Recorder Hook
 * Real Web Speech API integration for voice input
 */

import { useState, useRef, useCallback, useEffect } from 'react';

interface VoiceRecorderOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
}

interface VoiceRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
}

export function useVoiceRecorder({
  language = 'en-US',
  continuous = true,
  interimResults = true,
  onTranscript,
  onError,
}: VoiceRecorderOptions = {}) {
  const [state, setState] = useState<VoiceRecorderState>({
    isRecording: false,
    isPaused: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
  });

  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef('');

  // Initialize recognition
  useEffect(() => {
    if (!state.isSupported) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = language;

    recognition.onstart = () => {
      setState((prev) => ({ ...prev, isRecording: true, error: null }));
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = finalTranscriptRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      finalTranscriptRef.current = finalTranscript;

      setState((prev) => ({
        ...prev,
        transcript: finalTranscript.trim(),
        interimTranscript: interimTranscript,
      }));

      onTranscript?.(finalTranscript.trim(), true);
      if (interimTranscript) {
        onTranscript?.(interimTranscript, false);
      }
    };

    recognition.onerror = (event: any) => {
      const errorMessage = getErrorMessage(event.error);
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isRecording: false,
      }));
      onError?.(errorMessage);
    };

    recognition.onend = () => {
      setState((prev) => ({ ...prev, isRecording: false }));
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [language, continuous, interimResults, onTranscript, onError, state.isSupported]);

  const startRecording = useCallback(async () => {
    if (!state.isSupported) {
      const error = 'Speech recognition not supported in this browser';
      setState((prev) => ({ ...prev, error }));
      onError?.(error);
      return;
    }

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      finalTranscriptRef.current = '';
      setState((prev) => ({
        ...prev,
        transcript: '',
        interimTranscript: '',
        error: null,
      }));

      recognitionRef.current?.start();
    } catch (err: any) {
      const error = err.name === 'NotAllowedError' 
        ? 'Microphone permission denied' 
        : 'Failed to start recording';
      setState((prev) => ({ ...prev, error }));
      onError?.(error);
    }
  }, [state.isSupported, onError]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const pauseRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setState((prev) => ({ ...prev, isPaused: true }));
  }, []);

  const resumeRecording = useCallback(() => {
    recognitionRef.current?.start();
    setState((prev) => ({ ...prev, isPaused: false }));
  }, []);

  const resetRecording = useCallback(() => {
    finalTranscriptRef.current = '';
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      error: null,
      isRecording: false,
      isPaused: false,
    }));
  }, []);

  const changeLanguage = useCallback((newLanguage: string) => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = newLanguage;
    }
  }, []);

  return {
    ...state,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
    changeLanguage,
  };
}

function getErrorMessage(error: string): string {
  switch (error) {
    case 'no-speech':
      return 'No speech detected. Please try again.';
    case 'audio-capture':
      return 'No microphone found. Please check your device.';
    case 'not-allowed':
      return 'Microphone permission denied.';
    case 'network':
      return 'Network error. Please check your connection.';
    case 'aborted':
      return 'Recording stopped.';
    default:
      return 'Speech recognition error. Please try again.';
  }
}
